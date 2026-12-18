"""Prépare la couche « peuples et cultures » de l'atlas (frontend/vendor/peuples/) à partir de historical-basemaps.

Source : https://github.com/aourednik/historical-basemaps (André Ourednik, GPL-3.0), fichiers geojson/world_*.geojson.
Elle complète Cliopatria là où il n'y a pas d'État cartographié : chasseurs-cueilleurs, chefferies, cultures archéologiques,
royaumes d'Afrique, d'Asie et d'Amérique absents de Cliopatria. Une carte par année repère, et non une chronologie continue.

    python tools/build-peuples.py <dossier des world_*.geojson> <commande mapshaper> [dossier de travail]

Modifications par rapport à la source : zones sans nom écartées, contours simplifiés, noms génériques traduits en français
(les noms propres restent ceux de la source), carte de 1492 et cartes postérieures à 1900 écartées (Cliopatria y couvre le monde entier).
"""
import glob
import json
import os
import re
import subprocess
import sys

KEEP = "8%"
LAST = 1900
SKIP = {1492}   # carte très détaillée en Amérique du Nord, mais faite de territoires qui se chevauchent : celle de 1500 suffit
OUT = os.path.join(os.path.dirname(__file__), "..", "frontend", "vendor", "peuples")

# noms génériques de la source -> français ; les autres noms sont gardés tels quels
FR = {
    "Aboriginal tribes": "Tribus aborigènes",
    "Adena Culture": "Culture Adena",
    "Amazon hunter-gatherers": "Chasseurs-cueilleurs d’Amazonie",
    "Anatolian tribes": "Tribus anatoliennes",
    "Andean hunter-gatherers": "Chasseurs-cueilleurs des Andes",
    "Andean states and chiefdoms": "États et chefferies des Andes",
    "Arabian pastoral nomads": "Pasteurs nomades d’Arabie",
    "Archaic Amerindian hunter-gatherers": "Chasseurs-cueilleurs amérindiens archaïques",
    "Arctic marine mammal hunters": "Chasseurs de mammifères marins de l’Arctique",
    "Australian aboriginal hunter-gatherers": "Chasseurs-cueilleurs aborigènes d’Australie",
    "Austro-Asiatic rice cultures": "Riziculteurs austroasiatiques",
    "Aymara kingdoms": "Royaumes aymaras",
    "Baltic tribes": "Tribus baltes",
    "Bantu peoples": "Peuples bantous",
    "Beja people": "Bedjas",
    "Bell-shaped burials culture": "Culture des sépultures en cloche",
    "Berber Tribes": "Tribus berbères",
    "Brushed Pottery culture": "Culture de la céramique brossée",
    "Burmese kingdoms": "Royaumes birmans",
    "Caloosahatchee culture": "Culture Caloosahatchee",
    "Caribbean hunter-gatherers": "Chasseurs-cueilleurs des Caraïbes",
    "Catacomb culture": "Culture des catacombes",
    "Celtic kingdoms": "Royaumes celtes",
    "Champa City States": "Cités du Champa",
    "Desert hunter-gatherers": "Chasseurs-cueilleurs du désert",
    "Eastern North American hunter-gatherers": "Chasseurs-cueilleurs de l’est de l’Amérique du Nord",
    "Ethiopian Highland Peoples": "Peuples des hauts plateaux éthiopiens",
    "Ethiopian highland farmers": "Agriculteurs des hauts plateaux éthiopiens",
    "Finno-Ugric taiga hunter-gatherers": "Chasseurs-cueilleurs finno-ougriens de la taïga",
    "Germanic tribes": "Tribus germaniques",
    "Greek city-states": "Cités grecques",
    "Hallstatt culture": "Culture de Hallstatt",
    "Hausa States": "États haoussas",
    "Hindu kingdoms": "Royaumes hindous",
    "Hindu kingdoms and republics": "Royaumes et républiques hindous",
    "Hindu states": "États hindous",
    "Hopewell Culture": "Culture Hopewell",
    "Hunters-gatherers": "Chasseurs-cueilleurs",
    "Hurrian Kingdoms": "Royaumes hourrites",
    "Iranian pastoralists": "Pasteurs iraniens",
    "Iron Age megalith cultures": "Cultures mégalithiques de l’âge du fer",
    "Islamic and Hindu states": "États musulmans et hindous",
    "Islamic city-states": "Cités-États musulmanes",
    "Islamic states": "États musulmans",
    "Japan (Warring States)": "Japon (époque Sengoku)",
    "Laotian states": "États laotiens",
    "Late Jomon culture": "Jōmon final",
    "La Tène culture": "Culture de La Tène",
    "Lombard principalities": "Principautés lombardes",
    "Lusatian culture": "Culture lusacienne",
    "Mahratta states": "États marathes",
    "Maize farmers": "Cultivateurs de maïs",
    "Malaysian Islamic states": "États musulmans de Malaisie",
    "Manioc farmers": "Cultivateurs de manioc",
    "Maratha Confederacy": "Confédération marathe",
    "Maya chiefdoms and states": "Chefferies et États mayas",
    "Maya city-states": "Cités mayas",
    "Maya states": "États mayas",
    "Mesoamerican city-states and chiefdoms": "Cités et chefferies mésoaméricaines",
    "Mesoamerican hunter-gatherers and maïze farmers": "Chasseurs-cueilleurs et cultivateurs de maïs mésoaméricains",
    "Mon States": "États môns",
    "Mossi States": "Royaumes mossis",
    "N. European Bronze Age cultures": "Cultures de l’âge du bronze d’Europe du Nord",
    "North American Pacific foraging, hunting and fishing peoples": "Chasseurs, pêcheurs et cueilleurs de la côte pacifique",
    "Paleo-Siberian hunter-gatherers": "Chasseurs-cueilleurs paléosibériens",
    "Pampas cultures": "Peuples de la pampa",
    "Papal States": "États pontificaux",
    "Papuan neolithic farmers": "Agriculteurs néolithiques papous",
    "Patagonian shellfish and marine mammal hunters": "Pêcheurs et chasseurs de mammifères marins de Patagonie",
    "Plain bison hunters": "Chasseurs de bisons des Plaines",
    "Plain-Pottery culture": "Culture de la céramique lisse",
    "Plateau fichers and hunter gatherers": "Pêcheurs et chasseurs-cueilleurs du Plateau",
    "Pomeranian culture": "Culture poméranienne",
    "Proto-Altaic pastoralists": "Pasteurs proto-altaïques",
    "Proto-Scythian culture": "Culture proto-scythe",
    "Proto-Thai cultures": "Cultures proto-thaïes",
    "Proto-Tibetan cultures": "Cultures proto-tibétaines",
    "Rajput Clans and Small States": "Clans et petits États rajputs",
    "Rajput kingdoms": "Royaumes rajputs",
    "Saharan Nomadic Tribes": "Tribus nomades du Sahara",
    "Saharan pastoral nomads": "Pasteurs nomades du Sahara",
    "Savanna hunter-gatherers": "Chasseurs-cueilleurs de la savane",
    "Shan states": "États shans",
    "Shellfish gatherers": "Ramasseurs de coquillages",
    "Sinhalese kingdoms": "Royaumes cinghalais",
    "Sixteen Kingdoms": "Seize Royaumes",
    "Slavic tribes": "Tribus slaves",
    "Slavonic tribes": "Tribus slaves",
    "Subarctic forest hunter-gatherers": "Chasseurs-cueilleurs de la forêt subarctique",
    "Swiss Confederation": "Confédération suisse",
    "Taiwanese Tribes": "Tribus de Taïwan",
    "Tasmanian hunter-gatherers": "Chasseurs-cueilleurs de Tasmanie",
    "Thai Kingdoms": "Royaumes thaïs",
    "Tuareg Nomadic Tribes": "Tribus nomades touarègues",
    "Tungusic Tribes": "Tribus toungouses",
    "Turcik tribes": "Tribus turciques",
    "Urnfield cultures": "Culture des champs d’urnes",
    "West African cereal farmers": "Céréaliculteurs d’Afrique de l’Ouest",
    "Yamnaya culture": "Culture Yamna",
    "Zhou states": "États Zhou",
    "central Asian khanates": "Khanats d’Asie centrale",
    "city-states": "Cités-États",
    "minor Hindu and Buddhist kingdoms": "Petits royaumes hindous et bouddhistes",
    "minor Hindu and Buddhist states": "Petits États hindous et bouddhistes",
    "minor Hindu kingdoms": "Petits royaumes hindous",
    "minor states": "Petits États",
    "minor states under Indian influence": "Petits États sous influence indienne",
    "state societies and Aramaean kingdoms": "Sociétés étatiques et royaumes araméens",
}


