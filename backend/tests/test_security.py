import base64
import hashlib
import hmac
import os
import time

from fastapi.testclient import TestClient

from conftest import load_app


def basic(u, p):
    return {"Authorization": "Basic " + base64.b64encode(f"{u}:{p}".encode()).decode()}


def test_security_headers_on_api_and_static(client):
    for path in ("/api/health", "/"):
        r = client.get(path)
        assert r.headers["x-content-type-options"] == "nosniff"
        assert r.headers["x-frame-options"] == "DENY"
        assert r.headers["referrer-policy"] == "same-origin"


def test_gzip_on_large_json(client):
    client.put("/api/users/u", json={"id": "u", "name": "u"})
    client.post("/api/users/u/items/bulk", json={"items": [{"id": str(i), "denomination": "x" * 80} for i in range(60)]})
    r = client.get("/api/users/u/items", headers={"Accept-Encoding": "gzip"})
    assert r.headers.get("content-encoding") == "gzip" and len(r.json()) == 60


def test_bruteforce_is_throttled_then_reset_by_success(tmp_path):
    m = load_app(tmp_path, NUMMUS_PASSWORD="secret", NUMMUS_AUTH_MAX_FAILS=3)
    with TestClient(m["main"].app) as c:
        assert c.get("/api/health").status_code == 200            # sonde publique, jamais limitée
        assert c.get("/api/info").status_code == 401                # simple défi : pas un échec
        for _ in range(3):
            assert c.get("/api/info", headers=basic("nummus", "faux")).status_code == 401
        assert c.get("/api/info", headers=basic("nummus", "secret")).status_code == 429   # même le bon mot de passe
        m["security"]._fails.clear()
        assert c.get("/api/info", headers=basic("nummus", "secret")).status_code == 200


def test_session_login_cookie(tmp_path):
    m = load_app(tmp_path, NUMMUS_PASSWORD="secret")
    m["security"]._fails.clear()
    with TestClient(m["main"].app, follow_redirects=False) as c:
        assert c.get("/api/info").status_code == 401 and "www-authenticate" not in c.get("/api/info").headers
        r = c.get("/")
        assert r.status_code == 303 and r.headers["location"].startswith("/login")
        assert c.get("/login").status_code == 200
        assert c.post("/login", data={"user": "nummus", "password": "faux"}).status_code == 401
        r = c.post("/login", data={"user": "nummus", "password": "secret", "next": "//evil.com"})
        assert r.status_code == 303 and r.headers["location"] == "/" and "nummus_session" in r.cookies
        assert c.get("/api/info").status_code == 200            # cookie conservé par le client
        c.cookies.set("nummus_session", "1.deadbeef")
        assert c.get("/api/info").status_code == 401
    assert not m["security"].valid_token(m["security"].make_token(time.time() - 40 * 86400))


def test_blob_whitelist(client):
    client.put("/api/users/u", json={"id": "u", "name": "u"})
    assert client.put("/api/users/u/images/a", content=b"%PDF-1.4", headers={"content-type": "application/pdf"}).status_code == 204
    assert client.put("/api/users/u/images/b", content=b"\x89PNG", headers={"content-type": "image/png"}).status_code == 204
    assert client.put("/api/users/u/images/c", content=b"<svg onload=alert(1)>", headers={"content-type": "image/svg+xml"}).status_code == 415
    assert client.put("/api/users/u/images/d", content=b"<html>", headers={"content-type": "text/html"}).status_code == 415
    r = client.get("/api/users/u/images/a")
    assert r.headers["content-type"] == "application/pdf" and r.headers["content-security-policy"] == "sandbox"


def test_manual_backups_survive_rotation(tmp_path):
    m = load_app(tmp_path, NUMMUS_BACKUP_KEEP=2)
    with TestClient(m["main"].app):
        manual = m["backup"].run_backup("manuel")
        for _ in range(4):
            m["backup"].run_backup()
            time.sleep(1.05)
        names = [b["name"] for b in m["backup"].listing()]
        assert manual in names
        assert len([n for n in names if m["backup"].AUTO_RE.match(n)]) == 2


