'use strict';
/* =====================================================================
   BILLETS
   · Album par pays et par série, recto/verso au clic ;
   · Taille réelle : les billets côte à côte à l'échelle, d'après leurs dimensions en millimètres ;
   · Personnages et lieux : qui et quoi est représenté (champs « Personnage » et « Lieu, monument ou scène ») ;
   · Numéros remarquables : lecture du numéro de série (radar, échelle, solide…), et origine des billets en euros.
   Les numéros sont seulement décrits : l'application ne dit rien de leur rareté ni de leur prix.
   ===================================================================== */
addModule('notes','Billets','note','Album de billets, comparaison en taille réelle, personnages et lieux représentés, numéros remarquables.',{after:'catalogs',view:()=>viewNotes(),after_:()=>nbFill(),vit:true});

/* ---------- dimensions ---------- */
function noteSize(it){
 const m=String((it&&it.size)||'').replace(/,/g,'.').match(/(\d+(?:\.\d+)?)\s*(?:mm)?\s*[x×*]\s*(\d+(?:\.\d+)?)/i);if(!m)return null;
 const w=+m[1],h=+m[2];return w>=20&&h>=20&&w<=400&&h<=400?{w,h}:null;
}
/* proportions de la découpe : dimensions saisies, sinon format courant ; couchées ou dressées comme la photo */
function noteRatio(it,src){
 const s=noteSize(it),r=s?s.w/s.h:2,tall=src&&src.height>src.width*1.15;
 return Math.min(3,Math.max(.4,tall&&r>1?1/r:r));
}

/* ---------- numéro de série ---------- */
const SERIAL_TAGS={solid:['Solide','un seul chiffre répété'],ladder:['Échelle','chiffres qui se suivent'],radar:['Radar','se lit dans les deux sens'],repeater:['Répéteur','un même bloc répété'],binary:['Binaire','deux chiffres seulement'],low:['Numéro bas','parmi les cent premiers'],round:['Numéro rond','se termine par des zéros'],date:['Date','se lit comme une date']};
const serialTag=v=>/^(solid|uni)/.test(v)?'solid':/^(ladder|echelle)/.test(v)?'ladder':/^(radar|palindrom)/.test(v)?'radar':/^(repeat|repet)/.test(v)?'repeater':/^binair/.test(v)?'binary':/^(numerobas|bas$|low)/.test(v)?'low':/^(numerorond|rond)/.test(v)?'round':null;
/* chiffres du numéro : la plus longue suite, pour ne pas mélanger numéro et alphabet (« O.1234 56789 ») */
const serialDigits=s=>(String(s||'').match(/\d+/g)||[]).reduce((a,b)=>b.length>=a.length?b:a,'');
function serialTraits(s){
 const d=serialDigits(s),n=d.length,out=[],add=(k,x)=>out.push({k,label:SERIAL_TAGS[k][0],hint:x||SERIAL_TAGS[k][1]});
 if(n<5)return out;
 const uniqD=new Set(d).size;
 if(uniqD===1&&d[0]!=='0'){add('solid');return out}
 const step=[...d].slice(1).map((c,i)=>(+c-+d[i]+10)%10);
 if(step.every(x=>x===1)||step.every(x=>x===9))add('ladder');
 if(d===[...d].reverse().join(''))add('radar');
 for(let p=2;p<=n/2;p++)if(n%p===0&&d===d.slice(0,p).repeat(n/p)){add('repeater',`le bloc ${d.slice(0,p)} répété`);break}
 if(uniqD===2&&n>=6)add('binary');
 if(+d>0&&+d<=100)add('low',`n° ${+d}`);
 else if(/^[1-9]\d*?0+$/.test(d.replace(/^0+/,''))&&d.match(/0+$/)[0].length>=Math.max(4,n-2))add('round');
 const dt=n===8&&serialDate(d);if(dt)add('date',dt);
 return out;
}
function serialDate(d){
 const ok=(y,m,j)=>y>=1600&&y<=2100&&m>=1&&m<=12&&j>=1&&j<=new Date(y,m,0).getDate()?`${j} ${MONTHS[m-1]} ${y}`:'';
 return ok(+d.slice(4),+d.slice(2,4),+d.slice(0,2))||ok(+d.slice(0,4),+d.slice(4,6),+d.slice(6));
}

/* ---------- billets en euros : ce que dit la lettre du numéro ----------
   Première série (2002) : une lettre = la banque centrale du pays qui a commandé l'impression (pas forcément celui de l'imprimeur).
   Série « Europe » (2013) : deux lettres, la première désigne l'imprimerie. Source : Banque centrale européenne. */
