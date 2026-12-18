'use strict';
/* =====================================================================
   LECTURE DE L'OBJET : légende illustrée d'une pièce ou d'un billet
   Des repères numérotés posés sur chaque face, colorés par nature (effigie, légende, date, atelier…), et leur explication
   à côté. Survoler un repère ou une ligne éclaire l'endroit sur la photo. Les repères sont rangés dans i.pins
   ({id, m : photo, x, y : en % de l'image, c : catégorie, h : intitulé, t : explication}) : la photo n'est jamais modifiée.
   Suggestions : ce que la fiche permet déjà de dire (légende décodée, atelier, date, souverain…), à placer d'un geste.
   ===================================================================== */
const LX={face:null,sel:null,edit:false,arm:null,drag:null};
const LX_CAT=[['portrait','Effigie, figure','#f4a261'],['legende','Légende','#4cc9f0'],['date','Date','#ffd166'],['valeur','Valeur','#06d6a0'],['atelier','Atelier, marque','#b388ff'],
 ['symbole','Symbole, différent','#ff70a6'],['armoiries','Armoiries, emblème','#8ecae6'],['signature','Signature, graveur','#a7c957'],['securite','Sécurité','#ef476f',1],['serie','Numéro de série','#ffb4a2',1],['etat','Usure, défaut, contremarque','#adb5bd'],['autre','Autre','#e9ecef']];
const lxCat=k=>LX_CAT.find(c=>c[0]===k)||LX_CAT[LX_CAT.length-1];
const lxCats=i=>LX_CAT.filter(c=>!c[3]||i.type==='note');
/* intitulé et explication ; les anciens repères n'ont qu'un texte « intitulé : explication » */
const lxParts=p=>{if(p.h)return[p.h,p.t||''];const t=String(p.t||''),k=t.indexOf(' : ');return k>0&&k<60?[t.slice(0,k),t.slice(k+3)]:[t,'']};
const lxPins=(i,m)=>(Array.isArray(i.pins)?i.pins:[]).filter(p=>p.m===m);
const lxFaces=i=>(i.imgs||[]).slice(0,6);
const lxItem=()=>pool().find(x=>x.id===view.slice(8));

/* ce que la fiche permet déjà de dire */
function lxSuggest(i){
 const out=[],add=(c,h,t)=>{h=String(h||'').trim();if(h&&!out.some(o=>o.h===h))out.push({c,h:h.slice(0,80),t:String(t||'').slice(0,300)})};
 const r=typeof rulerOf==='function'?rulerOf(i):null,list=s=>String(s||'').split(/[;,\n]/).map(x=>x.trim()).filter(Boolean);
 if(i.type==='note'){
  list(i.portrait).forEach(x=>add('portrait',x,'Personnage représenté'));list(i.vignette).forEach(x=>add('symbole',x,'Lieu, monument ou scène'));
  if(i.denomination)add('valeur',i.denomination,'Valeur faciale');if(i.issueDate)add('date',i.issueDate,'Date portée sur le billet');
  if(i.serial)add('serie',`${i.prefix?i.prefix+' ':''}${i.serial}`,'Numéro de série');if(i.signatures)add('signature','Signatures',i.signatures);
  if(i.watermark)add('securite','Filigrane',i.watermark);list(i.security).forEach(x=>add('securite',x,'Élément de sécurité'));
 }else{
  if(r)add('portrait',`Portrait de ${r.n}`,`${r.d}, ${fmtYear(r.a)}–${r.b===9999?'':fmtYear(r.b)}`);else if(i.ruler)add('portrait',`Portrait de ${i.ruler}`,'');
  iconoOf(i).forEach(x=>add('portrait',x.n,`${x.t[0].toUpperCase()+x.t.slice(1)} ; ${x.a}`));
  const c=cashOf(i);if(c)add('legende',c.c+((c.r&&c.r.end)||''),`${c.p} : ${c.t}`);
  decodeLegend(legendOf(i),legEra(i)).filter(d=>d.t).forEach(d=>add('legende',d.s,`${d.x?d.x+' : ':''}${d.t}`));
  const t=trpOf(i);if(t&&t.a)add('date',t.raw,`Puissance tribunicienne : entre ${fmtYear(t.a)} et ${fmtYear(t.b)}`);
  if(hasYear(i))add('date',String(i.year),`Millésime : ${fmtYear(i.year)}`);
  if(i.denomination)add('valeur',i.denomination,'Valeur faciale');
  const mk=markText(i);if(mk)add('atelier',mk.split(' : ')[0],mk.split(' : ').slice(1).join(' : '));else if(i.mint)add('atelier',i.mint,'Atelier monétaire');
  if(i.exergue&&!mk)add('atelier',i.exergue,'Marque d’exergue');
  if(i.engraver)add('signature',i.engraver,'Graveur');list(i.symbols).forEach(x=>add('symbole',x,'Symbole ou différent'));
  if(i.overstruck)add('etat','Surfrappe',`Sur ${i.overstruck}`);
 }
 const placed=new Set((i.pins||[]).map(p=>norm(lxParts(p)[0])));
 return out.filter(o=>!placed.has(norm(o.h)));
}

