'use strict';
/* =====================================================================
   REPÈRES HISTORIQUES EMBARQUÉS (module Histoire)
   Faits généraux et datés, chacun relié à sa page Wikipédia en français pour vérification. Rien n'est déduit ni inventé
   à propos d'une pièce précise : l'application rapproche seulement vos fiches (année, pays, souverain, légende) de ces listes.
   L'existence des pages citées se contrôle avec : node tools/check-histoire.js
   ===================================================================== */

/* événements : début | fin | pays (codes ISO, « * » = monde, « R » = monde romain) | nature | intitulé | page Wikipédia
   nature : m monnaie, g guerre, p politique, s société, sciences, catastrophes */
const H_EVENTS=`-600||792,300|m|Premières monnaies frappées, en Lydie (date approximative)|Créséïde
-490||300|g|Bataille de Marathon|Bataille de Marathon
-480||300|g|Bataille de Salamine|Bataille de Salamine
-431|-404|300|g|Guerre du Péloponnèse|Guerre du Péloponnèse
-336|-323|300,807,818,364,760,368|p|Règne d’Alexandre le Grand, dont le monnayage circule de la Grèce à l’Inde|Alexandre le Grand
-264|-146|380,788,724,R|g|Guerres puniques entre Rome et Carthage|Guerres puniques
-211||380,R|m|Création du denier romain (vers 211 av. J.-C.)|Denier (monnaie)
-58|-50|250,056,R|g|Guerre des Gaules|Guerre des Gaules
-44||380,R|p|Assassinat de Jules César|Assassinat de Jules César
-31||380,300,818,R|g|Bataille d’Actium|Bataille d'Actium
-27||380,R|p|Octave devient Auguste : début de l’Empire romain|Auguste
64||380,R|s|Grand incendie de Rome ; Néron allège le denier vers la même époque|Grand incendie de Rome
79||380,R|s|Éruption du Vésuve : Pompéi et Herculanum ensevelies|Éruption du Vésuve en 79
117||380,R|p|Mort de Trajan : l’Empire est à son extension maximale|Trajan
212||380,R|p|Édit de Caracalla : citoyenneté romaine étendue aux hommes libres de l’Empire|Édit de Caracalla
215||380,R|m|Création de l’antoninien, double denier à la couronne radiée|Antoninien
235|284|380,R|g|Crise du IIIe siècle|Crise du troisième siècle
260|274|250,056,276,826,R|p|Empire des Gaules, avec ses propres émissions|Empire des Gaules
294||380,R|m|Follis (vers 294)|Follis
301||380,792,R|m|Édit du Maximum : Dioclétien plafonne prix et salaires|Édit du Maximum
312||380,R|m|Constantin diffuse le solidus, pièce d’or de référence pour des siècles|Solidus (monnaie)
313||380,R|p|Édit de Milan : liberté de culte dans l’Empire|Édit de Milan
330||792,R|p|Inauguration de Constantinople|Constantinople
395||380,792,R|p|Partage de l’Empire romain à la mort de Théodose|Théodose Ier
410||380,R|g|Sac de Rome par les Wisigoths|Sac de Rome (410)
476||380,R|p|Déposition de Romulus Augustule : fin de l’Empire d’Occident|Romulus Augustule
481|511|250,056|p|Règne de Clovis|Clovis Ier
622||682,*|p|L’Hégire, an 1 du calendrier musulman|Hégire
696||760,368,682|m|Réforme d’Abd al-Malik : monnaies d’or à légendes, sans image|Abd Al-Malik (calife omeyyade)
755||250|m|Pépin le Bref reprend en main la frappe du denier d’argent|Pépin le Bref
794||250,276,380,056,528|m|Charlemagne impose un denier plus lourd (vers 793-794)|Charlemagne
800||250,276,380|p|Charlemagne couronné empereur|Charlemagne
843||250,276,380|p|Traité de Verdun : partage de l’Empire carolingien|Traité de Verdun
987||250|p|Hugues Capet élu roi|Hugues Capet
1066||826|g|Bataille de Hastings|Bataille d'Hastings
1096|1099|250,376,792,760|g|Première croisade|Première croisade
1204||792,300|g|Prise de Constantinople par les croisés|Siège de Constantinople (1204)
1214||250|g|Bataille de Bouvines|Bataille de Bouvines
1252||380|m|Florence frappe le florin d’or|Fiorino
1266||250|m|Louis IX crée le gros tournois et l’écu d’or|Gros tournois
1284||380|m|Venise frappe son ducat d’or|Ducat
1337|1453|250,826|g|Guerre de Cent Ans|Guerre de Cent Ans
1347|1352|250,826,380,724,276,*|s|Peste noire en Europe|Peste noire
1360||250|m|Premier franc, « à cheval », après la captivité de Jean le Bon|Franc à cheval
1453||792,300|g|Prise de Constantinople par les Ottomans|Chute de Constantinople
1492||724,*|s|Premier voyage de Christophe Colomb|Christophe Colomb
1519||203,276,040|m|Grosses pièces d’argent de Joachimsthal (vers 1519-1520), origine du mot « thaler »|Thaler
1545||068,604,724|m|Découverte des mines d’argent de Potosí|Potosí
1562|1598|250|g|Guerres de Religion|Guerres de Religion (France)
1598||250|p|Édit de Nantes|Édit de Nantes
1618|1648|276,040,203,752,250|g|Guerre de Trente Ans|Guerre de Trente Ans
1640||250|m|Création du louis d’or, frappé mécaniquement|Louis (monnaie)
1641||250|m|Création de l’écu d’argent de Louis XIII|Écu (monnaie)
1643|1715|250|p|Règne de Louis XIV|Louis XIV
1661||752|m|Stockholms Banco émet les premiers billets de banque d’Europe|Banque de Stockholm
1685||250|p|Révocation de l’édit de Nantes|Révocation de l'édit de Nantes
1694||826|m|Fondation de la Banque d’Angleterre|Banque d'Angleterre
1716|1720|250|m|Système de Law : billets de banque, spéculation puis banqueroute|Système de Law
1726||250|m|Stabilisation de la livre tournois, pour près de soixante ans|Livre tournois
1756|1763|250,826,276,040,643,*|g|Guerre de Sept Ans|Guerre de Sept Ans
1776||840|p|Déclaration d’indépendance des États-Unis|Déclaration d'indépendance des États-Unis
1789|1799|250|p|Révolution française|Révolution française
1789|1796|250|m|Assignats : des biens nationaux au papier-monnaie déprécié|Assignat
1792||840|m|Coinage Act : naissance officielle du dollar américain|Coinage Act of 1792
1792||250|p|Proclamation de la Première République|Première République (France)
1795||250|m|Le franc devient l’unité monétaire, en système décimal|Franc français
1800||250|m|Création de la Banque de France|Banque de France
1803||250|m|Franc germinal : 5 g d’argent à 900 ‰|Franc français
1804|1814|250,056,380,528|p|Premier Empire|Premier Empire
1815||250,826,056,276,*|g|Bataille de Waterloo ; congrès de Vienne|Bataille de Waterloo
1822||076|p|Indépendance du Brésil|Indépendance du Brésil
1830||250|p|Révolution de Juillet|Trois Glorieuses
1830||056|p|Révolution belge et indépendance|Révolution belge
1848||250,276,380,040,348|p|Printemps des peuples|Printemps des peuples
1848||840|s|Ruée vers l’or en Californie|Ruée vers l'or en Californie
1852|1870|250|p|Second Empire|Second Empire
1853|1856|643,792,250,826|g|Guerre de Crimée|Guerre de Crimée
1861|1865|840|g|Guerre de Sécession ; premiers billets « greenbacks »|Guerre de Sécession
1861||380|p|Proclamation du royaume d’Italie|Royaume d'Italie (1861-1946)
1865||250,056,380,756,300|m|Union latine : pièces d’or et d’argent acceptées d’un pays à l’autre|Union monétaire latine
1870|1871|250,276|g|Guerre franco-allemande|Guerre franco-allemande de 1870
1871||276|p|Proclamation de l’Empire allemand|Empire allemand
1871||392|m|Le Japon adopte le yen|Yen
1873||752,208,578|m|Union monétaire scandinave|Union monétaire scandinave
1873||276|m|Le mark, unité monétaire de l’Empire allemand|Mark-or
1886||710|s|Ruée vers l’or du Witwatersrand|Witwatersrand
1911|1912|156,158|p|Révolution chinoise et fin de l’Empire|Révolution chinoise de 1911
1914|1918|250,276,826,056,380,040,348,792,643,840,688,*|g|Première Guerre mondiale|Première Guerre mondiale
1914||250,276,056|m|La convertibilité en or est suspendue ; monnaies de nécessité|Monnaie de nécessité
1917||643|p|Révolution russe|Révolution russe
1919||276,250,*|p|Traité de Versailles|Traité de Versailles
1922|1923|276|m|Hyperinflation allemande|Hyperinflation de la république de Weimar
1922||643,804,112,*|p|Création de l’URSS|Union des républiques socialistes soviétiques
1923||792|p|Proclamation de la république de Turquie|Turquie
1928||250|m|Franc Poincaré : le franc perd quatre cinquièmes de sa valeur or de 1914|Franc Poincaré
1929||840,*|s|Krach de Wall Street|Krach de 1929
1933||840|m|Décret 6102 : les Américains doivent remettre leur or|Executive Order 6102
1936|1939|724|g|Guerre d’Espagne|Guerre d'Espagne
1936||250|p|Front populaire ; dévaluation du franc|Front populaire (France)
1939|1945|250,276,826,056,528,380,616,643,840,392,156,208,578,300,*|g|Seconde Guerre mondiale|Seconde Guerre mondiale
1940|1944|250|p|État français (régime de Vichy)|Régime de Vichy
1944||250,*|m|Accords de Bretton Woods|Accords de Bretton Woods
1945||120,686,384,204,768,854,562,466,178,140,148,266|m|Création du franc CFA|Franc CFA
1945|1946|348|m|Hyperinflation hongroise, la plus forte jamais mesurée|Pengő
1947||356,586|p|Indépendance et partition de l’Inde|Partition des Indes
1948||276|m|Réforme monétaire : création du Deutsche Mark|Deutsche Mark
1949||276|p|Naissance de la RFA et de la RDA|Histoire de l'Allemagne depuis 1945
1949||156|p|Proclamation de la république populaire de Chine|Histoire de la république populaire de Chine
1954|1962|012,250|g|Guerre d’Algérie|Guerre d'Algérie
1957||250,276,380,056,528,442|p|Traité de Rome : Communauté économique européenne|Traité instituant la Communauté économique européenne
1958||250|p|Ve République|Cinquième République (France)
1960||250|m|Nouveau franc : 100 anciens francs en font un|Franc français
1960||120,686,384,204,768,854,562,466,178,140,148,266,180,450,566|p|Année de l’Afrique : dix-sept indépendances|Décolonisation de l'Afrique
1969||840,*|s|Premiers pas sur la Lune|Apollo 11
1971||840,*|m|Fin de la convertibilité du dollar en or|Accords de Bretton Woods
1971||826|m|Decimal Day : le Royaume-Uni passe au système décimal|Decimal Day
1973||*|s|Premier choc pétrolier|Premier choc pétrolier
1979||250,276,380,056,528,442,372,208|m|Système monétaire européen|Système monétaire européen
1989||276,*|p|Chute du mur de Berlin|Chute du mur de Berlin
1990||276|p|Réunification allemande|Réunification allemande
1991||643,804,112,233,428,440,398,860,*|p|Dislocation de l’URSS|Dislocation de l'URSS
1991|2001|688,191,705,070,807,499|g|Guerres de Yougoslavie|Guerres de Yougoslavie
1992||250,276,380,724,056,528,442,372,620,300,208,826|p|Traité de Maastricht|Traité de Maastricht
1993||203,703|p|Partition de la Tchécoslovaquie|Dissolution de la Tchécoslovaquie
1994||710|p|Fin de l’apartheid, élection de Nelson Mandela|Nelson Mandela
1999||250,276,380,724,056,528,442,372,620,040,246|m|L’euro devient la monnaie de onze pays|Euro
2002||250,276,380,724,056,528,442,372,620,040,246,300|m|Mise en circulation des pièces et billets en euros|Euro
2008||*|s|Crise financière mondiale|Crise financière mondiale de 2007-2008
2020||*|s|Pandémie de Covid-19|Pandémie de Covid-19
2022||804,643|g|Invasion de l’Ukraine par la Russie|Invasion de l'Ukraine par la Russie
2023||191|m|La Croatie adopte l’euro|Pièces en euro de la Croatie
2026||100|m|La Bulgarie adopte l’euro|Pièces en euro de la Bulgarie`
 .split('\n').map(l=>{const[a,b,z,t,n,w]=l.split('|');return{a:+a,b:b?+b:+a,z:z.split(','),t,n,w}});
