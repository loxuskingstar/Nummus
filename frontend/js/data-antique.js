'use strict';
/* =====================================================================
   REPÈRES ANTIQUES (complète data-histoire.js ; chargé juste après lui, avant feat-histoire.js)
   Empereurs et impératrices, rois hellénistiques, Byzance, cités grecques, marques d'atelier du Bas-Empire,
   légendes grecques et latines, système monétaire d'Auguste, références de catalogues en ligne.
   Mêmes règles que data-histoire.js : des faits généraux reliés à une page vérifiable (node tools/check-histoire.js).
   ===================================================================== */

/* souverains : nom | début | fin | dynastie | zones | clés (en minuscules, sans accents) */
H_RULERS.push(...`Pertinax|193|193|Année des cinq empereurs|R|pertinax
Didius Julianus|193|193|Année des cinq empereurs|R|didius julianus;julianus
Pescennius Niger|193|194|Année des cinq empereurs|R|pescennius niger;niger
Clodius Albinus|195|197|Année des cinq empereurs|R|clodius albinus;albinus
Geta|209|211|Sévères|R|geta
Diaduménien|218|218|Macrin|R|diadumenien;diadumenianus
Gordien Ier|238|238|Gordiens|R|gordien ier;gordien i;gordianus i
Gordien II|238|238|Gordiens|R|gordien ii;gordianus ii
Pupien|238|238|Empereurs-soldats|R|pupien;pupienus
Balbin|238|238|Empereurs-soldats|R|balbin;balbinus
Philippe II (empereur romain)|247|249|Empereurs-soldats|R|philippe ii;philippus ii;philippe le jeune
Herennius Etruscus|251|251|Empereurs-soldats|R|herennius etruscus;herennius
Hostilien|251|251|Empereurs-soldats|R|hostilien;hostilianus
Trébonien Galle|251|253|Empereurs-soldats|R|trebonien galle;trebonianus gallus
Volusien|251|253|Empereurs-soldats|R|volusien;volusianus
Émilien|253|253|Empereurs-soldats|R|emilien;aemilianus
Salonin|258|260|Empereurs-soldats|R|salonin;saloninus
Victorin|269|271|Empire des Gaules|R|victorin;victorinus
Quintille|270|270|Empereurs illyriens|R|quintille;quintillus
Tacite (empereur romain)|275|276|Empereurs illyriens|R|tacite;tacitus
Florien|276|276|Empereurs illyriens|R|florien;florianus
Carus|282|283|Empereurs illyriens|R|carus
Numérien|283|284|Empereurs illyriens|R|numerien;numerianus
Carin|283|285|Empereurs illyriens|R|carin;carinus
Carausius|286|293|Empire britannique|R|carausius;carausius ier
Allectus|293|296|Empire britannique|R|allectus
Sévère II|306|307|Tétrarchie|R|severe ii;severus ii
Maximin II Daïa|310|313|Tétrarchie|R|maximin ii;maximin daia;maximinus daia;maximinus ii
Crispus|317|326|Constantiniens|R|crispus
Constantin II|337|340|Constantiniens|R|constantin ii;constantinus ii
Delmace|335|337|Constantiniens|R|delmace;delmatius;dalmatius
Vétranion|350|350|Usurpateur|R|vetranion;vetranio
Jovien|363|364|Constantiniens|R|jovien;jovianus
Valentinien II|375|392|Valentiniens|R|valentinien ii;valentinianus ii
Magnus Maximus|383|388|Usurpateur|R|magnus maximus;maxime
Eugène (usurpateur)|392|394|Usurpateur|R|eugene;eugenius
Théodose II|408|450|Théodosiens|R|theodose ii;theodosius ii
Valentinien III|425|455|Théodosiens|R|valentinien iii;valentinianus iii
Marcien|450|457|Théodosiens|R|marcien;marcianus
Majorien|457|461|Derniers empereurs d’Occident|R|majorien;maiorianus;majorianus
Léon Ier (empereur byzantin)|457|474|Léonides|R|leon ier;leo i
Anthémius|467|472|Derniers empereurs d’Occident|R|anthemius
Zénon (empereur byzantin)|474|491|Léonides|R|zenon;zeno
Romulus Augustule|475|476|Derniers empereurs d’Occident|R|romulus augustule;romulus augustulus
Brutus|-44|-42|République romaine|R|brutus
Pompée|-49|-45|République romaine|R|pompee;pompeius;magnus pius
Livie|-27|29|Julio-Claudiens|R|livie;livia;iulia augusta
Agrippine l’Aînée|37|41|Julio-Claudiens|R|agrippine l'ainee;agrippina mater
Agrippine la Jeune|49|59|Julio-Claudiens|R|agrippine la jeune;agrippina augusta
Antonia la Jeune|41|54|Julio-Claudiens|R|antonia
Plotine|112|123|Antonins|R|plotine;plotina
Sabine|128|137|Antonins|R|sabine;sabina
Faustine l’Ancienne|138|161|Antonins|R|faustine l'ancienne;faustine l'ainee;faustina i;diva faustina
Faustine la Jeune|147|176|Antonins|R|faustine la jeune;faustina ii;faustina augusta
Lucilla|164|183|Antonins|R|lucilla
Crispine|178|182|Antonins|R|crispine;crispina
Julia Domna|193|217|Sévères|R|julia domna;iulia domna;iulia pia felix
Plautilla|202|205|Sévères|R|plautilla
Julia Maesa|218|226|Sévères|R|julia maesa;iulia maesa
Julia Soaemias|218|222|Sévères|R|julia soaemias;iulia soaemias
Julia Mamaea|222|235|Sévères|R|julia mamaea;iulia mamaea
Otacilia Severa|244|249|Empereurs-soldats|R|otacilia;otacilia severa
Herennia Etruscilla|249|251|Empereurs-soldats|R|herennia etruscilla;etruscilla
Salonine|253|268|Empereurs-soldats|R|salonine;salonina
Séverine|274|275|Empereurs illyriens|R|severine;severina
Hélène (mère de Constantin)|324|329|Constantiniens|R|helene;helena;fl helena
Fausta|324|326|Constantiniens|R|fausta
Galla Placidia|421|450|Théodosiens|R|galla placidia
Justin II|565|578|Justiniens|R|justin ii;iustinus ii
Tibère II Constantin|578|582|Justiniens|R|tibere ii;tiberius ii
Maurice (empereur byzantin)|582|602|Justiniens|R|maurice;mauricius;maurice tibere
Phocas|602|610|Empire byzantin|R|phocas
Constant II|641|668|Héraclides|R|constant ii;constans ii
Constantin IV|668|685|Héraclides|R|constantin iv
Justinien II|685|711|Héraclides|R|justinien ii
Léon III l’Isaurien|717|741|Isauriens|R|leon iii
Constantin V|741|775|Isauriens|R|constantin v
Basile Ier|867|886|Macédoniens|R|basile ier;basile i
Léon VI le Sage|886|912|Macédoniens|R|leon vi
Constantin VII|913|959|Macédoniens|R|constantin vii
Nicéphore II Phocas|963|969|Macédoniens|R|nicephore ii
Jean Ier Tzimiskès|969|976|Macédoniens|R|jean ier tzimisces;tzimiskes;tzimisces
Basile II|976|1025|Macédoniens|R|basile ii
Romain III Argyre|1028|1034|Macédoniens|R|romain iii
Constantin IX Monomaque|1042|1055|Macédoniens|R|constantin ix;monomaque
Alexis Ier Comnène|1081|1118|Comnènes|R|alexis ier;alexios i
Jean II Comnène|1118|1143|Comnènes|R|jean ii comnene;jean ii
Manuel Ier Comnène|1143|1180|Comnènes|R|manuel ier
Michel VIII Paléologue|1259|1282|Paléologues|R|michel viii
Andronic II Paléologue|1282|1328|Paléologues|R|andronic ii
Lysimaque|-306|-281|Diadoques|300,100,792|lysimaque;lysimachos;lysimachus
Séleucos Ier|-305|-281|Séleucides|760,368,792,364|seleucos ier;seleucos i;seleukos
Antiochos III|-222|-187|Séleucides|760,368,792,364|antiochos iii;antiochus iii
Antiochos IV|-175|-164|Séleucides|760,368,792,376|antiochos iv;antiochus iv;epiphane
Ptolémée II|-283|-246|Lagides|818|ptolemee ii;ptolemaios ii;philadelphe
Philétairos|-282|-263|Attalides|792|philetairos;philetaire
Démétrios Ier Poliorcète|-294|-288|Antigonides|300,807|demetrios;demetrius;poliorcete
Pyrrhus Ier|-297|-272|Éacides|300,008,380|pyrrhus
Agathocle de Syracuse|-317|-289|Syracuse|380|agathocle;agathokles
Hiéron II|-275|-215|Syracuse|380|hieron ii;hieron
Philippe V de Macédoine|-221|-179|Antigonides|300,807|philippe v
Persée de Macédoine|-179|-168|Antigonides|300,807|persee
Mithridate VI|-120|-63|Mithridatides|792|mithridate vi;mithridate eupator;mithridates
Euthydème Ier|-230|-200|Gréco-Bactriens|004,860,762|euthydeme
Hérode Ier le Grand|-37|-4|Hérodiens|376,275|herode
Juba II|-25|23|Rois de Maurétanie|504,012|juba ii
Vercingétorix|-52|-52|Arvernes|250|vercingetorix`.split('\n').map(l=>{const[n,a,b,d,z,k]=l.split('|');return{n,a:+a,b:b?+b:9999,d,z:z.split(','),k:k.split(';')}}));
Object.assign(H_PAGE,{'Pertinax':'Pertinax (empereur romain)','Émilien':'Émilien','Victorin':'Victorin (usurpateur)','Quintille':'Quintillus','Tacite (empereur romain)':'Marcus Claudius Tacite','Carus':'Carus','Brutus':'Marcus Junius Brutus','Sévère II':'Tétrarchie','Eugène (usurpateur)':'Eugène (usurpateur romain)','Marcien':'Marcien','Otacilia Severa':'Marcia Otacilia Severa','Fausta':'Fausta (impératrice romaine)','Phocas':'Phocas','Geta':'Geta (empereur romain)','Gordien Ier':'Gordien Ier','Florien':'Florien','Constantin II':'Constantin II (empereur romain)','Jovien':'Jovien','Majorien':'Majorien','Pompée':'Pompée','Antonia la Jeune':'Antonia la Jeune','Plotine':'Plotine','Sabine':'Vibia Sabina','Lucilla':'Lucilla','Crispine':'Crispine','Plautilla':'Plautilla','Salonine':'Salonine','Séverine':'Ulpia Severina','Constant II':'Constant II (empereur byzantin)','Constantin IV':'Constantin IV (empereur byzantin)','Justinien II':'Justinien II','Constantin V':'Constantin V (empereur byzantin)','Basile Ier':'Basile Ier','Basile II':'Basile II','Constantin VII':'Constantin VII Porphyrogénète','Lysimaque':'Lysimaque','Séleucos Ier':'Séleucos Ier','Antiochos III':'Antiochos III','Antiochos IV':'Antiochos IV','Ptolémée II':'Ptolémée II','Delmace':'Flavius Dalmatius (César)','Vétranion':'Vétranion','Euthydème Ier':'Euthydème Ier'});

