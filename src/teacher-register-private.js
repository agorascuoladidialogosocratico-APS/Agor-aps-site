const b64url=value=>{const s=value.replace(/-/g,'+').replace(/_/g,'/');const bin=atob(s.padEnd(Math.ceil(s.length/4)*4,'='));return Uint8Array.from(bin,c=>c.charCodeAt(0))};
const decodePart=value=>JSON.parse(new TextDecoder().decode(b64url(value)));
const validHost=raw=>{
 try{const u=new URL(raw);return u.protocol==='https:' && /^[a-z0-9-]+\.cloudflareaccess\.com$/i.test(u.hostname) && !u.username && !u.password && u.pathname==='/' && !u.search && !u.hash ? u.origin : null}catch{return null}
};
async function authorized(request,env){
 const issuer=validHost(env.REGISTER_ACCESS_TEAM_DOMAIN||'');
 const aud=String(env.REGISTER_ACCESS_AUD||'').trim();
 const emails=new Set(String(env.REGISTER_OWNER_EMAIL||'').split(/[;,\s]+/).map(s=>s.toLowerCase().trim()).filter(Boolean));
 if(!issuer||!aud||emails.size===0)return {status:503,message:'L’autenticazione del registro non è ancora abilitata.'};
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token)return {status:401,message:'È necessario effettuare l’accesso individuale tramite Cloudflare Access.'};
 const parts=token.split('.');
 if(parts.length!==3)return {status:403,message:'Credenziali non valide.'};
 try{
  const jose=decodePart(parts[0]);const claim=decodePart(parts[1]);
  if(jose.alg!=='RS256'||typeof jose.kid!=='string'||!jose.kid||!claim||typeof claim!=='object')throw Error('claims');
  const now=Math.floor(Date.now()/1000);
  const validAudience=Array.isArray(claim.aud)?claim.aud.includes(aud):claim.aud===aud;
  const email=String(claim.email||'').toLowerCase().trim();
  if(claim.iss!==issuer||!validAudience||!Number.isFinite(claim.exp)||claim.exp<=now|| (claim.nbf!==undefined&&claim.nbf>now+30)||!email||!emails.has(email))throw Error('claim denied');
  const res=await fetch(issuer+'/cdn-cgi/access/certs',{headers:{'Accept':'application/json'}});
  if(!res.ok)throw Error('jwks unavailable');
  const jwks=await res.json();
  const jwk=Array.isArray(jwks.keys)?jwks.keys.find(k=>k.kid===jose.kid&&k.kty==='RSA'&&k.n&&k.e):null;
  if(!jwk)throw Error('kid');
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  const ok=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64url(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1]));
  if(!ok)throw Error('signature');
  return {status:200,email};
 }catch{return {status:403,message:'Accesso non autorizzato: identità o iscrizione non verificata.'}}
}


const route='/registro-docente/';
const enc=new TextEncoder(),dec=new TextDecoder();
const headers={'Cache-Control':'private, no-store, max-age=0','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
function json(status,body){return new Response(JSON.stringify(body),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}})}
function message(status,text){return new Response(text,{status,headers:{...headers,'Content-Type':'text/plain; charset=utf-8'}})}
function b64(a){let s='',v=new Uint8Array(a);for(let i=0;i<v.length;i+=16384)s+=String.fromCharCode(...v.subarray(i,i+16384));return btoa(s)}
const un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function encryptionKey(env){const raw=un(String(env.REGISTER_ENCRYPTION_KEY||''));if(raw.length!==32)throw Error('key configuration');return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])}
async function encrypt(payload,key,identity,revision){const iv=crypto.getRandomValues(new Uint8Array(12));const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(identity+':'+revision)},key,enc.encode(JSON.stringify(payload)));return JSON.stringify({iv:b64(iv),cipher:b64(cipher)})}
async function decrypt(payload,key,identity,revision){const p=JSON.parse(payload);return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(p.iv),additionalData:enc.encode(identity+':'+revision)},key,un(p.cipher))))}
function validate(o){return o&&typeof o==='object'&&!Array.isArray(o)&&Array.isArray(o.prep)&&o.prep.length<=20&&Array.isArray(o.lessons)&&o.lessons.length<=500&&o.lessons.every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&Array.isArray(x.hours)&&x.hours.length<=24&&x.hours.every(h=>h&&typeof h==='object'&&!Array.isArray(h)))}
export async function handlePrivateRegister(request,env){
 const auth=await authorized(request,env);
 if(auth.status!==200)return message(auth.status,auth.message);
 const path=new URL(request.url).pathname;
 if(path===route.slice(0,-1)||path===route||path===route+'index.html'){
  if(!['GET','HEAD'].includes(request.method))return message(405,'Metodo non consentito');
  const response=await env.ASSETS.fetch(new Request(new URL(route,request.url),{method:request.method}));
  const h=new Headers(response.headers);Object.entries(headers).forEach(([k,v])=>h.set(k,v));return new Response(response.body,{status:response.status,headers:h});
 }
 if(path!==route+'api/archive')return message(404,'Non trovato');
 if(!env.REGISTER_DB||!env.REGISTER_ENCRYPTION_KEY)return json(503,{error:'Archivio cloud non ancora configurato.'});
 if(request.method!=='GET'&&request.method!=='PUT')return json(405,{error:'Metodo non consentito.'});
 const id=auth.email;
 try{
  const key=await encryptionKey(env),db=env.REGISTER_DB;
  if(request.method==='GET'){
   const row=await db.prepare('SELECT revision, payload FROM teacher_archive WHERE owner = ?').bind(id).first();
   return json(200,{revision:row?.revision||0,data:row?await decrypt(row.payload,key,id,row.revision):null});
  }
  if(request.headers.get('Origin')!==new URL(request.url).origin||request.headers.get('Sec-Fetch-Site')==='cross-site')return json(403,{error:'Origine non autorizzata.'});
  if(!(request.headers.get('Content-Type')||'').startsWith('application/json'))return json(415,{error:'Formato non supportato.'});
  if(Number(request.headers.get('Content-Length')||0)>500000)return json(413,{error:'Archivio troppo grande.'});
  const reader=request.body?.getReader();if(!reader)return json(400,{error:'Corpo mancante.'});const chunks=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>500000){await reader.cancel();return json(413,{error:'Archivio troppo grande.'})}chunks.push(value)}const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
  let body;try{body=JSON.parse(dec.decode(bytes))}catch{return json(400,{error:'JSON non valido.'})}
  if(!Number.isSafeInteger(body?.revision)||body.revision<0||!validate(body.data))return json(422,{error:'Archivio non valido.'});
  const next=body.revision+1,payload=await encrypt(body.data,key,id,next);
  const statement=body.revision===0?db.prepare('INSERT OR IGNORE INTO teacher_archive (owner, revision, payload) VALUES (?, ?, ?)').bind(id,next,payload):db.prepare('UPDATE teacher_archive SET revision=?, payload=? WHERE owner=? AND revision=?').bind(next,payload,id,body.revision);
  const result=await statement.run();if(result.meta.changes!==1)return json(409,{error:'Archivio modificato da un altro dispositivo. Esporta la bozza prima di ricaricare.'});
  return json(200,{revision:next});
 }catch{return json(503,{error:'Archivio temporaneamente non disponibile. Nessun dato confermato come salvato.'})}
}