def fr(n):
    if n in FR:
        return FR[n]
    m = re.fullmatch(r"(.+?) [Cc]ulture", n)          # « Hopewell Culture » -> « Culture Hopewell »
    if m:
        return "Culture " + m.group(1)
    m = re.fullmatch(r"(.+?) [Cc]omplex", n)
    if m:
        return "Complexe " + m.group(1)
    m = re.fullmatch(r"(.+?) Khanate", n)
    if m:
        return "Khanat " + m.group(1)
    return n


def year(path):
    s = os.path.basename(path)[6:-8]
    return -int(s[2:]) if s.startswith("bc") else int(s)


def main(src, mapshaper, work="."):
    files = sorted((year(p), p) for p in glob.glob(os.path.join(src, "world_*.geojson")))
    files = [(y, p) for y, p in files if -4000 <= y <= LAST and y not in SKIP]
    names, index, years = [], {}, []
    os.makedirs(OUT, exist_ok=True)
    for y, p in files:
        feats = []
        for f in json.load(open(p, encoding="utf8"))["features"]:
            n = (f["properties"].get("NAME") or "").strip()
            if not n or not f.get("geometry"):
                continue
            if n not in index:
                index[n] = len(names)
                names.append([fr(n), n])
            prec = f["properties"].get("BORDERPRECISION")
            feats.append({"type": "Feature", "geometry": f["geometry"], "properties": {"i": index[n], "p": prec if prec in (1, 2, 3) else 1}})
        tmp = os.path.join(work, f"p{y}.geojson")
        json.dump({"type": "FeatureCollection", "features": feats}, open(tmp, "w", encoding="utf8"))
        out = os.path.join(OUT, f"{y}.json")
        subprocess.run(f'{mapshaper} "{tmp}" -rename-layers e -simplify {KEEP} keep-shapes -o "{out}" format=topojson quantization=8000 force', shell=True, check=True, capture_output=True)
        os.remove(tmp)
        years.append(y)
        print(y, len(feats), os.path.getsize(out) // 1024, "Ko")
    json.dump({"years": years, "names": names}, open(os.path.join(OUT, "index.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print(len(names), "noms,", sum(1 for n in names if n[0] != n[1]), "traduits")


if __name__ == "__main__":
    main(*sys.argv[1:])
