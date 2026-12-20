import assert from 'node:assert/strict';
import {stages} from '../progetti/odisseo-philosophorum/sette-sassolini/leggi/stage-map.mjs';
import {links} from '../progetti/odisseo-philosophorum/sette-sassolini/leggi/links.mjs';
import {plates} from '../progetti/odisseo-philosophorum/sette-sassolini/leggi/plates.mjs';
import {editions,spreadPath} from '../progetti/odisseo-philosophorum/sette-sassolini/leggi/editions.mjs';
import {readFile,stat} from 'node:fs/promises';
const root=new URL('../progetti/odisseo-philosophorum/sette-sassolini/',import.meta.url);
assert.deepEqual(stages.filter(s=>/^0/.test(s.path||'')).map(s=>s.page.en),[34,68,102,136,170,204,238]);
assert.equal(plates.length,128);
assert.equal(new Set(plates.map(p=>p.page)).size,128);
assert.ok(plates.every(p=>p.page%2===1&&p.facing===p.page-1&&p.title.it&&p.title.en));
for (const stage of stages.filter(s=>s.path)) {
 const html=await readFile(new URL(stage.path+'index.html',root),'utf8');
 assert.ok(html.includes('data-book-return href="../leggi/?lang=it&amp;p='+stage.activityPage+'"'));
}
const hub=await readFile(new URL('index.html',root),'utf8');
assert.ok(hub.includes('href="leggi/">Sfoglia il libro'));
for(const lang of Object.keys(editions)){
 assert.equal(links[lang][1].filter(l=>l.page).length,8);
 const first=new URL('leggi/'+spreadPath(lang,1),root);
 const last=new URL('leggi/'+spreadPath(lang,276),root);
 // npm test can run alone, before package build generates the static data.
 if(await stat(first).catch(()=>null)){
  assert.equal((await readFile(first)).subarray(0,5).toString(),'%PDF-');
  assert.equal((await readFile(last)).subarray(0,5).toString(),'%PDF-');
 }
}
console.log('Odisseo book: 128 facing-page links, 9 activity backlinks and static assets passed');
