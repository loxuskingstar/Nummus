'use strict';
/* ---------- navigation / état d'interface ---------- */
const NAV=[['home','Accueil','home',null,1],['collection','Collection','grid',null,1],['wishlist','Wishlist','star','wishlist',0],['catalogs','Catalogues','book','catalogs',1],['atlas','Atlas','globe','atlas',1],['timeline','Chronologie','clock','timeline',1],['stats','Statistiques','chart','stats',1],['doubles','Doublons et échanges','repeat','doubles',0],['storage','Rangement','layers','storage',0],['tools','Outils et glossaire','calc','tools',1],['settings','Réglages','sliders',null,0]];
const MODULE_INFO={catalogs:['Catalogues','Collections numériques libres, coffrets et séries complètes.'],wishlist:['Wishlist','Pièces et billets à acquérir, avec priorité et prix cible.'],atlas:['Atlas','Carte du monde : les pays de votre collection s’illuminent.'],timeline:['Chronologie','Frise par époque, avec carte des origines.'],stats:['Statistiques','Répartitions, investissement, valeur et portefeuille métaux.'],doubles:['Doublons et échanges','Exemplaires multiples, objets à échanger, doublons probables.'],storage:['Rangement','Arborescence hiérarchique des emplacements.'],tools:['Outils et glossaire','Calendriers, métaux, chiffres romains, grades, lexique.']};
/* registre d'extension : les modules (js/feat-*.js) y déclarent vues, rendus différés, widgets et sections de fiche */
const EXT={views:{},after:{},detail:[],home:[],settings:[],beforeSave:[],lightbox:[],tools:[]};
function addModule(key,label,icon,desc,opts={}){
 const at=opts.after?NAV.findIndex(n=>n[0]===opts.after)+1:NAV.length-1;
 NAV.splice(at>0?at:NAV.length-1,0,[key,label,icon,opts.module===undefined?key:opts.module,opts.vit?1:0]);
 if(opts.module!==null&&desc)MODULE_INFO[opts.module||key]=[label,desc];
 if(opts.view)EXT.views[key]=opts.view;if(opts.after_)EXT.after[key]=opts.after_;
}
const ACT_FORM={};   // actions déclarées par view-list.js et forms.js, chargés avant ACT (actions.js les reprend)
let view='home';
const emptyFilters=()=>({q:'',cat:'',type:'',country:'',metal:'',grade:'',yearMin:'',yearMax:'',valueMin:'',valueMax:'',tag:'',mark:'',photo:'',trade:false,dups:false,storage:'',nostorage:false});
const ui={menu:false,filters:emptyFilters(),sort:'recent',showFilters:false,selecting:false,picked:new Set(),lastResults:[],atlas:{type:'',wish:false,sel:null},tl:{from:null,to:null,type:'',wish:false,country:null},gloss:{q:'',letter:''}};
/* mode simple : masque les modules avancés (les données et leurs réglages individuels sont conservés) */
const SIMPLE_HIDE=['explore','insights','timemachine','mints','labels','expos','journal','audit','report','badges','series','quick','doubles'];
const isOn=k=>!k||(state.modules[k]!==false&&!(state.settings&&state.settings.simple&&SIMPLE_HIDE.includes(k)));
const navAllowed=n=>isOn(n[3])&&(!vit()||n[4]);
const isListView=()=>view==='collection'||view==='wishlist'||view==='favorites'||view.startsWith('folder:')||view.startsWith('cat:');
const catOf=v=>state.catalogs.find(c=>'cat:'+c.id===v);
const curCat=()=>view.startsWith('cat:')?view.slice(4):'';
const folderOf=v=>state.folders.find(f=>'folder:'+f.id===v);
const listStatus=()=>view==='wishlist'?'wish':view==='collection'?'owned':view==='favorites'?'all':view.startsWith('cat:')?'all':((folderOf(view)||{}).status||'owned');
const viewBase=()=>pool().filter(i=>matchItem(i,{status:listStatus(),cat:curCat()})&&(view!=='favorites'||i.fav));
const activeFilterCount=()=>['metal','grade','yearMin','yearMax','valueMin','valueMax','tag','mark','photo','trade','dups','storage','nostorage'].filter(k=>!!ui.filters[k]).length;
/* ---------- historique du navigateur : « Retour » revient à la vue précédente (filtres, tri, défilement) ou ferme la fenêtre ouverte ---------- */
let NAV_SKIP=false;
const viewURL=v=>'#/'+v;
const spot=()=>({v:view,f:{...ui.filters},s:ui.sort,p:ui.showFilters,y:Math.round(scrollY),n:ui.shown||0});
const hist=(push,st)=>{try{history[push?'pushState':'replaceState'](st,'',viewURL(view))}catch(e){}};
const onOverlay=()=>!!(history.state&&history.state.ov);
const navSave=()=>hist(false,onOverlay()?{...spot(),ov:1}:spot());
/* une seule entrée d'historique pour toutes les fenêtres superposées ; retirée (au tour suivant) quand la dernière se ferme */
function navOverlay(open){
 if(open){if(!onOverlay()){navSave();hist(true,{...spot(),ov:1})}return}
 setTimeout(()=>{if(!ovTop()&&onOverlay()){NAV_SKIP=true;history.back()}},0);
}
function restoreView(s){
 view=s.v;ui.filters=Object.assign(emptyFilters(),s.f);ui.sort=s.s||'recent';ui.showFilters=!!s.p;ui.selecting=false;ui.picked.clear();ui.menu=false;ui.wantShown=s.n||0;
 render();const y=s.y||0;scrollTo(0,y);requestAnimationFrame(()=>scrollTo(0,y));
}
const knownView=v=>NAV.some(n=>n[0]===v)||/^(folder|cat):/.test(v)||!!EXT.views[v.split(':')[0]];
/* ouverture ou rechargement de la page */
function navBoot(){
 try{history.scrollRestoration='manual'}catch(e){}
 const m=location.hash.match(/^#\/(.+)$/),v=m&&decodeURIComponent(m[1]),s=history.state;
 if(v&&knownView(v)){if(s&&s.v===v)restoreView(s);else{view=v;render()}}else render();
 if(!location.hash.startsWith('#item='))hist(false,spot());
}
addEventListener('popstate',e=>{
 if(NAV_SKIP){NAV_SKIP=false;return}
 if(!state||location.hash.startsWith('#item='))return;
 if(ovTop()){ovClose();if(ovTop())navOverlay(true);return}
 const s=e.state;
 if(s&&s.ov){NAV_SKIP=true;history.back();return}
 if(s&&s.v){restoreView(s);return}
 const m=location.hash.match(/^#\/(.+)$/);if(m&&knownView(decodeURIComponent(m[1])))restoreView({v:decodeURIComponent(m[1])});
});
addEventListener('pagehide',()=>{if(state)navSave()});

function go(v,opts={}){
 const moved=v!==view||!!opts.filters;if(moved&&!onOverlay())navSave();
 ui.wantShown=0;
 view=v;ui.filters=emptyFilters();ui.sort=v==='wishlist'?'prio':'recent';ui.selecting=false;ui.picked.clear();ui.atlas.sel=null;ui.tl.country=null;ui.showFilters=false;
 ui.menu=false;const f=folderOf(v);if(f){Object.assign(ui.filters,clone(f.filters||{}));ui.sort=f.sort||'recent'}
 const cc=catOf(v);if(cc)ui.filters.cat=cc.id;
 if(opts.filters){Object.assign(ui.filters,opts.filters);ui.showFilters=true}
 render();scrollTo(0,0);hist(moved&&!onOverlay(),spot());
}

function applyTheme(){
 const s=state.settings,t=s.theme,dark=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
 const r=document.documentElement;r.dataset.theme=dark?'dark':'light';r.style.setProperty('--accent',s.accent);
 r.classList.toggle('noglass',s.glass===false);r.style.setProperty('--blur',(s.blur??14)+'px');r.classList.toggle('hc',!!s.contrast);r.classList.toggle('noambient',s.ambient===false);
 const c=s.accent.replace('#','');const n=parseInt(c.length===3?c.replace(/./g,'$&$&'):c,16);
 const lum=(0.299*(n>>16)+0.587*((n>>8)&255)+0.114*(n&255))/255;r.style.setProperty('--on-accent',lum>0.62?'#111':'#fff');
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>state&&applyTheme());

/* ---------- gabarit : barre haute, widgets latéraux, hero, catalogues ---------- */
const PRIMARY=['home','collection'];
/* groupes du menu haut : un module inconnu (ajouté plus tard) tombe dans le dernier groupe */
const NAV_GROUPS=[
 ['build','Constituer','layers',['entry','quick','wishlist','favorites','catalogs','series','notes','doubles']],
 ['explore','Explorer','globe',['atlas','histoire','learn']],
 ['analyse','Analyser','chart',['stats','report','timemachine','explore','insights','badges','tools']],
 ['manage','Gérer','slots',['storage','labels','expos','journal','audit','trash']]];
/* pages fondues dans d’autres (Chronologie et Atlas historique dans Atlas et Histoire, ateliers dans Atlas) : accessibles par lien, plus dans le menu */
const NAV_HIDE=['timeline','empires','mints'];
const navGroupOf=k=>(NAV_GROUPS.find(g=>g[3].includes(k))||NAV_GROUPS[NAV_GROUPS.length-1])[0];
/* pages sœurs réunies sous une seule entrée de menu, avec des onglets en haut de page : [libellé, icône, description, pages] */
const HUBS=[
 ['Saisie et import','plus','Saisie en lot, import CSV ou Excel, photos, et recherche éclair en bourse.',['entry','quick']],
 ['Wishlist et favoris','star','Pièces à acquérir, avec priorité et prix cible, et vos pièces préférées.',['wishlist','favorites']],
 ['Catalogues et séries','book','Collections numériques, coffrets, séries à cases ou ouvertes et leur progression.',['catalogs','series']],
 ['Statistiques','chart','Carte, époques, dynasties, valeur et métaux ; rapport mensuel et retour dans le temps.',['stats','report','timemachine']],
 ['Visualisations','graph','Réseau de relations, sunburst, treemap, table de travail, comparaison d’exemplaires.',['explore','insights']],
 ['Rangement et étiquettes','layers','Emplacements, contenants, étiquettes d’alvéole et QR codes.',['storage','labels']],
 ['Contrôle et corbeille','shield','Audit des fiches, intégrité de la base et fiches supprimées.',['audit','trash']]];
const hubOf=k=>HUBS.find(h=>h[3].includes(k));
const hubPages=h=>h[3].map(k=>NAV.find(n=>n[0]===k)).filter(n=>n&&navAllowed(n));
function groupedNav(){
 const al=NAV.filter(navAllowed).filter(n=>!PRIMARY.includes(n[0])&&n[0]!=='settings'&&!NAV_HIDE.includes(n[0]));
 const col=al.flatMap(n=>{const h=hubOf(n[0]);if(!h)return[n];const ps=hubPages(h);if(ps[0]!==n)return[];return ps.length>1?[[n[0],h[0],h[1],n[3],n[4],ps.map(x=>x[0]),h[2]]]:[n]});
 return NAV_GROUPS.map(g=>[g,col.filter(n=>navGroupOf(n[0])===g[0]).sort((x,y)=>{const i=g[3].indexOf(x[0]),j=g[3].indexOf(y[0]);return (i<0?99:i)-(j<0?99:j)})]).filter(([,l])=>l.length);
}
const navIs=(n,cur)=>n[0]===cur||!!(n[5]&&n[5].includes(cur));
/* onglets d'une page réunie, affichés au-dessus de son contenu */
function hubBar(){
 const cur=view.split(':')[0],h=hubOf(cur);if(!h)return'';const ps=hubPages(h);if(ps.length<2)return'';
 return `<nav class="hubbar" aria-label="${esc(h[0])}"><span class="hubt">${ic(h[1],15)}${esc(h[0])}</span>${ps.map(n=>`<button class="${n[0]===cur?'on':''}" data-act="nav" data-v="${n[0]}">${ic(n[2],14)}<span>${esc(n[1])}</span></button>`).join('')}</nav>`;
}
const navBtn=n=>`<button class="${view===n[0]?'on':''}" data-act="nav" data-v="${n[0]}" title="${n[1]}">${ic(n[2],17)}<span>${n[1]}</span></button>`;
function moreWrap(){
 const cur=view.split(':')[0];
 return groupedNav().map(([g,l])=>{
  const on=l.some(n=>navIs(n,cur))||(g[0]==='build'&&(view.startsWith('folder:')||view.startsWith('cat:'))),open=ui.menu===g[0];
  const folders=(g[0]==='build'&&!vit()&&state.folders.length)?`<div class="menuh">Dossiers intelligents</div>${state.folders.map(f=>`<button class="mi ${view==='folder:'+f.id?'on':''}" data-act="nav" data-v="folder:${f.id}">${ic('folder',16)}<span><b>${esc(f.name)}</b></span></button>`).join('')}`:'';
  return `<div class="menuwrap"><button class="${on?'on':''}" data-act="menu" data-g="${g[0]}" aria-haspopup="true" aria-expanded="${open}">${ic(g[2],17)}<span>${g[1]}</span>${ic('chev',11)}</button>${open?`<div class="menu glass">${l.map(n=>{const d=n[6]||(MODULE_INFO[n[3]||n[0]]||[])[1]||'';return `<button class="mi ${navIs(n,cur)?'on':''}" data-act="nav" data-v="${n[0]}">${ic(n[2],18)}<span><b>${n[1]}</b>${d?`<small>${esc(d)}</small>`:''}</span></button>`}).join('')}${folders}</div>`:''}</div>`;
 }).join('');
}
const CAT_COLORS=['#2f8a78','#3b6fd4','#8a4fbf','#c0453a','#b7791f','#d4568f','#5b6670','#2a9bb5'];
const catItems=id=>pool().filter(i=>(i.cats||[]).includes(id));
const visCats=()=>state.catalogs.filter(c=>!vit()||catItems(c.id).length);
function catTile(c,big){
 const its=catItems(c.id),cov=(its.find(i=>i.cover)||{}).cover;
 return `<button class="cat-tile ${big?'big':''}" data-act="nav" data-v="cat:${c.id}" style="--cc:${esc(c.color||CAT_COLORS[0])}${cov?`;--cimg:url(${cov})`:''}"><span class="ct-n">${esc(c.name)}</span><span style="display:flex;gap:6px;align-items:center">${c.kind==='coffret'?'<span class="ct-k">Coffret</span>':''}<span class="ct-c">${ic('coin',12)} ${its.length}</span></span></button>`;
}
function catInfo(c){
 const n=catItems(c.id).filter(i=>i.status!=='wish').reduce((s,i)=>s+qtyOf(i),0);
 return `${c.desc?`<p class="sub">${esc(c.desc)}</p>`:''}${c.target>0?`<div class="tile glass" style="margin-top:12px;max-width:360px"><span class="tl">Complétion</span><b>${n} <small>/ ${c.target}</small></b><div class="pbar"><i style="width:${Math.min(100,n/c.target*100)}%"></i></div></div>`:''}`;
}
const featured=()=>{const c=pool().filter(i=>i.status!=='wish'&&i.cover);return c.length?c[Math.floor(Date.now()/864e5)%c.length]:null};
const nf1=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(n);
const FX={amt:100,from:'USD',to:'EUR',rate:null,err:false,init:false};