const H_KIND={m:'Monnaie',g:'Guerre',p:'Politique',s:'Société et sciences'};

/* règnes : nom | début | fin | dynastie ou régime | pays | formes lues dans les fiches et légendes (facultatif) */
const H_RULERS=`Philippe II de Macédoine|-359|-336|Argéades|300,807|philippe ii de macedoine
Alexandre le Grand|-336|-323|Argéades|300,807,792,818,760,368|alexandre iii;alexandre le grand
Ptolémée Ier|-305|-283|Lagides|818|ptolemee i
Cléopâtre VII|-51|-30|Lagides|818|cleopatre
Jules César|-49|-44|République romaine|R|jules cesar;cesar
Marc Antoine|-43|-30|République romaine|R|marc antoine;antonivs
Auguste|-27|14|Julio-Claudiens|R|auguste;octave;octavien
Tibère|14|37|Julio-Claudiens|R|tibere;tiberius
Caligula|37|41|Julio-Claudiens|R|caligula
Claude|41|54|Julio-Claudiens|R|claude;claudius
Néron|54|68|Julio-Claudiens|R|neron;nero
Galba|68|69|Année des quatre empereurs|R|galba
Othon|69|69|Année des quatre empereurs|R|othon;otho
Vitellius|69|69|Année des quatre empereurs|R|vitellius
Vespasien|69|79|Flaviens|R|vespasien;vespasianus
Titus|79|81|Flaviens|R|titus
Domitien|81|96|Flaviens|R|domitien;domitianus
Nerva|96|98|Antonins|R|nerva
Trajan|98|117|Antonins|R|trajan;traianus
Hadrien|117|138|Antonins|R|hadrien;hadrianus
Antonin le Pieux|138|161|Antonins|R|antonin le pieux;antoninus pius;antonin
Marc Aurèle|161|180|Antonins|R|marc aurele;marcus aurelius
Lucius Verus|161|169|Antonins|R|lucius verus
Commode|177|192|Antonins|R|commode;commodus
Septime Sévère|193|211|Sévères|R|septime severe;septimius severus
Caracalla|198|217|Sévères|R|caracalla
Macrin|217|218|Macrin|R|macrin;macrinus
Élagabal|218|222|Sévères|R|elagabal;heliogabale
Sévère Alexandre|222|235|Sévères|R|severe alexandre;alexandre severe;severus alexander
Maximin Ier le Thrace|235|238|Empereurs-soldats|R|maximin le thrace;maximinus i
Gordien III|238|244|Empereurs-soldats|R|gordien iii;gordien
Philippe l’Arabe|244|249|Empereurs-soldats|R|philippe l'arabe;philippe l’arabe
Trajan Dèce|249|251|Empereurs-soldats|R|trajan dece
Valérien|253|260|Empereurs-soldats|R|valerien;valerianus
Gallien|253|268|Empereurs-soldats|R|gallien;gallienus
Postume|260|269|Empire des Gaules|R|postume;postumus
Claude II le Gothique|268|270|Empereurs illyriens|R|claude ii;claude le gothique
Tétricus|271|274|Empire des Gaules|R|tetricus
Aurélien|270|275|Empereurs illyriens|R|aurelien;aurelianus
Probus|276|282|Empereurs illyriens|R|probus
Dioclétien|284|305|Tétrarchie|R|diocletien;diocletianus
Maximien Hercule|286|305|Tétrarchie|R|maximien;maximien hercule
Constance Chlore|305|306|Constantiniens|R|constance chlore;constance ier
Galère|305|311|Tétrarchie|R|galere
Maxence|306|312|Tétrarchie|R|maxence
Constantin Ier|306|337|Constantiniens|R|constantin;constantin ier;constantin i;constantinus
Licinius|308|324|Tétrarchie|R|licinius
Constance II|337|361|Constantiniens|R|constance ii
Constant Ier|337|350|Constantiniens|R|constant ier;constant i
Magnence|350|353|Usurpateur|R|magnence
Julien|361|363|Constantiniens|R|julien;julien ii;julien l'apostat
Valentinien Ier|364|375|Valentiniens|R|valentinien i;valentinien ier;valentinien
Valens|364|378|Valentiniens|R|valens
Gratien|367|383|Valentiniens|R|gratien
Théodose Ier|379|395|Théodosiens|R|theodose;theodose i;theodose ier
Honorius|393|423|Théodosiens|R|honorius
Arcadius|383|408|Théodosiens|R|arcadius
Anastase Ier|491|518|Empire byzantin|792,300|anastase
Justinien Ier|527|565|Justiniens|792,300,380|justinien;justinien ier;justinien i
Héraclius|610|641|Héraclides|792,300|heraclius
Pépin le Bref|751|768|Carolingiens|250|pepin le bref
Charlemagne|768|814|Carolingiens|250,276,380,056,528|charlemagne
Louis Ier le Pieux|814|840|Carolingiens|250,276|louis le pieux;louis le debonnaire
Charles II le Chauve|843|877|Carolingiens|250|charles le chauve
Hugues Capet|987|996|Capétiens directs|250|hugues capet
Louis VII|1137|1180|Capétiens directs|250|louis vii
Philippe II Auguste|1180|1223|Capétiens directs|250|philippe auguste;philippe ii
Louis VIII|1223|1226|Capétiens directs|250|louis viii
Louis IX (Saint Louis)|1226|1270|Capétiens directs|250|louis ix;saint louis
Philippe III|1270|1285|Capétiens directs|250|philippe iii
Philippe IV le Bel|1285|1314|Capétiens directs|250|philippe iv;philippe le bel
Louis X|1314|1316|Capétiens directs|250|louis x
Philippe V|1316|1322|Capétiens directs|250|philippe v
Charles IV|1322|1328|Capétiens directs|250|charles iv
Philippe VI|1328|1350|Valois|250|philippe vi
Jean II le Bon|1350|1364|Valois|250|jean ii;jean le bon
Charles V|1364|1380|Valois|250|charles v
Charles VI|1380|1422|Valois|250|charles vi
Charles VII|1422|1461|Valois|250|charles vii
Louis XI|1461|1483|Valois|250|louis xi
Charles VIII|1483|1498|Valois|250|charles viii
Louis XII|1498|1515|Valois|250|louis xii
François Ier|1515|1547|Valois|250|francois ier;francois i
Henri II|1547|1559|Valois|250|henri ii
Charles IX|1560|1574|Valois|250|charles ix
Henri III|1574|1589|Valois|250|henri iii
Henri IV|1589|1610|Bourbons|250|henri iv
Louis XIII|1610|1643|Bourbons|250|louis xiii
Louis XIV|1643|1715|Bourbons|250|louis xiv
Louis XV|1715|1774|Bourbons|250|louis xv
Louis XVI|1774|1792|Bourbons|250|louis xvi
Napoléon Ier|1799|1815|Bonaparte|250,380|napoleon i;napoleon ier;napoleon bonaparte;bonaparte;napoleon
Louis XVIII|1814|1824|Bourbons|250|louis xviii
Charles X|1824|1830|Bourbons|250|charles x
Louis-Philippe Ier|1830|1848|Orléans|250|louis-philippe;louis philippe
Napoléon III|1848|1870|Bonaparte|250|napoleon iii;louis-napoleon bonaparte
Philippe Pétain|1940|1944|État français|250|petain
Élisabeth Ire|1558|1603|Tudor|826|elisabeth ire;elisabeth i;elizabeth i
Jacques Ier|1603|1625|Stuart|826|jacques i;jacques ier;james i
Charles Ier d’Angleterre|1625|1649|Stuart|826|charles i;charles ier
Charles II d’Angleterre|1660|1685|Stuart|826|charles ii
George Ier|1714|1727|Hanovre|826|george i;george ier
George II|1727|1760|Hanovre|826|george ii
George III|1760|1820|Hanovre|826|george iii
George IV|1820|1830|Hanovre|826|george iv
Guillaume IV|1830|1837|Hanovre|826|guillaume iv;william iv
Victoria|1837|1901|Hanovre|826,036,124,356,554|victoria
Édouard VII|1901|1910|Saxe-Cobourg-Gotha|826,036,124,356|edouard vii;edward vii
George V|1910|1936|Windsor|826,036,124,356,710,554|george v
George VI|1936|1952|Windsor|826,036,124,356,710,554|george vi
Élisabeth II|1952|2022|Windsor|826,036,124,554,710|elisabeth ii;elizabeth ii
Charles III (Royaume-Uni)|2022||Windsor|826,036,124,554|charles iii
Charles Quint|1516|1556|Habsbourg|724,276,040,056,528|charles quint;charles v
Philippe II d’Espagne|1556|1598|Habsbourg|724,528,056,380|philippe ii
Philippe IV d’Espagne|1621|1665|Habsbourg|724,056|philippe iv
Philippe V d’Espagne|1700|1746|Bourbon d’Espagne|724,484,604,068|philippe v
Charles III d’Espagne|1759|1788|Bourbon d’Espagne|724,484,604,068|charles iii
Charles IV d’Espagne|1788|1808|Bourbon d’Espagne|724,484,604,068|charles iv
Ferdinand VII|1808|1833|Bourbon d’Espagne|724,484,604|ferdinand vii
Isabelle II|1833|1868|Bourbon d’Espagne|724|isabelle ii
Alphonse XII|1874|1885|Bourbon d’Espagne|724|alphonse xii;alfonso xii
Alphonse XIII|1886|1931|Bourbon d’Espagne|724|alphonse xiii;alfonso xiii
Francisco Franco|1939|1975|État espagnol|724|franco
Juan Carlos Ier|1975|2014|Bourbon d’Espagne|724|juan carlos
Felipe VI|2014||Bourbon d’Espagne|724|felipe vi;philippe vi
Marie-Thérèse d’Autriche|1740|1780|Habsbourg|040,203,348,056|marie-therese;marie therese;maria theresia
François-Joseph Ier|1848|1916|Habsbourg-Lorraine|040,348,203|francois-joseph;francois joseph;franz joseph
Guillaume Ier (Allemagne)|1871|1888|Hohenzollern|276|guillaume i;guillaume ier;wilhelm i
Guillaume II (Allemagne)|1888|1918|Hohenzollern|276|guillaume ii;wilhelm ii
Frédéric II de Prusse|1740|1786|Hohenzollern|276,616|frederic ii;frederic le grand
Pierre Ier le Grand|1682|1725|Romanov|643|pierre i;pierre le grand
Catherine II|1762|1796|Romanov|643|catherine ii
Alexandre Ier (Russie)|1801|1825|Romanov|643|alexandre i;alexandre ier
Nicolas Ier (Russie)|1825|1855|Romanov|643|nicolas i;nicolas ier
Alexandre II (Russie)|1855|1881|Romanov|643,246|alexandre ii
Alexandre III (Russie)|1881|1894|Romanov|643,246|alexandre iii
Nicolas II|1894|1917|Romanov|643,246|nicolas ii
Victor-Emmanuel II|1861|1878|Savoie|380|victor-emmanuel ii;vittorio emanuele ii
Umberto Ier|1878|1900|Savoie|380|umberto i;humbert i
Victor-Emmanuel III|1900|1946|Savoie|380|victor-emmanuel iii;vittorio emanuele iii
Léopold Ier (Belgique)|1831|1865|Saxe-Cobourg-Gotha|056|leopold i;leopold ier
Léopold II (Belgique)|1865|1909|Saxe-Cobourg-Gotha|056,180|leopold ii
Albert Ier (Belgique)|1909|1934|Belgique|056|albert i;albert ier
Léopold III (Belgique)|1934|1951|Belgique|056|leopold iii
Baudouin|1951|1993|Belgique|056|baudouin;boudewijn
Wilhelmine (Pays-Bas)|1890|1948|Orange-Nassau|528|wilhelmine;wilhelmina
Juliana (Pays-Bas)|1948|1980|Orange-Nassau|528|juliana
Beatrix (Pays-Bas)|1980|2013|Orange-Nassau|528|beatrix
Meiji|1868|1912|Maison impériale du Japon|392|meiji;mutsuhito
Hirohito (Shōwa)|1926|1989|Maison impériale du Japon|392|hirohito;showa
Qianlong|1735|1796|Qing|156|qianlong
Pedro II (Brésil)|1831|1889|Bragance|076|pedro ii;pierre ii`
 .split('\n').map(l=>{const[n,a,b,d,z,k]=l.split('|');return{n,a:+a,b:b?+b:9999,d,z:z.split(','),k:k.split(';')}});
