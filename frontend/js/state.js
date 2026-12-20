'use strict';
/* ---------- préférences & état ---------- */
/* listes d'objets (à identifiant) stockées avec les préférences du profil, donc exportées et fusionnées avec elles */
const LIST_PREFS=['series','containers','expos','journal','mints','goals','rules','lots','hallmarks','people'];
function mergeById(cur,inc){['folders','catalogs',...LIST_PREFS].forEach(k=>(inc[k]||[]).forEach(x=>{if(!(cur[k]=cur[k]||[]).some(y=>y.id===x.id))cur[k].push(x)}))}
const DEFAULT_PREFS=()=>({
 fieldPrefs:{},customFields:[],folders:[],catalogs:[],
 ...Object.fromEntries(LIST_PREFS.map(k=>[k,[]])),views:{},dismissed:{},
 modules:{catalogs:true,wishlist:true,atlas:true,timeline:true,stats:true,doubles:true,storage:true,tools:true},
 settings:{theme:'dark',accent:'#2f8a78',currency:'€',currencyCode:'EUR',view:'grid',glass:true,ambient:true,blur:14,contrast:false,owner:'',
  wishBudget:'',siteUrl:'',dash:{order:[],hidden:[],shown:[]},badgeSeen:{},journalAcq:false,daily:{mode:'random'},anomaly:{weight:3,diameter:2},
  prices:{gold:'',silver:'',platinum:'',palladium:''},
  numista:{key:'',baseUrl:CONFIG.numista.baseUrl},
  backup:{intervalDays:CONFIG.backupIntervalDays,last:null,since:null,snoozeUntil:null},
  vitrine:{active:false,scope:'all',hideValues:false,pin:'',pinHash:'',pinSalt:''},webdav:{url:'',user:'',pass:'',last:null}}
});
function normalizePrefs(p){
 const d=DEFAULT_PREFS();p=p||{};const ps=p.settings||{};
 const s=Object.assign(d.settings,ps);
 ['prices','numista','backup','vitrine','webdav','daily','anomaly','dash'].forEach(k=>s[k]=Object.assign(DEFAULT_PREFS().settings[k],ps[k]||{}));
 return{fieldPrefs:p.fieldPrefs||{},customFields:p.customFields||[],folders:p.folders||[],catalogs:p.catalogs||[],
  ...Object.fromEntries(LIST_PREFS.map(k=>[k,Array.isArray(p[k])?p[k]:[]])),views:p.views||{},dismissed:p.dismissed||{},
  modules:Object.assign(d.modules,p.modules||{}),settings:s};
}
let state=null;
const session={users:[]};
/* copie des préférences sans secrets : le mot de passe WebDAV et la clé Numista ne sortent jamais du navigateur
   (exports, envoi au serveur) ; en mode serveur, ils sont gérés par l'environnement du conteneur */
function stripSecrets(p){const o=JSON.parse(JSON.stringify(p||{}));if(o.settings){if(o.settings.webdav)o.settings.webdav.pass='';if(o.settings.numista)o.settings.numista.key=''}return o}
const prefsOf=()=>({fieldPrefs:state.fieldPrefs,customFields:state.customFields,folders:state.folders,catalogs:state.catalogs,...Object.fromEntries(LIST_PREFS.map(k=>[k,state[k]])),views:state.views,dismissed:state.dismissed,modules:state.modules,settings:state.settings});
const FAIL_TXT={400:'données refusées par le serveur',403:'accès refusé',404:'introuvable sur le serveur',413:'fichier trop volumineux',415:'type de fichier non accepté'};
/* échec d'écriture : toujours signalé, avec sa cause. (Hors ligne ou session expirée : pas un échec, la file d'attente s'en charge.) */
function fail(e){
 console.error(e);const full=e&&e.name==='QuotaExceededError';
 if(Store&&Store.kind==='rest'){toast('Non enregistré : '+(FAIL_TXT[e&&e.status]||(full?'stockage du navigateur plein':e&&e.status?`erreur ${e.status} du serveur`:'écriture impossible')));return}
 toast(full?'Non enregistré : le stockage du navigateur est plein':'Sauvegarde impossible : les données ne seront pas conservées');
 if(!full&&persistent){persistent=false;const f=$('#pstate');if(f)f.textContent='Mode temporaire'}
}
let prefsDirty=false;
/* Préférences en mode serveur : seules les différences depuis la dernière version connue sont envoyées, pour que deux
   appareils ouverts en même temps ne s'effacent pas leurs séries, rangements ou réglages. Format : voir apply_patch (routes.py). */
