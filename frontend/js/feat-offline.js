'use strict';
/* =====================================================================
   MODE HORS LIGNE (mode serveur uniquement)
   OfflineRest enveloppe RestAdapter avec un miroir local complet (IndexedDB « nummus-mirror-<hôte> ») :
     · en ligne : lectures sur le serveur (le miroir est rafraîchi au passage), écritures sur le serveur ET dans le miroir ;
     · hors ligne (échec réseau) : lectures dans le miroir, écritures dans le miroir + file d'attente ordonnée, rejouée
       dès que le serveur répond (événement « online », puis toutes les 15 s).
   Session expirée (401), serveur en panne (5xx) ou saturé (429) sont traités comme une coupure : rien n'est perdu, l'écriture
   attend. Seul un refus définitif (autres 4xx) est signalé et abandonné. Si deux appareils ont modifié la même fiche, la
   dernière écriture s'applique et le serveur garde l'autre version (Audit > Versions en conflit).
   Le miroir contient vos données : il est supprimé à la déconnexion depuis les réglages.
   ===================================================================== */
function OfflineRest(R,base){
 const M=makeIdb('nummus-mirror-'+location.host),st={offline:false,pending:0,authErr:false};
 const isNet=e=>e instanceof TypeError||e.name==='TimeoutError'||e.name==='AbortError';
 const later=e=>isNet(e)||[401,408,425,429].includes(e.status)||e.status>=500;   // à retenter, par opposition à un refus
 let mqp=Promise.resolve();
 const mq=fn=>{const p=mqp.then(fn);mqp=p.catch(()=>{});return p};
 const txt=()=>st.authErr?'Session expirée : reconnectez-vous pour synchroniser':st.offline?`Hors ligne${st.pending?` : ${pl(st.pending,'modification en attente','modifications en attente')}`:' : données locales'}`:(st.pending?`Synchronisation en cours (${st.pending})…`:'Synchronisé avec le serveur');
 const paint=()=>{const el=document.querySelector('#pstate');if(el)el.textContent=txt()};
 const setOff=v=>{if(st.offline===v)return;st.offline=v;paint();toast(v?'Serveur injoignable : vos modifications seront envoyées dès son retour':'Connexion rétablie : synchronisation…')};
 const setAuth=v=>{if(st.authErr===v)return;st.authErr=v;paint();if(v)toastAction('Session expirée. Vos modifications sont gardées sur cet appareil.','Se reconnecter',()=>{location.href='/login?next=/'},20000)};
 const hold=e=>e.status===401?setAuth(true):setOff(true);
 const up=()=>{setAuth(false);setOff(false)};
 const clash=r=>{if(r&&r.conflicts&&r.conflicts.length&&typeof conflictNotice==='function')conflictNotice(r.conflicts);return r};
 const count=async()=>{try{st.pending=(await M.queue.list()).length}catch(e){}paint()};
 let flushing=null;
 function flush(){
  if(flushing)return flushing;
  flushing=(async()=>{
   let q;try{q=await M.queue.list()}catch(e){return}
   if(!q.length&&(st.offline||st.authErr)){try{await R.users.list();up()}catch(e){if(e.status===401){setOff(false);setAuth(true)}}return}
   for(const e of q.sort((a,b)=>a.seq-b.seq)){
    let r;try{r=await fetch(base+e.path,{method:e.method,credentials:'same-origin',signal:netLimit(120000),headers:e.ctype?{'Content-Type':e.ctype}:{},body:e.blob||e.body})}catch(x){setOff(true);break}
    if(r.status===401){setOff(false);setAuth(true);break}
    if(r.status>=500||r.status===429||r.status===408){setOff(true);break}
    if(!r.ok){console.warn('file hors ligne : écriture rejetée',e.method,e.path,r.status);toast(`Une modification en attente a été refusée par le serveur (${FAIL_TXT[r.status]||'erreur '+r.status})`)}
    else if(r.status===200)clash(await r.json().catch(()=>null));
    await M.queue.del(e.seq);up();
   }
   await count();
  })().finally(()=>{flushing=null});
  return flushing;
 }
 addEventListener('online',()=>flush());
 setInterval(()=>{if(st.pending||st.offline||st.authErr)flush()},15000);
 const U=id=>`/users/${encodeURIComponent(id)}`,E=encodeURIComponent,J='application/json';
 /* copie locale : « null » = jamais mise en miroir (à ne pas confondre avec une collection vide) */
 const mark=(u,k)=>M.meta.put(u,'_vu_'+k,1),seen=(u,k,fn)=>async()=>await M.meta.get(u,'_vu_'+k)?fn():null;
 const tryLocal=async fn=>{try{return await mq(fn)}catch(e){return null}};
 async function read(remote,local,save){
  if(st.pending)await flush();
  if(st.pending){const v=await tryLocal(local);if(v!==null)return v}             // des écritures attendent encore : la copie locale est en avance
  try{const v=await remote();up();if(save)mq(()=>save(v)).catch(()=>{});return v}
  catch(e){if(!later(e))throw e;hold(e);const v=await tryLocal(local);if(v===null)throw e;return v}
 }
 async function write(local,remote,entry){
  try{await mq(local)}catch(e){console.warn('miroir local',e)}                    // navigation privée, disque plein : le serveur reste prioritaire
  const park=async()=>{await M.queue.add(entry);await count()};
  if(st.offline||st.authErr||st.pending){
   try{await park()}catch(e){return remote()}
   flush();return;
  }
  try{return clash(await remote())}catch(e){if(!later(e))throw e;try{await park()}catch(x){throw e}hold(e)}
 }
 const noBase=({_base,...it})=>it;
 const jq=(method,path,body)=>({method,path,body:body===undefined?undefined:JSON.stringify(body),ctype:body===undefined?undefined:J});
 return{
  kind:'rest',statusText:txt,flush,wipeMirror:()=>M.destroy(),
  async ready(){
   try{await R.ready()}catch(e){if(!later(e))throw e;const u=await M.users.list().catch(()=>[]);if(!u.length)throw e;st.offline=true}
   await count();flush();
  },
  users:{
   list:()=>read(()=>R.users.list(),async()=>{const l=await M.users.list();return l.length?l:null},async l=>{const cur=await M.users.list();for(const x of cur)if(!l.some(y=>y.id===x.id))await M.users.delete(x.id);for(const x of l)await M.users.put(x)}),
   put:x=>write(()=>M.users.put(x),()=>R.users.put(x),jq('PUT',U(x.id),x)),
   delete:id=>write(()=>M.users.delete(id),()=>R.users.delete(id),jq('DELETE',U(id)))
  },
  items:{
   list:uid=>read(()=>R.items.list(uid),seen(uid,'items',()=>M.items.list(uid)),async l=>{await M.items.clear(uid);await M.items.bulkPut(uid,l);await mark(uid,'items')}),
   get:(uid,id)=>read(()=>R.items.get(uid,id),()=>M.items.get(uid,id)),
   search:(uid,q)=>read(()=>R.items.search(uid,q),()=>M.items.search(uid,q)),
   put:(uid,it)=>write(()=>M.items.put(uid,noBase(it)),()=>R.items.put(uid,it),jq('PUT',`${U(uid)}/items/${E(it.id)}`,it)),
   bulkPut:(uid,l)=>write(()=>M.items.bulkPut(uid,l.map(noBase)),()=>R.items.bulkPut(uid,l),jq('POST',U(uid)+'/items/bulk',{items:l})),
   delete:(uid,id)=>write(()=>M.items.delete(uid,id),()=>R.items.delete(uid,id),jq('DELETE',`${U(uid)}/items/${E(id)}`)),
   bulkDelete:(uid,ids)=>write(()=>M.items.bulkDelete(uid,ids),()=>R.items.bulkDelete(uid,ids),jq('POST',U(uid)+'/items/bulk-delete',{ids})),
   clear:uid=>write(()=>M.items.clear(uid),()=>R.items.clear(uid),jq('DELETE',U(uid)+'/items'))
  },
  images:{
   get:(uid,id)=>read(()=>R.images.get(uid,id),()=>M.images.get(uid,id),b=>b&&M.images.put(uid,id,b)),
   put:(uid,id,blob)=>write(()=>M.images.put(uid,id,blob),()=>R.images.put(uid,id,blob),{method:'PUT',path:`${U(uid)}/images/${E(id)}`,blob,ctype:blob.type||'application/octet-stream'}),
   bulkDelete:(uid,ids)=>write(()=>M.images.bulkDelete(uid,ids),()=>R.images.bulkDelete(uid,ids),jq('POST',U(uid)+'/images/bulk-delete',{ids})),
   clear:uid=>write(()=>M.images.clear(uid),()=>R.images.clear(uid),jq('DELETE',U(uid)+'/images'))
  },
  events:{
   list:uid=>read(()=>R.events.list(uid),seen(uid,'events',()=>M.events.list(uid)),async l=>{await M.events.clear(uid);if(l.length)await M.events.bulkAdd(uid,l);await mark(uid,'events')}),
   bulkAdd:(uid,evs)=>write(()=>M.events.bulkAdd(uid,evs),()=>R.events.bulkAdd(uid,evs),jq('POST',U(uid)+'/events/bulk',{events:evs})),
   clear:uid=>write(()=>M.events.clear(uid),()=>R.events.clear(uid),jq('DELETE',U(uid)+'/events'))
  },
  meta:{
   get:(uid,k)=>read(()=>R.meta.get(uid,k),seen(uid,k,()=>M.meta.get(uid,k)),async v=>{if(v!==undefined)await M.meta.put(uid,k,v);await mark(uid,k)}),
   patch:(uid,k,p,full)=>write(()=>M.meta.put(uid,k,full),()=>R.meta.patch(uid,k,p),jq('PATCH',`${U(uid)}/meta/${k}`,{patch:p})),
   put:(uid,k,v)=>write(()=>M.meta.put(uid,k,v),()=>R.meta.put(uid,k,v),jq('PUT',`${U(uid)}/meta/${k}`,{value:v}))
  },
  version:uid=>R.version(uid),conflicts:R.conflicts,busy:()=>!!(st.pending||st.offline||st.authErr)
 };
}