def test_numista_proxy_is_cached(tmp_path, monkeypatch):
    m = load_app(tmp_path, NUMISTA_API_KEY="k")
    calls = []

    class Resp:
        status_code, content, headers = 200, b'{"ok":1}', {"content-type": "application/json"}

    class Client:
        def __init__(self, *a, **k): pass
        async def __aenter__(self): return self
        async def __aexit__(self, *a): pass
        async def get(self, url, **k):
            calls.append(url)
            return Resp()

    monkeypatch.setattr(m["routes"].httpx, "AsyncClient", Client)
    with TestClient(m["main"].app) as c:
        assert c.get("/api/numista/types/1?lang=fr").json() == {"ok": 1}
        r = c.get("/api/numista/types/1?lang=fr")
        assert r.headers["x-nummus-cache"] == "hit" and len(calls) == 1
        c.get("/api/numista/types/2")
        assert len(calls) == 2


def test_restore_from_backup(tmp_path):
    m = load_app(tmp_path)
    with TestClient(m["main"].app) as c:
        c.put("/api/users/u", json={"id": "u", "name": "u"})
        c.put("/api/users/u/items/a", json={"id": "a", "denomination": "avant"})
        name = c.post("/api/backups").json()["name"]
        c.put("/api/users/u/items/a", json={"id": "a", "denomination": "apres"})
        c.put("/api/users/u/items/b", json={"id": "b"})
        assert c.post("/api/backups/inconnu.sqlite3/restore").status_code == 400
        r = c.post(f"/api/backups/{name}/restore")
        assert r.status_code == 200 and r.json()["safety"].startswith("pre-restore")
        items = {i["id"]: i for i in c.get("/api/users/u/items").json()}
        assert set(items) == {"a"} and items["a"]["denomination"] == "avant"
        assert any(b["name"].startswith("pre-restore") for b in c.get("/api/backups").json())
        assert c.get("/api/integrity").json()["sqlite"] == "ok"


def test_password_change_and_sessions(tmp_path):
    m = load_app(tmp_path, NUMMUS_PASSWORD="secret")
    m["security"]._fails.clear()
    with TestClient(m["main"].app, follow_redirects=False) as c:
        assert c.post("/login", data={"user": "nummus", "password": "secret"}).status_code == 303
        assert c.post("/api/auth/password", json={"current": "faux", "new": "nouveau-mdp"}).status_code == 403
        assert c.post("/api/auth/password", json={"current": "secret", "new": "court"}).status_code == 400
        assert c.post("/api/auth/password", json={"current": "secret", "new": "nouveau-mdp"}).status_code == 204
        assert c.get("/api/info").status_code == 200                       # session courante renouvelée
        with TestClient(m["main"].app, follow_redirects=False) as c2:
            assert c2.post("/login", data={"user": "nummus", "password": "secret"}).status_code == 401
            assert c2.post("/login", data={"user": "nummus", "password": "nouveau-mdp"}).status_code == 303
        if os.name != "nt":                                                  # pas de droits POSIX sous Windows
            assert (tmp_path / "auth.json").stat().st_mode & 0o077 == 0
            assert (tmp_path / "session.key").stat().st_mode & 0o077 == 0


def test_share_link_public_readonly(tmp_path):
    m = load_app(tmp_path, NUMMUS_PASSWORD="secret")
    m["security"]._fails.clear()
    with TestClient(m["main"].app, follow_redirects=False) as c:
        assert c.post("/api/shares", json={"html": "<!doctype html><p>x"}).status_code == 401
        c.post("/login", data={"user": "nummus", "password": "secret"})
        assert c.post("/api/shares", json={"html": "<script>"}).status_code == 400
        t = c.post("/api/shares", json={"html": "<!doctype html><p>salle 1", "title": "Expo", "days": 1}).json()["token"]
        with TestClient(m["main"].app, follow_redirects=False) as anon:           # sans session
            r = anon.get(f"/s/{t}")
            assert r.status_code == 200 and "salle 1" in r.text and "script-src" not in r.headers["content-security-policy"] and "default-src 'none'" in r.headers["content-security-policy"]
            assert anon.get("/s/inconnu").status_code == 404
            assert anon.get("/api/shares").status_code == 401
        assert c.get("/api/shares").json()[0]["views"] == 1
        c.delete(f"/api/shares/{t}")
        with TestClient(m["main"].app) as anon:
            assert anon.get(f"/s/{t}").status_code == 404