/* régimes français, quand aucun souverain ne règne */
const H_REGIMES=[['Première République (France)',1792,1804],['Deuxième République (France)',1848,1852],['Troisième République (France)',1870,1940],['Régime de Vichy',1940,1944],['Gouvernement provisoire de la République française',1944,1946],['Quatrième République (France)',1946,1958],['Cinquième République (France)',1958,9999]];
/* pages Wikipédia dont le titre diffère du nom affiché */
const H_PAGE={'Aurélien':'Aurélien (empereur romain)','Galère':'Galère (empereur romain)','Othon':'Othon (empereur romain)','Constantin Ier':'Constantin Ier (empereur romain)','Élagabal':'Héliogabale','Maxence':'Maxence (empereur romain)','Probus':'Probus (empereur romain)','Henri IV':'Henri IV (roi de France)','Charles VIII':'Charles VIII (roi de France)','Charles IX':'Charles IX (roi de France)','Honorius':'Honorius (empereur romain)','Marie-Thérèse d’Autriche':'Marie-Thérèse d\'Autriche (1717-1780)','Claude':'Claude (empereur romain)','Titus':'Titus (empereur romain)','Commode':'Commode (empereur romain)','Julien':'Julien (empereur romain)','Macrin':'Macrin','Maximin Ier le Thrace':'Maximin Ier le Thrace','Claude II le Gothique':'Claude II le Gothique','Maximien Hercule':'Maximien Hercule','Constance II':'Constance II','Victoria':'Victoria (reine)','Louis IX (Saint Louis)':'Louis IX','Louis VII':'Louis VII le Jeune','Louis VIII':'Louis VIII le Lion','Philippe III':'Philippe III le Hardi','Philippe II Auguste':'Philippe Auguste','Louis X':'Louis X le Hutin','Philippe V':'Philippe V le Long','Charles IV':'Charles IV le Bel','Philippe VI':'Philippe VI de Valois','Charles V':'Charles V (roi de France)','Charles VI':'Charles VI (roi de France)','Charles VII':'Charles VII (roi de France)','Henri II':'Henri II (roi de France)','Henri III':'Henri III (roi de France)','François Ier':'François Ier (roi de France)','Louis Ier le Pieux':'Louis le Pieux','Charles II le Chauve':'Charles II le Chauve','Élisabeth Ire':'Élisabeth Ire (reine d\'Angleterre)','Jacques Ier':'Jacques Ier (roi d\'Angleterre)','Charles Ier d’Angleterre':'Charles Ier (roi d\'Angleterre)','Charles II d’Angleterre':'Charles II (roi d\'Angleterre)','George Ier':'George Ier (roi de Grande-Bretagne)','George II':'George II (roi de Grande-Bretagne)','George III':'George III (roi du Royaume-Uni)','George IV':'George IV','Guillaume IV':'Guillaume IV (roi du Royaume-Uni)','Charles III (Royaume-Uni)':'Charles III (roi du Royaume-Uni)','Philippe II d’Espagne':'Philippe II (roi d\'Espagne)','Philippe IV d’Espagne':'Philippe IV (roi d\'Espagne)','Philippe V d’Espagne':'Philippe V (roi d\'Espagne)','Charles III d’Espagne':'Charles III (roi d\'Espagne)','Charles IV d’Espagne':'Charles IV (roi d\'Espagne)','Ferdinand VII':'Ferdinand VII','Alphonse XII':'Alphonse XII','Guillaume Ier (Allemagne)':'Guillaume Ier (empereur allemand)','Guillaume II (Allemagne)':'Guillaume II (empereur allemand)','Alexandre Ier (Russie)':'Alexandre Ier (empereur de Russie)','Nicolas Ier (Russie)':'Nicolas Ier (empereur de Russie)','Nicolas II':'Nicolas II','Alexandre II (Russie)':'Alexandre II (empereur de Russie)','Alexandre III (Russie)':'Alexandre III (empereur de Russie)','Umberto Ier':'Humbert Ier (roi d\'Italie)','Victor-Emmanuel II':'Victor-Emmanuel II','Léopold Ier (Belgique)':'Léopold Ier (roi des Belges)','Léopold II (Belgique)':'Léopold II (roi des Belges)','Albert Ier (Belgique)':'Albert Ier (roi des Belges)','Léopold III (Belgique)':'Léopold III (roi des Belges)','Baudouin':'Baudouin (roi des Belges)','Wilhelmine (Pays-Bas)':'Wilhelmine (reine des Pays-Bas)','Juliana (Pays-Bas)':'Juliana (reine des Pays-Bas)','Beatrix (Pays-Bas)':'Beatrix (reine des Pays-Bas)','Meiji':'Meiji (empereur)','Hirohito (Shōwa)':'Hirohito','Pedro II (Brésil)':'Pierre II (empereur du Brésil)','Felipe VI':'Felipe VI','Juan Carlos Ier':'Juan Carlos Ier','Ptolémée Ier':'Ptolémée Ier','Constant Ier':'Constant Ier','Tétricus':'Tetricus Ier','Héraclius':'Héraclius','Anastase Ier':'Anastase Ier (empereur byzantin)'};