/* ---------- vue ---------- */
function viewLecture(){
 const i=lxItem(),v=vit();if(!i)return `<div class="empty glass"><b>Fiche introuvable</b></div>`;
 const fs=lxFaces(i),f=fs.find(m=>m.id===LX.face)||fs[0];
 const head=`<header class="head"><div><button class="btn sm" data-act="lxBack">${ic('rewind',14)} Retour</button><h1 style="margin-top:10px">${esc(i.denomination||'Sans titre')}</h1><p class="sub">Lecture de l’objet${i.type==='note'?' : chaque élément du billet, expliqué':' : chaque élément de la pièce, expliqué'}.</p></div>
 <div class="actions">${f&&lxPins(i,f.id).length?`<button class="btn" data-act="lxExport">${ic('download',16)} Image</button>`:''}${v||!f?'':`<button class="btn ${LX.edit?'primary':''}" data-act="lxEdit">${ic('edit',16)} ${LX.edit?'Terminer':'Modifier'}</button>`}</div></header>`;
 if(!f)return head+`<div class="empty glass"><b>Pas encore de photo</b><p>Ajoutez une photo de l’avers ou du revers à la fiche pour en légender les éléments.</p><p><button class="btn" data-act="open" data-id="${esc(i.id)}">Ouvrir la fiche</button></p></div>`;
 const ps=lxPins(i,f.id),sug=v?[]:lxSuggest(i);
 return head+`<div class="lx">
 <section class="lxstage">${fs.length>1?`<div class="seg lxfaces">${fs.map(m=>`<button class="${m.id===f.id?'on':''}" data-act="lxFace" data-m="${esc(m.id)}">${esc(roleLabel(i,m.role))}${lxPins(i,m.id).length?` <small>${lxPins(i,m.id).length}</small>`:''}</button>`).join('')}</div>`:''}
  <div class="lxfig ${LX.edit?'edit':''} ${LX.arm!==null?'armed':''}" id="lxfig" data-act="lxPut" data-id="${esc(i.id)}" data-m="${esc(f.id)}">
   <img id="lximg" src="${esc(imgSync(f.id)||'')}" alt="${esc(roleLabel(i,f.role))}" draggable="false"><img class="lxspot" id="lxspot" src="${esc(imgSync(f.id)||'')}" alt="" aria-hidden="true" draggable="false">
   ${ps.map((p,k)=>`<button type="button" class="lxm" data-k="${esc(p.id)}" style="left:${+p.x}%;top:${+p.y}%;--c:${lxCat(p.c)[2]}" aria-label="${k+1}. ${esc(lxParts(p)[0])}">${k+1}</button>`).join('')}
  </div>
  <p class="lxhint muted small">${LX.edit?(LX.arm!==null?`Touchez la photo à l’endroit de « ${esc(sug[LX.arm]?sug[LX.arm].h:'')} ».`:'Touchez la photo pour placer un repère ; faites glisser un numéro pour le déplacer.'):ps.length?'Touchez ou survolez un numéro, ou une ligne de la légende, pour éclairer l’endroit.':''}</p>
 </section>
 <aside class="lxside">
  <h2>Légende <span class="muted small">${esc(roleLabel(i,f.role))}</span></h2>
  ${ps.length?`<ol class="lxl">${ps.map((p,k)=>{const[h,t]=lxParts(p),c=lxCat(p.c);return `<li class="lxi" data-k="${esc(p.id)}" tabindex="0" style="--c:${c[2]}"><span class="lxn">${k+1}</span><div><span class="lxc">${esc(c[1])}</span><b>${esc(h)}</b>${t?`<p>${esc(t)}</p>`:''}</div>${LX.edit?`<span class="lxact"><button class="x" data-act="lxMod" data-k="${esc(p.id)}" aria-label="Modifier">${ic('edit',14)}</button><button class="x" data-act="lxDel" data-k="${esc(p.id)}" aria-label="Supprimer">${ic('trash',14)}</button></span>`:''}</li>`}).join('')}</ol>`
   :`<div class="lxempty"><p><b>Aucun repère sur cette face.</b></p><p class="muted small">${v?'Rien n’a encore été légendé ici.':'Placez des numéros sur la photo pour expliquer l’effigie, la légende, la date, l’atelier, les symboles…'}</p>${v||LX.edit?'':`<button class="btn sm primary" data-act="lxEdit">${ic('plus',14)} Commencer</button>`}</div>`}
  ${sug.length?`<div class="lxsug"><h3>${LX.edit?'À placer d’un geste':'Ce que la fiche permet de légender'}</h3><div class="chips">${sug.slice(0,24).map((s,k)=>`<button class="chip ${LX.arm===k?'acc':''}" data-act="lxArm" data-n="${k}" title="${esc(s.t)}"><i class="lxdot" style="--c:${lxCat(s.c)[2]}"></i>${esc(s.h)}</button>`).join('')}</div></div>`:''}
 </aside></div>`;
}
EXT.views.lecture=()=>viewLecture();
EXT.after.lecture=()=>{
 const fig=$('#lxfig');if(!fig)return;const i=lxItem();
 const miss=lxFaces(i||{}).filter(m=>!imgSync(m.id));if(miss.length){preload(miss.map(m=>m.id)).then(()=>{if(view.startsWith('lecture:')&&miss.some(m=>imgSync(m.id)))render()});}
 const hi=k=>{LX.sel=k;$$('.lxm,.lxi').forEach(e=>e.classList.toggle('on',e.dataset.k===k));const p=k&&(i.pins||[]).find(x=>x.id===k),s=$('#lxspot');
  if(s){s.classList.toggle('on',!!p);fig.classList.toggle('lit',!!p);if(p)s.style.setProperty('--x',p.x+'%'),s.style.setProperty('--y',p.y+'%')}};
 $$('.lxi').forEach(li=>{li.addEventListener('mouseenter',()=>hi(li.dataset.k));li.addEventListener('focus',()=>hi(li.dataset.k));li.addEventListener('click',e=>{if(!e.target.closest('button'))hi(li.dataset.k)})});
 $('.lxl')?.addEventListener('mouseleave',()=>hi(null));
 $$('.lxm').forEach(b=>{
  b.addEventListener('mouseenter',()=>hi(b.dataset.k));b.addEventListener('mouseleave',()=>{if(!LX.drag)hi(null)});
  b.addEventListener('click',e=>{e.stopPropagation();if(LX.edit)return;hi(b.dataset.k);$(`.lxi[data-k="${CSS.escape(b.dataset.k)}"]`)?.scrollIntoView({block:'nearest',behavior:'smooth'})});
  b.addEventListener('pointerdown',e=>{if(!LX.edit)return;e.preventDefault();e.stopPropagation();b.setPointerCapture(e.pointerId);LX.drag={k:b.dataset.k,b,moved:false}});
  b.addEventListener('pointermove',e=>{const d=LX.drag;if(!d||d.b!==b)return;const r=$('#lximg').getBoundingClientRect(),x=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),y=Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100));b.style.left=x+'%';b.style.top=y+'%';d.x=x;d.y=y;d.moved=true});
  b.addEventListener('pointerup',async e=>{const d=LX.drag;LX.drag=null;if(!d||d.b!==b)return;e.stopPropagation();
   if(!d.moved){ACT.lxMod({dataset:{k:d.k}});return}
   await saveOn(i.id,it=>({pins:it.pins.map(p=>p.id===d.k?{...p,x:+d.x.toFixed(1),y:+d.y.toFixed(1)}:p)}))});
 });
 if(LX.sel)hi(LX.sel);
};