def test_proxy_header_cannot_be_spoofed(tmp_path):
    m = load_app(tmp_path, NUMMUS_PASSWORD="secret", NUMMUS_AUTH_MAX_FAILS=3, NUMMUS_TRUST_PROXY=1)
    m["security"]._fails.clear()
    with TestClient(m["main"].app) as c:
        hit = lambda i: c.get("/api/info", headers={**basic("nummus", "faux"), "X-Forwarded-For": f"10.0.0.{i}, 203.0.113.9"}).status_code
        assert [hit(i) for i in range(5)] == [401, 401, 401, 429, 429]
        ok = c.get("/api/info", headers={**basic("nummus", "secret"), "X-Forwarded-For": "203.0.113.10"})
        assert ok.status_code == 200                                         # une autre adresse n'est pas bloquée


def test_session_signature_needs_the_server_key(tmp_path):
    m = load_app(tmp_path, NUMMUS_PASSWORD="secret")
    exp = int(time.time()) + 1000
    old = hashlib.sha256(b"nummus|nummus|secret").digest()                   # ancienne clé, calculable depuis le mot de passe
    assert not m["security"].valid_token(f"{exp}.{hmac.new(old, str(exp).encode(), hashlib.sha256).hexdigest()}")
    tok = m["security"].make_token()
    assert load_app(tmp_path, NUMMUS_PASSWORD="secret")["security"].valid_token(tok)      # survit à un redémarrage


def test_content_security_policy(client):
    csp = client.get("/").headers["content-security-policy"]
    assert "script-src 'self';" in csp and "object-src 'none'" in csp
    assert "content-security-policy" not in client.get("/api/docs").headers


def test_shares_disappear_with_the_profile(client):
    client.put("/api/users/u", json={"id": "u", "name": "u"})
    path = client.post("/api/shares", json={"user": "u", "html": "<!doctype html><p>x"}).json()["path"]
    assert client.get(path).status_code == 200
    client.delete("/api/users/u")
    assert client.get(path).status_code == 404


def test_request_and_item_size_limits(tmp_path):
    m = load_app(tmp_path, NUMMUS_MAX_BODY_MB=30, NUMMUS_MAX_ITEM_KB=64)
    with TestClient(m["main"].app) as c:
        c.put("/api/users/u", json={"id": "u", "name": "u"})
        big = b"x" * (31 * 1024 * 1024)
        assert c.put("/api/users/u/images/i", content=big, headers={"content-type": "image/jpeg"}).status_code == 413

        def chunks():   # sans Content-Length : le comptage des octets reçus prend le relais
            for _ in range(31):
                yield b"x" * (1024 * 1024)
        assert c.put("/api/users/u/images/i", content=chunks(), headers={"content-type": "image/jpeg"}).status_code == 413
        assert c.put("/api/users/u/items/a", json={"id": "a", "notes": "n" * 70000}).status_code == 413
        assert c.put("/api/users/u/items/a", json={"id": "a", "notes": "n" * 1000}).status_code == 204


