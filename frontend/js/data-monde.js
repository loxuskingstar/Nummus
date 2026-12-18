'use strict';
/* =====================================================================
   REPÈRES DU MONDE (complète data-histoire.js ; chargé avant feat-histoire.js, après feat-mints.js)
   Chine, Japon et Corée (sapèques et ères), monde de l'islam (califes, sultans, empereurs moghols, calendrier de l'Hégire),
   Amériques espagnoles (réaux de huit, ateliers et leurs marques).
   Sources générales : articles Wikipédia cités (vérifiés par tools/check-histoire.js) ; liste des inscriptions de sapèques
   d'après « List of Chinese cash coins by inscription » (Wikipédia en anglais). Les dates d'ères sont celles des règnes ;
   une sapèque à un nom d'ère a souvent été coulée pendant toute l'ère, parfois au-delà.
   ===================================================================== */

/* souverains : nom | début | fin | dynastie | pays (ISO) | mots-clés (minuscules, sans accents ; caractères chinois acceptés) */
H_RULERS.push(...`Qin Shi Huang|-221|-210|Qin|156|qin shi huang;shi huangdi
Han Wudi|-141|-87|Han|156|han wudi;wudi
Wang Mang|9|23|Xin|156|wang mang
Tang Gaozu|618|626|Tang|156|tang gaozu;gaozu
Tang Xuanzong|712|756|Tang|156|tang xuanzong;xuanzong
Song Taizu|960|976|Song du Nord|156|song taizu;taizu
Song Shenzong|1067|1085|Song du Nord|156|shenzong;xining;yuanfeng
Song Huizong|1100|1126|Song du Nord|156|huizong;chongning;daguan;zhenghe;xuanhe
Kubilai Khan|1260|1294|Yuan|156,496|kubilai;khubilai;qubilai
Hongwu|1368|1398|Ming|156|hongwu;洪武
Yongle|1402|1424|Ming|156|yongle;yung lo;永樂;永乐
Xuande|1425|1435|Ming|156|xuande;宣德
Hongzhi|1487|1505|Ming|156|hongzhi;弘治
Jiajing|1521|1567|Ming|156|jiajing;嘉靖
Longqing|1567|1572|Ming|156|longqing;隆慶;隆庆
Wanli|1572|1620|Ming|156|wanli;萬曆;万历
Tianqi|1620|1627|Ming|156|tianqi;天啟;天启
Chongzhen|1627|1644|Ming|156|chongzhen;崇禎;崇祯
Shunzhi|1643|1661|Qing|156|shunzhi;順治;顺治
Kangxi|1661|1722|Qing|156|kangxi;k'ang-hsi;康熙
Yongzheng|1722|1735|Qing|156|yongzheng;雍正
Jiaqing|1796|1820|Qing|156|jiaqing;嘉慶;嘉庆
Daoguang|1820|1850|Qing|156|daoguang;道光
Xianfeng|1850|1861|Qing|156|xianfeng;咸豐;咸丰
Tongzhi|1861|1875|Qing|156|tongzhi;同治
Guangxu|1875|1908|Qing|156|guangxu;光緒;光绪
Puyi|1908|1912|Qing|156|puyi;xuantong;宣統;宣统
Taishō|1912|1926|Maison impériale du Japon|392|taisho;yoshihito;大正
Akihito|1989|2019|Maison impériale du Japon|392|heisei;akihito;平成
Naruhito|2019||Maison impériale du Japon|392|reiwa;naruhito;令和
Abd al-Malik|685|705|Omeyyades|760,682,818,368,364|abd al-malik;abd el-malik
Hicham|724|743|Omeyyades|760,682,818,368,724|hisham;hicham
Haroun al-Rachid|786|809|Abbassides|368,760,682,818,364|harun al-rashid;haroun al-rachid;harun
Al-Mamoun|813|833|Abbassides|368,760,682,818,364|al-ma'mun;al-mamun;mamoun
Saladin|1174|1193|Ayyoubides|818,760|saladin;salah ad-din;yusuf ibn ayyub
Mehmed II|1451|1481|Ottomans|792|mehmed ii;mehmet ii;mahomet ii
Soliman le Magnifique|1520|1566|Ottomans|792,818,760,368,348|soliman;suleiman;suleyman
Selim III|1789|1807|Ottomans|792,818|selim iii
Mahmoud II|1808|1839|Ottomans|792,818|mahmud ii;mahmoud ii
Abdülmecid Ier|1839|1861|Ottomans|792,818|abdulmecid;abdul mejid;abdulmejid
Abdülaziz|1861|1876|Ottomans|792,818|abdulaziz;abdul aziz
Abdülhamid II|1876|1909|Ottomans|792|abdulhamid;abdul hamid
Mehmed V|1909|1918|Ottomans|792|mehmed v;mehmed resad;mehmet v
Mehmed VI|1918|1922|Ottomans|792|mehmed vi;vahdettin
Abbas Ier le Grand|1588|1629|Safavides|364|abbas ier;abbas i;shah abbas
Nasseredin Shah|1848|1896|Qadjars|364|naser al-din;nasir al-din;nasseredin
Babur|1526|1530|Moghols|356|babur;babar
Akbar|1556|1605|Moghols|356,586|akbar
Jahângîr|1605|1627|Moghols|356,586|jahangir
Shâh Jahân|1628|1658|Moghols|356,586|shah jahan;shahjahan
Aurangzeb|1658|1707|Moghols|356,586|aurangzeb;alamgir
Shah Alam II|1759|1806|Moghols|356|shah alam ii;shah alam
Sher Shah Suri|1540|1545|Suri|356|sher shah`.split('\n').map(l=>{const[n,a,b,d,z,k]=l.split('|');return{n,a:+a,b:b?+b:9999,d,z:z.split(','),k:k.split(';')}}));
Object.assign(H_PAGE,{'Tang Gaozu':'Tang Gaozu','Kubilai Khan':'Kubilai Khan','Puyi':'Puyi','Taishō':'Taishō (empereur)','Abd al-Malik':'Abd Al-Malik (calife omeyyade)','Hicham':'Hicham (calife omeyyade)','Wanli':'Wanli (empereur)','Tianqi':'Ming Xizong','Nasseredin Shah':'Nassereddine Shah','Shah Alam II':'Alam II','Haroun al-Rachid':'Haroun ar-Rachid','Al-Mamoun':'Al-Mamoun','Abdülmecid Ier':'Abdülmecid Ier','Abbas Ier le Grand':'Abbas Ier le Grand'});
/* caractères des ères sur les souverains déjà connus */
[['Meiji','明治'],['Hirohito (Shōwa)','昭和'],['Qianlong','乾隆'],['Qianlong','ch\'ien-lung']].forEach(([n,k])=>{const r=H_RULERS.find(x=>x.n===n);if(r)r.k.push(k)});

