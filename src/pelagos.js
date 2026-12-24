/* PELAGOS: questionari e firma di presenza sullo schermo.
   Chiuso per impostazione predefinita: senza PELAGOS_ENABLED="true" e PELAGOS_DB non accetta nulla.
   Repository pubblico: qui non vanno mai nomi, firme, risposte, codici incontro o esportazioni. */
import {authorized} from './members-area.js';
import DATI from './pelagos-questionari.js';
/* Finché la versione comincia con "bozza", in produzione non si raccoglie nulla.
   Dopo l'approvazione del titolare: scrivere qui la data, per esempio '2027-01-12'. */
export const NOTICE_VERSION='bozza-2';
const BOZZA=NOTICE_VERSION.startsWith('bozza');
let prova=false; // ambiente di prova: PELAGOS_PROVA="true", mai in produzione
const BASE='/pelagos/',ADMIN='/segreteria/pelagos/',ALF='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const FORMS=new Map(DATI.questionari.map(q=>[q.id.toLowerCase(),q]));
const STAFF='riservato a chi conduce';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const sha=async s=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const codice=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>ALF[b&31]).join('');
const oggi=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
const pulisci=(v,max)=>typeof v==='string'?v.normalize('NFC').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,'').trim().slice(0,max):'';
const base={'Cache-Control':'private, no-store, max-age=0','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
 // same-origin: con no-referrer il browser invia Origin "null" e i moduli legittimi verrebbero respinti
 'Referrer-Policy':'same-origin'};
