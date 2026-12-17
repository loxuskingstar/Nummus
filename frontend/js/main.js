'use strict';
/* ---------- PWA : service worker (nécessite http(s) ou localhost) ---------- */
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}

/* ---------- démarrage ---------- */
/* En mode serveur, on n'ouvre jamais une base locale vide à la place : ce qui y serait saisi n'arriverait jamais sur le serveur. */
let BOOT_T=null;
function bootError(e){
 console.error(e);clearTimeout(BOOT_T);
 const auth=e&&e.status===401,rest=CONFIG.storage==='rest';
 $('#app').innerHTML=`<div class="empty glass boot"><b>${auth?'Session expirée':rest?'Serveur injoignable':'Collection illisible'}</b><p>${auth?'Reconnectez-vous pour ouvrir votre collection.':rest?'Votre collection n’a pas pu être chargée. Elle n’a pas été modifiée ; nouvel essai automatique dans quelques secondes.':'La base de ce navigateur n’a pas pu être lue. Fermez les autres onglets de Nummus puis réessayez.'}</p>${auth?'<a class="btn primary" href="/login?next=/">Se reconnecter</a>':'<button class="btn primary" data-act="bootRetry">Réessayer</button>'}</div>`;
 if(!auth)BOOT_T=setTimeout(init,10000);
}
ACT.bootRetry=()=>{clearTimeout(BOOT_T);init()};
async function init(){try{await boot()}catch(e){bootError(e)}}
async function boot(){
 if(CONFIG.storage==='rest'){Store=Store||OfflineRest(RestAdapter(CONFIG.api.baseUrl),CONFIG.api.baseUrl);await Store.ready()}
 else if(!Store){try{await IdbAdapter.ready();Store=IdbAdapter}catch(e){console.warn(e);Store=MemoryAdapter();persistent=false}}
 let users=await Store.users.list();
 if(!users.length){const u={id:'local',name:'Ma collection',created:Date.now()};await Store.users.put(u).catch(fail);users=[u]}
 session.users=users;
 let id=lsGet('nummus.user',null);if(!users.some(u=>u.id===id))id=users[0].id;
 await loadUser(id);
 navBoot();
 if(typeof openFromHash==='function')openFromHash();
 setInterval(checkBackup,36e5);
}
init();