/* familles de monnaies : racine, histoire, branches [nom affiché, motif cherché dans la dénomination et la devise] */
const H_FAMILIES=[
 {k:'denier',n:'La famille du denier',root:'Denarius romain, vers 211 av. J.-C.',w:'Denier (monnaie)',t:'Le denarius d’argent valait dix as à sa création. Son nom a survécu à Rome : denier de Charlemagne, denaro italien, dinar du monde musulman et des Balkans. Le « d » de l’ancien penny britannique vient aussi de denarius.',m:[['Denarius','denari(us|i)\\b'],['Denier','deniers?\\b'],['Denaro','denar[oi]\\b'],['Dinero','diner(o|os|s)?\\b'],['Dinar','dinars?\\b|dinara'],['Denar','denar\\b|denara\\b'],['Penny (d.)','penn(y|ies)|pence|pfennig']]},
 {k:'thaler',n:'Du thaler au dollar',root:'Joachimsthaler, Bohême, vers 1520',w:'Thaler',t:'Les grosses pièces d’argent de la vallée de Saint-Joachim (Joachimsthal) ont donné leur nom au thaler, puis au daalder néerlandais, au dollar et au tolar slovène.',m:[['Thaler','th?aler'],['Daalder','daalder|daelder'],['Riksdaler, rigsdaler','r(ik|ig)sdaler|\\bdaler'],['Tallero','tallero|talari'],['Dollar','dollars?|\\busd\\b'],['Tolar','tolar'],['Tala','\\btala\\b']]},
 {k:'livre',n:'Les héritières de la livre',root:'Libra romaine, puis livre de compte carolingienne',w:'Livre (monnaie)',t:'La livre était d’abord un poids : à partir de Charlemagne, on taillait 240 deniers dans une livre d’argent, comptés en 20 sous de 12 deniers. Ce système a duré au Royaume-Uni jusqu’en 1971. Le signe £ est un L, pour libra.',m:[['Livre','livres?\\b'],['Lira, lire','\\blir[ae]\\b|lirasi'],['Livre sterling, pound','pounds?|sterling|sovereign|souverain'],['Pfund','pfund']]},
 {k:'solidus',n:'Du solidus au sou',root:'Solidus de Constantin, début du IVe siècle',w:'Solidus (monnaie)',t:'Pièce d’or stable pendant des siècles, le solidus a donné le sou français, le soldo italien et le sueldo espagnol. Les mots « solde » et « soldat » en viennent aussi.',m:[['Solidus','solid(us|i)\\b'],['Sou, sol','\\bsou[sx]?\\b|\\bsols?\\b'],['Soldo','sold[oi]\\b'],['Sueldo','sueldos?'],['Shilling, schilling, skilling','s[ck]?h?illing']]},
 {k:'franc',n:'Les francs du monde',root:'Franc à cheval, 1360',w:'Franc (unité monétaire)',t:'Né en 1360, repris par la Révolution en 1795, le franc s’est étendu à la Belgique, à la Suisse, au Luxembourg, à Monaco et aux anciennes colonies. Le franc CFA et le franc Pacifique circulent toujours.',m:[['Franc français ou apparenté','\\bfrancs?\\b|\\bfrs?\\b'],['Franken, franchi','\\bfranken\\b|\\bfranc(hi|o)\\b|\\bfrank\\b'],['Lek (franga)','\\bfranga']]},
 {k:'couronne',n:'Les couronnes',root:'Pièces portant une couronne, Moyen Âge',w:'Union monétaire scandinave',t:'Le motif a donné le nom. L’union monétaire scandinave de 1873 fit circuler à parité les couronnes suédoise, danoise et norvégienne ; l’Autriche-Hongrie adopta la sienne en 1892.',m:[['Krona, krone','\\bkron(a|e|er|or|ur)\\b'],['Couronne','couronnes?'],['Koruna','korun'],['Korona','\\bkorona'],['Crown','\\bcrowns?\\b'],['Kroon','\\bkrooni?\\b']]},
 {k:'ecu',n:'Écus, escudos et scudi',root:'Écu d’or de Louis IX, 1266',w:'Écu (monnaie)',t:'L’écu doit son nom au bouclier (scutum) gravé sur la pièce, comme l’escudo portugais et espagnol et le scudo italien. Le nom fut repris en 1979 par l’ECU, ancêtre de l’euro.',m:[['Écu','\\becus?\\b'],['Escudo','escudos?'],['Scudo','scud[oi]\\b']]},
 {k:'florin',n:'Florins, gulden et forints',root:'Florin de Florence, 1252',w:'Florin',t:'La fleur de lis de Florence est à l’origine du nom. La pièce d’or fut imitée dans toute l’Europe ; le forint hongrois en garde la trace, et le gulden néerlandais s’abrégeait « fl. ».',m:[['Florin','florins?|fiorin'],['Gulden','gulden|guilder'],['Forint','forint'],['Złoty (« doré »)','zlot']]},
 {k:'real',n:'Reales, rials et riyals',root:'Real de Castille, XIVe siècle',w:'Réal espagnol',t:'« Royal » en espagnol. La pièce de huit reales, frappée avec l’argent américain, circula de Mexico à Manille et à Canton ; le rial et le riyal du Moyen-Orient en tirent leur nom.',m:[['Real, reales','\\breal(es)?\\b|\\breis\\b|\\breais\\b'],['Rial, riyal','\\bri[jy]?als?\\b|\\briyals?\\b'],['Peso, piastre','\\bpesos?\\b|piastres?|\\bpeseta']]},
 {k:'drachme',n:'De la drachme au dirham',root:'Drachme grecque, VIe siècle av. J.-C.',w:'Monnaie grecque antique',t:'Le mot désignait une « poignée » de broches de fer. La drachme d’argent a inspiré le dirham du monde musulman et le dram arménien ; la Grèce moderne l’a utilisée jusqu’à l’euro.',m:[['Drachme','drachm'],['Dirham','dirhams?|dirhem'],['Dram','\\bdrams?\\b']]},
 {k:'mark',n:'Les marks',root:'Marc, unité de poids médiévale',w:'Marc (monnaie)',t:'Le marc était un poids servant à peser l’or et l’argent. Le mark allemand, le markka finlandais, la marka polonaise et le mark convertible de Bosnie portent ce nom.',m:[['Mark','\\bmarks?\\b|\\bmarken\\b|reichsmark|rentenmark'],['Markka','markka'],['Marka','\\bmark(a|i|ek)\\b']]},
 {k:'roupie',n:'Les roupies',root:'Rupiya de Sher Shah Suri, XVIe siècle',w:'Roupie',t:'Du sanskrit signifiant « argent façonné ». La roupie indienne a essaimé dans l’océan Indien, en Afrique orientale et en Indonésie.',m:[['Roupie, rupee','roupies?|rupees?'],['Rupiah','rupiah'],['Rufiyaa','rufiyaa']]},
 {k:'yuan',n:'Yuan, yen et won',root:'Le « rond » d’argent (圓)',w:'Yuan',t:'Les trois noms viennent du même caractère chinois signifiant « rond », donné aux pièces d’argent étrangères, surtout espagnoles et mexicaines.',m:[['Yuan','yuan|renminbi'],['Yen','\\byens?\\b'],['Won','\\bwon\\b|\\bhwan\\b']]}
];
/* unions monétaires : membres (pays, début, fin) */
const H_UNIONS=[
 {k:'latine',n:'Union latine',w:'Union monétaire latine',t:'Dès 1865, la France, la Belgique, l’Italie et la Suisse alignent poids et titre de leurs pièces d’or et d’argent ; la Grèce les rejoint en 1868. L’union disparaît officiellement en 1927.',m:[['250',1865,1927],['056',1865,1927],['380',1865,1927],['756',1865,1927],['300',1868,1927]],metal:/\bor\b|argent|silver|gold/},
 {k:'scandinave',n:'Union monétaire scandinave',w:'Union monétaire scandinave',t:'Couronnes suédoise et danoise à parité dès 1873, norvégienne à partir de 1875. La Première Guerre mondiale y met fin en pratique.',m:[['752',1873,1914],['208',1873,1914],['578',1875,1914]]},
 {k:'euro',n:'Zone euro',w:'Zone euro',t:'Les pièces ont une face commune et une face nationale. Chaque pays a rejoint l’union à sa date.',m:[['250',1999],['276',1999],['380',1999],['724',1999],['056',1999],['528',1999],['442',1999],['372',1999],['620',1999],['040',1999],['246',1999],['300',2001],['705',2007],['470',2008],['196',2008],['703',2009],['233',2011],['428',2014],['440',2015],['191',2023],['100',2026]],den:/\beuros?\b|\bcents?\b|centimes? d.euro|€/}
];

