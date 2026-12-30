'use strict';
/* =====================================================================
   EXPLORER : géographie, histoire, apprentissage
   · Atlas      : une seule page de cartes. « Aujourd’hui » (pays, ateliers, trésors, fiche de chaque pays) et
                  « Frontières d’époque » (module empires). Remplace l’ancien Atlas, la Chronologie et la carte des trésors.
   · Histoire   : onglets « Époques » (frise de la collection et leçons) et « Dynasties » (frise des règnes, personnages)
                  ajoutés au module Histoire, qui garde familles, récits et décodeur.
   · Apprendre  : quiz tiré de vos pièces et des repères historiques, parcours guidés.
   Les repères viennent de data-histoire.js : ce sont des repères généraux, pas des affirmations sur un exemplaire.
   ===================================================================== */
const XQ={era:'',kind:'',geo:{sel:null,mints:true,hoards:true,era:'',tab:'now'},dyn:{sel:null,q:''},quiz:null,learn:'quiz'};
const XP_YEAR=new Date().getFullYear();
const xOwned=()=>pool().filter(i=>i.status!=='wish');
const xRuler=i=>typeof rulerOf==='function'?rulerOf(i):null;
const xWiki=(w,l)=>w?wikiA(w,l||'En savoir plus'):'';
const xRName=r=>r?H_PAGE[r.n]||r.n.replace(/’/g,"'"):'';
const xSpan=(a,b)=>a==null?'':a===b?fmtYear(a):`${fmtYear(a)} – ${fmtYear(b)}`;
const xChip=i=>`<button class="xchip" data-act="open" data-id="${esc(i.id)}" title="${esc(i.denomination)}"><span class="mini">${thumb(i,16)}</span><span>${esc(i.denomination)}${hasYear(i)?` <small>${esc(fmtYear(i.year))}</small>`:''}</span></button>`;
const xChips=(l,n=24)=>`<div class="xchips">${l.slice(0,n).map(xChip).join('')}${l.length>n?`<span class="muted small">et ${l.length-n} de plus</span>`:''}</div>`;
const xTabs=(cur,tabs,act)=>`<nav class="xtabs" role="tablist">${tabs.map(([k,l,i])=>`<button role="tab" aria-selected="${cur===k}" class="${cur===k?'on':''}" data-act="${act}" data-v="${k}">${ic(i,15)}<span>${l}</span></button>`).join('')}</nav>`;

/* ---------- grandes époques ---------- */
const XP_ERAS=[
 {k:'ant',n:'Antiquité',a:-800,b:476,c:'#c49a3a',t:'Des premières pièces de Lydie, au VIIᵉ siècle av. J.-C., à la chute de Rome en Occident. La monnaie se répand avec les cités grecques, puis Rome unifie la Méditerranée autour du denier d’argent et de l’aureus d’or. Portraits et légendes servent la propagande des souverains : chaque pièce est un message politique.'},
 {k:'mae',n:'Moyen Âge',a:476,b:1492,c:'#b4573e',t:'Le solidus byzantin règne sur l’or pendant que l’Occident vit presque mille ans sur le denier d’argent carolingien : 240 deniers dans une livre, comptés en 20 sous de 12 deniers. Le gros d’argent, puis le retour de l’or (florin de Florence en 1252, écu de Saint Louis) accompagnent l’essor du commerce.'},
 {k:'mod',n:'Temps modernes',a:1492,b:1789,c:'#3f78c0',t:'L’argent d’Amérique, surtout de Potosí, inonde l’Europe : la pièce de huit reales devient la première monnaie mondiale et le thaler essaime jusqu’au dollar. Le balancier et la presse à vis donnent des pièces régulières ; en France, louis d’or et écus d’argent se comptent en livres tournois.'},
 {k:'xix',n:'XIXᵉ siècle',a:1789,b:1914,c:'#4f9a6a',t:'Le système décimal s’impose (franc germinal de 1803), la frappe s’industrialise à la vapeur et l’étalon-or gagne le monde. Des unions monétaires, latine en 1865 puis scandinave en 1873, font circuler les pièces d’un pays à l’autre.'},
 {k:'xx',n:'XXᵉ siècle et après',a:1914,b:2100,c:'#8768bd',t:'Guerres et inflation chassent l’or et l’argent de la circulation : nickel, bronze, aluminium et acier les remplacent. La monnaie devient purement fiduciaire, la décolonisation multiplie les pays émetteurs, et l’euro remplace en 2002 une douzaine de monnaies nationales.'}];
const eraOfY=y=>XP_ERAS.find(e=>y<e.b)||XP_ERAS[XP_ERAS.length-1];
const eraOf=i=>hasYear(i)?eraOfY(+i.year):null;
const xCentury=y=>{const c=y>0?Math.ceil(y/100):Math.max(1,Math.ceil(-y/100));return `${toRoman(c)}${c===1?'ᵉʳ':'ᵉ'} siècle${y<=0?' av. J.-C.':''}`};
/* échelle par morceaux : chaque grande époque occupe un cinquième de la largeur */
const XP_BRK=[-800,476,1492,1789,1914,2030];
function xPos(y){y=Math.max(XP_BRK[0],Math.min(XP_BRK[5],y));for(let i=1;i<XP_BRK.length;i++)if(y<=XP_BRK[i])return(i-1+(y-XP_BRK[i-1])/(XP_BRK[i]-XP_BRK[i-1]))/5;return 1}
const CONT_COL={Europe:'#4b8bd6',Afrique:'#d08a3a',Asie:'#c4504a',Amériques:'#4f9a6a',Océanie:'#3aa5b5','Autres ou inconnu':'#7d8288'};
const CONTS=['Europe','Afrique','Asie','Amériques','Océanie'];
const XKIND={m:['Monnaie','#c49a3a'],g:['Guerre','#c4504a'],p:['Politique','#4b8bd6'],s:['Société','#4f9a6a']};
const xKind=t=>XKIND[t]||XKIND.p;
const xEvRow=e=>`<li style="--c:${xKind(e.t)[1]}" title="${xKind(e.t)[0]}"><span class="xy">${esc(xSpan(e.a,e.b))}</span><span class="xev">${esc(e.n)} ${e.w?wikiA(e.w,'↗'):''}</span></li>`;
const xHead=(t,s,extra='')=>`<header class="head xhead"><div><h1>${t}</h1><p class="sub">${s}</p></div>${extra}</header>`;

/* =====================================================================
   ATLAS
   ===================================================================== */
