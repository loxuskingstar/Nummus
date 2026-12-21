'use strict';
/* ---------- intégrations externes ---------- */
const Integrations={
 numista:{
  _cats:null,
  ready:()=>CONFIG.storage==='rest'||!!state.settings.numista.key,
  async req(path){
   const r=CONFIG.storage==='rest'?await fetch(CONFIG.api.baseUrl+'/numista'+path):await fetch((state.settings.numista.baseUrl||CONFIG.numista.baseUrl)+path,{headers:{'Numista-API-Key':state.settings.numista.key}});
   if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json();
  },
  getType(id){return this.req(`/types/${encodeURIComponent(id)}?lang=fr`)},
  /* photo du catalogue : par le serveur (CORS), sinon directement si Numista l'autorise */
  async picture(url){
   if(!/^https:\/\/([a-z0-9-]+\.)*numista\.com\//i.test(url||''))throw new Error('adresse refusée');
   const r=CONFIG.storage==='rest'?await fetch(CONFIG.api.baseUrl+'/numista-image?u='+encodeURIComponent(url)):await fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});
   if(!r.ok){let d='';try{d=(await r.json()).detail||''}catch(e){}throw new Error(d||`HTTP ${r.status}`)}const b=await r.blob();if(!/^image\//.test(b.type))throw new Error('pas une image');return b;
  },
  /* crédit d'une face : « © auteur · licence » */
  credit(s){if(!s)return'';return[s.picture_copyright?'© '+s.picture_copyright:'',s.picture_license_name].filter(Boolean).join(' · ').slice(0,200)||'Numista'},
  async catalogues(){if(!this._cats){const r=await this.req('/catalogues');this._cats=r.catalogues||[]}return this._cats},
  async lookup(it){
   const m=String(it.catalog||'').match(/\b([A-Za-z]{1,8})\s*#?\s*([\w.\-/]+)/);
   if(m){try{const c=(await this.catalogues()).find(c=>norm(c.code)===norm(m[1]));if(c){const r=await this.req(`/types?catalogue=${c.id}&number=${encodeURIComponent(m[2])}&lang=fr`);if(r.types&&r.types.length)return r.types}}catch(e){}}
   const q=[it.denomination,it.issuer||cname(it.country),it.year].filter(x=>!isEmpty(x)).join(' ');
   if(!q.trim())return[];
   const r=await this.req(`/types?q=${encodeURIComponent(q)}&count=10&lang=fr`);return r.types||[];
  },
  /* millésimes d'un type : année, lettre d'atelier, tirage, signatures */
  async issues(id){const r=await this.req(`/types/${encodeURIComponent(id)}/issues?lang=fr`);return Array.isArray(r)?r:r.issues||[]},
  isNote:t=>t.category==='banknote'||/billet|banknote|paper/i.test((t.object_type&&t.object_type.name)||''),
  /* pays actuel déduit du nom de l'émetteur : « France », « Allemagne (RFA) » ; rien si le nom ne désigne pas un pays d'aujourd'hui */
  country(t){const n=norm((t.issuer&&t.issuer.name)||'').replace(/[’]/g,"'"),c=n&&(COUNTRIES.find(c=>norm(c.name)===n)||COUNTRIES.find(c=>norm(c.name)===n.replace(/\s*[(,].*$/,'')));return c?c.id:undefined},
  side(s){if(!s)return undefined;const q=x=>String(x).replace(/\s*[\r\n]+\s*/g,' / ').trim();return[s.description,s.lettering?`Légende : « ${q(s.lettering)} »`:'',s.lettering_translation?`Traduction : ${q(s.lettering_translation)}`:''].filter(Boolean).join('\n')||undefined},
  text(h){const d=new DOMParser().parseFromString(String(h||'').replace(/<br\s*\/?>/gi,'\n'),'text/html');return d.body.textContent.replace(/\n{3,}/g,'\n\n').trim()},
  map(t){const note=this.isNote(t),names=l=>(l||[]).map(x=>x.name).filter(Boolean),R=t.ruler||[],dem=t.demonetization,sides=[t.obverse,t.reverse],about=[t.commemorated_topic,this.text(t.comments)].filter(Boolean).join('\n\n');
  const wd=Object.fromEntries([['ruler',R.length===1&&R[0].wikidata_id],['issuer',t.issuing_entity&&t.issuing_entity.wikidata_id]].filter(x=>x[1]));
  return{
   denomination:t.title,numista:String(t.id),issuer:(note&&t.issuing_entity&&t.issuing_entity.name)||(t.issuer&&t.issuer.name),currency:t.value&&t.value.currency&&t.value.currency.name,
   country:this.country(t),ruler:R.length&&R.length<4?names(R).join(', '):undefined,dynasty:uniq(R.map(r=>r.group&&r.group.name)).length===1?R[0].group&&R[0].group.name:undefined,
   /* un type frappé plusieurs années ne dit pas laquelle est la vôtre : elle se choisit parmi les millésimes */
   year:t.min_year===t.max_year||isEmpty(t.max_year)?t.min_year:undefined,
   metal:note?undefined:t.composition&&t.composition.text,material:note?t.composition&&t.composition.text:undefined,weight:note?undefined:t.weight,diameter:note?undefined:t.size,
   size:note&&t.size?String(t.size)+(t.size2?' × '+t.size2:''):undefined,edge:(this.side(t.edge)||'').replace(/\s*\n\s*/g,' · ')||undefined,axis:note?undefined:{medal:'12',coin:'6',three:'3',nine:'9',variable:'other'}[t.orientation],
   mint:(t.mints||[]).length===1?t.mints[0].name:undefined,printer:names(t.printers).join(', ')||undefined,series:t.series,
   engraver:uniq(sides.flatMap(s=>s?[...(s.engravers||[]),...(s.designers||[])]:[])).join(', ')||undefined,watermark:t.watermark&&t.watermark.description,
   withdrawn:note&&dem&&dem.demonetization_date?dateFR(dem.demonetization_date):undefined,
   legend:sides.map(s=>s&&s.lettering&&String(s.lettering).replace(/\s*[\r\n]+\s*/g,' ')).filter(Boolean).join('\n')||undefined,
   obverse:this.side(t.obverse),reverse:this.side(t.reverse),
   anecdote:about||undefined,anecdoteSrc:about?`Numista, N# ${t.id}${t.url?' — '+t.url:''}`:undefined,wikidata:Object.keys(wd).length?wd:undefined,
   catalog:(t.references||[]).map(r=>[r.catalogue&&r.catalogue.code,r.number].filter(Boolean).join(' ')).join(', ')||undefined,link:t.url}},
  issueYear:i=>i.gregorian_year??i.year??(i.min_year===i.max_year?i.min_year:undefined),
  mapIssue(i){return{year:this.issueYear(i),mintage:i.mintage,mint:i.mint_letter,signatures:(i.signatures||[]).map(s=>s.signer_name+(s.signer_title?` (${s.signer_title})`:'')).join(', ')||undefined,
   symbols:(i.marks||[]).map(m=>m.title||m.letters).filter(Boolean).join(', ')||undefined,variety:i.comment}}
 },
 prices:{
  available:()=>CONFIG.storage==='rest',
  async fetch(){const r=await fetch(CONFIG.api.baseUrl+'/prices?cur='+encodeURIComponent(state.settings.currencyCode||'EUR'));if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json()}
 }
};
const CERT={PCGS:n=>`https://www.pcgs.com/cert/${n}`,NGC:n=>`https://www.ngccoin.com/certlookup/${n}/`,PMG:n=>`https://www.pmgnotes.com/certlookup/${n}/`};
function certInfo(s){s=String(s||'');const m=s.match(/\b(PCGS|NGC|PMG)\b/i);if(!m)return null;const svc=m[1].toUpperCase();const n=(s.replace(m[0],' ').match(/\b(\d{6,10}(?:-\d{3})?)\b/)||[])[1];return{svc,n:n||null,url:n?CERT[svc](n):null}}
const certHint=v=>{const c=certInfo(v);if(!c)return'';return c.url?`${ic('shield',13)} ${c.svc} n° ${esc(c.n)} détecté — <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">vérifier sur le site officiel</a>`:`${c.svc} détecté : ajoutez le numéro de certificat (6 à 10 chiffres) pour générer le lien.`};
