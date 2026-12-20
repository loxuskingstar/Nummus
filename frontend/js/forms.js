'use strict';
/* ---------- modales ---------- */
/* Une fenêtre ouverte rend le reste inerte (clavier et lecteur d'écran n'en sortent pas) ; à la fermeture, le focus revient
   sur l'élément d'où l'on venait, même si la page a été redessinée entre-temps. */
const OV={};
const ovTop=()=>LB?'lb':!$('#modal2').hidden?'modal2':!$('#modal').hidden?'modal':null;
function focusKey(){
 const el=document.activeElement;if(!el||el===document.body)return null;
 const q=s=>CSS.escape(s),d=el.dataset||{};
 return{el,sel:el.id?'#'+q(el.id):d.act?`[data-act="${q(d.act)}"]`+['id','v','i','k'].map(k=>d[k]!==undefined?`[data-${k}="${q(d[k])}"]`:'').join(''):el.name?`[name="${q(el.name)}"]`:null};
}
function refocus(k,root=document){if(!k)return;const el=k.el.isConnected?k.el:k.sel&&root.querySelector(k.sel);if(el)el.focus({preventScroll:true})}
const ovFrom=(layer,fresh)=>{if(fresh)OV[layer]=focusKey()};
function ovSync(closed){
 const top=ovTop();
 ['#app','#banner','#batch'].forEach(s=>{const e=$(s);if(e)e.inert=!!top});
 $('#modal').inert=top==='modal2'||top==='lb';$('#modal2').inert=top==='lb';
 document.body.style.overflow=top?'hidden':'';
 if(state)navOverlay(!!top);
 if(closed){const k=OV[closed];OV[closed]=null;setTimeout(()=>{if(ovTop()===top)refocus(k)},0)}
}
/* ferme la fenêtre du dessus (Échap, bouton Retour) */
function ovClose(){const t=ovTop();if(t==='lb')closeLB();else if(t==='modal2'){if(PW.res)ACT.pwCancel();else closeModal2()}else if(t==='modal')closeModal()}
function ovOpen(layer,html,wide){
 const m=$('#'+layer),fresh=m.hidden,k=!fresh&&m.contains(document.activeElement)?focusKey():null;
 ovFrom(layer,fresh);
 m.innerHTML=`<div class="modal glass ${wide?'wide':''}" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
 const h=$('h2',m);if(h){h.id=h.id||layer+'T';m.firstChild.setAttribute('aria-labelledby',h.id)}
 m.hidden=false;ovSync();
 if(k)refocus(k,m);
 if(!m.contains(document.activeElement))m.firstChild.focus({preventScroll:true});
}
function openModal(html,wide){ovOpen('modal',html,wide)}
function closeModal(){const m=$('#modal');if(m.hidden)return;m.hidden=true;m.innerHTML='';if(formDraft)(formDraft.imgs||[]).forEach(x=>{if(DRAFT.has(x.id))forgetImg(x.id)});formDraft=null;ovSync('modal')}
function openModal2(html,wide){$('#modal2').classList.remove('sheetmode');ovOpen('modal2',html,wide)}
function closeModal2(){const m=$('#modal2');if(m.hidden)return;m.hidden=true;m.innerHTML='';m.classList.remove('sheetmode');ovSync('modal2')}
function promptModal(title,body,okAct,okLabel='Valider',data=''){openModal(`<form data-submit="${okAct}" ${data}><div class="mhead"><h2>${title}</h2><button type="button" class="x" data-act="close" aria-label="Fermer">${ic('x',22)}</button></div>${body}<div class="actions end"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn primary" type="submit">${okLabel}</button></div></form>`);setTimeout(()=>{const i=$('#modal input:not([type=hidden]),#modal select');i&&i.focus()},30)}

/* ---------- formulaire d'édition ---------- */
let formDraft=null;
/* formulaire court : ces champs, plus tous ceux qui sont déjà remplis */
const FORM_MAIN=new Set(['marks','todo','type','country','issuer','denomination','currency','year','ruler','mint','metal','weight','diameter','material','size','serial','portrait','vignette','grade','qty','storage','target','priority','anecdote','notes']);
const filled=v=>!isEmpty(v)&&v!==false&&!(Array.isArray(v)&&!v.length);
/* brouillon : le texte saisi est gardé dans ce navigateur jusqu'à l'enregistrement ou l'annulation (pas les nouvelles photos) */
let FORM_DR=null;
const draftKey=()=>'nummus.brouillon.'+state.userId;
const draftDrop=()=>{FORM_DR=null;try{localStorage.removeItem(draftKey())}catch(e){}};
const draftSave=debounce(()=>{
 if(!formDraft||SAVING||!$('#itemForm'))return;collectForm();
 const{_origImgs,_origPrimary,_prevValue,_dupOk,...d}=clone(formDraft);d.imgs=d.imgs.filter(m=>!DRAFT.has(m.id));
 lsSet(draftKey(),{t:Date.now(),isNew:!state.items.some(i=>i.id===d.id),d});
},600);
function findDraft(id){
 const r=lsGet(draftKey(),null);if(!r||!r.d)return null;
 const src=id&&state.items.find(i=>i.id===id);
 if(id?r.d.id!==id||(src.updated||0)>r.t:!r.isNew||!['denomination','issuer','notes','anecdote','year','catalog'].some(k=>filled(r.d[k])))return null;
 return r;
}
function lev(a,b){if(a===b)return 0;if(Math.abs(a.length-b.length)>2)return 9;const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let prev=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}return m[b.length]}
function pathHint(v){
 const p=normPath(v);if(!p)return'Séparez les niveaux par « > » ou choisissez dans l’arborescence avec Parcourir.';
 const all=lists.storages(),np=norm(p);if(all.some(x=>norm(x)===np))return`${ic('check',13)} Emplacement existant`;
 let best=null,bd=3;all.forEach(x=>{const d=lev(norm(x),np);if(d<bd){bd=d;best=x}});
 return best?`Nouvel emplacement. Vouliez-vous dire <button type="button" class="link" data-act="stFix" data-p="${esc(best)}">${esc(best)}</button> ?`:'Nouvel emplacement : il sera créé à l’enregistrement.';
}
const STP={p:[],t:null};
function drawStorePicker(){
 const base=STP.p.join(' > '),all=lists.storages(),depth=STP.p.length;
 const kids=all.filter(p=>{const a=p.split(' > ');return a.length===depth+1&&(!base||p.startsWith(base+' > '))});
 const cnt=p=>state.items.filter(i=>{const s=normPath(i.storage);return s===p||s.startsWith(p+' > ')}).reduce((n,i)=>n+qtyOf(i),0);
 openModal2(`<div class="mhead"><div><h2>Choisir un emplacement</h2><p class="muted small"><button type="button" class="link" data-act="stUp" data-n="0">Racine</button>${STP.p.map((s,i)=>` › <button type="button" class="link" data-act="stUp" data-n="${i+1}">${esc(s)}</button>`).join('')}</p></div><button class="x" data-act="close2" aria-label="Fermer">${ic('x',22)}</button></div>
 ${kids.length?`<div class="rows">${kids.map(p=>`<div class="row" style="grid-template-columns:1fr auto" data-act="stDown" data-k="${esc(p.split(' > ').pop())}" tabindex="0"><b>${ic('folder',15)} ${esc(p.split(' > ').pop())}</b><span class="muted small">${cnt(p)}</span></div>`).join('')}</div>`:'<p class="muted">Aucun sous-niveau existant ici.</p>'}
 <div class="pair" style="margin-top:12px"><input id="st_new" placeholder="Nouveau sous-niveau (ex. Tiroir 3)"><button type="button" class="btn" data-act="stAdd">${ic('plus',15)} Créer et entrer</button></div>
 <div class="actions end"><button class="btn" data-act="close2">Annuler</button><button class="btn primary" data-act="stUse" ${base?'':'disabled'}>Utiliser ce niveau</button></div>`);
}
function convertPaid(){const f=$('#itemForm');if(!f)return;const a=parseFloat(f.elements.paidAmount&&f.elements.paidAmount.value),r=parseFloat(f.elements.paidRate&&f.elements.paidRate.value),p=f.elements.paid;if(p&&a>0&&r>0)p.value=Math.round(a*r*100)/100}
async function openForm(id,preset){
 const p=Object.fromEntries(Object.entries(preset||{}).filter(([,v])=>v!==undefined));
 const src=id?state.items.find(i=>i.id===id):null;
 formDraft=src?Object.assign(clone(src),p):Object.assign({id:uid(),type:'coin',status:'owned',qty:1,imgs:[],created:Date.now()},p);
 formDraft.imgs=formDraft.imgs||[];
 formDraft._prevValue=src?src.value:undefined;
 formDraft._origImgs=(src?src.imgs||[]:[]).map(m=>m.id);
 const pm=src&&((src.imgs||[]).find(m=>m.role==='front')||(src.imgs||[])[0]);formDraft._origPrimary=pm?pm.id:null;
 FORM_DR=findDraft(id);
 await preload(formDraft.imgs.map(m=>m.id));
 renderForm(true);
}
function fieldHTML(f,it){
 const v=it[f.key],n=esc(f.key),wide=(f.type==='textarea'||f.type==='markdown'||f.type==='catalogs'||f.type==='marks')?' wide':'';let inp;
 const ph=f.ph?` placeholder="${esc(f.ph)}"`:'';
 switch(f.type){
  case'select':inp=`<select name="${n}" ${f.key==='type'?'data-ch="formrefresh"':''}>${f.key==='type'?'':'<option value="">—</option>'}${optionsOf(f).map(([val,l])=>`<option value="${esc(val)}" ${String(v??'')===String(val)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;break;
  case'country':inp=`<select name="country"><option value="">—</option>${COUNTRIES.map(c=>`<option value="${c.id}" ${v===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`;break;
  case'number':case'money':inp=`<input type="number" step="any" name="${n}" value="${esc(v??'')}"${ph}>`;break;
  case'checkbox':return `<div class="fld fchk"><label class="chk"><input type="checkbox" name="${n}" ${v?'checked':''}> ${esc(f.label)}</label></div>`;
  case'textarea':inp=`<textarea name="${n}" rows="3">${esc(v??'')}</textarea>`;break;
  case'markdown':inp=`<textarea name="${n}" rows="6" data-md="1" placeholder="Markdown : **gras**, *italique*, listes, [liens](https://…), > citation, formules $Ag_{925}$">${esc(v??'')}</textarea><div class="mdp md">${v?md(v):''}</div>`;break;
  case'catalogs':inp=state.catalogs.length?`<div class="chips">${state.catalogs.map(c=>`<label class="chk chip ${(v||[]).includes(c.id)?'acc':''}"><input type="checkbox" name="cats" value="${c.id}" ${(v||[]).includes(c.id)?'checked':''}> ${esc(c.name)}${c.kind==='coffret'?' (coffret)':''}</label>`).join('')}</div>`:'<small class="hint">Aucun catalogue pour l’instant : créez-en depuis l’onglet Catalogues.</small>';break;
  case'marks':inp=marksInput(v);break;
  case'date':inp=`<input type="date" name="${n}" value="${esc(v??'')}">`;break;
  case'url':inp=`<input type="url" name="${n}" value="${esc(v??'')}" placeholder="https://…">`;break;
  case'path':inp=`<div class="pair"><input type="text" name="${n}" value="${esc(normPath(v))}"${ph} list="dl_storages" autocomplete="off"><button type="button" class="btn sm" data-act="stPick">${ic('folder',15)} Parcourir</button></div><small class="hint" id="pathHint">${pathHint(v)}</small>`;break;
  default:inp=`<input type="text" name="${n}" value="${esc(v??'')}"${ph} ${f.list?`list="dl_${f.key==='grade'&&it.type==='note'?'gradesNote':f.list}"`:''} autocomplete="off">`;
   if(f.key==='certified')inp+=`<small class="hint" id="certHint">${certHint(v)}</small>`;
   if((f.key==='grade'||f.key==='minGrade')&&it.type!=='note')inp=inp.replace('<input ','<input data-in="gradeHint" ')+`<small class="hint ghint">${gradeHintTxt(v)}</small>`;
 }
 if(f.key==='paidRate')inp+=`<button type="button" class="btn sm fsub" data-act="fetchRate" title="Cours à la date d’acquisition">${ic('refresh',14)} Cours du jour d’achat</button>`;
 const w2=!wide&&(f.type==='path'||f.type==='url')?' w2':'';
 return `<div class="fld${wide}${w2}"><label>${esc(f.label)}</label>${inp}</div>`;
}
const FORM_IC={Identification:'coin',Suivi:'tag',Références:'book',Caractéristiques:'scale',État:'eye',Description:'pen',Collection:'box',Valeur:'chart',Souhait:'heart',Notes:'journal','Champs personnalisés':'sliders'};
/* les cases à cocher d'une section sont regroupées sur une ligne, après les autres champs */
const formGroupHTML=(l,it)=>{const ck=l.filter(f=>f.type==='checkbox');return l.filter(f=>f.type!=='checkbox').map(f=>fieldHTML(f,it)).join('')+(ck.length?`<div class="fld wide fchks">${ck.map(f=>fieldHTML(f,it)).join('')}</div>`:'')};
const gradeHintTxt=v=>{const g=gradeInfo(v);return g?`<b>${esc(g[0])}</b> : ${esc(g[1])}`:''};
function renderForm(first){
 const it=formDraft,all=visibleFields(it),full=!!state.settings.formFull,fs=full?all:all.filter(f=>f.custom||FORM_MAIN.has(f.key)||filled(it[f.key])),old=$('#modal .modal');const sc=old?old.scrollTop:0;
 const fs2=fs.filter(f=>f.key!=='numista'),secs=GROUPS.filter(g=>fs2.some(f=>f.group===g)).map(g=>`<fieldset class="fsec"><legend>${ic(FORM_IC[g]||'layers',15)} ${g}</legend><div class="fgrid">${formGroupHTML(fs2.filter(f=>f.group===g),it)}</div></fieldset>`).join('');
 const isNew=!state.items.some(i=>i.id===it.id),w=it.status==='wish',note=it.type==='note';
 openModal(`<form id="itemForm" class="ifm" autocomplete="off"><div class="mhead"><div><p class="eyebrow">${isNew?(w?'Nouveau souhait':'Nouvelle entrée'):'Modifier la fiche'}</p><h2>${esc(it.denomination||(note?'Un nouveau billet':'Une nouvelle pièce'))}</h2></div><button type="button" class="x" data-act="close" aria-label="Fermer">${ic('x',22)}</button></div>
 ${FORM_DR?`<div class="notice">${ic('undo',18)}<span style="flex:1">Une saisie non enregistrée du ${esc(new Date(FORM_DR.t).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}))} a été retrouvée${FORM_DR.d.denomination?` : <b>${esc(FORM_DR.d.denomination)}</b>`:''}. Les photos ajoutées ce jour-là ne sont pas conservées.</span><button type="button" class="btn sm primary" data-act="draftUse">Reprendre</button><button type="button" class="btn sm" data-act="draftNo">Ignorer</button></div>`:''}
 <div class="ifhero"><div class="ifmedia">${galleryHTML(it)}</div>
 <div class="ifside"><div class="seg ifst" role="radiogroup" aria-label="Cette entrée est">${[['owned','collection','check'],['wish','wishlist','heart']].map(([v,l,i])=>`<label class="${(v==='wish')===w?'on':''}"><input type="radio" name="_status" value="${v}" ${(v==='wish')===w?'checked':''} data-ch="formrefresh">${ic(i,14)} <span><span class="ifl">Dans ma </span>${l}</span></label>`).join('')}</div>
 <div class="nmtop"><label for="f_nm">${ic('bolt',14)} N° Numista</label><div class="pair"><input id="f_nm" name="numista" value="${esc(it.numista||'')}" placeholder="N# ou adresse de la page" autocomplete="off" inputmode="url" data-ch="nmNum"><button type="button" class="btn primary" data-act="numista" title="Remplit les champs vides à partir du N# Numista, sinon d’une référence catalogue ou de la dénomination">${ic('refresh',15)} Compléter</button></div><small class="hint">Collez le numéro ou l’adresse de la page Numista : la fiche se remplit seule. Sans N#, la recherche part de la dénomination.</small></div></div></div>
 ${secs}
 <button type="button" class="ifmore" data-act="formFull" aria-expanded="${full}">${ic(full?'up':'down',15)} ${full?'Revenir au formulaire court':`Afficher tous les champs <span class="muted">(${all.length-fs.length} de plus)</span>`}</button>
 ${datalists(Object.keys(lists))}
 <div class="ifoot"><button type="button" class="btn" data-act="formCancel">Annuler</button><span class="sp"></span>${isNew?`<button type="button" class="btn" data-act="saveNext" title="Garde le type, le pays, l’émetteur et la devise pour la suivante">${ic('plus',15)} <span class="ifl">Enregistrer et continuer</span><span class="ifs">Et une autre</span></button>`:''}<button class="btn primary" type="submit">${ic('check',16)} Enregistrer</button></div></form>`,true);
 const m=$('#modal .modal');if(m&&!first)m.scrollTop=sc;
 if(first){const d=$('input[name=denomination]');d&&d.focus()}
}
function collectForm(){
 const form=$('#itemForm');if(!form||!formDraft)return;const it=formDraft;
 it.status=form.elements._status.value;
 {const nm=form.elements.numista;if(nm&&typeof nmNum==='function'){const v=nm.value.trim();it.numista=nmNum(v)||v}}
 visibleFields(it).forEach(f=>{if(f.key==='numista')return;
  if(f.type==='catalogs'){if(!$('input[name=cats]',form))return;it.cats=$$('input[name=cats]:checked',form).map(x=>x.value);return}
  if(f.type==='marks'){if(!$('input[name=marks]',form))return;it.marks=$$('input[name=marks]:checked',form).map(x=>x.value);return}
  const el=form.elements[f.key];if(!el)return;let v;
  if(f.type==='checkbox')v=el.checked;
  else if(f.type==='number'||f.type==='money')v=el.value===''?null:parseFloat(el.value);
  else if(f.type==='path')v=normPath(el.value);
  else v=el.value;
  it[f.key]=v;
 });
}
/* N'annonce « Enregistré » qu'une fois l'écriture acceptée (ou mise en file d'attente hors ligne). En cas d'échec, le formulaire
   reste ouvert avec les photos, et la fiche affichée revient à son état précédent. */
let SAVING=false;
const saveBusy=on=>{SAVING=on;$$('#itemForm [type=submit],#itemForm [data-act=saveNext]').forEach(b=>{b.disabled=on})};
async function saveItem(next){
 if(SAVING||!formDraft)return;
 collectForm();const it=formDraft;
 if(!String(it.denomination||'').trim()){toast('Indiquez une dénomination');return}
 if(it.status!=='wish'&&!it.qty)it.qty=1;
 if(it._dupOk)delete it._dupOk;
 else if(!state.items.some(x=>x.id===it.id)&&typeof dupAsk==='function'){const d=findDups([it]);if(d.length){dupAsk(d[0][1],it,next);return}}
 saveBusy(true);
 try{const r=await writeDraft(it);if(r){draftDrop();closeModal();render();toast('Enregistré');afterSave(r.it,r.fresh,next)}}
 catch(e){fail(e)}finally{saveBusy(false)}
}
async function writeDraft(draft){
 const it=clone(draft),prev=state.items.find(x=>x.id===it.id),fresh=!prev;
 delete it._origImgs;delete it._origPrimary;
 if(it.status!=='wish'&&!isEmpty(it.value)&&!isNaN(+it.value)&&(isEmpty(it._prevValue)||+it._prevValue!==+it.value))addHist(it,today(),+it.value);
 delete it._prevValue;
 for(const m of it.imgs)if(DRAFT.has(m.id))await Store.images.put(state.userId,m.id,DRAFT.get(m.id));
 const prim=it.imgs.find(m=>m.role==='front')||it.imgs[0];
 if(!prim)it.cover='';else if(prim._c)it.cover=prim._c;else if(prim.id!==draft._origPrimary){const b=DRAFT.get(prim.id)||await Store.images.get(state.userId,prim.id);if(b)it.cover=await coverOf(b)}
 it.imgs.forEach(m=>{delete m._c});it.updated=Date.now();
 EXT.beforeSave.forEach(fn=>{try{fn(it,fresh)}catch(e){console.error(e)}});
 if(!await putItems([it])){
  if(prev){state.items=state.items.map(x=>x.id===it.id?prev:x);recordPut([prev])}else{recordDel([it]);state.items=state.items.filter(x=>x.id!==it.id)}
  return null;
 }
 /* les photos retirées ne sont effacées qu'une fois la fiche enregistrée sans elles */
 const ids=new Set(it.imgs.map(m=>m.id)),gone=(draft._origImgs||[]).filter(id=>!ids.has(id));
 it.imgs.forEach(m=>DRAFT.delete(m.id));
 if(gone.length){gone.forEach(forgetImg);Store.images.bulkDelete(state.userId,gone).catch(e=>console.warn('photos retirées',e))}
 return{it,fresh};
}
/* fiche suivante d'une même série de saisie : ce qui change rarement est repris */
function nextForm(it){openForm(null,Object.fromEntries(['type','status','country','issuer','currency','ruler','dynasty','storage'].map(k=>[k,it[k]])))}
Object.assign(ACT_FORM,{
 saveNext:()=>saveItem(true),
 formCancel:()=>{draftDrop();closeModal()},
 formFull:()=>{collectForm();state.settings.formFull=!state.settings.formFull;savePrefs();renderForm()},
 draftUse:()=>{const d=FORM_DR&&FORM_DR.d;if(!d)return;FORM_DR=null;formDraft=Object.assign(formDraft,clone(d));renderForm()},
 draftNo:()=>{draftDrop();renderForm()},
});
function afterSave(it,fresh,next){
 if(next){nextForm(it);return}
 if(fresh&&it.status!=='wish'&&typeof offerWishMatch==='function')setTimeout(()=>offerWishMatch(it),250);
}

/* ---------- moteur image : chargement, recadrage, rotation, compression ---------- */
const IMG_FULL=1600,IMG_THUMB=420,IMG_SRC_MAX=2400;
const loadImage=src=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=src});
function toCanvas(im,max=IMG_SRC_MAX){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,k=Math.min(1,max/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
async function fileToCanvas(file){const url=URL.createObjectURL(file);try{return toCanvas(await loadImage(url))}finally{URL.revokeObjectURL(url)}}
function encode(c,alpha){if(alpha){const w=c.toDataURL('image/webp',.86);return w.startsWith('data:image/webp')?w:c.toDataURL('image/png')}
 const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);x.drawImage(c,0,0);return o.toDataURL('image/jpeg',.85)}
function scaled(c,max){const k=Math.min(1,max/Math.max(c.width,c.height));if(k===1)return c;const o=document.createElement('canvas');o.width=Math.round(c.width*k);o.height=Math.round(c.height*k);const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,o.width,o.height);return o}
const crop={src:null,side:null,rot:0,fine:0,ar:2,shape:'none',zoom:1,ox:0,oy:0,drag:null};
const cropAngle=()=>crop.rot+crop.fine;
/* cadre de découpe dans le canevas S×S : carré, sauf pour un billet (largeur/hauteur = crop.ar) */
const cropFrame=S=>crop.shape!=='rect'?[S,S]:crop.ar>=1?[S,S/crop.ar]:[S*crop.ar,S];
function openCropper(side,srcCanvas,opt={}){
 Object.assign(crop,{src:srcCanvas,idx:side,done:opt.done||null,rot:0,fine:0,ar:noteRatio(formDraft,srcCanvas),shape:formDraft&&formDraft.type==='note'?'rect':'circle',zoom:1,ox:0,oy:0,drag:null,link:opt.link||null});
 const L=!!opt.link;if(L&&opt.init&&typeof nmcInit==='function')nmcInit(opt.init,840);
 const found=!L&&opt.detect!==false&&typeof autoFrame==='function'&&autoFrame();
 openModal2(`<div class="mhead"><div><h2>Cadrer l’image</h2><p class="muted small" id="cropHint">${L?'Photo Numista : le cadre masque le fond à l’affichage, l’image reste sur numista.com. « Image entière » retire le cadre.':found?`${ic('check',13)} ${formDraft&&formDraft.type==='note'?'Billet détecté':'Pièce détectée'} et cadrée automatiquement : ajustez si besoin.`:`Faites glisser pour centrer ${formDraft&&formDraft.type==='note'?'le billet':'la pièce'}, molette ou curseur pour zoomer.`}</p></div><button class="x" data-act="close2" aria-label="Fermer">${ic('x',22)}</button></div>
 <div class="cropwrap"><canvas id="cropc" width="840" height="840"></canvas></div>
 <div class="actions" style="justify-content:center;margin-top:14px"><div class="seg" id="cropShape">${[['none','Image entière'],['rect','Billet'],['square','Carré'],['circle','Cercle']].map(([v,l])=>`<button data-act="cropShape" data-v="${v}" class="${crop.shape===v?'on':''}">${l}</button>`).join('')}</div>
 ${L?'':`<button class="btn sm" data-act="cropAuto" title="Détecter ${formDraft&&formDraft.type==='note'?'le billet':'la pièce'} et cadrer">${ic('target',16)} Auto</button><button class="btn sm" data-act="cropRot" data-d="-90" title="Pivoter à gauche">${ic('rotl',16)}</button><button class="btn sm" data-act="cropRot" data-d="90" title="Pivoter à droite">${ic('rotr',16)}</button>`}
 <label class="chk small" style="min-width:180px">Zoom <input type="range" min="1" max="8" step="0.01" value="${crop.zoom}" data-in="cropzoom" id="cropz"></label>
 ${L?'':`<label class="chk small" style="min-width:180px">Redresser <input type="range" min="-10" max="10" step="0.1" value="0" data-in="cropfine" id="cropf"></label>`}
 <label class="chk small" id="cropArL" style="min-width:180px">Format <input type="range" min="0.4" max="3" step="0.01" value="${crop.ar}" data-in="cropar"></label></div>
 <div class="actions end"><button class="btn" data-act="close2">Annuler</button><button class="btn primary" data-act="cropApply">${ic('check',16)} Appliquer</button></div>`);
 const c=$('#cropc');
 c.addEventListener('pointerdown',e=>{if(crop.shape==='none')return;c.setPointerCapture(e.pointerId);crop.drag={x:e.clientX,y:e.clientY,ox:crop.ox,oy:crop.oy}});
 c.addEventListener('pointermove',e=>{if(!crop.drag)return;const k=c.width/c.clientWidth;crop.ox=crop.drag.ox+(e.clientX-crop.drag.x)*k;crop.oy=crop.drag.oy+(e.clientY-crop.drag.y)*k;drawCrop()});
 c.addEventListener('pointerup',()=>crop.drag=null);c.addEventListener('pointercancel',()=>crop.drag=null);
 c.addEventListener('wheel',e=>{if(crop.shape==='none')return;e.preventDefault();crop.zoom=Math.min(8,Math.max(1,crop.zoom*(e.deltaY<0?1.08:1/1.08)));$('#cropz').value=crop.zoom;drawCrop()},{passive:false});
 drawCrop();
}
function cropGeom(S){
 const s=crop.src,rw=crop.rot%180?s.height:s.width,rh=crop.rot%180?s.width:s.height,[fw,fh]=cropFrame(S);
 const sc=crop.shape==='none'?Math.min(S/rw,S/rh):Math.max(fw/rw,fh/rh)*crop.zoom;
 if(crop.shape==='none'){crop.ox=0;crop.oy=0}else{const mx=Math.max(0,(rw*sc-fw)/2),my=Math.max(0,(rh*sc-fh)/2);crop.ox=Math.max(-mx,Math.min(mx,crop.ox));crop.oy=Math.max(-my,Math.min(my,crop.oy))}
 return{rw,rh,sc,fw,fh};
}
function paint(x,W,H,sc,f=1){x.save();x.translate(W/2+crop.ox*f,H/2+crop.oy*f);x.rotate(cropAngle()*Math.PI/180);x.scale(sc,sc);x.drawImage(crop.src,-crop.src.width/2,-crop.src.height/2);x.restore()}
function drawCrop(){
 const c=$('#cropc');if(!c)return;const S=c.width,x=c.getContext('2d');x.clearRect(0,0,S,S);
 const{sc,fw,fh}=cropGeom(S),fx=(S-fw)/2,fy=(S-fh)/2;x.imageSmoothingQuality='high';paint(x,S,S,sc);
 if(crop.shape==='rect'){x.save();x.fillStyle='rgba(0,0,0,.6)';x.beginPath();x.rect(0,0,S,S);x.rect(fx,fy,fw,fh);x.fill('evenodd');x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3;x.strokeRect(fx+1.5,fy+1.5,fw-3,fh-3);x.restore()}
 if(crop.shape==='circle'){x.save();x.fillStyle='rgba(0,0,0,.6)';x.beginPath();x.rect(0,0,S,S);x.arc(S/2,S/2,S/2-3,0,Math.PI*2,true);x.fill('evenodd');x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3;x.beginPath();x.arc(S/2,S/2,S/2-3,0,Math.PI*2);x.stroke();x.restore()}
 if(crop.shape!=='none'){x.save();x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=1;for(const t of[1/3,2/3]){x.beginPath();x.moveTo(fx+fw*t,fy);x.lineTo(fx+fw*t,fy+fh);x.moveTo(fx,fy+fh*t);x.lineTo(fx+fw,fy+fh*t);x.stroke()}x.restore()}
 const al=$('#cropArL');if(al)al.style.display=crop.shape==='rect'?'':'none';
 $$('#cropShape button').forEach(b=>b.classList.toggle('on',b.dataset.v===crop.shape));
}
function exportCrop(){
 const S=$('#cropc').width,{rw,rh,sc,fw,fh}=cropGeom(S);const out=document.createElement('canvas'),x=out.getContext('2d');x.imageSmoothingQuality='high';
 if(crop.shape==='none'){const k=Math.min(1,IMG_FULL/Math.max(rw,rh));out.width=Math.round(rw*k);out.height=Math.round(rh*k);x.translate(out.width/2,out.height/2);x.rotate(cropAngle()*Math.PI/180);x.scale(k,k);x.drawImage(crop.src,-crop.src.width/2,-crop.src.height/2)}
 else{const big=Math.max(fw,fh),N=Math.max(64,Math.round(Math.min(IMG_FULL,big/sc))),f=N/big;out.width=Math.round(fw*f);out.height=Math.round(fh*f);x.imageSmoothingQuality='high';
  if(crop.shape==='circle'){x.beginPath();x.arc(N/2,N/2,N/2,0,Math.PI*2);x.clip()}
  paint(x,out.width,out.height,sc*f,f)}
  return packCanvas(out,crop.shape==='circle');
}
const canvasBlob=(c,type,q)=>new Promise(res=>{try{c.toBlob(res,type,q)}catch(e){toast('Image impossible à produire : une photo affichée depuis Numista ne peut pas être reprise');res(null)}});
async function packCanvas(c,alpha){
 const f=scaled(c,IMG_FULL);let src=f;
 if(!alpha){src=document.createElement('canvas');src.width=f.width;src.height=f.height;const x=src.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,src.width,src.height);x.drawImage(f,0,0)}
 let blob=await canvasBlob(src,alpha?'image/webp':'image/jpeg',.86);
 if(!blob||(alpha&&blob.type!=='image/webp'))blob=await canvasBlob(src,'image/png');
 return{blob,cover:coverEnc(scaled(f,COVER_MAX))};
}
const roleLabel=(it,r)=>r==='front'?(it.type==='note'?'Recto':'Avers'):r==='back'?(it.type==='note'?'Verso':'Revers'):'Autre';
/* x.own : la photo de l'utilisateur remplace une image Numista (le crédit part avec elle) ; x.src/x.cr : origine et crédit */
function pushDraftImage(r,idx,x={}){
 const it=formDraft,id='im_'+uid();DRAFT.set(id,r.blob);IMGURL.set(id,URL.createObjectURL(r.blob));
 if(idx!=null&&it.imgs[idx]){const o={...it.imgs[idx],id,_c:r.cover};if(x.own){delete o.src;delete o.cr;delete o.url}it.imgs[idx]=o;return id}
 const role=x.role||(!it.imgs.some(m=>m.role==='front')?'front':!it.imgs.some(m=>m.role==='back')?'back':'other');
 it.imgs.push({id,role,_c:r.cover,...(x.src?{src:x.src,cr:x.cr||''}:{})});return id;
}
async function addImageFiles(files){
 collectForm();
 for(const f of files){try{pushDraftImage(await packCanvas(await fileToCanvas(f),false))}catch(e){toast('Image illisible : '+f.name)}}
 renderForm();
}
function galleryHTML(it){
 const imgs=it.imgs||[],note=it.type==='note';
 const face=r=>{const i=imgs.findIndex(m=>m.role===r),m=imgs[i],lab=roleLabel(it,r);
  if(!m)return `<div class="gface empty"><span class="gflab">${lab}</span>${ic(note?'note':'coin',30)}<div class="gfadd"><button type="button" class="btn sm primary" data-act="camOpen" data-face="${r}">${ic('camera',14)} Photographier</button><label class="btn sm">${ic('image',14)} Importer<input type="file" accept="image/*" hidden data-ch="photoFace" data-face="${r}"></label></div></div>`;
  return `<div class="gface${m.src==='numista'?' nm':''}"><img src="${esc(imgSync(m.id))}" alt="${lab}"><span class="gflab">${lab}</span>${m.src==='numista'?`<span class="nmbadge" title="${esc(m.cr||'Photo du catalogue Numista')}">Numista</span>`:''}
  <div class="gfbar">${m.src==='numista'?`<button type="button" class="btn sm primary" data-act="photoRepl" data-i="${i}">${ic('camera',14)} Ma photo</button>`:`<button type="button" class="gbtn" data-act="photoRepl" data-i="${i}" title="Remplacer" aria-label="Remplacer">${ic('camera',15)}</button>`}<button type="button" class="gbtn" data-act="recrop" data-i="${i}" title="${m.url?'Cadrer (retirer le fond)':'Cadrer / pivoter'}" aria-label="Cadrer">${ic('crop',15)}</button><button type="button" class="gbtn" data-act="rmphoto" data-i="${i}" title="Retirer" aria-label="Retirer">${ic('trash',15)}</button></div></div>`};
 const rest=imgs.map((m,i)=>[m,i]).filter(([m])=>m.role!=='front'&&m.role!=='back');
 const swap=imgs.some(m=>m.role==='front')||imgs.some(m=>m.role==='back');
 return `<div class="gfaces">${face('front')}${swap?`<button type="button" class="gswap" data-act="imgSwap" title="Inverser ${roleLabel(it,'front').toLowerCase()} et ${roleLabel(it,'back').toLowerCase()}" aria-label="Inverser les faces">${ic('repeat',15)}</button>`:'<span></span>'}${face('back')}</div>
 <div class="gmore">${rest.map(([m,i])=>`<div class="gthumb"><img src="${esc(imgSync(m.id))}" alt=""><input data-ch="imgCap" data-i="${i}" value="${esc(m.cap||'')}" placeholder="Tranche, facture…" aria-label="Légende"><div class="gtbar"><select data-ch="imgRole" data-i="${i}" aria-label="Rôle">${['front','back','other'].map(r=>`<option value="${r}" ${m.role===r?'selected':''}>${roleLabel(it,r)}</option>`).join('')}</select><button type="button" class="gbtn" data-act="recrop" data-i="${i}" title="Cadrer" aria-label="Cadrer">${ic('crop',14)}</button><button type="button" class="gbtn" data-act="rmphoto" data-i="${i}" title="Retirer" aria-label="Retirer">${ic('trash',14)}</button></div></div>`).join('')}
 <label class="gadd" title="Tranche, détail, certificat…">${ic('plus',16)} Autres photos<input type="file" accept="image/*" multiple hidden data-ch="photo"></label>
 ${it.numista&&Integrations.numista.ready()&&['front','back'].some(r=>!imgs.some(m=>m.role===r))?`<button type="button" class="gadd nm" data-act="nmPics">${ic('image',15)} Photos Numista</button>`:''}</div>`;
}
