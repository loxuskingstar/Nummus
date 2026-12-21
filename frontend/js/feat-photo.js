'use strict';
/* =====================================================================
   Photos : détection de la pièce ou du billet (cadrage automatique), photos du catalogue Numista par défaut
   (avec crédit, remplaçables d'un geste) et prise de vue en direct au téléphone
   ===================================================================== */

/* ---------- détection : l'objet se distingue du fond, estimé sur le pourtour de l'image ---------- */
function detectObj(src,note){
 const sw=src.videoWidth||src.width,sh=src.videoHeight||src.height;if(!sw||!sh)return null;
 const k=Math.min(1,160/Math.max(sw,sh)),w=Math.max(8,Math.round(sw*k)),h=Math.max(8,Math.round(sh*k)),n=w*h;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,w,h);
 const d=x.getImageData(0,0,w,h).data,b=Math.max(1,Math.round(Math.min(w,h)*.04)),R=[],G=[],B=[];
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){if(y>=b&&y<h-b&&i>=b&&i<w-b)continue;const o=(y*w+i)*4;R.push(d[o]);G.push(d[o+1]);B.push(d[o+2])}
 const med=a=>{a.sort((p,q)=>p-q);return a[a.length>>1]},br=med(R),bgr=med(G),bb=med(B),dist=new Uint8Array(n),hist=new Uint32Array(256);
 for(let i=0;i<n;i++){const o=i*4,v=Math.min(255,Math.round((Math.abs(d[o]-br)+Math.abs(d[o+1]-bgr)+Math.abs(d[o+2]-bb))/3));dist[i]=v;hist[v]++}
 /* seuil d'Otsu, jamais sous 14 : un fond légèrement bruité ne doit pas passer pour l'objet */
 let sum=0,sB=0,wB=0,best=0,th=14;for(let t=0;t<256;t++)sum+=t*hist[t];
 for(let t=0;t<256;t++){wB+=hist[t];if(!wB)continue;const wF=n-wB;if(!wF)break;sB+=t*hist[t];const v=wB*wF*(sB/wB-(sum-sB)/wF)**2;if(v>best){best=v;th=t}}
 th=Math.max(14,th);
 /* masque dilaté d'un pixel : relie les morceaux d'une pièce claire sur fond clair */
 const m0=new Uint8Array(n),m=new Uint8Array(n);for(let i=0;i<n;i++)m0[i]=dist[i]>th?1:0;
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){const p=y*w+i;m[p]=m0[p]||(i>0&&m0[p-1])||(i<w-1&&m0[p+1])||(y>0&&m0[p-w])||(y<h-1&&m0[p+w])?1:0}
 /* plus grande composante connexe */
 const lab=new Uint8Array(n),st=new Int32Array(n);let bestA=0,box=null;
 for(let s=0;s<n;s++){if(!m[s]||lab[s])continue;let top=0,a=0,x0=w,x1=0,y0=h,y1=0;st[top++]=s;lab[s]=1;
  while(top){const p=st[--top],px=p%w,py=(p-px)/w;a++;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py;
   for(const q of[px>0?p-1:-1,px<w-1?p+1:-1,py>0?p-w:-1,py<h-1?p+w:-1])if(q>=0&&m[q]&&!lab[q]){lab[q]=1;st[top++]=q}}
  if(a>bestA){bestA=a;box=[x0,y0,x1,y1]}}
 if(!box)return null;
 const[x0,y0,x1,y1]=box,bw=x1-x0+1,bh=y1-y0+1,f=bestA/n,fill=bestA/(bw*bh);
 if(f<.02||f>.97)return null;
 if(note?fill<.6:(bw/bh<.7||bw/bh>1.43||fill<.3))return null;
 return{x:x0/k,y:y0/k,w:bw/k,h:bh/k};
}
/* cadre le recadreur sur l'objet détecté ; faux si rien de net */
function autoFrame(){
 const s=crop.src;if(!s)return false;const note=crop.shape==='rect'||(formDraft&&formDraft.type==='note'&&crop.shape!=='circle'&&crop.shape!=='square');
 let o;try{o=detectObj(s,note)}catch(e){return false}if(!o)return false;
 const c=$('#cropc'),S=c?c.width:840;crop.rot=0;crop.fine=0;
 if(note){crop.shape='rect';crop.ar=Math.max(.4,Math.min(3,o.w/o.h))}else if(crop.shape!=='square')crop.shape='circle';
 const[fw,fh]=cropFrame(S),base=Math.max(fw/s.width,fh/s.height),want=note?Math.min(fw/o.w,fh/o.h)*.98:S/(Math.max(o.w,o.h)*1.03);
 crop.zoom=Math.max(1,Math.min(8,want/base));const sc=base*crop.zoom;
 crop.ox=-(o.x+o.w/2-s.width/2)*sc;crop.oy=-(o.y+o.h/2-s.height/2)*sc;
 const f=$('#cropf'),a=$('[data-in=cropar]');if(f)f.value=0;if(a)a.value=crop.ar;
 return true;
}