const EUR1={B:'440',C:'428',D:'233',E:'703',F:'470',G:'196',H:'705',L:'246',M:'620',N:'040',P:'528',R:'442',S:'380',T:'372',U:'250',V:'724',X:'276',Y:'300',Z:'056'};
const EUR2={D:['Polska Wytwórnia Papierów Wartościowych','616'],E:['Oberthur Fiduciaire','250'],F:['Oberthur Fiduciaire AD','100'],H:['De La Rue, Loughton','826'],J:['De La Rue, Gateshead','826'],M:['Valora','620'],N:['Oesterreichische Banknoten- und Sicherheitsdruck','040'],P:['Joh. Enschedé','528'],R:['Bundesdruckerei, Berlin','276'],S:['Banca d’Italia','380'],T:['Central Bank of Ireland','372'],U:['Banque de France','250'],V:['IMBISA (Banco de España)','724'],W:['Giesecke+Devrient, Leipzig','276'],X:['Giesecke+Devrient, Munich','276'],Y:['Banque de Grèce','300'],Z:['Banque nationale de Belgique','056']};
const isEuroNote=it=>it.type==='note'&&/\beuros?\b|€/i.test(`${it.denomination||''} ${it.currency||''}`);
function euroOrigin(it){
 if(!isEuroNote(it))return null;const s=String(it.serial||'').toUpperCase().replace(/[\s.-]/g,'');let m;
 if((m=s.match(/^([A-Z])(\d{11})$/))){
  if(!EUR1[m[1]])return{series:1,letter:m[1],err:'cette lettre n’a pas été attribuée dans la première série'};
  const sum=[...m[2]].reduce((a,c)=>a+ +c,m[1].charCodeAt(0)-64);                // lettre (A=1) + chiffres ≡ 8 (mod 9)
  return{series:1,letter:m[1],country:EUR1[m[1]],ok:sum%9===8};
 }
 if((m=s.match(/^([A-Z])[A-Z]\d{10}$/))){const p=EUR2[m[1]];return p?{series:2,letter:m[1],printer:p[0],country:p[1]}:{series:2,letter:m[1],err:'cette lettre ne correspond à aucune imprimerie connue de l’application'}}
 return null;
}
function euroText(e){
 if(e.err)return`Lettre ${e.letter} : ${e.err}.`;
 return e.series===1?`Lettre ${e.letter} : impression commandée par la banque centrale de ce pays : ${cname(e.country)}.${e.ok?'':' Le chiffre de contrôle ne correspond pas : vérifiez la saisie du numéro.'}`:`Lettre ${e.letter} : imprimé par ${e.printer} (${cname(e.country)}).`;
}
const serialChips=it=>serialTraits(it.serial).map(t=>`<span class="chip acc" title="${esc(t.hint)}">${esc(t.label)}</span>`).join('');
EXT.detail.push(it=>{
 if(it.type!=='note'||!it.serial||(vit()&&privateKeys().has('serial')))return'';
 const t=serialTraits(it.serial),e=euroOrigin(it);if(!t.length&&!e)return'';
 return `<section class="nbserial"><h3>Numéro ${esc(it.serial)}</h3>${t.map(x=>`<p><span class="chip acc">${esc(x.label)}</span> <span class="muted small">${esc(x.hint)}</span></p>`).join('')}${e?`<p class="small">${esc(euroText(e))}</p>`:''}</section>`;
});