H_EVENTS.push(...`-221||156|m|Qin Shi Huang unifie la Chine et impose une seule monnaie, ronde et percée d’un trou carré|Qin Shi Huang
-118||156|m|Han Wudi crée la sapèque wu zhu (« cinq zhu »), coulée pendant sept siècles|Han Wudi
9|23|156|m|Wang Mang multiplie les monnaies nouvelles, dont des monnaies en forme de couteau|Wang Mang
621||156|m|Kaiyuan tongbao : la sapèque ne porte plus son poids mais la formule tongbao|Dynastie Tang
750||368,760,682,818|p|Les Abbassides remplacent les Omeyyades et fondent Bagdad|Abbassides
1024||156|m|Premiers billets émis par l’État chinois, au Sichuan (jiaozi)|Papier-monnaie
1260|1294|156,496|m|Sous Kubilai Khan, le billet devient la monnaie de tout l’empire Yuan|Kubilai Khan
1368||156|p|Fondation de la dynastie Ming|Dynastie Ming
1526||356,586|p|Babur fonde l’Empire moghol|Empire moghol
1540|1545|356|m|Sher Shah Suri crée la roupie d’argent|Sher Shah Suri
1535||484|m|Ouverture de l’atelier de Mexico, le premier des Amériques|Real de a ocho
1603||392|p|Tokugawa Ieyasu devient shogun : début de l’époque d’Edo|Époque d'Edo
1644||156|p|Les Mandchous fondent la dynastie Qing à Pékin|Dynastie Qing
1732||484,724,604,068,170,152,320|m|Réaux de huit « à colonnes » frappés au balancier à Mexico, monnaie d’échange mondiale|Real de a ocho
1810|1821|484|g|Guerre d’indépendance du Mexique|Guerre d'indépendance du Mexique
1839||792|p|Tanzimat : les réformes ottomanes, et une nouvelle monnaie d’argent, le mecidiye|Tanzimat
1868||392|p|Restauration de Meiji|Restauration de Meiji`.split('\n').map(l=>{const[a,b,z,t,n,w]=l.split('|');return{a:+a,b:b?+b:+a,z:z.split(','),t,n,w}}));