/* ---------- photos du catalogue Numista ---------- */
const nmPicsOn=()=>state.settings.numista.pics!==false;
const nmThumb=u=>CONFIG.storage==='rest'?CONFIG.api.baseUrl+'/numista-image?u='+encodeURIComponent(u):u;
/* types trouvés : ceux dont les années couvrent le millésime de la fiche en premier (leur photo est la bonne) */
function nmRank(types,it){
 if(!hasYear(it))return types;const y=+it.year;
 types.forEach(t=>{t._fit=!isEmpty(t.min_year)&&+t.min_year<=y&&y<=+(isEmpty(t.max_year)?t.min_year:t.max_year)});
 return[...types.filter(t=>t._fit),...types.filter(t=>!t._fit)];
}
async function blobCanvas(b){const u=URL.createObjectURL(b);try{return toCanvas(await loadImage(u))}finally{URL.revokeObjectURL(u)}}
/* adresse d'image d'une face : selon les réponses, « picture », « picture_url », « image » ou à défaut la miniature ;
   une adresse relative ou en http est ramenée à https://…numista.com */
function nmPicUrl(s){
 if(!s)return'';let u=typeof s==='string'?s:s.picture||s.picture_url||s.image||s.photo||s.thumbnail||'';
 if(u&&typeof u==='object')u=u.url||u.original||u.large||'';u=String(u||'').trim();
 if(u.startsWith('//'))u='https:'+u;else if(u.startsWith('/'))u='https://en.numista.com'+u;else u=u.replace(/^http:\/\//i,'https://');
 return /^https:\/\/([a-z0-9-]+\.)*numista\.com\//i.test(u)?u:'';
}
/* la fiche du type n'a pas d'image : les résultats de recherche portent souvent obverse_thumbnail / reverse_thumbnail */
async function nmSearchPics(type){
 try{const N=Integrations.numista,c=N.isNote(type)?'banknote':'coin',r=await N.req(`/types?q=${encodeURIComponent(type.title||'')}&category=${c}&count=50&lang=fr`);
  const t=(r.types||[]).find(x=>String(x.id)===String(type.id));return t?{o:nmPicUrl(t.obverse_thumbnail),r:nmPicUrl(t.reverse_thumbnail)}:null}catch(e){return null}
}
/* avers et revers du type, seulement pour les faces encore sans photo. Renvoie le nombre ajouté, -1 si Numista n'a aucune image */
async function nmPictures(type,it,force){
 if(!type||(!force&&!nmPicsOn()))return 0;const N=Integrations.numista,o=type.obverse,r=type.reverse;
 let po=nmPicUrl(o)||nmPicUrl(type.obverse_picture)||nmPicUrl(type.obverse_thumbnail),pr=nmPicUrl(r)||nmPicUrl(type.reverse_picture)||nmPicUrl(type.reverse_thumbnail);
 if(!po&&!pr){const s=await nmSearchPics(type);if(s){po=s.o;pr=s.r}}
 if(!po&&!pr){console.info('Numista : aucune image dans la réponse du type',type.id,{obverse:o,reverse:r,keys:Object.keys(type)});return -1}
 if(pr===po)pr='';
 const want=[['front',po,o],['back',pr,r]].filter(([role,u])=>u&&!it.imgs.some(m=>m.role===role));
 if(!want.length)return 0;
 const got=[];
 let why='';const linked=[];
 for(const[role,u,s]of want){
  if(!NMDL.blocked){try{got.push([role,s,await packCanvas(await blobCanvas(await N.picture(u)),false)]);continue}catch(e){why=e.message;console.info('photo Numista non téléchargée, affichage depuis numista.com',u,e.message);if(/403|refus|indisponible/i.test(why))NMDL.blocked=true}}
  /* Numista (Cloudflare) refuse les téléchargements hors navigateur : la photo est alors affichée depuis numista.com */
  try{await loadImage(u);linked.push([role,s,u])}catch(e){console.warn('photo Numista illisible',u)}
 }
 if(formDraft!==it)return 0;
 if(!got.length&&!linked.length){toast('Photos Numista inaccessibles'+(why?` : ${why}`:''));return 0}
 collectForm();got.forEach(([role,s,p])=>pushDraftImage(p,null,{role,src:'numista',cr:N.credit(s)}));
 linked.forEach(([role,s,u])=>{const id='nmw_'+uid();IMGURL.set(id,u);it.imgs.push({id,role,src:'numista',url:u,cr:N.credit(s),_c:u})});got.push(...linked);
 const a=it.imgs,i=a.findIndex(m=>m.role==='front');if(i>0)a.unshift(a.splice(i,1)[0]);
 renderForm();toast(`${got.length>1?(it.type==='note'?'Recto et verso':'Avers et revers'):roleLabel(it,got[0][0])} : photo Numista ajoutée, remplacez-la par la vôtre quand vous voulez`);
 return got.length;
}
ACT.nmPics=async()=>{
 collectForm();const it=formDraft,n=nmNum(it&&it.numista);if(!n)return;
 if(!Integrations.numista.ready()){toast('Ajoutez votre clé API Numista dans Réglages > Intégrations');return}
 toast('Récupération des photos Numista…');
 try{const k=await nmPictures(await Integrations.numista.getType(n),it,true);if(formDraft!==it)return;
  if(k<0)toast(`Numista ne fournit aucune photo pour le N# ${n} : ajoutez la vôtre`);else if(!k)toast('Les deux faces ont déjà une photo')}
 catch(e){toast('Numista indisponible ('+e.message+')')}
};

/* ---------- N# Numista en tête du formulaire : coller le numéro ou l'adresse de la page suffit ---------- */
/* « 201686 », « N# 201686 », « https://fr.numista.com/catalogue/note201686.html », « https://en.numista.com/201686 » → 201686 */
function nmNum(v){
 const s=String(v??'').trim();if(!s)return'';
 const m=s.match(/numista\.com\/(?:catalogue\/[a-z_-]*?)?(\d{1,8})(?:\.html)?(?:[/?#]|$)/i)||s.match(/^(?:N\s*°?\s*#?|#)?\s*(\d{1,8})$/i);
 return m?m[1]:'';
}
const NMQ={last:''},NMDL={blocked:false};
function nmAuto(t){
 const n=nmNum(t.value);if(!n){if(t.value.trim())toast('N# Numista non reconnu : collez le numéro ou l’adresse de la page');return}
 t.value=n;if(NMQ.last===n&&formDraft&&formDraft.numista===n)return;NMQ.last=n;ACT.numista();
}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='f_nm'){e.preventDefault();nmAuto(e.target)}});
document.addEventListener('paste',e=>{if(e.target.id==='f_nm')setTimeout(()=>nmAuto(e.target),0)});
CH.nmNum=t=>{if(nmNum(t.value)&&nmNum(t.value)!==NMQ.last)nmAuto(t)};
ACT.nmPicsToggle=t=>{state.settings.numista.pics=t.checked;savePrefs()};

/* ---------- prise de vue ---------- */
const CAM={stream:null,t:null,box:null,chain:false};
const camOk=()=>!!(window.isSecureContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
function camStop(){if(CAM.stream)CAM.stream.getTracks().forEach(t=>t.stop());CAM.stream=null;clearTimeout(CAM.tm)}
/* première face sans photo personnelle */
const camNext=it=>['front','back'].find(r=>{const m=it.imgs.find(x=>x.role===r);return!m||m.src==='numista'})||'front';
/* range la photo : remplace l'image Numista de la face, sinon prend la place et l'ancienne passe en « Autre » */
function photoPlace(r,t){
 if(!formDraft)return;collectForm();const it=formDraft,a=it.imgs;
 let i=t.idx!=null&&a[t.idx]?t.idx:a.findIndex(m=>m.role===t.face);
 if(i>=0&&(t.idx!=null||a[i].src==='numista'))pushDraftImage(r,i,{own:true});
 else{if(i>=0)a[i].role='other';pushDraftImage(r,null,{role:t.face});if(t.face==='front')a.unshift(a.pop())}
 renderForm();
 if(CAM.chain&&t.face==='front'&&camNext(it)==='back'&&camOk()){toast('Au tour du revers');camOpen({face:'back'},true)}else CAM.chain=false;
}
function pickPhoto(t){
 const f=document.createElement('input');f.type='file';f.accept='image/*';
 f.onchange=async()=>{const x=f.files[0];if(!x)return;try{openCropper(null,await fileToCanvas(x),{done:r=>photoPlace(r,t)})}catch(e){toast('Image illisible')}};
 f.click();
}
function camOpen(t,chain){
 if(!formDraft)return;CAM.chain=!!chain;CAM.t=t;
 if(!camOk()){pickPhoto(t);return}                                   // HTTP sur le réseau local : le téléphone propose appareil photo ou galerie
 const note=formDraft.type==='note',lab=r=>roleLabel(formDraft,r);
 openModal2(`<div class="mhead"><div><h2>${t.idx!=null?`Remplacer : ${esc(lab(formDraft.imgs[t.idx].role))}`:'Photographier'}</h2><p class="muted small" id="camh" role="status">Posez ${note?'le billet':'la pièce'} sur un fond uni et bien éclairé.</p></div><button class="x" data-act="close2" aria-label="Fermer">${ic('x',22)}</button></div>
 ${t.idx==null?`<div class="seg" style="margin-bottom:10px">${['front','back'].map(r=>`<button data-act="camFace" data-v="${r}" class="${t.face===r?'on':''}">${lab(r)}</button>`).join('')}</div>`:''}
 <div class="cambox"><video id="camv" playsinline muted autoplay></video><canvas id="camo"></canvas></div>
 <div class="camctl"><label class="btn sm">${ic('image',15)} Fichier<input type="file" accept="image/*" hidden data-ch="camFile"></label><button class="camshot" data-act="camShot" aria-label="Prendre la photo"></button><span></span></div>`);
 navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false}).then(async s=>{
  const v=$('#camv');if(!v){s.getTracks().forEach(x=>x.stop());return}
  CAM.stream=s;v.srcObject=s;try{await v.play()}catch(e){}CAM.box=null;camTick();
 }).catch(e=>{const h=$('#camh');if(h)h.textContent=e.name==='NotAllowedError'?'Accès à l’appareil photo refusé : autorisez-le, ou choisissez un fichier.':'Appareil photo indisponible : choisissez un fichier.'});
}
/* détection en direct, quelques fois par seconde : contour vert quand l'objet est net */
function camTick(){
 const v=$('#camv'),o=$('#camo');if(!v||!o||!CAM.stream){camStop();return}  // fenêtre fermée : on libère l'appareil photo
 if(v.videoWidth){
  const k=Math.min(1,640/v.videoWidth);o.width=Math.round(v.videoWidth*k);o.height=Math.round(v.videoHeight*k);
  const note=formDraft&&formDraft.type==='note';let b=null;try{b=detectObj(v,note)}catch(e){}
  if(b){const p=CAM.box;CAM.box=p?{x:p.x*.5+b.x*.5,y:p.y*.5+b.y*.5,w:p.w*.5+b.w*.5,h:p.h*.5+b.h*.5}:b}else CAM.box=null;
  const x=o.getContext('2d'),W=o.width,H=o.height;x.clearRect(0,0,W,H);x.lineWidth=Math.max(2,W/200);
  if(CAM.box){const q=CAM.box;x.strokeStyle='#4ade80';x.setLineDash([]);x.beginPath();
   if(note)x.rect(q.x*k,q.y*k,q.w*k,q.h*k);else x.arc((q.x+q.w/2)*k,(q.y+q.h/2)*k,Math.max(q.w,q.h)/2*k,0,Math.PI*2);x.stroke()}
  else{x.strokeStyle='rgba(255,255,255,.7)';x.setLineDash([10,8]);x.beginPath();if(note){const w=W*.8,h=Math.min(H*.8,w/2);x.rect((W-w)/2,(H-h)/2,w,h)}else x.arc(W/2,H/2,Math.min(W,H)*.36,0,Math.PI*2);x.stroke()}
  const h=$('#camh');if(h)h.textContent=CAM.box?`${note?'Billet':'Pièce'} détecté${note?'':'e'} : prenez la photo.`:`Posez ${note?'le billet':'la pièce'} sur un fond uni et bien éclairé.`;
 }
 CAM.tm=setTimeout(camTick,280);
}
Object.assign(ACT,{
 camOpen:t=>{collectForm();const f=t&&t.dataset&&t.dataset.face;camOpen({face:f||camNext(formDraft)},!f||f==='front')},
 imgSwap:()=>{collectForm();formDraft.imgs.forEach(m=>{if(m.role==='front')m.role='back';else if(m.role==='back')m.role='front'});const a=formDraft.imgs,i=a.findIndex(m=>m.role==='front');if(i>0)a.unshift(a.splice(i,1)[0]);renderForm()},
 photoRepl:t=>{collectForm();const i=+t.dataset.i,m=formDraft.imgs[i];if(m)camOpen({idx:i,face:m.role})},
 camFace:t=>{CAM.t={face:t.dataset.v};$$('[data-act=camFace]').forEach(b=>b.classList.toggle('on',b===t))},
 camShot:()=>{const v=$('#camv');if(!v||!v.videoWidth){toast('L’appareil photo n’est pas prêt');return}
  const c=document.createElement('canvas'),k=Math.min(1,IMG_SRC_MAX/Math.max(v.videoWidth,v.videoHeight));c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);
  const t=CAM.t;camStop();closeModal2();openCropper(null,c,{done:r=>photoPlace(r,t)})},
});
CH.photoFace=async e=>{const f=e.files[0],face=e.dataset.face;e.value='';if(!f)return;collectForm();try{openCropper(null,await fileToCanvas(f),{done:r=>photoPlace(r,{face})})}catch(x){toast('Image illisible')}};
CH.camFile=async e=>{const f=e.files[0];e.value='';if(!f)return;const t=CAM.t;camStop();closeModal2();try{openCropper(null,await fileToCanvas(f),{done:r=>photoPlace(r,t)})}catch(x){toast('Image illisible')}};