/* légendes et abréviations : motif (sur une légende en capitales, V et U confondus) | développé | sens | domaine
   R rome, F france royale, A autres et contemporain */
const H_LEGENDS=[
 ['IMP(ERATOR)?','Imperator','général victorieux, puis titre de l’empereur','R'],['CAES(AR)?','Caesar','titre de l’empereur ou de son héritier','R'],['AVG(VSTVS|VSTA|G+)?','Augustus','« vénérable », titre porté par l’empereur ; AVGG désigne deux Augustes','R'],
 ['P ?M|PONT(IF)? ?MAX(IM)?','Pontifex Maximus','grand pontife, chef de la religion romaine','R'],['TR(IB)? ?P(OT)?( [IVX]+)?','Tribunicia Potestate','puissance tribunicienne ; le nombre qui suit compte les années et permet de dater la pièce','R'],['COS( [IVX]+)?','Consul','consulat ; le nombre qui suit aide à dater','R'],
 ['P ?P','Pater Patriae','père de la patrie','R'],['S ?C','Senatus Consulto','« par décret du Sénat », fréquent sur les bronzes','R'],['SPQR','Senatus Populusque Romanus','le Sénat et le peuple romain','R'],['DIV(VS|VA|I|O|AE)','Divus, Diva','« divin » : pièce posthume, ou fils d’un empereur divinisé (DIVI F)','R'],
 ['F(IL)?','Filius','fils de','R'],['GERM(ANICVS)?','Germanicus','vainqueur des Germains','R'],['DAC(ICVS)?','Dacicus','vainqueur des Daces','R'],['PARTH(ICVS)?','Parthicus','vainqueur des Parthes','R'],['ARM(ENIACVS)?','Armeniacus','vainqueur en Arménie','R'],
 ['P ?F','Pius Felix','pieux et heureux','R'],['D ?N','Dominus Noster','notre seigneur, titre du Bas-Empire','R'],['NOB(IL)? ?C(AES)?','Nobilissimus Caesar','très noble César : héritier désigné','R'],['CENS(OR)?( P| PERP?)?','Censor','censeur ; « Perpetuus » : à vie, sous Domitien','R'],
 ['VICT(ORIA)?( [A-Z]+)?','Victoria','la Victoire','R'],['PAX( [A-Z]+)?','Pax','la Paix','R'],['CONCORDIA( [A-Z]+)?','Concordia','la Concorde, souvent entre empereurs ou avec l’armée','R'],['FIDES( [A-Z]+)?','Fides','la loyauté, souvent celle des soldats','R'],['SALVS( [A-Z]+)?','Salus','la santé, le salut','R'],['PROVID(ENTIA)?( [A-Z]+)?','Providentia','la prévoyance','R'],['AEQVITAS( [A-Z]+)?','Aequitas','l’équité ; sa balance évoque la bonne monnaie','R'],['SPES( [A-Z]+)?','Spes','l’espérance','R'],['VIRTVS( [A-Z]+)?','Virtus','la valeur militaire','R'],['ANNONA( [A-Z]+)?','Annona','l’approvisionnement en blé de Rome','R'],
 ['CONSECRATIO','Consecratio','divinisation d’un empereur défunt','R'],['SOL INVICTVS|SOLI INVICTO( COMITI)?','Sol Invictus','le Soleil invaincu, (compagnon de l’empereur)','R'],['GENIO POPVLI ROMANI|GENIVS POPVLI ROMANI','Genius Populi Romani','le génie du peuple romain','R'],['GLORIA EXERCITVS','Gloria Exercitus','la gloire de l’armée','R'],['FEL(IX)? TEMP(ORVM)? REPARATIO','Felicium Temporum Reparatio','le retour des temps heureux','R'],['VRBS ROMA','Urbs Roma','la ville de Rome ; souvent la louve au revers','R'],['IVDAEA CAPTA','Iudaea Capta','la Judée vaincue, après la prise de Jérusalem en 70','R'],['VOT(A|IS)?( [IVX]+)?( MVLT( [IVX]+)?)?','Vota','vœux publics pour les années de règne','R'],['COL(ONIA)? ?NEM(AVSVS)?','Colonia Nemausus','Nîmes : l’as au crocodile','R'],['CON ?OB','Constantinopolis obryziacum','or pur de Constantinople (marque d’atelier)','R'],['SM[A-Z]{1,4}','Sacra Moneta','atelier impérial, suivi de l’initiale de la ville','R'],
 ['LVD(OVICVS)?','Ludovicus','Louis','F'],['KAROLVS|CAROLVS|CAROL','Karolus, Carolus','Charles','F'],['PH(ILIPPV|ILIPP)S?','Philippus','Philippe','F'],['HENRICVS|HENR','Henricus','Henri','F'],['FRANCISCVS|FRANC','Franciscus','François','F'],
 ['D ?G|DEI ?GRA(TIA)?|GRATIA DEI','Dei Gratia','par la grâce de Dieu','F'],['FR(AN)?(CIAE)? ET NAV(ARRAE|AR)?( REX)?( RE)?','Franciae et Navarrae Rex','roi de France et de Navarre','F'],['FRANCORVM REX|FRANC(OR)? REX','Francorum Rex','roi des Francs','F'],['SIT NOMEN DOMINI BENEDICTVM|BENEDICTVM SIT NOMEN DOMINI( .*)?','Sit nomen Domini benedictum','« que le nom du Seigneur soit béni » (psaume 113)','F'],
 ['(XPS|XRS|CHRS|CHRISTVS)[ .:]+(VINCIT|REGN(AT)?|VINC).*','Christus vincit, Christus regnat, Christus imperat','« le Christ vainc, règne, commande » : devise des monnaies d’or royales','F'],['DOMINE SALVVM FAC REGEM','Domine salvum fac regem','« Seigneur, sauve le roi »','F'],['TVRONVS? CIVIS?|TVRONIS CIVIS?','Turonus civis','cité de Tours : monnaie tournois','F'],['PARISI(VS|I|IVS)? CIVIS?','Parisius civis','cité de Paris : monnaie parisis','F'],
 ['FID(EI)? ?DEF|F ?D','Fidei Defensor','défenseur de la foi, titre des souverains britanniques','A'],['IND(IAE)? ?IMP','Indiae Imperator','empereur des Indes, jusqu’en 1948 sur les pièces britanniques','A'],['BRITT?(ANNIAR)? ?OMN','Britanniarum Omnium','de toutes les Bretagnes : le royaume et ses dominions','A'],['HONI SOIT QVI MAL Y PENSE','','devise de l’ordre de la Jarretière','A'],['DECVS ET TVTAMEN','Decus et tutamen','« ornement et protection » : sur la tranche, contre le rognage','A'],
 ['HISP(ANIARVM)?( ET IND)? REX','Hispaniarum et Indiarum Rex','roi des Espagnes et des Indes','A'],['CONFOEDERATIO HELVETICA','Confoederatio Helvetica','Confédération suisse, d’où CH','A'],['HELVETIA','Helvetia','la Suisse','A'],['E PLVRIBVS VNVM','E pluribus unum','« de plusieurs, un seul » : devise des États-Unis','A'],['IN GOD WE TRVST','','« en Dieu nous croyons »','A'],['GOTT MIT VNS','','« Dieu avec nous »','A'],['EINIGKEIT VND RECHT VND FREIHEIT','','« unité, droit et liberté » : devise allemande','A'],
 ['LIBERTE.{0,3}EGALITE.{0,3}FRATERNITE','','devise de la République française','A'],['TRAVAIL.{0,3}FAMILLE.{0,3}PATRIE','','devise de l’État français (1940-1944)','A'],['DIEV PROTEGE LA FRANCE','','tranche ou légende des pièces françaises du XIXe siècle et de la Troisième République','A'],['R ?F','République française','','A'],['L.?VNION FAIT LA FORCE|EENDRACHT MAAKT MACHT','','devise de la Belgique','A'],['FERT','','devise de la maison de Savoie, au sens discuté','A'],['CCCP','Union des républiques socialistes soviétiques','en cyrillique','A'],['SVOMI','Suomi','la Finlande','A'],['EIRE','Éire','l’Irlande','A'],['MAGYAR( KIRALYSAG| NEPKOZTARSASAG| KOZTARSASAG)?','Magyar','hongrois : royaume, république populaire ou république','A'],['SHQIP[A-Z]*','Shqipëria','l’Albanie','A'],['HRVATSKA','Hrvatska','la Croatie','A'],['NORGE|NOREG','Norge','la Norvège','A'],['SVERIGE','Sverige','la Suède','A'],['POLSKA','Polska','la Pologne','A'],['ΕΛΛΗΝΙΚΗ ΔΗΜΟΚΡΑΤΙΑ','Elliniki Dimokratia','République hellénique','A']
];
/* lettres d'atelier : pays | début | fin | lettre -> ville. Ancien Régime et XIXe siècle français : répertoire courant, des changements d'attribution existent */
const H_MINTMARKS=[
 {z:'250',a:1540,b:1793,l:{A:'Paris',B:'Rouen',C:'Saint-Lô puis Caen',D:'Lyon',E:'Tours',F:'Angers',G:'Poitiers',H:'La Rochelle',I:'Limoges',K:'Bordeaux',L:'Bayonne',M:'Toulouse',N:'Montpellier',O:'Saint-Pourçain puis Riom',P:'Dijon',Q:'Perpignan (depuis 1710)',R:'Orléans (au XVIIIe siècle)',S:'Reims',T:'Nantes',V:'Troyes',W:'Lille',X:'Amiens',Y:'Bourges',Z:'Grenoble','9':'Rennes','&':'Aix',AA:'Metz',BB:'Strasbourg'}},
 {z:'250',a:1795,b:1878,l:{A:'Paris',B:'Rouen',BB:'Strasbourg',D:'Lyon',H:'La Rochelle',I:'Limoges',K:'Bordeaux',L:'Bayonne',M:'Toulouse',MA:'Marseille',Q:'Perpignan',T:'Nantes',W:'Lille'}},
 {z:'250',a:1914,b:1914,l:{C:'Castelsarrasin'}},{z:'250',a:1941,b:1958,l:{B:'Beaumont-le-Roger',C:'Castelsarrasin'}},
 {z:'276',a:1872,b:9999,l:{A:'Berlin',B:'Hanovre (jusqu’en 1878), Vienne (1938-1944)',C:'Francfort (jusqu’en 1879)',D:'Munich',E:'Dresde, puis Muldenhütten',F:'Stuttgart',G:'Karlsruhe',H:'Darmstadt (jusqu’en 1882)',J:'Hambourg'}},
 {z:'840',a:1838,b:9999,l:{P:'Philadelphie',D:'Denver (Dahlonega avant 1862)',S:'San Francisco',O:'La Nouvelle-Orléans',CC:'Carson City',W:'West Point'}},
 {z:'724',a:1700,b:1982,l:{M:'Madrid',S:'Séville'}},{z:'756',a:1850,b:9999,l:{B:'Berne'}},{z:'380',a:1861,b:9999,l:{R:'Rome',M:'Milan',T:'Turin',N:'Naples'}}
];

