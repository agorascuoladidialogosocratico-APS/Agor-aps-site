/* Local-only proof. Synthetic identities, ephemeral DB, no production requests. */
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import {handleRegistry} from '../../src/registry.js';
const {chromium}=await import(process.env.IMAGO_PLAYWRIGHT_MODULE||'playwright');
const db=new DatabaseSync(':memory:');
db.exec(await readFile(new URL('./0001_registry.sql',import.meta.url),'utf8'));
const prep=(sql,args=[])=>({sql,args,bind(...x){return prep(sql,x)},all:async()=>({results:db.prepare(sql).all(...args)}),first:async()=>db.prepare(sql).get(...args),run:async()=>({success:true,meta:{changes:Number(db.prepare(sql).run(...args).changes)}})});
const d1={prepare:prep,async batch(ops){
 db.exec('BEGIN');try{const results=[];for(const op of ops)results.push(/^SELECT /.test(op.sql)?{...await op.all(),success:true}:await op.run());db.exec('COMMIT');return results;}catch(e){db.exec('ROLLBACK');throw e;}
}};
const issuer='https://qa-only.cloudflareaccess.com',aud='browser-qa-only';
const people={admin:'admin@example.invalid',office:'office@example.invalid',delegate:'delegate@example.invalid',presidency:'president@example.invalid',outsider:'outsider@example.invalid'};
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const pub={...publicKey.export({format:'jwk'}),kid:'browser-qa'};
const b64=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
function jwt(email){
 const value=b64({alg:'RS256',kid:pub.kid})+'.'+b64({aud:[aud],email,iss:issuer,exp:Math.floor(Date.now()/1000)+3600});
 return value+'.'+sign('sha256',Buffer.from(value),privateKey).toString('base64url');
}
const originalFetch=globalThis.fetch;
globalThis.fetch=async url=>{
 assert.equal(url,issuer+'/cdn-cgi/access/certs');
 return Response.json({keys:[pub]});
};
const maxCalls=3;
let calls=0;
const env={AGORA_QR_RATE_LIMITER:{limit:async()=>({success:++calls<=maxCalls})},
 AGORA_REGISTRY_DB:d1,AGORA_REGISTRY_ENABLED:'true',CF_ACCESS_TEAM_DOMAIN:issuer,AGORA_REGISTRY_ACCESS_AUD:aud,
 AGORA_REGISTRY_ADMIN_EMAILS:people.admin,AGORA_REGISTRY_PRESIDENCY_EMAILS:people.presidency,AGORA_REGISTRY_SECRETARY_EMAILS:[people.office,people.delegate].join(','),AGORA_REGISTRY_EXPORT_EMAILS:people.delegate};
