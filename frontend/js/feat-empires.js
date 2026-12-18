'use strict';
/* =====================================================================
   ATLAS HISTORIQUE : frontières d'époque (de -3400 à 2024) et voyages des pièces
   Données : Cliopatria (Seshat Global History Databank), CC BY 4.0, simplifiées par tools/build-frontieres.py et rangées par
   tranches dans vendor/frontieres/ ; seule la tranche utile est chargée. Noms français : Wikidata.
   Ces contours sont une reconstitution parmi d'autres : frontières floues, souverainetés contestées et vassalités ne s'y lisent pas.
   Zones sans État dans Cliopatria : couche « peuples et cultures » de historical-basemaps (GPL-3.0), voir plus bas.
   Une pièce est placée à son atelier s'il est connu, sinon au centre du pays actuel (point en pointillés).
   ===================================================================== */
addModule('empires','Atlas historique','globe','Vos pièces sur la carte de leur époque : royaumes, empires et États disparus, de l’Antiquité à nos jours.',{after:'atlas',view:()=>viewEmpires(),after_:()=>empDraw(),vit:true});
const EMP={y:null,win:10,sel:null,ix:null,slices:new Map(),play:null,run:0};
const EMP_MIN=-3400,EMP_MAX=2024;
const empClamp=y=>Math.max(EMP_MIN,Math.min(EMP_MAX,Math.round(y)));
const empIndex=()=>EMP.ix||(EMP.ix=fetch('vendor/frontieres/index.json').then(r=>{if(!r.ok)throw new Error('frontières');return r.json()}).catch(e=>{EMP.ix=null;throw e}));
/* entités présentes une année donnée : [{f (GeoJSON), n (nom), en, wd, wp (page), a, b, i, hb}] ;
   États de Cliopatria, complétés là où elle n'a rien par la couche « peuples et cultures » */
async function empFeats(y){
 const c=await clioFeats(y);return[...c,...await peuFeats(y,c).catch(()=>[])];
}
async function clioFeats(y){
 const ix=await empIndex(),s=ix.slices.filter((x,k)=>k<ix.slices.length-1&&x<=y).pop();
 if(!EMP.slices.has(s)){
  if(EMP.slices.size>3)EMP.slices.delete(EMP.slices.keys().next().value);
  EMP.slices.set(s,fetch(`vendor/frontieres/${s}.json`).then(r=>{if(!r.ok)throw new Error('frontières');return r.json()}).then(t=>topojson.feature(t,t.objects.e).features.filter(f=>f.geometry)).catch(e=>{EMP.slices.delete(s);throw e}));
 }
 return (await EMP.slices.get(s)).filter(f=>f.properties.a<=y&&f.properties.b>=y).map(f=>{const n=ix.names[f.properties.i];return{f,i:f.properties.i,a:f.properties.a,b:f.properties.b,n:n[0]?n[0][0].toUpperCase()+n[0].slice(1):n[1],en:n[1],wd:n[2],wp:n[3]}});
}
/* point dans un polygone, en coordonnées planes (longitude, latitude) */
function inRing(r,x,y){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
const inGeom=(g,x,y)=>(g.type==='MultiPolygon'?g.coordinates:[g.coordinates]).some(p=>inRing(p[0],x,y)&&!p.slice(1).some(h=>inRing(h,x,y)));
const flatArea=g=>(g.type==='MultiPolygon'?g.coordinates:[g.coordinates]).reduce((s,p)=>s+Math.abs(p[0].reduce((t,[a,b],i,r)=>{const[d,e]=r[(i+1)%r.length];return t+a*e-d*b},0))/2,0);
/* surface et boîte englobante calculées une fois par territoire (les tranches restent en cache) */
const geoInfo=f=>f._g||(f._g={ar:flatArea(f.geometry),bb:(()=>{let x0=180,y0=90,x1=-180,y1=-90;(f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates]).forEach(p=>p[0].forEach(([x,y])=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}));return[x0,y0,x1,y1]})()});
const hitF=(f,x,y)=>{const b=geoInfo(f).bb;return x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]&&inGeom(f.geometry,x,y)};
const smallest=(l,x,y)=>l.filter(p=>hitF(p.f,x,y)).sort((a,b)=>!!a.hb-!!b.hb||geoInfo(a.f).ar-geoInfo(b.f).ar)[0];
/* ---------- peuples et cultures ----------
   historical-basemaps (André Ourednik, GPL-3.0), préparé par tools/build-peuples.py : une carte par année repère jusqu'en 1900,
   avec chasseurs-cueilleurs, chefferies, cultures archéologiques et États absents de Cliopatria. On prend la carte la plus proche
   et on n'en garde que les zones qui ne sont pas déjà, pour plus de moitié, couvertes par un État de Cliopatria. */
