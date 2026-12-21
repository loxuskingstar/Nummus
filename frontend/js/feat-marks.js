'use strict';
/* =====================================================================
   Statuts colorés (« À compléter », « À vendre »…) et « Reste à faire » : posés sur les cartes, filtrables,
   modifiables d'un clic depuis la carte, la fiche ou une sélection. Les statuts se gèrent dans les Réglages.
   ===================================================================== */
const MARK_DEF=[{id:'completer',n:'À compléter',c:'#e0a43a'},{id:'vendre',n:'À vendre',c:'#3faa6b'},{id:'photo',n:'À photographier',c:'#4b8de0'},
 {id:'identifier',n:'À identifier',c:'#9a6ae0'},{id:'expertiser',n:'À faire expertiser',c:'#e0607e'},{id:'ranger',n:'À ranger',c:'#8a94a3'}];
const MARK_COLORS=['#e0a43a','#3faa6b','#4b8de0','#9a6ae0','#e0607e','#8a94a3','#2fb3b3','#d9783a','#c9b037','#6b7be0'];
const marksDef=()=>Array.isArray(state.settings.marks)?state.settings.marks:MARK_DEF;
const markOf=id=>marksDef().find(m=>m.id===id);
const marksOf=it=>(Array.isArray(it.marks)?it.marks:[]).map(markOf).filter(Boolean);
const hasTodo=it=>!!String(it.todo||'').trim();
const markCol=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#8a94a3';
const markPill=(m,sm)=>`<span class="mk${sm?' sm':''}" style="--mk:${markCol(m.c)}">${esc(m.n)}</span>`;
/* sur la carte : les pastilles au-dessus du titre, la première ligne du reste à faire sous les infos */
function markCard(it){if(vit())return'';const l=marksOf(it);return l.length?`<div class="mkrow">${l.map(m=>markPill(m,1)).join('')}</div>`:''}
function markTodo(it){if(vit())return'';const t=String(it.todo||'').trim();const l=t.split('\n').filter(x=>x.trim());return t?`<p class="todo" title="${esc(t)}">${ic('check',12)}<span>${esc(l[0])}</span>${l.length>1?`<b>+${l.length-1}</b>`:''}</p>`:''}
/* dans la liste : points de couleur */
const markDots=it=>{if(vit())return'';const l=marksOf(it);return(l.length?` <span class="mkdots">${l.map(m=>`<i style="--mk:${markCol(m.c)}" title="${esc(m.n)}"></i>`).join('')}</span>`:'')+(hasTodo(it)?` <span class="mktodo" title="${esc(it.todo)}">${ic('check',11)}</span>`:'')};
/* dans le formulaire */
const marksInput=v=>`<div class="chips mkpick">${marksDef().map(m=>`<label class="mkchk" style="--mk:${markCol(m.c)}"><input type="checkbox" name="marks" value="${esc(m.id)}" ${(v||[]).includes(m.id)?'checked':''}><span>${esc(m.n)}</span></label>`).join('')}</div>`;
/* sur la fiche détaillée */
function marksDetail(it){
 const l=marksOf(it),t=String(it.todo||'').trim();
 const ed=`<button class="mkedit" data-act="markQuick" data-id="${esc(it.id)}" title="Statuts et reste à faire">${ic(l.length||t?'edit':'plus',13)} ${l.length||t?'Modifier':'Statut ou action à faire'}</button>`;
 return `<div class="mkbox"><div class="mkrow">${l.map(m=>markPill(m)).join('')}${ed}</div>${t?`<div class="todobox"><b>${ic('check',14)} Reste à faire<button class="mkedit" data-act="todoDone" data-id="${esc(it.id)}">${ic('check',13)} C’est fait</button></b><p>${esc(t).replace(/\n/g,'<br>')}</p></div>`:''}</div>`;
}
/* au-dessus des résultats : où en est la collection, un clic filtre */
function markBar(base){
 if(vit())return'';const f=ui.filters.mark,cnt=new Map();let todo=0;
 let nm=0;base.forEach(i=>{(Array.isArray(i.marks)?i.marks:[]).forEach(id=>cnt.set(id,(cnt.get(id)||0)+1));if(hasTodo(i))todo++;if(photoIs(i,'nm'))nm++});
 const l=marksDef().filter(m=>cnt.get(m.id)),fp=ui.filters.photo==='nm';if(!l.length&&!todo&&!f&&!nm&&!fp)return'';
 return `<div class="mkbar" role="toolbar" aria-label="Filtrer par statut">${todo?`<button class="mkf ${f==='_todo'?'on':''}" data-act="markFilter" data-v="_todo">${ic('check',13)} À faire <b>${todo}</b></button>`:''}${l.map(m=>`<button class="mkf ${f===m.id?'on':''}" style="--mk:${markCol(m.c)}" data-act="markFilter" data-v="${esc(m.id)}"><i></i>${esc(m.n)} <b>${cnt.get(m.id)}</b></button>`).join('')}${nm||fp?`<button class="mkf nmf ${fp?'on':''}" data-act="photoFilter" data-v="nm" title="Fiches illustrées par au moins une photo du catalogue Numista, à remplacer par les vôtres">© Numista <b>${nm}</b></button>`:''}${f||fp?`<button class="mkf clr" data-act="markFilter" data-v="">${ic('x',12)} Tout afficher</button>`:''}</div>`;
}
/* ---------- édition rapide ---------- */
function markQuick(it){
 promptModal(`Suivi : ${esc(it.denomination)}`,`<div class="fld"><label>Statuts</label>${marksInput(it.marks)}</div>
 <div class="fld" style="margin-top:12px"><label for="mk_t">Reste à faire</label><textarea id="mk_t" rows="4" placeholder="Ex. : trouver la référence Gadoury, peser la pièce, photographier la tranche…">${esc(it.todo||'')}</textarea></div>
 <p class="muted small" style="margin-top:8px">Les statuts se renomment et se colorent dans Réglages > Statuts. Ils ne sont pas montrés en mode vitrine.</p>`,'markOk','Enregistrer',`data-id="${esc(it.id)}"`);
 const t=$('#mk_t');if(t)t.focus();
}
function markSave(id,fn,msg){const o=state.items.find(i=>i.id===id);if(!o)return;const c=clone(o);fn(c);c.updated=Date.now();putItems([c]);closeModal();render();toast(msg)}
Object.assign(ACT,{
 markQuick:t=>{const it=state.items.find(i=>i.id===t.dataset.id);if(it)markQuick(it)},
 todoDone:t=>markSave(t.dataset.id,c=>{c.todo=''},'Action terminée'),
 markFilter:t=>{const v=t.dataset.v;ui.filters.mark=v&&ui.filters.mark!==v?v:'';if(!v)ui.filters.photo='';render()},
 photoFilter:t=>{const v=t.dataset.v;ui.filters.photo=ui.filters.photo!==v?v:'';render()},
 bMarks:()=>{if(!ui.picked.size)return;promptModal(`Statuts de ${pl(ui.picked.size,'entrée','entrées')}`,`<p class="muted small" style="margin-bottom:8px">Cliquez une fois pour ajouter, deux fois pour retirer, trois fois pour ne rien changer.</p><div class="chips mkpick">${marksDef().map(m=>`<button type="button" class="mkchk tri" style="--mk:${markCol(m.c)}" data-act="mkTri" data-id="${esc(m.id)}" data-s="0"><span>${esc(m.n)}</span></button>`).join('')}</div>
  <div class="fld" style="margin-top:12px"><label for="mk_bt">Ajouter au reste à faire</label><input id="mk_bt" placeholder="Laisser vide pour ne rien changer"></div>`,'bMarksOk','Appliquer')},
 mkTri:t=>{const s=(+t.dataset.s+1)%3;t.dataset.s=s;t.classList.toggle('add',s===1);t.classList.toggle('rm',s===2)},
 /* réglages */
 mkAdd:()=>{const l=clone(marksDef()),c=MARK_COLORS.find(x=>!l.some(m=>m.c===x))||MARK_COLORS[l.length%MARK_COLORS.length];l.push({id:'mk'+uid().slice(0,8),n:'Nouveau statut',c});state.settings.marks=l;savePrefs();render()},
 mkDel:t=>{const id=t.dataset.id,n=state.items.filter(i=>(i.marks||[]).includes(id)).length;
  if(!confirm(`Supprimer le statut « ${(markOf(id)||{}).n||''} » ?${n?` Il sera retiré de ${pl(n,'fiche','fiches')}.`:''}`))return;
  state.settings.marks=marksDef().filter(m=>m.id!==id);savePrefs();
  const ch=state.items.filter(i=>(i.marks||[]).includes(id)).map(i=>({...i,marks:i.marks.filter(x=>x!==id),updated:Date.now()}));if(ch.length)putItems(ch);
  if(ui.filters.mark===id)ui.filters.mark='';render()},
 mkReset:()=>{delete state.settings.marks;savePrefs();render()},
});
SUBMIT.markOk=f=>{const marks=$$('input[name=marks]:checked',f).map(x=>x.value),todo=$('#mk_t').value.trim();markSave(f.dataset.id,c=>{c.marks=marks;c.todo=todo},'Suivi enregistré')};
SUBMIT.bMarksOk=f=>{const add=$$('.mkchk.add',f).map(b=>b.dataset.id),rm=new Set($$('.mkchk.rm',f).map(b=>b.dataset.id)),t=$('#mk_bt').value.trim();
 batchApply(i=>{i.marks=uniq([...(i.marks||[]).filter(x=>!rm.has(x)),...add]);if(t)i.todo=[String(i.todo||'').trim(),t].filter(Boolean).join('\n')},n=>`Suivi mis à jour sur ${pl(n,'entrée','entrées')}`)};
