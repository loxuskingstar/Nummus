"""Plusieurs appareils sur le même profil : conflits de fiches, préférences partielles, copies WebDAV."""
from conftest import load_app


def put(c, **it):
    return c.post("/api/users/u/items/bulk", json={"items": [{"id": "a", **it}]})


def test_stale_write_keeps_the_overwritten_version(client):
    assert put(client, denomination="v1", _rev="r1", _base=None).status_code == 204
    assert put(client, denomination="v2", _rev="r2", _base="r1").status_code == 204
    r = put(client, denomination="v3", _rev="r3", _base="r1")                # cet appareil n'avait pas vu r2
    assert r.status_code == 200 and r.json()["conflicts"][0]["id"] == "a"
    item = client.get("/api/users/u/items/a").json()
    assert item["denomination"] == "v3" and "_base" not in item
    kept = client.get("/api/users/u/conflicts").json()
    assert [k["item"]["denomination"] for k in kept] == ["v2"]
    client.delete(f"/api/users/u/conflicts/{kept[0]['seq']}")
    assert client.get("/api/users/u/conflicts").json() == []


def test_replayed_or_identical_write_is_not_a_conflict(client):
    put(client, denomination="v1", _rev="r1", _base=None)
    assert put(client, denomination="v1", _rev="r1", _base=None).status_code == 204      # réponse perdue puis rejouée
    assert put(client, denomination="v1", _rev="r9", _base="inconnue").status_code == 204  # même contenu
    assert put(client, denomination="import").status_code == 204                          # sans _base : pas de contrôle
    assert client.get("/api/users/u/conflicts").json() == []


def test_conflicts_are_capped(client, mods):
    mods["routes"].MAX_CONFLICTS = 3
    for n in range(6):
        put(client, denomination=f"v{n}", _rev=f"r{n}", _base="vieille")
    assert [k["item"]["denomination"] for k in client.get("/api/users/u/conflicts").json()] == ["v4", "v3", "v2"]


def test_preferences_patches_from_two_devices_merge(client):
    url = "/api/users/u/meta/prefs"
    client.put(url, json={"value": {"settings": {"theme": "dark", "view": "grid"}, "series": [{"id": "s1", "n": 1}, {"id": "s2"}]}})
    one = {"dict": {"settings": {"set": {"theme": "light"}, "del": []}}, "list": {"series": {"put": [{"id": "s3"}], "del": []}}}
    two = {"dict": {"settings": {"set": {"x": 1}, "del": ["view"]}}, "list": {"series": {"put": [{"id": "s1", "n": 2}], "del": ["s2"]}}}
    assert client.patch(url, json={"patch": one}).status_code == 204
    assert client.patch(url, json={"patch": two}).status_code == 204
    v = client.get(url).json()["value"]
    assert v["settings"] == {"theme": "light", "x": 1}
    assert v["series"] == [{"id": "s1", "n": 2}, {"id": "s3"}]
    client.patch(url, json={"patch": {"list": {"series": {"order": ["s3", "s1"]}}, "set": {"k": 5}}})
    v = client.get(url).json()["value"]
    assert [s["id"] for s in v["series"]] == ["s3", "s1"] and v["k"] == 5
    assert client.patch(url, json={"patch": {"list": {"series": {"put": [{"sans": "id"}]}}}}).status_code == 400


def test_version_token_follows_items_and_preferences(client):
    tok = lambda: client.get("/api/users/u/version").json()["token"]
    seen = [tok()]
    put(client, denomination="x"); seen.append(tok())
    client.patch("/api/users/u/meta/prefs", json={"patch": {"set": {"a": 1}}}); seen.append(tok())
    client.post("/api/users/u/items/bulk-delete", json={"ids": ["a"]}); seen.append(tok())
    assert len(set(seen)) == 4 and tok() == seen[-1]


def test_webdav_names_are_unique_and_weekly_copies_rotate(tmp_path, monkeypatch):
    m = load_app(tmp_path, NUMMUS_WEBDAV_URL="https://dav.test/x", NUMMUS_WEBDAV_KEEP_WEEKS=2)
    m["db"].init()
    with m["db"].connect() as c:
        for i, n in (("u1", "Jean"), ("u2", "jean"), ("u3", "Été")):
            c.execute("INSERT INTO users VALUES(?,?)", (i, '{"id":"%s","name":"%s"}' % (i, n)))
    urls = []

    class Client:
        def __init__(self, **k): pass
        def __enter__(self): return self
        def __exit__(self, *a): pass
        def put(self, url, **k):
            urls.append(url.rsplit("/", 1)[1])
            return type("R", (), {"raise_for_status": lambda self: None})()

    monkeypatch.setattr(m["webdav"].httpx, "Client", Client)
    assert m["webdav"].push_all(force=True) == 3
    assert len(urls) == len(set(urls)) == 6
    assert {"nummus-Jean-u1.json", "nummus-jean-u2.json"} <= set(urls) and sum("-semaine" in u for u in urls) == 3


def test_exchange_rate_follows_redirects(tmp_path, monkeypatch):
    m = load_app(tmp_path)
    import httpx
    seen = []

    def handler(req):
        seen.append(str(req.url))
        if req.url.path == "/v1/latest":
            return httpx.Response(301, headers={"location": "https://autre.test/fx"})
        return httpx.Response(200, json={"rates": {"EUR": 0.5}} if req.url.path == "/fx" else {"price": 100})

    real = httpx.AsyncClient
    monkeypatch.setattr(m["routes"].httpx, "AsyncClient", lambda **k: real(transport=httpx.MockTransport(handler), **k))
    from fastapi.testclient import TestClient
    with TestClient(m["main"].app) as c:
        assert c.get("/api/prices?cur=EUR").json()["gold"] == 50
    assert seen[0].startswith("https://api.frankfurter.dev/v1/latest")
