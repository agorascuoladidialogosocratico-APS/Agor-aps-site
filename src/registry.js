import {authorized} from './members-area.js';
const PUBLIC='/tessere/',ADMIN='/segreteria/registro-soci/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const hash=async s=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const isToken=s=>/^[a-f0-9]{64}$/.test(s||'');
const date=()=>new Date().toISOString().slice(0,10);
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const css='*{box-sizing:border-box}body{margin:0;background:#f8f0e6;color:#193b4a;font:16px/1.6 system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:28px 20px 60px}header{display:flex;align-items:center;gap:14px;border-bottom:1px solid #b88a38;padding-bottom:20px;letter-spacing:.08em}header img{width:64px;height:64px;object-fit:contain}h1,h2{font-family:Georgia,serif;font-weight:500;line-height:1.13}h1{font-size:clamp(2rem,6vw,4rem);margin:38px 0 14px}h2{font-size:1.6rem}article{background:#fffcf6;border:1px solid #d9c6a5;border-radius:12px;padding:24px;margin:20px 0}label{display:block;font-weight:650;margin-top:12px}input,select,button{font:inherit;padding:10px 12px;border:1px solid #b6a58c;border-radius:6px;max-width:100%}input,select{width:100%;background:#fff}button{background:#193b4a;color:white;cursor:pointer;margin-top:14px}a{color:#963a18}small,.muted{color:#695f52}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;min-width:650px}td,th{padding:10px;border-bottom:1px solid #e4d8c6;text-align:left;vertical-align:top}form{margin:0}output{display:block;padding:18px;border:1px solid #b88a38;border-radius:8px;margin-top:14px}code{overflow-wrap:anywhere}#qr{padding:16px;background:white;width:max-content;max-width:100%}#qr img,#qr canvas{max-width:100%;height:auto}button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #b85628;outline-offset:3px}';
const headers={'Cache-Control':'private, no-store, max-age=0','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'};
function page(title,body,status=200,script='',vendor=false,referrer='no-referrer'){
 const nonce=random();
 return new Response('<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+' · Agorà APS</title><style nonce="'+nonce+'">'+css+'</style></head><body><main><header><img src="/assets/agora_icon.png" alt="Logo Agorà"><div><strong>AGORÀ APS</strong><br><small>IMAGO PHILOSOPHICA · SEGRETERIA DIGITALE</small></div></header>'+body+'<p class="muted"><a href="/">Sito istituzionale</a> · <a href="/privacy/">Privacy</a> · <a href="'+PUBLIC+'">Verifica tessera</a></p></main>'+(vendor?'<script src="/assets/vendor/agora-qrcode.min.js" nonce="'+nonce+'"></script>':'')+(script?'<script nonce="'+nonce+'">'+script+'</script>':'')+'</body></html>',{status,headers:{...headers,'Referrer-Policy':referrer,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"}});
}
const message=(title,msg,status)=>page(title,'<h1>'+esc(title)+'</h1><article><p>'+esc(msg)+'</p><p><a href="'+ADMIN+'">Torna al registro</a></p></article>',status);
const json=(status,data,extra={})=>new Response(JSON.stringify(data),{status,headers:{...headers,...extra,'Content-Type':'application/json; charset=utf-8'}});
const dbOf=env=>env.AGORA_REGISTRY_DB;
const ready=env=>!!dbOf(env)&&env.AGORA_REGISTRY_ENABLED==='true';
const sameOrigin=req=>req.headers.get('Origin')===new URL(req.url).origin;
async function payload(req){
 if(!sameOrigin(req)||!req.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded'))return null;
 const raw=await req.text();if(raw.length>16000)return null;
 return new URLSearchParams(raw);
}
const currentStatus=(r,today=date())=>!r?'non riconosciuta':r.revoked_at||r.member_status!=='active'?'non valida':String(r.year)>today.slice(0,4)?'non ancora valida':r.expires_on<today?'scaduta':'valida';
export {currentStatus};
async function publicCheck(req,env){
 if(req.method!=='POST')return json(405,{status:'metodo non consentito'});
 if(!ready(env))return json(503,{status:'verifica temporaneamente non disponibile'});
 const limiter=env.AGORA_QR_RATE_LIMITER,ip=req.headers.get('CF-Connecting-IP');
 if(typeof limiter?.limit!=='function'||!ip)return json(503,{status:'verifica temporaneamente non disponibile'});
 try{
  // Use only the Cloudflare ingress identity. Never key by or log a QR token.
  const rate=await limiter.limit({key:'qr:'+ip});
  if(rate?.success===false)return json(429,{status:'troppe richieste: riprova tra un minuto'},{'Retry-After':'60'});
  if(rate?.success!==true)return json(503,{status:'verifica temporaneamente non disponibile'});
  const p=await payload(req);if(!p)return json(403,{status:'richiesta non consentita'});
  const token=p.get('token');if(!isToken(token))return json(400,{status:'codice non valido'});
  const row=await dbOf(env).prepare('SELECT c.year,c.expires_on,c.revoked_at,m.status AS member_status FROM registry_cards c JOIN registry_members m ON m.id=c.member_id WHERE c.token_hash=?').bind(await hash(token)).first();
  return json(200,{status:currentStatus(row)});
 }catch{return json(503,{status:'verifica temporaneamente non disponibile'});}
}
function publicPage(){
 return page('Verifica tessera','<h1>Autenticità della tessera.</h1><p>Verifica la validità della tessera associativa Agorà APS. Nessun dato anagrafico viene mostrato.</p><article><form id="check" method="post" action="/api/tessere/verifica"><noscript><p>Attiva JavaScript per verificare la tessera.</p></noscript><label for="token">Codice di verifica</label><input id="token" name="token" disabled autocomplete="off" spellcheck="false" maxlength="64" required pattern="[a-f0-9]{64}"><button disabled>Verifica tessera</button></form><output id="result" aria-live="polite">Scansiona il QR della tessera o inserisci il codice.</output></article><p class="muted">L’esito attesta lo stato della tessera, non l’identità della persona che la presenta.</p>',200,
 "const f=document.querySelector('#check'),t=document.querySelector('#token'),o=document.querySelector('#result');async function verify(){o.textContent='Verifica in corso…';try{const r=await fetch('/api/tessere/verifica',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({token:t.value.trim()})});const j=await r.json();o.textContent='Esito: '+j.status;}catch{o.textContent='Verifica temporaneamente non disponibile.';}}f.addEventListener('submit',e=>{e.preventDefault();verify()});t.disabled=false;f.querySelector('button').disabled=false;function readQr(){const token=location.hash.slice(1);if(/^[a-f0-9]{64}$/.test(token)){history.replaceState(null,'',location.pathname+location.search);t.value=token;verify();}}addEventListener('hashchange',readQr);readQr();");
}
const emails=value=>String(value||'').toLowerCase().split(/[;,\s]+/).filter(Boolean);
const registryRoles=env=>{
 const users=new Map();
 for(const [role,list] of [
  ['admin',env.AGORA_REGISTRY_ADMIN_EMAILS],['presidenza',env.AGORA_REGISTRY_PRESIDENCY_EMAILS],
  ['segreteria',env.AGORA_REGISTRY_SECRETARY_EMAILS]
 ]){
  for(const email of emails(list)){
   if(users.has(email)&&users.get(email)!==role)return null;
   users.set(email,role);
  }
 }
 return users;
};
const controls=Object.freeze({
 admin:Object.freeze(['add','admit','issue','cease','revoke','export']),
 presidenza:Object.freeze(['admit','issue','cease','revoke']),
 segreteria:Object.freeze(['add'])
});
const can=(state,action)=>controls[state.role]?.includes(action)||
 (action==='export'&&state.role==='segreteria'&&state.allowExport===true);
async function auth(req,env){
 const users=registryRoles(env);
 if(!users)return {status:503,message:'Ruoli amministrativi non coerenti.'};
 const state=await authorized(req,{CF_ACCESS_TEAM_DOMAIN:env.CF_ACCESS_TEAM_DOMAIN,CF_ACCESS_AUD:env.AGORA_REGISTRY_ACCESS_AUD,AGORA_MEMBER_EMAILS:[...users.keys()].join(',')});
 if(state.status!==200)return state;
 return {...state,role:users.get(state.email),allowExport:emails(env.AGORA_REGISTRY_EXPORT_EMAILS).includes(state.email)};
}
const field=(name,label,attrs='')=>'<label>'+label+'<input name="'+name+'" '+attrs+'></label>';
const action=(a,id,label,extra='')=>'<form method="post" action="'+ADMIN+'"><input type="hidden" name="action" value="'+a+'"><input type="hidden" name="id" value="'+esc(id)+'">'+extra+'<button>'+label+'</button></form>';
async function dashboard(db,state){
 const eligible=(a,...args)=>can(state,a)?action(a,...args):'';
 const [members,cards]=await Promise.all([db.prepare('SELECT * FROM registry_members ORDER BY surname,name LIMIT 1000').all(),db.prepare('SELECT c.id,c.code,c.year,c.expires_on,c.revoked_at,c.member_id,m.name,m.surname,m.status AS member_status FROM registry_cards c JOIN registry_members m ON m.id=c.member_id ORDER BY c.year DESC,c.created_at DESC LIMIT 2000').all()]);
 const mr=members.results||[],cr=cards.results||[];
 const mrows=mr.map(m=>'<tr><td>'+esc(m.code)+'</td><td>'+esc(m.name)+' '+esc(m.surname)+'</td><td>'+esc(m.status)+'</td><td>'+esc(m.admitted_on||'—')+'<br><small>'+esc(m.admission_ref||'')+'</small></td><td>'+(m.status==='pending'?eligible('admit',m.id,'Conferma ammissione',field('date','Data ammissione','type="date" required')+field('ref','Riferimento delibera','required maxlength="200"')):m.status==='active'?eligible('issue',m.id,'Emetti tessera',field('year','Anno','type="number" min="2024" max="2100" required value="'+date().slice(0,4)+'"')+field('cardCode','Codice tessera','required maxlength="40"'))+eligible('cease',m.id,'Registra cessazione',field('date','Data cessazione','type="date" required')+field('ref','Riferimento cessazione','required maxlength="200"')):'—')+'</td></tr>').join('');
 const crows=cr.map(c=>'<tr><td>'+esc(c.code)+' / '+esc(c.year)+'</td><td>'+esc(c.name)+' '+esc(c.surname)+'</td><td>'+esc(c.expires_on)+'</td><td>'+esc(currentStatus(c))+'</td><td>'+(!c.revoked_at?eligible('revoke',c.id,'Revoca tessera',field('ref','Motivazione','required maxlength="200"')):'—')+'</td></tr>').join('');
 return page('Registro soci','<h1>Registro dei soci.</h1><p>Area riservata alla segreteria. L’ammissione e l’emissione della tessera sono operazioni distinte.</p><div class="grid"><article><small>Posizioni registrate</small><h2>'+mr.length+'</h2></article><article><small>Soci attivi</small><h2>'+mr.filter(m=>m.status==='active').length+'</h2></article><article><small>Tessere valide</small><h2>'+cr.filter(c=>currentStatus(c)==='valida').length+'</h2></article></div>'+ (can(state,'add')?'<article><h2>Nuova posizione</h2><form method="post" action="'+ADMIN+'"><input type="hidden" name="action" value="add"><div class="grid">'+field('name','Nome','required maxlength="100"')+field('surname','Cognome','required maxlength="100"')+field('code','Codice socio stabile','required maxlength="40"')+'</div><button>Registra da verificare</button></form></article>':'')+'<article><h2>Archivio soci</h2><div class="scroll"><table><thead><tr><th>Codice</th><th>Nominativo</th><th>Stato</th><th>Ammissione</th><th>Operazioni</th></tr></thead><tbody>'+mrows+'</tbody></table></div></article><article><h2>Archivio tessere</h2><div class="scroll"><table><thead><tr><th>Codice / anno</th><th>Socio</th><th>Scadenza</th><th>Stato</th><th>Operazioni</th></tr></thead><tbody>'+crows+'</tbody></table></div></article>'+ (can(state,'export')?'<p><a href="/api/tessere/admin/export">Esporta archivio JSON riservato</a></p>':'')+'<p class="muted">Vista operativa limitata alle prime 1.000 posizioni e 2.000 tessere.</p>',200,'',false,'same-origin');
}
const read=(p,k,max)=>{const s=(p.get(k)||'').trim();return s.length<=max?s:'';};
const validCode=s=>/^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$/.test(s);
const success=()=>new Response(null,{status:303,headers:{...headers,Location:ADMIN}});
async function mutate(req,db,state){
 const email=state.email;
 const p=await payload(req);if(!p)return message('Richiesta non consentita','Origine o formato non valido.',403);
 const a=p.get('action'),id=read(p,'id',36),ref=read(p,'ref',200),dt=read(p,'date',10),now=new Date().toISOString();
 if(!can(state,a))return message('Operazione non autorizzata','Il ruolo corrente non prevede questa operazione.',403);
 let sql,args;
 if(a==='add'){
  const name=read(p,'name',100),surname=read(p,'surname',100),code=read(p,'code',40);
  if(!name||!surname||!validCode(code))return message('Dati incompleti','Controlla i campi.',422);
  sql="INSERT INTO registry_members(id,code,name,surname,status,created_at,updated_by) VALUES(?,?,?,?,'pending',?,?)";args=[crypto.randomUUID(),code,name,surname,now,email];
 }else if(a==='admit'||a==='cease'){
  if(!id||!ref||!validDate(dt)||dt>date())return message('Dati incompleti','Data e riferimento sono obbligatori; non inserire date future.',422);
  if(a==='admit'){sql="UPDATE registry_members SET status='active',admitted_on=?,admission_ref=?,updated_by=? WHERE id=? AND status='pending'";args=[dt,ref,email,id];}
  else {sql="UPDATE registry_members SET status='ceased',ceased_on=?,cessation_ref=?,updated_by=? WHERE id=? AND status='active' AND admitted_on<=?";args=[dt,ref,email,id,dt];}
 }else if(a==='revoke'){
  if(!id||!ref)return message('Dati incompleti','Indica il motivo.',422);
  sql='UPDATE registry_cards SET revoked_at=?,revocation_ref=?,updated_by=? WHERE id=? AND revoked_at IS NULL';args=[now,ref,email,id];
 }else if(a==='issue'){
  const y=read(p,'year',4),code=read(p,'cardCode',40),year=Number(y);
  if(!id||!/^\d{4}$/.test(y)||year<Number(date().slice(0,4))||year>2100||!validCode(code))return message('Dati incompleti','Controlla codice e anno corrente o futuro.',422);
  const token=random(),cardId=crypto.randomUUID();
  const r=await db.prepare("INSERT INTO registry_cards(id,member_id,code,year,token_hash,created_at,expires_on,updated_by) SELECT ?,id,?,?,?,?,?,? FROM registry_members WHERE id=? AND status='active'").bind(cardId,code,year,await hash(token),now,y+'-12-31',email,id).run();
  if(!r.meta?.changes)return message('Emissione bloccata','Il socio non risulta attivo.',409);
  const link='https://agora-scuoladidialogosocraticoecittadinanzattiva.site'+PUBLIC+'#'+token;
  return page('Tessera emessa','<h1>Tessera emessa.</h1><article><h2>'+esc(code)+' · '+esc(y)+'</h2><p>Salva il QR adesso: il token non viene conservato in chiaro. In caso di perdita, revoca e riemetti.</p><div id="qr" data-url="'+esc(link)+'" aria-label="QR della tessera"></div><p id="qr-export-status" role="status">Preparazione del PNG…</p><p><a id="save" download="agora-qr.png" hidden>Salva QR PNG</a></p><p><a id="url" href="'+esc(link)+'">Apri verifica</a></p><code>'+esc(link)+'</code></article><a href="'+ADMIN+'">Torna al registro</a>',201,
  "(()=>{\n const q=document.getElementById('qr'), download=document.getElementById('save'), status=document.getElementById('qr-export-status');\n const side=512, padding=64, total=side+2*padding;\n const fail=()=>{status.textContent='PNG non disponibile in questo browser. Conserva il collegamento di verifica o riemetti la tessera.';};\n const ready=href=>{download.href=href; download.hidden=false; status.textContent='PNG pronto per il download.';};\n const raster=source=>{\n  const out=document.createElement('canvas'); out.width=out.height=total;\n  const ctx=out.getContext('2d'); if(!ctx){fail();return;}\n  ctx.fillStyle='#fff';ctx.fillRect(0,0,total,total);\n  ctx.imageSmoothingEnabled=false;ctx.drawImage(source,padding,padding,side,side);\n  const legacy=()=>{try{const uri=out.toDataURL('image/png');if(/^data:image\\/png;base64,/.test(uri))ready(uri);else fail();}catch{fail();}};\n  if(typeof out.toBlob!=='function'||typeof URL.createObjectURL!=='function'){legacy();return;}\n  out.toBlob(blob=>{\n   if(!blob || blob.type!=='image/png'){legacy();return;}\n   try{\n    const href=URL.createObjectURL(blob);\n    window.addEventListener('pagehide',event=>{if(!event.persisted)URL.revokeObjectURL(href);});\n    ready(href);\n   }catch{legacy();}\n  },'image/png');\n };\n const fromImage=image=>{\n  if(!/^data:image\\/(?:png|gif);base64,[A-Za-z0-9+/=]+$/i.test(image.getAttribute('src')||'')){fail();return;}\n  try{raster(image);}catch{fail();}\n };\n try{\n  new QRCode(q,{text:q.dataset.url,width:side,height:side,correctLevel:QRCode.CorrectLevel.M});\n  const canvas=q.querySelector('canvas'), image=q.querySelector('img');\n  if(canvas&&canvas.width&&canvas.height){raster(canvas);return;}\n  if(!image){fail();return;}\n  if(image.complete&&image.naturalWidth){fromImage(image);return;}\n  // The local renderer may fill the image source asynchronously.\n  const timer=window.setTimeout(()=>{if(download.hidden)fail();},2000);\n  image.addEventListener('load',()=>{window.clearTimeout(timer);fromImage(image);},{once:true});\n  image.addEventListener('error',()=>{window.clearTimeout(timer);fail();},{once:true});\n }catch{fail();}\n})();",true);
 }else return message('Operazione sconosciuta','Nessuna modifica effettuata.',400);
 const r=await db.prepare(sql).bind(...args).run();
 return r.meta?.changes?success():message('Operazione non effettuata','Verifica lo stato della posizione.',409);
}
export async function exportRegistry(db,email){
 const [m,c,a,audit]=await db.batch([
  db.prepare('SELECT * FROM registry_members'),
  db.prepare('SELECT id,member_id,code,year,created_at,expires_on,revoked_at,revocation_ref,updated_by FROM registry_cards'),
  db.prepare('SELECT * FROM registry_audit ORDER BY id'),
  db.prepare('INSERT INTO registry_audit(entity,entity_id,operation,actor,at) VALUES(?,?,?,?,?)').bind('registry','membership','exported',email,new Date().toISOString())
 ]);
 if(audit?.success!==true||audit.meta?.changes!==1||[m,c,a].some(r=>r?.success!==true||!Array.isArray(r.results)))throw Error('Export unavailable');
 return new Response(JSON.stringify({members:m.results,cards:c.results,audit:a.results}),{headers:{...headers,'Content-Type':'application/json','Content-Disposition':'attachment; filename="agora-registro-riservato.json"'}});
}
export async function handleRegistry(req,env){
 const path=new URL(req.url).pathname.replace(/\/$/,'');
 if(path==='/tessere'&&['GET','HEAD'].includes(req.method))return publicPage();
 if(path==='/api/tessere/verifica')return publicCheck(req,env);
 if(path!=='/segreteria/registro-soci'&&path!=='/api/tessere/admin/export')return message('Pagina non trovata','Indirizzo non disponibile.',404);
 const state=await auth(req,env);
 if(state.status!==200)return message('Accesso riservato',state.status===503?'Autenticazione amministrativa non ancora configurata.':state.message,state.status);
 if(!ready(env))return message('Registro in attivazione','Le operazioni sui dati non sono ancora abilitate.',503);
 const db=dbOf(env);
 try{
  if(path==='/api/tessere/admin/export'&&req.method==='GET')return can(state,'export')?await exportRegistry(db,state.email):message('Operazione non autorizzata','L’esportazione richiede un’autorizzazione specifica.',403);
  if(path==='/segreteria/registro-soci'&&req.method==='GET')return await dashboard(db,state);
  if(path==='/segreteria/registro-soci'&&req.method==='POST')return await mutate(req,db,state);
  return message('Metodo non consentito','Operazione non disponibile.',405);
 }catch{return message('Operazione non completata','Controlla eventuali duplicati o la configurazione del database. Nessun esito positivo viene dichiarato.',409);}
}