/* événements : début | fin | zones | nature | intitulé | page */
H_EVENTS.push(...`-490|-479|300,792|g|Guerres médiques : Marathon, Salamine, Platées|Guerres médiques
-483||300|m|L’argent du Laurion finance la flotte athénienne|Mines du Laurion
-431|-404|300|g|Guerre du Péloponnèse entre Athènes et Sparte|Guerre du Péloponnèse
-323||300,807,818,760,368|p|Mort d’Alexandre : ses généraux se partagent l’empire|Diadoques
-146||300,788,R|g|Destruction de Corinthe et de Carthage par Rome|Bataille de Corinthe
-23||R|m|Réforme monétaire d’Auguste : aureus, denier, sesterce, as|Monnaie romaine
9||276,R|g|Désastre de Varus dans la forêt de Teutobourg|Bataille de Teutobourg
43||826,R|g|Conquête romaine de la Bretagne|Conquête romaine de la Bretagne
70||376,R|g|Prise de Jérusalem par Titus|Siège de Jérusalem (70)
122||826,R|p|Construction du mur d’Hadrien|Mur d'Hadrien
165|180|R|s|Peste antonine|Peste antonine
193||R|p|Année des cinq empereurs|Année des cinq empereurs
260||R,792,368|g|L’empereur Valérien capturé par les Perses|Bataille d'Édesse
274||R|m|Réforme monétaire d’Aurélien|Aurélien (empereur romain)
294||R|m|Réforme monétaire de Dioclétien : le follis, ateliers marqués dans l’exergue|Follis
380||R|p|Édit de Thessalonique : le christianisme religion d’État|Édit de Thessalonique
451||250,R|g|Bataille des champs Catalauniques contre Attila|Bataille des champs Catalauniques (451)
498||R|m|Réforme d’Anastase : grands follis marqués M, K, I|Anastase Ier (empereur byzantin)
1204||792,300,R|g|Sac de Constantinople par la quatrième croisade|Siège de Constantinople (1204)
1453||792,R|g|Prise de Constantinople par les Ottomans|Chute de Constantinople`.split('\n').map(l=>{const[a,b,z,t,n,w]=l.split('|');return{a:+a,b:b?+b:+a,z:z.split(','),t,n,w}}));

