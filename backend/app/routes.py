"""API REST — contrat attendu par RestAdapter (frontend/js/store.js)."""
import hashlib
import json
import logging
import re
import secrets
import time
from typing import Any

import httpx
from fastapi import APIRouter, Body, HTTPException, Request, Response
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse

from . import backup, config, credentials, migrations, security, webdav
from .db import connect

router = APIRouter(prefix="/api")
ID_RE = re.compile(r"^[A-Za-z0-9_.:\-]{1,128}$")
KEY_RE = re.compile(r"^[A-Za-z0-9_.\-]{1,64}$")


def _id(v: str) -> str:
    if not ID_RE.match(v):
        raise HTTPException(400, "Identifiant invalide")
    return v


def _loads(s: str) -> Any:
    return json.loads(s)


@router.get("/health")
def health():
    with connect() as c:
        c.execute("SELECT 1")
    return {"status": "ok"}


@router.get("/info")
def info():
    """Version de l'application, version du schéma et volumétrie (utile avant une migration)."""
    with connect() as c:
        counts = {t: c.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
                  for t in ("users", "items", "images", "meta", "events")}
        schema = migrations.current(c)
    return {"app": config.APP_VERSION, "schema": schema, "schema_latest": migrations.LATEST, "counts": counts,
            "backups": len(backup.listing()), "webdav": webdav.status()}


# ---------------------------------------------------------------- sauvegardes de la base
@router.get("/backups")
def backups_list():
    return backup.listing()


@router.post("/backups", status_code=201)
def backups_create():
    return {"name": backup.run_backup("manuel")}


@router.get("/backups/{name}")
def backups_download(name: str):
    if not backup.NAME_RE.match(name):
        raise HTTPException(400, "Nom invalide")
    path = config.BACKUP_DIR / name
    if not path.is_file():
        raise HTTPException(404, "Sauvegarde introuvable")
    return FileResponse(path, media_type="application/vnd.sqlite3", filename=name)


@router.post("/backups/{name}/restore")
def backups_restore(name: str):
    try:
        return backup.restore(name)
    except ValueError as e:
        raise HTTPException(400, str(e))


@router.get("/integrity")
def integrity():
    return backup.integrity()


# ---------------------------------------------------------------- authentification (mot de passe modifiable)
@router.get("/auth/status")
def auth_status():
    return {"enabled": bool(config.AUTH_PASSWORD), "mode": config.AUTH_MODE, "user": config.AUTH_USER}