const PEU={ix:null,maps:new Map(),cov:new Map()},PEU_MAX=1920,PEU_ID=1e5;
const peuIndex=()=>PEU.ix||(PEU.ix=fetch('vendor/peuples/index.json').then(r=>{if(!r.ok)throw new Error('peuples');return r.json()}).catch(e=>{PEU.ix=null;throw e}));
const peuNear=(ys,y)=>ys.reduce((a,b)=>Math.abs(b-y)<Math.abs(a-y)?b:a);
function peuCovered(f,st){
 const[x0,y0,x1,y1]=geoInfo(f).bb;let n=0,c=0;
 for(let a=.1;a<1;a+=.2)for(let b=.1;b<1;b+=.2){const x=x0+(x1-x0)*a,y=y0+(y1-y0)*b;if(!inGeom(f.geometry,x,y))continue;n++;if(st.some(p=>hitF(p.f,x,y)))c++}
 return n?c*2>n:st.some(p=>hitF(p.f,(x0+x1)/2,(y0+y1)/2));
}
async function peuFeats(y,st){
 if(y>PEU_MAX)return[];
 const ix=await peuIndex(),s=peuNear(ix.years,y),key=s+'|'+y;
 if(PEU.cov.has(key))return PEU.cov.get(key);
 if(!PEU.maps.has(s)){
  if(PEU.maps.size>3)PEU.maps.delete(PEU.maps.keys().next().value);
  PEU.maps.set(s,fetch(`vendor/peuples/${s}.json`).then(r=>{if(!r.ok)throw new Error('peuples');return r.json()}).then(t=>topojson.feature(t,t.objects.e).features.filter(f=>f.geometry)).catch(e=>{PEU.maps.delete(s);throw e}));
 }
 const out=(await PEU.maps.get(s)).filter(f=>!peuCovered(f,st)).map(f=>{const n=ix.names[f.properties.i];return{f,i:PEU_ID+f.properties.i,a:s,b:s,n:n[0],en:n[1],wd:'',wp:'',hb:true,prec:f.properties.p}});
 if(PEU.cov.size>30)PEU.cov.delete(PEU.cov.keys().next().value);
 PEU.cov.set(key,out);return out;
}
const empMid=i=>empClamp(!isEmpty(i.yearEnd)&&+i.yearEnd>+i.year?(+i.year + +i.yearEnd)/2:+i.year);
/* position d'une fiche : atelier connu, sinon centre du pays actuel */
async function empPlace(it){
 const mc=markCity(it)||it.mint,m=mc&&typeof mintPlace==='function'&&mintPlace(mc);if(m)return{lat:m.lat,lon:m.lon,name:m.name,ok:true};
 if(!it.country)return null;
 const f=(await loadWorld()).find(x=>x.code===it.country);if(!f)return null;const c=bestCentroid(f);return{lon:c[0],lat:c[1],name:cname(it.country),ok:false};
}
/* territoire d'émission : par l'identifiant ou le nom de l'émetteur, sinon par la position */
async function polityOf(it){
 if(!hasYear(it))return null;const y=empMid(it),fs=await empFeats(y),is=norm(it.issuer).replace(/\s*\(.*$/,''),wd=it.wikidata&&it.wikidata.issuer;
 let hit=wd&&fs.find(p=>p.wd===wd);
 if(!hit&&is)hit=fs.find(p=>norm(p.n)===is||norm(p.en)===is);
 if(hit)return{...hit,y,why:'d’après l’émetteur'};
 const pt=await empPlace(it);if(!pt)return null;
 hit=smallest(fs,pt.lon,pt.lat);
 return hit?{...hit,y,pt,why:(pt.ok?`d’après l’atelier (${pt.name})`:`d’après le centre du pays actuel (${pt.name})`)+(hit.hb?`, sur la carte approximative des peuples et cultures de ${fmtYear(hit.a)}`:'')}:null;
}
const empColor=i=>`hsl(${(i*137.5)%360} 32% ${document.documentElement.dataset.theme==='light'?70:34}%)`;

/* ---------- dessin ---------- */
async function empMap(el,o){
 const run=el._run=(el._run||0)+1;if(!el.querySelector('svg'))el.innerHTML='<div class="map-loading">Chargement de la carte…</div>';
 let fs,world;
 try{[fs,world]=await Promise.all([empFeats(empClamp(o.y)),loadWorld()])}
 catch(e){if(el.isConnected&&el._run===run)el.innerHTML='<div class="empty"><b>Carte indisponible</b><p>Cette période n’a pas pu être chargée. Hors ligne, seules les périodes déjà ouvertes sont disponibles.</p></div>';return null}
 if(!el.isConnected||el._run!==run)return null;
 const w=el.clientWidth||800,h=el.clientHeight||460,keep=o.keep&&el._t;
 const proj=d3.geoMercator(),fit=o.fit&&o.fit(fs);
 if(fit&&fit.length){let[x0,y0,x1,y1]=[180,85,-180,-85];fit.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});const dx=Math.max(4,(x1-x0)*.12),dy=Math.max(3,(y1-y0)*.12);proj.fitExtent([[10,10],[w-10,h-10]],{type:'MultiPoint',coordinates:[[Math.max(-180,x0-dx),Math.min(83,y1+dy)],[Math.min(180,x1+dx),Math.max(-70,y0-dy)]]})}
 else proj.fitExtent([[4,4],[w-4,h-4]],{type:'MultiPoint',coordinates:[[-180,76],[180,-57]]});
 /* projection point par point : les anneaux viennent de coordonnées planes, sans sens de parcours sphérique garanti ;
    longitude bornée, car d3 ramène 180° à −180° (une zone qui touche l'antiméridien traverserait toute la carte) */
 const ring=r=>r.map((c,i)=>{const p=proj([Math.max(-179.999,Math.min(179.999,c[0])),Math.max(-84,Math.min(84,c[1]))]);return(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)}).join('')+'Z';
 const path=g=>(g.type==='MultiPolygon'?g.coordinates:[g.coordinates]).map(p=>p.map(ring).join('')).join('');
 el.innerHTML='';
 const svg=d3.select(el).append('svg').attr('width',w).attr('height',h).attr('viewBox',`0 0 ${w} ${h}`),g=svg.append('g');
 const tip=d3.select(el).append('div').attr('class','tip').style('display','none'),hide=()=>tip.style('display','none');
 const show=(e,t)=>{const r=el.getBoundingClientRect();tip.html(t).style('display','block');const tw=tip.node().offsetWidth;let x=e.clientX-r.left+14;if(x+tw>r.width-6)x=e.clientX-r.left-tw-14;tip.style('left',Math.max(4,x)+'px').style('top',Math.max(4,e.clientY-r.top-10)+'px')};
 const wp=d3.geoPath(proj);g.selectAll('path.base').data(world).join('path').attr('class','base').attr('d',wp);
 fs.sort((a,b)=>!!b.hb-!!a.hb||geoInfo(b.f).ar-geoInfo(a.f).ar);
 g.selectAll('path.emp').data(fs).join('path').attr('class',p=>'emp'+(p.hb?' peu':'')+(o.sel===p.i?' sel':'')+(o.has&&o.has.has(p.i)?' has':'')).attr('d',p=>path(p.f.geometry)).style('fill',p=>empColor(p.i))
  .on('mousemove',(e,p)=>show(e,`<b>${esc(p.n)}</b>${p.hb?'<br><span style="opacity:.7">peuples et cultures, limites approximatives</span>':''}${o.has&&o.has.get(p.i)?`<br>${pl(o.has.get(p.i),'entrée','entrées')}`:''}`)).on('mouseleave',hide).on('click',(e,p)=>o.onClick&&o.onClick(p));
 const xy=p=>proj([p.lon,p.lat]);
 if(o.line&&o.line.length>1)for(let i=1;i<o.line.length;i++){const a=xy(o.line[i-1]),b=xy(o.line[i]),mx=(a[0]+b[0])/2-(b[1]-a[1])*.14,my=(a[1]+b[1])/2+(b[0]-a[0])*.14;g.append('path').attr('class','trip'+(o.line[i].sure&&o.line[i-1].sure?'':' unc')).attr('d',`M${a}Q${mx},${my} ${b}`)}
 const pts=g.append('g');
 pts.selectAll('circle').data(o.points||[]).join('circle').attr('class',d=>'pt geo'+(d.ok===false?' unc':'')).attr('cx',d=>xy(d)[0]).attr('cy',d=>xy(d)[1]).attr('r',d=>5+Math.sqrt(d.count||1)*1.8)
  .on('mousemove',(e,d)=>show(e,d.tip)).on('mouseleave',hide).on('click',(e,d)=>{e.stopPropagation();d.go&&d.go()});
 const lab=g.append('g').selectAll('text').data((o.points||[]).filter(d=>d.label)).join('text').attr('class','tlab').attr('x',d=>xy(d)[0]+10).attr('y',d=>xy(d)[1]+4).text(d=>d.label);
 const r0=d=>5+Math.sqrt(d.count||1)*1.8;
 const zoom=d3.zoom().scaleExtent([1,30]).translateExtent([[0,0],[w,h]]).on('zoom',e=>{const t=e.transform;el._t=t;g.attr('transform',t);pts.selectAll('circle').attr('r',d=>r0(d)/Math.sqrt(t.k));lab.style('font-size',12/t.k+'px').attr('x',d=>xy(d)[0]+10/t.k).attr('y',d=>xy(d)[1]+4/t.k)});
 svg.call(zoom);if(keep)svg.call(zoom.transform,keep);
 d3.select(el).append('div').attr('class','mapctl').html('<button type="button" data-z="1" aria-label="Zoom avant">+</button><button type="button" data-z="-1" aria-label="Zoom arrière">−</button><button type="button" data-z="0" aria-label="Réinitialiser" style="font-size:15px">⟲</button>')
  .selectAll('button').on('click',function(){const z=+this.dataset.z;z===0?svg.transition().duration(300).call(zoom.transform,d3.zoomIdentity):svg.transition().duration(200).call(zoom.scaleBy,z>0?1.7:1/1.7)});
 return fs;
}
const EMP_CREDIT='<p class="muted small" style="margin-top:8px">Frontières simplifiées d’après <a class="link" href="https://github.com/Seshat-Global-History-Databank/cliopatria" target="_blank" rel="noopener noreferrer">Cliopatria</a> (Seshat), <a class="link" href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> ; zones pâles à bord pointillé (peuples et cultures, jusqu’en 1900) d’après <a class="link" href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener noreferrer">historical-basemaps</a> (André Ourednik), <a class="link" href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noopener noreferrer">GPL-3.0</a>. Une reconstitution parmi d’autres : les limites anciennes sont souvent incertaines ou contestées.</p>';