/* légendes grecques (en lettres grecques ou translittérées) et latines complémentaires ; domaine G = grec, toujours essayé */
H_LEGENDS.push(
 ['GER','Germanicus','vainqueur des Germains','R'],['OPTIM(O|VS|I)','Optimus','« le meilleur » : surnom donné à Trajan par le Sénat','R'],['NER','Nerva','nom repris de Nerva, père adoptif de Trajan','R'],
 ['ΒΑΣΙΛΕΩΣ|BASILE[OΩW]S','Basileôs','« du roi » : monnaie royale hellénistique','G'],['ΑΛΕΞΑΝΔΡΟΥ|ALEXANDRO[VY]','Alexandrou','« d’Alexandre », souvent posthume','G'],['ΦΙΛΙΠΠΟΥ|(PH|F)ILIPPO[VY]','Philippou','« de Philippe »','G'],
 ['ΛΥΣΙΜΑΧΟΥ|LYSIMACHO[VY]','Lysimachou','« de Lysimaque »','G'],['ΠΤΟΛΕΜΑΙΟΥ|PTOLEMAIO[VY]','Ptolemaiou','« de Ptolémée »','G'],['ΣΕΛΕΥΚΟΥ','Seleukou','« de Séleucos »','G'],['ΑΝΤΙΟΧΟΥ','Antiochou','« d’Antiochos »','G'],
 ['ΑΘΕ|ATHE','Athe(naiôn)','« des Athéniens »','G'],['ΣΥΡΑΚΟΣΙΩΝ|ΣΥΡΑΚΟΣΙΟΝ','Syrakosiôn','« des Syracusains »','G'],['ΜΑΣΣΑ(ΛΙΗΤΩΝ)?|ΜΑΣΣΑΛΙΗ','Massaliètôn','« des Marseillais »','G'],['ΤΑΡΑΣ','Taras','Tarente','G'],['ΡΟΔΙΟΝ','Rhodion','« des Rhodiens »','G'],['ΚΟΡ|Ϙ','Kor(inthos)','Corinthe ; le koppa archaïque est son initiale','G'],
 ['ΣΩΤΗΡΟΣ','Sôtèros','« sauveur », surnom royal','G'],['ΕΠΙΦΑΝΟΥΣ','Epiphanous','« (dieu) manifesté »','G'],['ΘΕΟΥ','Theou','« du dieu », roi divinisé','G'],['ΜΕΓΑΛΟΥ','Megalou','« le Grand »','G'],['ΦΙΛΑΔΕΛΦΟΥ','Philadelphou','« qui aime son frère, sa sœur »','G'],['ΕΥΕΡΓΕΤΟΥ','Euergetou','« bienfaiteur »','G'],['ΝΙΚΗΦΟΡΟΥ','Nikèphorou','« porteur de victoire »','G'],['ΔΙΚΑΙΟΥ','Dikaiou','« juste »','G'],
 ['ΑΥΤ(ΟΚΡΑΤΩΡ)?|ΑΥΤ ?Κ','Autokratôr','imperator : monnaie provinciale romaine en grec','G'],['ΚΑΙΣΑΡ|ΚΑΙΣ','Kaisar','César','G'],['ΣΕΒ(ΑΣΤΟΣ|ΑΣΤΗ)?','Sebastos','Auguste, Augusta','G'],['ΙΣ ?ΧΣ|IC ?XC','Iêsous Christos','Jésus-Christ, sur les monnaies byzantines','G'],['ΝΙΚΑ|NIKA','Nika','« vainc »','G'],
 ['RESTITVTOR ORBIS','Restitutor Orbis','restaurateur du monde, sous Aurélien','R'],['ORIENS AVGG?','Oriens Augusti','le Soleil levant de l’empereur','R'],['IOVI CONSERVATORI( AVGG?)?','Iovi Conservatori','à Jupiter protecteur','R'],['MARTI PACIFERO','Marti Pacifero','à Mars porteur de paix','R'],['HERCVLI( [A-Z]+)?','Herculi','à Hercule','R'],
 ['PIETAS( [A-Z]+)?','Pietas','la piété','R'],['LIBERALITAS( [A-Z]+)?','Liberalitas','largesse distribuée au peuple','R'],['FELICITAS( [A-Z]+)?','Felicitas','la prospérité','R'],['LAETITIA( [A-Z]+)?','Laetitia','la joie publique','R'],['HILARITAS( [A-Z]+)?','Hilaritas','la gaieté','R'],
 ['MONETA( AVGG?)?','Moneta','la Monnaie personnifiée, avec balance et corne d’abondance','R'],['ROMAE AETERNAE','Romae Aeternae','à Rome éternelle','R'],['ADVENTVS( [A-Z]+)?','Adventus','arrivée de l’empereur dans une ville','R'],['PROFECTIO( [A-Z]+)?','Profectio','départ de l’empereur en campagne','R'],['SAECVLARES( AVGG?)?','Saeculares','jeux séculaires, sous Philippe l’Arabe pour le millénaire de Rome','R'],
 ['SECVRITAS( [A-Z]+)?','Securitas','la sécurité','R'],['TRANQVILLITAS( [A-Z]+)?','Tranquillitas','la tranquillité','R'],['VBERITAS( [A-Z]+)?','Uberitas','l’abondance','R'],['VENVS GENETRIX','Venus Genetrix','Vénus mère, ancêtre de la famille julienne','R'],['IVNO( REGINA| LVCINA)?','Iuno','Junon, souvent au revers des impératrices','R'],['PVDICITIA','Pudicitia','la chasteté, vertu des impératrices','R'],['FECVNDITAS( [A-Z]+)?','Fecunditas','la fécondité','R'],['AETERNITAS( [A-Z]+)?','Aeternitas','l’éternité','R'],['INDVLGENTIA( [A-Z]+)?','Indulgentia','la bienveillance impériale','R'],
 ['SALVS REI ?PVBLICAE','Salus Reipublicae','le salut de l’État','R'],['GLORIA ROMANORVM','Gloria Romanorum','la gloire des Romains','R'],['REPARATIO REIPVB','Reparatio Reipublicae','le relèvement de l’État','R'],['SECVRITAS REI ?PVB(LICAE)?','Securitas Reipublicae','la sécurité de l’État','R'],['VIRTVS EXERCIT(VS|VM)','Virtus Exercitus','la valeur de l’armée','R'],['BEATA TRANQVILLITAS','Beata Tranquillitas','l’heureuse tranquillité','R'],['SARMATIA DEVICTA','Sarmatia Devicta','les Sarmates vaincus','R'],['CONSTANTINOPOLIS','Constantinopolis','la nouvelle capitale personnifiée','R'],
 ['COMOB','Comitatus obryziacum','or pur de l’atelier qui suit l’empereur','R'],['PERP(ETVVS)?','Perpetuus','perpétuel','R'],['SEMP(ER)? AVG','Semper Augustus','toujours Auguste','R'],['INVICTVS|INV','Invictus','invaincu','R'],['BRIT(ANNICVS)?','Britannicus','vainqueur en Bretagne','R'],['MAX(IMVS)?','Maximus','très grand (MAX après un titre de victoire)','R'],['OPTIMO PRINCIPI','Optimo Principi','au meilleur des princes : Trajan','R'],
 ['III ?VIR( A ?A ?A ?F ?F)?|IIIVIR','Triumvir monetalis','l’un des trois magistrats chargés de la frappe à Rome','R'],['II ?VIR','Duumvir','magistrat d’une colonie, sur les monnaies provinciales','R'],['ROMA','Roma','Rome, sur les deniers de la République','R'],['EX S ?C','Ex Senatus Consulto','émission autorisée par le Sénat','R']
);