EXT.views.atlas=()=>viewAtlas2();EXT.after.atlas=()=>{if(XQ.geo.tab==='old'){if(typeof empDraw==='function')empDraw()}else geoDraw()};
MODULE_INFO.atlas=['Atlas','Pays, ateliers et trésors de la collection, fiche historique de chaque pays, frontières d’époque.'];
function geoItems(){const e=XP_ERAS.find(x=>x.k===XQ.geo.era);return pool().filter(i=>(ui.atlas.wish||i.status!=='wish')&&(!ui.atlas.type||i.type===ui.atlas.type)&&(!e||(hasYear(i)&&+i.year>=e.a&&+i.year<e.b)))}
function geoCounts(L){const m=new Map();L.forEach(i=>{if(!i.country)return;const o=m.get(i.country)||m.set(i.country,{n:0,l:[]}).get(i.country);o.n+=qtyOf(i);o.l.push(i)});return m}
function geoMints(L){const m=new Map();L.forEach(i=>{const v=(typeof markCity==='function'&&markCity(i))||i.mint;if(!String(v||'').trim())return;const p=mintPlace(v);if(!p)return;const k=p.name,o=m.get(k)||m.set(k,{k,name:p.name,lat:p.lat,lon:p.lon,unc:!!(p.approx||p.uncertain),items:[]}).get(k);o.items.push(i)});return[...m.values()]}
function viewAtlas2(){
 const G=XQ.geo,seg=(cur,arr,act)=>`<div class="seg">${arr.map(([v,l])=>`<button data-act="${act}" data-v="${v}" class="${cur===v?'on':''}">${l}</button>`).join('')}</div>`;
 const tabs=xTabs(G.tab,[['now','Le monde de la collection','globe'],...(isOn('empires')?[['old','Frontières d’époque','clock']]:[])],'geoTab');
 if(G.tab==='old'&&typeof viewEmpires==='function')return xHead('Atlas','Vos pièces et billets sur la carte politique de leur époque : royaumes, empires et États disparus.')+tabs+viewEmpires().replace(/^\s*<header[\s\S]*?<\/header>/,'');
 const lay=(k,l,c)=>`<label class="xlay"><input type="checkbox" data-ch="geoLay" data-k="${k}" ${G[k]?'checked':''}><i style="--c:${c}"></i>${l}</label>`;
 return xHead('Atlas','D’où viennent vos pièces, où elles ont été frappées, et ce que chaque pays a vécu.',`<div class="actions">${seg(ui.atlas.type,[['','Tout'],['coin','Pièces'],['note','Billets']],'attype')}${vit()?'':`<label class="btn"><input type="checkbox" data-ch="atWish" ${ui.atlas.wish?'checked':''}> Wishlist</label>`}</div>`)+tabs+
 `<div class="xeras sm" role="group" aria-label="Époque">${[{k:'',n:'Toutes les époques',c:'var(--accent)'},...XP_ERAS].map(e=>`<button class="xera ${G.era===e.k?'on':''}" data-act="geoEra" data-v="${e.k}" style="--c:${e.c}"><b>${esc(e.n)}</b></button>`).join('')}</div>
 <div class="xgeo"><section class="panel glass xmap"><div class="xmapctl">${lay('mints','Ateliers','#e0b04a')}${lay('hoards','Trésors célèbres','#b45fb0')}<span class="muted small">Molette ou pincement pour zoomer · cliquez un pays, un atelier ou un trésor</span></div><div id="xpMap"></div><div class="xscale"><span>1</span><i></i><span id="xpMax"></span><span class="muted small">exemplaires par pays</span></div></section>
 <aside class="panel glass xside" id="xpGeoSide">${geoSide()}</aside></div>`;
}
let XP_CENT=null;
function geoSide(){
 const G=XQ.geo,L=geoItems(),st=geoCounts(L),s=G.sel;
 if(s&&s.k==='c')return countrySheet(s.id,st.get(s.id));
 if(s&&s.k==='h'){const h=H_HOARDS.find(x=>x.k===s.id);if(h)return hoardSheet(h)}
 if(s&&s.k==='m'){const m=geoMints(L).find(x=>x.k===s.id);if(m)return mintSheet(m)}
 const tot=CONTS.map(c=>({c,all:COUNTRIES.filter(x=>CONT[x.id]===c).length,have:[...st.keys()].filter(k=>CONT[k]===c).length,n:[...st].filter(([k])=>CONT[k]===c).reduce((a,[,o])=>a+o.n,0)}));
 const top=[...st].sort((a,b)=>b[1].n-a[1].n).slice(0,6),ms=geoMints(L).sort((a,b)=>b.items.length-a.items.length).slice(0,6);
 let far='';if(XP_CENT&&st.size){const paris=[2.35,48.86];let best=null,bd=-1;st.forEach((o,k)=>{const c=XP_CENT.get(k);if(!c)return;const d=d3.geoDistance(paris,c)*6371;if(d>bd){bd=d;best=k}});if(best&&bd>300)far=`<div class="xrec">${ic('globe',16)}<span>La plus lointaine vient de <b>${esc(cname(best))}</b>, à environ ${(Math.round(bd/100)*100).toLocaleString('fr-FR')} km de Paris.</span></div>`}
 const dated=L.filter(hasYear),old=dated.sort((a,b)=>+a.year-+b.year)[0];
 return `<h3>${XQ.geo.era?esc(XP_ERAS.find(e=>e.k===XQ.geo.era).n):'Le monde de votre collection'}</h3><p class="muted small">${pl(st.size,'pays représenté','pays représentés')} sur ${COUNTRIES.length}. Cliquez un pays pour sa fiche : époques, souverains, unions monétaires, grands événements.</p>
 <div class="xconts">${tot.map(o=>`<div class="xcont" style="--c:${CONT_COL[o.c]}"><div class="xch"><b>${o.c}</b><span class="muted small">${o.have} / ${o.all} pays${o.n?' · '+o.n+' ex.':''}</span></div><div class="xbar"><i style="width:${o.all?Math.round(o.have/o.all*100):0}%"></i></div></div>`).join('')}</div>
 ${far}${old?`<div class="xrec">${ic('clock',16)}<span>La plus ancienne : <button class="link" data-act="open" data-id="${esc(old.id)}">${esc(old.denomination)}</button>, ${esc(fmtYear(old.year))}${old.country?', '+esc(cname(old.country)):''}.</span></div>`:''}
 ${top.length?`<h4>Les plus représentés</h4><ol class="xtop">${top.map(([k,o])=>`<li><button class="link" data-act="geoPick" data-k="c" data-v="${k}">${esc(cname(k))}</button><span>${o.n}</span></li>`).join('')}</ol>`:''}
 ${ms.length?`<h4>Ateliers principaux</h4><ol class="xtop">${ms.map(m=>`<li><button class="link" data-act="geoPick" data-k="m" data-v="${esc(m.k)}">${esc(m.name)}</button><span>${m.items.length}</span></li>`).join('')}</ol>`:''}
 ${isOn('mints')&&!vit()?`<button class="mkedit" data-act="nav" data-v="mints" style="margin-top:10px">${ic('pin',12)} Gérer les ateliers à localiser</button>`:''}`;
}
const xBack=`<button class="mkedit" data-act="geoPick" data-v="">${ic('x',12)} Vue d’ensemble</button>`;
function countrySheet(code,o){
 const l=o?o.l:[],dated=l.filter(hasYear),eras=XP_ERAS.map(e=>[e,dated.filter(i=>eraOf(i)===e).length]).filter(x=>x[1]);
 const den=new Map();l.forEach(i=>den.set(i.denomination,(den.get(i.denomination)||0)+qtyOf(i)));
 const un=H_UNIONS.filter(u=>u.m.some(m=>m[0]===code)),ev=H_EVENTS.filter(e=>e.n&&e.z.includes(code)).sort((a,b)=>a.a-b.a);
 const evs=ev.length>9?[...ev.filter(e=>e.t==='m'),...ev.filter(e=>e.t!=='m')].slice(0,9).sort((a,b)=>a.a-b.a):ev;
 const dy=new Map();H_RULERS.filter(r=>r.z.includes(code)).forEach(r=>{const o=dy.get(r.d)||dy.set(r.d,{d:r.d,a:r.a,b:r.b,n:0}).get(r.d);o.a=Math.min(o.a,r.a);o.b=Math.max(o.b,r.b);o.n++});
 const own=new Set(l.map(i=>(xRuler(i)||{}).d).filter(Boolean));
 return `<div class="xcs">${xBack}<span class="eyebrow">${esc(CONT[code]||'')}</span><h3>${esc(cname(code)||code)}</h3>
 ${l.length?`<p class="muted small">${pl(o.n,'exemplaire','exemplaires')}${dated.length?` · ${esc(xSpan(Math.min(...dated.map(i=>+i.year)),Math.max(...dated.map(i=>+i.year))))}`:''}</p>
  ${eras.length?`<div class="xeramini">${eras.map(([e,n])=>`<i style="flex:${n};--c:${e.c}" title="${esc(e.n)} : ${n}"></i>`).join('')}</div><div class="chips">${eras.map(([e,n])=>`<span class="chip"><i class="dot" style="background:${e.c}"></i>${esc(e.n)} · ${n}</span>`).join('')}</div>`:''}
  <h4>Dénominations</h4><div class="chips">${[...den].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([d,n])=>`<span class="chip acc">${esc(d)}${n>1?' ×'+n:''}</span>`).join('')}</div>`
 :`<p class="muted small">Aucune pièce de ce pays${XQ.geo.era?' pour cette époque':''} : de quoi compléter la carte.</p>`}
 ${dy.size?`<h4>Dynasties et régimes</h4><div class="xdynmini">${[...dy.values()].sort((a,b)=>a.a-b.a).map(d=>`<span class="${own.has(d.d)?'on':''}" title="${pl(d.n,'souverain','souverains')} dans le répertoire"><b>${esc(d.d)}</b><small>${esc(xSpan(d.a,Math.min(d.b,XP_YEAR)))}</small></span>`).join('')}</div>`:''}
 ${un.map(u=>{const m=u.m.find(x=>x[0]===code);return `<div class="xunion"><b>${ic('link',13)} ${esc(u.n)}</b> <span class="muted small">${m[1]}${m[2]?' – '+m[2]:' à aujourd’hui'}</span><p class="small">${esc(u.t)} ${xWiki(u.w)}</p></div>`}).join('')}
 ${evs.length?`<h4>Repères historiques</h4><ul class="xevlist">${evs.map(xEvRow).join('')}</ul>`:''}
 ${l.length?`<h4>Vos pièces</h4>${xChips(l.slice().sort((a,b)=>(+a.year||0)-(+b.year||0)))}<button class="btn sm" data-act="sunShow" data-c="${esc(code)}" style="margin-top:10px">${ic('search',14)} Voir dans la collection</button>`:vit()?'':`<button class="btn sm" data-act="add" data-country="${esc(code)}" style="margin-top:10px">${ic('plus',14)} Ajouter pour ce pays</button>`}</div>`;
}
function hoardSheet(h){
 const L=xOwned(),mine=L.filter(i=>hoardOf(i)===h),near=L.filter(i=>{if(!hasYear(i)||i.type==='note'||mine.includes(i))return false;const[a,b]=spanY(i);return a<=h.b&&b>=h.a});
 return `<div class="xcs">${xBack}<span class="eyebrow" style="color:#b45fb0">Trésor · découvert en ${esc(String(h.f))}</span><h3>${esc(h.n)}</h3><p>${esc(h.t)}.</p><p class="muted small">Monnaies ou objets de ${esc(fmtYear(h.a))} à ${esc(fmtYear(h.b))} environ. ${xWiki(h.w)}</p>
 ${mine.length?`<h4>Rattachées à ce trésor dans vos fiches</h4>${xChips(mine)}`:''}${near.length?`<h4>Vos pièces de la même époque</h4><p class="muted small">Même période seulement : cela ne veut pas dire qu’elles en proviennent.</p>${xChips(near,16)}`:''}</div>`;
}
const mintSheet=m=>`<div class="xcs">${xBack}<span class="eyebrow" style="color:#e0b04a">Atelier monétaire</span><h3>${esc(m.name)}</h3><p class="muted small">${pl(m.items.length,'pièce frappée ici','pièces frappées ici')}${m.unc?' · position approximative de la ville':''}</p>${xChips(m.items.slice().sort((a,b)=>(+a.year||0)-(+b.year||0)))}<p class="small" style="margin-top:8px">${xWiki('Atelier monétaire de '+m.name,'L’atelier sur Wikipédia')}</p></div>`;
Object.assign(ACT,{
 geoTab:t=>{XQ.geo.tab=t.dataset.v;render()},
 geoEra:t=>{XQ.geo.era=t.dataset.v;if(XQ.geo.sel&&XQ.geo.sel.k==='m')XQ.geo.sel=null;render()},
 geoPick:t=>{const v=t.dataset.v,k=t.dataset.k||'c';XQ.geo.sel=v?{k,id:v}:null;const s=$('#xpGeoSide');if(s){s.innerHTML=geoSide();s.scrollTop=0}geoMark()},
});
CH.geoLay=t=>{XQ.geo[t.dataset.k]=t.checked;geoDraw()};
const geoMark=()=>{const s=XQ.geo.sel;d3.selectAll('#xpMap path.xc').classed('sel',d=>!!s&&s.k==='c'&&d.code===s.id);d3.selectAll('#xpMap .xhoard,#xpMap .xmint').classed('sel',d=>!!s&&d.sk===s.k+':'+s.id)};
async function geoDraw(){
 const box=$('#xpMap');if(!box||!window.d3)return;let feats;
 try{feats=await loadWorld()}catch(e){box.innerHTML='<div class="empty"><b>Carte indisponible</b><p>Les contours du monde n’ont pas pu être chargés.</p></div>';return}
 if(!box.isConnected)return;
 const L=geoItems(),W=box.clientWidth||800,H=box.clientHeight||480,st=geoCounts(L),max=Math.max(1,...[...st.values()].map(o=>o.n));
 if(!XP_CENT){XP_CENT=new Map();feats.forEach(f=>{if(f.code)XP_CENT.set(f.code,bestCentroid(f))});const s=$('#xpGeoSide');if(s&&!XQ.geo.sel)s.innerHTML=geoSide()}
 const mx=$('#xpMax');if(mx)mx.textContent=max;
 const proj=d3.geoNaturalEarth1().fitExtent([[6,6],[W-6,H-6]],{type:'Sphere'}),path=d3.geoPath(proj),op=d3.scaleSqrt().domain([0,max]).range([.28,1]);
 box.innerHTML='';const svg=d3.select(box).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('width','100%').attr('height','100%').style('touch-action','none');
 const g=svg.append('g'),pick=(k,v)=>ACT.geoPick({dataset:{k,v:XQ.geo.sel&&XQ.geo.sel.k===k&&XQ.geo.sel.id===v?'':v}});
 svg.call(d3.zoom().scaleExtent([1,12]).translateExtent([[0,0],[W,H]]).on('zoom',e=>{g.attr('transform',e.transform);const k=Math.sqrt(e.transform.k);g.selectAll('.xmint').attr('r',d=>d.r/k);g.selectAll('.xhoard').attr('transform',d=>`translate(${d.p[0]},${d.p[1]}) scale(${1/k}) rotate(45)`);g.selectAll('.xc').attr('stroke-width',.6/e.transform.k)}));
 g.append('path').datum({type:'Sphere'}).attr('class','xsphere').attr('d',path);
 g.append('path').datum(d3.geoGraticule().step([30,30])()).attr('class','xgrat').attr('d',path);
 g.append('g').selectAll('path').data(feats).join('path').attr('class',d=>`xc${st.has(d.code)?' has':''}`).attr('d',path)
  .attr('fill-opacity',d=>st.has(d.code)?op(st.get(d.code).n):1).on('click',(e,d)=>{if(d.code)pick('c',d.code)})
  .append('title').text(d=>`${cname(d.code)||(d.properties&&d.properties.name)||''}${st.has(d.code)?' · '+pl(st.get(d.code).n,'exemplaire','exemplaires'):''}`);
 if(XQ.geo.hoards){const e=XP_ERAS.find(x=>x.k===XQ.geo.era),h=H_HOARDS.filter(x=>isFinite(x.lat)&&(!e||(x.a<e.b&&x.b>=e.a))).map(x=>({...x,sk:'h:'+x.k,p:proj([x.lon,x.lat])})).filter(x=>x.p);
  g.append('g').selectAll('rect').data(h).join('rect').attr('class','xhoard').attr('width',8).attr('height',8).attr('x',-4).attr('y',-4).attr('transform',d=>`translate(${d.p[0]},${d.p[1]}) rotate(45)`).on('click',(ev,d)=>pick('h',d.k))
   .append('title').text(d=>`${d.n} · découvert en ${d.f}`)}
 if(XQ.geo.mints){const m=geoMints(L).map(p=>({...p,sk:'m:'+p.k,r:3.5+Math.sqrt(p.items.length)*2.2,p:proj([p.lon,p.lat])})).filter(x=>x.p);
  g.append('g').selectAll('circle').data(m).join('circle').attr('class','xmint').attr('cx',d=>d.p[0]).attr('cy',d=>d.p[1]).attr('r',d=>d.r).on('click',(ev,d)=>pick('m',d.k))
   .append('title').text(d=>`Atelier : ${d.name} · ${pl(d.items.length,'pièce','pièces')}`)}
 geoMark();
}