let PREFS_BASE=null;
const PREF_DICTS=['fieldPrefs','views','dismissed','modules','settings'],PREF_LISTS=['folders','catalogs',...LIST_PREFS];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function diffPrefs(a,b){
 const p={};
 for(const k of Object.keys(b)){
  if(same(a[k],b[k]))continue;
  if(PREF_DICTS.includes(k)&&a[k]&&b[k]){const set={},del=Object.keys(a[k]).filter(x=>!(x in b[k]));Object.keys(b[k]).forEach(x=>{if(!same(a[k][x],b[k][x]))set[x]=b[k][x]});(p.dict=p.dict||{})[k]={set,del}}
  else if(PREF_LISTS.includes(k)&&Array.isArray(a[k])&&[...a[k],...b[k]].every(x=>x&&x.id)){
   const old=new Map(a[k].map(x=>[x.id,x])),ids=b[k].map(x=>x.id),now=new Set(ids),c={put:b[k].filter(x=>!same(old.get(x.id),x)),del:a[k].map(x=>x.id).filter(x=>!now.has(x))};
   if(!same([...a[k].map(x=>x.id).filter(x=>now.has(x)),...ids.filter(x=>!old.has(x))],ids))c.order=ids;
   (p.list=p.list||{})[k]=c;
  }else(p.set=p.set||{})[k]=b[k];
 }
 return Object.keys(p).length?p:null;
}
function savePrefsNow(){
 prefsDirty=false;mirrorUI();
 if(Store.kind!=='rest')return Store.meta.put(state.userId,'prefs',prefsOf()).catch(fail);
 const cur=stripSecrets(prefsOf()),prev=PREFS_BASE,patch=prev?diffPrefs(prev,cur):null;
 if(prev&&!patch)return Promise.resolve();
 PREFS_BASE=cur;
 return(prev?Store.meta.patch(state.userId,'prefs',patch,cur):Store.meta.put(state.userId,'prefs',cur)).catch(e=>{PREFS_BASE=prev;fail(e)});
}
/* Écriture de fiches. En mode serveur, chaque version porte un identifiant (_rev) et l'écriture annonce celle dont elle part
   (_base) : si un autre appareil est passé entre-temps, le serveur garde la version écrasée (voir Audit > Versions en conflit). */
const REVS=new Map();
function storeItems(user,list){
 if(Store.kind!=='rest')return Store.items.bulkPut(user,list);
 const prev=list.map(i=>[i.id,REVS.get(i.id)]);
 const out=list.map(it=>{const b=REVS.get(it.id)??null;it._rev=uid();REVS.set(it.id,it._rev);return{...it,_base:b}});
 return Store.items.bulkPut(user,out).catch(e=>{prev.forEach(([k,v])=>REVS.set(k,v));throw e});
}
const savePrefsLater=debounce(()=>{if(prefsDirty)savePrefsNow()},250);
function savePrefs(){prefsDirty=true;mirrorUI();savePrefsLater()}
addEventListener('pagehide',()=>{if(prefsDirty)savePrefsNow()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&prefsDirty)savePrefsNow()});
function putItems(list){
 list.forEach(it=>{const i=state.items.findIndex(x=>x.id===it.id);if(i>=0)state.items[i]=it;else state.items.unshift(it)});
 recordPut(list);
 return storeItems(state.userId,list).then(()=>true,e=>{fail(e);return false});   // true si la fiche est bien enregistrée (ou en file d'attente)
}
function removeItems(ids){const s=new Set(ids);recordDel(state.items.filter(i=>s.has(i.id)));const im=state.items.filter(i=>s.has(i.id)).flatMap(i=>[...(i.imgs||[]),...(i.docs||[])].map(m=>m.id));state.items=state.items.filter(i=>!s.has(i.id));ids.forEach(id=>ui.picked.delete(id));im.forEach(forgetImg);return Promise.all([Store.items.bulkDelete(state.userId,[...s]),im.length?Store.images.bulkDelete(state.userId,im):0]).catch(fail)}
function mirrorUI(){const s=state.settings;lsSet('nummus.ui',{theme:s.theme,accent:s.accent,glass:s.glass,ambient:s.ambient,blur:s.blur,contrast:s.contrast})}
/* Lève une erreur si les données ne peuvent pas être lues : un échec de lecture ne doit jamais passer pour une collection vide. */
async function loadUser(id){
 if(state&&prefsDirty)await savePrefsNow();
 const[items,prefs]=await Promise.all([Store.items.list(id),Store.meta.get(id,'prefs')]);
 REVS.clear();items.forEach(i=>{if(i._rev)REVS.set(i.id,i._rev)});
 const raw=items.map(sanitizeItem),chg=[];
 for(const it of raw){try{if(await normalizeItemImages(id,it))chg.push(it)}catch(e){console.warn('migration images',e)}}
 if(chg.length)await storeItems(id,chg).catch(fail);
 const sorted=raw.sort((a,b)=>(b.created||0)-(a.created||0));
 /* corbeille : les fiches supprimées restent en base 30 jours avec un champ « deleted », hors de state.items */
 state={userId:id,items:sorted.filter(i=>!i.deleted),trash:sorted.filter(i=>i.deleted),...normalizePrefs(prefs)};
 PREFS_BASE=prefs===undefined||Store.kind!=='rest'?null:stripSecrets(prefsOf());
 if(typeof purgeTrash==='function')purgeTrash();
 await primeEvents(id);
 if(!state.settings.backup.since){state.settings.backup.since=Date.now();savePrefs()}
 lsSet('nummus.user',id);mirrorUI();
}
/* changement de profil depuis l'interface : en cas d'échec, le profil courant reste affiché */
async function openUser(id){try{await loadUser(id);return true}catch(e){console.error(e);toast('Profil impossible à charger pour le moment : réessayez');return false}}
const userName=()=>((session.users||[]).find(u=>u.id===state.userId)||{}).name||'Ma collection';