/* trésors : clé | nom | lat | lon | année de découverte | monnaies de | à | ce qu'il contenait | page | motif cherché dans « Trésor / lot d'origine » */
const H_HOARDS=`hoxne|Trésor de Hoxne (Angleterre)|52.35|1.19|1992|300|408|Plus de 15 000 monnaies romaines, et de l’orfèvrerie|Trésor de Hoxne|hoxne
frome|Trésor de Frome (Angleterre)|51.21|-2.32|2010|253|305|Plus de 52 000 monnaies romaines dans un seul vase|Trésor de Frome|frome
cunetio|Trésor de Cunetio (Angleterre)|51.42|-1.71|1978|200|275|Près de 55 000 monnaies romaines, dont beaucoup de l’Empire des Gaules|Trésor de Cunetio|cunetio
reka|Trésor de Reka Devnia (Bulgarie)|43.22|27.60|1929|-40|251|Plus de 81 000 deniers recensés : une base d’étude du denier impérial|Marcianopolis|reka devnia|marcianopolis
eauze|Trésor d’Eauze (France)|43.86|0.10|1985|180|261|Environ 28 000 monnaies, bijoux et objets gallo-romains|Trésor d'Eauze|eauze
boscoreale|Trésor de Boscoreale (Italie)|40.77|14.47|1895|-100|79|Vaisselle d’argent et un millier d’aureus, ensevelis par le Vésuve|Trésor de Boscoreale|boscoreale
beaurains|Trésor de Beaurains, dit d’Arras (France)|50.26|2.79|1922|285|310|Monnaies et multiples d’or de la Tétrarchie, bijoux|Trésor d'Arras|beaurains;arras
jersey|Trésor de Grouville, Le Câtillon II (Jersey)|49.19|-2.04|2012|-100|-30|Environ 70 000 monnaies, en grande partie celtes, attribuées aux Coriosolites|Trésor de Grouville|jersey;catillon;grouville
spillings|Trésor de Spillings (Gotland, Suède)|57.72|18.78|1999|539|871|Plus de 14 000 monnaies, presque toutes islamiques, trace du commerce viking vers l’est|Trésor de Spillings|spillings
cuerdale|Trésor de Cuerdale (Angleterre)|53.76|-2.63|1840|870|910|Plus de 8 600 objets d’argent viking, dont environ 7 500 monnaies|Trésor de Cuerdale|cuerdale
sroda|Trésor de Środa (Pologne)|51.16|16.60|1985|1200|1350|Couronne, bijoux et plusieurs milliers de gros de Prague|Trésor de Środa|sroda
plouhinec|Trésor de Tayac (France)|44.96|0.01|1893|-200|-100|Torque et plusieurs centaines de monnaies d’or gauloises|Trésor de Tayac|tayac
vigo|Galions de la baie de Vigo (Espagne)|42.28|-8.65|1702|1650|1702|Argent des Amériques : une partie servit aux pièces britanniques marquées VIGO|Bataille navale de Vigo|vigo
atocha|Nuestra Señora de Atocha (Floride)|24.52|-82.33|1985|1550|1622|Galion coulé en 1622 avec l’argent de Potosí et de Mexico|Nuestra Señora de Atocha|atocha
saddle|Saddle Ridge Hoard (Californie)|38.90|-120.90|2013|1847|1894|1 427 pièces d’or américaines enterrées dans huit boîtes|en:Saddle Ridge Hoard|saddle ridge`
 .split('\n').map(l=>{const[k,n,lat,lon,f,a,b,t,w,...m]=l.split('|');return{k,n,lat:+lat,lon:+lon,f:+f,a:+a,b:+b,t,w,m:m.join(';').split(';')}});