/* ---------- vue ---------- */
const empItems=()=>pool().filter(i=>i.status!=='wish'&&hasYear(i));
const empNear=()=>empItems().filter(i=>(isEmpty(i.yearEnd)?+i.year:Math.max(+i.year,+i.yearEnd))>=EMP.y-EMP.win&&+i.year<=EMP.y+EMP.win);
const empYears=()=>uniq(empItems().map(empMid)).sort((a,b)=>a-b);
function viewEmpires(){
 const ys=empYears();if(EMP.y===null)EMP.y=ys.length?ys[Math.floor(ys.length/2)]:1900;
 const jump=[[-323,'Alexandre'],[117,'Trajan'],[330,'Constantin'],[814,'Charlemagne'],[1250,'Saint Louis'],[1453,'Constantinople'],[1660,'Louis XIV'],[1812,'Napoléon'],[1914,'1914'],[1942,'1942'],[1960,'Décolonisations'],[1990,'Fin de l’URSS']];
 return `<header class="head"><div><h1>Atlas historique</h1><p class="sub">Vos pièces et billets sur la carte politique de leur époque.</p></div></header>
 <div class="panel glass empbar"><div class="actions"><button class="btn sm" data-act="empStep" data-d="-1" title="Année précédente de la collection">${ic('rewind',15)} Précédente</button><label class="empy"><input type="number" id="empY" min="${EMP_MIN}" max="${EMP_MAX}" value="${EMP.y}" data-ch="empY" aria-label="Année"></label><output id="empYl">${esc(fmtYear(EMP.y))}</output><button class="btn sm" data-act="empStep" data-d="1" title="Année suivante de la collection">Suivante ${ic('arrow',15)}</button>
 <button class="btn sm" data-act="empPlay" id="empP">${ic('clock',15)} Faire défiler</button>
 <select data-ch="empWin" aria-label="Tolérance">${opt([['0','Année exacte'],['10','± 10 ans'],['25','± 25 ans'],['50','± 50 ans'],['100','± 100 ans']],String(EMP.win))}</select></div>
 <input type="range" min="${Math.min(-700,ys[0]??0)}" max="${EMP_MAX}" value="${EMP.y}" data-in="empr" data-ch="empY" aria-label="Année sur la frise">
 <div class="presets">${jump.map(([y,l])=>`<button class="chip" data-act="empGo" data-v="${y}">${esc(l)}</button>`).join('')}</div></div>
 <div class="agrid"><div class="map glass" id="empmap"></div><aside class="panel glass" id="emppanel"></aside></div>${EMP_CREDIT}`;
}
async function empDraw(){
 const el=$('#empmap');if(!el)return;const run=++EMP.run,y=EMP.y,its=empNear(),by=new Map(),pos=new Map();
 await Promise.all(its.map(async i=>{const p=await empPlace(i).catch(()=>null);if(!p)return;const k=p.name+p.ok,o=by.get(k)||by.set(k,{...p,items:[]}).get(k);o.items.push(i);pos.set(i.id,p)}));
 const fs0=await empFeats(empClamp(y)).catch(()=>[]);if(run!==EMP.run||!el.isConnected)return;
 const inP=new Map(),lost=[];
 its.forEach(i=>{const is=norm(i.issuer).replace(/\s*\(.*$/,''),p=pos.get(i.id);const f=(is&&fs0.find(x=>norm(x.n)===is||norm(x.en)===is))||(p&&smallest(fs0,p.lon,p.lat));if(f)(inP.get(f.i)||inP.set(f.i,{p:f,items:[]}).get(f.i)).items.push(i);else lost.push(i)});
 const points=[...by.values()].map(p=>({...p,count:p.items.length,tip:`<b>${esc(p.name)}</b>${p.ok?'':' <span style="opacity:.7">(centre du pays actuel)</span>'}<br>${p.items.slice(0,6).map(i=>esc(i.denomination+' · '+yearSpan(i))).join('<br>')}${p.items.length>6?`<br>+ ${p.items.length-6}`:''}`,go:()=>{const h=[...inP.values()].find(x=>x.items.includes(p.items[0]));if(h){EMP.sel=h.p.i;empDraw()}}}));
 const fs=await empMap(el,{y,keep:true,sel:EMP.sel,has:new Map([...inP].map(([k,v])=>[k,v.items.length])),points,onClick:p=>{EMP.sel=EMP.sel===p.i?null:p.i;empDraw()}});
 if(fs&&run===EMP.run)empPanel(fs,inP,lost);
}
function empPanel(fs,inP,lost){
 const el=$('#emppanel');if(!el)return;const s=fs.find(p=>p.i===EMP.sel),list=i=>`<div class="row" data-act="open" data-id="${esc(i.id)}" tabindex="0"><span class="mini">${thumb(i,18)}</span><span><b>${esc(i.denomination)}</b><br><small class="muted">${esc([i.ruler||i.issuer,yearSpan(i)].filter(Boolean).join(', '))}</small></span><span></span></div>`;
 if(s){const its=(inP.get(s.i)||{items:[]}).items;
  el.innerHTML=`<div class="mhead" style="margin-bottom:6px"><h2>${esc(s.n)}</h2><button class="x" data-act="empClear" aria-label="Retour">${ic('x',20)}</button></div>${s.hb?`<p class="muted small">Peuples et cultures, d’après la carte de ${esc(fmtYear(s.a))} de historical-basemaps, la plus proche de l’année choisie. Limites ${s.prec===3?'établies':'approximatives'}.${s.en!==s.n?` Nom d’origine : ${esc(s.en)}.`:''}</p><p style="margin:8px 0"><a class="btn sm" target="_blank" rel="noopener noreferrer" href="https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent(s.en)}">${ic('book',14)} Chercher sur Wikipédia</a></p>`:`<p class="muted small">Dans ces limites de ${esc(fmtYear(s.a))} à ${esc(fmtYear(s.b))}.</p>`}${s.hb?'':s.wp||s.en?`<p style="margin:8px 0"><a class="btn sm" target="_blank" rel="noopener noreferrer" href="${esc(s.wp?wikiURL(s.wp):'https://www.wikidata.org/wiki/'+s.wd)}">${ic('book',14)} ${s.wp?'Wikipédia':'Wikidata'}</a></p>`:''}<div class="plist">${its.map(list).join('')||'<p class="muted">Aucune pièce de votre collection sur cette période.</p>'}</div>`;return}
 const l=[...inP.values()].sort((a,b)=>b.items.length-a.items.length),n=l.reduce((s,x)=>s+x.items.length,0);
 el.innerHTML=`<h2>${esc(fmtYear(EMP.y))}</h2><p class="muted">${n?`${pl(n,'entrée','entrées')} dans ${pl(l.length,'territoire','territoires')}`:'Aucune entrée autour de cette année.'}</p><div class="plist">${l.map(x=>`<div class="row" data-act="empSel" data-i="${x.p.i}" tabindex="0" style="grid-template-columns:14px 1fr auto"><i class="empdot" style="background:${empColor(x.p.i)}"></i><b>${esc(x.p.n)}</b><span class="muted">${x.items.length}</span></div>`).join('')}</div>${lost.length?`<p class="muted small" style="margin-top:10px">${pl(lost.length,'entrée non placée','entrées non placées')} : ni pays, ni atelier connu, ou zone sans État cartographié.</p>`:''}`;
}
const empSet=y=>{EMP.y=empClamp(y);const a=$('#empY'),b=$('[data-in=empr]'),c=$('#empYl');if(a)a.value=EMP.y;if(b)b.value=EMP.y;if(c)c.textContent=fmtYear(EMP.y);empDraw()};
const empStop=()=>{clearTimeout(EMP.play);EMP.play=null;const b=$('#empP');if(b)b.innerHTML=`${ic('clock',15)} Faire défiler`};
const empNext=d=>{const ys=empYears();return d>0?ys.find(y=>y>EMP.y):ys.filter(y=>y<EMP.y).pop()};
Object.assign(ACT,{
 empGo:t=>{empStop();EMP.sel=null;empSet(+t.dataset.v)},
 empStep:t=>{empStop();const y=empNext(+t.dataset.d);if(y===undefined)toast('Pas d’autre année dans la collection');else empSet(y)},
 empSel:t=>{EMP.sel=+t.dataset.i;empDraw()},empClear:()=>{EMP.sel=null;empDraw()},
 empPlay:()=>{
  if(EMP.play){empStop();return}if(empNext(1)===undefined){const y=empYears()[0];if(y===undefined)return;empSet(y)}
  $('#empP').innerHTML=`${ic('x',15)} Arrêter`;EMP.sel=null;
  const go=()=>{const y=view==='empires'?empNext(1):undefined;if(y===undefined){empStop();return}empSet(y);EMP.play=setTimeout(go,1600)};EMP.play=setTimeout(go,300);
 }
});
Object.assign(CH,{empY:t=>{empStop();if(t.value!==''&&!isNaN(+t.value))empSet(+t.value)},empWin:t=>{EMP.win=+t.value;empDraw()}});
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.in==='empr'){const l=$('#empYl'),n=$('#empY');if(l)l.textContent=fmtYear(e.target.value);if(n)n.value=e.target.value}});