/* ---------- formulaire d'un repère ---------- */
function lxForm(i,p,o){
 const[h,t]=p?lxParts(p):[o.h||'',o.t||''],c=p?p.c||'autre':o.c||'autre',sug=lxSuggest(i);
 promptModal(p?'Modifier le repère':'Expliquer cet endroit',`<div class="lxcats" role="radiogroup" aria-label="Nature">${lxCats(i).map(([k,n,col])=>`<label class="lxcat"><input type="radio" name="lx_c" value="${k}" ${k===c?'checked':''}><span style="--c:${col}">${esc(n)}</span></label>`).join('')}</div>
 <div class="fld"><label>Intitulé</label><input id="lx_h" required maxlength="80" list="lx_l" autocomplete="off" value="${esc(h)}" placeholder="Portrait de Trajan, PLG, différent du graveur…"><datalist id="lx_l">${sug.map(s=>`<option value="${esc(s.h)}">`).join('')}</datalist></div>
 <div class="fld"><label>Explication <span class="muted small">(facultatif)</span></label><textarea id="lx_t" rows="3" maxlength="300" placeholder="Ce que l’on voit, ce que cela signifie.">${esc(t)}</textarea></div>`,
 'lxOk',p?'Enregistrer':'Ajouter',`data-id="${esc(i.id)}" data-m="${esc(o.m||p.m)}" data-x="${o.x??''}" data-y="${o.y??''}" data-k="${p?esc(p.id):''}"`);
 /* choisir une suggestion dans la liste remplit l'explication et la nature */
 setTimeout(()=>{const hi=$('#lx_h');if(!hi)return;hi.focus();hi.addEventListener('change',()=>{const s=sug.find(x=>x.h===hi.value);if(!s)return;const ta=$('#lx_t');if(ta&&!ta.value)ta.value=s.t;const r=$(`input[name=lx_c][value="${s.c}"]`);if(r)r.checked=true})},30);
}
Object.assign(ACT,{
 lxGo:t=>{LX.face=t.dataset.m||null;LX.sel=null;LX.edit=false;LX.arm=null;if(LB)closeLB();if(!$('#modal').hidden)closeModal();setTimeout(()=>go('lecture:'+t.dataset.id),30)},
 lxBack:()=>{LX.edit=false;LX.arm=null;history.length>1?history.back():go('histoire')},
 lxFace:t=>{LX.face=t.dataset.m;LX.sel=null;render()},
 lxEdit:()=>{LX.edit=!LX.edit;LX.arm=null;render()},
 lxArm:t=>{const n=+t.dataset.n;LX.edit=true;LX.arm=LX.arm===n?null:n;render()},
 lxPut:(t,e)=>{
  if(!LX.edit||vit()||e.target.closest('.lxm'))return;const im=$('#lximg'),r=im.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;if(x<0||y<0||x>100||y>100)return;
  const i=lxItem();if(!i)return;const s=LX.arm!==null?lxSuggest(i)[LX.arm]:null;
  lxForm(i,null,{m:t.dataset.m,x:x.toFixed(1),y:y.toFixed(1),...(s||{})});
 },
 lxMod:t=>{const i=lxItem(),p=i&&(i.pins||[]).find(x=>x.id===t.dataset.k);if(p)lxForm(i,p,{})},
 lxDel:async t=>{const i=lxItem();if(i&&await saveOn(i.id,it=>({pins:it.pins.filter(p=>p.id!==t.dataset.k)})))render()},
 lxExport:()=>lxExport().catch(()=>toast('Image impossible à produire pour cette photo'))
});
SUBMIT.lxOk=async f=>{
 const d=f.dataset,h=$('#lx_h').value.trim(),t=$('#lx_t').value.trim(),c=($('input[name=lx_c]:checked')||{}).value||'autre';if(!h)return;
 const ok=await saveOn(d.id,i=>({pins:d.k?(i.pins||[]).map(p=>p.id===d.k?{id:p.id,m:p.m,x:p.x,y:p.y,c,h,t}:p):[...(i.pins||[]),{id:uid(),m:d.m,x:+d.x,y:+d.y,c,h,t}]}));
 if(ok){closeModal();LX.arm=null;render()}
};

