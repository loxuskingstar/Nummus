'use strict';
/* =====================================================================
   GÉNÉALOGIES DES DYNASTIES (vue « Arbre » de l'onglet Dynasties)
   Une ligne par lien : enfant|parent|type
     f : filiation (lien principal de l'arbre)       a : adoption (lien principal, en tirets)
     p : second parent (lien secondaire, en pointillés)   s : conjoint (la 1re personne est l'époux ou l'épouse de la 2e)
   « Nom~1661/1711 » donne les dates d'une personne absente du répertoire des souverains (H_RULERS) ; les noms
   présents dans H_RULERS reprennent leurs dates de règne. Seules les filiations établies sont retenues : un arbre
   simplifié, qui suit la ligne de succession et omet la plupart des frères, sœurs et alliances.
   ===================================================================== */
const H_KIN=`Alexandre le Grand|Philippe II de Macédoine|f
Ptolémée II|Ptolémée Ier|f
Cléopâtre VII|Ptolémée XII Aulète~-117/-51|f
Césarion~-47/-30|Cléopâtre VII|f
Césarion|Jules César|p
Julie l’Aînée~-39/14|Auguste|f
Livie|Auguste|s
Tibère|Livie|f
Tibère|Auguste|a
Drusus l’Ancien~-38/-9|Livie|f
Antonia la Jeune|Drusus l’Ancien|s
Germanicus~-15/19|Drusus l’Ancien|f
Germanicus|Tibère|p
Claude|Drusus l’Ancien|f
Agrippine l’Aînée|Julie l’Aînée|f
Agrippine l’Aînée|Germanicus|s
Caligula|Germanicus|f
Caligula|Agrippine l’Aînée|p
Agrippine la Jeune|Germanicus|f
Agrippine la Jeune|Claude|s
Néron|Agrippine la Jeune|f
Néron|Claude|p
Titus|Vespasien|f
Domitien|Vespasien|f
Trajan|Nerva|a
Plotine|Trajan|s
Hadrien|Trajan|a
Sabine|Hadrien|s
Antonin le Pieux|Hadrien|a
Faustine l’Ancienne|Antonin le Pieux|s
Marc Aurèle|Antonin le Pieux|a
Lucius Verus|Antonin le Pieux|a
Faustine la Jeune|Antonin le Pieux|f
Faustine la Jeune|Marc Aurèle|s
Commode|Marc Aurèle|f
Commode|Faustine la Jeune|p
Lucilla|Marc Aurèle|f
Lucilla|Lucius Verus|s
Crispine|Commode|s
Julia Domna|Julius Bassianus~?/217|f
Julia Maesa|Julius Bassianus|f
Septime Sévère|Julia Domna|s
Caracalla|Septime Sévère|f
Caracalla|Julia Domna|p
Geta|Septime Sévère|f
Geta|Julia Domna|p
Plautilla|Caracalla|s
Julia Soaemias|Julia Maesa|f
Julia Mamaea|Julia Maesa|f
Élagabal|Julia Soaemias|f
Sévère Alexandre|Julia Mamaea|f
Constantin Ier|Constance Chlore|f
Constantin Ier|Hélène (mère de Constantin)|p
Fausta|Constantin Ier|s
Crispus|Constantin Ier|f
Constantin II|Constantin Ier|f
Constance II|Constantin Ier|f
Constant Ier|Constantin Ier|f
Jules Constance~?/337|Constance Chlore|f
Julien|Jules Constance|f
Flavius Dalmatius~?/337|Constance Chlore|f
Delmace|Flavius Dalmatius|f
Valentinien Ier|Gratien l’Ancien~?/?|f
Valens|Gratien l’Ancien|f
Gratien|Valentinien Ier|f
Valentinien II|Valentinien Ier|f
Galla~?/394|Valentinien Ier|f
Galla Placidia|Théodose Ier|f
Galla Placidia|Galla|p
Arcadius|Théodose Ier|f
Honorius|Théodose Ier|f
Théodose II|Arcadius|f
Pulchérie~399/453|Arcadius|f
Marcien|Pulchérie|s
Valentinien III|Galla Placidia|f
Thierry Ier~485/534|Clovis Ier|f
Théodebert Ier|Thierry Ier|f
Clotaire Ier~498/561|Clovis Ier|f
Chilpéric Ier~539/584|Clotaire Ier|f
Clotaire II|Chilpéric Ier|f
Dagobert Ier|Clotaire II|f
Pépin le Bref|Charles Martel~688/741|f
Charlemagne|Pépin le Bref|f
Carloman Ier|Pépin le Bref|f
Louis Ier le Pieux|Charlemagne|f
Lothaire Ier~795/855|Louis Ier le Pieux|f
Louis le Germanique~806/876|Louis Ier le Pieux|f
Charles II le Chauve|Louis Ier le Pieux|f
Charles le Gros|Louis le Germanique|f
Louis II le Bègue|Charles II le Chauve|f
Charles III le Simple|Louis II le Bègue|f
Louis IV d’Outremer|Charles III le Simple|f
Lothaire|Louis IV d’Outremer|f
Louis V~967/987|Lothaire|f
Eudes|Robert le Fort~?/866|f
Robert Ier~866/923|Robert le Fort|f
Hugues le Grand~898/956|Robert Ier|f
Hugues Capet|Hugues le Grand|f
Robert II le Pieux|Hugues Capet|f
Henri Ier|Robert II le Pieux|f
Philippe Ier|Henri Ier|f
Louis VI le Gros|Philippe Ier|f
Louis VII|Louis VI le Gros|f
Philippe II Auguste|Louis VII|f
Louis VIII|Philippe II Auguste|f
Louis IX (Saint Louis)|Louis VIII|f
Philippe III|Louis IX (Saint Louis)|f
Robert de Clermont~1256/1317|Louis IX (Saint Louis)|f
Philippe IV le Bel|Philippe III|f
Charles de Valois~1270/1325|Philippe III|f
Louis X|Philippe IV le Bel|f
Philippe V|Philippe IV le Bel|f
Charles IV|Philippe IV le Bel|f
Philippe VI|Charles de Valois|f
Jean II le Bon|Philippe VI|f
Charles V|Jean II le Bon|f
Charles VI|Charles V|f
Louis Ier d’Orléans~1372/1407|Charles V|f
Charles VII|Charles VI|f
Louis XI|Charles VII|f
Charles VIII|Louis XI|f
Charles d’Orléans~1394/1465|Louis Ier d’Orléans|f
Louis XII|Charles d’Orléans|f
Jean d’Angoulême~1399/1467|Louis Ier d’Orléans|f
Charles d’Angoulême~1459/1496|Jean d’Angoulême|f
François Ier|Charles d’Angoulême|f
Henri II|François Ier|f
François II~1544/1560|Henri II|f
Charles IX|Henri II|f
Henri III|Henri II|f
Louis Ier de Bourbon~1279/1342|Robert de Clermont|f
Jacques Ier de La Marche~1319/1362|Louis Ier de Bourbon|f
Jean Ier de La Marche~1344/1393|Jacques Ier de La Marche|f
Louis de Vendôme~1376/1446|Jean Ier de La Marche|f
Jean VIII de Vendôme~1428/1477|Louis de Vendôme|f
François de Vendôme~1470/1495|Jean VIII de Vendôme|f
Charles de Bourbon-Vendôme~1489/1537|François de Vendôme|f
Antoine de Bourbon~1518/1562|Charles de Bourbon-Vendôme|f
Henri IV|Antoine de Bourbon|f
Louis XIII|Henri IV|f
Louis XIV|Louis XIII|f
Philippe d’Orléans (Monsieur)~1640/1701|Louis XIII|f
Louis, le Grand Dauphin~1661/1711|Louis XIV|f
Louis, duc de Bourgogne~1682/1712|Louis, le Grand Dauphin|f
Philippe V d’Espagne|Louis, le Grand Dauphin|f
Louis XV|Louis, duc de Bourgogne|f
Louis, dauphin de France~1729/1765|Louis XV|f
Louis XVI|Louis, dauphin de France|f
Louis XVIII|Louis, dauphin de France|f
Charles X|Louis, dauphin de France|f
Louis XVII~1785/1795|Louis XVI|f
Marie-Antoinette~1755/1793|Louis XVI|s
Philippe d’Orléans, le Régent~1674/1723|Philippe d’Orléans (Monsieur)|f
Louis d’Orléans~1703/1752|Philippe d’Orléans, le Régent|f
Louis-Philippe d’Orléans~1725/1785|Louis d’Orléans|f
Philippe Égalité~1747/1793|Louis-Philippe d’Orléans|f
Louis-Philippe Ier|Philippe Égalité|f
Ferdinand VI~1713/1759|Philippe V d’Espagne|f
Charles III d’Espagne|Philippe V d’Espagne|f
Charles IV d’Espagne|Charles III d’Espagne|f
Ferdinand VII|Charles IV d’Espagne|f
Isabelle II|Ferdinand VII|f
Alphonse XII|Isabelle II|f
Alphonse XIII|Alphonse XII|f
Juan de Bourbon~1913/1993|Alphonse XIII|f
Juan Carlos Ier|Juan de Bourbon|f
Felipe VI|Juan Carlos Ier|f
Napoléon Ier|Charles Bonaparte~1746/1785|f
Louis Bonaparte~1778/1846|Charles Bonaparte|f
Napoléon II~1811/1832|Napoléon Ier|f
Napoléon III|Louis Bonaparte|f
Henri VIII~1491/1547|Henri VII~1457/1509|f
Marguerite Tudor~1489/1541|Henri VII|f
Élisabeth Ire|Henri VIII|f
Jacques V d’Écosse~1512/1542|Marguerite Tudor|f
Marie Stuart~1542/1587|Jacques V d’Écosse|f
Jacques Ier|Marie Stuart|f
Charles Ier d’Angleterre|Jacques Ier|f
Élisabeth Stuart~1596/1662|Jacques Ier|f
Charles II d’Angleterre|Charles Ier d’Angleterre|f
Jacques II d’Angleterre~1633/1701|Charles Ier d’Angleterre|f
Sophie de Hanovre~1630/1714|Élisabeth Stuart|f
George Ier|Sophie de Hanovre|f
George II|George Ier|f
Frédéric, prince de Galles~1707/1751|George II|f
George III|Frédéric, prince de Galles|f
George IV|George III|f
Guillaume IV|George III|f
Édouard, duc de Kent~1767/1820|George III|f
Victoria|Édouard, duc de Kent|f
Albert de Saxe-Cobourg~1819/1861|Victoria|s
Édouard VII|Victoria|f
Victoria, princesse royale~1840/1901|Victoria|f
George V|Édouard VII|f
Édouard VIII~1894/1972|George V|f
George VI|George V|f
Élisabeth II|George VI|f
Charles III (Royaume-Uni)|Élisabeth II|f
Léopold II (Belgique)|Léopold Ier (Belgique)|f
Philippe, comte de Flandre~1837/1905|Léopold Ier (Belgique)|f
Albert Ier (Belgique)|Philippe, comte de Flandre|f
Léopold III (Belgique)|Albert Ier (Belgique)|f
Baudouin|Léopold III (Belgique)|f
Albert II de Belgique~1934/|Léopold III (Belgique)|f
Charles Quint|Philippe le Beau~1478/1506|f
Ferdinand Ier (empereur)~1503/1564|Philippe le Beau|f
Philippe II d’Espagne|Charles Quint|f
Philippe III d’Espagne~1578/1621|Philippe II d’Espagne|f
Philippe IV d’Espagne|Philippe III d’Espagne|f
Charles II d’Espagne~1661/1700|Philippe IV d’Espagne|f
Charles II de Styrie~1540/1590|Ferdinand Ier (empereur)|f
Ferdinand II (empereur)~1578/1637|Charles II de Styrie|f
Ferdinand III (empereur)~1608/1657|Ferdinand II (empereur)|f
Léopold Ier (empereur)~1640/1705|Ferdinand III (empereur)|f
Charles VI (empereur)~1685/1740|Léopold Ier (empereur)|f
Marie-Thérèse d’Autriche|Charles VI (empereur)|f
Joseph II~1741/1790|Marie-Thérèse d’Autriche|f
Léopold II (empereur)~1747/1792|Marie-Thérèse d’Autriche|f
Marie-Antoinette|Marie-Thérèse d’Autriche|f
François Ier d’Autriche~1768/1835|Léopold II (empereur)|f
François-Charles d’Autriche~1802/1878|François Ier d’Autriche|f
François-Joseph Ier|François-Charles d’Autriche|f
Frédéric II de Prusse|Frédéric-Guillaume Ier~1688/1740|f
Auguste-Guillaume de Prusse~1722/1758|Frédéric-Guillaume Ier|f
Frédéric-Guillaume II~1744/1797|Auguste-Guillaume de Prusse|f
Frédéric-Guillaume III~1770/1840|Frédéric-Guillaume II|f
Guillaume Ier (Allemagne)|Frédéric-Guillaume III|f
Frédéric III (Allemagne)~1831/1888|Guillaume Ier (Allemagne)|f
Victoria, princesse royale|Frédéric III (Allemagne)|s
Guillaume II (Allemagne)|Frédéric III (Allemagne)|f
Guillaume II (Allemagne)|Victoria, princesse royale|p
Anna Petrovna~1708/1728|Pierre Ier le Grand|f
Pierre III~1728/1762|Anna Petrovna|f
Paul Ier~1754/1801|Pierre III|f
Paul Ier|Catherine II|p
Catherine II|Pierre III|s
Alexandre Ier (Russie)|Paul Ier|f
Nicolas Ier (Russie)|Paul Ier|f
Alexandre II (Russie)|Nicolas Ier (Russie)|f
Alexandre III (Russie)|Alexandre II (Russie)|f
Nicolas II|Alexandre III (Russie)|f
Umberto Ier|Victor-Emmanuel II|f
Victor-Emmanuel III|Umberto Ier|f
Wilhelmine (Pays-Bas)|Guillaume III des Pays-Bas~1817/1890|f
Juliana (Pays-Bas)|Wilhelmine (Pays-Bas)|f
Beatrix (Pays-Bas)|Juliana (Pays-Bas)|f
Willem-Alexander~1967/|Beatrix (Pays-Bas)|f
Taishō|Meiji|f
Hirohito (Shōwa)|Taishō|f
Akihito|Hirohito (Shōwa)|f
Naruhito|Akihito|f
Yongle|Hongwu|f
Hongxi~1378/1425|Yongle|f
Xuande|Hongxi|f
Zhengtong~1427/1464|Xuande|f
Chenghua~1447/1487|Zhengtong|f
Hongzhi|Chenghua|f
Zhengde~1491/1521|Hongzhi|f
Zhu Youyuan~1476/1519|Chenghua|f
Jiajing|Zhu Youyuan|f
Longqing|Jiajing|f
Wanli|Longqing|f
Taichang~1582/1620|Wanli|f
Tianqi|Taichang|f
Chongzhen|Taichang|f
Kangxi|Shunzhi|f
Yongzheng|Kangxi|f
Qianlong|Yongzheng|f
Jiaqing|Qianlong|f
Daoguang|Jiaqing|f
Xianfeng|Daoguang|f
Tongzhi|Xianfeng|f
Yixuan, prince Chun~1840/1891|Daoguang|f
Guangxu|Yixuan, prince Chun|f
Zaifeng, prince Chun~1883/1951|Yixuan, prince Chun|f
Puyi|Zaifeng, prince Chun|f
Bayezid II~1447/1512|Mehmed II|f
Selim Ier~1470/1520|Bayezid II|f
Soliman le Magnifique|Selim Ier|f
Mustafa III~1717/1774|Ahmed III~1673/1736|f
Abdülhamid Ier~1725/1789|Ahmed III|f
Selim III|Mustafa III|f
Mahmoud II|Abdülhamid Ier|f
Abdülmecid Ier|Mahmoud II|f
Abdülaziz|Mahmoud II|f
Abdülhamid II|Abdülmecid Ier|f
Mehmed V|Abdülmecid Ier|f
Mehmed VI|Abdülmecid Ier|f`.split('\n').map(l=>{const[c,p,t]=l.split('|');return{c,p,t:t||'f'}});
