'use strict';
/* =====================================================================
   REPÈRES ROYAUX (complète data-histoire.js ; chargé avant feat-histoire.js)
   Mérovingiens, Carolingiens et premiers Capétiens, événements et légendes royales, cours légal des pièces
   en livres tournois (1726-1793) et conversion en francs de germinal.
   Valeurs : cours fixés par la réformation de 1726 et conservés jusqu'en 1793 ; conversion de 1796 : 1 franc = 1 livre et
   3 deniers (articles « Écu (monnaie) » et « Franc français » de Wikipédia). Le sol vaut 12 deniers, la livre 20 sols.
   ===================================================================== */

H_RULERS.push(...`Clovis Ier|481|511|Mérovingiens|250|clovis;chlodovechus
Théodebert Ier|534|548|Mérovingiens|250,276|theodebert;theodebertus
Clotaire II|584|629|Mérovingiens|250|clotaire ii;chlotarius
Dagobert Ier|629|639|Mérovingiens|250|dagobert;dagobertus
Carloman Ier|768|771|Carolingiens|250|carloman;karlomannus
Louis II le Bègue|877|879|Carolingiens|250|louis ii;louis le begue
Charles le Gros|884|888|Carolingiens|250,276,380|charles le gros;karolus imperator
Eudes|888|898|Robertiens|250|eudes;odo
Charles III le Simple|898|922|Carolingiens|250|charles le simple;charles iii
Raoul|923|936|Bosonides|250|raoul;rodulfus
Louis IV d’Outremer|936|954|Carolingiens|250|louis iv;louis d'outremer
Lothaire|954|986|Carolingiens|250|lothaire;lotharius
Robert II le Pieux|996|1031|Capétiens directs|250|robert ii;robert le pieux
Henri Ier|1031|1060|Capétiens directs|250|henri ier;henri i;heinricus rex
Philippe Ier|1060|1108|Capétiens directs|250|philippe ier;philippe i;philippus rex
Louis VI le Gros|1108|1137|Capétiens directs|250|louis vi;louis le gros
Charles de Bourbon (Ligue)|1589|1590|Ligue catholique|250|charles x;cardinal de bourbon`.split('\n').map(l=>{const[n,a,b,d,z,k]=l.split('|');return{n,a:+a,b:b?+b:9999,d,z:z.split(','),k:k.split(';')}}));
Object.assign(H_PAGE,{'Théodebert Ier':'Théodebert Ier','Clotaire II':'Clotaire II','Carloman Ier':'Carloman Ier','Louis II le Bègue':'Louis II le Bègue','Charles le Gros':'Charles III le Gros','Eudes':'Eudes (roi des Francs)','Raoul':'Raoul (roi des Francs)','Lothaire':'Lothaire (roi de France)','Robert II le Pieux':'Robert II (roi des Francs)','Henri Ier':'Henri Ier (roi des Francs)','Philippe Ier':'Philippe Ier (roi des Francs)','Charles de Bourbon (Ligue)':'Charles de Bourbon (1523-1590)'});

H_EVENTS.push(...`534||250|m|Théodebert Ier frappe un sou d’or à son nom, une première pour un roi barbare|Théodebert Ier
1295|1314|250|m|Mutations monétaires de Philippe le Bel, accusé d’être « faux-monnayeur »|Philippe IV le Bel
1429||250|g|Jeanne d’Arc délivre Orléans|Siège d'Orléans (1428-1429)
1515||250,380|g|Bataille de Marignan|Bataille de Marignan
1572||250|g|Massacre de la Saint-Barthélemy|Massacre de la Saint-Barthélemy
1577|1602|250|m|Compte en écus : l’écu d’or remplace la livre comme monnaie de compte|Écu (monnaie)
1709||250|s|Grand hiver : famine et refonte des monnaies|Grand hiver de 1709
1785||250|m|Refonte de Calonne : le louis d’or est allégé|Charles-Alexandre de Calonne
1791|1793|250|m|Monnaies constitutionnelles : Louis XVI « roi des François »|Louis XVI
1793||250|p|Exécution de Louis XVI|Exécution de Louis XVI`.split('\n').map(l=>{const[a,b,z,t,n,w]=l.split('|');return{a:+a,b:b?+b:+a,z:z.split(','),t,n,w}}));