CH.mkName=t=>{const l=clone(marksDef()),m=l.find(x=>x.id===t.dataset.id);if(!m)return;m.n=t.value.trim().slice(0,40)||m.n;state.settings.marks=l;savePrefs()};
CH.mkCol=t=>{const l=clone(marksDef()),m=l.find(x=>x.id===t.dataset.id);if(!m)return;m.c=markCol(t.value);state.settings.marks=l;savePrefs();const r=t.closest('.mkset');if(r)r.style.setProperty('--mk',m.c)};
EXT.settings.push(()=>{const cnt=id=>state.items.filter(i=>(i.marks||[]).includes(id)).length;
 return `<section class="panel glass" id="mkpanel"><h2>${ic('tag',18)} Statuts</h2><p class="muted small" style="margin-bottom:10px">Les pastilles de couleur des cartes, pour suivre ce qu’il reste à faire. Un nom et une couleur par statut.</p>
 <div class="mksets">${marksDef().map(m=>`<div class="mkset" style="--mk:${markCol(m.c)}"><input type="color" value="${markCol(m.c)}" data-ch="mkCol" data-id="${esc(m.id)}" aria-label="Couleur"><input value="${esc(m.n)}" data-ch="mkName" data-id="${esc(m.id)}" maxlength="40" aria-label="Nom"><span class="muted small">${pl(cnt(m.id),'fiche','fiches')}</span><button class="x" data-act="mkDel" data-id="${esc(m.id)}" aria-label="Supprimer">${ic('trash',15)}</button></div>`).join('')}</div>
 <div class="actions" style="margin-top:10px"><button class="btn sm" data-act="mkAdd">${ic('plus',14)} Ajouter un statut</button>${Array.isArray(state.settings.marks)?`<button class="btn sm" data-act="mkReset">Revenir aux statuts proposés</button>`:''}</div></section>`});