/* légendes : graphie arabe ou translittérée (U s'écrit V après normalisation), réaux espagnols et républiques d'Amérique */
H_LEGENDS.push(
 ['لا اله الا الله( وحده لا شريك له)?|LA ILAHA ILLA ?ALLAH','Lā ilāha illā Allāh','« il n’y a de dieu que Dieu » : début de la profession de foi, au centre des dinars et dirhams depuis la réforme d’Abd al-Malik','I'],
 ['محمد رسول الله|MVHAMMAD RASVL ALLAH','Muḥammad rasūl Allāh','« Mahomet est l’envoyé de Dieu »','I'],['بسم الله|BISMILLAH','Bismillāh','« au nom de Dieu » : ouvre souvent la légende circulaire, avant l’atelier et la date','I'],
 ['ضرب|DVRIBA|ZARB|DARB','Ḍuriba (arabe), zarb (persan, turc)','« a été frappé », suivi du nom de l’atelier','I'],['سنه|سنة|SANAT|SANAH|SANA','Sanat','« en l’an », suivi de l’année de l’Hégire','I'],
 ['جلوس|JVLVS','Julūs','« avènement » : l’année de règne qui suit compte depuis l’accession du souverain (monnaies mogholes)','I'],
 ['عز نصره|AZZA NASRVHV','ʿAzza naṣruhu','« que sa victoire soit glorieuse » : formule des monnaies ottomanes','I'],['خلد الله ملكه|KHALLADA ALLAH MVLKAHV','Khallada Allāh mulkahu','« que Dieu perpétue son règne »','I'],
 ['السلطان|سلطان|SVLTAN','al-Sulṭān','le sultan','I'],['ابن السلطان|IBN AL SVLTAN','Ibn al-Sulṭān','fils du sultan : sur les monnaies ottomanes, le père du souverain est nommé','I'],
 ['قسطنطينيه|قسطنطينية|KOSTANTINIYE|QVSTANTINIYA','Qusṭanṭīniyya','Constantinople, atelier des monnaies ottomanes','I'],['اسلامبول|ISLAMBOL','Islāmbol','« pleine d’islam » : nom donné à Istanbul sur certaines monnaies ottomanes','I'],
 ['في','Fī','« à », « en » : précède le nom de l’atelier','I'],['خان|KHAN','Khān','titre de souverain, d’origine turco-mongole','I'],
 ['مصر|MISR','Miṣr','l’Égypte, et l’atelier du Caire','I'],['دينار|DINAR','Dīnār','pièce d’or, du latin denarius','I'],['درهم|DIRHAM','Dirham','pièce d’argent, du grec drachmè','I'],['فلس|FALS|FVLVS','Fals','petite pièce de cuivre, du latin follis','I'],
 ['PLVS VLTRA|PLV VLTR','Plus ultra','« plus loin » : devise de Charles Quint, sur les colonnes d’Hercule','F'],['VTRA ?QVE VNVM','Utraque unum','« l’un et l’autre ne font qu’un » : les deux mondes sous une même couronne, sur les réaux à colonnes','F'],
 ['HISPAN(IARVM)? ET IND(IARVM)?( REX| R)?','Hispaniarum et Indiarum rex','roi des Espagnes et des Indes','F'],['REPVBLICA MEXICANA','','République mexicaine','F'],['ESTADOS VNIDOS MEXICANOS','','États-Unis mexicains, nom officiel du Mexique','F'],
 ['FIRME Y FELIZ POR LA VNION','','« ferme et heureuse par l’union » : devise du Pérou républicain','F'],['REPVBLICA BOLIVIANA','','République bolivienne','F'],['LIBERTAD','','la liberté, souvent sur un bonnet phrygien (Mexique, Pérou, Argentine…)','F']
);