/* =====================================================================
   HISTOIRE : onglets « Époques » et « Dynasties »
   ===================================================================== */
function xEvents(a,b,cs,max,kind){
 return H_EVENTS.filter(e=>e.n&&e.a<b&&e.b>=a&&(!kind||e.t===kind)&&(e.t==='m'||e.z.some(z=>cs.has(z))||(cs.has('R')&&e.z.includes('R')))).sort((x,y)=>(x.t==='m'?0:1)-(y.t==='m'?0:1)||x.a-y.a).slice(0,max).sort((x,y)=>x.a-y.a);
}
function hsEpoques(L){
 const dated=L.filter(hasYear),sel=XP_ERAS.find(e=>e.k===XQ.era)||null,cs=new Set(L.map(i=>i.country).filter(Boolean));if(L.some(isRoman))cs.add('R');
 const by=XP_ERAS.map(e=>({e,l:dated.filter(i=>eraOf(i)===e)}));
 const lesson=e=>{const l=by.find(x=>x.e===e).l,ev=xEvents(e.a,e.b,cs,sel?40:4,sel?XQ.kind:'');
  return `<article class="xlesson ${sel?'big':''}" style="--c:${e.c}">${sel?'':`<button class="xlhit" data-act="xpEra" data-k="${e.k}" aria-label="Explorer : ${esc(e.n)}"></button>`}
  <header><span class="xdot"></span><h3>${esc(e.n)}</h3><span class="muted small">${esc(xSpan(e.a,Math.min(e.b,XP_YEAR)))} · ${pl(l.length,'pièce','pièces')}</span></header>
  <p>${esc(e.t)}</p>${sel?`<div class="xkinds">${[['','Tout'],...Object.entries(XKIND).map(([k,v])=>[k,v[0]])].map(([k,n])=>`<button class="${XQ.kind===k?'on':''}" data-act="xpKind" data-v="${k}" style="--c:${k?xKind(k)[1]:'var(--accent)'}">${n}</button>`).join('')}</div>`:''}
  ${ev.length?`${sel?'':'<h4>Repères</h4>'}<ul class="xevlist">${ev.map(xEvRow).join('')}</ul>`:sel?'<p class="muted small">Aucun repère de ce type pour vos pays.</p>':''}
  ${sel&&l.length?`<h4>Vos pièces de cette époque</h4>${xChips(l.sort((a,b)=>+a.year-+b.year),60)}`:''}${sel?'':'<span class="xmore">Explorer '+ic('chev',13)+'</span>'}</article>`};
 return `<div class="xeras" role="group" aria-label="Époques">${by.map(({e,l})=>`<button class="xera ${sel===e?'on':''}" data-act="xpEra" data-k="${sel===e?'':e.k}" style="--c:${e.c};flex:${(Math.sqrt(l.length)+2).toFixed(2)} 1 0"><b>${esc(e.n)}</b><span>${l.length}</span></button>`).join('')}</div>
 <section class="panel glass xfrise"><div class="xfhead"><h3>${sel?esc(sel.n):'Votre collection dans le temps'}</h3>${sel?`<button class="mkedit" data-act="xpEra" data-k="">${ic('x',12)} Toutes les époques</button>`:''}<span class="muted small">Chaque pastille est une pièce, chaque losange un repère ${sel?'':'monétaire'}. Cliquez pour ouvrir.</span></div><div id="xpFrise"></div><div id="xpEv" class="xevbox" hidden></div></section>
 <div class="xlessons ${sel?'one':''}">${(sel?[sel]:XP_ERAS).map(lesson).join('')}</div>
 ${dated.length<L.length?`<p class="muted small" style="margin-top:10px">${pl(L.length-dated.length,'pièce sans année n’apparaît','pièces sans année n’apparaissent')} pas sur la frise.</p>`:''}`;
}
Object.assign(ACT,{xpEra:t=>{XQ.era=t.dataset.k||'';XQ.kind='';render()},xpKind:t=>{XQ.kind=t.dataset.v;render()},xpEvClose:()=>{const b=$('#xpEv');if(b)b.hidden=true}});
function friseDraw(){
 const box=$('#xpFrise');if(!box||!window.d3)return;
 const sel=XP_ERAS.find(e=>e.k===XQ.era)||null,W=box.clientWidth||900,mob=W<560,H=sel?(mob?300:340):(mob?240:280),P=14,top=34,bot=H-30;
 const end=sel?Math.min(sel.b,XP_YEAR+1):0,x=sel?d3.scaleLinear().domain([sel.a,end]).range([P,W-P]).clamp(true):(y=>P+xPos(y)*(W-2*P));
 const L=hsOwned(),items=L.filter(hasYear).filter(i=>!sel||(+i.year>=sel.a&&+i.year<sel.b)).slice(0,800);
 box.innerHTML='';const svg=d3.select(box).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('width','100%').attr('height',H);
 (sel?[sel]:XP_ERAS).forEach(e=>{const x0=x(e.a),x1=x(Math.min(e.b,2030));
  svg.append('rect').attr('x',x0+1).attr('y',top-4).attr('width',Math.max(0,x1-x0-2)).attr('height',bot-top+4).attr('rx',12).attr('fill',e.c).attr('fill-opacity',.08).attr('stroke',e.c).attr('stroke-opacity',.22);
  if(!sel)svg.append('text').attr('x',(x0+x1)/2).attr('y',bot+20).attr('text-anchor','middle').attr('class','xfl').attr('fill',e.c).text(mob?e.n.split(' ')[0]:e.n)});
 const ticks=sel?d3.scaleLinear().domain([sel.a,end]).ticks(Math.max(3,Math.floor(W/110))):XP_BRK.slice(1,5);
 ticks.forEach(v=>{svg.append('line').attr('x1',x(v)).attr('x2',x(v)).attr('y1',top-4).attr('y2',bot).attr('class','xftick');svg.append('text').attr('x',x(v)).attr('y',sel?bot+20:top-10).attr('text-anchor','middle').attr('class','xfy').text(fmtYear(v))});
 const cs=new Set(items.map(i=>i.country));if(items.some(isRoman))cs.add('R');
 const evs=H_EVENTS.filter(e=>e.n&&e.a>=-800&&(sel?(e.a>=sel.a&&e.a<sel.b&&(!XQ.kind||e.t===XQ.kind)&&(e.t==='m'||e.z.some(z=>cs.has(z)))):e.t==='m'));
 const showEv=e=>{const b=$('#xpEv');if(!b)return;b.hidden=false;const[k,c]=xKind(e.t);b.style.setProperty('--c',c);b.innerHTML=`<span class="xkind" style="--c:${c}">${k}</span><b>${esc(xSpan(e.a,e.b))}</b><span>${esc(e.n)} ${e.w?wikiA(e.w):''}</span><button class="x" data-act="xpEvClose" aria-label="Fermer">${ic('x',14)}</button>`};
 svg.append('g').selectAll('path').data(evs).join('path').attr('d',d3.symbol(d3.symbolDiamond,sel?80:52)).attr('transform',d=>`translate(${x(d.a)},${top+9})`).attr('fill',d=>xKind(d.t)[1]).attr('class','xfev').on('click',(e,d)=>showEv(d)).append('title').text(d=>`${xSpan(d.a,d.b)} · ${d.n}`);
 const r=sel?(mob?8:11):(mob?4.5:6),mid=(top+24+bot)/2,nodes=items.map(i=>({it:i,x0:x(+i.year),x:x(+i.year),y:mid}));
 const sim=d3.forceSimulation(nodes).force('x',d3.forceX(d=>d.x0).strength(1)).force('y',d3.forceY(mid).strength(.06)).force('c',d3.forceCollide(r+1)).stop();
 for(let k=0;k<180;k++)sim.tick();
 nodes.forEach(d=>{d.y=Math.max(top+22+r,Math.min(bot-r,d.y))});
 const g=svg.append('g').selectAll('g').data(nodes).join('g').attr('class','xfc').attr('transform',d=>`translate(${d.x},${d.y})`).on('click',(e,d)=>openDetail(d.it.id));
 g.append('circle').attr('r',r).attr('fill',d=>eraOf(d.it).c).attr('stroke','var(--surface-solid)').attr('stroke-width',1.5);
 if(sel)g.filter(d=>!!thumbSrc(d.it)).append('image').attr('href',d=>thumbSrc(d.it)).attr('x',-r+1.5).attr('y',-r+1.5).attr('width',2*r-3).attr('height',2*r-3).attr('clip-path',`circle(${r-1.5}px at ${r-1.5}px ${r-1.5}px)`).attr('preserveAspectRatio','xMidYMid slice');
 g.append('title').text(d=>`${d.it.denomination} · ${fmtYear(d.it.year)}${d.it.country?' · '+cname(d.it.country):''}`);
}