/* ---------- champs : accès ---------- */
function getFields(){
 const p=state.fieldPrefs;
 return BUILTIN.map(f=>{const o=p[f.key]||{};return{...f,label:o.label||f.label,enabled:f.core?true:o.enabled!==false,private:o.private!==undefined?!!o.private:!!f.private}})
  .concat(state.customFields.map(f=>({...f,group:'Champs personnalisés',custom:true,enabled:f.enabled!==false,private:!!f.private})));
}
const applies=(f,it)=>(!f.applies||f.applies==='both'||f.applies===it.type)&&(!f.scope||f.scope===(it.status==='wish'?'wish':'owned'));
const vit=()=>!!(state&&state.settings.vitrine.active);
const hideVals=()=>vit()&&state.settings.vitrine.hideValues;
const visibleFields=(it,display)=>getFields().filter(f=>f.enabled&&applies(f,it)&&!(display&&vit()&&(f.private||(hideVals()&&f.type==='money'))));
const privateKeys=()=>new Set(getFields().filter(f=>f.private).map(f=>f.key));
function pool(){let l=state.items;if(vit()){const pub=state.settings.vitrine.scope==='public';l=l.filter(i=>i.status!=='wish'&&(!pub||i.public))}return l}
const lists={
 issuers:()=>uniq([...ISSUERS,...state.items.map(i=>i.issuer)]),
 metals:()=>uniq([...METALS,...state.items.map(i=>i.metal)]),
 grades:()=>uniq([...GRADES,...state.items.map(i=>i.grade)]),
 storages:()=>{const s=new Set();state.items.forEach(i=>{const p=normPath(i.storage);if(!p)return;const parts=p.split(' > ');parts.forEach((_,n)=>s.add(parts.slice(0,n+1).join(' > ')))});return[...s].sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}))},
 gradesNote:()=>uniq([...NOTE_GRADES,...state.items.filter(i=>i.type==='note').map(i=>i.grade)]),
 defects:()=>NOTE_DEFECTS,
 portraits:()=>uniq(state.items.map(i=>i.portrait)).sort((a,b)=>a.localeCompare(b,'fr')),
 vignettes:()=>uniq(state.items.map(i=>i.vignette)).sort((a,b)=>a.localeCompare(b,'fr')),
 materials:()=>['Papier','Coton','Polymère','Papier / fibres mixtes'],
 tags:()=>uniq(state.items.flatMap(tagsOf)).sort((a,b)=>a.localeCompare(b,'fr')),
 dynasties:()=>uniq(state.items.map(i=>i.dynasty)).sort((a,b)=>a.localeCompare(b,'fr')),
 engravers:()=>uniq(state.items.map(i=>i.engraver)).sort((a,b)=>a.localeCompare(b,'fr')),
 hoards:()=>uniq(state.items.map(i=>i.hoard)).sort((a,b)=>a.localeCompare(b,'fr')),
 currencies:()=>uniq(['EUR','USD','GBP','JPY','CHF','CAD','AUD','CNY','SEK','NOK','DKK','PLN','CZK','HUF','TRY','INR','MXN','BRL','ZAR',state.settings.currencyCode,...state.items.map(i=>i.paidCur)])
};
const catName=id=>(state.catalogs.find(c=>c.id===id)||{}).name||'';
const catsOf=i=>(i.cats||[]).filter(id=>state.catalogs.some(c=>c.id===id));
const dlLabel=(k,x)=>{const g=k==='grades'&&gradeInfo(x);return g?` label="${esc(g[0]+' — '+g[1])}"`:''};
const datalists=keys=>keys.map(k=>`<datalist id="dl_${k}">${lists[k]().map(x=>`<option value="${esc(x)}"${dlLabel(k,x)}>`).join('')}</datalist>`).join('');
const fmtMoney=n=>(isEmpty(n)||isNaN(+n))?'—':new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(+n)+'\u00a0'+state.settings.currency;
const qtyOf=i=>+i.qty||1;
function searchText(i){
 const priv=vit()?privateKeys():null;
 return norm(Object.entries(i).filter(([k,v])=>typeof v==='string'&&!IMG_KEYS.has(k)&&k!=='id'&&!(priv&&priv.has(k))).map(e=>e[1]).join(' ')+' '+cname(i.country)+' '+(i.year??'')+' '+(i.cats||[]).map(catName).join(' '));
}