/* sapèques : caractères (forme traditionnelle) | lecture | dynastie | de | à | ce que dit l'inscription */
const H_CASH=`半兩|ban liang|Qin, puis Han|-221|-118|« demi-once » : le poids, et non un règne
五銖|wu zhu|Han, puis jusqu’aux Sui|-118|621|« cinq zhu » : le poids, environ 3 à 4 grammes
貨泉|huo quan|Xin (Wang Mang)|14|40|« monnaie-source »
大泉五十|da quan wu shi|Xin (Wang Mang)|7|14|« grande monnaie valant cinquante »
開元|kai yuan|Tang|621|907|« ouvrir une ère nouvelle » : ce n’est pas un nom d’ère de règne
乾元|qian yuan|Tang (Suzong)|758|760|ère Qianyuan
宋元|song yuan|Song du Nord (Taizu)|960|976|« origine des Song »
太平|tai ping|Song du Nord (Taizong)|976|984|ère Taiping xingguo
淳化|chun hua|Song du Nord (Taizong)|990|994|ère Chunhua
至道|zhi dao|Song du Nord (Taizong)|995|997|ère Zhidao
咸平|xian ping|Song du Nord (Zhenzong)|998|1003|ère Xianping
景德|jing de|Song du Nord (Zhenzong)|1004|1007|ère Jingde
祥符|xiang fu|Song du Nord (Zhenzong)|1008|1016|ère Dazhong xiangfu
天禧|tian xi|Song du Nord (Zhenzong)|1017|1021|ère Tianxi
天聖|tian sheng|Song du Nord (Renzong)|1023|1032|ère Tiansheng
明道|ming dao|Song du Nord (Renzong)|1032|1033|ère Mingdao
景祐|jing you|Song du Nord (Renzong)|1034|1038|ère Jingyou
皇宋|huang song|Song du Nord (Renzong)|1039|1054|« les augustes Song »
至和|zhi he|Song du Nord (Renzong)|1054|1056|ère Zhihe
嘉祐|jia you|Song du Nord (Renzong)|1056|1063|ère Jiayou
治平|zhi ping|Song du Nord (Yingzong)|1064|1067|ère Zhiping
熙寧|xi ning|Song du Nord (Shenzong)|1068|1077|ère Xining
元豐|yuan feng|Song du Nord (Shenzong)|1078|1085|ère Yuanfeng
元祐|yuan you|Song du Nord (Zhezong)|1086|1094|ère Yuanyou
紹聖|shao sheng|Song du Nord (Zhezong)|1094|1098|ère Shaosheng
元符|yuan fu|Song du Nord (Zhezong)|1098|1100|ère Yuanfu
聖宋|sheng song|Song du Nord (Huizong)|1101|1101|« les saints Song »
崇寧|chong ning|Song du Nord (Huizong)|1102|1106|ère Chongning
大觀|da guan|Song du Nord (Huizong)|1107|1110|ère Daguan, calligraphiée par l’empereur Huizong
政和|zheng he|Song du Nord (Huizong)|1111|1118|ère Zhenghe
宣和|xuan he|Song du Nord (Huizong)|1119|1125|ère Xuanhe
洪武|hong wu|Ming|1368|1398|ère Hongwu
永樂|yong le|Ming|1403|1424|ère Yongle
宣德|xuan de|Ming|1426|1435|ère Xuande
弘治|hong zhi|Ming|1488|1505|ère Hongzhi
嘉靖|jia jing|Ming|1522|1566|ère Jiajing
隆慶|long qing|Ming|1567|1572|ère Longqing
萬曆|wan li|Ming|1573|1620|ère Wanli
泰昌|tai chang|Ming|1620|1620|ère Taichang
天啟|tian qi|Ming|1621|1627|ère Tianqi
崇禎|chong zhen|Ming|1628|1644|ère Chongzhen
順治|shun zhi|Qing|1644|1661|ère Shunzhi
康熙|kang xi|Qing|1662|1722|ère Kangxi
雍正|yong zheng|Qing|1723|1735|ère Yongzheng
乾隆|qian long|Qing|1736|1795|ère Qianlong
嘉慶|jia qing|Qing|1796|1820|ère Jiaqing
道光|dao guang|Qing|1821|1850|ère Daoguang
咸豐|xian feng|Qing|1851|1861|ère Xianfeng
同治|tong zhi|Qing|1862|1874|ère Tongzhi
光緒|guang xu|Qing|1875|1908|ère Guangxu
宣統|xuan tong|Qing|1909|1911|ère Xuantong
寛永|kan’ei|Japon, époque d’Edo|1636|1868|ère Kan’ei : la sapèque officielle du shogunat, coulée bien après la fin de l’ère
天保|tenpō|Japon, époque d’Edo|1835|1870|ère Tenpō : pièce ovale valant cent mon
文久|bunkyū|Japon, époque d’Edo|1863|1867|ère Bunkyū
常平|sangpyeong|Corée, Joseon|1633|1895|« toujours égal » : la sapèque coréenne`.split('\n').map(l=>{const[c,p,d,a,b,t]=l.split('|');return{c,p,d,a:+a,b:+b,t}});
/* deux derniers caractères des sapèques à quatre caractères */
const H_CASH_END={'通寶':['tongbao','« monnaie courante »'],'元寶':['yuanbao','« monnaie originelle »'],'重寶':['zhongbao','« monnaie lourde » : valeur multiple d’une sapèque'],'永寶':['eihō','« trésor éternel » (Japon)'],'通宝':['tongbao','« monnaie courante »']};
/* revers des sapèques Qing : bureaux de Pékin, en mandchou */
const H_CASH_REV=[['boo ciowan|寶泉','Bureau du ministère des Revenus, à Pékin'],['boo yuwan|寶源','Bureau du ministère des Travaux, à Pékin']];
/* caractères simplifiés -> traditionnels, pour lire les saisies faites avec un clavier chinois moderne */
const H_CASH_TRAD={宝:'寶',开:'開',庆:'慶',丰:'豐',绪:'緒',统:'統',乐:'樂',历:'曆',启:'啟',祯:'禎',圣:'聖',观:'觀',宁:'寧',铢:'銖',两:'兩',万:'萬',顺:'順',绍:'紹',货:'貨',宽:'寛'};

