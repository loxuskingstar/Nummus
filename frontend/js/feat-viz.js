'use strict';
/* =====================================================================
   VISUALISATIONS : la collection vue comme un réseau, un sunburst ou une table de travail
   · Réseau   : pièces reliées à leurs graveurs, ateliers, souverains, trésors, surfrappes et séries
   · Sunburst : répartition par géographie, par époque ou par métal, zoomable
   · Table    : feutrine pour trier des pièces en lots par glisser-déposer, puis en faire une série
   La géographie, l'histoire et le quiz sont dans feat-explore.js (Atlas, Histoire, Apprendre).
   ===================================================================== */
addModule('explore','Visualisations','graph','Réseau de relations entre pièces, sunburst de la collection et table de travail pour trier en lots.',{after:'stats',view:()=>viewExplore(),after_:()=>afterExplore()});

const XP_TABS=[['net','Réseau','graph'],['sun','Sunburst','circle'],['tm','Treemap','layers'],['table','Table de travail','drag']];
const XP={net:{types:{engraver:true,mint:true,ruler:true,hoard:true,over:true,series:false},pick:null},sun:{mode:'geo'},tm:[],sel:new Set(),q:''};

/* ---------- continents (codes pays ISO 3166 numériques) ---------- */
const CONT={};
[['Europe','008 020 040 112 056 070 100 191 196 203 208 233 246 250 276 300 348 352 372 380 428 438 440 442 807 470 498 492 499 528 578 616 620 642 643 688 703 705 724 752 756 804 826 336 674 XK'],
 ['Afrique','012 024 204 072 854 108 120 132 140 148 174 178 180 384 262 818 232 748 231 266 270 288 324 624 226 404 426 430 434 450 454 466 478 480 504 508 516 562 566 646 678 686 690 694 706 729 728 834 768 788 800 894 716 732 710'],
 ['Asie','004 048 050 064 096 116 156 356 360 368 364 376 392 400 398 417 414 418 422 458 462 496 104 524 512 586 275 608 634 682 702 410 408 144 760 762 158 764 626 795 860 704 887 784 051 031 268 792'],
 ['Amériques','028 032 044 052 084 068 076 124 152 170 188 192 212 214 222 218 840 308 304 320 328 332 340 388 484 558 591 600 604 630 659 670 662 740 780 858 862 238'],
 ['Océanie','036 242 090 296 584 583 520 554 585 598 882 776 798 548 540']].forEach(([c,l])=>l.split(' ').forEach(id=>CONT[id]=c));
const contOf=it=>CONT[it.country]||'Autres ou inconnu';
const epochOf=it=>{if(!hasYear(it))return'Sans date';const y=+it.year;return y<476?'Antiquité':y<1492?'Moyen Âge':y<1789?'Temps modernes':'Époque contemporaine'};
const xpOwned=()=>pool().filter(i=>i.status!=='wish');

function viewExplore(){
 const t=XP_TABS.some(x=>x[0]===ui.xpTab)?ui.xpTab:'net';
 return `<header class="head xhead"><div><h1>Visualisations</h1><p class="sub">Ce qui relie vos pièces, la forme de la collection, et une table pour la trier.</p></div></header>
 ${xTabs(t,XP_TABS,'xpTab')}${t==='net'?viewNet():t==='sun'?viewSun():t==='tm'?viewTm():viewTable()}`;
}
ACT.xpTab=t=>{ui.xpTab=t.dataset.v;render()};

/* =====================================================================
   RÉSEAU : pièces reliées à ce qu'elles partagent
   ===================================================================== */