/* ---------- voyage d'une pièce ---------- */
const TRIP_K={metal:'Origine du métal',mint:'Frappe ou impression',use:'Circulation',bury:'Enfouissement',find:'Découverte',home:'Arrivée dans la collection'};
const tripOf=it=>(Array.isArray(it.journey)?it.journey:[]).filter(s=>isFinite(s.lat)&&isFinite(s.lon)&&!isEmpty(s.lat));
/* étapes connues d'ailleurs : atelier placé, trésor reconnu */
function tripAuto(it){
 const out=[],has=k=>(it.journey||[]).some(s=>s.k===k),m=(markCity(it)||it.mint)&&mintPlace(markCity(it)||it.mint),h=hoardOf(it);
 if(m&&!has('mint'))out.push({k:'mint',p:m.name,lat:m.lat,lon:m.lon,y:it.year??'',sure:true,auto:true});
 if(h&&!has('find'))out.push({k:'find',p:h.n,lat:h.lat,lon:h.lon,y:h.f,sure:true,auto:true});
 return out;
}
const TRIP_ORD=Object.keys(TRIP_K);
const tripAll=it=>[...tripOf(it),...tripAuto(it)].sort((a,b)=>TRIP_ORD.indexOf(a.k)-TRIP_ORD.indexOf(b.k)||(+a.y||0)-(+b.y||0));
function tripHTML(it){
 const l=tripAll(it),v=vit(),priv=v&&privateKeys().has('findspot'),s=priv?l.filter(x=>x.k!=='find'&&x.k!=='bury'&&x.k!=='home'):l;
 return `${s.length?`<div class="map glass mini tripmap" id="tripmap"></div><ol class="trip-l">${s.map(x=>`<li><b>${esc(TRIP_K[x.k]||x.k)}</b> : ${esc(x.p)}${isEmpty(x.y)?'':` (${esc(fmtYear(x.y))})`} ${x.sure?'':'<span class="chip">supposé</span>'}${x.auto?' <span class="muted small">déduit de la fiche</span>':''}${x.n?`<br><span class="muted small">${esc(x.n)}</span>`:''}${v||x.auto?'':` <button class="x" data-act="tripDel" data-id="${esc(it.id)}" data-k="${esc(x.id)}" aria-label="Supprimer l’étape">${ic('trash',14)}</button>`}</li>`).join('')}</ol>`:'<p class="muted">Aucune étape pour l’instant. Renseignez l’atelier, ou ajoutez les lieux que vous connaissez.</p>'}
 ${v?'':`<button class="btn sm" data-act="tripAdd" data-id="${esc(it.id)}">${ic('plus',14)} Ajouter une étape</button>`}`;
}
function tripDraw(it){
 const el=$('#tripmap');if(!el)return;const l=tripAll(it).filter(x=>!(vit()&&privateKeys().has('findspot')&&['find','bury','home'].includes(x.k)));
 empMap(el,{y:hasYear(it)?empMid(it):2024,points:l.map(x=>({...x,ok:!!x.sure,label:x.p,tip:`<b>${esc(TRIP_K[x.k])}</b><br>${esc(x.p)}`})),line:l,fit:()=>l.flatMap(x=>[[x.lon-5,x.lat-3.5],[x.lon+5,x.lat+3.5]])});
}
Object.assign(ACT,{
 tripAdd:t=>promptModal('Ajouter une étape',`<div class="fgrid"><div class="fld"><label>Étape</label><select id="tr_k">${opt(Object.entries(TRIP_K),'use')}</select></div><div class="fld"><label>Année (facultatif)</label><input id="tr_y" type="number"></div>
 <div class="fld wide"><label>Lieu</label><div class="actions"><input id="tr_p" required list="tr_pl" style="flex:1" placeholder="Lyon, Potosí, Trèves…"><button type="button" class="btn" data-act="tripFind">${ic('search',15)} Localiser</button></div><datalist id="tr_pl">${MINT_DB.map(m=>`<option value="${esc(m.name)}">`).join('')}</datalist></div>
 <div class="fld"><label>Latitude</label><input id="tr_la" type="number" step="any" min="-85" max="85" required></div><div class="fld"><label>Longitude</label><input id="tr_lo" type="number" step="any" min="-180" max="180" required></div>
 <div class="fld wide"><label class="chk"><input type="checkbox" id="tr_s"> Étape établie (sinon affichée comme supposée, en pointillés)</label></div><div class="fld wide"><label>Note ou source</label><input id="tr_n"></div></div><p class="muted small" id="tr_h" role="status">« Localiser » cherche d’abord parmi les villes d’atelier connues, puis sur Wikipédia (seul le nom du lieu est envoyé).</p>`,'tripOk','Ajouter',`data-id="${esc(t.dataset.id)}"`),
 tripFind:async()=>{
  const n=$('#tr_p').value.trim(),h=$('#tr_h');if(!n)return;const put=(la,lo,s)=>{$('#tr_la').value=(+la).toFixed(3);$('#tr_lo').value=(+lo).toFixed(3);h.textContent=s};
  const m=mintPlace(n);if(m){put(m.lat,m.lon,`${m.name} : position de la ville.`);return}
  h.textContent='Recherche…';
  try{const q=await wikiApi({prop:'coordinates',titles:n,redirects:1}),p=Object.values(q.pages||{}).find(x=>x.coordinates);if(!$('#tr_h'))return;p?put(p.coordinates[0].lat,p.coordinates[0].lon,`Position d’après l’article « ${p.title} » de Wikipédia.`):h.textContent='Lieu introuvable : saisissez la latitude et la longitude.'}
  catch(e){if($('#tr_h'))h.textContent='Wikipédia est injoignable : saisissez la latitude et la longitude.'}
 },
 tripDel:async t=>{const it=state.items.find(i=>i.id===t.dataset.id);if(it&&await putItems([{...it,journey:it.journey.filter(s=>s.id!==t.dataset.k),updated:Date.now()}]))render()}
});
SUBMIT.tripOk=async f=>{
 const it=state.items.find(i=>i.id===f.dataset.id),la=$('#tr_la').value,lo=$('#tr_lo').value,y=$('#tr_y').value;if(!it||la===''||lo==='')return;
 const s={id:uid(),k:$('#tr_k').value,p:$('#tr_p').value.trim(),lat:+la,lon:+lo,y:y===''?'':+y,sure:$('#tr_s').checked,n:$('#tr_n').value.trim()};
 closeModal();if(await putItems([{...it,journey:[...(it.journey||[]),s],updated:Date.now()}]))render();
};
