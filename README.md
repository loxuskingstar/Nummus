# Nummus

**Un gestionnaire de collection de pièces et de billets, tourné vers l’histoire des monnaies.**

Nummus range votre collection, de la pièce de 2 € commémorative au denier romain. Il raconte aussi ce qu’il y a derrière chaque pièce : qui l’a fait frapper, où, à quelle époque, ce qu’elle valait, et sur quel territoire elle circulait.

Tout tourne chez vous : un seul conteneur Docker, une base SQLite, aucun service extérieur obligatoire. Vos données restent dans un seul dossier, `data/`.

> Projet personnel, partagé tel quel : il n’est pas maintenu activement.

---

## Sommaire

- [Installation](#installation)
- [Premiers pas](#premiers-pas)
- [Fonctionnalités](#fonctionnalités)
- [Sauvegarder et déménager ses données](#sauvegarder-et-déménager-ses-données)
- [Réglages du serveur](#réglages-du-serveur)
- [Accès depuis l’extérieur (HTTPS)](#accès-depuis-lextérieur-https)
- [Sécurité : ce qu’il faut savoir](#sécurité--ce-quil-faut-savoir)
- [Pour les développeurs](#pour-les-développeurs)
- [Licence et sources](#licence-et-sources)

---

## Installation

Il faut Docker et Docker Compose.

```bash
git clone https://github.com/loxuskingstar/Nummus.git
cd Nummus
cp .env.example .env
```

Ouvrez `.env` et renseignez au minimum :

- `NUMMUS_PASSWORD` : le mot de passe d’accès. Laissé vide, il n’y a pas d’authentification, ce qui est à réserver à un réseau de confiance.
- `NUMMUS_UID` et `NUMMUS_GID` : votre utilisateur, donnés par `id -u` et `id -g`, pour que les fichiers de `data/` vous appartiennent.

Puis lancez :

```bash
docker compose up -d --build
```

Nummus est disponible sur <http://localhost:8080>. L’identifiant par défaut est `nummus`.

Si le conteneur ne peut pas écrire dans `data/`, donnez-lui le dossier : `sudo chown -R 1000:1000 data`, avec vos propres UID et GID.

### Mettre à jour

```bash
git pull
docker compose up -d --build
```

Si la structure de la base a changé, elle est mise à jour au démarrage, après une copie de sécurité automatique dans `data/backups/`.

### Sans serveur

L’interface peut aussi fonctionner seule, entièrement dans le navigateur (IndexedDB). Remplacez le contenu de `frontend/config.js` par `window.NUMMUS_CONFIG={storage:'indexeddb'};`, puis servez le dossier `frontend/` avec n’importe quel serveur statique.

---

## Premiers pas

1. **Ajouter une pièce** : bouton *Ajouter*. Seuls la dénomination et le pays sont vraiment utiles au départ ; le reste se complète plus tard.
2. **Importer une collection existante** : *Constituer › Saisie et import* accepte un fichier CSV ou Excel, ou un simple collage depuis un tableur. Vous choisissez quelle colonne va dans quel champ.
3. **Compléter avec Numista** (facultatif) : avec une clé `NUMISTA_API_KEY`, une recherche pré-remplit souverain, atelier, légendes, graveurs et série. Les photos d’avers et de revers du type qui couvre votre millésime deviennent les images de la fiche, avec leur crédit, jusqu’à ce que vous les remplaciez par les vôtres (bouton **Ma photo**). Le bouton de cadrage pose un cercle, un carré ou un rectangle sur une photo Numista pour masquer son fond blanc. L’image reste sur numista.com : le cadre est simplement appliqué à l’affichage (la visionneuse plein écran et la lecture de l’objet montrent l’image entière). Pour ne pas les utiliser, décochez l’option dans Réglages > Intégrations.
4. **Explorer** : ouvrez une fiche, puis *Histoire* pour sa page « récit ». Ou passez par le menu *Explorer* : Atlas, Histoire et Apprendre.

L’application s’installe sur téléphone ou ordinateur comme une application, et fonctionne hors ligne. L’installation demande HTTPS, voir plus bas.

---

## Fonctionnalités

Chaque module s’active ou se désactive dans *Réglages › Modules* ; désactiver un module ne supprime aucune donnée.

### La collection

- **Fiches complètes** pour les pièces et les billets : photos recto et verso, métal, poids, diamètre, état, atelier, exergue, légendes, références de catalogue, provenance, prix payé et valeur estimée.
- **Recherche avancée** avec opérateurs (`metal:argent pays:france annee:1900..1950`, `poids:>10`, `-souvenir`), filtres, tris et vues en grille ou en liste.
- **Wishlist** : priorité, prix maximal, état minimal, budget, et alerte quand une pièce ajoutée ressemble à un souhait.
- **Types et doubles** :
  - **Regrouper par type** (bouton à côté de grille / liste) : les fiches d’un même type s’empilent en une seule carte, avec la période, le nombre d’années, d’exemplaires et de doubles, et une pastille par année qui ouvre sa fiche. Deux fiches sont du même type quand elles ont le même N° Numista, ou la même nature, le même pays, émetteur, souverain, dénomination et métal ;
  - **fiche du type** : la grille des millésimes montre les années possédées, celles en wishlist et, avec un N° Numista, les années frappées qui manquent, avec leur tirage. Une année manquante passe en wishlist d’un clic ;
  - **quantités** réglables par − / + dans la fiche du type et dans chaque fiche ;
  - **« Proposer les doubles à l’échange »** marque à échanger les fiches en plusieurs exemplaires ; le filtre « Avec doubles » et le tri « Type puis année » aident à les passer en revue ;
  - **« Compléter les autres années »** recopie les caractéristiques et les photos Numista de la fiche la plus complète dans les champs vides des autres, sans rien écraser.
- **Séries** : millésimes d’un type ou liste libre, cases manquantes, objectifs et échéances.
- **Rangement** : classeurs, plateaux, boîtes et capsules. Pour chaque pièce, son emplacement, et pour chaque emplacement, sa pièce. Plans imprimables, étiquettes et QR codes qui renvoient à la fiche.
- **Recherche éclair** : en bourse, vérifier en deux secondes si une pièce est déjà dans la collection.
- **Billets** : album par pays et par série, comparaison à taille réelle, personnages et lieux représentés. Lecture des numéros de série : numéros remarquables, et pays d’impression des billets en euros.
- **Plusieurs collections** (profils), favoris, corbeille gardée 30 jours, et un journal pour noter découvertes, bourses et rencontres.

### Explorer : géographie, histoire, apprentissage

Le menu *Explorer* tient en trois pages :

- **Atlas** :
  - *Le monde de la collection* : les pays s’éclairent selon le nombre d’exemplaires, avec les ateliers de frappe et les grands trésors en couches, et un filtre par grande époque ;
  - un clic sur un pays ouvre sa fiche : époques et dénominations représentées, dynasties et régimes, unions monétaires, grands repères historiques, vos pièces ;
  - un clic sur un atelier ou un trésor montre ses pièces, ou celles de la même époque ;
  - en vue d’ensemble : la couverture de chaque continent, la pièce la plus ancienne et la plus lointaine ;
  - *Frontières d’époque* : l’atlas historique (voir plus bas).
- **Histoire** :
  - *Époques* : une frise de la collection sur cinq grandes époques, avec pour chacune un texte qui la raconte, ses repères monétaires et politiques et vos pièces ;
  - *Dynasties* : une frise de toutes vos dynasties, puis pour chacune la succession des règnes. Les règnes représentés sont pleins, ceux qui vous manquent en pointillés. Un clic sur un souverain donne son règne, vos pièces, les événements de son temps et sa notice ;
  - *Arbre généalogique* (bouton dans Dynasties) : les filiations connues des grandes maisons, des Julio-Claudiens aux Windsor, en passant par les Capétiens, les Habsbourg, les Romanov, les Ming ou les Ottomans. Les souverains représentés dans la collection sont pleins, avec la vignette de votre pièce. Les adoptions sont en tirets et les longues lignées sans souverain sont resserrées en un maillon. Les arbres se déplacent et se zooment ;
  - *Familles et unions*, *Récits* et *Décodeur*.
- **Apprendre** :
  - un quiz de dix questions tirées de vos pièces (pays, siècle, souverain) et des repères de l’app (familles de monnaies, unions, trésors, grandes dates). Chaque réponse est expliquée. Au clavier, A à D pour répondre et Entrée pour continuer ;
  - les parcours guidés et un « Le saviez-vous ? » qui change chaque jour.


### L’histoire derrière les pièces

- **Page « récit » de chaque pièce** :
  - le souverain et son époque, avec les événements de son temps ;
  - le territoire d’alors, sur une carte ;
  - la légende décodée : latin, grec, arabe, caractères chinois, abréviations royales, lettres d’atelier ;
  - ce que valait la pièce : en francs et en euros depuis 1875, en as sous Auguste, en livres tournois au XVIIIᵉ siècle ;
  - son voyage, de l’atelier à votre collection ;
  - votre propre récit et des extraits de Wikipédia avec leur source.
- **Statuts et reste à faire** :
  - des pastilles de couleur sur les cartes (« À compléter », « À vendre », « À photographier »…), à renommer, recolorer ou compléter dans Réglages > Statuts ;
  - un texte « Reste à faire » par fiche, dont la première ligne s’affiche sur la carte, et un bouton « C’est fait » ;
  - au-dessus de la collection, une barre de compteurs permet de filtrer d’un clic. Dans la recherche : `statut:vendre`, `is:afaire`, `afaire:tranche`. Les statuts s’appliquent aussi à une sélection ;
  - les statuts et le reste à faire ne sont jamais montrés en mode vitrine.
- **Photos** :
  - **Photographier** ouvre l’appareil photo du téléphone : un contour vert apparaît quand la pièce ou le billet est repéré. Une fois l’avers pris, l’application enchaîne sur le revers ;
  - chaque photo, prise sur place ou importée, est détectée et cadrée automatiquement : il ne reste qu’à ajuster ;
  - l’appareil photo en direct demande HTTPS ou localhost. Sur le réseau local en HTTP, le téléphone propose son appareil photo ou sa galerie à la place, et le cadrage automatique s’applique de la même façon.
- **Lecture de l’objet** :
  - une légende illustrée de chaque face : des numéros posés sur la photo, colorés selon ce qu’ils désignent (effigie, légende, date, atelier, symbole, élément de sécurité d’un billet…) ;
  - chaque numéro est expliqué à côté, et survoler l’un ou l’autre éclaire l’endroit sur la photo ;
  - ce que la fiche sait déjà (légende décodée, atelier, date, souverain) est proposé en un geste ;
  - la planche s’exporte en image, prête à partager.
- **Atlas historique** :
  - vos pièces sur la carte politique de leur année, de l’Antiquité à aujourd’hui ;
  - un défilement d’année en année ;
  - hors des grands États, les peuples et cultures de l’époque : chasseurs-cueilleurs, chefferies, royaumes d’Afrique, d’Asie et d’Amérique.
- **Antiquité** :
  - plus de 110 empereurs, impératrices, rois hellénistiques et souverains byzantins ;
  - lecture de l’exergue des monnaies du Bas-Empire (PLG, TRP, SMANTB, CONOB…), qui place la pièce sur son atelier ;
  - datation par la titulature : « TR P XX » de Trajan donne 115-116 ;
  - les figures des revers (Providentia, Annona, Securitas…), leurs attributs et ce qu’elles expriment ;
  - les cités grecques, les peuples gaulois et les ateliers provinciaux (Nîmes, Lyon, Alexandrie) ;
  - des liens directs vers les catalogues en ligne CRRO, RPC, OCRE et PELLA.
- **Monnaies royales** :
  - des Mérovingiens à Louis XVI ;
  - les légendes royales et les lettres d’atelier ;
  - le cours légal en livres tournois, avec sa conversion en francs.
- **Asie** :
  - lecture des sapèques chinoises, japonaises et coréennes, dans les deux sens de lecture : 乾隆通寶 donne l’ère Qianlong (1736-1795) ;
  - empereurs Ming et Qing, ères japonaises (« Meiji 10 », « 昭和五十年 », même écrit de droite à gauche) et calendrier de la république de Chine.
- **Monde de l’islam** :
  - califes, sultans ottomans, empereurs moghols et shahs de Perse ;
  - formules arabes des monnaies décodées ;
  - conversion exacte des années de l’Hégire, et datation des monnaies ottomanes par l’année d’avènement et l’année de règne (« 1223/25 »).
- **Amériques espagnoles** : réaux de huit, ateliers de Mexico, Potosí, Lima, Bogotá et leurs marques (Mo, PTS, LIMAE, NR…), pesos des indépendances.
- **Familles de monnaies, grands trésors, parcours guidés** : « Le monde grec », « Deux mille ans de sapèques », « Le monde de l’islam en monnaies », « Le real de huit, première monnaie mondiale »…
- **Ateliers monétaires** : sur l’Atlas, et une page pour placer les ateliers que le répertoire ne connaît pas.

Les rapprochements automatiques sont toujours signalés comme tels. Wikipédia n’est interrogée que quand vous le demandez, et seulement avec les mots cherchés.

### Analyser et partager

Les pages proches sont regroupées dans le menu : une barre d’onglets en haut de page permet de passer de l’une à l’autre (*Saisie et import*, *Wishlist et favoris*, *Catalogues et séries*, *Statistiques*, *Visualisations*, *Rangement et étiquettes*, *Contrôle et corbeille*).

- **Statistiques** :
  - en tête, les chiffres clés : exemplaires, pays, continents, siècles, dynasties, souverains, ateliers, valeur ;
  - une carte du monde de la collection, la couverture de chaque continent, les siècles colorés par époque, l’avancement par dynastie, les records (plus ancienne, plus lourde…), les unions monétaires et les familles de monnaies ;
  - puis la valeur, le métal fin et la complétude des fiches. Les cartes se réordonnent ou se masquent avec *Personnaliser*.
- **Rapport mensuel** et **Remonter le temps** (la collection à une date donnée, les entrées et sorties entre deux dates), dans le même groupe.
- **Visualisations** :
  - un *Réseau* qui relie les pièces par graveur, atelier, souverain, trésor ou série ;
  - un *Sunburst* et une *Treemap* par géographie, époque ou métal. On clique un bloc pour y entrer et on remonte par le fil d’Ariane ;
  - la *Table de travail*.
- **Pistes et diversité** : comparer jusqu’à quatre exemplaires avec un zoom synchronisé, et repérer des poids ou diamètres qui s’écartent.
- **Succès** :
  - des paliers qui suivent votre propre collection : pays et continents, époques et dynasties, métaux, connaissance (ateliers, états), documentation des fiches, rangement, quiz et parcours ;
  - chaque critère est une carte avec sa progression, ses médailles (facile, intermédiaire, difficile, légendaire) et le prochain palier. En tête, les succès presque obtenus et les derniers obtenus.
- **Outils et glossaire** :
  - une recherche et des catégories (*Dater*, *Peser et estimer*, *Identifier*, *Glossaire*) ;
  - on y trouve les ères japonaises, l’Hégire, l’ère bouddhiste, le calendrier républicain, les chiffres romains dans les deux sens, la valeur métal, les poids anciens, les poinçons, les symboles, l’échelle des grades des pièces et des billets, et le glossaire.
- **Audit** : fiches incomplètes, valeurs incohérentes, intégrité de la base.
- **Rapport mensuel** et dossier d’assurance en un clic.
- **Expositions** :
  - des salles et des textes, à exporter en une page HTML autonome ou à partager par un lien en lecture seule (révocable) ;
  - jamais de prix, de provenance ni d’emplacement dans ce qui est partagé.
- **Mode vitrine** : cache prix et champs privés pour montrer sa collection à l’écran.

### Confort

- **Palette de commandes** (Ctrl+K ou ⌘+K), interface simple ou avancée, thème clair ou sombre.
- **Hors ligne** : copie locale complète, et les modifications sont envoyées au retour du réseau. Si une fiche a été modifiée sur deux appareils, l’autre version est gardée (*Audit › Versions en conflit*).
- **Scanner une étiquette** : le QR code d’une étiquette ouvre directement la fiche.

---

## Sauvegarder et déménager ses données

Tout est dans `data/` :

```
data/
├── db/nummus.sqlite3   la base (photos comprises)
├── backups/            les copies de sécurité
└── logs/               les journaux
```

**Sauvegardes automatiques**

- **Copies de la base** : par défaut une fois par jour, seulement si la base a changé, et les 7 dernières sont gardées. Chaque copie est vérifiée juste après son écriture.
- **Copies faites à la main** : *Réglages › Stockage et migration › Créer une sauvegarde maintenant*. Elles ne sont jamais effacées automatiquement.
- **Copie vers un WebDAV** (Nextcloud…) : facultative, faite par le serveur, voir les réglages plus bas.

> Les sauvegardes sont sur le même disque que la base. Copiez régulièrement `data/backups/` ailleurs (`rsync`, `rclone`), ou activez le WebDAV. *Réglages › Stockage et migration* vous prévient tant qu’aucune copie n’existe hors du serveur.

**Restaurer** : *Réglages › Stockage et migration*. L’état actuel est d’abord copié (`pre-restore-…`), donc une restauration se défait.

**Changer de serveur** : arrêtez le conteneur, copiez le dossier `data/` sur le nouveau serveur, puis `docker compose up -d`.

**Exporter en JSON**, un fichier lisible et indépendant de SQLite : *Réglages › Exporter*, ou en ligne de commande :

```bash
docker compose exec nummus python -m app.cli dump /data/export.json
docker compose exec nummus python -m app.cli load /data/export.json            # fusionne
docker compose exec nummus python -m app.cli load /data/export.json --replace  # remplace
```

**Chiffrer un export** : *Réglages › Chiffrement* produit un fichier chiffré en AES-256-GCM. Le mot de passe n’est stocké nulle part : s’il est perdu, le fichier l’est aussi.

---

## Réglages du serveur

Dans `.env` :

| Variable | Rôle | Défaut |
|---|---|---|
| `NUMMUS_PASSWORD` | Mot de passe d’accès. Vide = pas d’authentification. | vide |
| `NUMMUS_USER` | Identifiant. | `nummus` |
| `NUMMUS_AUTH_MODE` | `session` : page de connexion, connexion retenue. `basic` : fenêtre du navigateur. | `session` |
| `NUMMUS_SESSION_DAYS` | Durée d’une session. | 30 |
| `NUMMUS_PORT` | Port d’accès sur la machine. | 8080 |
| `NUMISTA_API_KEY` | Clé Numista, gardée côté serveur, pour pré-remplir les fiches. | vide |
| `NUMMUS_BACKUP_EVERY_HOURS` | Fréquence des sauvegardes automatiques (0 = aucune). | 24 |
| `NUMMUS_BACKUP_KEEP` | Nombre de sauvegardes automatiques gardées. | 7 |
| `NUMMUS_WEBDAV_URL`, `_USER`, `_PASSWORD` | Copie périodique de chaque profil vers un WebDAV. | vide |
| `NUMMUS_WEBDAV_EVERY_HOURS` | Fréquence de la copie WebDAV. | 24 |
| `NUMMUS_WEBDAV_KEEP_WEEKS` | Copies hebdomadaires gardées en plus sur le WebDAV. | 0 |
| `NUMMUS_TRUST_PROXY` | Nombre de proxys devant le serveur (en général 1), pour que la limite d’essais de mot de passe vise la bonne adresse. | vide |

Réglages plus rares : `NUMMUS_MAX_IMAGE_MB` (taille d’une photo), `NUMMUS_MAX_BODY_MB` (taille d’un envoi, 64 Mo), `NUMMUS_MAX_ITEM_KB` (taille d’une fiche hors photos, 2 Mo), `NUMMUS_PRICES_URL`, `NUMMUS_FX_URL`, `NUMMUS_PRICES_TTL`. Voir `backend/app/config.py`.

---

## Accès depuis l’extérieur (HTTPS)

L’installation comme application, le mode hors ligne et le scanner d’étiquettes demandent HTTPS. Placez un proxy inverse devant le conteneur, par exemple Caddy :

```
nummus.exemple.fr {
    reverse_proxy localhost:8080
}
```

Avec nginx, relevez la taille des envois (1 Mo par défaut), sinon photos et imports échouent :

```
client_max_body_size 64m;
```

Dans les deux cas, mettez `NUMMUS_TRUST_PROXY=1`.

---

## Sécurité : ce qu’il faut savoir

- **Le mode vitrine n’est pas une protection** : il masque les prix à l’écran, mais quelqu’un de connecté peut toujours tout lire. Pour montrer votre collection à d’autres, utilisez les liens de partage des expositions.
- **Tentatives de mot de passe** : 10 erreurs en 5 minutes bloquent temporairement l’adresse. Changer le mot de passe déconnecte toutes les sessions.
- **Ce qui est refusé** : les envois trop gros. En téléversement, seuls JPEG, PNG, WebP, GIF, AVIF et PDF sont acceptés.
- **Imports assainis** : un fichier importé ne peut pas faire charger d’image extérieure.
- **Ce qui reste sur le serveur** : la clé Numista et le mot de passe WebDAV. Ils ne sont jamais envoyés au navigateur ni inclus dans les exports.
- **Ce qui n’est pas chiffré** : la base du navigateur, en mode hors ligne.

---

## Pour les développeurs

Backend FastAPI et SQLite, interface en JavaScript sans étape de compilation.

```bash
cd backend
pip install -r requirements.txt pytest
NUMMUS_DATA_DIR=../data NUMMUS_FRONTEND_DIR=../frontend uvicorn app.main:app --reload
```

- Tests : `cd backend && pytest`, puis `node --test frontend/tests/*.test.js`.
- Lint : `npm install && npm run lint`.
- Documentation de l’API : `/api/docs`.
- Données historiques :
  - elles sont dans `frontend/js/data-histoire.js`, `data-antique.js` et `data-royal.js` ;
  - `node tools/check-histoire.js` vérifie que toutes les pages Wikipédia citées existent ;
  - les cartes de l’atlas se régénèrent avec `tools/build-frontieres.py` et `tools/build-peuples.py` (voir ci-dessous).
- Migrations de schéma : ajoutez une entrée à la fin de `MIGRATIONS` dans `backend/app/migrations.py`. Les fiches étant stockées en JSON, ajouter un champ côté interface n’en demande aucune.

### Mettre à jour les cartes de l’atlas

Les deux sources évoluent : on peut régénérer les cartes embarquées quand elles publient une nouvelle version. Il faut Python 3 et [mapshaper](https://github.com/mbloch/mapshaper) (`npm install -g mapshaper`).

```bash
# États (Cliopatria) : télécharger et dézipper cliopatria.geojson depuis le dépôt Cliopatria
python tools/build-frontieres.py chemin/vers/cliopatria.geojson mapshaper dossier-de-travail

# Peuples et cultures (historical-basemaps) : récupérer le dossier geojson/ du dépôt
python tools/build-peuples.py chemin/vers/historical-basemaps/geojson mapshaper dossier-de-travail
```

Les fichiers sont écrits dans `frontend/vendor/frontieres/` et `frontend/vendor/peuples/`. Pensez ensuite à changer la version du cache dans `frontend/sw.js` (`const V=…`), pour que les navigateurs rechargent les cartes.

---

## Licence et sources

Nummus est distribué sous licence **GNU GPL v3** : voir [LICENSE](LICENSE).

Données et bibliothèques incluses :

- **Frontières des États** : [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria), Seshat Global History Databank, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Elles ont été simplifiées, et les noms français viennent de Wikidata (CC0).
- **Peuples et cultures** : [historical-basemaps](https://github.com/aourednik/historical-basemaps), André Ourednik, [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html). Les contours ont été simplifiés, les noms génériques traduits en français, et seules les cartes de −4000 à 1900 sont reprises.
- **Extraits de Wikipédia** joints aux fiches : CC BY-SA 4.0, avec leur lien.
- **Pouvoir d’achat** : coefficients de l’INSEE, séries de prix et de salaires de Jean Fourastié et d’Alfred Sauvy.
- **Bibliothèques** : d3 (ISC), topojson-client (ISC), KaTeX (MIT), qrcode-generator (MIT).