/* crédit des photos Numista dans la visionneuse */
EXT.lightbox.push({bar:m=>m&&m.src==='numista'?`<span class="muted small lbcr" title="${esc(m.cr||'')}">Photo Numista${m.cr?' · '+esc(m.cr):''}</span>`:''});

/* ---------- cadre des photos Numista liées ----------
   Numista n’autorise pas la lecture des pixels (pas de CORS) : le cadre est rangé dans l’adresse
   (#nmc=forme,x,y,l,h en fractions de l’image) et appliqué à l’affichage par clip-path + transform. */
const NMC_RE=/#nmc=([cqr]),([\d.]+),([\d.]+),([\d.]+),([\d.]+)$/;
function nmcParse(u){u=String(u||'');const m=u.match(NMC_RE);if(!m)return{base:u.replace(/#.*$/,''),c:null};
 const[x,y,w,h]=m.slice(2).map(Number);return{base:u.slice(0,m.index),c:w>0&&h>0&&w<=1.5&&h<=1.5?{s:m[1],x,y,w,h}:null}}
const nmcUrl=(base,c)=>c?`${base}#nmc=${c.s},${[c.x,c.y,c.w,c.h].map(v=>Math.max(0,+v).toFixed(4)).join(',')}`:base;
/* clip-path du cadre, en px de l’image (largeur W, hauteur H) */
const nmcClip=(c,W,H)=>{const r=v=>v.toFixed(2)+'px',x=c.x*W,y=c.y*H,w=c.w*W,h=c.h*H;return c.s==='c'?`ellipse(${r(w/2)} ${r(h/2)} at ${r(x+w/2)} ${r(y+h/2)})`:`inset(${r(y)} ${r(W-x-w)} ${r(H-y-h)} ${r(x)})`};
/* image de partage : la photo Numista cadrée devient un canevas découpé (fond transparent autour d’un cercle) */
function nmcCanvas(im,u){
 const c=nmcParse(u).c;if(!c)return im;const W=im.naturalWidth,H=im.naturalHeight,w=Math.max(1,Math.round(c.w*W)),h=Math.max(1,Math.round(c.h*H));
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');
 if(c.s==='c'){x.beginPath();x.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);x.clip()}
 x.drawImage(im,-c.x*W,-c.y*H,W,H);cv.naturalWidth=w;cv.naturalHeight=h;return cv;
}
/* cadre courant du recadreur -> fractions de l’image ; null pour « Image entière » */
function nmcFromCrop(){
 if(crop.shape==='none')return null;
 const S=$('#cropc').width,{sc,fw,fh}=cropGeom(S),W=crop.src.width,H=crop.src.height;
 return{s:crop.shape==='circle'?'c':crop.shape==='square'?'q':'r',x:((-fw/2-crop.ox)/sc+W/2)/W,y:((-fh/2-crop.oy)/sc+H/2)/H,w:fw/sc/W,h:fh/sc/H};
}
/* l’inverse : replace le recadreur sur un cadre enregistré */
function nmcInit(c,S){
 const W=crop.src.width,H=crop.src.height;crop.rot=0;crop.fine=0;
 crop.shape=c.s==='c'?'circle':c.s==='q'?'square':'rect';if(c.s==='r')crop.ar=Math.max(.4,Math.min(3,c.w*W/(c.h*H)));
 const[fw,fh]=cropFrame(S),base=Math.max(fw/W,fh/H);crop.zoom=Math.max(1,Math.min(8,fw/(c.w*W)/base));const sc=base*crop.zoom;
 crop.ox=-((c.x+c.w/2)*W-W/2)*sc;crop.oy=-((c.y+c.h/2)*H-H/2)*sc;
}
const _recrop=ACT.recrop;
ACT.recrop=async t=>{collectForm();const i=+t.dataset.i,m=formDraft.imgs[i];if(!m||!m.url)return _recrop(t);
 const p=nmcParse(m.url);let im;try{im=await loadImage(p.base)}catch(e){toast('Photo Numista injoignable');return}
 openCropper(i,toCanvas(im),{init:p.c,link:c=>{m.url=nmcUrl(p.base,c);IMGURL.set(m.id,m.url);m._c=m.url;renderForm()}})};
/* affichage : toute <img> dont l’adresse porte #nmc= est recadrée (sauf visionneuse et lecture, qui gardent l’image entière) */
const NMC_SKIP='#lbimg,#lximg,.lxspot';
function nmcFit(im){
 if(!im.isConnected){if(nmcRO)nmcRO.unobserve(im);return}
 const p=nmcParse(im.getAttribute('src'));
 if(!p.c||im.matches(NMC_SKIP)){if(im.dataset.nmc){im.style.transform=im.style.clipPath=im.style.transformOrigin='';delete im.dataset.nmc}return}
 const W=im.clientWidth,H=im.clientHeight,Nw=im.naturalWidth,Nh=im.naturalHeight;if(!W||!H||!Nw||!Nh)return;
 const fit=getComputedStyle(im).objectFit;let kx=W/Nw,ky=H/Nh;
 if(fit!=='fill'){let k=fit==='cover'?Math.max(kx,ky):fit==='none'?1:Math.min(kx,ky);if(fit==='scale-down')k=Math.min(1,k);kx=ky=k}
 const{s,x,y,w,h}=p.c,cx=(W-Nw*kx)/2+x*Nw*kx,cy=(H-Nh*ky)/2+y*Nh*ky,cw=w*Nw*kx,ch=h*Nh*ky,r=v=>v.toFixed(2)+'px';
 /* zone réellement visible : le parent peut rogner une image plus grande que lui */
 let v0=0,w0=0,v1=W,w1=H;const pa=im.parentElement;
 if(pa&&im.offsetParent===pa&&getComputedStyle(pa).overflow!=='visible'){v0=Math.max(0,-im.offsetLeft);w0=Math.max(0,-im.offsetTop);v1=Math.min(W,pa.clientWidth-im.offsetLeft);w1=Math.min(H,pa.clientHeight-im.offsetTop);if(v1-v0<8||w1-w0<8){v0=w0=0;v1=W;w1=H}}
 const k=Math.min((v1-v0)/cw,(w1-w0)/ch);
 im.style.transformOrigin='0 0';im.style.transform=`translate(${r((v0+v1)/2-k*(cx+cw/2))},${r((w0+w1)/2-k*(cy+ch/2))}) scale(${k.toFixed(4)})`;
 im.style.clipPath=s==='c'?`ellipse(${r(cw/2)} ${r(ch/2)} at ${r(cx+cw/2)} ${r(cy+ch/2)})`:`inset(${r(cy)} ${r(W-cx-cw)} ${r(H-cy-ch)} ${r(cx)})`;
 im.dataset.nmc=1;
}
const nmcRO=typeof ResizeObserver!=='undefined'?new ResizeObserver(es=>es.forEach(e=>{nmcFit(e.target);nmBadge(e.target)})):null;
/* pastille « © Numista » sur le cadre parent d’une photo du catalogue (sauf là où un crédit existe déjà) */
const NMB_SKIP='#lbimg,.lxspot,.gface img';
function nmBadge(im){
 const on=im.isConnected&&NM_HOST.test(im.getAttribute('src')||'')&&!im.matches(NMB_SKIP),pa=on?im.parentElement:null;
 if(im._nmp&&im._nmp!==pa){im._nmp.classList.remove('nmsrc','nmsm','nmxs');im._nmp=null}
 if(!pa)return;if(getComputedStyle(pa).position==='static')pa.style.position='relative';
 const w=pa.clientWidth||im.clientWidth;pa.classList.add('nmsrc');pa.classList.toggle('nmsm',w<110);pa.classList.toggle('nmxs',w>0&&w<60);im._nmp=pa;
}
function nmcScan(n){
 if(n.nodeType!==1)return;const l=n.matches('img')?[n]:n.querySelectorAll('img[src*="#nmc="],img[data-nmc],img[src*="numista.com/"]');
 for(const im of l){if(!im._nmc){if(!/#nmc=|numista\.com\//.test(im.getAttribute('src')||'')&&!im.dataset.nmc&&!im._nmp)continue;im._nmc=1;im.addEventListener('load',()=>{nmcFit(im);nmBadge(im)});if(nmcRO)nmcRO.observe(im)}nmcFit(im);nmBadge(im)}
}
if(typeof MutationObserver!=='undefined')new MutationObserver(ms=>{for(const m of ms){if(m.type==='attributes')nmcScan(m.target);else m.addedNodes.forEach(nmcScan)}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
