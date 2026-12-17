import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildOdisseo, ODISSEO_PATH} from './odisseo-pages.mjs';
const read=p=>readFileSync(p,'utf8');
const data=JSON.parse(read('content/odisseo.json'));
const releases=data.episodes.filter(x=>x.status==='pubblicata');
const full=rel=>ODISSEO_PATH+'puntate/'+String(rel.number).padStart(2,'0')+'-'+rel.slug+'/';
const hub=read(ODISSEO_PATH.slice(1)+'index.html');
const sitemap=read('sitemap.xml');
const credit='Logo di Odisseo Philosophorum disegnato dalla partecipante Giada Mantini.';
assert.ok(hub.includes('<figcaption>'+credit+'</figcaption>'));
assert.ok(hub.includes('id="puntate"'));
for(const ep of releases){
 const route=full(ep), page=read(route.slice(1)+'index.html');
 assert.ok(hub.includes('href="'+route+'"'));
 assert.equal(sitemap.split('<loc>https://agora-scuoladidialogosocraticoecittadinanzattiva.site'+route+'</loc>').length,2);
 assert.ok(page.includes('<figcaption>'+credit+'</figcaption>'));
 assert.ok(page.includes('href="'+ODISSEO_PATH+'#puntate"'));
 assert.ok(page.includes('id="trascrizione"'));
 assert.ok(page.includes('datetime="'+ep.publishedAt+'"'));
 assert.match(page, /"@type":"PodcastEpisode"/);
 assert.match(page, /"@type":"VideoObject"/);
 assert.doesNotMatch(page, /<iframe|data-od-player|data-od-activate/i);
 assert.ok(page.includes("informativa di Spotify"));
 assert.ok(page.includes('/assets/agora-cookie.js?v='));
 if (ep.transcript) assert.ok(page.includes('href="'+ep.transcript+'" download'));
 else {
   assert.equal(ep.transcriptStatus,'non_disponibile');
   assert.ok(page.includes('La trascrizione non è al momento disponibile.'));
   assert.doesNotMatch(page,/href="null"|Apri la trascrizione integrale/);
 }
}
const escape=s=>String(s).replaceAll('<','&lt;').replaceAll('>','&gt;');
const make=(value)=>buildOdisseo({data:value,e:escape,base:'https://example.test',renderPage:(_,__,___,____,body)=>body,institutional:''});
const example={...releases[0],number:999,slug:'non-pubblicare',title:'Non pubblicare questo titolo',status:'bozza',publishedAt:null};
const schedule={...example,number:1000,slug:'non-programmare',status:'programmata',scheduledAt:'2030-01-01T10:00:00+01:00'};
const extra=make({...data,episodes:[...data.episodes,example,schedule]});
assert.equal(Object.keys(extra).length,releases.length+1);
assert.ok(!Object.values(extra).some(html=>html.includes(example.title)));
assert.throws(()=>make({...data,episodes:[...data.episodes,releases[0]]}),/duplicato/);
assert.throws(()=>make({...data,episodes:[...data.episodes,{...schedule,publishedAt:schedule.scheduledAt}]}),/incoerente/);
console.log('Odisseo: credito esatto, archivio, canonical/sitemap, schede, trascrizione, nessun embed automatico, bozze/programmazioni escluse e duplicati respinti.');
