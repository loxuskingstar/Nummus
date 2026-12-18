"""Point d'entrée : API REST (/api) + interface statique (/) servies par le même processus."""
import logging
from contextlib import asynccontextmanager
from logging.handlers import RotatingFileHandler

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from starlette.responses import JSONResponse
from starlette.middleware.gzip import GZipMiddleware

from . import backup, db, webdav
from .config import APP_VERSION, FRONTEND_DIR, LOG_DIR, MAX_BODY_BYTES
from .routes import public, router
from .security import basic_auth_middleware


def setup_logging() -> None:
    LOG_DIR.mkdir(parents=True, exist_ok=True)
    handler = RotatingFileHandler(LOG_DIR / "nummus.log", maxBytes=2_000_000, backupCount=5, encoding="utf-8")
    handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s %(message)s"))
    for name in ("nummus", "uvicorn.error", "uvicorn.access"):
        lg = logging.getLogger(name)
        if not any(isinstance(h, RotatingFileHandler) for h in lg.handlers):
            lg.addHandler(handler)
    logging.getLogger("nummus").setLevel(logging.INFO)


@asynccontextmanager
async def lifespan(_: FastAPI):
    setup_logging()
    schema = db.init()
    logging.getLogger("nummus").info("Nummus %s démarré (schéma %s)", APP_VERSION, schema)
    backup.start()
    webdav.start()
    yield


app = FastAPI(title="Nummus", version=APP_VERSION, docs_url="/api/docs", openapi_url="/api/openapi.json",
              lifespan=lifespan)
_auth = basic_auth_middleware()
if _auth:
    app.middleware("http")(_auth)


# L'application n'a ni script en ligne ni eval : seuls ses propres fichiers peuvent s'exécuter. « connect-src » reste ouvert
# parce que le mode navigateur seul appelle Numista, les cours et WebDAV directement.
APP_CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; "
           "font-src 'self' data:; connect-src 'self' data: blob: https: http:; media-src 'self' blob:; "
           "frame-src 'self' blob:; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; "
           "frame-ancestors 'none'")


@app.middleware("http")
async def security_headers(request, call_next):
    """En-têtes posés sur toutes les réponses (sans écraser ceux déjà définis par une route)."""
    r = await call_next(request)
    r.headers.setdefault("X-Content-Type-Options", "nosniff")
    r.headers.setdefault("X-Frame-Options", "DENY")
    r.headers.setdefault("Referrer-Policy", "same-origin")
    r.headers.setdefault("Permissions-Policy", "camera=(self), microphone=(), geolocation=(), payment=(), usb=()")
    r.headers.setdefault("Cross-Origin-Opener-Policy", "same-origin")
    if not request.url.path.startswith("/api/docs"):   # Swagger charge ses scripts depuis un CDN
        r.headers.setdefault("Content-Security-Policy", APP_CSP)
    return r


app.add_middleware(GZipMiddleware, minimum_size=1000)   # JSON des fiches, JS, CSS


class BodyLimit:
    """Refuse les requêtes trop grosses avant de les lire en mémoire : en-tête Content-Length d'abord, puis comptage
    des octets reçus (requêtes sans longueur annoncée)."""
    def __init__(self, app, limit: int):
        self.app, self.limit = app, limit

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        cl = dict(scope["headers"]).get(b"content-length", b"")
        if cl.isdigit() and int(cl) > self.limit:
            return await JSONResponse({"detail": "Requête trop volumineuse"}, status_code=413)(scope, receive, send)
        seen, started = 0, False

        async def counted():
            nonlocal seen
            m = await receive()
            if m["type"] == "http.request":
                seen += len(m.get("body", b""))
                if seen > self.limit:
                    raise _TooBig()
            return m

        async def tracked(m):
            nonlocal started
            started = started or m["type"] == "http.response.start"
            await send(m)
        try:
            await self.app(scope, counted, tracked)
        except _TooBig:
            if started:
                raise
            await JSONResponse({"detail": "Requête trop volumineuse"}, status_code=413)(scope, receive, send)


class _TooBig(Exception):
    pass


app.add_middleware(BodyLimit, limit=MAX_BODY_BYTES)
app.include_router(router)
app.include_router(public)
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