/* marques d'atelier du Bas-Empire (exergue), de la Tétrarchie à Byzance. Attributions courantes, à confirmer dans le RIC.
   code | ville (nom de MINT_DB) | latin */
const H_RMINT=[['LON|LN|PLN|PLON','Londres','Londinium'],['AMB','Amiens','Ambianum'],['TRE|TR','Trèves','Treveri'],['LVGD|LVG|LG|LD','Lyon','Lugdunum'],['CONST|ARL|AR','Arles','Arelate ou Constantina'],
 ['ROM|RM|R','Rome','Roma'],['OST','Ostie','Ostia'],['TI|T','Pavie','Ticinum'],['MD|MED','Milan','Mediolanum'],['RV','Ravenne','Ravenna'],['AQ','Aquilée','Aquileia'],['SIS','Siscia','Siscia'],['SIRM','Sirmium','Sirmium'],
 ['SD|SER','Sofia','Serdica'],['TES|TS|TH|THES','Thessalonique','Thessalonica'],['HT|HERAC|H','Héraclée','Heraclea'],['CONS|CON|CP','Constantinople','Constantinopolis'],['NIC|N','Nicomédie','Nicomedia'],['CYZ|KV|K','Cyzique','Cyzicus'],
 ['ANT|AN','Antioche','Antiochia'],['ALE|AL','Alexandrie','Alexandria'],['KART|KRT|PKA','Carthage','Carthago']];