/* parcours guidés : chaque étape réunit les fiches qui répondent à la condition */
const inY=(i,a,b)=>hasYear(i)&&+i.year<=b&&(isEmpty(i.yearEnd)?+i.year:+i.yearEnd)>=a;
const isRoman=i=>/rom(ain|e\b)|roman|byzant/.test(norm(`${i.issuer||''} ${i.dynasty||''}`))||!!(i.year<500&&rulerOf(i)&&rulerOf(i).z.includes('R'));
const txtOf=i=>norm(`${i.denomination||''} ${i.currency||''} ${i.issuer||''} ${i.ruler||''} ${i.series||''} ${i.metal||''} ${i.obverse||''} ${i.reverse||''} ${i.portrait||''} ${i.vignette||''}`);
const H_TOURS=[
 {k:'franc',n:'Le franc, de 1360 à 2001',t:'Une monnaie née d’une rançon, reprise par la Révolution, dévaluée, rebaptisée, puis remplacée.',s:[
  ['Le franc des rois','Jean le Bon, puis Charles V et Henri III, frappent des francs d’or ou d’argent.',i=>i.country==='250'&&inY(i,1360,1641)&&/franc/.test(norm(i.denomination))],
  ['Le franc de la Révolution','Le franc décimal remplace la livre en 1795 ; les premières pièces de 5 francs montrent Hercule.',i=>i.country==='250'&&inY(i,1795,1802)],
  ['Germinal et l’Empire','En 1803, le franc est fixé à 5 grammes d’argent à 900 ‰. Il ne bougera guère jusqu’en 1914.',i=>i.country==='250'&&inY(i,1803,1815)],
  ['Rois et Second Empire','Mêmes pièces, nouveaux profils : chaque régime change l’effigie, pas la monnaie.',i=>i.country==='250'&&inY(i,1816,1870)&&/franc|centime/.test(txtOf(i))],
  ['La Semeuse','Dessinée par Oscar Roty, elle apparaît sur les pièces en 1897 et revient jusqu’à l’euro.',i=>i.country==='250'&&/semeuse|roty/.test(txtOf(i)+norm(i.engraver))],
  ['Le franc de papier et de guerre','Après 1914, l’argent quitte les pièces ordinaires ; on frappe en nickel, en aluminium, en zinc.',i=>i.country==='250'&&inY(i,1915,1945)],
  ['Le nouveau franc','En 1960, cent francs en deviennent un.',i=>i.country==='250'&&inY(i,1960,2001)]]},
 {k:'avanteuro',n:'L’Europe avant l’euro',t:'Les monnaies remplacées en 1999 et 2002, pays par pays.',s:[['250','Franc français'],['276','Deutsche Mark'],['380','Lire italienne'],['724','Peseta'],['056','Franc belge'],['528','Florin néerlandais'],['620','Escudo'],['040','Schilling autrichien'],['372','Livre irlandaise'],['246','Markka'],['300','Drachme'],['442','Franc luxembourgeois']].map(([c,n])=>[cname(c),n+'.',i=>i.country===c&&inY(i,1945,c==='300'?2001:2001)&&!/euro/.test(txtOf(i))])},
 {k:'rome',n:'Rome, de la République aux derniers empereurs',t:'Cinq siècles d’histoire monétaire, du denier d’argent au solidus d’or.',s:[
  ['La République','Le denier porte des divinités, puis la mémoire des familles de magistrats.',i=>isRoman(i)&&inY(i,-300,-28)],['Les Julio-Claudiens','Auguste fixe un système stable d’or, d’argent et de laiton.',i=>isRoman(i)&&inY(i,-27,68)],['Flaviens et Antonins','L’apogée : les revers racontent conquêtes, monuments et voyages impériaux.',i=>isRoman(i)&&inY(i,69,192)],['Les Sévères','Le denier perd de l’argent ; l’antoninien apparaît en 215.',i=>isRoman(i)&&inY(i,193,235)],['La crise du IIIe siècle','Des empereurs éphémères et une monnaie d’argent réduite à un lavis.',i=>isRoman(i)&&inY(i,236,283)],['Tétrarchie et Constantin','Dioclétien réforme, Constantin impose le solidus d’or.',i=>isRoman(i)&&inY(i,284,363)],['Le Bas-Empire','Petits bronzes aux vœux et aux Victoires, jusqu’à la fin de l’Occident.',i=>isRoman(i)&&inY(i,364,476)]]},
 {k:'rois',n:'Les rois de France par leurs monnaies',t:'Du denier capétien à l’écu de Louis XVI.',s:[
  ['Capétiens','Deniers parisis et tournois, puis le gros tournois de Saint Louis.',i=>i.country==='250'&&inY(i,987,1328)],['Valois et guerre de Cent Ans','Dévaluations répétées pour payer la guerre ; le franc à cheval en 1360.',i=>i.country==='250'&&inY(i,1329,1514)],['Renaissance','Le teston porte un vrai portrait du roi.',i=>i.country==='250'&&inY(i,1515,1588)],['Henri IV et Louis XIII','La frappe mécanique s’impose ; le louis d’or naît en 1640.',i=>i.country==='250'&&inY(i,1589,1643)],['Louis XIV','Un portrait qui vieillit avec le roi, et des réformations à répétition.',i=>i.country==='250'&&inY(i,1643,1715)],['Louis XV','Après Law, la livre tournois est stabilisée en 1726.',i=>i.country==='250'&&inY(i,1716,1774)],['Louis XVI','Du roi de droit divin au « roi des Français » de 1791.',i=>i.country==='250'&&inY(i,1774,1793)]]},
 {k:'disparus',n:'Les pays disparus',t:'Des États que l’on ne trouve plus sur une carte.',s:[['Empire austro-hongrois','Dissous en 1918.',/austro|autriche-hongrie/,1867,1918],['Empire ottoman','Aboli en 1922.',/ottoman/,1299,1922],['Empire allemand','Remplacé par la république en 1918.',/empire allemand|deutsches reich|kaiserreich/,1871,1918],['URSS','Dissoute en 1991.',/urss|sovieti|cccp/,1922,1991],['Yougoslavie','Éclatée à partir de 1991.',/yougoslav|jugoslav/,1918,2003],['Tchécoslovaquie','Séparée en 1993.',/tchecoslova|ceskoslov/,1918,1992],['RDA','Réunie à la RFA en 1990.',/\brda\b|republique democratique allemande|\bddr\b/,1949,1990],['Indochine française','Dissoute en 1954.',/indochine/,1885,1954],['Zaïre','Redevenu Congo en 1997.',/zaire/,1971,1997],['Rhodésie','Devenue le Zimbabwe en 1980.',/rhodesi/,1923,1980]].map(([n,t,r,a,b])=>[n,t,i=>r.test(txtOf(i))&&(!hasYear(i)||inY(i,a,b))])},
 {k:'guerre',n:'La monnaie en temps de guerre',t:'Quand le métal manque et que l’argent se cache.',s:[['1870','Siège de Paris, Commune et monnaies de guerre.',i=>inY(i,1870,1871)],['1914-1918','Les pièces d’or et d’argent disparaissent des poches ; on imprime.',i=>inY(i,1914,1918)],['Monnaies de nécessité','Villes et chambres de commerce émettent leurs propres jetons et billets.',i=>/necessite|notgeld|chambre(s)? de commerce/.test(txtOf(i))||i.noteKind==='emergency'],['Hyperinflation','Les zéros s’accumulent : Allemagne 1922-1923, Hongrie 1946.',i=>(i.country==='276'&&inY(i,1922,1923))||(i.country==='348'&&inY(i,1945,1946))],['1939-1945','Zinc, fer et aluminium remplacent le nickel et le cuivre.',i=>inY(i,1939,1945)],['Vichy','La francisque et « Travail, Famille, Patrie ».',i=>i.country==='250'&&inY(i,1940,1944)]]},
 {k:'or',n:'Métaux précieux, du solidus au lingot',t:'L’or et l’argent, de la monnaie courante à la réserve.',s:[['Or antique et médiéval','Aureus, solidus, écus et florins.',i=>/\bor\b|gold|electrum/.test(norm(i.metal))&&inY(i,-700,1499)],['L’argent des Amériques','Reales et piastres, frappés à Mexico, Lima ou Potosí.',i=>/argent|silver/.test(norm(i.metal))&&inY(i,1500,1825)&&['724','484','604','068','170'].includes(i.country)],['L’or du XIXe siècle','Vingt francs, souverains et marks circulent côte à côte.',i=>/\bor\b|gold/.test(norm(i.metal))&&inY(i,1800,1914)],['L’argent de l’Union latine','Pièces de 5 francs interchangeables.',i=>/argent|silver/.test(norm(i.metal))&&['250','056','380','756','300'].includes(i.country)&&inY(i,1865,1927)],['La fin de l’argent courant','Les dernières pièces d’argent ordinaires, années 1960.',i=>/argent|silver/.test(norm(i.metal))&&inY(i,1950,1980)]]},
 {k:'femmes',n:'Femmes de métal et de papier',t:'Souveraines, allégories et savantes.',s:[['Impératrices et reines antiques','De Cléopâtre aux impératrices romaines.',i=>/cleopatre|livie|agrippine|faustine|domna|helene|plautille|salonine/.test(txtOf(i))],['Reines régnantes','Victoria, Élisabeth II, Wilhelmine, Isabelle II…',i=>/victoria|elisabeth|elizabeth|wilhelmin|juliana|beatrix|isabel|marie-therese|maria theresia|margrethe|catherine/.test(norm(i.ruler))],['Marianne, Cérès et la Semeuse','La République prend un visage de femme.',i=>/marianne|ceres|semeuse|republique assise/.test(txtOf(i))],['Savantes et artistes','Marie Curie, Clara Schumann, Maria Montessori…',i=>/curie|schumann|montessori|lagerlof|kahlo|merian|veil|sand\b/.test(txtOf(i))]]}
];