/* ères japonaises et calendrier de la république de Chine (Taïwan) : an 1 = année de départ */
const H_ERAS=[['meiji|明治',1868,'Meiji'],['taisho|大正',1912,'Taishō'],['showa|昭和',1926,'Shōwa'],['heisei|平成',1989,'Heisei'],['reiwa|令和',2019,'Reiwa'],['minguo|min kuo|民國|民国|中華民國',1912,'République de Chine (Minguo)']];
/* sultans ottomans : année d'avènement (Hégire) inscrite sous la tughra ; l'année de règne figure à part au revers */
const H_ACCESSION=[[1203,'Selim III'],[1222,'Mustafa IV'],[1223,'Mahmoud II'],[1255,'Abdülmecid Ier'],[1277,'Abdülaziz'],[1293,'Abdülhamid II (et Murad V, trois mois)'],[1327,'Mehmed V'],[1336,'Mehmed VI']];

/* ateliers des Amériques espagnoles et de leurs républiques */
H_MINTMARKS.push(
 {z:'484',a:1535,b:1821,l:{M:'Mexico',MO:'Mexico'}},
 {z:'484',a:1822,b:1905,l:{MO:'Mexico',GO:'Guanajuato',ZS:'Zacatecas',GA:'Guadalajara',PI:'San Luis Potosí',CN:'Culiacán',DO:'Durango',HO:'Hermosillo',CA:'Chihuahua',OA:'Oaxaca',AS:'Álamos'}},
 {z:'068',a:1574,b:1953,l:{P:'Potosí',PTS:'Potosí'}},{z:'604',a:1568,b:1900,l:{L:'Lima',LM:'Lima',LIMAE:'Lima'}},
 {z:'170',a:1620,b:1886,l:{NR:'Bogotá (Nuevo Reino de Granada)',P:'Popayán'}},{z:'152',a:1749,b:1900,l:{S:'Santiago du Chili',SO:'Santiago du Chili'}},{z:'320',a:1733,b:1900,l:{G:'Guatemala',NG:'Guatemala (Nueva Guatemala)'}},
 {z:'724',a:1535,b:1825,l:{MO:'Mexico',PTS:'Potosí',LIMAE:'Lima',NR:'Bogotá (Nuevo Reino de Granada)',NG:'Guatemala (Nueva Guatemala)',SO:'Santiago du Chili'}}
);
MINT_DB.push(...[
 ['Bogotá','santa fe de bogota|santafe|nuevo reino',4.711,-74.072],['Popayán','popayan',2.444,-76.614],['Santiago du Chili','santiago de chile',-33.449,-70.669],['Guatemala','nueva guatemala|antigua guatemala',14.634,-90.507],
 ['Guanajuato','',21.019,-101.258],['Zacatecas','',22.771,-102.583],['Guadalajara','',20.660,-103.350],['San Luis Potosí','san luis potosi',22.156,-100.986],['Culiacán','culiacan',24.809,-107.394],['Durango','',24.028,-104.653],['Hermosillo','',29.073,-110.956],['Chihuahua','',28.632,-106.069],['Oaxaca','',17.073,-96.726],['Álamos','alamos',27.025,-108.940],
 ['Delhi','dehli|shahjahanabad',28.656,77.241],['Agra','akbarabad',27.177,78.008],['Lahore','',31.549,74.343],['Surat','',21.170,72.831],
 ['Ispahan','isfahan|esfahan',32.652,51.676],['Téhéran','tehran',35.689,51.389],['Le Caire','cairo|misr|al qahira',30.044,31.236],['Damas','damascus|dimashq',33.513,36.292],['Bagdad','baghdad|madinat al salam',33.315,44.366],['Kairouan','qayrawan',35.678,10.096],['Fès','fes|fez',34.033,-5.000],['Tunis','',36.806,10.181],['Alger','algiers|jazair',36.754,3.059],
 ['Edo','yedo',35.689,139.692],['Nagasaki','',32.750,129.878],['Kyoto','',35.012,135.768],['Hangzhou','hangchow|lin an',30.274,120.155],['Kaifeng','bianjing',34.797,114.308],['Nankin','nanjing',32.060,118.797],['Xi’an','xian|chang an|changan',34.341,108.940],['Séoul','seoul|hanyang',37.566,126.978]
].map(([name,al,lat,lon])=>({name,aliases:[name,...String(al).split('|')].filter(Boolean).map(ovn),lat,lon,approx:true,builtin:true})));
(MINT_DB.find(m=>m.name==='Constantinople')||{aliases:[]}).aliases.push(...['kostantiniye','qustantiniya','islambol'].map(ovn));