const H_RMINT_RE=H_RMINT.flatMap(([c,n,l])=>c.split('|').map(k=>[k,n,l])).sort((a,b)=>b[0].length-a[0].length);

/* système d'Auguste : valeur en as (Tacite : un légionnaire touchait 10 as par jour sous Auguste et Tibère) */
const H_AS=[['aureus|aurei|\\baureus','aureus',400],['quinaire d.or|quinarius aureus','quinaire d’or',200],['denier|denarius|denarii','denier',16],['quinaire|quinarius','quinaire',8],['sesterce|sestertius|sestertii','sesterce',4],['dupondius|dupondii','dupondius',2],['\\bas\\b|\\bases\\b','as',1],['semis','semis',.5],['quadrans|quadrantes','quadrans',.25]];

/* cités et peuples émetteurs (monnaies antiques seulement, jusqu'en 70) : clé | nom | page | pays actuels | motif (émetteur, atelier, dénomination, descriptions) | ce que l'on voit sur leurs monnaies */
const H_CITIES=`athenes|Athènes|Chouette d'Athéna|300|athen|attique|chouette|owl|Athéna casquée à l’avers, chouette et rameau d’olivier au revers avec ΑΘΕ. Le tétradrachme, frappé avec l’argent du Laurion, servait dans tout le monde grec.
corinthe|Corinthe|Corinthe antique|300|corinth|pegase|pegasus|Pégase ailé, avec le koppa (Ϙ), initiale archaïque du nom, et tête d’Athéna au revers : les « poulains » de Corinthe.
egine|Égine|Égine|300|egine|aegina|tortue|Une tortue marine, puis terrestre : parmi les toutes premières monnaies de Grèce continentale.
syracuse|Syracuse|Syracuse|380|syracus|arethuse|La nymphe Aréthuse entourée de dauphins, un quadrige au revers ; les décadrachmes sont des chefs-d’œuvre signés par leurs graveurs.
marseille|Massalia (Marseille)|Marseille antique|250|massal|marseille|marseill|Fondée par des Grecs de Phocée vers 600 av. J.-C., Massalia frappe oboles à la roue et drachmes au lion, imitées dans toute la Gaule du Sud.
tarente|Tarente|Tarente|380|tarent|taras|Taras, fondateur légendaire, chevauchant un dauphin ; un cavalier à l’avers.
rhodes|Rhodes|Rhodes|300|rhod|Hélios, le dieu soleil, et la rose (rhodon), emblème parlant de l’île.
ephese|Éphèse|Éphèse|792|ephes|L’abeille d’Artémis et le cerf ; Éphèse est l’une des premières cités à frapper monnaie.
cyzique|Cyzique|Cyzique|792|cyzic|cyzique|Statères d’électrum au thon, la grande monnaie d’échange de la mer Noire.
carthage|Carthage|Carthage|788|carthag|punique|Tanit à l’avers, cheval ou palmier au revers ; monnaies d’or, d’électrum et d’argent des guerres puniques.
tyr|Tyr|Sicle|422|\\btyr\\b|tyre|shekel|Melqart et l’aigle : le shekel de Tyr, monnaie d’argent du temple de Jérusalem.
arvernes|Arvernes|Arvernes|250|arverne|vercingetori|Peuple du Massif central, rival des Éduens. Ses statères d’or imitent d’abord celui de Philippe II de Macédoine ; quelques-uns portent le nom de Vercingétorix.
eduens|Éduens|Éduens|250|eduen|aedui|dubnorex|dumnorix|Peuple de Bourgogne, allié de Rome avant la guerre des Gaules. Il frappe surtout de petites pièces d’argent sur l’étalon du quinaire romain.
parisii|Parisii|Parisii|250|parisii|Peuple de l’île de la Cité et de ses environs. Ses statères d’or au cheval et au « filet » comptent parmi les plus beaux de la Gaule.
leuques|Leuques|Leuques|250|leuque|Peuple de Lorraine. Ses potins, coulés en alliage de cuivre, portent un sanglier.
sequanes|Séquanes|Séquanes|250,756|sequane|Peuple de Franche-Comté. Ses potins « à la grosse tête » circulaient dans tout l’est de la Gaule.
remes|Rèmes|Rèmes|250|remes|remi|Peuple de la région de Reims, allié de César. Ses bronzes portent souvent trois bustes accolés et la légende REMO.
osismes|Osismes|Osismes|250|osisme|Peuple de la pointe de la Bretagne. Ses statères de billon aux visages stylisés illustrent l’art armoricain.
nimes|Nîmes, colonie romaine|As de Nîmes|250|nemaus|col nem|crocodile|Colonie fondée sous Auguste. Son as associe Agrippa et Auguste à l’avers, et un crocodile enchaîné à un palmier au revers, souvenir de la conquête de l’Égypte.
lyonautel|Lyon, l’autel des Trois Gaules|Sanctuaire fédéral des Trois Gaules|250|autel|rom et avg|L’autel dédié à Rome et à Auguste, au confluent du Rhône et de la Saône, figure au revers des as et des sesterces frappés à Lyon, avec ROM ET AVG.
alexandrie|Alexandrie, monnayage provincial|Alexandrie|818|alexandri|Sous l’Empire, Alexandrie frappe ses propres tétradrachmes de billon, en grec, datés de l’année du règne : la lettre L suivie d’un nombre en lettres grecques.
gaule|Peuples gaulois|Monnaie gauloise|250,056,756,276|gaulois|gaul|celt|arverne|parisii|eduen|aedui|osisme|redon|venete|bellovaque|ambien|leuque|sequane|carnute|bituriges|senon|remes|potin|Statères d’or imités du statère de Philippe II de Macédoine, puis types propres à chaque peuple : visages stylisés, chevaux à tête humaine, potins coulés.`
 .split('\n').map(l=>{const p=l.split('|');return{k:p[0],n:p[1],w:p[2],z:p[3].split(','),m:new RegExp(p.slice(4,-1).join('|')),t:p[p.length-1]}});