@router.post("/auth/password")
def auth_password(request: Request, payload: dict = Body(...)):
    if not config.AUTH_PASSWORD:
        raise HTTPException(400, "L'authentification n'est pas activée")
    ip = security.client_ip(request)
    if security.is_blocked(ip):
        raise HTTPException(429, "Trop de tentatives")
    cur, new = str(payload.get("current", "")), str(payload.get("new", ""))
    if not credentials.check(config.AUTH_USER, cur):
        security._fails[ip].append(time.time())
        raise HTTPException(403, "Mot de passe actuel incorrect")
    if len(new) < 8:
        raise HTTPException(400, "Le nouveau mot de passe doit faire au moins 8 caractères")
    credentials.set_password(new)
    r = Response(status_code=204)
    if config.AUTH_MODE == "session":   # la session courante reste ouverte, les autres sont invalidées
        r.set_cookie(security.COOKIE, security.make_token(), max_age=config.AUTH_SESSION_DAYS * 86400, httponly=True,
                     samesite="lax", secure=request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https", path="/")
    return r


# ---------------------------------------------------------------- partage en lecture seule
MAX_SHARE = 40 * 1024 * 1024
SHARE_CSP = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:; base-uri 'none'; form-action 'none'"
public = APIRouter()


@router.get("/shares")
def shares_list():
    with connect() as c:
        rows = c.execute("SELECT token,user_id,kind,title,created,expires,views,length(html) FROM shares ORDER BY created DESC").fetchall()
    return [dict(zip(("token", "user", "kind", "title", "created", "expires", "views", "bytes"), r)) for r in rows]


@router.post("/shares", status_code=201)
def shares_create(payload: dict = Body(...)):
    html = payload.get("html")
    if not isinstance(html, str) or not html.lstrip().lower().startswith("<!doctype html"):
        raise HTTPException(400, "Page HTML attendue")
    raw = html.encode()
    if len(raw) > MAX_SHARE:
        raise HTTPException(413, "Page trop volumineuse (40 Mo maximum)")
    days = max(0, min(int(payload.get("days") or 0), 3650))
    token, now = secrets.token_urlsafe(18), time.time()
    with connect() as c:
        c.execute("INSERT INTO shares(token,user_id,kind,title,html,created,expires) VALUES(?,?,?,?,?,?,?)",
                  (token, _id(str(payload.get("user", "local"))), str(payload.get("kind", "expo"))[:20],
                   str(payload.get("title", ""))[:200], raw, now, now + days * 86400 if days else 0))
    return {"token": token, "path": f"/s/{token}"}


@router.delete("/shares/{token}", status_code=204)
def shares_delete(token: str):
    with connect() as c:
        c.execute("DELETE FROM shares WHERE token=?", (_id(token),))
    return Response(status_code=204)


@public.get("/s/{token}")
def share_view(token: str):
    if not ID_RE.match(token):
        raise HTTPException(404)
    with connect() as c:
        r = c.execute("SELECT html,expires FROM shares WHERE token=?", (token,)).fetchone()
        if not r or (r[1] and r[1] < time.time()):
            raise HTTPException(404, "Lien expiré ou inconnu")
        c.execute("UPDATE shares SET views=views+1 WHERE token=?", (token,))
    return HTMLResponse(bytes(r[0]).decode(), headers={"Content-Security-Policy": SHARE_CSP, "X-Robots-Tag": "noindex",
                                                       "Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})


# ---------------------------------------------------------------- profils
@router.get("/users")
def users_list():
    with connect() as c:
        rows = c.execute("SELECT data FROM users ORDER BY rowid").fetchall()
    return [_loads(r[0]) for r in rows]


@router.put("/users/{uid}", status_code=204)
def users_put(uid: str, user: dict = Body(...)):
    _id(uid)
    user["id"] = uid
    with connect() as c:
        c.execute("INSERT INTO users(id,data) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data",
                  (uid, json.dumps(user, ensure_ascii=False)))
    return Response(status_code=204)


@router.delete("/users/{uid}", status_code=204)
def users_delete(uid: str):
    _id(uid)
    with connect() as c:
        for t in ("items", "images", "meta", "events", "shares", "conflicts"):
            c.execute(f"DELETE FROM {t} WHERE user_id=?", (uid,))
        c.execute("DELETE FROM users WHERE id=?", (uid,))
    return Response(status_code=204)


# ---------------------------------------------------------------- fiches
def _plain(it: dict, key: str) -> str:
    v = it.get(key)
    return "" if v is None else str(v).lower()


@router.get("/users/{uid}/items")
def items_list(uid: str, request: Request):
    """Liste les fiches du profil. Filtres simples facultatifs : type, status, country, q (sous-chaîne).
    La recherche avancée (opérateurs, plages…) reste évaluée par l'interface (matchItem)."""
    _id(uid)
    with connect() as c:
        rows = c.execute("SELECT data FROM items WHERE user_id=? ORDER BY updated, rowid", (uid,)).fetchall()
    items = [_loads(r[0]) for r in rows]
    p = request.query_params
    for k in ("type", "status", "country"):
        if p.get(k):
            items = [i for i in items if _plain(i, k) == p[k].lower()]
    if p.get("q"):
        q = p["q"].lower()
        items = [i for i in items if q in json.dumps({k: v for k, v in i.items() if k not in ("cover", "imgs", "_rev")},
                                                     ensure_ascii=False).lower()]
    return items


@router.get("/users/{uid}/items/{iid}")
def items_get(uid: str, iid: str):
    _id(uid), _id(iid)
    with connect() as c:
        r = c.execute("SELECT data FROM items WHERE user_id=? AND id=?", (uid, iid)).fetchone()
    if not r:
        raise HTTPException(404, "Fiche introuvable")
    return _loads(r[0])


MAX_CONFLICTS = 300   # par profil ; les plus anciennes sont oubliées


def _upsert(c, uid: str, it: dict) -> dict | None:
    """Enregistre une fiche. « _rev » identifie cette version, « _base » (non stocké) celle dont l'appareil est parti.
    Si la base en contient une autre, un deuxième appareil l'a modifiée entre-temps : l'écriture passe quand même, mais
    la version écrasée est gardée dans « conflicts ». Sans « _base » (import, script) : pas de contrôle."""
    clash = None
    if "_base" in it:
        base = it.pop("_base")
        r = c.execute("SELECT data FROM items WHERE user_id=? AND id=?", (uid, it["id"])).fetchone()
        old = _loads(r[0]) if r else None
        if old is not None:
            if it.get("_rev") and old.get("_rev") == it["_rev"]:
                return None                                   # même écriture rejouée par la file hors ligne
            if old.get("_rev") != base and {**old, "_rev": 0, "updated": 0} != {**it, "_rev": 0, "updated": 0}:
                cur = c.execute("INSERT INTO conflicts(user_id,item_id,t,data) VALUES(?,?,?,?)", (uid, it["id"], time.time(), r[0]))
                c.execute("DELETE FROM conflicts WHERE user_id=? AND seq<=(SELECT seq FROM conflicts WHERE user_id=? "
                          "ORDER BY seq DESC LIMIT 1 OFFSET ?)", (uid, uid, MAX_CONFLICTS))
                clash = {"seq": cur.lastrowid, "id": it["id"]}
    data = json.dumps(it, ensure_ascii=False)
    if len(data.encode()) > config.MAX_ITEM_BYTES:
        raise HTTPException(413, f"Fiche {it['id']} trop volumineuse (les photos doivent être envoyées à part)")
    c.execute("INSERT INTO items(user_id,id,data,updated) VALUES(?,?,?,?) "
              "ON CONFLICT(user_id,id) DO UPDATE SET data=excluded.data, updated=excluded.updated",
              (uid, it["id"], data, time.time()))
    return clash


def _written(clashes: list):
    """204 en temps normal ; 200 avec la liste des versions écrasées sinon."""
    clashes = [x for x in clashes if x]
    return JSONResponse({"conflicts": clashes}) if clashes else Response(status_code=204)


@router.put("/users/{uid}/items/{iid}", status_code=204)
def items_put(uid: str, iid: str, item: dict = Body(...)):
    _id(uid), _id(iid)
    item["id"] = iid
    with connect() as c:
        c.execute("BEGIN IMMEDIATE")
        return _written([_upsert(c, uid, item)])


@router.post("/users/{uid}/items/bulk", status_code=204)
def items_bulk(uid: str, payload: dict = Body(...)):
    _id(uid)
    items = payload.get("items")
    if not isinstance(items, list):
        raise HTTPException(400, "« items » doit être une liste")
    with connect() as c:
        c.execute("BEGIN IMMEDIATE")
        out = []
        for it in items:
            if not isinstance(it, dict):
                raise HTTPException(400, "Fiche invalide")
            _id(str(it.get("id", "")))
            out.append(_upsert(c, uid, it))
        return _written(out)


@router.post("/users/{uid}/items/bulk-delete", status_code=204)
def items_bulk_delete(uid: str, payload: dict = Body(...)):
    _id(uid)
    with connect() as c:
        c.executemany("DELETE FROM items WHERE user_id=? AND id=?", [(uid, _id(str(i))) for i in payload.get("ids", [])])
    return Response(status_code=204)


@router.delete("/users/{uid}/items/{iid}", status_code=204)
def items_delete(uid: str, iid: str):
    _id(uid), _id(iid)
    with connect() as c:
        c.execute("DELETE FROM items WHERE user_id=? AND id=?", (uid, iid))
    return Response(status_code=204)


@router.delete("/users/{uid}/items", status_code=204)
def items_clear(uid: str):
    _id(uid)
    with connect() as c:
        c.execute("DELETE FROM items WHERE user_id=?", (uid,))
    return Response(status_code=204)


# ---------------------------------------------------------------- plusieurs appareils
@router.get("/users/{uid}/version")
def user_version(uid: str):
    """Jeton qui change dès que les fiches ou les préférences du profil changent (pour savoir s'il faut recharger)."""
    _id(uid)
    with connect() as c:
        n, t = c.execute("SELECT COUNT(*), COALESCE(MAX(updated),0) FROM items WHERE user_id=?", (uid,)).fetchone()
        meta = c.execute("SELECT key,value FROM meta WHERE user_id=? ORDER BY key", (uid,)).fetchall()
    return {"token": f"{n}:{t}:{hashlib.sha256(repr(meta).encode()).hexdigest()[:16]}"}


@router.get("/users/{uid}/conflicts")
def conflicts_list(uid: str):
    _id(uid)
    with connect() as c:
        rows = c.execute("SELECT seq,item_id,t,data FROM conflicts WHERE user_id=? ORDER BY seq DESC", (uid,)).fetchall()
    return [{"seq": r[0], "id": r[1], "t": int(r[2] * 1000), "item": _loads(r[3])} for r in rows]


@router.delete("/users/{uid}/conflicts/{seq}", status_code=204)
def conflicts_delete(uid: str, seq: int):
    _id(uid)
    with connect() as c:
        c.execute("DELETE FROM conflicts WHERE user_id=? AND seq=?", (uid, seq))
    return Response(status_code=204)


# ---------------------------------------------------------------- journal d'événements
@router.get("/users/{uid}/events")
def events_list(uid: str, since: int = 0, until: int = 0):
    """Opérations du profil dans l'ordre chronologique. since/until : millisecondes (0 = pas de borne)."""
    _id(uid)
    sql, args = "SELECT t,kind,item_id,data FROM events WHERE user_id=? AND t>=?", [uid, since]
    if until:
        sql, args = sql + " AND t<=?", args + [until]
    with connect() as c:
        rows = c.execute(sql + " ORDER BY t, seq", args).fetchall()
    return [{"t": r[0], "kind": r[1], "id": r[2], "snap": _loads(r[3])} for r in rows]


# put/del : instantanés de fiches (remonter le temps) ; place/free/move : mouvements dans les plans de rangement
EVENT_KINDS = ("put", "del", "place", "free", "move")


@router.post("/users/{uid}/events/bulk", status_code=204)
def events_bulk(uid: str, payload: dict = Body(...)):
    _id(uid)
    evs = payload.get("events")
    if not isinstance(evs, list):
        raise HTTPException(400, "« events » doit être une liste")
    rows = []
    for e in evs:
        if not isinstance(e, dict) or e.get("kind") not in EVENT_KINDS or not isinstance(e.get("t"), (int, float)):
            raise HTTPException(400, "Événement invalide")
        rows.append((uid, int(e["t"]), e["kind"], _id(str(e.get("id", ""))), json.dumps(e.get("snap") or {}, ensure_ascii=False)))
    with connect() as c:
        c.executemany("INSERT INTO events(user_id,t,kind,item_id,data) VALUES(?,?,?,?,?)", rows)
    return Response(status_code=204)


@router.delete("/users/{uid}/events", status_code=204)
def events_clear(uid: str):
    _id(uid)
    with connect() as c:
        c.execute("DELETE FROM events WHERE user_id=?", (uid,))
    return Response(status_code=204)


# ---------------------------------------------------------------- préférences (clé/valeur JSON)
@router.get("/users/{uid}/meta/{key}")
def meta_get(uid: str, key: str):
    _id(uid)
    if not KEY_RE.match(key):
        raise HTTPException(400, "Clé invalide")
    with connect() as c:
        r = c.execute("SELECT value FROM meta WHERE user_id=? AND key=?", (uid, key)).fetchone()
    return {"value": _loads(r[0]) if r else None}


@router.put("/users/{uid}/meta/{key}", status_code=204)
def meta_put(uid: str, key: str, payload: dict = Body(...)):
    _id(uid)
    if not KEY_RE.match(key):
        raise HTTPException(400, "Clé invalide")
    with connect() as c:
        c.execute("INSERT INTO meta(user_id,key,value) VALUES(?,?,?) "
                  "ON CONFLICT(user_id,key) DO UPDATE SET value=excluded.value",
                  (uid, key, json.dumps(payload.get("value"), ensure_ascii=False)))
    return Response(status_code=204)


def apply_patch(cur: Any, patch: dict) -> dict:
    """Applique des changements partiels, pour que deux appareils ne s'effacent pas mutuellement leurs préférences :
      set   {clé: valeur}                           remplace une clé entière
      dict  {clé: {set: {k: v}, del: [k]}}          objet, clé par clé
      list  {clé: {put: [objets], del: [id], order: [id]}}   liste d'objets à identifiant"""
    cur = dict(cur) if isinstance(cur, dict) else {}
    cur.update(patch.get("set") or {})
    for k, ch in (patch.get("dict") or {}).items():
        d = dict(cur[k]) if isinstance(cur.get(k), dict) else {}
        d.update(ch.get("set") or {})
        for x in ch.get("del") or []:
            d.pop(x, None)
        cur[k] = d
    for k, ch in (patch.get("list") or {}).items():
        gone = set(ch.get("del") or [])
        by = {x["id"]: x for x in (cur.get(k) or []) if isinstance(x, dict) and "id" in x and x["id"] not in gone}
        by.update({x["id"]: x for x in ch.get("put") or []})
        if ch.get("order") is not None:
            rank = {i: n for n, i in enumerate(ch["order"])}
            by = {i: by[i] for i in sorted(by, key=lambda i: rank.get(i, len(rank)))}
        cur[k] = list(by.values())
    return cur


@router.patch("/users/{uid}/meta/{key}", status_code=204)
def meta_patch(uid: str, key: str, payload: dict = Body(...)):
    _id(uid)
    if not KEY_RE.match(key):
        raise HTTPException(400, "Clé invalide")
    with connect() as c:
        c.execute("BEGIN IMMEDIATE")
        r = c.execute("SELECT value FROM meta WHERE user_id=? AND key=?", (uid, key)).fetchone()
        try:
            val = apply_patch(_loads(r[0]) if r else {}, payload.get("patch") or {})
        except (AttributeError, KeyError, TypeError, ValueError):
            raise HTTPException(400, "Modification invalide")
        c.execute("INSERT INTO meta(user_id,key,value) VALUES(?,?,?) "
                  "ON CONFLICT(user_id,key) DO UPDATE SET value=excluded.value", (uid, key, json.dumps(val, ensure_ascii=False)))
    return Response(status_code=204)


# ---------------------------------------------------------------- images (blobs)
@router.get("/users/{uid}/images/{iid}")
def image_get(uid: str, iid: str):
    _id(uid), _id(iid)
    with connect() as c:
        r = c.execute("SELECT mime,data FROM images WHERE user_id=? AND id=?", (uid, iid)).fetchone()
    if not r:
        raise HTTPException(404, "Image introuvable")
    return Response(content=r[1], media_type=r[0], headers={
        "Cache-Control": "private, max-age=86400", "Content-Security-Policy": "sandbox", "X-Content-Type-Options": "nosniff"})


@router.put("/users/{uid}/images/{iid}", status_code=204)
async def image_put(uid: str, iid: str, request: Request):
    _id(uid), _id(iid)
    body = await request.body()
    if not body:
        raise HTTPException(400, "Image vide")
    if len(body) > config.MAX_IMAGE_BYTES:
        raise HTTPException(413, "Image trop volumineuse")
    mime = (request.headers.get("content-type") or "").split(";")[0].strip().lower()
    if mime not in config.ALLOWED_BLOB_TYPES:   # liste blanche : pas de SVG ni de HTML servis depuis notre origine
        raise HTTPException(415, "Type de fichier non accepté (images JPEG/PNG/WebP/GIF/AVIF ou PDF)")
    with connect() as c:
        c.execute("INSERT INTO images(user_id,id,mime,data) VALUES(?,?,?,?) "
                  "ON CONFLICT(user_id,id) DO UPDATE SET mime=excluded.mime, data=excluded.data", (uid, iid, mime, body))
    return Response(status_code=204)


@router.post("/users/{uid}/images/bulk-delete", status_code=204)
def images_bulk_delete(uid: str, payload: dict = Body(...)):
    _id(uid)
    with connect() as c:
        c.executemany("DELETE FROM images WHERE user_id=? AND id=?", [(uid, _id(str(i))) for i in payload.get("ids", [])])
    return Response(status_code=204)


@router.delete("/users/{uid}/images", status_code=204)
def images_clear(uid: str):
    _id(uid)
    with connect() as c:
        c.execute("DELETE FROM images WHERE user_id=?", (uid,))
    return Response(status_code=204)


# ---------------------------------------------------------------- intégrations externes
_numista_cache: dict = {}   # (chemin, requête) -> (horodatage, contenu, type) ; réponses 200 uniquement
NUMISTA_CACHE_MAX = 500


@router.get("/numista/{path:path}")
async def numista_proxy(path: str, request: Request):
    """Relais vers l'API Numista : la clé reste côté serveur (NUMISTA_API_KEY). Réponses gardées NUMISTA_TTL secondes
    (Numista limite le nombre d'appels)."""
    if not config.NUMISTA_API_KEY:
        raise HTTPException(503, "NUMISTA_API_KEY n'est pas configurée sur le serveur")
    if ".." in path:
        raise HTTPException(400, "Chemin invalide")
    key = (path, tuple(sorted(request.query_params.multi_items())))
    hit = _numista_cache.get(key)
    if hit and time.time() - hit[0] < config.NUMISTA_TTL:
        return Response(content=hit[1], media_type=hit[2], headers={"X-Nummus-Cache": "hit"})
    async with httpx.AsyncClient(timeout=20) as cl:
        r = await cl.get(f"{config.NUMISTA_BASE.rstrip('/')}/{path}", params=dict(request.query_params),
                         headers={"Numista-API-Key": config.NUMISTA_API_KEY})
    mt = r.headers.get("content-type", "application/json")
    if r.status_code == 200:
        if len(_numista_cache) >= NUMISTA_CACHE_MAX:
            _numista_cache.pop(min(_numista_cache, key=lambda k: _numista_cache[k][0]), None)
        _numista_cache[key] = (time.time(), r.content, mt)
    return Response(content=r.content, status_code=r.status_code, media_type=mt)


NUMISTA_IMG_MAX = 12 * 1024 * 1024
NUMISTA_IMG_TYPES = ("image/jpeg", "image/png", "image/webp", "image/gif")


def numista_image_url(u: str) -> str:
    """N'accepte qu'une adresse https d'un hôte numista.com (pas d'IP, pas de port, pas d'identifiants) : le serveur
    ne doit pas devenir un relais vers d'autres machines."""
    from urllib.parse import urlsplit
    try:
        p = urlsplit(u)
    except ValueError:
        raise HTTPException(400, "Adresse invalide")
    host = (p.hostname or "").lower()
    if p.scheme != "https" or p.username or p.password or p.port not in (None, 443) or \
            not (host == "numista.com" or host.endswith(".numista.com")):
        raise HTTPException(400, "Seules les images de numista.com sont acceptées")
    return u


_numista_log = logging.getLogger("nummus.numista")
NUMISTA_IMG_HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; Nummus)", "Accept": "image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8",
                       "Referer": "https://en.numista.com/"}


@router.get("/numista-image")
async def numista_image(u: str):
    """Télécharge une photo du catalogue Numista (avers/revers d'un type) pour l'enregistrer dans la fiche : le
    navigateur ne peut pas la lire lui-même (CORS). Redirections suivies seulement vers numista.com (3 au plus),
    taille et type bornés ; la cause d'un échec est écrite dans le journal (logs/nummus.log) et renvoyée."""
    from urllib.parse import urljoin
    url = numista_image_url(u)

    def fail(code: int, why: str):
        _numista_log.warning("photo Numista refusée (%s) : %s", why, url)
        raise HTTPException(code, why)

    async with httpx.AsyncClient(timeout=20, follow_redirects=False) as cl:
        for _ in range(4):
            async with cl.stream("GET", url, headers=NUMISTA_IMG_HEADERS) as r:
                if r.status_code in (301, 302, 303, 307, 308) and r.headers.get("location"):
                    nxt = urljoin(url, r.headers["location"])
                    try:
                        url = numista_image_url(nxt)
                    except HTTPException:
                        fail(502, f"redirection hors de numista.com vers {nxt[:200]}")
                    continue
                if r.status_code != 200:
                    fail(502, f"Numista a répondu {r.status_code}")
                mt = r.headers.get("content-type", "").split(";")[0].strip().lower()
                if mt not in NUMISTA_IMG_TYPES:
                    fail(415, f"ce n'est pas une image ({mt or 'type inconnu'})")
                buf = bytearray()
                async for chunk in r.aiter_bytes():
                    buf += chunk
                    if len(buf) > NUMISTA_IMG_MAX:
                        fail(413, "image trop lourde")
                return Response(content=bytes(buf), media_type=mt, headers={"Cache-Control": "private, max-age=86400"})
    fail(502, "trop de redirections")


_prices: dict = {"t": 0.0, "cur": "", "v": None}
SYMBOLS = {"gold": "XAU", "silver": "XAG", "platinum": "XPT", "palladium": "XPD"}


@router.get("/prices")
async def prices(cur: str = "EUR"):
    """Cours spot par once troy dans la devise demandée (par défaut EUR), mis en cache PRICES_TTL secondes."""
    cur = cur.upper()
    if not re.fullmatch(r"[A-Z]{3}", cur):
        raise HTTPException(400, "Devise invalide")
    if _prices["v"] and _prices["cur"] == cur and time.time() - _prices["t"] < config.PRICES_TTL:
        return _prices["v"]
    try:
        async with httpx.AsyncClient(timeout=15, follow_redirects=True) as cl:
            rate = 1.0
            if cur != "USD":
                fx = await cl.get(config.FX_URL.format(cur=cur))
                fx.raise_for_status()
                rate = float(fx.json()["rates"][cur])
            out = {}
            for k, sym in SYMBOLS.items():
                r = await cl.get(config.PRICES_URL.format(symbol=sym))
                r.raise_for_status()
                out[k] = round(float(r.json()["price"]) * rate, 2)
    except Exception as e:
        raise HTTPException(502, f"Source de cours indisponible ({type(e).__name__})")
    _prices.update(t=time.time(), cur=cur, v=out)
    return out