const NET_T={engraver:['Graveur','#e0803a',i=>i.engraver],mint:['Atelier','#4b8bd6',i=>(typeof markCity==='function'&&markCity(i))||i.mint],ruler:['Souverain','#c9a227',i=>(xRuler(i)||{}).n||i.ruler],hoard:['Trésor','#b45fb0',i=>i.hoard],over:['Surfrappe','#d9534f',i=>i.overstruck],series:['Série','#4fa38a',i=>i.series]};
function netData(){
 const T=XP.net.types,items=xpOwned().slice(0,500),A=new Map();
 Object.keys(NET_T).filter(k=>T[k]).forEach(k=>items.forEach(i=>{const v=String(NET_T[k][2](i)||'').trim();if(!v)return;const id=k+':'+norm(v);(A.get(id)||A.set(id,{id,t:k,label:v,items:[]}).get(id)).items.push(i)}));
 const attrs=[...A.values()].filter(a=>a.items.length>=2),links=[],used=new Map();
 attrs.forEach(a=>a.items.forEach(i=>{links.push({source:a.id,target:i.id,t:a.t});used.set(i.id,i)}));
 return{nodes:[...attrs.map(a=>({id:a.id,a,r:7+Math.sqrt(a.items.length)*3.2})),...[...used.values()].map(i=>({id:i.id,it:i,r:11}))],links,attrs,total:items.length,coins:used.size};
}
function viewNet(){
 const T=XP.net.types,ck=k=>`<label class="xnt ${T[k]?'on':''}" style="--c:${NET_T[k][1]}"><input type="checkbox" data-ch="netT" data-k="${k}" ${T[k]?'checked':''}><i></i>${NET_T[k][0]}</label>`;
 return `<div class="panel glass xnetbar">${Object.keys(NET_T).map(ck).join('')}</div>
 <div class="xnetwrap"><div class="panel glass xnetbox"><div id="netBox"></div></div><aside class="panel glass xside" id="netSide"></aside></div>`;
}
CH.netT=t=>{XP.net.types[t.dataset.k]=t.checked;XP.net.pick=null;render()};
function netSide(d){
 const s=$('#netSide');if(!s)return;
 if(!d)return s.innerHTML=`<h3>Ce qui relie vos pièces</h3><p class="muted small">${pl(D_NET.coins,'pièce reliée','pièces reliées')} sur ${D_NET.total}, par ${pl(D_NET.attrs.length,'point commun','points communs')}. Les pastilles colorées sont des graveurs, ateliers, souverains… ; survolez pour voir leurs pièces, cliquez pour le détail.</p>
  ${Object.keys(NET_T).filter(k=>XP.net.types[k]).map(k=>{const l=D_NET.attrs.filter(a=>a.t===k).sort((a,b)=>b.items.length-a.items.length);return l.length?`<h4 style="color:${NET_T[k][1]}">${NET_T[k][0]}s</h4><div class="chips">${l.slice(0,8).map(a=>`<button class="chip" data-act="netPick" data-id="${esc(a.id)}">${esc(a.label)} · ${a.items.length}</button>`).join('')}</div>`:''}).join('')}
  ${D_NET.attrs.length?'':`<p class="small">Renseignez Graveur, Atelier, Souverain, Trésor ou Série dans vos fiches pour faire apparaître les liens.</p>`}`;
 const a=d.a;s.innerHTML=`<button class="mkedit" data-act="netPick" data-id="">${ic('x',12)} Vue d’ensemble</button><span class="eyebrow" style="color:${NET_T[a.t][1]}">${NET_T[a.t][0]}</span><h3>${esc(a.label)}</h3><p class="muted small">${pl(a.items.length,'pièce','pièces')}${(()=>{const y=a.items.filter(hasYear).map(i=>+i.year);return y.length?' · '+xSpan(Math.min(...y),Math.max(...y)):''})()}</p><div class="dynit">${a.items.map(xChip).join('')}</div>${a.t==='ruler'?`<p class="small" style="margin-top:8px">${xWiki(a.label,'Biographie sur Wikipédia')}</p>`:''}`;
}
let D_NET=null,NET_HL=null;
ACT.netPick=t=>{const id=t.dataset.id;XP.net.pick=id||null;const d=id&&D_NET&&D_NET.nodes.find(n=>n.id===id);netSide(d||null);if(NET_HL)NET_HL(d||null,true)};
function netDraw(){
 const box=$('#netBox');if(!box||!window.d3)return;D_NET=netData();const{nodes,links}=D_NET;netSide(null);
 if(!nodes.length){box.innerHTML='<div class="empty"><b>Aucun lien pour l’instant</b><p>Deux pièces sont reliées quand elles partagent un graveur, un atelier, un souverain, un trésor, une surfrappe ou une série.</p></div>';return}
 const W=box.clientWidth||800,H=box.clientHeight||560;box.innerHTML='';
 const svg=d3.select(box).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('width','100%').attr('height','100%').style('touch-action','none'),g=svg.append('g');
 const zoom=d3.zoom().scaleExtent([.2,6]).on('zoom',e=>g.attr('transform',e.transform));svg.call(zoom);
 const sim=d3.forceSimulation(nodes).force('link',d3.forceLink(links).id(d=>d.id).distance(d=>40+d.source.r).strength(.7)).force('charge',d3.forceManyBody().strength(d=>d.a?-260:-50)).force('collide',d3.forceCollide(d=>d.r+4)).force('x',d3.forceX(W/2).strength(.05)).force('y',d3.forceY(H/2).strength(.05)).stop();
 for(let k=0;k<260;k++)sim.tick();
 const L=g.append('g').selectAll('line').data(links).join('line').attr('class','xnl').attr('stroke',d=>NET_T[d.t][1]);
 const N=g.append('g').selectAll('g').data(nodes).join('g').attr('class',d=>d.a?'xna':'xnc').style('cursor','pointer');
 N.filter(d=>d.a).append('circle').attr('r',d=>d.r).attr('fill',d=>NET_T[d.a.t][1]);
 N.filter(d=>d.a).append('text').attr('class','xnal').style('font-size',d=>Math.min(16,10.5+d.a.items.length*.5)+'px').attr('x',d=>d.r+5).attr('dy','.35em').text(d=>d.a.label.length>24?d.a.label.slice(0,23)+'…':d.a.label);
 const C=N.filter(d=>d.it);C.append('circle').attr('r',d=>d.r).attr('class','xncb').style('stroke',d=>(eraOf(d.it)||{}).c||null);
 C.filter(d=>!!thumbSrc(d.it)).append('image').attr('href',d=>thumbSrc(d.it)).attr('x',-10).attr('y',-10).attr('width',20).attr('height',20).attr('clip-path','circle(10px at 10px 10px)').attr('preserveAspectRatio','xMidYMid slice');
 N.append('title').text(d=>d.a?`${NET_T[d.a.t][0]} : ${d.a.label} · ${pl(d.a.items.length,'pièce','pièces')}`:`${d.it.denomination}${hasYear(d.it)?' · '+fmtYear(d.it.year):''}`);
 const pos=()=>{L.attr('x1',d=>d.source.x).attr('y1',d=>d.source.y).attr('x2',d=>d.target.x).attr('y2',d=>d.target.y);N.attr('transform',d=>`translate(${d.x},${d.y})`)};pos();
 /* cadrage initial sur l'ensemble */
 const xs=nodes.map(d=>d.x),ys=nodes.map(d=>d.y),x0=Math.min(...xs)-40,x1=Math.max(...xs)+120,y0=Math.min(...ys)-40,y1=Math.max(...ys)+40,k=Math.min(2,.95*Math.min(W/(x1-x0),H/(y1-y0)));
 svg.call(zoom.transform,d3.zoomIdentity.translate(W/2-k*(x0+x1)/2,H/2-k*(y0+y1)/2).scale(k));
 const nb=new Map(nodes.map(d=>[d.id,new Set([d.id])]));links.forEach(l=>{nb.get(l.source.id).add(l.target.id);nb.get(l.target.id).add(l.source.id)});
 NET_HL=(d,keep)=>{if(!d&&!keep&&XP.net.pick){d=nodes.find(n=>n.id===XP.net.pick)||null}const s=d?nb.get(d.id):null;N.classed('dim',n=>!!s&&!s.has(n.id));L.classed('dim',l=>!!s&&!(s.has(l.source.id)&&s.has(l.target.id))).classed('hl',l=>!!s&&(l.source.id===d.id||l.target.id===d.id))};
 N.on('mouseenter',(e,d)=>NET_HL(d)).on('mouseleave',()=>NET_HL(null)).on('click',(e,d)=>{if(e.defaultPrevented)return;if(d.it)openDetail(d.it.id);else ACT.netPick({dataset:{id:XP.net.pick===d.id?'':d.id}})});
 N.call(d3.drag().on('start',(e,d)=>{if(!e.active)sim.alphaTarget(.2).restart();d.fx=d.x;d.fy=d.y}).on('drag',(e,d)=>{d.fx=e.x;d.fy=e.y}).on('end',(e,d)=>{if(!e.active)sim.alphaTarget(0);d.fx=d.fy=null}));
 sim.on('tick',pos);
 if(XP.net.pick){const d=nodes.find(n=>n.id===XP.net.pick);if(d){netSide(d);NET_HL(d,true)}}
}