/* références de catalogues ouvertes en ligne : motif | lien | nom du catalogue */
const H_REFS=[
 [/\b(?:crawford|rrc|cr)\.?\s*(\d{1,3})\s*[/.]\s*(\d{1,3}[a-z]?)/i,m=>`https://numismatics.org/crro/id/rrc-${m[1]}.${m[2]}`,'CRRO (Crawford, monnaies de la République)'],
 [/\brpc\s+([ivx]{1,3}|\d{1,2})\s*,?\s*(\d{1,5})\b/i,m=>`https://rpc.ashmus.ox.ac.uk/coins/${/\d/.test(m[1])?m[1]:fromRoman(m[1])}/${m[2]}`,'RPC Online (monnaies provinciales romaines)'],
 [/\bric\s+[ivx]{1,4}[ab]?\b[^,;]{0,30}?\b\d{1,4}[a-z]?\b/i,m=>`https://numismatics.org/ocre/results?q=${encodeURIComponent(m[0])}`,'OCRE (Roman Imperial Coinage), recherche'],
 [/\bprice\s+(\d{1,4}[a-z]?)\b/i,m=>`https://numismatics.org/pella/id/price.${m[1]}`,'PELLA (Price, monnaies d’Alexandre)']
];

/* parcours guidés antiques */
H_TOURS.push(
 {k:'grecs',n:'Le monde grec',t:'Des premières cités qui frappent monnaie aux royaumes nés de la conquête d’Alexandre.',s:[
  ['Les cités','Athènes, Corinthe, Égine, Syracuse : chaque cité signe ses pièces d’un emblème.',i=>!!cityOf(i)&&cityOf(i).k!=='gaule'],
  ['Philippe et Alexandre','Le statère d’or de Philippe II et le tétradrachme d’Alexandre circulent de la Grèce à l’Indus.',i=>!!rulerOf(i)&&/Argéades/.test(rulerOf(i).d)],
  ['Les royaumes hellénistiques','Séleucides, Lagides, Attalides : le portrait du roi remplace celui du dieu.',i=>!!rulerOf(i)&&/Séleucides|Lagides|Attalides|Antigonides|Diadoques/.test(rulerOf(i).d)],
  ['Massalia et la Gaule','Les Grecs de Marseille, puis les peuples gaulois qui imitent les monnaies grecques.',i=>!!cityOf(i)&&/marseille|gaule/.test(cityOf(i).k)],
  ['La drachme sous Rome','Les cités d’Orient continuent de frapper en grec, au nom de l’empereur.',i=>isRoman(i)&&/[\u0370-\u03FF]|drachm/.test(`${i.legend||''} ${norm(i.denomination)}`)]]},
 {k:'ateliers',n:'Les ateliers de Constantin',t:'Au IVe siècle, chaque atelier signe ses monnaies dans l’exergue : un tour de l’Empire en petits bronzes.',s:[
  ['Londres','Londinium, le plus septentrional.',i=>markCity(i)==='Londres'&&lateRoman(i)],['Trèves','Résidence impériale sur la Moselle.',i=>markCity(i)==='Trèves'&&lateRoman(i)],['Lyon','Lugdunum, l’atelier des Gaules depuis Auguste.',i=>markCity(i)==='Lyon'&&lateRoman(i)],['Arles','Rebaptisée Constantina en l’honneur de l’empereur.',i=>markCity(i)==='Arles'&&lateRoman(i)],
  ['Rome','L’atelier de la Ville.',i=>markCity(i)==='Rome'&&lateRoman(i)],['Siscia','Sur la Save, en Pannonie.',i=>markCity(i)==='Siscia'&&lateRoman(i)],['Thessalonique','Grand atelier des Balkans.',i=>markCity(i)==='Thessalonique'&&lateRoman(i)],
  ['Constantinople','La nouvelle capitale, ouverte en 326.',i=>markCity(i)==='Constantinople'&&lateRoman(i)],['Antioche','Le grand atelier de l’Orient.',i=>markCity(i)==='Antioche'&&lateRoman(i)],['Alexandrie','L’Égypte romaine.',i=>markCity(i)==='Alexandrie'&&lateRoman(i)]]}
);

