'use strict';
/* =====================================================================
   TYPES ET MILLÉSIMES
   • Regroupement par type : les fiches d'un même type (même N° Numista, ou même nature, pays, dénomination
     et métal) s'empilent en une carte « type » dans la collection.
   • Fiche du type : grille des millésimes (possédés, en wishlist, manquants d'après Numista), quantités
     réglables, doubles proposés à l'échange, complétion des autres années depuis la fiche la plus complète.
   ===================================================================== */

/* clé de nom : nature, pays, émetteur, souverain, dénomination, métal (le N° Numista réunit en plus les fiches d’un même type) */
const typeName=it=>[it.type||'coin',it.country,norm(it.issuer),norm(it.ruler),norm(String(it.denomination||'').replace(/\s+/g,' ')),norm(it.metal)].join('|');
const nmOf=it=>String(it.numista||'').replace(/\D/g,'');
/* clé de type pour chaque fiche : deux fiches au même N# ou au même nom sont du même type */
function typeKeys(items){
 const up=new Map(),f=x=>{while(up.get(x)!==x){up.set(x,up.get(up.get(x)));x=up.get(x)}return x},add=x=>{if(!up.has(x))up.set(x,x)};
 const un=(a,b)=>{add(a);add(b);const ra=f(a),rb=f(b);if(ra!==rb)up.set(rb,ra)};
 for(const it of items){const a='t:'+typeName(it);add(a);const n=nmOf(it);if(n)un(a,'n:'+(it.type||'coin')+n)}
 return new Map(items.map(it=>[it.id,f('t:'+typeName(it))]));
}
const yOf=it=>hasYear(it)?+it.year:null;
const tyByYear=(a,b)=>(yOf(a)??1e9)-(yOf(b)??1e9)||(a.created||0)-(b.created||0);
/* entrées affichées : une carte par type de 2 fiches ou plus, à la place de la première fiche du type */
const TG=new Map();
function typeEntries(l){
 const keys=typeKeys(l),groups=new Map();
 for(const it of l){const k=keys.get(it.id);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(it)}
 TG.clear();const out=[],seen=new Set();
 for(const it of l){const k=keys.get(it.id),g=groups.get(k);
  if(g.length<2){out.push(it);continue}
  if(seen.has(k))continue;seen.add(k);const e=typeGroup(k,g);TG.set(k,e);out.push(e)}
 return out;
}
function typeGroup(k,items){
 items=[...items].sort(tyByYear);
 const own=items.filter(i=>i.status!=='wish'),cov=items.find(i=>i.cover&&photoSrc(i)==='own')||items.find(i=>i.cover)||items[0];
 const ys=[...new Set(own.map(yOf).filter(y=>y!==null))].sort((a,b)=>a-b);
 return{g:true,key:k,items,own,cover:cov,ys,ex:own.reduce((s,i)=>s+qtyOf(i),0),dups:own.reduce((s,i)=>s+qtyOf(i)-1,0)};
}
const tName=e=>e.cover.denomination||e.items[0].denomination||'';
const tSpan=e=>e.ys.length?(e.ys[0]===e.ys[e.ys.length-1]?fmtYear(e.ys[0]):`${fmtYear(e.ys[0])} – ${fmtYear(e.ys[e.ys.length-1])}`):'';
function typePills(e,max){
 const l=e.items,sh=l.slice(0,max);
 return `<div class="typills">${sh.map(i=>`<button type="button" class="typ${i.status==='wish'?' w':''}" data-act="open" data-id="${i.id}" title="${esc(i.status==='wish'?'Souhait':pl(qtyOf(i),'exemplaire','exemplaires'))}${i.grade?' · '+esc(i.grade):''}">${hasYear(i)?esc(fmtYear(i.year)):'s.d.'}${i.status!=='wish'&&qtyOf(i)>1?`<b>×${qtyOf(i)}</b>`:''}</button>`).join('')}${l.length>max?`<span class="typ more">+${l.length-max}</span>`:''}</div>`;
}
function typeCard(e){
 const it=e.cover,many=e.ys.length>1?pl(e.ys.length,'année','années'):pl(e.items.length,'fiche','fiches');
 return `<article class="card glass tcard" data-act="typeOpen" data-k="${esc(e.key)}" tabindex="0" title="Voir le type et ses millésimes"><div class="th ${it.type}">${thumb(it)}<b class="qty tqty">${ic('layers',12)} ${e.items.length}</b></div>
 <div class="cb"><h3>${esc(tName(e))}</h3><p>${esc([cname(it.country)||it.issuer,tSpan(e)].filter(Boolean).join(', '))}</p>
 ${typePills(e,8)}<p class="tmeta">${esc(many)} · ${esc(pl(e.ex,'exemplaire','exemplaires'))}${e.dups?` · <span title="Exemplaires en plus du premier de chaque fiche">${pl(e.dups,'double','doubles')}</span>`:''}</p></div></article>`;
}
function typeRow(e){
 return `<div class="row trow" data-act="typeOpen" data-k="${esc(e.key)}" tabindex="0"><span class="mini">${thumb(e.cover,20)}</span><div class="trowb"><b>${esc(tName(e))} <span class="muted small">${esc([cname(e.cover.country),tSpan(e)].filter(Boolean).join(' · '))}</span></b>${typePills(e,14)}</div><span class="r muted small">${esc(pl(e.ex,'ex.','ex.'))}</span></div>`;
}