def test_backup_keeps_history_fields(tmp_path):
    """Récit, voyage, repères sur la photo et sources Wikipédia passent par la sauvegarde et la restauration."""
    m = load_app(tmp_path)
    it = {"id": "r1", "denomination": "Louis d’or", "year": 1690, "story": "Trouvée **au grenier**",
          "journey": [{"id": "j1", "k": "mint", "p": "Paris", "lat": 48.857, "lon": 2.352, "y": 1690, "sure": True, "n": ""}],
          "pins": [{"id": "p1", "m": "im1", "x": 30, "y": 40, "t": "Lettre A"}, {"id": "p2", "m": "im1", "x": 50, "y": 50, "c": "portrait", "h": "Portrait", "t": "Tête laurée"}],
          "sources": [{"id": "s1", "title": "Louis XIV", "text": "Roi de France", "d": 1}], "legend": "LVD XIIII D G FR ET NAV REX",
          "exergue": "", "findspot": "Champ près de Rouen"}
    with TestClient(m["main"].app) as c:
        c.put("/api/users/u", json={"id": "u", "name": "u"})
        c.put("/api/users/u/meta/prefs", json={"people": [{"id": "louis xiv", "title": "Louis XIV", "text": "…"}]})
        assert c.put("/api/users/u/items/r1", json=it).status_code == 204
        name = c.post("/api/backups").json()["name"]
        c.delete("/api/users/u/items/r1")
        assert c.post(f"/api/backups/{name}/restore").status_code == 200
        back = {i["id"]: i for i in c.get("/api/users/u/items").json()}["r1"]
        for k in ("story", "journey", "pins", "sources", "legend", "findspot"):
            assert back[k] == it[k], k


def test_security_headers(client):
    h = client.get("/api/health").headers
    assert "camera=(self)" in h["permissions-policy"] and h["cross-origin-opener-policy"] == "same-origin"
    assert "frame-ancestors 'none'" in h["content-security-policy"]


def test_backup_is_checked_after_writing(tmp_path):
    m = load_app(tmp_path)
    with TestClient(m["main"].app):
        name = m["backup"].run_backup("manuel")
        import sqlite3
        c = sqlite3.connect(m["config"].BACKUP_DIR / name)
        assert c.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
        c.close()


def test_numista_image_only_from_numista(tmp_path, monkeypatch):
    m = load_app(tmp_path)
    urls = []

    class Stream:
        status_code, headers = 200, {"content-type": "image/jpeg"}
        async def __aenter__(self): return self
        async def __aexit__(self, *a): pass
        async def aiter_bytes(self):
            yield b"\xff\xd8\xff" + b"0" * 10

    class Client:
        def __init__(self, *a, **k): assert k.get("follow_redirects") is False
        async def __aenter__(self): return self
        async def __aexit__(self, *a): pass
        def stream(self, method, url, **k):
            urls.append(url)
            return Stream()

    monkeypatch.setattr(m["routes"].httpx, "AsyncClient", Client)
    with TestClient(m["main"].app) as c:
        ok = c.get("/api/numista-image", params={"u": "https://en.numista.com/catalogue/photos/france/a-original.jpg"})
        assert ok.status_code == 200 and ok.headers["content-type"] == "image/jpeg"
        for bad in ("http://en.numista.com/a.jpg", "https://numista.com.evil.org/a.jpg", "https://127.0.0.1/a.jpg",
                    "https://user@en.numista.com/a.jpg", "https://en.numista.com:8443/a.jpg", "file:///etc/passwd"):
            assert c.get("/api/numista-image", params={"u": bad}).status_code == 400, bad
        assert len(urls) == 1


def test_numista_image_redirects_stay_on_numista(tmp_path, monkeypatch):
    m = load_app(tmp_path)
    hops = {"https://en.numista.com/a.jpg": "https://www.numista.com/b.jpg",
            "https://en.numista.com/evil.jpg": "https://evil.example/x.jpg"}

    class Stream:
        def __init__(self, url):
            loc = hops.get(url)
            self.status_code = 302 if loc else 200
            self.headers = {"location": loc} if loc else {"content-type": "image/png"}
        async def __aenter__(self): return self
        async def __aexit__(self, *a): pass
        async def aiter_bytes(self):
            yield b"\x89PNG"

    class Client:
        def __init__(self, *a, **k): pass
        async def __aenter__(self): return self
        async def __aexit__(self, *a): pass
        def stream(self, method, url, **k): return Stream(url)

    monkeypatch.setattr(m["routes"].httpx, "AsyncClient", Client)
    with TestClient(m["main"].app) as c:
        assert c.get("/api/numista-image", params={"u": "https://en.numista.com/a.jpg"}).status_code == 200
        r = c.get("/api/numista-image", params={"u": "https://en.numista.com/evil.jpg"})
        assert r.status_code == 502 and "hors de numista.com" in r.json()["detail"]