/* familles et parcours */
H_FAMILIES.push({k:'sapeque',n:'La sapèque',root:'Ban liang des Qin, 221 av. J.-C.',w:'Sapèque',t:'Une pièce ronde percée d’un trou carré, coulée et non frappée, qu’on enfilait par ligatures. Le modèle chinois a été repris au Japon (mon), en Corée et au Viêt Nam.',m:[['Chine','sapeque|\\bcash\\b|tongbao|t ung pao|wu zhu|ban liang|zhongbao|yuanbao'],['Japon','\\bmon\\b|tsuho|eiho'],['Corée','sangpyeong|\\bmun\\b']]});
const islamOf=i=>/dinar|dirham|akce|kurus|piastre|\bpara\b|fals|fulus|rupee|roupie|mohur|toman|qiran|kran|ashrafi|altin|zolota|mecidiye|mahbub/.test(famText(i))||/[\u0600-\u06FF]/.test(i.legend||'');
H_TOURS.push(
 {k:'chine',n:'Deux mille ans de sapèques',t:'De l’unification des Qin à la fin de l’Empire, la même pièce ronde au trou carré.',s:[
  ['Ban liang','Qin Shi Huang impose la « demi-once » dans tout l’empire unifié.',i=>(cashOf(i)||{}).p==='ban liang'||(i.country==='156'&&inY(i,-221,-119))],
  ['Wu zhu','Sept siècles de « cinq zhu », des Han aux Sui.',i=>(cashOf(i)||{}).p==='wu zhu'||(i.country==='156'&&inY(i,-118,620))],
  ['Kaiyuan tongbao','Les Tang inventent la formule tongbao, « monnaie courante ».',i=>(cashOf(i)||{}).p==='kai yuan'||(i.country==='156'&&inY(i,621,906))],
  ['Les Song du Nord','Le grand siècle de la sapèque, en plusieurs écritures pour une même ère.',i=>i.country==='156'&&inY(i,960,1127)],
  ['Les Ming','Une sapèque par ère, et l’argent en lingots pour les grosses sommes.',i=>i.country==='156'&&inY(i,1368,1644)],
  ['Les Qing','Au revers, en mandchou, le nom du bureau de fonte.',i=>i.country==='156'&&inY(i,1644,1889)],
  ['La fin des sapèques','Pièces frappées à la machine, puis dollars et yuan de la République.',i=>i.country==='156'&&inY(i,1890,1935)]]},
 {k:'islam',n:'Le monde de l’islam en monnaies',t:'Des dinars sans images d’Abd al-Malik aux roupies mogholes : l’écriture tient lieu de portrait.',s:[
  ['Les Omeyyades','Dinars et dirhams couverts d’écriture, depuis 696.',i=>islamOf(i)&&inY(i,661,750)],
  ['Les Abbassides','Bagdad, capitale d’un monde où circulent les dirhams d’argent.',i=>islamOf(i)&&inY(i,750,1258)],
  ['L’Égypte des Fatimides et des Mamelouks','Dinars d’or du Caire, renommés jusqu’en Europe.',i=>i.country==='818'&&inY(i,909,1517)],
  ['Les Ottomans','La tughra, monogramme calligraphié du sultan, remplace le portrait.',i=>(i.country==='792'&&inY(i,1299,1923))||/sultan|ottoman/.test(norm(`${i.issuer||''} ${i.dynasty||''}`))],
  ['Les Moghols','Roupies et mohurs datés de l’Hégire et de l’année du règne.',i=>['356','586','050'].includes(i.country)&&inY(i,1526,1857)],
  ['La Perse','Des Safavides aux Qadjars : poèmes et formules chiites sur les pièces.',i=>i.country==='364'&&inY(i,1501,1925)]]},
 {k:'real',n:'Le real de huit, première monnaie mondiale',t:'L’argent de Potosí et de Mexico a circulé de Séville à Canton.',s:[
  ['Les macuquinas','Pièces taillées au ciseau et frappées au marteau, à Potosí, Lima et Mexico.',i=>['068','604','484','724'].includes(i.country)&&inY(i,1535,1772)&&/real|reale/.test(famText(i))&&!inY(i,1732,1771)],
  ['Les « columnarios »','Deux mondes entre les colonnes d’Hercule, frappés au balancier (1732-1772).',i=>/real|reale|columnario|pillar/.test(famText(i))&&inY(i,1732,1772)],
  ['Les réaux au buste','Le portrait du roi d’Espagne, de Charles III à Ferdinand VII (1772-1825).',i=>/real|reale/.test(famText(i))&&inY(i,1772,1825)&&['484','604','068','170','152','320','724','032'].includes(i.country)],
  ['Les pesos des indépendances','Bonnet de la liberté et aigle mexicain.',i=>['484','604','068','170','152','320','032'].includes(i.country)&&inY(i,1821,1910)],
  ['Les héritiers','Dollar, yuan, yen : tous mesurés sur le real de huit.',i=>(/dollar|yuan|\byen\b/.test(famText(i)))&&inY(i,1792,1935)]]}
);

/* prix de l'édit du Maximum (301), complétés : article « Edict on Maximum Prices » de Wikipédia */
Object.assign(H_PRICES.find(p=>p.a===284)||{},{n:'L’édit du Maximum de 301 fixait des prix plafonds : 25 deniers la journée d’un ouvrier agricole nourri, 100 deniers le boisseau militaire de blé, 12 deniers la livre de porc. Ce denier n’était plus qu’une unité de compte, et les prix réels dépassaient souvent ces plafonds.',s:'Édit de Dioclétien, 301 (Wikipédia, « Edict on Maximum Prices »)',u:'https://en.wikipedia.org/wiki/Edict_on_Maximum_Prices'});