H_LEGENDS.push(
 ['XPISTIANA RELIGIO|XPICTIANA RELIGIO','Christiana religio','la religion chrétienne : deniers de Louis le Pieux','F'],['GRATIA D(E)?I REX','Gratia Dei rex','roi par la grâce de Dieu, sur les deniers carolingiens et capétiens','F'],
 ['B(E)?N(E)?DI?CTV(M)? SIT NOM(EN?)? D(OMI)?NI N(OST)?RI DEI IH(E)?V XPI','Benedictum sit nomen Domini nostri Dei Iesu Christi','« béni soit le nom de notre Seigneur Dieu Jésus-Christ » : légende extérieure du gros tournois','F'],['SIT NOMEN DNI BENE?DICTVM','Sit nomen Domini benedictum','« que le nom du Seigneur soit béni »','F'],
 ['REX CHRISTIANISS(IMVS)?','Rex christianissimus','roi très chrétien, titre des rois de France','F'],['DALPH(INVS)?|DELPHINVS','Dalphinus','dauphin de Viennois (Dauphiné)','F'],['DVX','Dux','duc','F'],['COMES','Comes','comte','F'],['EP(ISCOPV)?S','Episcopus','évêque','F'],
 ['ROI DES FRANCOIS|ROI DES FRANCAIS','','titre de Louis XVI à partir de 1791','F'],['LA NATION LA LOI LE ROI','','devise de la monarchie constitutionnelle (1791-1792)','F'],['REGNE DE LA LOI','','revers des monnaies constitutionnelles','F'],['L AN [0-9IVX]+ DE LA LIBERTE','','datation « l’an … de la liberté » : l’an I commence le 14 juillet 1789','F']
);

/* lettres d'atelier ouvertes sous le Consulat et l'Empire hors de France actuelle */
Object.assign(H_MINTMARKS.find(m=>m.z==='250'&&m.a===1795).l,{G:'Genève (1799-1805)',U:'Turin (1802-1813)',CL:'Gênes (1805-1813)',R:'Rome (1811-1814)'});

/* cours légal en livres tournois : motif | valeur en livres | de | à | désignation */
const H_LT=[['double louis','48','1726','1793','double louis d’or'],['demi.louis','12','1726','1793','demi-louis d’or'],['louis','24','1726','1793','louis d’or'],
 ['demi.ecu|ecu de 3 livres','3','1726','1793','demi-écu d’argent'],['(1/5|cinquieme).{0,4}ecu|24 sols','1.2','1726','1793','cinquième d’écu (24 sols)'],['(1/10|dixieme).{0,4}ecu|12 sols','0.6','1726','1793','dixième d’écu (12 sols)'],['(1/20|vingtieme).{0,4}ecu|6 sols','0.3','1726','1793','vingtième d’écu (6 sols)'],['\\becu\\b(?! d.or)|ecu de 6 livres','6','1726','1793','écu d’argent de 6 livres'],
 ['30 sols','1.5','1791','1793','pièce de 30 sols'],['15 sols','0.75','1791','1793','pièce de 15 sols'],['2 sols|deux sols|double sol','0.1','1720','1793','pièce de 2 sols'],['\\bsols?\\b|\\bsous?\\b|12 deniers','0.05','1720','1793','sol de 12 deniers'],['liard','0.0125','1654','1793','liard de 3 deniers'],['double tournois','0.00833','1577','1660','double tournois (2 deniers)'],['denier tournois','0.004167','1200','1660','denier tournois']]
 .map(([r,v,a,b,n])=>({re:new RegExp(r),v:+v,a:+a,b:+b,n}));

/* parcours guidé royal : les grands ateliers de l'Ancien Régime, par leur lettre */
H_TOURS.push({k:'lettres',n:'La France des ateliers royaux',t:'De 1540 à la Révolution, une lettre sous l’écu dit où la pièce a été frappée.',s:
 [['A','Paris'],['B','Rouen'],['D','Lyon'],['K','Bordeaux'],['L','Bayonne'],['M','Toulouse'],['T','Nantes'],['W','Lille'],['BB','Strasbourg'],['&','Aix'],['9','Rennes']]
 .map(([l,c])=>[`${l} : ${c}`,`L’atelier de ${c}.`,i=>i.country==='250'&&inY(i,1540,1793)&&String(i.mint||'').trim().toUpperCase()===l])});
