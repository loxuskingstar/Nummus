'use strict';
/* =====================================================================
   HISTOIRE : récit de chaque pièce, frise, personnages, familles de monnaies, parcours, trésors, décodeur de légendes
   Deux sortes de contenu, jamais confondues à l'écran :
     · rapprochements automatiques : vos fiches (année, pays, souverain, légende) croisées avec data-histoire.js. Ce sont des
       repères généraux, reliés à une page de référence ; ils n'affirment rien sur l'exemplaire lui-même ;
     · ce que vous écrivez ou rattachez : récit, étapes, repères sur la photo, extraits de Wikipédia (avec lien et licence).
   Wikipédia n'est interrogée que lorsque vous le demandez ; seuls les mots cherchés lui sont envoyés.
   ===================================================================== */
addModule('histoire','Histoire','book','Récits, frise historique, personnages, familles de monnaies, parcours guidés, trésors et décodeur de légendes.',{after:'timeline',view:()=>viewHistoire(),after_:()=>afterHistoire(),vit:true});
const HS={tab:'recits',era:'',kind:'',all:false,q:'',tour:null,hoard:null,dec:'',decEra:'',open:new Set()};
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const wikiURL=w=>{const en=w.startsWith('en:');return`https://${en?'en':'fr'}.wikipedia.org/wiki/${encodeURIComponent((en?w.slice(3):w).replace(/ /g,'_'))}`};
const wikiA=(w,l='Wikipédia')=>`<a class="link" href="${esc(wikiURL(w))}" target="_blank" rel="noopener noreferrer">${esc(l)}</a>`;
const spanY=i=>{const a=+i.year,b=isEmpty(i.yearEnd)?a:Math.max(a,+i.yearEnd);return[a,b]};

