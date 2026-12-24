// Prove del modulo PELAGOS con dati sintetici e database in memoria. Nessuna rete, nessun dato reale.
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {DatabaseSync} from 'node:sqlite';
import {handlePelagos,controllaTratti,valida,NOTICE_VERSION} from '../src/pelagos.js';import DATI from '../src/pelagos-questionari.js';
const O='https://pelagos.example.invalid';
export function creaD1(){const d=new DatabaseSync(':memory:');d.exec(readFileSync(new URL('../migrations/pelagos/0001_pelagos.sql',import.meta.url),'utf8'));
 return {raw:d,prepare(sql){let a=[];const q={bind(...x){a=x;return q},async first(){return d.prepare(sql).get(...a)??null},async all(){return{results:d.prepare(sql).all(...a)}},async run(){const r=d.prepare(sql).run(...a);return{meta:{changes:Number(r.changes)}}}};return q}}}
// Accesso della segreteria: gettone firmato davvero, chiavi servite da una fetch finta
const K=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk={...await crypto.subtle.exportKey('jwk',K.publicKey),kid:'prova'},b64=x=>Buffer.from(x).toString('base64url');
export async function gettone(email='segreteria@example.invalid',aud='aud-prova'){const h=b64(JSON.stringify({alg:'RS256',kid:'prova'}))+'.'+b64(JSON.stringify({iss:'https://pelagos-fictitious.cloudflareaccess.com',aud:[aud],email,exp:Math.floor(Date.now()/1000)+3600}));return h+'.'+b64(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',K.privateKey,new TextEncoder().encode(h))))}
export const ambiente=db=>({PELAGOS_ENABLED:'true',PELAGOS_PROVA:'true',PELAGOS_DB:db,CF_ACCESS_TEAM_DOMAIN:'https://pelagos-fictitious.cloudflareaccess.com',PELAGOS_ACCESS_AUD:'aud-prova',PELAGOS_ADMIN_EMAILS:'segreteria@example.invalid'});
const vera=globalThis.fetch;globalThis.fetch=async(u,i)=>String(u).endsWith('/cdn-cgi/access/certs')?new Response(JSON.stringify({keys:[jwk]})):vera(u,i);
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').pop())){
 let n=0;const ok=(t,v)=>{assert.ok(v,t);n++},db=creaD1(),env=ambiente(db),T=await gettone();
 const get=(p,e=env,h={})=>handlePelagos(new Request(O+p,{headers:h}),e),A={'Cf-Access-Jwt-Assertion':T};
 const form=(p,d,h={},e=env)=>handlePelagos(new Request(O+p,{method:'POST',headers:{Origin:O,'Content-Type':'application/x-www-form-urlencoded',...h},body:new URLSearchParams(d)}),e);
 const firma=(d,h={},e=env)=>handlePelagos(new Request(O+'/api/pelagos/firma',{method:'POST',headers:{Origin:O,'Content-Type':'application/json',...h},body:JSON.stringify(d)}),e);
 const uno=(s,...a)=>db.raw.prepare(s).get(...a),oggi=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
 // chiuso se non configurato
 ok('spento per impostazione predefinita',(await get('/pelagos/',{})).status===503&&(await firma({maggiorenne:true},{}, {})).status===503);
 ok('segreteria chiusa senza configurazione',(await get('/segreteria/pelagos/',{PELAGOS_ENABLED:'true'})).status===503);
 ok('segreteria chiusa senza accesso',(await get('/segreteria/pelagos/')).status===401);
 ok('gettone di un’altra persona rifiutato',(await get('/segreteria/pelagos/',env,{'Cf-Access-Jwt-Assertion':await gettone('altra@example.invalid')})).status===403);
 ok('gettone per un’altra applicazione rifiutato',(await get('/segreteria/pelagos/',env,{'Cf-Access-Jwt-Assertion':await gettone(undefined,'aud-soci')})).status===403);
 ok('gettone alterato rifiutato',(await get('/segreteria/pelagos/',env,{'Cf-Access-Jwt-Assertion':T.slice(0,-6)+'AAAAAA'})).status===403);
 ok('esportazioni chiuse senza accesso',(await get('/segreteria/pelagos/export/presenze.csv')).status===401);
 // tutte le pagine
 for(const q of DATI.questionari){const st=q.accesso==='riservato a chi conduce',r=await get((st?'/segreteria/pelagos/':'/pelagos/')+'questionari/'+q.id.toLowerCase()+'/',env,st?A:{}),t=await r.text();ok('pagina '+q.id,r.status===200&&q.sezioni.every(z=>z.voci.every(v=>t.includes('name="'+v.id+'"'))));if(st)ok('non pubblico '+q.id,(await get('/pelagos/questionari/'+q.id.toLowerCase()+'/')).status===404)}
 ok('intestazioni riservate',/no-store/.test((await get('/pelagos/firma/')).headers.get('cache-control'))&&/noindex/.test((await get('/pelagos/firma/')).headers.get('x-robots-tag')));
 // informativa e marchi
 const bozza=/^bozza/.test(NOTICE_VERSION),vero={...env,PELAGOS_PROVA:'false'},inf=await (await get('/pelagos/informativa/',{})).text();
 ok('informativa leggibile anche a modulo spento',/titolare del trattamento/.test(inf)&&/Garante/.test(inf)&&inf.includes('Versione '+NOTICE_VERSION));
 ok('nessun segnaposto nei testi',!/\[[A-Z][^\]]{12,}\]/.test(inf.replace(/<style[\s\S]*?<\/style>/,'')+(await (await get('/pelagos/firma/')).text()).replace(/<(style|script)[\s\S]*?<\/\1>/g,'')));
 ok('con informativa in bozza la produzione resta chiusa',!bozza||((await get('/pelagos/firma/',vero)).status===503&&(await firma({maggiorenne:true},{},vero)).status===503&&(await form('/pelagos/questionari/qi-1/',{codice:'AAAAAAAAAA',C1:'1'},{},vero)).status===503));
 ok('ambiente di prova riconoscibile',(await (await get('/pelagos/firma/')).text()).includes('Ambiente di prova')&&!(await (await get('/pelagos/informativa/',vero)).text()).includes('Ambiente di prova'));
 const loghi=[...inf.matchAll(/src="(\/assets\/pelagos\/[^"]+)"/g)].map(m=>m[1]);ok('sette marchi citati',new Set(loghi).size===7);
 for(const l of loghi){const b=readFileSync(new URL('..'+l,import.meta.url));ok('marchio presente '+l,b.length>2000&&b.subarray(1,4).toString()==='PNG')}
 const markup=await (await get('/pelagos/firma/')).text();
 ok('firma senza JavaScript non invia in URL',/id="firma" method="post" action="\/pelagos\/firma\/"/.test(markup)&&/id="invia" disabled/.test(markup));
 ok('POST di riserva non registra',(await form('/pelagos/firma/',[['nome','Sintetico']])).status===405);
 // incontro
 const nuovo=[['azione','crea'],['attivita','A1'],['titolo','Incontro di prova'],['modulo','M1'],['data',oggi],['ore','4'],['moduli','Q0'],['moduli','QI-1']];
 ok('crea incontro',(await form('/segreteria/pelagos/',nuovo,A)).status===303);ok('ID attività ripetuto rifiutato',(await form('/segreteria/pelagos/',nuovo,A)).status===409);
 ok('scrittura senza accesso rifiutata',(await form('/segreteria/pelagos/',nuovo)).status===401);ok('scrittura da altra origine rifiutata',(await form('/segreteria/pelagos/',nuovo,{...A,Origin:'https://altro.example'})).status===403);
 const s=uno('SELECT * FROM pelagos_sessions'),tr=[[[100,500],[300,300],[500,700],[800,400]]],P={codice:s.code,nome:'Persona',cognome:'Di prova <b>',momento:'entrata',maggiorenne:true,presa_visione:true,tratti:tr};
 ok('incontro in bozza: firma rifiutata',(await firma(P)).status===422);
 const stato=v=>form('/segreteria/pelagos/',{azione:'stato',id:s.id,valore:v},A);await stato('aperta');
 const r1=await firma(P);ok('firma accettata',r1.status===201);ok('ricevuta',/^[2-9A-Z]{10}$/.test((await r1.json()).ricevuta));
 ok('firma da altra origine rifiutata',(await firma(P,{Origin:'https://altro.example'})).status===403);
 ok('minorenni al foglio cartaceo',(await firma({...P,maggiorenne:false})).status===422);ok('senza informativa rifiutata',(await firma({...P,presa_visione:false})).status===422);
 ok('punto al posto della firma rifiutato',(await firma({...P,tratti:[[[5,5],[6,6]]]})).status===422);ok('codice sbagliato rifiutato',(await firma({...P,codice:'AAAAAAAAAA'})).status===422);
 ok('trappola per i bot',(await firma({...P,sito:'x'})).status===422);ok('tratti con orario o pressione rifiutati',controllaTratti([[[1,2,3],[400,500,6]]])===null);
 ok('alternativa accessibile',(await firma({...P,nome:'Altra',digitata:true,tratti:[]})).status===201);
 // convalida
 const usc=async p=>{await firma({...p,momento:'uscita'});return uno("SELECT * FROM pelagos_signatures WHERE moment='uscita' AND name=? ORDER BY signed_at DESC",p.nome)};
 const u=await usc(P),conv=(id,ore,pid='P1')=>form('/segreteria/pelagos/',{azione:'convalida',id,ore,pid},A);
 ok('ore oltre la durata rifiutate',(await conv(u.id,'5')).status===422);ok('entrata non convalidabile',(await conv(uno("SELECT id FROM pelagos_signatures WHERE moment='entrata'").id,'2')).status===422);
 ok('ore convalidate',(await conv(u.id,'3,5')).status===303&&uno('SELECT hours FROM pelagos_signatures WHERE id=?',u.id).hours===3.5);
 const u2=await usc(P);ok('stesse ore due volte rifiutate',(await conv(u2.id,'3')).status===409);
 const solo=await usc({...P,nome:'Senza entrata'});ok('uscita senza entrata rifiutata',(await conv(solo.id,'2','P9')).status===422);
 db.raw.prepare("UPDATE pelagos_signatures SET surname='Manomesso' WHERE id=?").run(solo.id);const det=await(await get('/segreteria/pelagos/incontro/'+s.id,env,A)).text();
 ok('manomissione segnalata',det.includes('ALTERATA'));ok('nomi neutralizzati nella pagina',det.includes('&lt;b&gt;')&&!det.includes('<b>'));ok('firma ripetuta segnalata',det.includes('Firma ripetuta'));
 // questionari
 const Q1=DATI.questionari.find(q=>q.id==='QI-1');const inv=(d,id='qi-1')=>form('/pelagos/questionari/'+id+'/',d);
 ok('risposte salvate',(await inv([['codice',s.code],['C1','4'],['P2','0'],['P2','3'],['C4','=1+1']])).status===201);
 const an=JSON.parse(uno("SELECT answers FROM pelagos_answers WHERE form='QI-1'").answers);ok('risposte leggibili',an.C1==='5 – Del tutto'&&an.P2.length===2);
 ok('questionario vuoto rifiutato',(await inv({codice:s.code})).status===422);ok('questionario non previsto rifiutato',(await inv({codice:s.code,V3:'x'},'qv')).status===422);
 ok('scelta inesistente rifiutata',valida(Q1,new URLSearchParams('C1=99'))===null);ok('altra origine rifiutata',(await handlePelagos(new Request(O+'/pelagos/questionari/qi-1/',{method:'POST',headers:{Origin:'null','Content-Type':'application/x-www-form-urlencoded'},body:'C1=1'}),env)).status===403);
 const pc=(await(await get('/pelagos/questionari/q0/')).text()).match(/name="PERC" value="([2-9A-Z]{8})"/)[1];await inv({codice:s.code,S1:'2',PERC:pc},'q0');ok('codice di percorso conservato',JSON.parse(uno("SELECT answers FROM pelagos_answers WHERE form='Q0'").answers).PERC===pc);
 ok('nessun legame fra risposte e firme',!db.raw.prepare('PRAGMA table_info(pelagos_answers)').all().some(c=>/name|session|sign|time|_at|ip/.test(c.name)&&c.name!=='activity_id'));
 // esportazioni
 const pr=await(await get('/segreteria/pelagos/export/presenze.csv',env,A)).text();ok('presenze pronte per gli attestati',pr.includes('"P1";"A1";"3,5"')&&!pr.includes('Persona'));
 const ri=await(await get('/segreteria/pelagos/export/risposte.csv',env,A)).text();ok('formule disattivate',ri.includes('"\'=1+1"'));ok('nessun nome fra le risposte',!ri.includes('Persona'));
 await stato('questionari');ok('firme chiuse, questionari aperti',(await firma(P)).status===422&&(await inv({codice:s.code,C1:'1'})).status===201);
 await stato('chiusa');ok('tutto chiuso',(await inv({codice:s.code,C1:'1'})).status===422);
 await form('/segreteria/pelagos/',{azione:'cancella',id:u.id},A);ok('tratto cancellabile, ore conservate',uno('SELECT strokes,hours FROM pelagos_signatures WHERE id=?',u.id).strokes===null&&uno('SELECT hours FROM pelagos_signatures WHERE id=?',u.id).hours===3.5);
 ok('operazioni tracciate',uno('SELECT COUNT(*) n FROM pelagos_audit').n>=7);
 console.log(`PELAGOS: ${n} prove superate (accessi, firme, convalida ore, questionari, esportazioni).`);
}
