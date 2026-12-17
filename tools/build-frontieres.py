"""Prépare les frontières historiques de l'atlas (frontend/vendor/frontieres/) à partir de Cliopatria.

Source : https://github.com/Seshat-Global-History-Databank/cliopatria (CC BY 4.0), fichier cliopatria.geojson dézippé.
Noms français et pages Wikipédia : Wikidata (CC0), interrogé avec les seuls identifiants publics des entités.

    python tools/build-frontieres.py <cliopatria.geojson> <commande mapshaper> [dossier de travail]

Modifications par rapport à la source : contours simplifiés, regroupements « (…) » et relations écartés (leurs composantes
sont gardées), découpage par période. Une tranche = toutes les entités dont les dates rencontrent la période.
"""
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

SLICES = [-3400, -2000, -1000, -500, -250, 0, 250, 500, 750, 1000, 1200, 1350, 1500, 1600, 1700, 1780, 1815, 1860, 1900, 1920, 1946, 1975, 2025]
KEEP = "6%"
OUT = os.path.join(os.path.dirname(__file__), "..", "frontend", "vendor", "frontieres")


def labels(ids):
    """identifiant Wikidata -> [nom français, page Wikipédia française]"""
    out = {}
    for i in range(0, len(ids), 50):
        q = urllib.parse.urlencode({"action": "wbgetentities", "ids": "|".join(ids[i:i + 50]), "props": "labels|sitelinks", "languages": "fr", "sitefilter": "frwiki", "format": "json"})
        req = urllib.request.Request("https://www.wikidata.org/w/api.php?" + q, headers={"User-Agent": "build-frontieres/1.0 (script hors ligne)"})
        while True:
            try:
                data = json.load(urllib.request.urlopen(req, timeout=60))
                break
            except urllib.error.HTTPError as e:     # trop de demandes : on attend le délai annoncé
                if e.code != 429:
                    raise
                time.sleep(int(e.headers.get("Retry-After") or 60))
        for k, e in data.get("entities", {}).items():
            out[k] = [e.get("labels", {}).get("fr", {}).get("value", ""), e.get("sitelinks", {}).get("frwiki", {}).get("title", "")]
        time.sleep(3)
    return out


def main(src, mapshaper, work="."):
    feats = [f for f in json.load(open(src, encoding="utf8"))["features"]
             if f["properties"]["Type"] == "POLITY" and not f["properties"]["Name"].startswith("(")]
    cache = os.path.join(work, "labels.json")
    if os.path.exists(cache):
        lab = json.load(open(cache, encoding="utf8"))
    else:
        lab = labels(sorted({f["properties"]["Wikidata"] for f in feats if str(f["properties"]["Wikidata"]).startswith("Q")}))
        json.dump(lab, open(cache, "w", encoding="utf8"), ensure_ascii=False)
    names, index = [], {}
    for f in feats:
        p = f["properties"]
        key = (p["Name"], p["Wikidata"])
        if key not in index:
            index[key] = len(names)
            fr = lab.get(p["Wikidata"]) or ["", ""]
            names.append([fr[0], p["Name"], p["Wikidata"] or "", fr[1]])
        f["properties"] = {"i": index[key], "a": p["FromYear"], "b": p["ToYear"]}
    os.makedirs(OUT, exist_ok=True)
    for a, b in zip(SLICES, SLICES[1:]):
        part = [f for f in feats if f["properties"]["a"] < b and f["properties"]["b"] >= a]
        tmp = os.path.join(work, f"t{a}.geojson")
        json.dump({"type": "FeatureCollection", "features": part}, open(tmp, "w", encoding="utf8"))
        out = os.path.join(OUT, f"{a}.json")
        subprocess.run(f'{mapshaper} "{tmp}" -rename-layers e -simplify {KEEP} keep-shapes -o "{out}" format=topojson quantization=8000 force', shell=True, check=True, capture_output=True)
        os.remove(tmp)
        print(a, b, len(part), os.path.getsize(out) // 1024, "Ko")
    json.dump({"slices": SLICES, "names": names}, open(os.path.join(OUT, "index.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print(len(names), "entités,", sum(1 for n in names if n[0]), "avec un nom français")


if __name__ == "__main__":
    main(*sys.argv[1:])