/* prix et salaires : pain (kg) et salaire horaire d'un manœuvre, charges comprises, en monnaie de l'année, France.
   Source : comité Fourastié-Sauvy d'après l'INSEE. */
const H_FR={from:1875,bread:[.36,.39,.43,.43,.41,.42,.43,.42,.4,.36,.35,.36,.38,.38,.39,.4,.42,.39,.37,.35,.34,.33,.37,.4,.34,.33,.33,.33,.36,.36,.36,.36,.37,.38,.38,.39,.4,.41,.42,.44,.43,.43,.45,.45,.46,1.13,1.22,1.04,1.15,1.28,1.58,2.24,2.14,2.07,2.05,2.15,2.36,2.11,1.8,1.96,1.61,1.8,2.41,2.84,3.1,3.15,3.17,3.62,3.7,3.96,6.67,8.89,15.82,27.3,35,35.4,43.1,56,56,56,56.6,57,57,57,60.4,.62,1.52,1.6,1.72,1.72,1.72,1.72,1.8,2.11,2.2,2.28,2.4,2.68,2.8,3.2,3.6,4.16,4.48,5.08,5.96,6.68,7.48,8.24,9.12,9.88,10.4,10.72,11.04,11.68,12.12,12.56,12.48,14.34,14.65,15.06,15.35,15.66,15.88,16.08,16.41,16.77,17.32,2.71,2.83,2.95,3,3.07,3.18,3.32,3.34,3.35,3.42,3.46,3.47,3.48,3.45,3.47,3.47,3.5],wage:[.22,.22,.23,.23,.23,.24,.24,.24,.24,.24,.24,.24,.24,.25,.25,.26,.26,.26,.26,.26,.26,.27,.28,.28,.28,.29,.29,.3,.3,.3,.3,.31,.32,.32,.32,.33,.33,.34,.34,.34,.39,.44,.51,.74,1,1.81,1.67,1.69,1.77,1.94,2.12,2.47,2.58,2.72,3.02,3.33,3.3,3.19,3.06,3.1,3.15,3.97,5.32,5.9,5.95,6.1,7.33,7.96,8.82,11.69,21.49,29.45,39.33,61.58,73.68,81.88,110.25,132.5,135.25,144.75,155.75,170,180.5,207.5,221,2.35,2.5,2.75,2.98,3.17,3.36,3.56,3.74,4.43,4.77,5.02,5.82,6.53,7.74,9.45,11.3,12.8,14.32,14.85,16.72,21.22,22.82,27.8,31.18,34.12,36.89,38.47,40.02,41.11,42.83,44.66,46.84,48.69,49.94,51.03,58.03,60.11,61.87,63.71,64.75,66.19,69.95,10.8,11.22,11.84,12.51,13.04,13.34,13.77,14.02,14.18,14.43,14.9,15.07,15.23,15.38,15.47,15.62,15.81]};
/* INSEE, coefficients de transformation du franc et de l’euro (1901-2025) : pouvoir d’achat d’une unité de l’année, en unités de 2025, à conversion de monnaie près.
   Les coefficients publiés sont arrondis : avant 1920, compter environ 10 % d’incertitude. */
const H_INSEE={from:1901,k:[3150,3150,3150,3150,3150,3150,3150,3150,3150,3150,2530,2530,2530,2530,2300,1960,1720,1340,1020,748,853,877,817,705,673,500,482,482,463,452,475.1,520,541.7,553,606.4,578,452,399,380,318.2,270,224,180.6,147,99.8,65.31,43.69,27.53,24.33,22.12,19.04,17,17.3,17.23,17.06,16.38,15.89,13.82,13.01,12.56,12.15,11.6,11.07,10.7,10.44,10.17,9.895,9.469,8.895,8.456,8.002,7.538,6.901,6.067,5.43,4.951,4.528,4.152,3.748,3.301,2.911,2.603,2.375,2.211,2.089,2.035,1.973,1.921,1.854,1.794,1.738,1.698,1.663,1.636,1.607,1.576,1.557,1.547,1.539,1.514,1.489,1.461,1.431,1.401,1.376,1.354,1.334,1.298,1.297,1.277,1.251,1.227,1.216,1.21,1.209,1.207,1.195,1.173,1.16,1.155,1.136,1.08,1.03,1.009,1]};
/* repères anciens : début | fin | pays ou R | motif de la dénomination | texte | source | lien */
const H_PRICES=[
 {a:-27,b:68,z:'R',n:'Un légionnaire gagnait dix as par jour au début de l’Empire ; un denier valait alors seize as, un sesterce quatre.',s:'Tacite, Annales, I, 17',u:'https://en.wikisource.org/wiki/The_Annals_(Tacitus)/Book_1'},
 {a:284,b:320,z:'R',n:'L’édit du Maximum de 301 fixait au plus 25 deniers la journée d’un ouvrier agricole nourri. Ce denier n’était plus qu’une unité de compte, très dévaluée.',s:'Édit de Dioclétien, 301',u:'https://digfir-published.macmillanusa.com/hunt5e/hunt5e_ch07_34.html'}
];