/* ---------- dynasties ---------- */
function dynData(L){
 const D=new Map(),get=n=>{const k=norm(n);return D.get(k)||D.set(k,{k,name:n,rulers:new Map(),items:[]}).get(k)};
 for(const it of L){const r=xRuler(it),dn=(it.dynasty||'').trim()||(r&&r.d)||'';if(!dn)continue;const d=get(dn);d.items.push(it);
  const rn=r?r.n:(it.ruler||'').trim()||'Souverain non renseigné',R=d.rulers.get(rn)||d.rulers.set(rn,{n:rn,ref:r,items:[]}).get(rn);if(r&&!R.ref)R.ref=r;R.items.push(it)}
 for(const d of D.values())H_RULERS.filter(r=>norm(r.d)===d.k).forEach(r=>{const R=d.rulers.get(r.n);if(!R)d.rulers.set(r.n,{n:r.n,ref:r,items:[]});else if(!R.ref)R.ref=r});
 const q=norm(XQ.dyn.q);
 return [...D.values()].map(d=>{const rs=[...d.rulers.values()];
  rs.forEach(R=>{const ys=R.items.filter(hasYear).map(i=>+i.year);R.a=R.ref?R.ref.a:(ys.length?Math.min(...ys):null);R.b=R.ref?Math.min(R.ref.b,XP_YEAR):(ys.length?Math.max(...ys):null)});
  const dt=rs.filter(R=>R.a!=null);d.a=dt.length?Math.min(...dt.map(R=>R.a)):null;d.b=dt.length?Math.max(...dt.map(R=>R.b)):null;
  d.rs=rs.sort((x,y)=>(x.a??1e9)-(y.a??1e9));d.own=rs.filter(R=>R.items.length).length;d.c=d.a!=null?eraOfY(d.a).c:'#7d8288';d.id='dyn-'+d.k.replace(/[^a-z0-9]+/g,'-');return d})
  .filter(d=>!q||norm(d.name+' '+d.rs.map(r=>r.n).join(' ')).includes(q)).sort((a,b)=>(a.a??1e9)-(b.a??1e9));
}
const dynSeg=()=>`<div class="seg">${[['frise','Frise des règnes'],['tree','Arbre généalogique']].map(([k,l])=>`<button class="${(XQ.dyn.view||'frise')===k?'on':''}" data-act="dynView" data-v="${k}">${l}</button>`).join('')}</div>`;
const dynSearch=()=>`<label class="search">${ic('search')}<input data-ch="xpDynQ" value="${esc(XQ.dyn.q)}" placeholder="Dynastie ou souverain" aria-label="Chercher une dynastie ou un souverain"></label>`;
function hsDyn(L){
 if(XQ.dyn.view==='tree')return `<div class="panel glass xdynbar">${dynSeg()}${dynSearch()}<button class="btn sm ${XQ.dyn.all?'primary':''}" data-act="kinAll">${ic('tree',14)} Toutes les familles</button></div>${hsKin(L)}`;
 const ds=dynData(L),rest=L.filter(i=>!i.dynasty&&!xRuler(i)).length,dd=ds.filter(d=>d.a!=null);
 const lanes=[];dd.forEach(d=>{const a=xPos(d.a),b=Math.max(xPos(d.b),a+.014);let i=lanes.findIndex(e=>e<a-.004);if(i<0){lanes.push(0);i=lanes.length-1}lanes[i]=b;d.lane=i;d.pa=a;d.pb=b});
 const ov=dd.length?`<section class="panel glass xdynov"><h3>${ic('clock',15)} Toutes vos dynasties</h3><div class="xdovt" style="height:${lanes.length*28+8}px">${XP_ERAS.map((e,i)=>`<span class="xdove" style="left:${i*20}%;--c:${e.c}"></span>`).join('')}${dd.map(d=>`<button class="xdovb" data-act="xpDynGo" data-id="${d.id}" style="left:${d.pa*100}%;width:${(d.pb-d.pa)*100}%;top:${d.lane*28+4}px;--c:${d.c}" title="${esc(d.name)} · ${esc(xSpan(d.a,d.b))}"><span>${esc(d.name)}</span></button>`).join('')}</div><div class="xdova">${XP_ERAS.map(e=>`<span style="--c:${e.c}">${esc(e.n)}</span>`).join('')}</div></section>`:'';
 const lane=d=>{const span=Math.max(1,(d.b??0)-(d.a??0)),s=XQ.dyn.sel,sel=s&&s.d===d.k?d.rulers.get(s.r):null,dated=d.rs.filter(R=>R.a!=null),rows=[];
  dated.forEach(R=>{let i=rows.findIndex(e=>e<=R.a);if(i<0){rows.push(0);i=rows.length-1}rows[i]=Math.max(R.b,R.a+1);R.row=i});   // règnes simultanés (co-empereurs, régences) : une ligne de plus
  return `<section class="panel glass xdyn" id="${d.id}" style="--c:${d.c}"><header><div><h3>${esc(d.name)}</h3><span class="muted small">${d.a!=null?esc(xSpan(d.a,d.b))+' · '+pl(Math.max(1,d.b-d.a),'an','ans')+' · ':''}${pl(d.items.length,'pièce','pièces')}</span></div>
   <div class="xprog" title="${d.own} souverains représentés sur ${d.rs.length}"><b>${d.own}<small> / ${d.rs.length}</small></b><span>souverains</span><div class="xbar"><i style="width:${Math.round(d.own/d.rs.length*100)}%"></i></div></div></header>
   ${dated.length?`<div class="xtrack" style="height:${rows.length*30+8}px">${dated.map(R=>{const w=Math.max(.9,(Math.max(R.b,R.a+1)-R.a)/span*100),l=Math.min(99.1,(R.a-d.a)/span*100);return `<button class="xreign ${R.items.length?'own':''} ${sel===R?'on':''}" data-act="xpRuler" data-d="${esc(d.k)}" data-r="${esc(R.n)}" style="left:${l}%;width:${Math.min(w,100-l)}%;top:${R.row*30+5}px" title="${esc(R.n)} · ${esc(xSpan(R.a,R.b))}${R.items.length?' · '+pl(R.items.length,'pièce','pièces'):''}">${w>10?`<span>${esc(R.n)}</span>`:''}${R.items.length?`<b>${R.items.length}</b>`:''}</button>`}).join('')}</div><div class="xtrax"><span>${esc(fmtYear(d.a))}</span><span>${esc(fmtYear(d.b))}</span></div>`:''}
   <div class="xsucc">${d.rs.map(R=>`<button class="xsr ${R.items.length?'own':''} ${sel===R?'on':''}" data-act="xpRuler" data-d="${esc(d.k)}" data-r="${esc(R.n)}">${R.items.length?ic('check',11):'<i></i>'}${esc(R.n)}${R.a!=null?` <small>${esc(fmtYear(R.a))}</small>`:''}</button>`).join('')}</div>
   ${sel?rulerCard(d,sel):''}</section>`};
 const g=hsGroups(L),sec=(t,l)=>l.length?`<section class="nbgroup"><h2>${t}</h2><div class="nbwho">${l.map(personCard).join('')}</div></section>`:'';
 return `<div class="panel glass xdynbar">${dynSeg()}${dynSearch()}<span class="muted small">Barres pleines : règnes représentés dans la collection. En pointillés : souverains du répertoire qui vous manquent.${rest?' '+pl(rest,'fiche n’a','fiches n’ont')+' ni dynastie ni souverain reconnu.':''}</span></div>
 ${ds.length?ov+ds.map(lane).join(''):`<div class="empty glass"><b>Aucune dynastie à afficher</b><p>Renseignez « Souverain » ou « Dynastie » dans vos fiches (Louis XV, Capétiens…) : la frise se construit seule, avec les souverains qui vous manquent.</p></div>`}
 ${sec('Personnages des billets',g.P)}${sec('Graveurs',g.E.sort((a,b)=>b.its.length-a.its.length))}`;
}
function rulerCard(d,R){
 const r=R.ref,cs=new Set(r?r.z:[]),ev=R.a!=null?H_EVENTS.filter(e=>e.n&&e.a<=R.b&&e.b>=R.a&&(!r||e.z.some(z=>cs.has(z)))).sort((a,b)=>a.a-b.a).slice(0,8):[];
 const c=state.people.find(p=>p.id===norm(R.n)),w=c?c.title:xRName(r);
 return `<div class="xrcard"><div class="xrh"><div><span class="eyebrow">${esc(d.name)}</span><h4>${esc(R.n)}</h4><span class="muted small">${R.a!=null?`Règne : ${esc(xSpan(R.a,R.b))} · ${pl(Math.max(1,R.b-R.a),'an','ans')}`:'Dates de règne inconnues'}</span></div><button class="x" data-act="xpRuler" data-d="${esc(d.k)}" data-r="${esc(R.n)}" aria-label="Fermer">${ic('x',16)}</button></div>
 ${c&&c.text?`<p class="small">${esc(c.text)}</p><p class="muted small">${wikiA(c.title)}, CC BY-SA 4.0</p>`:w&&!vit()?`<p><button class="mkedit" data-act="ppl" data-n="${esc(R.n)}" data-w="${esc(w)}">${ic('book',12)} Charger la notice Wikipédia</button></p>`:''}
 ${R.items.length?`<h5>Vos pièces</h5>${xChips(R.items.sort((a,b)=>(+a.year||0)-(+b.year||0)))}`:`<p class="small">Aucune pièce de ce règne dans la collection.${vit()?'':` <button class="mkedit" data-act="xpWish" data-r="${esc(R.n)}" data-d="${esc(d.name)}">${ic('star',12)} Ajouter un souhait</button>`}</p>`}
 ${ev.length?`<h5>Pendant ce règne</h5><ul class="xevlist">${ev.map(xEvRow).join('')}</ul>`:''}
 ${w?`<p class="small" style="margin-top:8px">${wikiA(w,'Biographie sur Wikipédia')}</p>`:''}</div>`;
}
/* ---------- arbres généalogiques (données : data-genealogie.js) ---------- */
let KIN=null;
function kinGraph(){
 if(KIN)return KIN;
 const P=new Map(),R=new Map(H_RULERS.map(r=>[r.n,r]));
 const node=s=>{const[n,d]=s.split('~');let o=P.get(n);if(!o){o={n,r:R.get(n)||null,kids:[],par:null,pt:'f',sec:[],sp:[]};P.set(n,o)}
  if(d!==undefined){const[a,b]=d.split('/');o.a=a===''||a==='?'?null:+a;o.b=b==='?'?null:b===''?'':+b}return o};
 H_KIN.forEach(({c,p,t})=>{if(t==='s'){node(p).sp.push(c.split('~')[0]);if(c.includes('~'))node(c);return}const C=node(c),Pa=node(p);if(t==='p')C.sec.push(Pa);else if(!C.par){C.par=Pa;C.pt=t;Pa.kids.push(C)}});
 const all=[...P.values()].filter(o=>o.par||o.kids.length||o.sec.length||[...P.values()].some(x=>x.sec.includes(o))),adj=new Map(all.map(o=>[o,new Set()])),comp=new Map();let k=0;
 all.forEach(o=>{if(o.par&&adj.has(o.par)){adj.get(o).add(o.par);adj.get(o.par).add(o)}o.sec.forEach(s=>{if(adj.has(s)){adj.get(o).add(s);adj.get(s).add(o)}})});
 all.forEach(o=>{if(comp.has(o))return;const q=[o];comp.set(o,k);while(q.length)adj.get(q.pop()).forEach(y=>{if(!comp.has(y)){comp.set(y,k);q.push(y)}});k++});
 const C=[...Array(k)].map((_,i)=>{const ns=all.filter(o=>comp.get(o)===i),rs=ns.filter(o=>o.r);
  return{k:i,ns,roots:ns.filter(o=>!o.par),ds:[...new Set(rs.map(o=>o.r.d))],a:Math.min(...ns.map(o=>o.r?o.r.a:o.a??1e9)),b:Math.max(...ns.map(o=>o.r?Math.min(o.r.b,XP_YEAR):(o.b||o.a||-1e9))),n:rs.length}}).filter(c=>c.n>=2).sort((x,y)=>x.a-y.a);
 return KIN={P,C};
}
const kinMine=()=>{const m=new Map();xOwned().forEach(i=>{const r=xRuler(i);if(r)(m.get(r.n)||m.set(r.n,[]).get(r.n)).push(i)});return m};
function hsKin(L){
 const{C}=kinGraph(),mine=kinMine(),own=new Set(dynData(L).map(d=>d.k)),q=norm(XQ.dyn.q);
 const vis=C.filter(c=>(XQ.dyn.all||c.ds.some(d=>own.has(norm(d))))&&(!q||norm(c.ds.join(' ')+' '+c.ns.map(o=>o.n).join(' ')).includes(q)));
 const sel=XQ.dyn.tsel&&kinGraph().P.get(XQ.dyn.tsel);
 return `<div class="xkinleg"><span><i class="kl own"></i>Règne représenté</span><span><i class="kl miss"></i>Souverain qui vous manque</span><span><i class="kl per"></i>Autre membre de la famille</span><span><i class="kll f"></i>Filiation</span><span><i class="kll a"></i>Adoption</span><span><i class="kll p"></i>Second parent</span><span class="muted small">Glisser pour déplacer, molette ou pincement pour zoomer.</span></div>
 ${vis.length?vis.map(c=>{const got=c.ns.filter(o=>o.r&&mine.has(o.n)).length,s=sel&&c.ns.includes(sel)?sel:null;
  return `<section class="panel glass xkin" style="--c:${eraOfY(c.a).c}"><header><div><h3>${esc(c.ds.join(' · '))}</h3><span class="muted small">${esc(xSpan(c.a,c.b))} · ${pl(c.n,'souverain','souverains')} dans l’arbre · ${got} représenté${got>1?'s':''}</span></div><button class="mkedit" data-act="kinFit" data-k="${c.k}">${ic('target',12)} Recentrer</button></header>
  <div class="xkinbox" id="kin-${c.k}" data-k="${c.k}"></div>${s?kinCard(s,mine):''}</section>`}).join('')
 :`<div class="empty glass"><b>Aucun arbre pour ces dynasties</b><p>Les généalogies couvrent les grandes maisons d’Europe, de Rome, de Chine, du Japon et ottomanes. ${XQ.dyn.all?'':'Affichez toutes les familles pour les parcourir.'}</p></div>`}
 <p class="muted small" style="margin-top:8px">Arbres simplifiés : ils suivent la ligne de succession et omettent la plupart des frères, sœurs et alliances. Les longues lignées sans souverain du répertoire sont resserrées en un seul maillon.</p>`;
}
function kinCard(o,mine){
 const r=o.r;if(!r)return'';const its=mine.get(o.n)||[],d={k:norm(r.d),name:r.d},R={n:o.n,ref:r,items:its,a:r.a,b:Math.min(r.b,XP_YEAR)};
 return rulerCard(d,R).replace(/data-act="xpRuler"[^>]*aria-label="Fermer"/,'data-act="kinPick" data-n="" aria-label="Fermer"');
}
function kinDraw(){
 const{C}=kinGraph(),mine=kinMine();
 $$('.xkinbox').forEach(box=>{
  const c=C.find(x=>x.k===+box.dataset.k);if(!c||!window.d3)return;
  const hn=o=>{const run=[o];while(!run[run.length-1].r&&run[run.length-1].kids.length===1&&!run[run.length-1].kids[0].r&&run[run.length-1].kids[0].kids.length===1)run.push(run[run.length-1].kids[0]);
   if(run.length>=3){const last=run[run.length-1];return{o:last,chain:run,children:last.kids.map(hn)}}return{o,children:o.kids.map(hn)}};
  const root=d3.hierarchy({root:1,children:c.roots.map(hn)}),DX=158,DY=86;
  d3.tree().nodeSize([DX,DY]).separation((a,b)=>a.parent===b.parent?1:1.2)(root);
  const ns=root.descendants().filter(d=>!d.data.root),pos=new Map();ns.forEach(d=>{(d.data.chain||[d.data.o]).forEach(o=>pos.set(o,d))});
  const x0=Math.min(...ns.map(d=>d.x))-DX/2,x1=Math.max(...ns.map(d=>d.x))+DX/2,y0=Math.min(...ns.map(d=>d.y))-30,y1=Math.max(...ns.map(d=>d.y))+60;
  const W=box.clientWidth||900,H=box.clientHeight||520;box.innerHTML='';
  const svg=d3.select(box).append('svg').attr('width','100%').attr('height','100%').attr('viewBox',`0 0 ${W} ${H}`).style('touch-action','none'),g=svg.append('g');
  const zoom=d3.zoom().scaleExtent([.25,2.2]).on('zoom',e=>g.attr('transform',e.transform));svg.call(zoom);
  const link=d3.linkVertical().x(d=>d.x).y(d=>d.y);
  g.append('g').selectAll('path').data(root.links().filter(l=>!l.source.data.root)).join('path').attr('class',l=>'kln '+(l.target.data.o.pt==='a'&&!l.target.data.chain?'a':'f')).attr('d',l=>link({source:{x:l.source.x,y:l.source.y+18},target:{x:l.target.x,y:l.target.y-18}}));
  const sec=[];c.ns.forEach(o=>o.sec.forEach(p=>{const a=pos.get(p),b=pos.get(o);if(a&&b&&a!==b)sec.push([a,b])}));
  g.append('g').selectAll('path').data(sec).join('path').attr('class','kln p').attr('d',([a,b])=>`M${a.x},${a.y}C${a.x},${(a.y+b.y)/2} ${b.x},${(a.y+b.y)/2} ${b.x},${b.y-16}`);
  const N=g.append('g').selectAll('g').data(ns).join('g').attr('transform',d=>`translate(${d.x},${d.y})`).attr('class',d=>{const o=d.data.o;return 'kn '+(d.data.chain?'chain':o.r?(mine.has(o.n)?'own':'miss'):'per')+(XQ.dyn.tsel===o.n?' sel':'')});
  N.each(function(d){const el=d3.select(this),o=d.data.o,its=mine.get(o.n)||[],col=o.r?eraOfY(o.r.a).c:'var(--muted)';
   if(d.data.chain){el.append('rect').attr('x',-20).attr('y',-9).attr('width',40).attr('height',18).attr('rx',9);el.append('text').attr('class','knc').attr('dy','.35em').attr('text-anchor','middle').text('⋯');
    el.append('text').attr('class','kns').attr('y',24).attr('text-anchor','middle').text(`${d.data.chain.length} générations`);el.append('title').text(d.data.chain.map(x=>x.n+(x.a!=null?` (${fmtYear(x.a)}–${x.b===''?'':fmtYear(x.b)})`:'')).join('\n'));return}
   const r=o.r?(its.length?17:13):6;
   el.append('circle').attr('r',r).style('--c',col);
   if(its.length&&thumbSrc(its[0]))el.append('image').attr('href',thumbSrc(its[0])).attr('x',-r+2).attr('y',-r+2).attr('width',2*r-4).attr('height',2*r-4).attr('clip-path',`circle(${r-2}px at ${r-2}px ${r-2}px)`).attr('preserveAspectRatio','xMidYMid slice');
   if(its.length>1)el.append('g').attr('transform',`translate(${r-3},${-r+3})`).call(b=>{b.append('circle').attr('r',8).attr('class','knb');b.append('text').attr('class','knbt').attr('dy','.35em').attr('text-anchor','middle').text(its.length)});
   const words=o.n.length>20?[o.n.slice(0,o.n.lastIndexOf(' ',20)>6?o.n.lastIndexOf(' ',20):20),o.n.slice(o.n.lastIndexOf(' ',20)>6?o.n.lastIndexOf(' ',20)+1:20)]:[o.n];
   const t=el.append('text').attr('class','knn').attr('text-anchor','middle').attr('y',r+14);words.forEach((w,i)=>t.append('tspan').attr('x',0).attr('dy',i?13:0).text(w));
   const sub=o.r?`r. ${fmtYear(o.r.a)}–${o.r.b>=9999?'':fmtYear(Math.min(o.r.b,XP_YEAR))}`:o.a!=null?`${fmtYear(o.a)}–${o.b===''?'':o.b!=null?fmtYear(o.b):'?'}`:'';
   if(sub)el.append('text').attr('class','kns').attr('text-anchor','middle').attr('y',r+14+words.length*13).text(sub);
   if(o.sp.length)el.append('text').attr('class','knsp').attr('text-anchor','middle').attr('y',r+27+words.length*13).text('⚭ '+o.sp.join(', ').slice(0,28));
   el.append('title').text(`${o.n}${o.r?` · ${o.r.d}`:''}${its.length?` · ${pl(its.length,'pièce','pièces')}`:''}`);
  });
  N.filter(d=>!!d.data.o.r&&!d.data.chain).style('cursor','pointer').on('click',(e,d)=>ACT.kinPick({dataset:{n:d.data.o.n}}));
  const fit=()=>{const bw=x1-x0,bh=y1-y0;let k=Math.min(1.1,W/bw,H/bh);let tx=W/2-k*(x0+x1)/2,ty=(H-k*bh)/2-k*y0;
   if(k<.62){k=.8;const f=ns.find(d=>XQ.dyn.tsel===d.data.o.n)||ns.find(d=>mine.has(d.data.o.n))||ns[0];tx=W/2-k*f.x;ty=H/3-k*f.y}
   svg.call(zoom.transform,d3.zoomIdentity.translate(tx,ty).scale(k))};
  fit();box._fit=fit;
 });
}
Object.assign(ACT,{
 kinPick:t=>{const n=t.dataset.n;XQ.dyn.tsel=n&&XQ.dyn.tsel!==n?n:null;const y=scrollY;render();scrollTo(0,y)},
 kinFit:t=>{const b=document.getElementById('kin-'+t.dataset.k);if(b&&b._fit)b._fit()},
 dynView:t=>{XQ.dyn.view=t.dataset.v;render()},
 kinAll:t=>{XQ.dyn.all=!XQ.dyn.all;render()},
});
CH.xpDynQ=t=>{XQ.dyn.q=t.value;render();const i=$('[data-ch=xpDynQ]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}};
Object.assign(ACT,{
 xpRuler:t=>{const s=XQ.dyn.sel,d=t.dataset.d,r=t.dataset.r;XQ.dyn.sel=s&&s.d===d&&s.r===r?null:{d,r};const y=scrollY;render();scrollTo(0,y)},
 xpDynGo:t=>{const el=document.getElementById(t.dataset.id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},
 xpWish:t=>openForm(null,{status:'wish',ruler:t.dataset.r,dynasty:t.dataset.d}),
});

/* =====================================================================
   APPRENDRE : quiz et parcours
   ===================================================================== */
addModule('learn','Apprendre','target','Quiz tiré de vos pièces et des repères historiques, parcours guidés.',{after:'histoire',view:()=>viewLearn(),vit:true});
const xRnd=a=>a[Math.floor(Math.random()*a.length)];
const xShuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const xOpts=(ok,p)=>xShuf([ok,...xShuf([...new Set(p.filter(x=>x&&x!==ok))]).slice(0,3)]);
function quizGens(){
 const L=xOwned(),cs=new Set(L.map(i=>i.country).filter(Boolean)),G=[];
 const withC=L.filter(i=>i.country&&cname(i.country)&&CONT[i.country]);
 if(withC.length)G.push(()=>{const it=xRnd(withC),c=CONT[it.country],u=H_UNIONS.find(u=>u.m.some(m=>m[0]===it.country));
  return{k:'Géographie',q:'De quel pays vient cette pièce ?',it,hide:'country',ok:cname(it.country),o:xOpts(cname(it.country),COUNTRIES.filter(x=>CONT[x.id]===c).map(x=>x.name)),ex:`${it.denomination}${hasYear(it)?', '+fmtYear(it.year):''} : ${cname(it.country)} (${c}).${u?' Ce pays a fait partie de l’'+u.n.replace(/^Union /,'union ')+'.':''}`}});
 const withY=L.filter(hasYear);
 if(withY.length)G.push(()=>{const it=xRnd(withY),y=+it.year,ok=xCentury(y),e=eraOfY(y);
  return{k:'Histoire',q:'En quel siècle cette pièce a-t-elle été frappée ?',it,hide:'year',ok,o:xOpts(ok,[-3,-2,-1,1,2,3].map(d=>y+d*100).filter(v=>v<=XP_YEAR).map(xCentury)),ex:`Elle date de ${fmtYear(y)} : ${e.n}. ${e.t.split('. ')[0]}.`}});
 const withR=L.filter(i=>xRuler(i));
 if(withR.length)G.push(()=>{const it=xRnd(withR),r=xRuler(it);
  return{k:'Dynasties',q:'Sous quel souverain cette pièce a-t-elle été frappée ?',it,hide:'ruler',ok:r.n,o:xOpts(r.n,H_RULERS.filter(x=>x!==r&&Math.abs(x.a-r.a)<250).map(x=>x.n)),ex:`${r.n} (${r.d}) a régné de ${fmtYear(r.a)} à ${r.b>=9999?'aujourd’hui':fmtYear(r.b)}.`,w:xRName(r)}});
 const rs=H_RULERS.filter(r=>r.b<9999&&r.b-r.a>=4&&r.z.some(z=>z==='R'?L.some(isRoman):cs.has(z)));
 if(rs.length)G.push(()=>{const r=xRnd(rs),z=r.z.find(z=>z==='R'||cs.has(z)),y=r.a+1+Math.floor(Math.random()*(r.b-r.a-1));
  return{k:'Dynasties',q:`${z==='R'?'Rome':cname(z)}, ${fmtYear(y)} : qui régnait ?`,ok:r.n,o:xOpts(r.n,H_RULERS.filter(x=>x!==r&&x.z.includes(z)&&!(x.a<=y&&x.b>=y)).sort((a,b)=>Math.abs(a.a-y)-Math.abs(b.a-y)).slice(0,8).map(x=>x.n)),ex:`${r.n}, de la dynastie ${r.d}, a régné de ${fmtYear(r.a)} à ${fmtYear(r.b)}.`,w:xRName(r)}});
 G.push(()=>{const f=xRnd(H_FAMILIES);return{k:'Monnaies',q:`${f.n} : de quelle monnaie tout est-il parti ?`,ok:f.root,o:xOpts(f.root,H_FAMILIES.map(x=>x.root)),ex:f.t,w:f.w}});
 G.push(()=>{const e=xRnd(H_EVENTS.filter(e=>e.t==='m'&&e.n)),ok=fmtYear(e.a);
  return{k:'Histoire',q:`En quelle année ? ${e.n}`,ok,o:xOpts(ok,[-150,-60,-25,25,60,150].map(x=>e.a+x).filter(y=>y<=XP_YEAR).map(fmtYear)),ex:`${e.n} : ${xSpan(e.a,e.b)}.`,w:e.w}});
 G.push(()=>{const u=xRnd(H_UNIONS),mem=u.m.map(m=>m[0]),pk=xRnd(mem),c=CONT[pk]||'Europe',ok=cname(pk);
  return{k:'Géographie',q:`Lequel de ces pays a fait partie de cette union : ${u.n} ?`,ok,o:xOpts(ok,COUNTRIES.filter(x=>CONT[x.id]===c&&!mem.includes(x.id)).map(x=>x.name)),ex:u.t,w:u.w}});
 G.push(()=>{const h=xRnd(H_HOARDS.filter(x=>x.f)),ok=xCentury(h.a);return{k:'Trésors',q:`${h.n} : de quand datent les monnaies les plus anciennes ?`,ok,o:xOpts(ok,[-4,-2,-1,1,2,4].map(d=>xCentury(h.a+d*100))),ex:`${h.t}. Découvert en ${h.f}, il contient des monnaies de ${fmtYear(h.a)} à ${fmtYear(h.b)} environ.`,w:h.w}});
 return G;
}
function quizNew(){const G=quizGens(),qs=[];let guard=0;while(qs.length<10&&guard++<80){let q=null;try{q=xRnd(G)()}catch(e){q=null}if(q&&q.o.length>=3&&!qs.some(x=>x.q===q.q))qs.push(q)}XQ.quiz={qs,i:0,ok:0,ans:null,streak:0,best:0}}
function factOfDay(){const all=[...H_FAMILIES.map(f=>({h:f.n,s:f.root,t:f.t,w:f.w})),...H_UNIONS.map(u=>({h:u.n,s:'Union monétaire',t:u.t,w:u.w})),...H_HOARDS.filter(h=>h.t).map(h=>({h:h.n,s:'Trésor, découvert en '+h.f,t:h.t+'.',w:h.w}))];return all[Math.floor(Date.now()/864e5)%all.length]}
function viewLearn(){
 const t=XQ.learn;
 return xHead('Apprendre','Testez et enrichissez vos connaissances à partir de votre propre collection.')+xTabs(t,[['quiz','Quiz','target'],['tours','Parcours guidés','book']],'learnTab')+(t==='tours'?hsTours(hsOwned()):viewQuiz());
}
ACT.learnTab=t=>{XQ.learn=t.dataset.v;HS.tour=null;render()};
function viewQuiz(){
 const Q=XQ.quiz,best=state.settings.quizBest||0,f=factOfDay();
 const fact=`<aside class="panel glass xfact"><span class="eyebrow">${ic('bulb',13)} Le saviez-vous ?</span><h3>${esc(f.h)}</h3><p class="muted small">${esc(f.s)}</p><p>${esc(f.t)}</p>${xWiki(f.w)}</aside>`;
 if(!Q)return `<div class="xqwrap"><section class="panel glass xquiz xqintro"><span class="xqbig">${ic('target',34)}</span><h2>Dix questions, chacune expliquée</h2><p>Tirées de <b>vos pièces</b> (pays, siècle, souverain) et des repères de l’app : familles de monnaies, unions monétaires, trésors, grandes dates.</p>${best?`<p class="muted small">Meilleur score : ${best} / 10</p>`:''}<button class="btn primary" data-act="xpQuizStart">${ic('target',16)} Commencer</button></section>${fact}</div>`;
 if(Q.i>=Q.qs.length){const n=Q.ok,msg=n>=9?'Remarquable : un vrai numismate.':n>=7?'Très bien : l’histoire n’a plus beaucoup de secrets pour vous.':n>=4?'Pas mal : chaque partie en apprend un peu plus.':'Un début : les explications sont là pour ça.';
  return `<div class="xqwrap"><section class="panel glass xquiz xqintro"><span class="xqbig">${n>=7?ic('star',34):ic('book',34)}</span><h2>${n} / ${Q.qs.length}</h2><p>${msg}</p><p class="muted small">Meilleure série : ${Q.best} · record : ${Math.max(best,n)} / 10</p><button class="btn primary" data-act="xpQuizStart">${ic('repeat',16)} Nouvelle partie</button></section>${fact}</div>`}
 const q=Q.qs[Q.i],a=Q.ans,it=q.it,src=it&&thumbSrc(it);
 const meta=it?[q.hide!=='country'&&it.country?cname(it.country):'',q.hide!=='year'&&hasYear(it)?fmtYear(it.year):'',q.hide!=='ruler'&&q.hide!=='country'&&it.ruler?it.ruler:''].filter(Boolean).join(' · '):'';
 return `<section class="panel glass xquiz"><div class="xqtop"><span class="chip acc">${esc(q.k)}</span><span class="muted small">Question ${Q.i+1} / ${Q.qs.length} · ${pl(Q.ok,'bonne réponse','bonnes réponses')}${Q.streak>1?` · série de ${Q.streak}`:''}</span></div><div class="xbar xqprog"><i style="width:${(Q.i+(a!=null?1:0))/Q.qs.length*100}%"></i></div>
 <div class="xqbody ${it?'':'noimg'}">${it?`<figure class="xqcoin">${src?`<img src="${esc(src)}" alt="">`:`<span class="ph">${ic(it.type==='note'?'note':'coin',48)}</span>`}<figcaption><b>${esc(it.denomination)}</b>${meta?`<span>${esc(meta)}</span>`:''}</figcaption></figure>`:''}
 <div class="xqmain"><h2>${esc(q.q)}</h2><div class="xqopts">${q.o.map((o,i)=>`<button class="xqopt ${a!=null?(o===q.ok?'good':i===a?'bad':'dim'):''}" data-act="xpQuizAns" data-i="${i}" ${a!=null?'disabled':''}><kbd>${'ABCD'[i]}</kbd>${esc(o)}</button>`).join('')}</div>
 ${a!=null?`<div class="xqex ${q.o[a]===q.ok?'good':'bad'}"><b>${q.o[a]===q.ok?ic('check',15)+' Exact':ic('x',15)+' C’était : '+esc(q.ok)}</b><p>${esc(q.ex)}</p><div class="actions">${q.w?xWiki(q.w):''}${it?`<button class="mkedit" data-act="open" data-id="${esc(it.id)}">${ic('eye',12)} Voir la pièce</button>`:''}<button class="btn sm primary" data-act="xpQuizNext">${Q.i+1<Q.qs.length?'Question suivante':'Voir le score'} →</button></div></div>`:''}</div></div></section>`;
}
Object.assign(ACT,{
 xpQuizStart:()=>{quizNew();render()},
 xpQuizAns:t=>{const Q=XQ.quiz;if(!Q||Q.ans!=null)return;Q.ans=+t.dataset.i;if(Q.qs[Q.i].o[Q.ans]===Q.qs[Q.i].ok){Q.ok++;Q.streak++;Q.best=Math.max(Q.best,Q.streak)}else Q.streak=0;render()},
 xpQuizNext:()=>{const Q=XQ.quiz;if(!Q)return;Q.i++;Q.ans=null;if(Q.i>=Q.qs.length){state.settings.quizPlayed=(+state.settings.quizPlayed||0)+1;if(Q.ok>(state.settings.quizBest||0))state.settings.quizBest=Q.ok;savePrefs();badgeSync()}render();scrollTo(0,0)},
});
/* clavier : A B C D ou 1 2 3 4 pour répondre, Entrée pour continuer */
document.addEventListener('keydown',e=>{
 if(view!=='learn'||XQ.learn!=='quiz'||!XQ.quiz||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!$('#modal').hidden)return;
 const Q=XQ.quiz,k=e.key.toLowerCase(),i='abcd'.indexOf(k)>=0?'abcd'.indexOf(k):'1234'.indexOf(k);
 if(Q.ans==null&&i>=0&&Q.qs[Q.i]&&i<Q.qs[Q.i].o.length){e.preventDefault();ACT.xpQuizAns({dataset:{i}})}else if(Q.ans!=null&&k==='enter'){e.preventDefault();ACT.xpQuizNext()}
});