/* ---------- planche en image : photo légendée et sa légende, prête à partager ---------- */
async function lxExport(){
 const i=lxItem(),f=lxFaces(i).find(m=>m.id===LX.face)||lxFaces(i)[0];if(!f)return;const ps=lxPins(i,f.id);
 const img=new Image();img.src=imgSync(f.id);await img.decode();
 const W=1800,P=60,IW=980,sc=Math.min(IW/img.naturalWidth,1000/img.naturalHeight),iw=img.naturalWidth*sc,ih=img.naturalHeight*sc,LX0=P+IW+60,LW=W-LX0-P;
 const cv=document.createElement('canvas'),c=cv.getContext('2d'),font=(w,s)=>`${w} ${s}px system-ui,-apple-system,"Segoe UI",sans-serif`;
 const wrap=(t,w,s)=>{c.font=font(400,s);const out=[];let l='';for(const word of t.split(/\s+/)){const n=l?l+' '+word:word;if(c.measureText(n).width>w&&l){out.push(l);l=word}else l=n}if(l)out.push(l);return out};
 const rows=ps.map(p=>{const[h,t]=lxParts(p);return{p,h,t:t?wrap(t,LW-70,24):[]}});
 const lh=rows.reduce((s,r)=>s+70+r.t.length*32,0),H=Math.max(ih+P*2+120,lh+P*2+120);cv.width=W;cv.height=H;
 c.fillStyle='#121418';c.fillRect(0,0,W,H);
 c.fillStyle='#f5f5f5';c.font=font(700,44);c.fillText(i.denomination||'',P,P+30);c.fillStyle='#9aa0a6';c.font=font(400,24);c.fillText([i.issuer||cname(i.country),yearSpan(i),roleLabel(i,f.role)].filter(Boolean).join(' · '),P,P+70);
 const ix=P+(IW-iw)/2,iy=P+110;c.drawImage(img,ix,iy,iw,ih);
 ps.forEach((p,k)=>{const x=ix+p.x/100*iw,y=iy+p.y/100*ih;c.beginPath();c.arc(x,y,22,0,7);c.fillStyle=lxCat(p.c)[2];c.fill();c.lineWidth=4;c.strokeStyle='#121418';c.stroke();c.fillStyle='#121418';c.font=font(700,22);c.textAlign='center';c.textBaseline='middle';c.fillText(k+1,x,y+1);c.textAlign='left';c.textBaseline='alphabetic'});
 let y=P+130;rows.forEach((r,k)=>{const col=lxCat(r.p.c)[2];c.beginPath();c.arc(LX0+20,y-8,20,0,7);c.fillStyle=col;c.fill();c.fillStyle='#121418';c.font=font(700,20);c.textAlign='center';c.textBaseline='middle';c.fillText(k+1,LX0+20,y-7);c.textAlign='left';c.textBaseline='alphabetic';
  c.fillStyle=col;c.font=font(600,18);c.fillText(lxCat(r.p.c)[1].toUpperCase(),LX0+60,y-18);c.fillStyle='#f5f5f5';c.font=font(700,28);c.fillText(r.h,LX0+60,y+14);
  c.fillStyle='#c4c7cc';c.font=font(400,24);r.t.forEach((l,j)=>c.fillText(l,LX0+60,y+50+j*32));y+=70+r.t.length*32+12});
 c.fillStyle='#5f6368';c.font=font(400,18);c.fillText('Nummus',P,H-28);
 const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download=`lecture-${(i.denomination||'objet').replace(/[^\w\u00C0-\u017F-]+/g,'-').slice(0,40)}-${roleLabel(i,f.role).toLowerCase()}.png`;a.click();
}

