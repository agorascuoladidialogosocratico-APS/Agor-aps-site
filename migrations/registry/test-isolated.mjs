import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {handleRegistry} from '../../src/registry.js';
const tmp=await mkdtemp('/tmp/agora-synthetic-');
const db=new DatabaseSync(tmp+'/working.db');
db.exec(await readFile(new URL('./0001_registry.sql',import.meta.url),'utf8'));
const prep=(sql,args=[])=>({sql,args,bind(...x){return prep(sql,x)},all:async()=>({results:db.prepare(sql).all(...args)}),first:async()=>db.prepare(sql).get(...args),run:async()=>({success:true,meta:{changes:Number(db.prepare(sql).run(...args).changes)}})});
const d1={prepare:prep,async batch(ops){
 db.exec('BEGIN');try{const results=[];for(const op of ops)results.push(/^SELECT /.test(op.sql)?{...await op.all(),success:true}:await op.run());db.exec('COMMIT');return results;}catch(e){db.exec('ROLLBACK');throw e;}
}};
const issuer='https://qa-only.cloudflareaccess.com',email='admin@example.invalid',aud='qa-only',origin='https://qa.example.invalid';
const {privateKey, publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const pub={...publicKey.export({format:'jwk'}),kid:'qa-test'};
const encode=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
function jwt(user){
 const value=encode({alg:'RS256',kid:pub.kid})+'.'+encode({aud:[aud],email:user,iss:issuer,exp:Math.floor(Date.now()/1000)+3600});
 return value+'.'+sign('sha256',Buffer.from(value),privateKey).toString('base64url');
}
const origFetch=globalThis.fetch;
globalThis.fetch=async (url)=>{assert.equal(url,issuer+'/cdn-cgi/access/certs');return Response.json({keys:[pub]});};
const secretary='office@example.invalid',presidency='presidency@example.invalid';
const env={AGORA_QR_RATE_LIMITER:{limit:async()=>({success:true})},AGORA_REGISTRY_SECRETARY_EMAILS:secretary,AGORA_REGISTRY_PRESIDENCY_EMAILS:presidency,CF_ACCESS_TEAM_DOMAIN:issuer,AGORA_REGISTRY_ACCESS_AUD:aud,AGORA_REGISTRY_ADMIN_EMAILS:email,AGORA_REGISTRY_ENABLED:'true',AGORA_REGISTRY_DB:d1};
const admin='/segreteria/registro-soci/',exportAt='/api/tessere/admin/export',verifyAt='/api/tessere/verifica',year=new Date().getUTCFullYear(),today=new Date().toISOString().slice(0,10);
async function run(path,{fields,who=email,context=env}={}){
 const headers={'CF-Connecting-IP':'192.0.2.1'};if(who)headers['Cf-Access-Jwt-Assertion']=jwt(who);
 if(fields)Object.assign(headers,{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'});
 return handleRegistry(new Request(origin+path,{headers,...(fields?{method:'POST',body:new URLSearchParams(fields)}:{})}),context);
}
const checks=[];
const check=(label)=>{checks.push(label);console.log('PASS',label)};
try{
 assert.equal((await run(admin,{who:null})).status,401);
 assert.equal((await run(admin,{who:'not-authorized@example.invalid'})).status,403);
 assert.equal((await run(admin,{context:{...env,AGORA_REGISTRY_ENABLED:'false'}})).status,503);
 assert.equal((await run(admin)).status,200);check('Accesso autorizzato, negato e flag di chiusura');
 const officeView=await (await run(admin,{who:secretary})).text();
 assert.match(officeView,/Registra da verificare/);
 assert.doesNotMatch(officeView,/Esporta archivio JSON|Conferma ammissione/);
 assert.equal((await run(exportAt,{who:secretary})).status,403);
 assert.equal((await run(exportAt,{who:presidency})).status,403);
 assert.equal((await run(admin,{who:secretary,context:{...env,AGORA_REGISTRY_PRESIDENCY_EMAILS:secretary}})).status,503);
 const fields={action:'add',name:'Socio',surname:'Fittizio',code:'QA-001'};
 assert.equal((await run(admin,{fields,who:presidency})).status,403);
 assert.equal((await run(admin,{fields,who:secretary})).status,303);
 assert.equal((await run(admin,{fields:{...fields,code:'qa-001'}})).status,409);
 const {id}=db.prepare('SELECT id FROM registry_members WHERE code=?').get('QA-001');
 const issue={action:'issue',id,year,cardCode:'QA-TEST-1'};
 assert.equal((await run(admin,{fields:issue})).status,409);
 const admit={action:'admit',id,date:today,ref:'QA delibera fittizia'};
 assert.equal((await run(admin,{fields:admit,who:secretary})).status,403);
 assert.equal((await run(admin,{fields:admit,who:presidency})).status,303);check('Registrazione, doppione ed ammissione separati');
 assert.equal((await run(admin,{fields:issue,who:secretary})).status,403);
 const result=await run(admin,{fields:issue,who:presidency});assert.equal(result.status,201);
 const token=(await result.text()).match(/\/tessere\/#([a-f0-9]{64})/)?.[1];assert.match(token,/^[a-f0-9]{64}$/);
 const verify=async token=>{const x=await run(verifyAt,{fields:{token},who:null});assert.equal(x.status,200);assert.match(x.headers.get('cache-control'),/no-store/);return x.json()};
 const card=db.prepare('SELECT * FROM registry_cards').get();
 assert.notEqual(card.token_hash,token);
 assert.deepEqual(await verify(token),{status:'valida'});check('Emissione e verifica pubblica priva di dati personali');
 await backup(db,tmp+'/backup.db');
 assert.equal((await run(admin,{fields:{action:'revoke',id:card.id,ref:'QA revoca fittizia'}})).status,303);
 assert.deepEqual(await verify(token),{status:'non valida'});
 const next=await run(admin,{fields:{...issue,cardCode:'QA-TEST-2',year:year+1}});assert.equal(next.status,201);
 const token2=(await next.text()).match(/\/tessere\/#([a-f0-9]{64})/)?.[1];
 assert.deepEqual(await verify(token2),{status:'non ancora valida'});
 assert.equal((await run(admin,{fields:{action:'cease',id,date:today,ref:'QA cessazione fittizia'}})).status,303);
 assert.deepEqual(await verify(token2),{status:'non valida'});check('Revoca, rinnovo futuro, cessazione');
 const out=await run(exportAt);assert.equal(out.status,200);
 const data=await out.json();assert.equal(data.members.length,1);assert.equal(data.cards.length,2);
 assert.equal(data.cards.some(c=>Object.hasOwn(c,'token_hash')),false);
 assert.equal(db.prepare("SELECT count(*) AS n FROM registry_audit WHERE operation='exported'").get().n,1);
 const limited=await run(exportAt,{who:secretary,context:{...env,AGORA_REGISTRY_EXPORT_EMAILS:secretary}});
 assert.equal(limited.status,200);
 assert.equal(db.prepare("SELECT count(*) AS n FROM registry_audit WHERE operation='exported'").get().n,2);
 check('Export riservato, delega esplicita e audit obbligatorio');
 const snap=new DatabaseSync(tmp+'/backup.db',{readOnly:true});
 await backup(snap,tmp+'/restored.db');snap.close();
 const recovered=new DatabaseSync(tmp+'/restored.db',{readOnly:true});
 assert.equal(recovered.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
 assert.deepEqual(recovered.prepare('PRAGMA foreign_key_check').all(),[]);
 assert.equal(recovered.prepare('SELECT status FROM registry_members').get().status,'active');
 assert.equal(recovered.prepare('SELECT count(*) AS n FROM registry_cards').get().n,1);
 assert.equal(recovered.prepare('SELECT revoked_at FROM registry_cards').get().revoked_at,null);
 assert.equal(recovered.prepare('SELECT count(*) AS n FROM registry_audit').get().n,3);
 recovered.close();check('Backup SQLite e ripristino in una copia separata');
 console.log('FINAL',checks.length,'gruppi superati, dati sintetici, nessuna rete o produzione; adapter D1 su SQLite, non Cloudflare Time Travel.');
}finally{globalThis.fetch=origFetch;db.close();await rm(tmp,{recursive:true,force:true});}