/* =====================================================================
   SUNBURST
   ===================================================================== */
const metalFam=it=>{const m=norm(it.metal);if(!m)return'Métal non renseigné';if(/\bor\b|gold|aureus|electrum/.test(m))return'Or et électrum';if(/argent|silver|billon/.test(m))return'Argent et billon';if(/nickel|cupronickel|maillechort/.test(m))return'Nickel et cupronickel';if(/alumin/.test(m))return'Aluminium';if(/acier|fer\b|steel|zinc|iron/.test(m))return'Fer, acier, zinc';if(/bronze|cuivre|laiton|copper|brass|orichalque|potin/.test(m))return'Cuivre et alliages';return'Autres métaux'};
const METAL_COL={'Or et électrum':'#d4af37','Argent et billon':'#aab6c2','Cuivre et alliages':'#c27a4a','Nickel et cupronickel':'#7fa0a8','Aluminium':'#9fb3cc','Fer, acier, zinc':'#6e7a86','Autres métaux':'#9a7fb5','Métal non renseigné':'#5c6066'};
const SUN_MODES={geo:['Géographie','continent, pays, époque, souverain'],time:['Époques','époque, siècle, pays'],metal:['Métaux','famille de métal, pays']};
function sunTree(){
 const mode=XP.sun.mode,root={name:'Collection',children:[]},get=(p,n)=>p.children.find(c=>c.name===n)||(p.children.push({name:n,children:[]}),p.children[p.children.length-1]);
 xpOwned().forEach(it=>{const cn=cname(it.country)||it.issuer||'Pays inconnu',e=hasYear(it)?eraOfY(+it.year).n:'Sans date';
  const path=mode==='time'?[e,hasYear(it)?xCentury(+it.year):'Sans date',cn]:mode==='metal'?[metalFam(it),cn]:[contOf(it),cn,e,(xRuler(it)||{}).n||(it.ruler||'').trim()||'Souverain non renseigné'];
  let p=root;path.forEach(n=>{p=get(p,n)});p.children.push({name:it.denomination||'Sans nom',value:qtyOf(it),id:it.id,country:it.country})});
 return root;
}
const sunCol=n=>{const m=XP.sun.mode;if(m==='time'){const e=XP_ERAS.find(x=>x.n===n);return e?e.c:'#7d8288'}if(m==='metal')return METAL_COL[n]||'#7d8288';return CONT_COL[n]||'#7d8288'};
function viewSun(){
 return `<div class="panel glass xsunbar"><div class="seg">${Object.entries(SUN_MODES).map(([k,[l]])=>`<button class="${XP.sun.mode===k?'on':''}" data-act="sunMode" data-m="${k}">${l}</button>`).join('')}</div><span class="muted small">Du centre vers l’extérieur : ${SUN_MODES[XP.sun.mode][1]}, dénomination. Cliquez un secteur pour zoomer, le centre pour remonter.</span></div>
 <div class="xsunwrap"><div class="panel glass xsunbox"><nav class="xcrumb" id="sunCrumb"></nav><div id="sunBox"></div></div><aside class="panel glass xside" id="sunSide"></aside></div>`;
}
ACT.sunMode=t=>{XP.sun.mode=t.dataset.m;XP.tm=[];render()};
/* ---------- treemap : même arbre que le sunburst, surfaces proportionnelles, deux niveaux à la fois ---------- */
function viewTm(){
 return `<div class="panel glass xsunbar"><div class="seg">${Object.entries(SUN_MODES).map(([k,[l]])=>`<button class="${XP.sun.mode===k?'on':''}" data-act="sunMode" data-m="${k}">${l}</button>`).join('')}</div><span class="muted small">Chaque rectangle est proportionnel au nombre d’exemplaires. Cliquez un bloc pour y entrer, le fil d’Ariane pour remonter.</span></div>
 <section class="panel glass xtmbox"><nav class="xcrumb" id="tmCrumb"></nav><div id="tmBox"></div></section>`;
}
ACT.tmGo=t=>{XP.tm=XP.tm.slice(0,+t.dataset.i);tmDraw()};
function tmDraw(){
 const box=$('#tmBox');if(!box||!window.d3)return;
 const h=d3.hierarchy(sunTree()).sum(d=>d.value||0).sort((a,b)=>b.value-a.value);
 let cur=h;for(const n of XP.tm){const c=(cur.children||[]).find(x=>x.data.name===n);if(!c){XP.tm=[];cur=h;break}cur=c}
 const cr=$('#tmCrumb');if(cr)cr.innerHTML=[h,...cur.ancestors().reverse().slice(1)].map((a,i,arr)=>i<arr.length-1?`<button class="link" data-act="tmGo" data-i="${i}">${esc(a.data.name)}</button><span>›</span>`:`<b>${esc(a.data.name)}</b> <span class="muted small">${pl(a.value,'exemplaire','exemplaires')}</span>`).join('');
 if(!cur.children){box.innerHTML='';return}
 const W=box.clientWidth||900,H=Math.max(360,Math.min(620,Math.round(W*.58)));
 const sub=d3.hierarchy(cur.data).sum(d=>d.value||0).sort((a,b)=>b.value-a.value);
 d3.treemap().size([W,H]).paddingOuter(3).paddingTop(d=>d.depth===1?22:3).paddingInner(2).round(true).tile(d3.treemapSquarify.ratio(1.3))(sub);
 const base=cur.depth?cur.ancestors().reverse()[1].data.name:null,col=d=>{const top=cur.depth?base:(d.ancestors().reverse()[1]||d).data.name;const c=d3.color(sunCol(top))||d3.color('#7d8288');return d.depth>1?c.brighter(.25+(d.depth-2)*.25).formatHex():c.formatHex()};
 box.innerHTML='';const svg=d3.select(box).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('width','100%').attr('class','xtm');
 const g=svg.selectAll('g').data(sub.descendants().filter(d=>d.depth>0&&d.depth<=2)).join('g').attr('transform',d=>`translate(${d.x0},${d.y0})`);
 g.append('rect').attr('width',d=>Math.max(0,d.x1-d.x0)).attr('height',d=>Math.max(0,d.y1-d.y0)).attr('rx',d=>d.depth===1?8:4).attr('class',d=>d.depth===1?'tmg':'tmc').attr('fill',col)
  .style('cursor',d=>d.children||d.data.id?'pointer':null).on('click',(e,d)=>{e.stopPropagation();if(d.data.id&&!d.children){openDetail(d.data.id);return}const n=d.depth===1?d:d.parent;if(d.depth===2&&d.children){XP.tm=[...XP.tm,n.data.name,d.data.name]}else XP.tm=[...XP.tm,n.data.name];tmDraw()})
  .append('title').text(d=>`${d.ancestors().reverse().slice(1).map(x=>x.data.name).join(' › ')}\n${pl(d.value,'exemplaire','exemplaires')}`);
 g.filter(d=>d.depth===1&&d.x1-d.x0>50).append('text').attr('class','tmh').attr('x',8).attr('y',15).text(d=>{const w=(d.x1-d.x0-16)/6.6,t=`${d.data.name} · ${d.value}`;return t.length>w?t.slice(0,Math.max(3,w-1))+'…':t});
 g.filter(d=>d.depth===2&&d.x1-d.x0>44&&d.y1-d.y0>24).append('text').attr('class','tml').attr('x',6).attr('y',15).text(d=>{const w=(d.x1-d.x0-10)/6;return d.data.name.length>w?d.data.name.slice(0,Math.max(2,w-1))+'…':d.data.name});
 g.filter(d=>d.depth===2&&d.x1-d.x0>44&&d.y1-d.y0>40).append('text').attr('class','tmv').attr('x',6).attr('y',30).text(d=>d.value);
}
let SUN_CLK=null;
ACT.sunGo=t=>{if(SUN_CLK)SUN_CLK(+t.dataset.i)};
function sunDraw(){
 const box=$('#sunBox');if(!box||!window.d3)return;
 const data=sunTree();if(!data.children.length){box.innerHTML='<div class="empty"><b>Rien à afficher</b><p>Ajoutez des pièces à la collection.</p></div>';return}
 const S=Math.max(260,Math.min(box.clientWidth-10,580)),R=S/2;
 const h=d3.hierarchy(data).sum(d=>d.value||0).sort((a,b)=>b.value-a.value);
 d3.partition().size([2*Math.PI,h.height+1])(h);const all=h.descendants();all.forEach((d,i)=>{d.cur=d;d.ix=i});
 const ring=R/Math.min(4,h.height+1),VIS=3;
 const arc=d3.arc().startAngle(d=>d.x0).endAngle(d=>d.x1).padAngle(d=>Math.min((d.x1-d.x0)/2,.006)).padRadius(R/2).innerRadius(d=>d.y0*ring).outerRadius(d=>Math.max(d.y0*ring,d.y1*ring-1.5)).cornerRadius(3);
 box.innerHTML='';const svg=d3.select(box).append('svg').attr('viewBox',[-R,-R,S,S]).attr('width',S).attr('height',S).attr('class','xsun');
 const top=d=>d.ancestors().reverse()[1],fill=d=>{const c=d3.color(sunCol(top(d).data.name));return d.depth>1?c.brighter((d.depth-1)*.32).formatHex():c.formatHex()};
 const visA=d=>d.y1<=VIS+1&&d.y0>=1&&d.x1>d.x0,labA=d=>visA(d)&&(d.x1-d.x0)*(d.y0+d.y1)/2*ring>13;   // assez d'épaisseur pour une ligne de texte
 const fit=n=>{const m=Math.max(3,Math.floor((ring-8)/6.2));return n.length>m?n.slice(0,m-1)+'…':n};
 const path=svg.append('g').selectAll('path').data(all.slice(1)).join('path').attr('fill',fill).attr('fill-opacity',d=>visA(d.cur)?(d.children?.92:.75):0).attr('pointer-events',d=>visA(d.cur)?'auto':'none').attr('d',d=>arc(d.cur)).style('cursor','pointer').on('click',(e,d)=>clk(d.children?d:d.parent));
 path.append('title').text(d=>`${d.ancestors().map(x=>x.data.name).reverse().slice(1).join(' › ')}\n${pl(d.value,'exemplaire','exemplaires')}`);
 const tr=d=>{const x=(d.x0+d.x1)/2*180/Math.PI,y=(d.y0+d.y1)/2*ring;return`rotate(${x-90}) translate(${y},0) rotate(${x<180?0:180})`};
 const lab=svg.append('g').attr('pointer-events','none').attr('text-anchor','middle').selectAll('text').data(all.slice(1)).join('text').attr('class','xsunl').attr('dy','.35em').attr('opacity',d=>+labA(d.cur)).attr('transform',d=>tr(d.cur)).text(d=>fit(d.data.name));
 const ctr=svg.append('circle').datum(h).attr('r',ring-2).attr('class','xsunc').on('click',(e,d)=>clk(d.parent||h));
 const info=svg.append('g').attr('pointer-events','none').attr('text-anchor','middle');
 const total=h.value;let cur=h;
 function setInfo(n){info.selectAll('*').remove();info.append('text').attr('class','xsunn').attr('dy','-.3em').text(n.data.name.length>18?n.data.name.slice(0,17)+'…':n.data.name);info.append('text').attr('class','xsunv').attr('dy','1.1em').text(`${pl(n.value,'ex.','ex.')}${n.depth?' · '+Math.round(n.value/total*100)+' %':''}`)}
 function side(n){const c=$('#sunCrumb'),s=$('#sunSide');
  if(c)c.innerHTML=n.ancestors().reverse().map((a,i,arr)=>i<arr.length-1?`<button class="link" data-act="sunGo" data-i="${a.ix}">${esc(a.data.name)}</button><span>›</span>`:`<b>${esc(a.data.name)}</b>`).join('');
  if(!s)return;const ch=(n.children||[]).slice().sort((a,b)=>b.value-a.value),mx=ch.length?ch[0].value:1,col=x=>fill(x.depth?x:h.children[0]);
  const cty=n.ancestors().find(a=>a.children&&a.leaves().every(l=>l.data.country===a.leaves()[0].data.country)&&a.depth>0&&a.leaves()[0].data.country);
  s.innerHTML=`<h3>${esc(n.data.name)}</h3><p class="muted small">${pl(n.value,'exemplaire','exemplaires')}${n.depth?` · ${Math.round(n.value/total*100)} % de la collection`:''}</p>
  <ul class="xsunlist">${ch.map(x=>`<li>${x.children?`<button data-act="sunGo" data-i="${x.ix}">`:`<button data-act="open" data-id="${x.data.id}">`}<span class="xsn"><i style="background:${col(x)}"></i>${esc(x.data.name)}</span><span class="xsb"><i style="width:${Math.round(x.value/mx*100)}%;background:${col(x)}"></i></span><b>${x.value}</b></button></li>`).join('')}</ul>
  ${cty?`<button class="btn sm" data-act="sunShow" data-c="${esc(cty.leaves()[0].data.country)}" style="margin-top:10px">${ic('search',14)} Voir ${esc(cname(cty.leaves()[0].data.country))} dans la collection</button>`:''}`}
 function clk(p){if(!p)return;cur=p;ctr.datum(p);setInfo(p);side(p);
  all.forEach(d=>d.target={x0:Math.max(0,Math.min(1,(d.x0-p.x0)/(p.x1-p.x0)))*2*Math.PI,x1:Math.max(0,Math.min(1,(d.x1-p.x0)/(p.x1-p.x0)))*2*Math.PI,y0:Math.max(0,d.y0-p.depth),y1:Math.max(0,d.y1-p.depth)});
  const t=svg.transition().duration(650);
  path.transition(t).tween('data',d=>{const i=d3.interpolate(d.cur,d.target);return u=>d.cur=i(u)}).attr('fill-opacity',d=>visA(d.target)?(d.children?.92:.75):0).attr('pointer-events',d=>visA(d.target)?'auto':'none').attrTween('d',d=>()=>arc(d.cur));
  lab.transition(t).attr('opacity',d=>+labA(d.target)).attrTween('transform',d=>()=>tr(d.cur));
 }
 SUN_CLK=i=>clk(all[i]);setInfo(h);side(h);
 path.on('mouseenter',(e,d)=>setInfo(d)).on('mouseleave',()=>setInfo(cur));
}
ACT.sunShow=t=>{if(t.dataset.c)go('collection',{filters:{country:t.dataset.c}})};