/* ---------- retour sur l'onglet : recharge si un autre appareil a modifié le profil ---------- */
let VER_SEEN=null;
async function refreshIfStale(){
 if(!state||Store.kind!=='rest'||Store.busy())return;
 const id=state.userId,known=await VER_SEEN,now=await Store.version(id).catch(()=>null);VER_SEEN=null;
 const used=()=>prefsDirty||formDraft||ui.selecting||LB||!$('#modal').hidden||!$('#modal2').hidden||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
 if(!known||!now||known===now||state.userId!==id||used())return;
 const y=scrollY;ui.wantShown=ui.shown||0;
 try{await loadUser(id)}catch(e){return}
 render();scrollTo(0,y);toast('Collection mise à jour depuis un autre appareil');
}
document.addEventListener('visibilitychange',()=>{
 if(!state||Store.kind!=='rest')return;
 if(document.visibilityState==='hidden')VER_SEEN=Promise.resolve(prefsDirty?savePrefsNow():null).then(()=>Store.version(state.userId)).catch(()=>null);
 else refreshIfStale();
});

/* ---------- versions en conflit : fiches modifiées sur deux appareils ---------- */
const CF={list:null};
function conflictNotice(l){CF.list=null;toastAction(`${pl(l.length,'fiche avait','fiches avaient')} aussi été modifiée${l.length>1?'s':''} sur un autre appareil. L’autre version est conservée.`,'Comparer',()=>openConflicts(),12000)}
async function openConflicts(){
 try{CF.list=await Store.conflicts.list(state.userId)}catch(e){toast('Versions en conflit indisponibles hors ligne');return}
 drawConflicts();
}
function drawConflicts(){
 const skip=new Set(['_rev','updated','created','cover','imgs','docs','valueHistory','id']),flds=getFields();
 const show=v=>isEmpty(v)||(Array.isArray(v)&&!v.length)?'<i class="muted">vide</i>':esc((typeof v==='object'?JSON.stringify(v):String(v)).slice(0,300));
 const one=c=>{
  const cur=state.items.find(i=>i.id===c.id)||state.trash.find(i=>i.id===c.id)||{},ks=uniq([...Object.keys(c.item),...Object.keys(cur)]).filter(k=>!skip.has(k)&&!same(c.item[k]??'',cur[k]??''));
  const val=(o,k)=>k==='deleted'?(o[k]?'oui':'non'):show(o[k]);
  const diff=ks.map(k=>`<tr><td>${esc(k==='deleted'?'Corbeille':(flds.find(f=>f.key===k)||{}).label||k)}</td><td>${val(c.item,k)}</td><td>${val(cur,k)}</td></tr>`).join('');
  return `<fieldset><legend>${esc(c.item.denomination||'Fiche')} · ${esc(dateFR(c.t))}</legend>${diff?`<table class="ref"><tr><th>Champ</th><th>Version écartée</th><th>Version actuelle</th></tr>${diff}</table>`:'<p class="muted small">Les champs sont identiques : seules les photos ou les dates diffèrent.</p>'}
  <div class="actions end"><button class="btn sm" data-act="cfDrop" data-seq="${c.seq}">Garder la version actuelle</button><button class="btn sm primary" data-act="cfUse" data-seq="${c.seq}">Reprendre la version écartée</button></div></fieldset>`};
 openModal2(`<div class="mhead"><div><h2>Versions en conflit</h2><p class="muted small">Ces fiches ont été modifiées sur deux appareils. Choisissez laquelle garder ; rien n’est perdu tant que vous n’avez pas choisi.</p></div><button class="x" data-act="close2" aria-label="Fermer">${ic('x',22)}</button></div>${CF.list.length?CF.list.map(one).join(''):'<p class="muted">Aucun conflit en attente.</p>'}`,true);
}
const cfDone=async seq=>{try{await Store.conflicts.del(state.userId,seq)}catch(e){fail(e);return}CF.list=CF.list.filter(x=>x.seq!==seq);render();drawConflicts()};
Object.assign(ACT,{
 cfOpen:()=>openConflicts(),
 cfDrop:t=>cfDone(+t.dataset.seq),
 cfUse:async t=>{
  const c=CF.list.find(x=>x.seq===+t.dataset.seq);if(!c)return;const it=sanitizeItem(c.item);it.updated=Date.now();delete it.deleted;
  state.trash=state.trash.filter(i=>i.id!==it.id);
  if(await putItems([it])){await cfDone(c.seq);toast('Version reprise')}
 }
});
