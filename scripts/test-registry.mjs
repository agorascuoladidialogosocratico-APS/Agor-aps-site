import assert from 'node:assert/strict';
import {handleRegistry,currentStatus,exportRegistry} from '../src/registry.js';
const origin='https://agora-scuoladidialogosocraticoecittadinanzattiva.site';
const row={year:2026,expires_on:'2026-12-31',member_status:'active',revoked_at:null};
assert.equal(currentStatus(null,'2026-12-10'),'non riconosciuta');
assert.equal(currentStatus(row,'2026-12-10'),'valida');
assert.equal(currentStatus({...row,revoked_at:'2026-12-01'},'2026-12-10'),'non valida');
assert.equal(currentStatus({...row,member_status:'ceased'},'2026-12-10'),'non valida');
assert.equal(currentStatus(row,'2027-01-01'),'scaduta');
assert.equal(currentStatus({...row,year:2027,expires_on:'2027-12-31'},'2026-12-10'),'non ancora valida');
const request=(path,init)=>new Request(origin+path,init);
const post=(token,from=origin)=>request('/api/tessere/verifica',{method:'POST',headers:{Origin:from,'CF-Connecting-IP':'192.0.2.2','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({token})});
const token='a'.repeat(64);
const publicPage=await handleRegistry(request('/tessere/'),{});
assert.equal(publicPage.status,200);
assert.match(publicPage.headers.get('cache-control'),/no-store/);
const markup=await publicPage.text();
assert.match(markup,/Autenticità della tessera/);
assert.match(markup,/<form id="check" method="post" action="\/api\/tessere\/verifica">/);
assert.match(markup,/<input id="token" name="token" disabled/);
assert.match(markup,/<button disabled>Verifica tessera/);
assert.equal((await handleRegistry(request('/segreteria/registro-soci/'),{})).status,503);
assert.equal((await handleRegistry(request('/api/tessere/admin/export'),{})).status,503);
assert.equal((await handleRegistry(post(token),{})).status,503);

const auth={CF_ACCESS_TEAM_DOMAIN:'https://agora.cloudflareaccess.com',AGORA_REGISTRY_ACCESS_AUD:'admin-audience',AGORA_REGISTRY_ADMIN_EMAILS:'admin@example.invalid'};
assert.equal((await handleRegistry(request('/segreteria/registro-soci/'),auth)).status,401);
assert.equal((await handleRegistry(request('/api/tessere/admin/export',{headers:{'Cf-Access-Jwt-Assertion':'a.b.c'}}),auth)).status,403);
const year=new Date().getUTCFullYear();
let bound;
const DB={prepare(sql){assert.match(sql,/WHERE c.token_hash=\?/);return{bind(h){bound=h;return{first:async()=>({year,expires_on:year+'-12-31',member_status:'active',revoked_at:null,name:'NON DIVULGARE',email:'private@example.invalid'})}}}}};
const rateOk={limit:async ({key})=>{assert.equal(key,'qr:192.0.2.2');return {success:true}}};
const qrEnv={AGORA_REGISTRY_ENABLED:'true',AGORA_REGISTRY_DB:DB,AGORA_QR_RATE_LIMITER:rateOk};
assert.equal((await handleRegistry(post('invalid'),qrEnv)).status,400);
assert.equal((await handleRegistry(post(token,'https://wrong-origin.example'),qrEnv)).status,403);
const closed={...qrEnv,AGORA_REGISTRY_DB:{prepare(){assert.fail('Denied request must not query D1')}}};
assert.equal((await handleRegistry(post(token),{...closed,AGORA_QR_RATE_LIMITER:undefined})).status,503);
assert.equal((await handleRegistry(post(token),{...closed,AGORA_QR_RATE_LIMITER:{limit:async()=>{throw Error('offline')}}})).status,503);
const throttled=await handleRegistry(post(token),{...closed,AGORA_QR_RATE_LIMITER:{limit:async()=>({success:false})}});
assert.equal(throttled.status,429);
assert.equal(throttled.headers.get('Retry-After'),'60');
const live=await handleRegistry(post(token),qrEnv);
assert.equal(live.status,200);
assert.deepEqual(await live.json(),{status:'valida'});
assert.match(bound,/^[0-9a-f]{64}$/);assert.notEqual(bound,token);
console.log('Registro tessere: stati, accessi fail-closed, origine, hash e minimizzazione verificati.');

const operator='operator@example.invalid';
const dbForExport=success=>({
 prepare(sql){return {sql,bind(...args){return {sql,args}}}},
 async batch(ops){
  assert.equal(ops.length,4);
  assert.match(ops[0].sql,/registry_members/);
  assert.doesNotMatch(ops[1].sql,/token_hash/);
  assert.match(ops[3].sql,/INSERT INTO registry_audit/);
  assert.deepEqual(ops[3].args.slice(0,4),['registry','membership','exported',operator]);
  return [...ops.slice(0,3).map(()=>({success:true,results:[]})),{success,meta:{changes:success?1:0}}];
 }
});
const exported=await exportRegistry(dbForExport(true),operator);
assert.match(exported.headers.get('cache-control'),/no-store/);
assert.deepEqual(await exported.json(),{members:[],cards:[],audit:[]});
await assert.rejects(exportRegistry(dbForExport(false),operator),/Export unavailable/);
console.log('Verificati blocco prima dell’avvio JavaScript e audit obbligatorio per l’esportazione.');
