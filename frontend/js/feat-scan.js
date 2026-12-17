'use strict';
/* =====================================================================
   SCANNER D'ÉTIQUETTES : lit le QR d'une étiquette (module Étiquettes) avec l'appareil photo et ouvre la fiche.
   Lecteur de QR du navigateur (BarcodeDetector) ; là où il manque (Firefox, Safari, Chrome sous Windows), on renvoie vers l'appareil photo
   du téléphone : le QR contient l'adresse de la fiche, il s'ouvre donc aussi sans ce module.
   Aucune image n'est envoyée : tout se passe dans la page, y compris hors ligne.
   ===================================================================== */
const SCN={stream:null,det:null,busy:false};
/* identifiant de fiche contenu dans un QR : #item=<id> (application) ou <vitrine>#<id> */
function scanId(text){
 const m=String(text||'').match(/#(?:item=)?([^#\s]+)$/);if(!m)return null;
 try{return decodeURIComponent(m[1])}catch(e){return null}
}
async function scanReader(){
 if(SCN.det)return SCN.det;
 if(window.BarcodeDetector){try{if((await BarcodeDetector.getSupportedFormats()).includes('qr_code')){const d=new BarcodeDetector({formats:['qr_code']});return SCN.det=async c=>((await d.detect(c))[0]||{}).rawValue}}catch(e){}}
 return null;
}
function scanStop(){if(SCN.stream)SCN.stream.getTracks().forEach(t=>t.stop());SCN.stream=null}
function scanHit(text){
 const id=scanId(text),it=id&&state.items.find(i=>i.id===id);
 if(!it||(vit()&&!pool().includes(it))){const h=$('#scanh');if(h)h.textContent=id?'Cette étiquette ne correspond à aucune fiche de ce profil.':'Ce QR code n’est pas une étiquette Nummus.';return false}
 if(navigator.vibrate)navigator.vibrate(40);
 scanStop();closeModal2();openDetail(it.id);return true;
}
async function openScan(){
 const read=await scanReader();
 if(!read){openModal2(`<div class="mhead"><h2>Scanner une étiquette</h2><button class="x" data-act="close2" aria-label="Fermer">${ic('x',22)}</button></div><p style="margin:12px 0">Ce navigateur ne sait pas lire les QR codes. Ouvrez l’application appareil photo de votre téléphone et visez l’étiquette : la fiche s’ouvrira dans Nummus.</p><div class="actions end"><button class="btn" data-act="close2">Fermer</button></div>`);return}
 const cam=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
 openModal2(`<div class="mhead"><h2>Scanner une étiquette</h2><button class="x" data-act="close2" aria-label="Fermer">${ic('x',22)}</button></div>
 ${cam?'<div class="scanbox"><video id="scanv" playsinline muted></video></div>':''}
 <p class="muted" id="scanh" role="status" style="margin:12px 0">${cam?'Placez le QR code de l’étiquette devant l’appareil photo.':'L’appareil photo n’est accessible qu’en HTTPS ou sur localhost. Vous pouvez choisir une photo de l’étiquette.'}</p>
 <div class="actions end"><label class="btn">${ic('image',16)} Choisir une photo<input type="file" accept="image/*" hidden data-ch="scanFile"></label></div>`);
 if(!cam)return;
 try{
  SCN.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});
  const v=$('#scanv');if(!v){scanStop();return}
  v.srcObject=SCN.stream;await v.play();
 }catch(e){scanStop();const h=$('#scanh');if(h)h.textContent=e.name==='NotAllowedError'?'Accès à l’appareil photo refusé : autorisez-le dans le navigateur, ou choisissez une photo.':'Appareil photo indisponible : choisissez une photo de l’étiquette.';return}
 const c=document.createElement('canvas'),tick=async()=>{
  const v=$('#scanv');if(!v||!SCN.stream){scanStop();return}                    // fenêtre fermée : on libère l'appareil photo
  if(v.videoWidth){
   const k=Math.min(1,720/Math.max(v.videoWidth,v.videoHeight));c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);
   c.getContext('2d',{willReadFrequently:true}).drawImage(v,0,0,c.width,c.height);
   let t;try{t=await read(c)}catch(e){}
   if(t&&scanHit(t))return;
  }
  setTimeout(tick,160);
 };
 tick();
}
ACT.scanOpen=()=>openScan();
CH.scanFile=async t=>{
 const f=t.files[0];t.value='';if(!f)return;const h=$('#scanh');
 try{const c=scaled(await fileToCanvas(f),1400),r=await(await scanReader())(c);if(!r){if(h)h.textContent='Aucun QR code trouvé sur cette photo.'}else scanHit(r)}
 catch(e){if(h)h.textContent='Photo illisible.'}
};