/* ---------- aperçu dans le récit, accès depuis la fiche et la visionneuse ---------- */
function lxPreview(i){
 const fs=lxFaces(i);if(!fs.length)return i.cover?`<figure class="rcph"><img src="${esc(i.cover)}" alt=""></figure>`:'';
 const n=(i.pins||[]).length;
 return `<div class="rcphs">${fs.slice(0,4).map(m=>`<figure class="rcph" data-act="lxGo" data-id="${esc(i.id)}" data-m="${esc(m.id)}" title="Lecture de l’objet"><img src="${esc(imgSync(m.id)||'')}" alt="${esc(roleLabel(i,m.role))}">${lxPins(i,m.id).map((p,k)=>`<i class="lxm sm" style="left:${+p.x}%;top:${+p.y}%;--c:${lxCat(p.c)[2]}">${k+1}</i>`).join('')}</figure>`).join('')}</div>
 <button class="btn sm" data-act="lxGo" data-id="${esc(i.id)}">${ic('search',14)} ${n?`Lecture de l’objet (${pl(n,'repère','repères')})`:vit()?'Lecture de l’objet':'Légender l’objet'}</button>`;
}
EXT.detail.push(i=>isOn('histoire')&&(i.imgs||[]).length?`<section class="hsd"><h3>Lecture de l’objet</h3><p class="small muted">${(i.pins||[]).length?pl((i.pins||[]).length,'élément expliqué','éléments expliqués')+' sur les photos.':'Expliquez l’effigie, la légende, la date, l’atelier… directement sur la photo.'}</p><p><button class="btn sm" data-act="lxGo" data-id="${esc(i.id)}">${ic('search',15)} Ouvrir la lecture</button></p></section>`:'');
EXT.lightbox.push({bar:()=>LB&&LB.it&&isOn('histoire')?`<button class="btn sm" data-act="lxGo" data-id="${esc(LB.it.id)}" data-m="${esc((LB.imgs[LB.i]||{}).id||'')}" title="Légende illustrée de l’objet">${ic('search',16)} Légende</button>`:''});