/* puissance tribunicienne : renouvelée chaque année, elle date les monnaies au numéro près (TR P XX = 20e année).
   s : la n-ième puissance court de l'année s+n à l'année s+n+1 ; d'après les dates d'avènement et de renouvellement usuelles. */
const H_TRP={'Auguste':[-24,'vers le 1er juillet'],'Claude':[40,'le 25 janvier'],'Néron':[53,'le 4 décembre'],'Vespasien':[68,'le 1er juillet'],'Titus':[70,'le 1er juillet'],'Domitien':[80,'le 14 septembre'],
 'Trajan':[95,'le 10 décembre'],'Hadrien':[115,'le 10 décembre'],'Antonin le Pieux':[136,'le 10 décembre'],'Marc Aurèle':[145,'le 10 décembre'],'Septime Sévère':[191,'le 10 décembre'],'Caracalla':[196,'le 10 décembre']};

/* figures des revers : mot de la légende | nom | attributs | ce qu'elle exprime */
const H_ICONO=`ABVNDANTIA|Abundantia|corne d’abondance renversée, épis|l’abondance des vivres
AEQVITAS|Aequitas|balance et corne d’abondance|la justesse des poids et de la monnaie
AETERNITAS|Aeternitas|globe, phénix ou torches|la pérennité de l’Empire et de la dynastie
ANNONA|Annona|épis, boisseau (modius), proue de navire|l’approvisionnement de Rome en blé
CONCORDIA|Concordia|patère et corne d’abondance, ou deux mains jointes|l’entente, entre empereurs ou avec l’armée
FELICITAS|Felicitas|caducée et corne d’abondance|la prospérité du règne
FIDES|Fides|enseignes militaires, ou épis et corbeille de fruits|la loyauté, souvent celle des armées
FORTVNA|Fortuna|gouvernail et corne d’abondance, parfois une roue|la chance de l’empereur ; Fortuna Redux salue son heureux retour
HILARITAS|Hilaritas|longue palme et corne d’abondance, parfois des enfants|la joie publique, souvent pour une naissance impériale
INDVLGENTIA|Indulgentia|patère et sceptre|la bienveillance de l’empereur envers une ville ou une province
IVSTITIA|Iustitia|patère et sceptre, ou balance|la justice
LAETITIA|Laetitia|couronne et ancre ou gouvernail|la joie
LIBERALITAS|Liberalitas|tablette à compter et corne d’abondance|les distributions d’argent au peuple
LIBERTAS|Libertas|bonnet (pileus) et baguette (vindicta)|la liberté des citoyens
MONETA|Moneta|balance et corne d’abondance ; parfois trois figures pour l’or, l’argent et le bronze|la monnaie elle-même et son bon aloi
PAX|Pax|rameau d’olivier, sceptre ou caducée|la paix, souvent après une victoire
PIETAS|Pietas|voilée, patère au-dessus d’un autel|la piété envers les dieux et la famille
PROVIDENTIA|Providentia|globe et sceptre, ou baguette pointée vers un globe|la prévoyance de l’empereur, qui assure l’avenir
PVDICITIA|Pudicitia|voilée, la main portée au visage|la pudeur, vertu attendue des impératrices
SALVS|Salus|serpent nourri dans une patère|la santé de l’empereur ou de l’État
SECVRITAS|Securitas|assise ou appuyée à une colonne, une main sur la tête|la tranquillité retrouvée
SPES|Spes|tient une fleur et relève un pan de sa robe|l’espérance, souvent placée dans un héritier
VICTORIA|Victoria|ailée, couronne et palme|la victoire
VIRTVS|Virtus|casquée, lance et épée courte (parazonium)|le courage
GENIO|Genius|torse nu, patère et corne d’abondance|le génie protecteur du peuple romain, de l’empereur ou d’une armée
SOLI INVICTO|Sol Invictus|couronne radiée, main droite levée, globe ou fouet|le Soleil invaincu, protecteur d’Aurélien et de Constantin jusque vers 320
ROMA|Roma|casquée, assise sur des armes, une Victoire sur un globe|la ville de Rome divinisée`.split('\n').map(l=>{const[k,n,a,t]=l.split('|');return{re:new RegExp(`(^| )${k}`),n,a,t}});