/* ---------- vue ---------- */
const NB={tab:'album',country:'',mm:0,flip:new Set(),n:0};
const nbScale=()=>NB.mm||(NB.mm=+lsGet('nummus.mm',0)||96/25.4);                 // pixels CSS par millimètre (réglable : les écrans mentent)
const noteItems=()=>pool().filter(i=>i.type==='note'&&i.status!=='wish'&&(!NB.country||i.country===NB.country));
const nbSide=(it,back)=>{const l=it.imgs||[],f=l.find(m=>m.role==='front')||l[0],b=l.find(m=>m.role==='back'&&m!==f);return back?b:f};
function nbPic(it,full){
 const back=NB.flip.has(it.id),m=nbSide(it,back),s=noteSize(it),src=m&&(imgSync(m.id)||(!back&&it.cover));
 return `<span class="nbpic" style="aspect-ratio:${s?`${s.w}/${s.h}`:'2/1'}" ${m&&(full||back)&&!imgSync(m.id)?`data-full="${esc(m.id)}"`:''}>${src?`<img src="${esc(src)}" alt="${esc((back?'Verso : ':'')+it.denomination)}" loading="lazy">`:`<span class="ph">${ic('note',34)}</span>`}</span>`;
}
function nbCard(it){
 const back=nbSide(it,true),who=[it.portrait,it.vignette].filter(Boolean).join(' · ');
 return `<article class="nbcard glass"><button class="nbopen" data-act="open" data-id="${it.id}" aria-label="Ouvrir ${esc(it.denomination)}">${nbPic(it)}</button>${back?`<button class="btn sm nbflip" data-act="nbFlip" data-id="${it.id}" aria-pressed="${NB.flip.has(it.id)}">${ic('repeat',14)} ${NB.flip.has(it.id)?'Recto':'Verso'}</button>`:''}
 <div class="nbtx"><b>${esc(it.denomination)}</b><span class="muted small">${esc([it.issuer,yearSpan(it),it.grade].filter(Boolean).join(' · '))}</span>${who?`<span class="small">${esc(who)}</span>`:''}${it.serial&&!(vit()&&privateKeys().has('serial'))?`<span class="nbser">${esc(it.serial)} ${serialChips(it)}</span>`:''}</div></article>`;
}
const byYear=(a,b)=>(hasYear(a)?+a.year:1e9)-(hasYear(b)?+b.year:1e9)||String(a.denomination).localeCompare(String(b.denomination),'fr',{numeric:true});
function nbAlbum(l){
 const g=new Map();l.forEach(i=>{const k=cname(i.country)||i.issuer||'Pays non précisé';(g.get(k)||g.set(k,[]).get(k)).push(i)});
 return [...g].sort((a,b)=>a[0].localeCompare(b[0],'fr')).map(([c,its])=>{
  const s=new Map();its.sort(byYear).forEach(i=>{const k=i.series||'';(s.get(k)||s.set(k,[]).get(k)).push(i)});
  return `<section class="nbgroup"><h2>${esc(c)} <span class="muted small">${pl(its.length,'billet','billets')}</span></h2>${[...s].map(([n,x])=>`${n?`<h3 class="sh">${esc(n)}</h3>`:''}<div class="nbgrid">${x.map(nbCard).join('')}</div>`).join('')}</section>`}).join('');
}
function nbReal(l){
 const ok=l.filter(noteSize).sort((a,b)=>noteSize(b).w*noteSize(b).h-noteSize(a).w*noteSize(a).h),miss=l.length-ok.length,k=nbScale();
 return `<div class="panel glass nbcal"><div><b>Régler l’échelle</b><p class="muted small">Posez une carte bancaire sur l’écran et ajustez le cadre à sa taille (85,6 × 54 mm). Le réglage est gardé sur cet appareil.</p><input type="range" min="2" max="9" step="0.02" value="${k}" data-in="nbmm" aria-label="Échelle de l’écran"></div><div class="nbcb" style="width:calc(85.6px*var(--mm));height:calc(54px*var(--mm))"></div></div>
 ${miss?`<p class="muted small">${pl(miss,'billet n’est pas affiché','billets ne sont pas affichés')} : il manque ses dimensions, sous la forme « 140 × 75 ».</p>`:''}
 <div class="nbreal">${ok.slice(0,80).map(it=>{const s=noteSize(it);return `<button class="nbr" data-act="open" data-id="${it.id}" style="width:calc(${s.w}px*var(--mm))">${nbPic(it,true)}<span class="small"><b>${esc(it.denomination)}</b> <span class="muted">${esc([yearSpan(it),`${s.w} × ${s.h} mm`].filter(Boolean).join(' · '))}</span></span></button>`}).join('')}</div>${ok.length>80?`<p class="muted small">Les 80 plus grands sont affichés : filtrez par pays pour voir les autres.</p>`:''}`;
}
function nbWho(l){
 const sec=(k,t,none)=>{
  const g=new Map();l.forEach(i=>String(i[k]||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean).forEach(n=>{const q=norm(n);const e=g.get(q)||{n,its:[]};e.its.push(i);g.set(q,e)}));
  const e=[...g.values()].sort((a,b)=>b.its.length-a.its.length||a.n.localeCompare(b.n,'fr'));
  return `<section class="nbgroup"><h2>${t} <span class="muted small">${e.length||''}</span></h2>${e.length?`<div class="nbwho">${e.map(x=>`<article class="panel glass"><h3>${esc(x.n)}</h3><p class="muted small">${esc(uniq(x.its.map(i=>cname(i.country)||i.issuer)).join(', '))}</p><div class="nbmini">${x.its.slice(0,6).map(i=>`<button data-act="open" data-id="${i.id}" title="${esc(i.denomination)}">${nbPic(i)}<span class="small">${esc(i.denomination)}${hasYear(i)?' · '+esc(yearSpan(i)):''}</span></button>`).join('')}</div></article>`).join('')}</div>`:`<p class="muted">${none}</p>`}</section>`};
 return sec('portrait','Personnages','Renseignez « Personnage représenté » sur vos billets pour les retrouver ici.')+sec('vignette','Lieux, monuments et scènes','Renseignez « Lieu, monument ou scène » sur vos billets pour les retrouver ici.');
}
function nbSerials(l){
 const t=l.map(i=>({i,t:serialTraits(i.serial)})).filter(x=>x.t.length),eu=l.map(i=>({i,e:euroOrigin(i)})).filter(x=>x.e);
 const row=(i,d)=>`<div class="exrow" data-act="open" data-id="${i.id}" tabindex="0" style="cursor:pointer"><span class="mini">${thumb(i,18)}</span><span><b>${esc(i.serial)}</b><br><span class="muted small">${esc([i.denomination,subtitle(i)].join(' · '))}</span></span><span class="nbd">${d}</span></div>`;
 return `<section class="panel glass"><h2>Numéros remarquables</h2><p class="muted small" style="margin-bottom:8px">Simple lecture des chiffres, sans jugement de rareté. Aussi dans la recherche : <code>is:radar</code>, <code>is:échelle</code>, <code>is:solide</code>, <code>is:répéteur</code>, <code>is:binaire</code>…</p>${t.length?t.map(x=>row(x.i,x.t.map(a=>`<span class="chip acc" title="${esc(a.hint)}">${esc(a.label)}</span>`).join(' '))).join(''):`<p class="muted">Aucun pour l’instant (${pl(l.filter(i=>i.serial).length,'numéro saisi','numéros saisis')}).</p>`}</section>
 ${eu.length?`<section class="panel glass"><h2>Origine des billets en euros</h2>${eu.map(x=>row(x.i,`<span class="small">${esc(euroText(x.e))}</span>`)).join('')}</section>`:''}`;
}
function viewNotes(){
 const all=pool().filter(i=>i.type==='note'&&i.status!=='wish'),cs=uniq(all.map(i=>i.country)).map(c=>[c,cname(c)]).sort((a,b)=>a[1].localeCompare(b[1],'fr'));
 if(NB.country&&!cs.some(c=>c[0]===NB.country))NB.country='';
 const l=noteItems(),priv=vit()&&privateKeys().has('serial'),tabs=[['album','Album'],['real','Taille réelle'],['who','Personnages et lieux'],...(priv?[]:[['serial','Numéros']])];if(priv&&NB.tab==='serial')NB.tab='album';
 return `<header class="head"><div><h1>Billets</h1><p class="sub">${pl(all.reduce((n,i)=>n+qtyOf(i),0),'billet','billets')} · ${cs.length} pays</p></div>${vit()?'':`<div class="actions"><button class="btn primary" data-act="nbAdd">${ic('plus',16)} Ajouter un billet</button></div>`}</header>
 ${all.length?`<div class="toolbar"><div class="seg">${tabs.map(t=>`<button class="${NB.tab===t[0]?'on':''}" data-act="nbTab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div><select data-ch="nbCountry" aria-label="Pays">${opt([['','Tous les pays'],...cs],NB.country)}</select></div>
 <div class="nb" style="--mm:${nbScale()}">${({album:nbAlbum,real:nbReal,who:nbWho,serial:nbSerials})[NB.tab](l)}</div>`
 :`<div class="empty glass"><b>Aucun billet pour l’instant</b><p>Ajoutez un billet : il apparaîtra ici à ses vraies proportions, avec son verso et les personnages qu’il représente.</p></div>`}`;
}
/* images en pleine définition, chargées quand elles approchent de l'écran */
let nbObs=null;
function nbFill(){
 if(nbObs)nbObs.disconnect();const l=$$('.nbpic[data-full]');if(!l.length)return;
 nbObs=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach(async e=>{const el=e.target;nbObs.unobserve(el);const u=await imgURL(el.dataset.full);if(u&&el.isConnected){el.removeAttribute('data-full');el.innerHTML=`<img src="${esc(u)}" alt="">`}}),{rootMargin:'400px'});
 l.forEach(x=>nbObs.observe(x));
}
Object.assign(ACT,{
 nbTab:t=>{NB.tab=t.dataset.v;render()},
 nbAdd:()=>openForm(null,{type:'note',status:'owned',country:NB.country||undefined}),
 nbFlip:async t=>{const id=t.dataset.id;NB.flip.has(id)?NB.flip.delete(id):NB.flip.add(id);const it=state.items.find(i=>i.id===id),m=it&&nbSide(it,NB.flip.has(id));if(m)await imgURL(m.id);
  const c=t.closest('.nbcard');if(c&&it){c.outerHTML=nbCard(it);const b=$(`.nbflip[data-id="${CSS.escape(id)}"]`);if(b)b.focus({preventScroll:true})}},
});
CH.nbCountry=t=>{NB.country=t.value;render()};
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.in==='nbmm'){NB.mm=+e.target.value;lsSet('nummus.mm',NB.mm);const n=$('.nb');if(n)n.style.setProperty('--mm',NB.mm)}});