/* lien « voir le type » dans la fiche d'une pièce, quand d'autres fiches partagent son type */
function typeLink(it){const pool=vit()?viewBase():state.items,keys=typeKeys(pool),k=keys.get(it.id);if(!k)return'';const n=pool.filter(i=>keys.get(i.id)===k).length;return n>1?`<button class="mkedit" data-act="typeOpen" data-k="${esc(k)}">${ic('layers',12)} Type : ${pl(n,'fiche','fiches')}</button>`:''}
/* ---------- fiche du type ---------- */
const TS={key:null};
const NMISS={};   /* N# -> [{y,m}] millésimes connus de Numista */
function nmIssCached(n){if(NMISS[n])return NMISS[n];try{const v=JSON.parse(localStorage.getItem('nummus.nmiss.'+n)||'null');if(Array.isArray(v))return NMISS[n]=v}catch(e){}return null}
function typeItemsOf(key){
 const pool=vit()?viewBase():state.items,keys=typeKeys(pool);
 return pool.filter(i=>keys.get(i.id)===key);
}
const fmtMint=m=>!m?'':m>=1e6?(m/1e6).toLocaleString('fr-FR',{maximumFractionDigits:1})+' M':m>=1e3?Math.round(m/1e3).toLocaleString('fr-FR')+' k':String(m);
/* fiche la plus complète du type : référence pour compléter les autres */
const TYPE_COPY=['issuer','currency','ruler','dynasty','series','catalog','numista','engraver','symbols','mint','metal','fineness','weight','diameter','edge','axis','material','printer','size','obverse','reverse','legend','noteKind','portrait','vignette','watermark','security','anecdote','anecdoteSrc','link'];
const typeRef=items=>[...items].sort((a,b)=>(a.status==='wish')-(b.status==='wish')||TYPE_COPY.filter(k=>!isEmpty(b[k])).length-TYPE_COPY.filter(k=>!isEmpty(a[k])).length||((b.imgs||[]).length-(a.imgs||[]).length))[0];
function openTypeSheet(key){
 const items=typeItemsOf(key).sort(tyByYear);if(!items.length){closeModal();return}
 TS.key=key;const e=typeGroup(key,items),ref=typeRef(items),v=vit(),n=nmOf(ref),N=Integrations.numista;
 const iss=n?nmIssCached(n):null,has=new Map();items.forEach(i=>{const y=yOf(i);if(y!==null){if(!has.has(y))has.set(y,[]);has.get(y).push(i)}});
 const miss=iss?[...new Map(iss.filter(x=>x.y!=null&&!has.has(x.y)).map(x=>[x.y,x])).values()]:[];
 const mint=new Map((iss||[]).filter(x=>x.y!=null).map(x=>[x.y,x.m]));
 const cells=[...items.map(i=>({y:yOf(i),i})),...(v?[]:miss.map(x=>({y:x.y,m:x.m})))].sort((a,b)=>(a.y??1e9)-(b.y??1e9));
 const cell=c=>{
  if(!c.i)return `<div class="tyc miss"><span class="tyy">${esc(fmtYear(c.y))}</span><small>${c.m?esc(fmtMint(c.m))+' ex. frappés':'Non possédée'}</small><button class="mkedit" data-act="typeWish" data-y="${c.y}" title="Ajouter cette année à la wishlist">${ic('star',12)} Wishlist</button></div>`;
  const i=c.i,w=i.status==='wish',q=qtyOf(i),m=c.y!=null?mint.get(c.y):0;
  return `<div class="tyc ${w?'wish':'own'}${i.trade?' trade':''}"><button class="tyy" data-act="open" data-id="${i.id}" title="Ouvrir la fiche">${c.y!=null?esc(fmtYear(c.y)):'Sans date'}</button>
  <small>${esc([w?'Dans la wishlist':i.grade,!w&&i.trade?'à échanger':'',m?fmtMint(m)+' frappés':''].filter(Boolean).join(' · '))||'&nbsp;'}</small>
  ${w||v?'':`<div class="qstep"><button data-act="qtyStep" data-id="${i.id}" data-d="-1" ${q<=1?'disabled':''} aria-label="Un exemplaire de moins">−</button><b data-qv="${i.id}">${q}</b><button data-act="qtyStep" data-id="${i.id}" data-d="1" aria-label="Un exemplaire de plus">+</button></div>`}</div>`};
 const tiles=[['Années',`${e.ys.length}${iss?`<i class="of"> / ${new Set(iss.map(x=>x.y).filter(y=>y!=null)).size}</i>`:''}`],['Exemplaires',e.ex],['Doubles',e.dups],...(hideVals()?[]:[['Valeur',e.own.reduce((s,i)=>s+(+i.value||0)*qtyOf(i),0)]].filter(x=>x[1]).map(x=>[x[0],fmtMoney(x[1])]))];
 const tradeable=e.own.filter(i=>qtyOf(i)>1&&!i.trade).length;
 openModal(`<div class="dview tview"><div class="mhead"><div><span class="eyebrow">${esc(['Type',ref.type==='note'?'Billet':'Pièce',cname(ref.country)].filter(Boolean).join(' · '))}</span><h2>${esc(tName(e))}</h2><p class="muted dsub">${esc([ref.metal,tSpan(e)].filter(Boolean).join(' · '))}${n?` · <a class="link" href="https://fr.numista.com/catalogue/${ref.type==='note'?'note':'pieces'}${n}.html" target="_blank" rel="noopener noreferrer">N# ${esc(n)}</a>`:''}</p></div><button class="x" data-act="close" aria-label="Fermer">${ic('x',22)}</button></div>
 <div class="tyhead"><div class="tyimg">${thumb(e.cover,44)}</div><div class="dkeys">${tiles.map(([l,x])=>`<div class="dk"><span>${l}</span><b>${x}</b></div>`).join('')}</div></div>
 <section class="dsec"><h3>${ic('clock',14)} Millésimes</h3>
  ${!v&&n&&N.ready()&&!iss?`<p class="muted small" style="margin:0 0 10px">Chargez les années frappées depuis Numista pour voir celles qui vous manquent. <button class="mkedit" data-act="typeIss" data-n="${esc(n)}">${ic('download',12)} Années Numista</button></p>`:''}
  ${!v&&!n?`<p class="muted small" style="margin:0 0 10px">Renseignez le N° Numista d’une des fiches pour voir les années manquantes.</p>`:''}
  <div class="tygrid">${cells.map(cell).join('')}</div>
  ${iss&&!v?`<p class="muted small" style="margin:10px 0 0">${miss.length?pl(miss.length,'année manquante','années manquantes'):'Toutes les années connues de Numista sont là.'} <button class="mkedit" data-act="typeIss" data-n="${esc(n)}">${ic('repeat',12)} Actualiser</button></p>`:''}
 </section>
 ${v?'':`<section class="dsec"><h3>${ic('sliders',14)} Gérer le type</h3><div class="tyacts">
  <button class="btn sm" data-act="typeAdd">${ic('plus',15)} Ajouter une année</button>
  <button class="btn sm" data-act="typeTrade" ${tradeable?'':'disabled'} title="Les fiches en plusieurs exemplaires passent « à échanger »">${ic('repeat',15)} Proposer les doubles à l’échange${tradeable?` (${tradeable})`:''}</button>
  <button class="btn sm" data-act="typeFill" title="Recopie les caractéristiques et les photos Numista de la fiche la plus complète dans les champs vides des autres">${ic('copy',15)} Compléter les autres années</button>
  <button class="btn sm" data-act="typeSelect">${ic('check',15)} Sélectionner ces fiches</button></div>
  <p class="muted small" style="margin:8px 0 0">Fiche de référence : ${esc(ref.denomination)}${hasYear(ref)?' '+esc(fmtYear(ref.year)):''}. Les champs déjà remplis ne sont jamais écrasés.</p></section>`}
 </div>`,true);
}
async function loadIssues(n){
 const N=Integrations.numista;if(!N.ready())return;
 try{const r=await N.issues(n),l=r.map(i=>({y:N.issueYear(i)??null,m:+i.mintage||0}));NMISS[n]=l;try{localStorage.setItem('nummus.nmiss.'+n,JSON.stringify(l))}catch(e){}}
 catch(e){toast('Numista ne répond pas : réessayez plus tard');return}
 if(TS.key)openTypeSheet(TS.key);
}
const refreshTypes=()=>{if(typeof renderResults==='function')renderResults();if(TS.key&&!$('#modal').hidden&&$('#modal .tview'))openTypeSheet(TS.key)};
Object.assign(ACT,{
 typeOpen:t=>openTypeSheet(t.dataset.k),
 groupType:()=>{state.settings.groupType=!state.settings.groupType;savePrefs();render()},
 typeIss:t=>{toast('Lecture des millésimes sur Numista…');loadIssues(t.dataset.n)},
 qtyStep:async t=>{
  const o=state.items.find(i=>i.id===t.dataset.id);if(!o)return;const q=Math.max(1,qtyOf(o)+(+t.dataset.d));if(q===qtyOf(o))return;
  const c={...clone(o),qty:q,updated:Date.now()};await putItems([c]);
  $$(`[data-qv="${c.id}"]`).forEach(x=>x.textContent=q);$$(`[data-act=qtyStep][data-id="${c.id}"][data-d="-1"]`).forEach(b=>b.disabled=q<=1);
  if(typeof renderResults==='function')renderResults();if($('#modal .tview'))openTypeSheet(TS.key)},
 typeTrade:()=>{const l=typeItemsOf(TS.key).filter(i=>i.status!=='wish'&&qtyOf(i)>1&&!i.trade).map(i=>({...clone(i),trade:true,updated:Date.now()}));if(!l.length)return;putItems(l);toast(`${pl(l.length,'fiche proposée','fiches proposées')} à l’échange`);refreshTypes()},
 typeFill:async()=>{
  const items=typeItemsOf(TS.key),ref=typeRef(items);let nf=0,np=0;const out=[];
  const nmImgs=(ref.imgs||[]).filter(m=>m.src==='numista'&&m.url&&(m.role==='front'||m.role==='back'));
  for(const it of items){if(it===ref)continue;const c=clone(it);let ch=false;
   for(const k of TYPE_COPY)if(isEmpty(c[k])&&!isEmpty(ref[k])){c[k]=clone(ref[k]);nf++;ch=true}
   if(!(c.imgs||[]).length&&nmImgs.length){c.imgs=nmImgs.map(m=>({...clone(m),id:'nmw_'+uid()}));c.cover=ref.cover&&NM_HOST.test(ref.cover)?ref.cover:(nmImgs[0].url||'');np++;ch=true}
   if(ch){c.updated=Date.now();out.push(c)}}
  if(!out.length){toast('Rien à compléter : les autres fiches sont déjà renseignées');return}
  await putItems(out);toast(`${pl(out.length,'fiche complétée','fiches complétées')} (${pl(nf,'champ','champs')}${np?`, photos Numista sur ${np}`:''})`);refreshTypes()},
 typeAdd:()=>{const ref=typeRef(typeItemsOf(TS.key)),p={};for(const k of['type','country','denomination',...TYPE_COPY])if(!isEmpty(ref[k]))p[k]=clone(ref[k]);closeModal();openForm(null,p)},
 typeWish:t=>{
  const ref=typeRef(typeItemsOf(TS.key)),c={id:uid(),status:'wish',type:ref.type||'coin',created:Date.now(),updated:Date.now(),year:+t.dataset.y,imgs:[]};
  for(const k of['country','denomination',...TYPE_COPY])if(!isEmpty(ref[k]))c[k]=clone(ref[k]);
  const nm=(ref.imgs||[]).filter(m=>m.src==='numista'&&m.url);if(nm.length){c.imgs=nm.map(m=>({...clone(m),id:'nmw_'+uid()}));c.cover=nm[0].url}
  putItems([c]);toast(`${fmtYear(c.year)} ajoutée à la wishlist`);refreshTypes()},
 typeSelect:()=>{const l=typeItemsOf(TS.key);closeModal();ui.selecting=true;ui.picked.clear();l.forEach(i=>ui.picked.add(i.id));render();toast(`${pl(l.length,'fiche sélectionnée','fiches sélectionnées')} : choisissez une action en bas`)},
});