const assets=new Map([
 ['/assets/vendor/agora-qrcode.min.js',['application/javascript',await readFile(new URL('../../assets/vendor/agora-qrcode.min.js',import.meta.url))]],
 ['/assets/agora_icon.png',['image/png',await readFile(new URL('../../assets/agora_icon.png',import.meta.url))]]
]);
const admin='/segreteria/registro-soci/',publicPath='/tessere/',exportPath='/api/tessere/admin/export';
let origin;
const server=createServer(async (req,res)=>{
 try{
  const path=new URL(req.url,origin).pathname;
  if(assets.has(path)){const [mime,bytes]=assets.get(path);res.writeHead(200,{'Content-Type':mime});res.end(bytes);return;}
  if(![admin,publicPath,exportPath,'/api/tessere/verifica'].includes(path)){res.writeHead(404);res.end();return;}
  const cookie=(req.headers.cookie||'').match(/(?:^|; *)imagoQa=(admin|office|delegate|presidency|outsider)(?:;|$)/)?.[1];
  const headers=new Headers(req.headers);
  headers.delete('Cf-Access-Jwt-Assertion');
  headers.set('CF-Connecting-IP','192.0.2.1');
  if(cookie)headers.set('Cf-Access-Jwt-Assertion',jwt(people[cookie]));
  const parts=[];for await(const chunk of req)parts.push(chunk);
  const out=await handleRegistry(new Request(origin+req.url,{method:req.method,headers,...(parts.length?{body:Buffer.concat(parts)}:{})}),env);
  res.writeHead(out.status,Object.fromEntries(out.headers));res.end(Buffer.from(await out.arrayBuffer()));
 }catch(e){res.writeHead(500);res.end(String(e));}
});
await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});
origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch(process.env.IMAGO_CHROMIUM_PATH?{executablePath:process.env.IMAGO_CHROMIUM_PATH, args:['--disable-dev-shm-usage']}:{});
const year=new Date().getUTCFullYear(),today=new Date().toISOString().slice(0,10);
async function profile(which,options={}){
 const c=await browser.newContext(options);
 await c.route('**/*',req=>new URL(req.request().url()).origin===origin?req.continue():req.abort());
 if(which)await c.addCookies([{name:'imagoQa',value:which,url:origin}]);
 const page=await c.newPage();page.setDefaultTimeout(6000);page.on('response',r=>{if(process.env.IMAGO_QA_DEBUG&&r.request().isNavigationRequest())console.log('NAV',r.status(),r.request().method(),new URL(r.url()).pathname);});return page;
}
const waitText=(page,role,name)=>page.getByRole(role,{name,exact:true}).waitFor();
const click=(page,name)=>page.getByRole('button',{name,exact:true}).click();
const fill=(page,name,value)=>page.getByLabel(name,{exact:true}).fill(String(value));
try{
 const visual=process.env.IMAGO_QA_OUTPUT;
 if(visual) await mkdir(visual,{recursive:true});
 const anonymous=await profile(null,{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 assert.equal((await anonymous.goto(origin+admin)).status(),401);
 await waitText(anonymous,'heading','Accesso riservato');
 assert.equal((await anonymous.goto(origin+exportPath)).status(),401);
 const outsider=await profile('outsider');
 assert.equal((await outsider.goto(origin+admin)).status(),403);
 assert.equal((await outsider.goto(origin+exportPath)).status(),403);
 const office=await profile('office',{viewport:{width:390,height:844}});
 assert.equal((await office.goto(origin+admin)).status(),200);
 assert.equal(await office.getByRole('link',{name:/esporta/i}).count(),0);
 await fill(office,'Nome','Persona'); await fill(office,'Cognome','Fittizia');await fill(office,'Codice socio stabile','QA-BROWSER-001');
 await click(office,'Registra da verificare');
 await office.getByText('Persona Fittizia',{exact:true}).waitFor().catch(async e=>{if(process.env.IMAGO_QA_DEBUG)console.log(await office.locator('main').innerText());throw e;});
 assert.equal(await office.getByRole('button',{name:'Conferma ammissione'}).count(),0);
 if(visual)await office.screenshot({path:visual+'/01-segreteria-mobile.png',fullPage:true});
 assert.equal((await office.goto(origin+exportPath)).status(),403);
 const presidency=await profile('presidency');
 assert.equal((await presidency.goto(origin+admin)).status(),200);
 assert.equal(await presidency.getByRole('button',{name:'Registra da verificare',exact:true}).count(),0);
 assert.equal(await presidency.getByRole('link',{name:/esporta/i}).count(),0);
 assert.equal((await presidency.goto(origin+exportPath)).status(),403);
 await presidency.goto(origin+admin);
 await fill(presidency,'Data ammissione',today);await fill(presidency,'Riferimento delibera','Verbale QA fittizio');
 await click(presidency,'Conferma ammissione');
 await presidency.getByRole('button',{name:'Emetti tessera'}).waitFor();
 await fill(presidency,'Anno',year);await fill(presidency,'Codice tessera','QA-CARD-001');
 await click(presidency,'Emetti tessera');await waitText(presidency,'heading','Tessera emessa.');
 const verification=new URL(await presidency.getByRole('link',{name:'Apri verifica'}).getAttribute('href'));
 assert.match(verification.hash,/^#[a-f0-9]{64}$/);
 const saveQr=presidency.getByRole('link',{name:'Salva QR PNG'});
 await presidency.getByText('PNG pronto per il download.',{exact:true}).waitFor();
 const [qr]=await Promise.all([presidency.waitForEvent('download'),saveQr.click()]);
 assert.equal(qr.suggestedFilename(),'agora-qr.png');
 const png=await readFile(await qr.path());assert.equal(png.subarray(1,4).toString(),'PNG');
 assert.equal(png.readUInt32BE(16),640);assert.equal(png.readUInt32BE(20),640);
 if(process.env.IMAGO_SHARP_MODULE&&process.env.IMAGO_JSQR_MODULE){
  const {default:sharp}=await import(process.env.IMAGO_SHARP_MODULE);
  const {default:decode}=await import(process.env.IMAGO_JSQR_MODULE);
  for(const size of [640,320,192]){
   const {data,info}=await sharp(png).resize(size,size).ensureAlpha().raw().toBuffer({resolveWithObject:true});
   const decoded=decode(new Uint8ClampedArray(data),info.width,info.height);
   assert.equal(decoded?.data,verification.href, 'QR payload must match generated verification URL');
  }
  console.log('PASS Downloaded PNG decoded at 640, 320 and 192 px');
 }
 if(visual){await qr.saveAs(visual+'/02-qr-sintetico.png');await presidency.screenshot({path:visual+'/02-emissione.png',fullPage:true});}
 await anonymous.goto(origin+publicPath+verification.hash);
 await anonymous.getByText('Esito: valida',{exact:true}).waitFor();
 assert.equal(await anonymous.getByRole('img',{name:'Logo Agorà'}).evaluate(img=>img.complete && img.naturalWidth===96),true);
 assert.equal(await anonymous.getByRole('textbox',{name:'Codice di verifica'}).getAttribute('autocapitalize'),'off');
 assert.equal(new URL(anonymous.url()).hash,'');
 assert.equal(await anonymous.getByText('Persona Fittizia',{exact:true}).count(),0);
 if(visual)await anonymous.screenshot({path:visual+'/03-verifica-mobile.png',fullPage:true});
 await presidency.goto(origin+admin);
 await fill(presidency,'Motivazione','Revoca QA');await click(presidency,'Revoca tessera');
 await anonymous.goto(origin+publicPath+verification.hash);await anonymous.getByText('Esito: non valida',{exact:true}).waitFor();
 await click(anonymous,'Verifica tessera');await anonymous.getByText('Esito: non valida',{exact:true}).waitFor();
 await click(anonymous,'Verifica tessera');await anonymous.getByText('Esito: troppe richieste: riprova tra un minuto',{exact:true}).waitFor();
 const superAdmin=await profile('admin');
 await superAdmin.goto(origin+admin);
 const exportDownload=superAdmin.waitForEvent('download');await superAdmin.getByRole('link',{name:/Esporta archivio JSON/}).click();
 const saved=JSON.parse(await readFile(await (await exportDownload).path(),'utf8'));
 assert.equal(saved.members.length,1);assert.equal(saved.cards.length,1);assert.equal('token_hash' in saved.cards[0],false);
 assert.equal(db.prepare("SELECT count(*) AS n FROM registry_audit WHERE operation='exported'").get().n,1);
 const delegated=await profile('delegate');
 assert.equal((await delegated.goto(origin+admin)).status(),200);
 assert.equal(await delegated.getByRole('button',{name:'Emetti tessera',exact:true}).count(),0);
 assert.equal(await delegated.getByRole('button',{name:'Revoca tessera',exact:true}).count(),0);
 const [delegatedExport]=await Promise.all([delegated.waitForEvent('download'),delegated.getByRole('link',{name:/Esporta archivio JSON/}).click()]);
 const exported=JSON.parse(await readFile(await delegatedExport.path(),'utf8'));
 assert.equal('token_hash' in exported.cards[0],false);
 const auditActors=db.prepare("SELECT actor FROM registry_audit WHERE operation='exported' ORDER BY actor").all().map(row=>row.actor);
 assert.deepEqual(auditActors,[people.admin,people.delegate]);
 // Revoking this synthetic delegation must apply on the next request, without a new login.
 env.AGORA_REGISTRY_EXPORT_EMAILS='';
 assert.equal((await delegated.goto(origin+exportPath)).status(),403);
 assert.equal((await delegated.goto(origin+admin)).status(),200);
 assert.equal(await delegated.getByRole('link',{name:/esporta/i}).count(),0);
 // Conflicting assignments are a configuration error, never a privilege union.
 env.AGORA_REGISTRY_PRESIDENCY_EMAILS=[people.presidency,people.office].join(',');
 assert.equal((await office.goto(origin+admin)).status(),503);
 assert.equal((await superAdmin.goto(origin+exportPath)).status(),503);
 assert.equal(db.prepare("SELECT count(*) AS n FROM registry_audit WHERE operation='exported'").get().n,2);
 console.log('PASS Ruoli: visitatore e utente non abilitato negati, Presidenza senza export, delega individuale con audit e revoca immediata, conflitto ruoli negato.');
 console.log('PASS Chromium locale: profili, ammissione, tessera, PNG reale, verifica mobile, revoca, limite QR, export e audit.');
}finally{
 await browser.close(); await new Promise(resolve=>server.close(resolve));db.close();globalThis.fetch=originalFetch;
}