const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{...base,'Content-Type':'application/json; charset=utf-8'}});
const pronto=env=>!!env.PELAGOS_DB&&env.PELAGOS_ENABLED==='true'&&(!BOZZA||env.PELAGOS_PROVA==='true');
const stessaOrigine=r=>r.headers.get('Origin')===new URL(r.url).origin;
const css=`@font-face{font-family:Newsreader;src:url(/assets/fonts/newsreader.woff2) format("woff2");font-display:swap}@font-face{font-family:"DM Sans";src:url(/assets/fonts/dm-sans.woff2) format("woff2");font-display:swap}
*{box-sizing:border-box}body{margin:0;background:#fffaf5;color:#332b24;font:17px/1.6 "DM Sans",system-ui,sans-serif}a{color:#913d1c}main{width:min(760px,calc(100% - 36px));margin:0 auto;padding:26px 0 56px}main.largo{width:min(1180px,calc(100% - 36px))}
.testa{display:flex;gap:14px;align-items:center;border-bottom:1px solid #d8d5c9;padding-bottom:18px}.testa img{width:52px;height:52px;object-fit:contain}.testa strong{display:block;letter-spacing:.06em}.testa small{color:#5d5248}
h1{font:500 clamp(2.2rem,7vw,3.6rem)/1.05 Newsreader,Georgia,serif;letter-spacing:-.02em;margin:34px 0 12px}h2{font:500 1.7rem/1.15 Newsreader,Georgia,serif;margin:0 0 6px}.intro{font-size:1.1rem;max-width:58ch}
section,.carta{background:#fff;border:1px solid #e3d8c8;border-radius:4px 28px 4px 4px;padding:26px;margin:22px 0}fieldset{border:0;padding:0;margin:26px 0 0;min-width:0}legend,.et{font-weight:700;padding:0;margin-bottom:10px;display:block}
.op{display:grid;gap:8px}.op.sc{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}.op label{display:flex;gap:10px;align-items:center;min-height:46px;padding:9px 13px;border:1px solid #b9ab97;border-radius:4px;background:#fffaf5;cursor:pointer}.op label:has(:checked){border-color:#913d1c;background:#f8e9dd;box-shadow:inset 0 0 0 1px #913d1c}
input[type=radio],input[type=checkbox]{width:20px;height:20px;accent-color:#b85628;flex:none;margin:0}input[type=text],input[type=number],input[type=date],textarea,select{width:100%;font:inherit;color:inherit;padding:12px;border:1px solid #8f8271;border-radius:4px;background:#fff}textarea{min-height:104px;resize:vertical}
button,.tasto{font:inherit;font-weight:700;min-height:48px;padding:11px 24px;border:1px solid #913d1c;border-radius:4px;background:#a84a20;color:#fff;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}button.sec{background:transparent;color:#913d1c}button:disabled{opacity:.55;cursor:default}
:focus-visible{outline:3px solid #b85628;outline-offset:3px}.nota{font-size:.88rem;color:#5d5248}.avviso{border-left:4px solid #b85628;padding:10px 0 10px 16px;margin:18px 0}.codice{font:700 1.5rem/1.2 ui-monospace,monospace;letter-spacing:.14em}
#foglio{position:relative;border:2px solid #8f8271;border-radius:4px;background:#fff;touch-action:none;margin:8px 0}#foglio canvas{display:block;width:100%;height:220px;touch-action:none}#foglio:after{content:"";position:absolute;left:7%;right:7%;bottom:48px;border-bottom:1px dashed #b9ab97;pointer-events:none}
.riga{display:flex;gap:12px;flex-wrap:wrap;align-items:center}.due{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}.scorri{overflow:auto}table{border-collapse:collapse;width:100%;min-width:780px;font-size:.92rem}td,th{text-align:left;vertical-align:top;padding:10px;border-bottom:1px solid #e3d8c8}td svg{width:150px;height:60px;background:#fff;border:1px solid #e3d8c8}td form{display:grid;gap:6px;margin:0 0 8px}td input{padding:7px!important}td button{min-height:40px;padding:6px 14px}
.trap{position:absolute;left:-9999px}footer{border-top:1px solid #d8d5c9;margin-top:36px;padding-top:18px;font-size:.88rem;color:#5d5248}.marchi{display:flex;flex-wrap:wrap;gap:14px 24px;align-items:center;background:#fff;padding:14px;border:1px solid #e3d8c8}.marchi img{height:44px;width:auto}#esito:empty{border:0;padding:0;margin:0}#esito p{margin:4px 0 14px}.marchi img[src*=giustizia]{border-radius:50%}@media(max-width:520px){.op.sc{grid-template-columns:1fr}}#qr{background:#fff;padding:14px;width:max-content;max-width:100%}@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;
const MARCHI=[['regione-siciliana.png','Regione Siciliana'],['dipartimento.png','Presidenza del Consiglio dei Ministri, Dipartimento per le Politiche Giovanili e il Servizio Civile Universale'],['cult-aps.png','CULT APS'],['agora-aps.png','Agorà APS'],['salmastra.png','Salmastra, Circolo ARCI'],['giustizia-climatica-ora.png','Giustizia Climatica Ora! Catania'],['greenstone-aps.png','Greenstone APS']];
function pagina(titolo,corpo,{status=200,script='',vendor=false,largo=false}={}){
 const nonce=hex(crypto.getRandomValues(new Uint8Array(16)));
 return new Response(`<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(titolo)} · PELAGOS · Agorà APS</title><link rel="icon" href="/assets/agora_icon.png"><style nonce="${nonce}">${css}</style></head><body><main${largo?' class="largo"':''}><header class="testa"><img src="/assets/agora_icon.png" alt=""><div><strong>PELAGOS</strong><small>Dialoghi tra giovani e sostenibilità · Agorà APS</small></div></header>${prova?'<p class="avviso" role="note"><strong>Ambiente di prova.</strong> Usa solo nomi e risposte inventati.</p>':''}${corpo}<footer><div class="marchi">${MARCHI.map(([f,a])=>`<img src="/assets/pelagos/${f}" alt="${a}">`).join('')}</div><p>Progetto PELAGOS. CUP G61C25000110003. Fondo Politiche Giovanili 2024, Avviso D.D.G. 613 del 12 marzo 2025 della Regione Siciliana.</p><p><a href="${BASE}informativa/">Dati di firme e questionari</a> · <a href="/privacy/">Privacy del sito</a> · <a href="/accessibilita/">Accessibilità</a> · <a href="/">Sito di Agorà</a></p></footer></main>${vendor?`<script src="/assets/vendor/agora-qrcode.min.js" nonce="${nonce}"></script>`:''}${script?`<script nonce="${nonce}">${script}</script>`:''}</body></html>`,
  {status,headers:{...base,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':`default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`}});
}
const messaggio=(t,m,status)=>pagina(t,`<h1>${esc(t)}</h1><section><p>${esc(m)}</p></section>`,{status});
const LEGGI_CODICE="addEventListener('hashchange',()=>location.reload());const k=location.hash.slice(1).toUpperCase(),i=document.querySelector('[name=codice]');if(i&&/^[2-9A-Z]{10}$/.test(k)){i.value=k;history.replaceState(null,'',location.pathname)}";
const campoCodice=`<label class="et" for="codice">Codice dell’incontro</label><input type="text" id="codice" name="codice" required maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="cod-nota"><p class="nota" id="cod-nota">Dieci lettere e numeri, mostrati in sala o nella chiamata. Con il QR si compila da solo.</p>`;

/* ---------- questionari ---------- */
function campo(v){
 const n=esc(v.id);
 if(v.opzioni&&v.opzioni.length>12)return `<fieldset><label class="et" for="${n}">${esc(v.testo)}</label><select id="${n}" name="${n}"><option value="">Scegli</option>${v.opzioni.map((o,i)=>`<option value="${i}">${esc(o)}</option>`).join('')}</select></fieldset>`;
 if(v.opzioni){const t=v.tipo==='multipla'?'checkbox':'radio';return `<fieldset><legend>${esc(v.testo)}</legend>${t==='checkbox'?'<p class="nota">Puoi scegliere più risposte.</p>':''}<div class="op${v.tipo==='scala'?' sc':''}">${v.opzioni.map((o,i)=>`<label><input type="${t}" name="${n}" value="${i}"><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`}
 const area=v.tipo==='aperta';
 return `<fieldset><label class="et" for="${n}">${esc(v.testo)}</label>${area?`<textarea id="${n}" name="${n}" maxlength="800"></textarea>`:`<input id="${n}" name="${n}" ${v.tipo==='numero'?'type="number" min="0" max="9999" step="1"':'type="text" maxlength="160"'} autocomplete="off">`}</fieldset>`;
}
function paginaForm(q){
 const staff=q.accesso===STAFF,id=q.accesso==='con ID partecipante';
 const privacy=staff?'Usa gli ID, mai i nomi. Niente dati di salute.':id?'Questa scheda è collegata al tuo ID partecipante e la legge la segreteria. Non scrivere dati di salute né informazioni su altre persone.':'Non chiediamo nome né contatti e non colleghiamo le risposte alla firma di presenza. Non scrivere nomi, contatti, dati di salute o dettagli che facciano riconoscere qualcuno.';
 const pc=q.id==="Q0"?codice(8):"",percorso=pc?`<section><h2>Il tuo codice di percorso</h2><p>Serve a confrontare le risposte di oggi con quelle finali, senza sapere chi sei. Fotografalo o copialo adesso.</p><p class="codice" id="percorso">${pc}</p><input type="hidden" name="PERC" value="${pc}"></section>`:'';
 return pagina(q.titolo,`<h1>${esc(q.titolo)}</h1><p class="intro">${esc(q.intro)}</p><div class="avviso"><p>Circa ${q.minuti} minuti. ${staff?'':'Facoltativo: puoi saltare le domande e non influisce sull’attestato. '}${privacy}</p></div><form method="post" action="${staff?ADMIN:BASE}questionari/${q.id.toLowerCase()}/"><section>${campoCodice}</section>${percorso}${q.sezioni.map(z=>`<section>${z.titolo?`<h2>${esc(z.titolo)}</h2>`:''}${z.voci.map(campo).join('')}</section>`).join('')}<div class="trap" aria-hidden="true"><label>Lascia vuoto<input name="sito" tabindex="-1" autocomplete="off"></label></div><button>Invia le risposte</button></form>`,{script:LEGGI_CODICE});
}
export function valida(q,p){
 const r={};
 for(const z of q.sezioni)for(const v of z.voci){
  const vv=p.getAll(v.id).filter(x=>x!=='');if(!vv.length)continue;
  if(v.opzioni){const k=[...new Set(vv)].map(Number);if(k.some(i=>!Number.isInteger(i)||i<0||i>=v.opzioni.length)||(v.tipo!=='multipla'&&k.length>1))return null;r[v.id]=v.tipo==='multipla'?k.map(i=>v.opzioni[i]):v.opzioni[k[0]]}
  else if(v.tipo==='numero'){const k=Number(vv[0]);if(!Number.isInteger(k)||k<0||k>9999)return null;r[v.id]=k}
  else if(v.id==='PERC'){const k=pulisci(vv[0],20).toUpperCase();if(/^[2-9A-Z]{8}$/.test(k))r.PERC=k}
  else{const t=pulisci(vv[0],v.tipo==='aperta'?800:160);if(t)r[v.id]=t}
 }
 if(q.id==='Q0'&&Object.keys(r).length){const k=p.get('PERC')||'';if(/^[2-9A-Z]{8}$/.test(k))r.PERC=k}
 return r;
}
async function corpoForm(req,max){
 if(!stessaOrigine(req)||!(req.headers.get('Content-Type')||'').startsWith('application/x-www-form-urlencoded'))return null;
 const t=await req.text();return t.length>max?null:new URLSearchParams(t);
}
const sessione=(db,k)=>db.prepare('SELECT * FROM pelagos_sessions WHERE code=?').bind(k).first();
async function salvaForm(req,env,q){
 const p=await corpoForm(req,40000);if(!p)return messaggio('Invio non accettato','Apri il questionario dal sito di Agorà e riprova.',403);
 if(p.get('sito'))return messaggio('Risposte ricevute','Grazie.',200);
 if(!pronto(env))return messaggio('Questionari non attivi','La raccolta non è ancora aperta.',503);
 const k=pulisci(p.get('codice'),10).toUpperCase(),se=/^[2-9A-Z]{10}$/.test(k)?await sessione(env.PELAGOS_DB,k):null;
 if(!se||!['aperta','questionari'].includes(se.status)||(q.accesso!==STAFF&&!se.forms.split(',').includes(q.id)))return messaggio('Codice non valido','Il codice non corrisponde a un incontro aperto per questo questionario. Torna indietro: le risposte sono ancora nella pagina.',422);
 const r=valida(q,p);if(!r)return messaggio('Risposte non leggibili','Ricarica la pagina e riprova.',422);
 if(!Object.keys(r).filter(x=>x!=='PERC').length)return messaggio('Nessuna risposta','Il questionario è vuoto. Torna indietro e rispondi almeno a una domanda.',422);
 await env.PELAGOS_DB.prepare('INSERT INTO pelagos_answers(id,form,form_version,activity_id,answers,day) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),q.id,DATI.versione,se.activity_id,JSON.stringify(r),oggi()).run();
 return pagina('Risposte ricevute',`<h1>Grazie.</h1><section><p>Le risposte sono state salvate${q.accesso==='anonimo'?' senza il tuo nome':''}.</p>${q.id==='Q0'&&r.PERC?`<p>Il tuo codice di percorso:</p><p class="codice">${esc(r.PERC)}</p><p>Conservalo: non possiamo recuperarlo.</p>`:''}</section>`,{status:201});
}
const indice=()=>pagina('Questionari',`<h1>Questionari e presenze</h1><p class="intro">Scegli quello indicato da chi conduce l’incontro.</p><section><h2>Presenza</h2><p><a class="tasto" href="${BASE}firma/">Firma la presenza</a></p></section><section><h2>Questionari</h2><ul>${[...FORMS.values()].filter(q=>q.accesso!==STAFF).map(q=>`<li><a href="${BASE}questionari/${q.id.toLowerCase()}/">${esc(q.titolo)}</a> <span class="nota">circa ${q.minuti} minuti</span></li>`).join('')}</ul></section>`);

/* ---------- firma sullo schermo ---------- */
const FIRMA_JS=LEGGI_CODICE+`;(()=>{
const f=document.querySelector('#firma'),c=f.querySelector('canvas'),x=c.getContext('2d'),out=document.querySelector('#esito'),stato=document.querySelector('#stato');let tratti=[],corr=null;
const dim=()=>{const r=c.getBoundingClientRect(),d=Math.max(1,devicePixelRatio||1);c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);disegna()};
const disegna=()=>{x.clearRect(0,0,c.width,c.height);x.lineWidth=2.4*(devicePixelRatio||1);x.lineCap=x.lineJoin='round';x.strokeStyle='#332b24';for(const t of tratti){x.beginPath();t.forEach((p,i)=>{const a=p[0]/1000*c.width,b=p[1]/1000*c.height;i?x.lineTo(a,b):x.moveTo(a,b)});if(t.length===1)x.lineTo(t[0][0]/1000*c.width+.1,t[0][1]/1000*c.height);x.stroke()}};
// Solo la forma: niente orari, velocità o pressione del tratto
const pt=e=>{const r=c.getBoundingClientRect();return[Math.round(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*1000),Math.round(Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))*1000)]};
c.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button)return;e.preventDefault();c.setPointerCapture(e.pointerId);corr=[pt(e)];tratti.push(corr);disegna();stato.textContent='Firma in corso.'});
c.addEventListener('pointermove',e=>{if(!corr||!e.isPrimary)return;for(const q of(e.getCoalescedEvents?.()||[]).concat(e)){const p=pt(q),u=corr[corr.length-1];if(Math.hypot(p[0]-u[0],p[1]-u[1])>=5&&corr.length<600)corr.push(p)}disegna()});
for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>{if(corr){corr=null;stato.textContent='Firma presente. Puoi cancellarla e rifarla.'}});
const via=()=>{tratti=[];corr=null;disegna();stato.textContent='Riquadro vuoto.'};document.querySelector('#cancella').addEventListener('click',via);
const alt=f.elements.digitata,box=document.querySelector('#disegno');alt.addEventListener('change',()=>{box.hidden=alt.checked;if(alt.checked)via();else dim()});
addEventListener('resize',dim);dim();
f.addEventListener('submit',async e=>{e.preventDefault();const E=f.elements,mag=E.maggiorenne.value;out.textContent='';
 if(mag==='no'){out.textContent='Se hai meno di 18 anni, chiedi il foglio firme cartaceo a chi conduce.';out.focus();return}
 if(!alt.checked&&!tratti.length){out.textContent='Manca la firma nel riquadro.';out.focus();return}
 const b=document.querySelector('#invia');b.disabled=true;
 try{const r=await fetch('/api/pelagos/firma',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({codice:E.codice.value,nome:E.nome.value,cognome:E.cognome.value,momento:E.momento.value,maggiorenne:mag==='si',presa_visione:E.presa_visione.checked,digitata:alt.checked,tratti,sito:E.sito.value})}),j=await r.json();
  if(r.ok){via();f.hidden=true;out.innerHTML='';const h=document.createElement('strong'),p=document.createElement('p');h.textContent='Presenza registrata.';p.textContent='Ricevuta '+j.ricevuta+'. Conservala: serve per chiedere correzioni.';const n=document.createElement('button'),kk=E.codice.value;n.type='button';n.textContent='Firma un’altra persona';n.addEventListener('click',()=>{f.reset();f.hidden=false;E.codice.value=kk;box.hidden=false;out.textContent='';via();dim();E.nome.focus()});out.append(h,p,n)}else out.textContent=j.messaggio;
 }catch{out.textContent='Connessione assente: la firma non è stata inviata. Riprova o usa il foglio cartaceo.'}b.disabled=false;out.focus()});document.querySelector('#invia').disabled=false})();`;
const paginaInformativa=()=>pagina('Dati di firme e questionari',`<h1>I tuoi dati in PELAGOS</h1><p class="intro">Come usiamo i dati delle presenze e le risposte ai questionari. Informativa ai sensi dell’articolo 13 del Regolamento (UE) 2016/679.</p>${BOZZA?'<p class="avviso"><strong>Testo in bozza</strong>, in attesa di approvazione. Finché resta in bozza, il sito non raccoglie firme o risposte vere.</p>':''}
<section><h2>Chi è responsabile</h2><p>Il titolare del trattamento è Agorà – Scuola di Dialogo Socratico e Cittadinanza Attiva APS, codice fiscale 93254890879, via Regina Elena 6, 95040 Motta Sant’Anastasia (CT). I contatti sono nella <a href="/privacy/">pagina Privacy del sito</a>.</p></section>
<section><h2>Firma di presenza</h2><p><strong>Che cosa raccogliamo:</strong> nome, cognome, incontro, orario di entrata e di uscita, forma della firma. Se non puoi disegnarla, basta confermare nome e cognome.</p><p><strong>Che cosa non raccogliamo:</strong> velocità, pressione o tempi del gesto, posizione, dati del dispositivo. La firma non serve a riconoscerti in modo automatico.</p><p><strong>Perché:</strong> per registrare la tua partecipazione e preparare l’attestato (art. 6, par. 1, lett. b) e per documentare le attività di un progetto finanziato (art. 6, par. 1, lett. f: legittimo interesse a dimostrare che si sono svolte).</p><p><strong>Se non vuoi firmare qui:</strong> puoi usare il foglio cartaceo. Senza una registrazione non possiamo riportare le ore sull’attestato.</p></section>
<section><h2>Questionari</h2><p>Sono facoltativi e non influiscono sull’attestato. Non chiediamo il nome e non colleghiamo le risposte alla firma. Salviamo le risposte, l’incontro e il giorno. Il codice di percorso serve solo a confrontare l’inizio e la fine, e lo conosci soltanto tu.</p><p>Non scrivere nomi, contatti, dati di salute o dettagli che facciano riconoscere qualcuno. In un gruppo piccolo una risposta può far capire chi l’ha scritta: per questo non pubblichiamo risultati con meno di cinque risposte.</p></section>
<section><h2>Chi può vederli</h2><p>Le persone autorizzate della segreteria di Agorà APS. Il registro delle presenze può essere consegnato a CULT APS, capofila del progetto, e agli enti che finanziano o controllano PELAGOS. Il sito usa i servizi di Cloudflare, che lavora per conto di Agorà. Il database è impostato nell’Unione europea; alcune operazioni tecniche possono avvenire altrove, con le garanzie degli articoli 44–49 del Regolamento. Non vendiamo i dati e non prendiamo decisioni automatiche.</p></section>
<section><h2>Per quanto tempo</h2><p>La forma della firma si cancella quando la rendicontazione del progetto è chiusa. Nome, presenze e ore restano finché servono per i controlli previsti dalla convenzione e per poter ristampare l’attestato. Le risposte ai questionari si cancellano dopo la relazione finale; restano solo dati riassuntivi.</p></section>
<section><h2>Chi ha meno di 18 anni</h2><p>Non firma sul sito: usa il foglio cartaceo, secondo le indicazioni date alle famiglie.</p></section>
<section><h2>I tuoi diritti</h2><p>Puoi chiedere di vedere, correggere o cancellare i tuoi dati, limitarne l’uso o opporti. Scrivi ad Agorà APS con i contatti della <a href="/privacy/">pagina Privacy</a>. Possiamo intervenire sulle risposte ai questionari solo se ci indichi il tuo codice di percorso, perché non sappiamo chi le ha scritte. Puoi anche presentare un reclamo al <a href="https://www.garanteprivacy.it/" rel="noopener">Garante per la protezione dei dati personali</a>.</p></section>
<p class="nota">Versione ${esc(NOTICE_VERSION)}.</p>`);
const paginaFirma=()=>pagina('Firma di presenza',`<h1>Firma la presenza</h1><p class="intro">Si firma all’entrata e all’uscita. Da qui nascono le ore riportate sull’attestato, dopo la verifica della segreteria.</p><output id="esito" tabindex="-1" class="avviso" aria-live="polite"></output><form id="firma" method="post" action="/pelagos/firma/"><section>${campoCodice}<fieldset><legend>Stai…</legend><div class="op sc"><label><input type="radio" name="momento" value="entrata" required><span>entrando</span></label><label><input type="radio" name="momento" value="uscita"><span>uscendo</span></label></div></fieldset></section><section><div class="due"><div><label class="et" for="nome">Nome</label><input type="text" id="nome" name="nome" required maxlength="80" autocomplete="given-name"></div><div><label class="et" for="cognome">Cognome</label><input type="text" id="cognome" name="cognome" required maxlength="80" autocomplete="family-name"></div></div><fieldset><legend>Hai compiuto 18 anni?</legend><div class="op sc"><label><input type="radio" name="maggiorenne" value="si" required><span>Sì</span></label><label><input type="radio" name="maggiorenne" value="no"><span>No</span></label></div></fieldset></section><section><div id="disegno"><h2>La tua firma</h2><p id="come">Firma nel riquadro con un dito, la penna o il mouse.</p><div id="foglio"><canvas aria-label="Riquadro per la firma" aria-describedby="come"></canvas></div><div class="riga"><button type="button" class="sec" id="cancella">Cancella e rifai</button><span id="stato" class="nota" role="status">Riquadro vuoto.</span></div></div><fieldset><div class="op"><label><input type="checkbox" name="digitata"><span>Non posso firmare sullo schermo: confermo la presenza con nome e cognome</span></label></div></fieldset></section><section><h2>I tuoi dati</h2><p>Agorà APS usa questi dati per registrare la presenza, preparare l’attestato e documentare il progetto. Salviamo nome, cognome, incontro, orario della firma e forma del tratto. Non salviamo velocità o pressione del gesto, posizione o dati del dispositivo.</p><p>Se preferisci, puoi firmare il foglio cartaceo. <a href="${BASE}informativa/" target="_blank" rel="noopener">Leggi l’informativa completa (si apre in un’altra scheda)</a>.</p><div class="op"><label><input type="checkbox" name="presa_visione" required><span>Ho letto l’informativa e confermo che i dati sono miei</span></label></div></section><div class="trap" aria-hidden="true"><label>Lascia vuoto<input name="sito" tabindex="-1" autocomplete="off"></label></div><button type="submit" id="invia" disabled>Registra la presenza</button></form><noscript><p class="avviso">Per firmare sullo schermo serve JavaScript. Puoi usare il foglio cartaceo.</p></noscript>`,{script:FIRMA_JS});
export function controllaTratti(t){
 if(!Array.isArray(t)||!t.length||t.length>60)return null;let n=0,l=0;const out=[];
 for(const s of t){if(!Array.isArray(s)||!s.length)return null;n+=s.length;if(n>4000)return null;const w=[];
  for(const p of s){if(!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isInteger(v)||v<0||v>1000))return null;if(w.length)l+=Math.hypot(p[0]-w.at(-1)[0],p[1]-w.at(-1)[1]);w.push([p[0],p[1]])}out.push(w)}
 return l<120?null:out;
}
const impronta=r=>sha(JSON.stringify([r.id,r.session_id,r.name,r.surname,r.moment,r.mode,r.strokes,r.notice_version,r.signed_at]));
async function salvaFirma(req,env){
 if(req.method!=='POST')return json(405,{messaggio:'Metodo non consentito.'});
 if(!stessaOrigine(req)||!(req.headers.get('Content-Type')||'').startsWith('application/json'))return json(403,{messaggio:'Apri la pagina dal sito di Agorà e riprova.'});
 let d;try{const t=await req.text();if(t.length>70000)return json(413,{messaggio:'Firma troppo complessa: cancella e rifai.'});d=JSON.parse(t)}catch{return json(400,{messaggio:'Dati non leggibili.'})}
 if(!d||typeof d!=='object')return json(400,{messaggio:'Dati non leggibili.'});
 if(!pronto(env))return json(503,{messaggio:'La firma sullo schermo non è ancora attiva. Usa il foglio cartaceo.'});
 if(d.sito)return json(422,{messaggio:'Invio non accettato.'});
 if(d.maggiorenne!==true)return json(422,{messaggio:'Se hai meno di 18 anni, chiedi il foglio firme cartaceo a chi conduce.'});
 const name=pulisci(d.nome,80),surname=pulisci(d.cognome,80),k=pulisci(d.codice,10).toUpperCase();
 if(!name||!surname||!['entrata','uscita'].includes(d.momento))return json(422,{messaggio:'Controlla nome, cognome ed entrata o uscita.'});
 if(d.presa_visione!==true)return json(422,{messaggio:'Conferma di aver letto l’informativa.'});
 const tr=d.digitata===true?null:controllaTratti(d.tratti);
 if(d.digitata!==true&&!tr)return json(422,{messaggio:'La firma è troppo breve o non leggibile: cancella e rifai.'});
 const se=/^[2-9A-Z]{10}$/.test(k)?await sessione(env.PELAGOS_DB,k):null;
 if(!se||se.status!=='aperta'||se.day!==oggi())return json(422,{messaggio:'Il codice non corrisponde a un incontro aperto oggi.'});
 const r={id:crypto.randomUUID(),session_id:se.id,name,surname,moment:d.momento,mode:tr?'disegnata':'digitata',strokes:tr?JSON.stringify(tr):null,notice_version:NOTICE_VERSION,signed_at:new Date().toISOString()};
 const ricevuta=codice(10);
 await env.PELAGOS_DB.prepare('INSERT INTO pelagos_signatures(id,session_id,name,surname,moment,mode,strokes,notice_version,signed_at,integrity,receipt) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(r.id,r.session_id,r.name,r.surname,r.moment,r.mode,r.strokes,r.notice_version,r.signed_at,await impronta(r),ricevuta).run();
 return json(201,{ricevuta});
}

/* ---------- segreteria, dietro Cloudflare Access ---------- */
const hidden=(a,id)=>`<input type="hidden" name="azione" value="${a}"><input type="hidden" name="id" value="${esc(id)}">`;
const modulo=(a,id,testo,extra='',sec=true)=>`<form method="post" action="${ADMIN}">${hidden(a,id)}${extra}<button${sec?' class="sec"':''}>${testo}</button></form>`;
const svg=t=>t?`<svg viewBox="0 0 1000 400" preserveAspectRatio="none" role="img" aria-label="Firma"><g fill="none" stroke="#332b24" stroke-width="9" stroke-linecap="round">${JSON.parse(t).map(s=>`<path d="M${s.map(p=>p[0]+' '+Math.round(p[1]*.4)).join('L')}"/>`).join('')}</g></svg>`:'Confermata per iscritto';
async function quadro(db){
 const S=(await db.prepare('SELECT s.*,(SELECT COUNT(*) FROM pelagos_signatures f WHERE f.session_id=s.id) AS firme,(SELECT COUNT(*) FROM pelagos_answers a WHERE a.activity_id=s.activity_id) AS risposte FROM pelagos_sessions s ORDER BY s.day DESC,s.activity_id').all()).results||[];
 const prossimo={bozza:[['aperta','Apri']],aperta:[['questionari','Chiudi le firme'],['chiusa','Chiudi tutto']],questionari:[['chiusa','Chiudi tutto']],chiusa:[]};
 return pagina('Presenze e questionari',`<h1>Presenze e questionari</h1><p>Area riservata. Le firme e le risposte stanno in archivi separati e non si possono incrociare.</p><section><h2>Nuovo incontro</h2><form method="post" action="${ADMIN}">${hidden('crea','')}<div class="due"><div><label class="et" for="a">ID attività, come nel file degli attestati</label><input type="text" id="a" name="attivita" required maxlength="12"></div><div><label class="et" for="t">Titolo</label><input type="text" id="t" name="titolo" required maxlength="120"></div><div><label class="et" for="m">Modulo</label><select id="m" name="modulo">${['M1','M2','M3','M4','M5','M6','M7','M8'].map(x=>`<option>${x}</option>`).join('')}</select></div><div><label class="et" for="g">Data</label><input type="date" id="g" name="data" required></div><div><label class="et" for="o">Durata in ore</label><input type="text" inputmode="decimal" id="o" name="ore" required maxlength="5"></div></div><fieldset><legend>Questionari da aprire</legend><div class="op sc">${[...FORMS.values()].filter(q=>q.accesso!==STAFF).map(q=>`<label><input type="checkbox" name="moduli" value="${q.id}"><span>${q.id}</span></label>`).join('')}</div></fieldset><p><button>Crea l’incontro</button></p></form></section><section><h2>Incontri</h2><div class="scorri"><table><thead><tr><th>Attività</th><th>Data</th><th>Stato</th><th>Firme</th><th>Risposte</th><th>Azioni</th></tr></thead><tbody>${S.map(s=>`<tr><td><strong>${esc(s.activity_id)}</strong><br>${esc(s.title)}<br><span class="nota">${esc(s.forms)}</span></td><td>${esc(s.day)}<br>${esc(s.hours)} ore</td><td>${esc(s.status)}</td><td>${s.firme}</td><td>${s.risposte}</td><td><p><a href="${ADMIN}incontro/${esc(s.id)}">Codice, QR e firme</a></p>${prossimo[s.status].map(([v,l])=>modulo('stato',s.id,l,`<input type="hidden" name="valore" value="${v}">`)).join('')}</td></tr>`).join('')}</tbody></table></div></section><section><h2>Moduli per chi conduce</h2><ul>${[...FORMS.values()].filter(q=>q.accesso===STAFF).map(q=>`<li><a href="${ADMIN}questionari/${q.id.toLowerCase()}/">${esc(q.titolo)}</a></li>`).join('')}</ul></section><section><h2>Esportazioni</h2><p><a href="${ADMIN}export/presenze.csv">Presenze convalidate</a>, pronte per il file degli attestati</p><p><a href="${ADMIN}export/risposte.csv">Risposte ai questionari</a>, in ordine casuale e senza orari</p></section>`,{largo:true});
}
async function dettaglio(db,id,origine){
 const s=await db.prepare('SELECT * FROM pelagos_sessions WHERE id=?').bind(id).first();if(!s)return messaggio('Incontro non trovato','Torna al quadro generale.',404);
 const F=(await db.prepare('SELECT * FROM pelagos_signatures WHERE session_id=? ORDER BY surname,name,signed_at').bind(id).all()).results||[],righe=[];
 const ora=t=>new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'}).format(new Date(t));
 const conta=new Map();for(const f of F){const k=[f.name,f.surname,f.moment].join('|').toLowerCase();if(f.status!=='annullata')conta.set(k,(conta.get(k)||0)+1)}
 for(const f of F){const intatta=await impronta(f)===f.integrity,dop=conta.get([f.name,f.surname,f.moment].join('|').toLowerCase())>1&&f.status!=='annullata';
  righe.push(`<tr><td><strong>${esc(f.surname)} ${esc(f.name)}</strong>${dop?'<br>Firma ripetuta: controlla':''}</td><td>${esc(f.moment)}, ${ora(f.signed_at)}</td><td>${svg(f.strokes)}</td><td>${esc(f.receipt)}<br>${intatta?'Integra':f.note==='Firma cancellata'?'Tratto cancellato':'ALTERATA'}</td><td>${esc(f.status)}${f.hours!=null?`<br>${esc(f.participant_id)}, ${esc(f.hours)} ore`:''}</td><td>${f.status==='da verificare'?(f.moment==='uscita'?modulo('convalida',f.id,'Convalida',`<label>ID partecipante<input type="text" name="pid" required maxlength="12"></label><label>Ore<input type="text" inputmode="decimal" name="ore" required value="${esc(s.hours)}" maxlength="5"></label>`):'')+modulo('annulla',f.id,'Annulla','<label>Motivo<input type="text" name="nota" required maxlength="160"></label>'):f.strokes&&s.status==='chiusa'?modulo('cancella',f.id,'Cancella il tratto'):''}</td></tr>`)}
 const url=origine+BASE;
 return pagina(s.title,`<p><a href="${ADMIN}">Torna al quadro</a></p><h1>${esc(s.title)}</h1><p>${esc(s.activity_id)} · ${esc(s.day)} · ${esc(s.hours)} ore · ${esc(s.status)}</p><section><h2>Da mostrare in sala o nella chiamata</h2><p class="codice">${esc(s.code)}</p><div class="due"><div><p>Firma di presenza</p><div id="qr" data-url="${esc(url+'firma/#'+s.code)}"></div></div><div><p>Questionari</p>${s.forms.split(',').filter(Boolean).map(f=>`<p><a href="${esc(url+'questionari/'+f.toLowerCase()+'/#'+s.code)}">${esc(FORMS.get(f.toLowerCase())?.titolo||f)}</a></p>`).join('')}</div></div></section><section><h2>Firme</h2><p>Le ore si convalidano una volta sola per persona, sulla firma di uscita, dopo il confronto con l’entrata.</p><div class="scorri"><table><thead><tr><th>Persona</th><th>Momento</th><th>Firma</th><th>Ricevuta</th><th>Stato</th><th>Azioni</th></tr></thead><tbody>${righe.join('')}</tbody></table></div></section>`,{largo:true,vendor:true,script:"const q=document.querySelector('#qr');if(q&&window.QRCode)new QRCode(q,{text:q.dataset.url,width:232,height:232,correctLevel:QRCode.CorrectLevel.M});"});
}
const numero=v=>{const n=Number(String(v||'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100)/100:NaN};
async function azione(req,db,email){
 const p=await corpoForm(req,8000);if(!p)return messaggio('Richiesta non consentita','Origine o formato non valido.',403);
 const a=p.get('azione'),id=pulisci(p.get('id'),36),ko=(m,s=422)=>messaggio('Operazione non effettuata',m,s);let r,ent=id,dove=ADMIN;
 if(a==='crea'){
  const at=pulisci(p.get('attivita'),12).toUpperCase(),t=pulisci(p.get('titolo'),120),m=p.get('modulo'),g=p.get('data')||'',o=numero(p.get('ore')),f=[...new Set(p.getAll('moduli'))];
  if(!/^[A-Z0-9-]{1,12}$/.test(at)||!t||!/^M[1-8]$/.test(m)||!/^\d{4}-\d\d-\d\d$/.test(g)||isNaN(Date.parse(g))||!(o>0&&o<=12)||f.some(x=>!FORMS.has(x.toLowerCase())||FORMS.get(x.toLowerCase()).accesso===STAFF))return ko('Controlla i dati dell’incontro.');
  ent=crypto.randomUUID();try{r=await db.prepare("INSERT INTO pelagos_sessions(id,activity_id,title,module,day,hours,code,status,forms,created_at,updated_by) VALUES(?,?,?,?,?,?,?,'bozza',?,?,?)").bind(ent,at,t,m,g,o,codice(10),f.join(','),new Date().toISOString(),email).run()}catch{return ko('Esiste già un incontro con questo ID attività.',409)}
 }else if(a==='stato'){
  const v=p.get('valore'),da={aperta:['bozza'],questionari:['aperta'],chiusa:['aperta','questionari']}[v];if(!da)return ko('Stato non valido.');
  r=await db.prepare(`UPDATE pelagos_sessions SET status=?,updated_by=? WHERE id=? AND status IN (${da.map(()=>'?').join(',')})`).bind(v,email,id,...da).run();
 }else{
  const f=await db.prepare('SELECT f.*,s.hours AS durata,s.status AS stato_incontro FROM pelagos_signatures f JOIN pelagos_sessions s ON s.id=f.session_id WHERE f.id=?').bind(id).first();if(!f)return ko('Firma non trovata.',404);
  dove=ADMIN+'incontro/'+f.session_id;
  if(a==='convalida'){
   const o=numero(p.get('ore')),pid=pulisci(p.get('pid'),12).toUpperCase();
   if(f.moment!=='uscita'||f.status!=='da verificare')return ko('Le ore si convalidano solo sulla firma di uscita.');
   if(!/^[A-Z0-9-]{1,12}$/.test(pid)||!(o>0&&o<=f.durata))return ko('Le ore devono essere maggiori di zero e non superare la durata.');
   if(await impronta(f)!==f.integrity)return ko('Il record della firma risulta alterato.',409);
   const en=await db.prepare("SELECT COUNT(*) AS n FROM pelagos_signatures WHERE session_id=? AND moment='entrata' AND status<>'annullata' AND lower(name)=lower(?) AND lower(surname)=lower(?)").bind(f.session_id,f.name,f.surname).first();
   if(!en?.n)return ko('Manca la firma di entrata con lo stesso nome. Se c’è un foglio cartaceo, registra le ore da lì.');
   try{r=await db.prepare("UPDATE pelagos_signatures SET status='convalidata',participant_id=?,hours=?,updated_by=? WHERE id=? AND status='da verificare'").bind(pid,o,email,id).run()}catch{return ko('Ore già convalidate per questa persona in questo incontro.',409)}
  }else if(a==='annulla'){const nt=pulisci(p.get('nota'),160);if(!nt)return ko('Indica il motivo.');r=await db.prepare("UPDATE pelagos_signatures SET status='annullata',note=?,updated_by=? WHERE id=? AND status='da verificare'").bind(nt,email,id).run()}
  else if(a==='cancella'){if(f.stato_incontro!=='chiusa')return ko('Prima chiudi l’incontro.');r=await db.prepare("UPDATE pelagos_signatures SET strokes=NULL,note='Firma cancellata',updated_by=? WHERE id=? AND strokes IS NOT NULL").bind(email,id).run()}
  else return ko('Operazione sconosciuta.',400);
 }
 if(!r.meta?.changes)return ko('Lo stato è cambiato nel frattempo. Ricarica la pagina.',409);
 await db.prepare('INSERT INTO pelagos_audit(operation,entity_id,actor,at) VALUES(?,?,?,?)').bind(a==='stato'?'stato '+p.get('valore'):a,ent,email,new Date().toISOString()).run();
 return new Response(null,{status:303,headers:{...base,Location:dove}});
}
// Le celle che iniziano con = + - @ diventano testo: nei fogli di calcolo non devono eseguire formule
const cella=v=>{let s=Array.isArray(v)?v.join(' | '):String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
const csv=(nome,righe)=>new Response('\ufeff'+righe.map(r=>r.map(cella).join(';')).join('\r\n')+'\r\n',{headers:{...base,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="${nome}"`}});
async function esporta(db,quale,email){
 await db.prepare('INSERT INTO pelagos_audit(operation,entity_id,actor,at) VALUES(?,?,?,?)').bind('export',quale,email,new Date().toISOString()).run();
 if(quale==='presenze.csv'){const r=(await db.prepare("SELECT f.participant_id,s.activity_id,f.hours,f.receipt,f.mode FROM pelagos_signatures f JOIN pelagos_sessions s ON s.id=f.session_id WHERE f.status='convalidata' ORDER BY s.day,s.activity_id,f.participant_id").all()).results||[];
  return csv('pelagos-presenze.csv',[['ID partecipante','ID attività','Ore frequentate','Evidenza','Gruppo costituzionale (1-4)'],...r.map(x=>[x.participant_id,x.activity_id,String(x.hours).replace('.',','),`Firma sullo schermo ${x.mode}, ricevuta ${x.receipt}`,''])])}
 const r=(await db.prepare('SELECT * FROM pelagos_answers ORDER BY form,id').all()).results||[],righe=[['Questionario','Versione','Attività','Giorno','Risposta n.','Codice domanda','Domanda','Risposta']];let n=0;
 for(const x of r){n++;const q=FORMS.get(x.form.toLowerCase()),t=new Map(q?.sezioni.flatMap(z=>z.voci.map(v=>[v.id,v.testo]))||[]);for(const[k,v]of Object.entries(JSON.parse(x.answers)))righe.push([x.form,x.form_version,x.activity_id,x.day,n,k,t.get(k)||'Codice di percorso',v])}
 return csv('pelagos-risposte.csv',righe);
}
async function segreteria(req,env,path){
 const st=await authorized(req,{CF_ACCESS_TEAM_DOMAIN:env.CF_ACCESS_TEAM_DOMAIN,CF_ACCESS_AUD:env.PELAGOS_ACCESS_AUD,AGORA_MEMBER_EMAILS:env.PELAGOS_ADMIN_EMAILS});
 if(st.status!==200)return messaggio('Accesso riservato',st.status===503?'L’accesso della segreteria non è ancora configurato.':st.message,st.status);
 if(!pronto(env))return messaggio('Area in attivazione','Il database PELAGOS non è ancora collegato.',503);
 const db=env.PELAGOS_DB,sub=path.slice(ADMIN.length-1).replace(/^\/|\/$/g,'').split('/');let q;
 if(sub[0]===''&&req.method==='GET')return quadro(db);
 if(sub[0]===''&&req.method==='POST')return azione(req,db,st.email);
 if(sub[0]==='incontro'&&sub.length===2&&req.method==='GET')return dettaglio(db,sub[1],new URL(req.url).origin);
 if(sub[0]==='export'&&['presenze.csv','risposte.csv'].includes(sub[1])&&req.method==='GET')return esporta(db,sub[1],st.email);
 if(sub[0]==='questionari'&&sub.length===2&&(q=FORMS.get(sub[1]))&&q.accesso===STAFF)return req.method==='POST'?salvaForm(req,env,q):paginaForm(q);
 return messaggio('Pagina non trovata','Indirizzo non disponibile.',404);
}
export async function handlePelagos(req,env){
 const path=new URL(req.url).pathname;prova=env.PELAGOS_PROVA==='true';
 try{
  if(path===ADMIN.slice(0,-1)||path.startsWith(ADMIN))return await segreteria(req,env,path);
  if(path==='/api/pelagos/firma')return await salvaFirma(req,env);
  if(/^\/pelagos\/informativa\/?$/.test(path)&&req.method==='GET')return paginaInformativa();
  if(env.PELAGOS_ENABLED!=='true'||(BOZZA&&!prova))return messaggio('In preparazione','Questionari e firme di PELAGOS non sono ancora aperti.',503);
  const sub=path.replace(/^\/pelagos\/?/,'').replace(/\/$/,'').split('/');
  if(sub[0]===''&&req.method==='GET')return indice();
  if(sub[0]==='firma'&&sub.length===1){
    if(req.method==='GET')return paginaFirma();
    if(req.method==='POST')return messaggio('Usa il foglio cartaceo','La firma non è stata registrata. Chiedi il foglio a chi conduce.',405);
  }
  const q=sub[0]==='questionari'&&sub.length===2?FORMS.get(sub[1]):null;
  if(q&&q.accesso!==STAFF){if(req.method==='GET')return paginaForm(q);if(req.method==='POST')return await salvaForm(req,env,q)}
  return messaggio('Pagina non trovata','Indirizzo non disponibile.',404);
 }catch{return path.startsWith('/api/')?json(500,{messaggio:'Errore temporaneo: nulla è stato registrato.'}):messaggio('Operazione non completata','Errore temporaneo. Riprova fra poco.',500)}
}