/* ---------- rapprochements ---------- */
/* mémoïsation : ces fonctions ne dépendent que des champs listés dans la clé ; le cache est vidé au-delà de 4000 entrées */
const memo=(key,fn)=>{const c=new Map();return i=>{const k=key(i);if(c.has(k))return c.get(k);if(c.size>4000)c.clear();const v=fn(i);c.set(k,v);return v}};
const kYear=i=>`${i.year??''}|${i.yearEnd??''}|${i.country||''}`;
H_RULERS.forEach(r=>{r.re=r.k.map(k=>new RegExp(`(^|[^a-z0-9])${rx(k)}(?=$|[^a-z0-9])(?!\\s+(ier|[ivx]+)\\b)`))});
/* souverain reconnu dans le champ « Souverain », compatible avec le pays et l'année */
const rulerOf=memo(i=>`${i.ruler||''}|${kYear(i)}`,i=>{
 const n=norm(i.ruler).replace(/’/g,"'");if(!n)return null;let best=null,len=0;
 for(const r of H_RULERS){
  const R=r.z.includes('R');
  if(hasYear(i)){const[a,b]=spanY(i);if(b<r.a-2||a>r.b+(R?5:2))continue}
  if(!R&&i.country&&!r.z.includes(i.country))continue;
  r.re.forEach((re,j)=>{if(re.test(n)&&r.k[j].length>len){best=r;len=r.k[j].length}});
 }
 return best;
});
/* qui régnait ce jour-là ? (pays et année seulement) */
function reignsAt(i){
 if(!hasYear(i))return[];const[a,b]=spanY(i),ro=isRoman(i);
 return H_RULERS.filter(r=>(ro?r.z.includes('R'):!r.z.includes('R')&&r.z.includes(i.country))&&r.a<=b&&r.b>=a);
}
const regimeAt=i=>i.country==='250'&&hasYear(i)?H_REGIMES.find(r=>+i.year>=r[1]&&+i.year<=r[2]):null;
const eventsAll=memo(i=>`${kYear(i)}|${i.issuer||''}|${i.dynasty||''}|${i.ruler||''}`,i=>eventsCalc(i,6));
const eventsFor=(i,max=6)=>eventsAll(i).slice(0,max);
function eventsCalc(i,max){
 if(!hasYear(i))return[];const[a,b]=spanY(i),pad=a<500?25:a<1500?15:a<1800?8:4,z=isRoman(i)?['R',i.country]:[i.country];
 const gap=e=>Math.max(0,e.a-b,a-e.b),sc=e=>gap(e)+(z.some(x=>x&&e.z.includes(x))?0:20);
 return H_EVENTS.filter(e=>gap(e)<=pad&&(z.some(x=>x&&e.z.includes(x))||e.z.includes('*'))).sort((x,y)=>sc(x)-sc(y)||(x.b-x.a)-(y.b-y.a)).slice(0,max).sort((x,y)=>x.a-y.a);
}
const famText=i=>norm(`${i.denomination||''} ${i.currency||''}`);
const FAM_RE=H_FAMILIES.map(f=>f.m.map(m=>new RegExp(m[1])));
const familyOf=memo(famText,i=>{const t=famText(i);if(!t)return null;for(let k=0;k<H_FAMILIES.length;k++){const j=FAM_RE[k].findIndex(r=>r.test(t));if(j>=0)return{f:H_FAMILIES[k],branch:H_FAMILIES[k].m[j][0]}}return null});
const unionsOf=i=>hasYear(i)?H_UNIONS.filter(u=>u.m.some(([c,a,b])=>c===i.country&&+i.year>=a&&+i.year<=(b||9999))&&(!u.den||u.den.test(famText(i)))&&(!u.metal||(i.type!=='note'&&u.metal.test(norm(i.metal))))):[];
const hoardOf=i=>{const t=norm(i.hoard);return t?H_HOARDS.find(h=>h.m.some(m=>t.includes(m)))||null:null};
/* marque d'exergue du Bas-Empire -> atelier : préfixe (SM « sacra moneta », officine P S T Q ou A B Γ Δ), code de l'atelier, officine ou OB (or pur) */
function romanMint(code){
 const s=String(code||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-ZΑ-ΩЄ]/g,'');if(!s||s.length>9)return null;
 for(const[k,city,lat]of H_RMINT_RE){const m=s.match(new RegExp(`^(SM|[PSTQ]|[ABΓΔEЄ])?${k}(OB|PS|[ABΓΔEЄSZHΘIPTQ])?$`));if(m)return{code:s,city,lat,off:m[2]||m[1]||''}}
 return null;
}
const lateRoman=i=>isRoman(i)&&(!hasYear(i)||+i.year>=260);
const romanMintOf=i=>lateRoman(i)?romanMint(i.exergue)||romanMint(i.mint):null;
/* lettre d'atelier -> ville, selon le pays et l'année */
function markCity(i){
 const rm=romanMintOf(i);if(rm)return rm.city;
 const m=String(i.mint||'').trim().toUpperCase();if(!/^([A-Z]{1,5}|[9&])$/.test(m)||!hasYear(i))return'';
 const s=H_MINTMARKS.find(x=>x.z===i.country&&+i.year>=x.a&&+i.year<=x.b&&x.l[m]);if(!s)return'';
 const c=s.l[m];return/ puis |\(|,/.test(c)?c.split(/ puis |\s*\(|,/)[0]:c;
}
const offTxt=o=>o==='OB'?'or pur (obryziacum)':o==='PS'?'argent pur (pusulatum)':o==='SM'?'« sacra moneta », monnaie sacrée':o?`officine ${o}`:'';
const markText=i=>{const rm=romanMintOf(i);if(rm)return`${rm.code} : ${rm.city} (${rm.lat})${rm.off?', '+offTxt(rm.off):''}`;const m=String(i.mint||'').trim().toUpperCase(),s=markCity(i)&&H_MINTMARKS.find(x=>x.z===i.country&&+i.year>=x.a&&+i.year<=x.b&&x.l[m]);return s?`${m} : ${s.l[m]}`:''};

const cityOf=memo(i=>`${i.type}|${kYear(i)}|${i.issuer||''}|${i.mint||''}|${i.denomination||''}|${i.series||''}`,i=>i.type==='note'||(hasYear(i)&&+i.year>300)?null:H_CITIES.find(c=>c.m.test(norm(`${i.issuer||''} ${i.mint||''} ${i.denomination||''} ${i.series||''}`)))||null);
/* références de catalogues avec une notice en ligne (CRRO, RPC, OCRE, PELLA) */
function refsOf(i){const t=String(i.catalog||'');if(!t)return[];const out=[];for(const[re,url,n]of H_REFS){const m=t.match(re);if(m){const u=url(m);if(/^https:\/\/[a-z.]+\//.test(u))out.push({ref:m[0].trim(),u,n})}}return out}

/* ---------- décodeur de légendes ---------- */
const LEG=H_LEGENDS.map(l=>({re:new RegExp('^(?:'+l[0]+')(?=$| )'),x:l[1],t:l[2],d:l[3]}));
const legNorm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\u03F9/g,'Σ').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ی/g,'ي').replace(/ک/g,'ك').replace(/[’']/g,' ').replace(/[^A-Z0-9&\u0370-\u03FF\u0400-\u04FF\u0600-\u06FF\n]+/g,' ').replace(/U/g,'V').replace(/ +/g,' ').trim();
/* era : 'R' romaine, 'F' royale, 'A' moderne, '' toutes ; renvoie [{s (texte lu), x, t}] avec les mots non reconnus regroupés */
function decodeLegend(text,era=''){
 const out=[],ok=l=>!era||l.d==='G'||(era==='R'?l.d==='R':l.d!=='R');let s=legNorm(text).replace(/\n/g,' ');
 while(s){
  let best=null,n=0;for(const l of LEG){if(!ok(l))continue;const m=s.match(l.re);if(m&&m[0].length>n){best=l;n=m[0].length}}
  if(best){out.push({s:s.slice(0,n),x:best.x,t:best.t});s=s.slice(n).trim()}
  else{const w=s.split(' ')[0],p=out[out.length-1],r=/^[IVXLC]{1,7}$/.test(w)?fromRoman(w):0;
   if(r>0)out.push({s:w,t:`${r} en chiffres romains (rang du souverain, ou partie d’une date)`});else if(p&&!p.t)p.s+=' '+w;else out.push({s:w});s=s.slice(w.length).trim()}
 }
 return out;
}
/* légende d'une fiche : champ dédié, sinon textes entre guillemets ou en capitales des descriptions */
function legendOf(i){
 if(i.legend)return i.legend;
 return['obverse','reverse','edge'].map(k=>{const t=String(i[k]||''),q=[...t.matchAll(/[«“"]\s*([^»”"]{2,})\s*[»”"]/g)].map(m=>m[1]).filter(x=>x===x.toUpperCase());return q.length?q.join(' '):(t.match(/\b[A-ZÉÈÀ]{2,}(?:[\s·.,:;&'’-]+[A-ZÉÈÀ]{1,})+\b/g)||[]).join(' ')}).filter(Boolean).join('\n');
}
const legEra=i=>isRoman(i)?'R':'F';
const decodeHTML=l=>`<div class="dec">${l.map(d=>d.t||d.x?`<div><b>${esc(d.s)}</b><span>${d.x?`<i lang="la">${esc(d.x)}</i>${d.t?' : ':''}`:''}${esc(d.t)}</span></div>`:`<div class="no"><b>${esc(d.s)}</b><span class="muted">non reconnu</span></div>`).join('')}</div>`;

/* ---------- sapèques : nom d'ère + tongbao, lues haut, bas, droite, gauche ---------- */
function cashRead(text){
 const raw=String(text||''),s=[...raw].map(c=>H_CASH_TRAD[c]||c).join('').replace(/[^\u3400-\u9FFF]/g,'');if(s.length<2)return null;
 const tries=[[s,0]];if(s.length===4)tries.push([s[0]+s[2]+s[1]+s[3],1]);
 for(const[t,k]of tries){const e=H_CASH.filter(x=>t.startsWith(x.c)).sort((a,b)=>b.c.length-a.c.length)[0];if(!e)continue;const end=t.slice(e.c.length),ei=H_CASH_END[end];if(end&&!ei&&k===0&&tries.length>1)continue;
  return{e,end,ei,turned:k===1,rev:H_CASH_REV.filter(([m])=>new RegExp(m).test(norm(raw))).map(x=>x[1])}}
 return null;
}
const CASH_HINT=/tongbao|t ?ung ?pao|yuanbao|zhongbao|sapeque|\bcash\b|tsuho|eiho|\bmon\b|ban ?liang|wu ?zhu/;
const cashOf=memo(i=>`${i.legend||''}|${i.obverse||''}|${i.denomination||''}|${i.series||''}`,i=>{
 const r=cashRead(`${i.legend||''} ${i.obverse||''}`);if(r)return{...r.e,r};
 const t=norm(`${i.denomination||''} ${i.series||''}`);if(!CASH_HINT.test(t))return null;const flat=t.replace(/[^a-z]/g,'');
 return H_CASH.filter(x=>flat.includes(x.p.replace(/[^a-z]/g,''))).sort((a,b)=>b.p.length-a.p.length)[0]||null;
});
function cashHTML(c){
 if(!c)return'';const r=c.r||{},end=r.end||'',ei=r.ei;
 return `<div class="dec"><div><b lang="zh">${esc(c.c+end)}</b><span><i>${esc(c.p)}${ei?' '+esc(ei[0]):''}</i> : ${esc(c.t)}${ei?`, puis ${esc(ei[1])}`:''}. ${esc(c.d)}, ${esc(fmtYear(c.a))}${c.b>c.a?'–'+esc(fmtYear(c.b)):''}.</span></div>${(r.rev||[]).map(x=>`<div><b>Revers</b><span>${esc(x)}</span></div>`).join('')}</div>${r.turned?'<p class="muted small">Caractères remis dans l’ordre de lecture : haut, bas, droite, gauche.</p>':''}`;
}
/* ---------- titulature impériale : TR P n et COS n ---------- */
function trpOf(i){
 const t=legNorm(legendOf(i)),m=t.match(/(^| )TR(IB)? ?P(OT)? ([IVXL]+)(?= |$)/),c=t.match(/(^| )COS ([IVX]+)(?= |$)/),out={};
 if(c)out.cos=fromRoman(c[2]);
 if(m){const n=fromRoman(m[4]),r=rulerOf(i),d=r&&H_TRP[r.n];out.n=n;out.raw=m[0].trim();if(d&&n>0){let a=d[0]+n;if(r.n==='Auguste'&&a>=0)a++;let b=a+1;if(b===0)b=1;Object.assign(out,{r,a,b,when:d[1]})}}
 return out.n||out.cos?out:null;
}
function trpHTML(i){
 const t=trpOf(i);if(!t)return'';
 return `<div class="dec">${t.n?`<div><b>${esc(t.raw)}</b><span>${t.n}${t.n===1?'re':'e'} puissance tribunicienne${t.r?` de ${esc(t.r.n)}, renouvelée chaque année ${esc(t.when)} : <strong>entre ${esc(fmtYear(t.a))} et ${esc(fmtYear(t.b))}</strong>`:' : renouvelée chaque année, elle date la pièce à l’année près une fois le souverain connu'}</span></div>`:''}${t.cos?`<div><b>COS ${esc(toRoman(t.cos))}</b><span>${t.cos}${t.cos===1?'er':'e'} consulat : la pièce date de ce consulat ou des années suivantes, jusqu’au prochain</span></div>`:''}</div>`;
}
/* ---------- figures des revers romains ---------- */
const iconoOf=i=>(hasYear(i)&&+i.year>500)||!(isRoman(i)||(hasYear(i)&&+i.year<=500))?[]:H_ICONO.filter(x=>x.re.test(legNorm(`${legendOf(i)} ${i.reverse||''}`)));
const iconoHTML=l=>l.length?`<div class="icono">${l.map(x=>`<div><b>${esc(x.n)}</b><span>${esc(x.t)}</span><small>${esc(x.a)}</small></div>`).join('')}</div>`:'';

/* ---------- calendriers ---------- */
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
/* jour julien -> date (calendrier julien avant le 15 octobre 1582, grégorien ensuite) */
function jdDate(jd){
 const z=Math.floor(jd+.5);let y,m,d;
 if(z<2299161){const c=z+32082,D=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*D/4),M=Math.floor((5*e+2)/153);d=e-Math.floor((153*M+2)/5)+1;m=M+3-12*Math.floor(M/10);y=D-4800+Math.floor(M/10)}
 else{let l=z+68569;const n=Math.floor(4*l/146097);l-=Math.floor((146097*n+3)/4);const k=Math.floor(4000*(l+1)/1461001);l=l-Math.floor(1461*k/4)+31;const j=Math.floor(80*l/2447);d=l-Math.floor(2447*j/80);l=Math.floor(j/11);m=j+2-12*l;y=100*(n-49)+k+l}
 return{y:y<=0?y-1:y,m,d};
}
/* 1er Muharram de l'année h de l'Hégire, calendrier arithmétique (à un ou deux jours près de l'observation de la lune) */
const hijriStart=h=>jdDate((h-1)*354+Math.floor((3+11*h)/30)+1948439.5);
const dateTxt=x=>`${x.d===1?'1er':x.d} ${MOIS[x.m-1]} ${fmtYear(x.y)}`;
const GRK={Α:1,Β:2,Γ:3,Δ:4,Ε:5,Ϛ:6,Ϝ:6,Ζ:7,Η:8,Θ:9,Ι:10,Κ:20,Λ:30,Μ:40,Ν:50,A:1,B:2,E:5,Z:7,H:8,I:10,K:20,M:40,N:50};

/* ---------- dates écrites autrement ---------- */
function datesHTML(q){
 const s=String(q||'').trim(),out=[];if(!s)return'';
 let m=s.match(/^an\s*(\d{1,2}|[ivx]+)$/i);
 if(m){const n=/\d/.test(m[1])?+m[1]:fromRoman(m[1]);if(n>=1&&n<=14)out.push([`An ${toRoman(n)} de la République`,n===14?'septembre à décembre 1805':`septembre ${1791+n} à septembre ${1792+n}`])}
 m=s.match(/^l?.?\s*an\s*(\d{1,2}|[ivx]+)\s*de la libert/i);
 if(m){const n=/\d/.test(m[1])?+m[1]:fromRoman(m[1]);if(n>=1&&n<=5)out.push([`L’an ${n} de la liberté`,`14 juillet ${1788+n} au 13 juillet ${1789+n}`])}
 if(/^[ivxlcdm]{2,}$/i.test(s)){const n=fromRoman(s);if(n&&toRoman(n)===s.toUpperCase())out.push(['Chiffres romains',String(n)])}
 if(/^\d{1,4}$/.test(s)){const h=+s;if(h>=1&&h<=1500)out.push(['Si c’est une année de l’Hégire (calendrier lunaire)',`commence vers le ${dateTxt(hijriStart(h))}`]);if(h>=1&&h<=1500)out.push(['Si c’est une année solaire persane',`mars ${h+621} à mars ${h+622}`]);if(h>=2400&&h<=2600)out.push(['Si c’est une année bouddhique (Thaïlande)',String(h-543)]);if(h>=1&&h<=2800&&h>700)out.push(['Si c’est une année depuis la fondation de Rome',fmtYear(h<=753?h-754:h-753)])}
 m=s.match(/^(1[0-3]\d\d)\s*[/\-\s]\s*(\d{1,2})$/);
 if(m){const a=+m[1],n=+m[2],o=H_ACCESSION.find(x=>x[0]===a);if(o&&n>=1)out.push([`Monnaie ottomane : avènement ${a}, année de règne ${n}`,`${o[1]} ; frappée en ${a+n-1} de l’Hégire, à partir du ${dateTxt(hijriStart(a+n-1))}`])}
 const sj=s.replace(/年|\s+/g,' ').trim();
 for(const[k,a,n]of H_ERAS)for(const t of[sj,[...sj].reverse().join('')]){const q=t.match(new RegExp(`^(?:${k})\\s*([0-9]{1,2}|[元一二三四五六七八九十]{1,4})$`,'i'));if(q){const v=kanjiNum(q[1]);if(v>0){out.push([`An ${v} de l’ère ${n}`,String(a+v-1)+(t!==sj?' (lu de droite à gauche)':'')]);break}}}
 m=s.normalize('NFD').toUpperCase().match(/^L\s*([ΑΒΓΔΕϚϜΖΗΘΙΚΛΜΝABEZHIKMN]{1,3})$/);
 if(m){const v=[...m[1]].reduce((t,c)=>t+(GRK[c]||0),0);if(v>0)out.push(['Datation d’Alexandrie (L = « année »)',`an ${v} du règne de l’empereur`])}
 return out.length?`<table class="ref">${out.map(o=>`<tr><th>${esc(o[0])}</th><td>${esc(o[1])}</td></tr>`).join('')}</table>`:'<p class="muted small">Date non reconnue.</p>';
}

/* ---------- que valait-elle ? ---------- */
function amountOf(i){
 const d=famText(i).replace(/’/g,"'").replace(/½|1\/2|\bdemi\b/,'0.5').replace(/¼|1\/4|quart/,'0.25').replace(',','.').replace(/(\d)\s(?=\d{3}\b)/g,'$1');
 const m=d.match(/(\d+(?:\.\d+)?)\s*(francs?|frs?\b|centimes?|cts?\b|cents?|sous?|euros?|€)/);if(!m)return null;
 const n=+m[1],u=m[2];return/^(cent|ct)/.test(u)?{n:n/100,u:/euro/.test(d)||+i.year>=2002?'€':'F'}:/^sou/.test(u)?{n:n*.05,u:'F'}:/^(euro|€)/.test(u)?{n,u:'€'}:{n,u:'F'};
}
function worthOf(i){
 if(!hasYear(i)||i.country!=='250')return null;const y=+i.year,a=amountOf(i);if(!a||!a.n||(a.u==='€')!==(y>=2002))return null;
 const b=H_FR.bread[y-H_FR.from],w=H_FR.wage[y-H_FR.from],k=H_INSEE.k[y-H_INSEE.from],r={y,...a};
 if(b){r.bread=a.n/b;r.work=a.n/w}
 if(k)r.eur=a.n*k/(y>=2002?1:y>=1960?6.55957:655.957);
 return r.bread||r.eur?r:null;
}
/* système d'Auguste : valeur en as et en journées de solde d'un légionnaire (10 as, d'après Tacite), de -23 à 68 */
function asWorth(i){if(!hasYear(i)||!isRoman(i)||+i.year<-23||+i.year>68)return null;const t=famText(i),d=H_AS.find(a=>new RegExp(a[0]).test(t));return d?{n:d[1],as:d[2],days:d[2]/10}:null}
/* cours légal en livres tournois (1726-1793), et conversion en francs de 1796 : 1 franc = 1 livre et 3 deniers */
function livreWorth(i){
 if(!hasYear(i)||i.country!=='250'||i.type==='note')return null;const y=+i.year,t=famText(i),d=H_LT.find(x=>x.re.test(t));if(!d)return null;
 if(y<d.a||y>d.b)return/louis|ecu/.test(t)&&y<1726&&y>=1640?{early:true,n:d.n}:null;
 return{...d,fr:d.v*240/243};
}
const lsd=v=>{const dn=Math.round(v*240),L=Math.floor(dn/240),S=Math.floor(dn%240/12),D=dn%12;return[L&&pl(L,'livre','livres'),S&&pl(S,'sol','sols'),D&&pl(D,'denier','deniers')].filter(Boolean).join(' ')||'0'};
const nfA=(n,d)=>new Intl.NumberFormat('fr-FR',{maximumSignificantDigits:d}).format(n);
const durTxt=h=>h<1/30?`${nfA(h*3600,2)} secondes`:h<1?`${nfA(h*60,2)} minutes`:h<16?`${nfA(h,2)} heures`:`${nfA(h/8,2)} journées de 8 heures`;
function worthHTML(i){
 const w=worthOf(i),ro=hasYear(i)&&isRoman(i)?H_PRICES.filter(p=>+i.year<=p.b&&+i.year>=p.a):[],as=asWorth(i),lt=livreWorth(i);
 if(!w&&!ro.length&&!as&&!lt)return'';
 return `${as?`<div class="worth"><div><b>${nfA(as.as,3)} as</b><span>valeur d’un ${esc(as.n)} dans le système d’Auguste</span></div><div><b>${as.days<1?`${nfA(as.days*10,2)} dixièmes`:nfA(as.days,2)} de journée</b><span>de solde d’un légionnaire (10 as par jour)</span></div></div><p class="muted small">Un aureus valait 25 deniers, un denier 4 sesterces, un sesterce 4 as (${wikiA('Aureus','Wikipédia')}).</p>`:''}
 ${lt&&lt.early?`<p>Avant la réformation de 1726, le cours du ${esc(lt.n)} changeait souvent par ordonnance : il faudrait connaître l’année exacte du cours. ${wikiA('Livre tournois')}</p>`:''}
 ${lt&&!lt.early?`<div class="worth"><div><b>${esc(lsd(lt.v))}</b><span>cours légal du ${esc(lt.n)} (1726-1793)</span></div><div><b>≈ ${nfA(lt.fr,3)} F</b><span>en francs de 1796 (1 franc = 1 livre et 3 deniers)</span></div></div><p class="muted small">Une livre vaut 20 sols, un sol 12 deniers. Sources : ${wikiA('Écu (monnaie)','Écu')}, ${wikiA('Franc français','Franc français')} sur Wikipédia.</p>`:''}
 ${w?`<div class="worth">${w.bread?`<div><b>${w.bread<1?`${nfA(w.bread*1000,2)} g`:`${nfA(w.bread,2)} kg`}</b><span>de pain en ${w.y}</span></div><div><b>${durTxt(w.work)}</b><span>de salaire d’un manœuvre, charges comprises</span></div>`:''}${w.eur?`<div><b>≈ ${nfA(w.eur,2)} €</b><span>de pouvoir d’achat en 2025</span></div>`:''}</div>
 <p class="muted small">Au moment de l’émission, ordres de grandeur. Sources : ${w.bread?'<a class="link" href="https://stats.fourastie-sauvy.org/" target="_blank" rel="noopener noreferrer">comité Fourastié-Sauvy</a> d’après l’INSEE (pain usuel, baguette depuis 1961)':''}${w.bread&&w.eur?' ; ':''}${w.eur?'<a class="link" href="https://www.insee.fr/fr/information/2417794" target="_blank" rel="noopener noreferrer">INSEE</a>, coefficients du franc et de l’euro, arrondis'+(w.y<1920?' (marge de 10 % environ avant 1920)':''):''}.${i.metal&&/\bor\b|argent/.test(norm(i.metal))&&w.y<1940?' Ce calcul ne dit rien de la valeur du métal ni de la cote.':''}</p>`:''}
 ${ro.filter(p=>!as||p.a!==-27).map(p=>`<p>${esc(p.n)} <span class="muted small">Source : <a class="link" href="${esc(p.u)}" target="_blank" rel="noopener noreferrer">${esc(p.s)}</a>.</span></p>`).join('')}`;
}

/* ---------- Wikipédia, à la demande ---------- */
async function wikiApi(p){
 const r=await fetch('https://fr.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',origin:'*',...p}),{credentials:'omit',referrerPolicy:'no-referrer',signal:netLimit(15000)});
 if(!r.ok)throw Object.assign(new Error('wikipedia'),{status:r.status});return(await r.json()).query||{};
}
const WK={id:null,res:[]};
const wikiPages=q=>Object.values(q.pages||{}).filter(p=>p.missing===undefined&&p.extract&&!(p.pageprops&&p.pageprops.disambiguation!==undefined)).sort((a,b)=>(a.index||0)-(b.index||0));
const WK_PROPS={prop:'extracts|pageprops|info',exintro:1,explaintext:1,inprop:'url',ppprop:'disambiguation'};
const cutTxt=(s,n)=>{if(s.length<=n)return s;const c=s.slice(0,n),k=c.lastIndexOf('. ');return k>n/2?c.slice(0,k+1):c.replace(/\s\S*$/,'')+'…'};
const wikiIdeas=i=>{const r=rulerOf(i);return uniq([r?H_PAGE[r.n]||r.n.replace(/’/g,"'"):i.ruler,i.issuer,[i.denomination,i.ruler||i.issuer||cname(i.country)].filter(Boolean).join(' '),i.series&&i.series+' monnaie',i.portrait,i.vignette,i.hoard,i.engraver&&i.engraver+' graveur',i.mint&&!markCity(i)?'atelier monétaire '+i.mint:markCity(i)&&'atelier monétaire '+markCity(i)]).slice(0,8)};
function wikiModal(i,msg=''){
 openModal2(`<div class="mhead"><div><h2>Chercher une source</h2><p class="muted small">Wikipédia en français. Seuls les mots ci-dessous lui sont envoyés, au moment où vous cherchez.</p></div><button class="x" data-act="close2" aria-label="Fermer">${ic('x',22)}</button></div>
 <form data-submit="wikiGo" class="actions"><input id="wk_q" required style="flex:1" value="${esc(WK.q||'')}" placeholder="Semeuse, Louis XIV, Union latine…" aria-label="Recherche"><button class="btn primary">${ic('search',15)} Chercher</button></form>
 <div class="chips" style="margin:10px 0">${wikiIdeas(i).map(x=>`<button class="chip" data-act="wikiIdea" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>
 <div id="wk_r" role="status">${msg||WK.res.map((p,k)=>`<article class="wk"><h3>${esc(p.title)}</h3><p class="small">${esc(cutTxt(p.extract,420))}</p><div class="actions"><button class="btn sm primary" data-act="wikiAdd" data-i="${k}">${ic('plus',14)} Joindre à la fiche</button><a class="btn sm" target="_blank" rel="noopener noreferrer" href="${esc(wikiURL(p.title))}">Lire l’article</a></div></article>`).join('')}</div>`,true);
}
async function wikiSearch(){
 const i=state.items.find(x=>x.id===WK.id);if(!i)return;wikiModal(i,'<p class="muted">Recherche…</p>');const q=WK.q;
 try{WK.res=wikiPages(await wikiApi({generator:'search',gsrsearch:q,gsrlimit:6,exlimit:6,...WK_PROPS}))}
 catch(e){if($('#wk_r'))wikiModal(i,`<p class="notice warn">${e.status===429?'Wikipédia demande de patienter un moment avant une nouvelle recherche.':'Wikipédia est injoignable pour le moment.'}</p>`);return}
 if($('#wk_r')&&WK.q===q)wikiModal(i,WK.res.length?'':'<p class="muted">Aucun article trouvé.</p>');
}

/* ---------- page « récit » ---------- */
const srcList=i=>Array.isArray(i.sources)?i.sources:[];
const box=(t,ic_,h,tag='')=>h?`<section class="panel glass rc"><h2>${ic(ic_,18)} ${t}${tag?` <span class="chip">${tag}</span>`:''}</h2>${h}</section>`:'';
function ledeOf(i){
 const r=rulerOf(i),g=regimeAt(i),who=r?`sous ${r.n} (${fmtYear(r.a)}${r.b===9999?', règne en cours':' à '+fmtYear(r.b)}, ${r.d})`:g?`sous ${{'Régime de Vichy':'le régime de Vichy','Gouvernement provisoire de la République française':'le Gouvernement provisoire'}[g[0]]||'la '+g[0].replace(' (France)','')}`:i.ruler?`sous ${i.ruler}`:'';
 const c=[hasYear(i)&&(+i.yearEnd>+i.year?`daté${i.type==='note'?'':'e'} de ${yearSpan(i)}`:`${i.type==='note'?'Émis':'Frappée'} en ${fmtYear(i.year)}`),(markCity(i)||i.mint)&&i.type!=='note'&&`à ${markCity(i)||i.mint}`,who].filter(Boolean).join(' ');
 return c?c[0].toUpperCase()+c.slice(1)+(c.endsWith('.')?'':'.'):'';
}
function reignNote(i){
 if(i.ruler&&rulerOf(i))return'';const l=reignsAt(i);if(!l.length)return'';
 return `<p class="small muted">${i.ruler?`« ${esc(i.ruler)} » n’est pas dans le répertoire, ou ses dates ne collent pas à l’année indiquée. `:''}À cette date : ${l.slice(0,4).map(r=>wikiA(H_PAGE[r.n]||r.n.replace(/’/g,"'"),r.n)+` (${esc(fmtYear(r.a))}–${r.b===9999?'':esc(fmtYear(r.b))})`).join(', ')}.</p>`;
}
function eventsHTML(i){
 const l=eventsFor(i);if(!l.length)return'';const[a,b]=spanY(i);
 return `<ul class="evl">${l.map(e=>`<li class="${e.a<=b&&e.b>=a?'now':''}"><time>${esc(fmtYear(e.a))}${e.b>e.a?'–'+esc(fmtYear(e.b)):''}</time><span>${esc(e.n)} ${wikiA(e.w,'↗')}</span></li>`).join('')}</ul>`;
}
function famHTML(i){
 const f=familyOf(i),u=unionsOf(i);if(!f&&!u.length)return'';
 return `${f?`<p><b>${esc(f.f.n)}</b> : ${esc(f.f.t)} ${wikiA(f.f.w)}</p><p class="small muted">Racine : ${esc(f.f.root)}. Branche : ${esc(f.branch)}.</p>`:''}${u.map(x=>`<p style="margin-top:8px"><b>${esc(x.n)}</b> : ${esc(x.t)} ${wikiA(x.w)}</p>`).join('')}`;
}
/* photos de la fiche, avec leurs repères : voir feat-lecture.js */
const photoHTML=i=>lxPreview(i);
function viewRecit(){
 const i=pool().find(x=>x.id===view.slice(6)),v=vit();if(!i)return `<div class="empty glass"><b>Fiche introuvable</b><p><button class="btn" data-act="nav" data-v="histoire">Retour à Histoire</button></p></div>`;
 const L=legendOf(i),dec=L?decodeLegend(L,legEra(i)):[],mk=markText(i),h=hoardOf(i),src=srcList(i),priv=v?privateKeys():new Set();
 const rel=pool().filter(x=>x!==i&&x.status!=='wish'&&((rulerOf(i)&&rulerOf(x)===rulerOf(i))||(hasYear(i)&&hasYear(x)&&x.country===i.country&&i.country&&Math.abs(x.year-i.year)<=5))).slice(0,8);
 return `<header class="head"><div><button class="btn sm" data-act="rcBack">${ic('rewind',14)} Histoire</button><h1 style="margin-top:10px">${esc(i.denomination)}</h1><p class="sub">${esc([i.issuer||cname(i.country),yearSpan(i)].filter(Boolean).join(' · '))}</p></div><div class="actions"><button class="btn" data-act="open" data-id="${esc(i.id)}">${ic('coin',16)} La fiche</button>${v?'':`<button class="btn" data-act="wikiOpen" data-id="${esc(i.id)}">${ic('search',16)} Chercher une source</button><button class="btn primary" data-act="storyEdit" data-id="${esc(i.id)}">${ic('edit',16)} ${i.story?'Modifier le récit':'Écrire le récit'}</button>`}</div></header>
 <div class="rcgrid"><div>${box('L’objet',i.type==='note'?'note':'coin',`<p class="lede">${esc(ledeOf(i))}</p>${reignNote(i)}${photoHTML(i)}`)}
 ${i.story&&!priv.has('story')?box('Son récit','pen',`<div class="md">${md(i.story)}</div>`):''}${i.anecdote?box('Anecdote','book',`<p>${esc(i.anecdote).replace(/\n/g,'<br>')}</p><p class="muted small">${i.anecdoteSrc?'Source : '+esc(i.anecdoteSrc):'Source non précisée, à vérifier'}</p>`):''}
 ${src.length?box('Sources jointes','book',src.map(s=>`<article class="wk"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p><p class="muted small">Extrait de <a class="link" href="${esc(wikiURL(s.title))}" target="_blank" rel="noopener noreferrer">Wikipédia</a> et ses contributeurs, <a class="link" href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, consulté le ${esc(dateFR(s.d))}.${v?'':` <button class="x" data-act="srcDel" data-id="${esc(i.id)}" data-k="${esc(s.id)}" aria-label="Retirer">${ic('trash',14)}</button>`}</p></article>`).join('')):''}
 ${box('Le voyage','pin',tripHTML(i))}
 ${rel.length?box('Dans votre collection, la même époque','grid',`<div class="nbmini rel">${rel.map(x=>`<button data-act="rcGo" data-id="${esc(x.id)}"><span class="mini">${thumb(x,24)}</span><span class="small">${esc(x.denomination)}<br><span class="muted">${esc(subtitle(x))}</span></span></button>`).join('')}</div>`):''}</div>
 <div>${box('Le monde d’alors','clock',eventsHTML(i),'repères')}
 <section class="panel glass rc" id="rcpol" hidden><h2>${ic('globe',18)} Le territoire d’alors</h2><div class="map glass mini" id="rcmap"></div><p id="rcpt" style="margin-top:8px"></p>${EMP_CREDIT}</section>
 ${dec.some(d=>d.t||d.x)||mk||cashOf(i)||trpOf(i)?box('Lire la légende','search',`${mk?`<p>Lettre d’atelier <b>${esc(mk)}</b></p>`:''}${cashHTML(cashOf(i))}${trpHTML(i)}${dec.some(d=>d.t||d.x)?decodeHTML(dec):''}`,'repères'):''}
 ${iconoOf(i).length?box('Les figures du revers','coin',iconoHTML(iconoOf(i)),'repères'):''}
 ${box('Que valait-elle ?','chart',worthHTML(i),'ordres de grandeur')}${box('Sa famille','graph',famHTML(i),'repères')}
 ${cityOf(i)?box('Sa cité','globe',`<p><b>${esc(cityOf(i).n)}</b> : ${esc(cityOf(i).t)} ${wikiA(cityOf(i).w)}</p>`,'repères'):''}
 ${refsOf(i).length?box('Catalogues en ligne','book',`<ul class="evl">${refsOf(i).map(r=>`<li><time>${esc(r.ref)}</time><span><a class="link" href="${esc(r.u)}" target="_blank" rel="noopener noreferrer">${esc(r.n)}</a></span></li>`).join('')}</ul>`):''}
 ${h?box('Son trésor','book',`<p><b>${esc(h.n)}</b> : ${esc(h.t)}. Découvert en ${h.f}. ${wikiA(h.w)}</p>`):''}</div></div>`;
}
EXT.views.recit=()=>viewRecit();
EXT.after.recit=async()=>{
 const id=view.slice(6),i=pool().find(x=>x.id===id);if(!i)return;
 const miss=(i.imgs||[]).slice(0,4).filter(m=>!imgSync(m.id));if(miss.length){await preload(miss.map(m=>m.id));if(view==='recit:'+id&&miss.some(m=>imgSync(m.id))){render();return}}
 tripDraw(i);
 const p=await polityOf(i).catch(()=>null),el=$('#rcpol');if(!p||!el||view!=='recit:'+id)return;
 el.hidden=false;$('#rcpt').innerHTML=`<b>${esc(p.n)}</b> en ${esc(fmtYear(p.y))}, ${esc(p.why)}. ${p.wp?wikiA(p.wp):''} <button class="btn sm" data-act="empFrom" data-y="${p.y}" data-i="${p.i}">Voir dans l’atlas</button>`;
 empMap($('#rcmap'),{y:p.y,sel:p.i,points:p.pt?[{...p.pt,tip:esc(p.pt.name)}]:[],fit:()=>{const g=p.f.geometry,ps=g.type==='MultiPolygon'?g.coordinates:[g.coordinates];return ps.reduce((a,b)=>flatArea({type:'Polygon',coordinates:b})>flatArea({type:'Polygon',coordinates:a})?b:a)[0]},onClick:q=>toast(q.n)});
};

/* ---------- section dans la fiche ---------- */
EXT.detail.unshift(i=>{
 if(!isOn('histoire'))return'';const r=rulerOf(i),e=eventsFor(i,3),l=ledeOf(i);if(!l&&!e.length&&!i.story)return'';
 return `<section class="hsd"><h3>Histoire</h3>${l?`<p class="small">${esc(l)}</p>`:''}${e.length?`<p class="small muted">Vers la même époque : ${e.map(x=>esc(x.n)+(x.b>x.a?` (${esc(fmtYear(x.a))}–${esc(fmtYear(x.b))})`:` (${esc(fmtYear(x.a))})`)).join(' ; ')}.</p>`:''}<p><button class="btn sm" data-act="rcGo" data-id="${esc(i.id)}">${ic('book',15)} Lire son histoire</button></p></section>`;
});

/* ---------- onglets ---------- */
const HS_TABS=[['recits','Récits'],['frise','Frise'],['gens','Personnages'],['familles','Familles'],['parcours','Parcours'],['tresors','Trésors'],['decodeur','Décodeur']];
const miniBtn=i=>`<button data-act="rcGo" data-id="${esc(i.id)}" title="${esc(i.denomination)}"><span class="mini">${thumb(i,22)}</span><span class="small">${esc(i.denomination)}${hasYear(i)?`<br><span class="muted">${esc(yearSpan(i))}</span>`:''}</span></button>`;
const minis=(l,n=8)=>`<div class="nbmini rel">${l.slice(0,n).map(miniBtn).join('')}</div>${l.length>n?`<p class="muted small">et ${l.length-n} de plus</p>`:''}`;
const hsOwned=()=>pool().filter(i=>i.status!=='wish');
function hsRecits(L){
 const score=i=>(i.story?4:0)+(i.anecdote?2:0)+srcList(i).length+(tripOf(i).length?1:0)+((i.pins||[]).length?1:0),q=norm(HS.q),l=L.filter(i=>!q||searchText(i).includes(q)).sort((a,b)=>score(b)-score(a)||(hasYear(a)?+a.year:1e9)-(hasYear(b)?+b.year:1e9)),done=L.filter(i=>score(i)).length;
 return `<p class="muted">${pl(done,'fiche a','fiches ont')} déjà un récit, une anecdote, un voyage ou une source. Les autres affichent des repères automatiques.</p><input class="hsq" data-in="hsq" value="${esc(HS.q)}" placeholder="Filtrer…" aria-label="Filtrer les récits">
 <div class="hsl">${l.slice(0,120).map(i=>`<button class="panel glass hsc" data-act="rcGo" data-id="${esc(i.id)}"><span class="mini">${thumb(i,30)}</span><span><b>${esc(i.denomination)}</b><small class="muted">${esc(subtitle(i))}</small><small>${esc(i.story?cutTxt(i.story.replace(/[#*_>`]/g,''),110):i.anecdote?cutTxt(i.anecdote,110):ledeOf(i))}</small></span></button>`).join('')}</div>${l.length>120?'<p class="muted small">Les 120 premières sont affichées : utilisez le filtre.</p>':''}`;
}
function hsFrise(L){
 const p=PERIODS.find(x=>x[0]===HS.era),its=L.filter(hasYear),zs=new Set(its.map(i=>i.country).filter(Boolean));if(its.some(isRoman))zs.add('R');
 const hit=e=>its.filter(i=>{const[a,b]=spanY(i);return a<=e.b&&b>=e.a&&(e.z.includes(i.country)||(e.z.includes('R')&&isRoman(i))||(e.z.includes('*')&&e.b-e.a<12))});
 const l=H_EVENTS.filter(e=>(!p||((p[2]===null||e.b>=p[2])&&(p[3]===null||e.a<=p[3])))&&(!HS.kind||e.t===HS.kind)).map(e=>({e,its:hit(e)})).filter(x=>HS.all||x.its.length||x.e.z.some(z=>zs.has(z)));
 return `<div class="toolbar"><select data-ch="hsEra" aria-label="Époque">${opt([['','Toutes les époques'],...PERIODS.map(x=>[x[0],x[1]])],HS.era)}</select><div class="seg">${[['','Tout'],...Object.entries(H_KIND)].map(([k,n])=>`<button class="${HS.kind===k?'on':''}" data-act="hsKind" data-v="${k}">${n}</button>`).join('')}</div><label class="btn"><input type="checkbox" data-ch="hsAll" ${HS.all?'checked':''}> Hors de mes pays aussi</label></div>
 <div class="frise">${l.map(({e,its})=>`<div class="fr ${its.length?'on':''}"><time>${esc(fmtYear(e.a))}${e.b>e.a?`<br><small>→ ${esc(fmtYear(e.b))}</small>`:''}</time><div><b>${esc(e.n)}</b> <span class="chip">${H_KIND[e.t]}</span> ${wikiA(e.w)}${its.length?minis(its,6):''}</div></div>`).join('')||'<p class="muted">Rien pour ces filtres.</p>'}</div>`;
}
function hsGroups(L){
 const R=new Map(),O={engraver:new Map(),portrait:new Map()};
 L.forEach(i=>{const r=rulerOf(i),n=r?r.n:i.ruler&&i.ruler.trim();if(n){const k=norm(n);(R.get(k)||R.set(k,{n,r,its:[]}).get(k)).its.push(i)}
  for(const f of['engraver','portrait'])String(i[f]||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean).forEach(x=>{const k=norm(x);(O[f].get(k)||O[f].set(k,{n:x,its:[]}).get(k)).its.push(i)})});
 return{R:[...R.values()],E:[...O.engraver.values()],P:[...O.portrait.values()]};
}
function personCard(g){
 const k=norm(g.n),c=state.people.find(p=>p.id===k),w=c?c.title:g.r?H_PAGE[g.r.n]||g.r.n.replace(/’/g,"'"):'';
 return `<article class="panel glass"><h3>${esc(g.n)}</h3>${g.r?`<p class="muted small">${esc(fmtYear(g.r.a))} – ${g.r.b===9999?'en cours':esc(fmtYear(g.r.b))} · ${esc(g.r.d)}</p>`:''}${c&&c.text?`<p class="small" style="margin-top:6px">${esc(c.text)}</p><p class="muted small">${wikiA(c.title)}, CC BY-SA 4.0</p>`:`<p class="small">${w?wikiA(w):''}${vit()?'':` <button class="btn sm" data-act="ppl" data-n="${esc(g.n)}" data-w="${esc(w)}">Charger la notice</button>`}</p>`}${minis(g.its,4)}</article>`;
}
function hsGens(L){
 const g=hsGroups(L),dy=new Map();g.R.forEach(x=>{const k=x.r?x.r.d:'Autres souverains et autorités';(dy.get(k)||dy.set(k,[]).get(k)).push(x)});
 const first=l=>Math.min(...l.map(x=>x.r?x.r.a:9998)),sec=(t,l)=>l.length?`<section class="nbgroup"><h2>${t}</h2><div class="nbwho">${l.map(personCard).join('')}</div></section>`:'';
 return [...dy].sort((a,b)=>first(a[1])-first(b[1])).map(([d,l])=>sec(esc(d),l.sort((a,b)=>(a.r?a.r.a:0)-(b.r?b.r.a:0)))).join('')+sec('Personnages des billets',g.P)+sec('Graveurs',g.E.sort((a,b)=>b.its.length-a.its.length))||'<p class="muted">Renseignez le souverain, le graveur ou le personnage représenté pour peupler cette page.</p>';
}
function hsFam(L){
 const by=new Map(H_FAMILIES.map(f=>[f.k,new Map()]));L.forEach(i=>{const f=familyOf(i);if(f){const m=by.get(f.f.k);(m.get(f.branch)||m.set(f.branch,[]).get(f.branch)).push(i)}});
 return `<div class="nbwho fam">${H_FAMILIES.map(f=>({f,m:by.get(f.k)})).sort((a,b)=>b.m.size-a.m.size).map(({f,m})=>`<article class="panel glass ${m.size?'':'off'}"><h3>${esc(f.n)}</h3><p class="muted small">${esc(f.root)}</p><p class="small" style="margin:6px 0">${esc(f.t)} ${wikiA(f.w)}</p>${f.m.map(([n])=>`<div class="br ${m.has(n)?'on':''}"><b>${esc(n)}</b>${m.has(n)?`<span class="muted small">${m.get(n).length}</span>${minis(m.get(n),4)}`:''}</div>`).join('')}</article>`).join('')}</div>
 <h2 style="margin:24px 0 10px">Unions monétaires</h2><div class="nbwho">${H_UNIONS.map(u=>{const its=L.filter(i=>unionsOf(i).includes(u)),c=new Set(its.map(i=>i.country));return `<article class="panel glass"><h3>${esc(u.n)}</h3><p class="small">${esc(u.t)} ${wikiA(u.w)}</p><div class="chips">${u.m.map(([z,a])=>`<span class="chip ${c.has(z)?'acc':''}">${esc(cname(z))} ${a}</span>`).join('')}</div><p class="muted small" style="margin-top:8px">${c.size} pays sur ${u.m.length} dans votre collection</p>${its.length?minis(its,6):''}</article>`}).join('')}</div>`;
}
const tourRun=(t,L)=>t.s.map(([n,x,f])=>({n,x,its:L.filter(i=>{try{return f(i)}catch(e){return false}})}));
function hsTours(L){
 const t=H_TOURS.find(x=>x.k===HS.tour);
 if(!t)return `<div class="nbwho">${H_TOURS.map(x=>{const s=tourRun(x,L),n=s.filter(y=>y.its.length).length;return `<button class="panel glass hst" data-act="hsTour" data-v="${x.k}"><h3>${esc(x.n)}</h3><p class="small">${esc(x.t)}</p><div class="pbar"><i style="width:${n/s.length*100}%"></i></div><span class="muted small">${n} étape${n>1?'s':''} sur ${s.length} dans votre collection</span></button>`}).join('')}</div>`;
 return `<button class="btn sm" data-act="hsTour" data-v="">${ic('rewind',14)} Tous les parcours</button><h2 style="margin:12px 0 4px">${esc(t.n)}</h2><p class="muted">${esc(t.t)}</p><div class="frise">${tourRun(t,L).map((s,k)=>`<div class="fr ${s.its.length?'on':''}"><time>${k+1}</time><div><b>${esc(s.n)}</b><p class="small">${esc(s.x)}</p>${s.its.length?minis(s.its.sort((a,b)=>(+a.year||0)-(+b.year||0)),8):`<p class="muted small">Rien dans votre collection pour cette étape.${vit()?'':` <button class="btn sm" data-act="hsWish" data-n="${esc(s.n)}" data-t="${esc(t.n)}">${ic('star',13)} Ajouter à la wishlist</button>`}</p>`}</div></div>`).join('')}</div>`;
}
function hsTresors(L){
 const mine=h=>L.filter(i=>hoardOf(i)===h),near=h=>L.filter(i=>{if(!hasYear(i)||i.type==='note')return false;const[a,b]=spanY(i);return a<=h.b&&b>=h.a});
 const own=new Map();L.forEach(i=>{const n=(i.hoard||'').trim();if(n&&!hoardOf(i)&&!(vit()&&privateKeys().has('hoard'))){const k=norm(n);(own.get(k)||own.set(k,{n,its:[]}).get(k)).its.push(i)}});
 const s=H_HOARDS.find(h=>h.k===HS.hoard);
 return `<p class="muted">De grands trésors et épaves, pour situer les types que vous possédez. « Même époque » compare seulement les dates : cela ne veut pas dire que votre pièce en provient.</p><div class="agrid" style="margin-top:12px"><div class="map glass" id="hdmap"></div><aside class="panel glass">${s?`<div class="mhead"><h2>${esc(s.n)}</h2><button class="x" data-act="hsHoard" data-v="" aria-label="Retour">${ic('x',20)}</button></div><p>${esc(s.t)}.</p><p class="muted small">Découvert en ${s.f}. Monnaies ou objets de ${esc(fmtYear(s.a))} à ${esc(fmtYear(s.b))} environ. ${wikiA(s.w)}</p>${mine(s).length?`<h3 style="margin-top:12px">Rattachées à ce trésor dans vos fiches</h3>${minis(mine(s))}`:''}${near(s).length?`<h3 style="margin-top:12px">Vos pièces de la même époque</h3>${minis(near(s))}`:''}`
 :`<h2>Trésors</h2><div class="plist">${H_HOARDS.map(h=>`<div class="row" data-act="hsHoard" data-v="${h.k}" tabindex="0" style="grid-template-columns:1fr auto"><span><b>${esc(h.n)}</b><br><small class="muted">découvert en ${h.f}</small></span><span class="muted">${near(h).length||''}</span></div>`).join('')}</div>`}</aside></div>
 ${own.size?`<h2 style="margin:24px 0 10px">Vos lots et trouvailles</h2><div class="nbwho">${[...own.values()].map(o=>`<article class="panel glass"><h3>${esc(o.n)}</h3>${minis(o.its)}</article>`).join('')}</div>`:''}`;
}
function decResults(){const c=cashRead(HS.dec),l=HS.dec.trim()?decodeLegend(HS.dec.replace(/[\u3400-\u9FFF]/g,' '),HS.decEra):[];if(c)return cashHTML({...c.e,r:c})+(l.length?decodeHTML(l):'');return l.length?decodeHTML(l):'<p class="muted">Le résultat apparaît ici. Exemples : <code>IMP CAES NERVA TRAIAN AVG GERM P M</code>, <code>LVD XIIII D G FR ET NAV REX</code>, <code>E PLURIBUS UNUM</code>, <code>乾隆通寶</code>, <code>ضرب في قسطنطينيه</code>.</p>'}
const hsDecodeur=()=>`<div class="cols"><section class="panel glass"><h2>Légende</h2><p class="muted small">Recopiez le texte gravé ; points et séparateurs sont ignorés, U et V se valent.</p><textarea data-in="hsdec" rows="3" aria-label="Légende à décoder">${esc(HS.dec)}</textarea><div class="seg" style="margin:10px 0">${[['','Toutes'],['R','Romaine'],['F','Royale, moderne et islamique']].map(([k,n])=>`<button class="${HS.decEra===k?'on':''}" data-act="hsDecEra" data-v="${k}">${n}</button>`).join('')}</div><div id="decout">${decResults()}</div><details style="margin-top:14px"><summary>Les figures des revers romains</summary>${iconoHTML(H_ICONO)}</details></section>
 <section class="panel glass"><h2>Date</h2><p class="muted small">« An 12 », « MDCCLXXXIX », 1335 (Hégire), « 1223/25 » (sultan ottoman), « Meiji 10 », « 昭和五十年 », « L IΓ » (Alexandrie)…</p><input data-in="hsdate" aria-label="Date à convertir" placeholder="An 12"><div id="dateout" style="margin-top:10px"></div>
 <h2 style="margin-top:22px">Exergue romain</h2><p class="muted small">Marque d’atelier des monnaies du Bas-Empire, sous le revers : préfixe, atelier, officine.</p><input data-in="hsmint" aria-label="Marque d’exergue" placeholder="PLG, TRP, SMANTB, CONOB…"><div id="mintout" style="margin-top:10px"></div><h2 style="margin-top:22px">Lettres d’atelier</h2>${H_MINTMARKS.filter(m=>Object.keys(m.l).length>1).map(m=>`<details><summary>${esc(cname(m.z))}, ${m.a}${m.b===9999?' à nos jours':' à '+m.b}</summary><div class="chips">${Object.entries(m.l).map(([k,n])=>`<span class="chip"><b>${esc(k)}</b> ${esc(n)}</span>`).join('')}</div></details>`).join('')}<details><summary>Ateliers du Bas-Empire (exergue)</summary><div class="chips">${H_RMINT.map(([c,n,l])=>`<span class="chip"><b>${esc(c.split('|')[0])}</b> ${esc(n)} <span class="muted">(${esc(l)})</span></span>`).join('')}</div></details><p class="muted small">Attributions courantes : certaines lettres ont changé de ville au cours du temps. À confirmer dans un catalogue (RIC pour l’Empire romain).</p></section></div>`;
function viewHistoire(){
 const L=hsOwned();
 return `<header class="head"><div><h1>Histoire</h1><p class="sub">D’où viennent vos pièces et billets, qui les a émis, ce qui se passait alors.</p></div></header><div class="toolbar"><div class="seg hstabs">${HS_TABS.map(([k,n])=>`<button class="${HS.tab===k?'on':''}" data-act="hsTab" data-v="${k}">${n}</button>`).join('')}</div></div>
 ${L.length||HS.tab==='decodeur'?({recits:hsRecits,frise:hsFrise,gens:hsGens,familles:hsFam,parcours:hsTours,tresors:hsTresors,decodeur:hsDecodeur})[HS.tab](L):'<div class="empty glass"><b>Rien à raconter pour l’instant</b><p>Ajoutez une pièce ou un billet avec son année et son pays : son contexte apparaîtra ici.</p></div>'}`;
}
function afterHistoire(){
 if(HS.tab==='tresors'&&$('#hdmap'))mountMap($('#hdmap'),{geo:H_HOARDS.map(h=>({key:h.k,lat:h.lat,lon:h.lon,count:1,h})),geoTip:d=>`<b>${esc(d.h.n)}</b><br>${esc(d.h.t)}`,geoSel:()=>HS.hoard,geoClick:k=>{HS.hoard=k;render()}});
}
const saveOn=async(id,ch)=>{const it=state.items.find(i=>i.id===id);return !!it&&await putItems([{...it,...ch(it),updated:Date.now()}])};
Object.assign(ACT,{
 hsTab:t=>{HS.tab=t.dataset.v;HS.tour=HS.hoard=null;render()},hsKind:t=>{HS.kind=t.dataset.v;render()},hsTour:t=>{HS.tour=t.dataset.v||null;render();scrollTo(0,0)},hsHoard:t=>{HS.hoard=t.dataset.v||null;render()},hsDecEra:t=>{HS.decEra=t.dataset.v;render()},
 hsWish:t=>openForm(null,{status:'wish',denomination:t.dataset.n,notes:`Parcours « ${t.dataset.t} »`}),
 rcGo:t=>{const id=t.dataset.id;if(!$('#modal').hidden)closeModal();setTimeout(()=>go('recit:'+id),30)},rcBack:()=>go('histoire'),
 empFrom:t=>{EMP.y=+t.dataset.y;EMP.sel=+t.dataset.i;go('empires')},
 storyEdit:t=>{const i=state.items.find(x=>x.id===t.dataset.id);if(i)promptModal('Le récit de cette pièce',`<p class="muted small" style="margin-bottom:8px">Markdown accepté. Quelques pistes : qui l’a émise et pourquoi, ce qu’elle représente, où elle a circulé, comment elle est arrivée chez vous.</p><textarea id="st_t" rows="12" style="width:100%" aria-label="Récit">${esc(i.story||'')}</textarea>`,'storyOk','Enregistrer',`data-id="${esc(i.id)}"`)},
 wikiOpen:t=>{const i=state.items.find(x=>x.id===t.dataset.id);if(!i)return;WK.id=i.id;WK.res=[];WK.q=wikiIdeas(i)[0]||'';wikiModal(i)},
 wikiIdea:t=>{WK.q=t.dataset.v;wikiSearch()},
 wikiAdd:async t=>{const p=WK.res[+t.dataset.i];if(p&&await saveOn(WK.id,i=>({sources:[...srcList(i).filter(s=>s.title!==p.title),{id:uid(),title:p.title,text:cutTxt(p.extract,900),d:Date.now()}]}))){closeModal2();render();toast('Extrait joint, avec son lien et sa licence')}},
 srcDel:async t=>{if(await saveOn(t.dataset.id,i=>({sources:srcList(i).filter(s=>s.id!==t.dataset.k)})))render()},
 ppl:async t=>{
  const n=t.dataset.n,w=t.dataset.w;t.disabled=true;t.textContent='Chargement…';
  try{const q=await wikiApi(w?{titles:w,redirects:1,...WK_PROPS}:{generator:'search',gsrsearch:n,gsrlimit:3,exlimit:3,...WK_PROPS}),p=wikiPages(q)[0];
   if(!p)toast(`Aucun article trouvé pour « ${n} »`);else{state.people=[...state.people.filter(x=>x.id!==norm(n)),{id:norm(n),title:p.title,text:cutTxt(p.extract,420)}];savePrefs()}}
  catch(e){toast('Wikipédia est injoignable pour le moment')}
  if(view==='histoire')render();
 },
});
Object.assign(SUBMIT,{
 storyOk:async f=>{const s=$('#st_t').value.trim(),id=f.dataset.id;if(await saveOn(id,()=>({story:s}))){closeModal();render()}},
 wikiGo:()=>{WK.q=$('#wk_q').value.trim();if(WK.q)wikiSearch()},
});
Object.assign(CH,{hsEra:t=>{HS.era=t.value;render()},hsAll:t=>{HS.all=t.checked;render()}});
const hsFilter=debounce(()=>{if(view!=='histoire'||HS.tab!=='recits')return;render();const e=$('.hsq');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}},250);
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.in;
 if(k==='hsdec'){HS.dec=e.target.value;$('#decout').innerHTML=decResults()}else if(k==='hsdate')$('#dateout').innerHTML=datesHTML(e.target.value);else if(k==='hsmint'){const r=romanMint(e.target.value);$('#mintout').innerHTML=e.target.value.trim()?r?`<p><b>${esc(r.city)}</b> (${esc(r.lat)})${r.off?`, ${esc(offTxt(r.off))}`:''}</p>`:'<p class="muted small">Marque non reconnue.</p>':''}else if(k==='hsq'){HS.q=e.target.value;hsFilter()}});
homeWidget({id:'onthisera',title:'Une pièce, une époque',icon:'book',link:()=>`<button class="btn sm" data-act="nav" data-v="histoire">Histoire</button>`,when:()=>isOn('histoire')&&hsOwned().some(i=>eventsFor(i,1).length),body:()=>{
 const l=hsOwned().filter(i=>eventsFor(i,1).length),i=l[Math.floor(Date.now()/864e5)%l.length];return `<p class="lede" style="font-size:15px">${esc(ledeOf(i))}</p>${eventsHTML(i)}${minis([i])}`}});