/* =====================================================================
   TABLE DE TRAVAIL
   ===================================================================== */
/* ---------- table de travail ---------- */
function lotOf(id){return(state.lots||[]).find(l=>l.id===id)}
const lotAssigned=()=>new Set((state.lots||[]).flatMap(l=>l.items));
function viewTable(){
 const lots=state.lots||[],asg=lotAssigned(),q=norm(XP.q);
 const free=xpOwned().filter(i=>!asg.has(i.id)&&(!q||norm([i.denomination,i.country&&cname(i.country),i.year,i.metal].join(' ')).includes(q)));
 const tile=i=>`<div class="tile ${XP.sel.has(i.id)?'sel':''}" draggable="true" data-id="${i.id}" data-act="tileSel" title="${esc(i.denomination)}">${thumb(i,22)}<span>${esc(i.denomination.slice(0,22))}${hasYear(i)?'<small>'+fmtYear(i.year)+'</small>':''}</span></div>`;
 return `<div class="panel glass"><div class="actions" style="gap:12px"><label class="search" style="max-width:300px">${ic('search')}<input data-ch="xpQ2" value="${esc(XP.q)}" placeholder="Filtrer les pièces libres"></label>
  <button class="btn" data-act="lotNew">${ic('plus',15)} Nouveau lot</button>${XP.sel.size?`<span class="muted small">${pl(XP.sel.size,'pièce sélectionnée','pièces sélectionnées')}</span><button class="btn sm" data-act="tileClear">Désélectionner</button>`:''}</div>
  <p class="muted small" style="margin-top:6px">Glissez les pièces dans un lot (ou sélectionnez-les d’un clic, puis « Déposer »). Un lot devient une série ou reçoit une étiquette en un clic.</p></div>
 <div class="feutre"><div class="pile" data-drop="">${free.length?`<h4>Pièces libres <span class="muted small">${free.length}</span></h4><div class="tiles">${free.slice(0,150).map(tile).join('')}</div>${free.length>150?`<p class="small">… affinez avec le filtre (${free.length-150} masquées)</p>`:''}`:'<p class="muted small">Toutes les pièces sont dans un lot.</p>'}</div>
 <div class="lots">${lots.map(l=>{const its=l.items.map(itemById).filter(Boolean);return `<div class="lot" data-drop="${l.id}"><div class="lothead"><input data-ch="lotName" data-id="${l.id}" value="${esc(l.name)}" aria-label="Nom du lot"><span class="muted small">${its.length}</span></div>
  <div class="tiles">${its.map(tile).join('')||'<span class="muted small">Déposez des pièces ici</span>'}</div>
  <div class="actions" style="flex-wrap:wrap;gap:6px">${XP.sel.size?`<button class="btn sm primary" data-act="lotPut" data-id="${l.id}">Déposer ici</button>`:''}${its.length?`<button class="btn sm" data-act="lotSeries" data-id="${l.id}">${ic('album',14)} En série</button><button class="btn sm" data-act="lotTag" data-id="${l.id}">${ic('tag',14)} Étiqueter</button><button class="btn sm" data-act="lotEmpty" data-id="${l.id}">Vider</button>`:''}<button class="btn sm danger" data-act="lotDel" data-id="${l.id}" aria-label="Supprimer le lot">${ic('trash',14)}</button></div></div>`}).join('')||'<div class="lot ghostlot"><p class="muted">Créez un lot pour commencer à trier.</p></div>'}</div></div>`;
}
CH.xpQ2=t=>{XP.q=t.value;render();const i=$('[data-ch=xpQ2]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}};
CH.lotName=t=>{const l=lotOf(t.dataset.id);if(l){l.name=t.value.trim()||'Lot';savePrefs()}};
const lotMove=(ids,to)=>{(state.lots||[]).forEach(l=>{l.items=l.items.filter(x=>!ids.includes(x))});const l=to&&lotOf(to);if(l)l.items.push(...ids.filter(x=>!l.items.includes(x)));savePrefs();XP.sel.clear();render()};
Object.assign(ACT,{
 tileSel:t=>{const id=t.dataset.id;XP.sel.has(id)?XP.sel.delete(id):XP.sel.add(id);render()},
 tileClear:()=>{XP.sel.clear();render()},
 lotNew:()=>{(state.lots=state.lots||[]).push({id:uid(),name:'Lot '+(state.lots.length+1),items:[]});savePrefs();render()},
 lotPut:t=>lotMove([...XP.sel],t.dataset.id),
 lotEmpty:t=>lotMove([...lotOf(t.dataset.id).items],''),
 lotDel:t=>{const l=lotOf(t.dataset.id);if(l&&(!l.items.length||confirm(`Supprimer « ${l.name} » ? Les pièces restent dans la collection.`))){state.lots=state.lots.filter(x=>x!==l);savePrefs();render()}},
 lotTag:t=>{const l=lotOf(t.dataset.id);promptModal('Étiqueter le lot',`<div class="fld"><label>Étiquette à ajouter aux ${l.items.length} fiches</label><input id="lt_t" value="${esc(l.name)}" required></div><input type="hidden" id="lt_l" value="${l.id}">`,'lotTagOk','Étiqueter')},
 lotSeries:t=>{const l=lotOf(t.dataset.id);promptModal('Créer une série',`<div class="fld"><label>Nom de la série</label><input id="ls_n" value="${esc(l.name)}" required></div><p class="muted small">Une case est créée pour chaque pièce du lot, liée à la fiche. Vous pourrez ajouter les cases manquantes ensuite.</p><input type="hidden" id="ls_l" value="${l.id}">`,'lotSeriesOk','Créer')},
});
SUBMIT.lotTagOk=()=>{const l=lotOf($('#lt_l').value),tg=$('#lt_t').value.trim();if(!l||!tg)return;
 const ch=l.items.map(itemById).filter(i=>i&&!tagsOf(i).includes(tg)).map(i=>({...i,tags:[...tagsOf(i),tg],updated:Date.now()}));
 if(ch.length)putItems(ch);closeModal();render();toast(`Étiquette « ${tg} » ajoutée à ${pl(ch.length,'fiche','fiches')}`)};
SUBMIT.lotSeriesOk=()=>{const l=lotOf($('#ls_l').value);if(!l)return;
 const its=l.items.map(itemById).filter(Boolean).sort((a,b)=>(+a.year||0)-(+b.year||0));
 const s={id:uid(),name:$('#ls_n').value.trim()||l.name,mode:'slots',color:'#2f8a78',slots:its.map(i=>({id:uid(),label:`${i.denomination}${hasYear(i)?' '+fmtYear(i.year):''}`,items:[i.id]}))};
 state.series.push(s);savePrefs();closeModal();toast('Série créée');go('series:'+s.id)};
/* glisser-déposer natif */
document.addEventListener('dragstart',e=>{const t=e.target.closest&&e.target.closest('.tile');if(!t)return;
 const id=t.dataset.id,ids=XP.sel.has(id)?[...XP.sel]:[id];e.dataTransfer.setData('text/nummus-tiles',JSON.stringify(ids));e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragover',e=>{if(e.target.closest&&e.target.closest('[data-drop]')&&[...e.dataTransfer.types].includes('text/nummus-tiles')){e.preventDefault();e.target.closest('[data-drop]').classList.add('over')}});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d)d.classList.remove('over')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(!d)return;const raw=e.dataTransfer.getData('text/nummus-tiles');if(!raw)return;e.preventDefault();lotMove(JSON.parse(raw),d.dataset.drop)});

function afterExplore(){const t=ui.xpTab||'net';if(t==='net')netDraw();else if(t==='sun')sunDraw();else if(t==='tm')tmDraw()}
