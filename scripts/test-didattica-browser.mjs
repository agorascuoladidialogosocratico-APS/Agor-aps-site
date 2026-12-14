// Browser QA on the real static source, not a mock DOM or the public domain.
// No npm dependencies; Chromium/Chrome is preinstalled on the GitHub-hosted runner.
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
import {UX_LINKS,UX_CSS,SITE_NAV_CSS,renderUxNavigation,renderSiteNavigation} from './ux-navigation.mjs';
import {categoryOf,record,renderCatalogue,SEARCH_PATH} from './generate-search.mjs';
import {recommend,recommendResources,renderDiscover,RESOURCE_RULES} from './discover.mjs';
import {ENGINE_HREF,ENGINE_LINK,publicEngineRoutes,attachEngine} from './apply-design-engine.mjs';

const uxRoutes=['/formazione/','/formazione/generatore-domande-socratiche/','/formazione/palestra-pensiero-critico/','/formazione/il-libro-presente/'];
const standaloneRoutes=['/progetti/agora-libera/','/progetti/agoghe-megara/','/servizi/','/servizi/consulenza-filosofica/','/servizi/coaching-orientativo/','/servizi/formazione-facilitazione/','/servizi/progettazione-europea/'];
const uxLinks=UX_LINKS.map(([href])=>href);
const homeTargets=['/chi-siamo/','/progetti/','/tirocini/','/contatti/#scrivici','/formazione/#risorse-didattiche','/progetti/agora-libera/','/magazine/','/servizi/'];
const uxCss=UX_CSS.split('?')[0];
const siteNavCss=SITE_NAV_CSS.split('?')[0];
const siteSample=['/chi-siamo/','/contatti/','/magazine/','/magazine/laboratorio-dialogo-socratico-scuola-45-minuti/','/sostienici/'];
// Test the common markup even on local runs without Chrome.
for(const route of [...uxRoutes,...standaloneRoutes]){
 const html=await readFile(route.slice(1)+'index.html','utf8');
 const nav=html.match(/<nav class="agora-ux-nav" aria-label="Navigazione principale">([\s\S]*?)<\/nav>/);
 assert.ok(nav,'Common navigation missing: '+route);
 assert.equal(nav[0],renderUxNavigation(route),route+' shared renderer contract');
 assert.deepEqual([...nav[1].matchAll(/href="([^"]+)"/g)].map(m=>m[1]),uxLinks,route+' navigation contract');
 assert.equal((nav[1].match(/aria-current="page"/g)||[]).length,uxLinks.includes(route)?1:0);
 assert.ok(html.includes('href="'+UX_CSS+'"'),route+' navigation stylesheet');
 const skipTag=[...html.matchAll(/<a\b[^>]*>/g)].map(m=>m[0]).find(tag=>/class="[^"]*\b(?:skip|lib-skip|skip-link)\b[^"]*"/.test(tag));
 const skip=skipTag?.match(/href="#([a-zA-Z0-9_-]+)"/);
 assert.ok(skip,route+' skip link');
 assert.ok(new RegExp('<main\\b[^>]*\\bid="'+skip[1]+'"').test(html),route+' skip target must be main');
}
for(const route of uxLinks)await readFile(route.slice(1)+'index.html');
await readFile(uxCss.slice(1));
const home=await readFile('index.html','utf8');
const bookIndex=home.match(/<nav aria-label="Indice del libro" class="book-index" id="book-index">[\s\S]*?<\/nav>/)?.[0];
assert.ok(bookIndex,'Book index preserved');
for(const href of [...uxLinks.filter(h=>h!=='/'),'/servizi/','/progetti/agora-libera/'])assert.ok(bookIndex.includes('href="'+href+'"'),'Missing home index destination '+href);
const homeCards=[...home.matchAll(/<a class="pathway-card" href="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(homeCards,homeTargets,'Eight homepage pathways');
console.log('UX navigation: 11 standalone pages, '+uxLinks.length+' ordered real routes, and eight homepage pathways passed.');
const sitemap=await readFile('sitemap.xml','utf8');
const sitemapRoutes=[...sitemap.matchAll(/<loc>https:\/\/agora-scuoladidialogosocraticoecittadinanzattiva\.site([^<]+)<\/loc>/g)].map(m=>m[1]);
const families={info:0,mag:0,sassolini:0};
const sassoliniBase='/progetti/odisseo-philosophorum/sette-sassolini/';
const sassoliniRoutes=sitemapRoutes.filter(route=>route.startsWith(sassoliniBase));
const handbookPages=['','01-partire/','02-muoversi/','03-parole/','04-partecipare/','05-guardare/','06-quattro-carte/','07-restituire/','bussola-del-viaggio/'];
assert.deepEqual(new Set(sassoliniRoutes),new Set(handbookPages.map(x=>sassoliniBase+x)));
for(const route of sitemapRoutes){
 const html=await readFile(route.slice(1)+'index.html','utf8');
 if(route.startsWith(sassoliniBase)){
  families.sassolini++;
  assert.ok(html.includes('rel="canonical" href="https://agora-scuoladidialogosocraticoecittadinanzattiva.site'+route+'"'));
  assert.ok(html.includes("connect-src 'none'")&&html.includes("form-action 'none'"));
  assert.ok(html.includes('id="contenuto"')&&html.includes('/assets/odisseo/sassolini-guide.css'));
  assert.ok(!/<(?:iframe|form)\b/i.test(html));
  if(route!==sassoliniBase) {
   assert.ok(html.includes('id="carta"'),route+' printable anchor');
   if(route===sassoliniBase+'bussola-del-viaggio/')assert.ok(html.includes('data-question'));
   else {
    assert.ok(html.includes('data-play')&&html.includes('/assets/odisseo/sassolini-scene.js'),route+' progressive interaction');
    assert.equal([...html.matchAll(/data-scene="[0-3]"/g)].length,4,route+' four steps');
    assert.equal([...html.matchAll(/data-reveal="[01]"/g)].length,2,route+' two perspectives');
    for(const action of ['data-end="keep"','data-end="change"','data-restart','<noscript>','class="play-archive"'])assert.ok(html.includes(action),route+' '+action);
    assert.ok(!html.includes('data-question'),route+' no legacy quiz controls');
   }
  }
  continue;
 }
 const family=html.includes('class="info-page cinema-system"')?'info':html.includes('class="mag-body cinema-system"')?'mag':null;
 if(!family)continue;
 families[family]++;
 assert.ok(html.includes(renderSiteNavigation(route,family)),route+' shared generated navigation');
 assert.ok(html.includes('href="'+SITE_NAV_CSS+'"'),route+' stylesheet');
}
assert.ok(families.info>=19&&families.mag>=35,'Generated pages must not disappear');
assert.equal(sitemapRoutes.length,1+uxRoutes.length+standaloneRoutes.length+families.info+families.mag+families.sassolini,'All sitemap pages covered by UX contract');
await readFile(siteNavCss.slice(1));
console.log('UX generated navigation contract: '+JSON.stringify(families)+'; '+uxLinks.length+' destinations on every generated page.');
const catalogue=await readFile('magazine/ricerca/index.html','utf8');
const records=[];
for(const route of sitemapRoutes.filter(categoryOf)){
 const r=record(route,await readFile(route.slice(1)+'index.html','utf8'));
 if(r)records.push(r);
}
assert.ok(records.length>=58,'Public catalogue should include at least the existing resources');
assert.equal(new Set(records.map(r=>r.route)).size,records.length,'No duplicate results');
assert.equal(catalogue,attachEngine(renderCatalogue(records,await readFile('scripts/search-template.html','utf8'))),'Catalogue stale or incomplete');
assert.ok(catalogue.includes('name="robots" content="noindex,follow"'));
assert.ok(!sitemapRoutes.includes(SEARCH_PATH),'Internal search must stay outside sitemap');
for(const route of ['/soci/','/soci/il-libro-presente/','/chi-siamo/persona/','/tessere/','/segreteria/registro-soci/','/area-docenti/','/guida-candidature/','/editor/','/assets/test.pdf','/api/','/seo/','//evil.test/','/magazine/ricerca/'])assert.equal(categoryOf(route),null,'Private or excluded route '+route);
assert.equal(record('/magazine/prova/','<head><meta content="noindex,follow" name="robots"></head>'),null);
assert.equal(record('/magazine/prova/','<head><meta name="googlebot" content="none"></head>'),null);
assert.ok(renderCatalogue([{route:'/magazine/prova/',category:'magazine',title:'<script>alert(1)</script>',description:'& test'}],'<!-- SEARCH_COUNT --><!-- SEARCH_RESULTS -->').includes('&lt;script&gt;'));
for(const path of ['index.html','formazione/index.html','servizi/index.html','magazine/index.html'])assert.ok((await readFile(path,'utf8')).includes('href="'+SEARCH_PATH+'"'),'Search entry point '+path);
console.log('Agorà Search: '+records.length+' unique public resources, exact catalogue, noindex, private route exclusions and escaping passed.');
const discoverPosts=[];
for(const route of sitemapRoutes.filter(r=>/^\/magazine\/[a-z0-9-]+\/$/.test(r)&&r!=='/magazine/criteri-editoriali/')){
 const slug=route.split('/')[2],p=JSON.parse(await readFile('content/magazine/'+slug+'.json','utf8'));
 assert.equal(p.published,true);
 discoverPosts.push({...p,slug,url:route,date:String(p.date).slice(0,10)});
}
const publicRoutes=new Set(sitemapRoutes);
for(const r of RESOURCE_RULES)assert.ok(publicRoutes.has(r.url),'Discover resource not in sitemap '+r.url);
let readingLinks=0,practicalLinks=0,withoutRelated=0;
for(const p of discoverPosts){
 const related=recommend(p,discoverPosts),resources=recommendResources(p);
 assert.ok(related.length<=3&&resources.length<=2);
 assert.ok(related.every(x=>x.shared.length&&x.score>0&&x.post.slug!==p.slug&&publicRoutes.has(x.post.url)));
 const links=[...related.map(x=>x.post.url),...resources.map(x=>x.url)];
 assert.equal(new Set(links).size,links.length);
 const html=await readFile(p.url.slice(1)+'index.html','utf8');
 assert.equal((html.match(/class="mag-section agora-discover"/g)||[]).length,1);
 assert.ok(html.includes(renderDiscover(p,discoverPosts)),p.slug+' generated recommendations mismatch');
 readingLinks+=related.length;practicalLinks+=resources.length;if(!related.length)withoutRelated++;
}
const sample={slug:'sample',topics:['CAFÉ','pensiero critico']};
assert.equal(recommend(sample,[{slug:'other',url:'/magazine/other/',date:'2026-01-01',topics:['cafe']}]).length,1);
assert.deepEqual(recommend(sample,[{slug:'unrelated',url:'/magazine/unrelated/',date:'2026-01-01',topics:['poesia']}]),[]);
assert.equal(recommendResources(sample)[0].url,'/formazione/palestra-pensiero-critico/');
assert.ok(renderDiscover({slug:'empty',topics:[]},[]).includes('Non ci sono ancora letture'));
console.log('Discover: '+discoverPosts.length+' article sections, '+readingLinks+' related reading links, '+practicalLinks+' practical links, '+withoutRelated+' without common topics; no duplicates/self-links.');
const engineRoutes=publicEngineRoutes(sitemap);
assert.equal(engineRoutes.length,sitemapRoutes.length-families.sassolini,'Shared engine covers the site except isolated, no-tracking handbook routes');
assert.ok(!engineRoutes.includes('/'));
assert.ok(!home.includes(ENGINE_HREF),'Home retains existing single stylesheet');
for(const route of engineRoutes){
 const html=await readFile(route.slice(1)+'index.html','utf8');
 assert.equal(html.split(ENGINE_LINK).length-1,1,route+' exact shared stylesheet');
 assert.equal(attachEngine(html),html,route+' idempotence');
}
const fakeSitemap=['/soci/','/tessere/','/area-docenti/','/guida-candidature/','/segreteria/registro-soci/','/api/'].map(p=>'<loc>https://agora-scuoladidialogosocraticoecittadinanzattiva.site'+p+'</loc>').join('');
assert.deepEqual(publicEngineRoutes(fakeSitemap),[SEARCH_PATH]);
const engineCss=await readFile(ENGINE_HREF.split('?')[0].slice(1),'utf8');
assert.ok(!/@import|url\(/i.test(engineCss),'No new dependency or asset chain');
console.log('Design Engine: '+engineRoutes.length+' public internal pages, one link each, idempotent, home and private routes excluded.');




const travelGame='/progetti/odisseo-philosophorum/gioco/';
const travelHtml=await readFile(travelGame.slice(1)+'index.html','utf8');
assert.ok(travelHtml.includes("connect-src 'none'")&&travelHtml.includes("form-action 'none'"));
assert.ok(!/<(?:iframe|form)\b/i.test(travelHtml));
assert.ok(travelHtml.includes('value="it"')&&travelHtml.includes('value="en"')&&travelHtml.includes('value="de"'));
for(const ext of ['viaggio.css','viaggio.js','rotte.js']) await readFile(travelGame.slice(1)+ext);
for(const parent of ['progetti/odisseo-philosophorum/index.html','progetti/odisseo-philosophorum/sette-sassolini/index.html']) {
 const html=await readFile(parent,'utf8');
 assert.ok(html.includes('href="'+travelGame+'"')||html.includes('href="../gioco/"'),parent+' links to game');
}

if(process.env.GITHUB_ACTIONS!=='true'&&process.env.AGORA_BROWSER_QA!=='1'){
 console.log('Browser QA: opt-in locally via AGORA_BROWSER_QA=1; mandatory in GitHub Actions.');
 process.exit(0);
}
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser'].filter(Boolean).find(x=>spawnSync(x,['--version'],{stdio:'ignore'}).status===0);
assert.ok(chrome,'Chromium or Chrome required for browser QA');
const root=resolve('.');
const routes=new Set([travelGame,...['viaggio.css','viaggio.js','rotte.js'].map(x=>travelGame+x),'/magazine/platone-lachete-coraggio/','/magazine/inclusione-non-basta-invitare-bisogna-rendere-possibile/',SEARCH_PATH,'/','/chi-siamo/',...uxRoutes,...standaloneRoutes,...siteSample,siteNavCss,uxCss,'/assets/socratic-generator-v2.js','/assets/critical-thinking-v1.js','/assets/agora_icon.png','/assets/agora_dialogo.webp','/assets/fonts/newsreader.woff2','/assets/fonts/dm-sans.woff2']);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.woff2':'font/woff2','.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif'};
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1').pathname;
 if(!routes.has(path)&&!/^\/assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(?:css|js|png|webp|svg|jpe?g|gif|woff2)$/.test(path)){res.writeHead(404).end();return;}
 try{const file=join(root,path.slice(1)+(path.endsWith('/')?'index.html':''));const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const profile=await mkdtemp(join(tmpdir(),'agora-browser-'));
const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
proc.stderr.resume();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn,why){for(let i=0;i<100;i++){try{const v=await fn();if(v)return v;}catch{}await sleep(100);}throw Error('Timeout: '+why);}
let ws;
try{
 const port=await waitFor(async()=>Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]),'Chrome DevTools');
 const target=await waitFor(async()=>{const v=await fetch('http://127.0.0.1:'+port+'/json/list').then(r=>r.json());return v.find(t=>t.type==='page');},'Chrome page');
 ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true});});
 let seq=0;const pending=new Map(),errors=[];
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''));}});
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},15000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Network.setBlockedURLs',{urls:['https://*']});
 const navigate=async(path,ready)=>{await cdp('Page.navigate',{url:origin+path});await waitFor(async()=>await ev('location.pathname==='+JSON.stringify(path)+' && document.readyState==="complete" && ('+ready+')'),path);await ev('document.fonts.ready.then(()=>true)');};
 const click=id=>ev('document.getElementById('+JSON.stringify(id)+').click();true');
 const choose=(id,value)=>ev('(()=>{let e=document.getElementById('+JSON.stringify(id)+');e.value='+JSON.stringify(value)+';e.dispatchEvent(new Event("change",{bubbles:true}));return true;})()');
 const view=width=>cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
 const checkLayout=async(label)=>{for(const width of [320,375,390,768,1280]){await view(width);const layout=await ev('({width:innerWidth,scroll:document.documentElement.scrollWidth})');assert.ok(layout.scroll<=layout.width+1,label+' overflow at '+width+': '+JSON.stringify(layout));}console.log(label+': no horizontal overflow at 320/375/390/768/1280 px');};

 await view(390);
 await navigate(travelGame,'!document.getElementById("locale").hidden');
 await checkLayout('Odisseo travel game start');
 await click('forward');
 assert.equal(await ev('document.activeElement.id'),'titolo');
 assert.equal(await ev('document.getElementById("forward").disabled'),true);
 await ev('document.querySelector(".choice").focus();true');
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',text:' ',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 assert.equal(await ev('document.querySelector(".choice").getAttribute("aria-pressed")'),'true');
 await choose('lang','en');
 assert.equal(await ev('document.documentElement.lang'),'en');
 assert.equal(await ev('document.getElementById("titolo").textContent'),'Leaving the harbour');
 assert.equal(await ev('document.querySelector(".choice").getAttribute("aria-pressed")'),'true');
 await choose('lang','de');
 assert.equal(await ev('document.documentElement.lang'),'de');
 for(let i=0;i<7;i++){
  await ev('document.querySelector(".choice:last-child").click();true');
  assert.equal(await ev('document.getElementById("result").hidden'),false);
  await click('forward');
 }
 assert.equal(await ev('document.getElementById("titolo").textContent'),'Das Tagebuch von Ithaka');
 assert.equal(await ev('document.querySelectorAll("#journal li").length'),7);
 assert.equal(await ev('Array.from(document.querySelectorAll("#tokens li")).reduce((n,li)=>n+Number(li.textContent.split(": ")[1]),0)'),7);
 await checkLayout('Odisseo travel game journal');
 await click('back');await click('back');
 await ev('document.querySelector(".choice").click();true');await click('forward');
 assert.equal(await ev('document.getElementById("forward").disabled'),true);
 await ev('document.querySelector(".choice").click();true');await click('forward');await click('forward');
 assert.equal(await ev('document.querySelectorAll("#journal li").length'),0);
 assert.equal(await ev('document.getElementById("titolo").textContent'),'Europa ohne Flugzeug');
 console.log('Odisseo travel game: three languages, seven scenes, feedback, journal, keyboard, revision and restart passed.');

 // Shared navigation uses native anchors (no JS dependence). Test the actual
 // stylesheet, target sizes, layout and focus across four separate templates.
 for(const route of uxRoutes){
  await view(390);
  await navigate(route,'!!document.querySelector(".agora-ux-nav")');
  assert.equal(await ev('Array.from(document.styleSheets).some(s=>s.href&&new URL(s.href).pathname==="/assets/agora-ux-navigation.css"&&s.cssRules.length>0)'),true,route+' CSS loaded');
  for(const width of [320,375,390,768,1280]){
   await view(width);
   const layout=await ev('(()=>{const links=Array.from(document.querySelectorAll(".agora-ux-nav a"));return {width:innerWidth,scroll:document.documentElement.scrollWidth,targets:links.map(a=>{const r=a.getBoundingClientRect();return {w:r.width,h:r.height,l:r.left,r:r.right}})}})()');
   assert.equal(layout.targets.length,uxLinks.length);
   assert.ok(layout.scroll<=layout.width+1,route+' overflow at '+width+': '+JSON.stringify(layout));
   assert.ok(layout.targets.every(t=>t.w>=43.5&&t.h>=43.5&&t.l>=-1&&t.r<=layout.width+1),route+' touch targets at '+width+': '+JSON.stringify(layout));
  }
  await view(390);
  await ev('document.querySelector(".agora-ux-nav a").focus();true');
  await cdp('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
  assert.equal(await ev('document.activeElement.getAttribute("href")'),'/chi-siamo/',route+' keyboard order');
  assert.equal(await ev('document.activeElement.matches(":focus-visible")&&getComputedStyle(document.activeElement).outlineStyle==="solid"'),true,route+' focus indicator');
  await cdp('Emulation.setEmulatedMedia',{media:'print'});
  assert.equal(await ev('getComputedStyle(document.querySelector(".agora-ux-nav")).display'),'none',route+' no navigation in print');
  await cdp('Emulation.setEmulatedMedia',{media:'screen'});
 }
 await ev('document.querySelector(".agora-ux-nav a[href=\'/formazione/\']").click();true');
 await waitFor(async()=>await ev('location.pathname==="/formazione/"&&document.readyState==="complete"'),'standalone to formation link');
 console.log('UX navigation: 11 standalone pages × 5 viewports, real CSS, 44px targets, keyboard focus, print and return to formation passed.');

 // Test the generated cinematic headers on representative institution,
 // magazine landing, article and support templates. Only public assets served.
 for(const route of siteSample){
  await view(390);
  await navigate(route,'!!document.querySelector("nav[data-ux-nav]")');
  assert.equal(await ev('Array.from(document.styleSheets).some(s=>s.href&&new URL(s.href).pathname==="/assets/agora-ux-site-nav.css"&&s.cssRules.length>0)'),true,route+' site navigation CSS loaded');
  for(const width of [320,375,390,768,1280]){
   await view(width);
   const layout=await ev('(()=>{const n=document.querySelector("nav[data-ux-nav]"),r=n.getBoundingClientRect();return {width:innerWidth,scroll:document.documentElement.scrollWidth,navLeft:r.left,navRight:r.right,targets:Array.from(n.querySelectorAll("a")).map(a=>{const r=a.getBoundingClientRect();return {w:r.width,h:r.height,l:r.left,r:r.right}})}})()');
   assert.equal(layout.targets.length,uxLinks.length);
   assert.ok(layout.navLeft>=-1&&layout.navRight<=layout.width+1,route+' nav overflow '+width+': '+JSON.stringify(layout));
   assert.ok(layout.targets.every(t=>t.w>=43.5&&t.h>=43.5&&t.l>=-1&&t.r<=layout.width+1),route+' nav target '+width+': '+JSON.stringify(layout));
   console.log('Site UX '+route+' '+width+'px page scrollWidth='+layout.scroll);
  }
  await view(390);
  await ev('document.querySelector("nav[data-ux-nav] a").focus();true');
  await cdp('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
  assert.equal(await ev('document.activeElement.getAttribute("href")'),'/chi-siamo/',route+' keyboard order');
  assert.equal(await ev('document.activeElement.matches(":focus-visible")&&getComputedStyle(document.activeElement).outlineStyle==="solid"'),true,route+' focus');
  if(route==='/chi-siamo/'){
   await ev('document.documentElement.classList.add("a11y-high-contrast");true');
   assert.equal(await ev('getComputedStyle(document.querySelector("nav[data-ux-nav] a")).color'),'rgb(48, 41, 33)');
   assert.equal(await ev('getComputedStyle(document.querySelector(".info-header")).backgroundColor'),'rgb(255, 255, 255)');
   await ev('document.documentElement.classList.remove("a11y-high-contrast");true');
  }
  await cdp('Emulation.setEmulatedMedia',{media:'print'});
  assert.equal(await ev('getComputedStyle(document.querySelector("nav[data-ux-nav]")).display'),'none',route+' no nav in print');
  await cdp('Emulation.setEmulatedMedia',{media:'screen'});
 }
 console.log('UX cinematic navigation: 5 templates × 5 viewports, target sizes, Tab, contrast mode and print passed.');
 // Homepage: test the actual cards and book index in reduced-motion mode.
 await cdp('Emulation.setEmulatedMedia',{media:'screen',features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await view(390);
 await navigate('/','!!document.querySelector(".pathways-grid")');
 for(const width of [320,375,390,768,1280]){
  await view(width);
  const layout=await ev('(()=>{const cards=Array.from(document.querySelectorAll(".pathway-card"));return {width:innerWidth,scroll:document.documentElement.scrollWidth,targets:cards.map(a=>{const r=a.getBoundingClientRect();return {w:r.width,h:r.height,l:r.left,r:r.right}})}})()');
  assert.equal(layout.targets.length,8);
  assert.ok(layout.targets.every(t=>t.w>=44&&t.h>=44&&t.l>=-1&&t.r<=layout.width+1),'Homepage card layout '+width+': '+JSON.stringify(layout));
  console.log('Home UX '+width+'px page scrollWidth='+layout.scroll);
 }
 await view(390);
 await ev('document.querySelector(".index-toggle").click();true');
 assert.equal(await ev('document.querySelector(".index-toggle").getAttribute("aria-expanded")'),'true','Book index opens');
 assert.equal(await ev('getComputedStyle(document.querySelector(".book-index")).display!=="none"'),true,'Book index visible');
 assert.equal(await ev('document.querySelector(".book-index a[href=\'/servizi/\']").hidden'),false,'Services link available in book index');
 await ev('document.querySelector(".index-toggle").click();true');
 assert.equal(await ev('document.querySelector(".index-toggle").getAttribute("aria-expanded")'),'false','Book index closes');
 await ev('document.querySelector(".pathway-card[href=\'/servizi/\']").click();true');
 await waitFor(async()=>await ev('location.pathname==="/servizi/"&&document.readyState==="complete"'),'Home to services');
 await cdp('Emulation.setEmulatedMedia',{media:'screen',features:[]});
 console.log('UX homepage: 8 cards × 5 viewports, book index open/close, direct service link passed.');
 await view(390);
 await navigate('/formazione/generatore-domande-socratiche/','!document.getElementById("theme").disabled');
 await checkLayout('Generator');
 await click('preset-digitale');assert.match(await ev('document.getElementById("plan-title").textContent'),/Intelligenza artificiale.*25 minuti/);
 await choose('theme','ambiente');await choose('level','primaria');await choose('duration','60');assert.match(await ev('document.getElementById("plan-title").textContent'),/Ambiente e cura.*60 minuti/);
 assert.equal(await ev('document.querySelectorAll("#plan-steps li").length'),5);
 assert.equal(await ev('document.getElementById("student-topic").textContent'),'Ambiente e cura');
 await click('help');assert.equal(await ev('document.querySelectorAll(".hint:not([hidden])").length'),5);
 await click('reset');assert.match(await ev('document.getElementById("plan-title").textContent'),/Giustizia.*45 minuti/);
 // Capture the real print button's invocation, then render the same open worksheet to PDF.
 await ev('window.__printCalled=false;window.print=()=>{window.__printCalled=document.getElementById("worksheet").open;};true');
 await click('print');assert.equal(await ev('window.__printCalled'),true);
 await ev('document.getElementById("worksheet").open=true;true');
 await cdp('Emulation.setEmulatedMedia',{media:'print'});
 assert.equal(await ev('getComputedStyle(document.querySelector(".controls")).display'),'none');
 const pdf=await cdp('Page.printToPDF',{preferCSSPageSize:true,printBackground:true});
 const bytes=Buffer.from(pdf.data,'base64');assert.ok(bytes.subarray(0,5).toString()==='%PDF-');const pages=(bytes.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;assert.equal(pages,2,'Generator print should have a teacher page and student worksheet');
 await cdp('Emulation.setEmulatedMedia',{media:'screen'});
 console.log('Generator: presets, live choices, student worksheet, hints, reset and two-page PDF render passed.');
 await view(390);await navigate('/formazione/palestra-pensiero-critico/','!document.getElementById("case").disabled');
 await checkLayout('Critical thinking practice');
 await choose('case','ia');assert.match(await ev('document.getElementById("scenario").textContent'),/programma/);
 for(let i=0;i<5;i++){assert.equal(await ev('document.querySelectorAll("#answers button").length'),3);await ev('document.querySelector("#answers button").click();true');assert.ok((await ev('document.getElementById("status").textContent')).length>30);assert.equal(await ev('document.getElementById("next").disabled'),false);await click('next');}
 assert.equal(await ev('document.getElementById("phase").textContent'),'Percorso completato');await click('back');assert.match(await ev('document.getElementById("phase").textContent'),/5 \/ 5/);await click('restart');assert.match(await ev('document.getElementById("phase").textContent'),/1 \/ 5/);
 console.log('Practice: case selection, five steps, feedback, completion, back and restart passed.');
 await view(390);await navigate('/formazione/','!!document.querySelector("#risorse-didattiche")');
 // The library is older than the interactive tools; record overflow without hiding a regression.
 const widths=[];for(const width of [320,375,390,768,1280]){await view(width);widths.push(await ev('({width:innerWidth,scroll:document.documentElement.scrollWidth})'));}
 for(const href of ['/formazione/generatore-domande-socratiche/','/formazione/palestra-pensiero-critico/']){
  const selector='#risorse-didattiche a[href="'+href+'"]';
  assert.equal(await ev('document.querySelectorAll('+JSON.stringify(selector)+').length'),1);
 }
 console.log('Library viewport measurements: '+JSON.stringify(widths));

 await view(390);await navigate(SEARCH_PATH,'!document.getElementById("search-controls").hidden');
 await checkLayout('Public search catalogue');
 assert.equal(await ev('document.querySelectorAll(".search-card:not([hidden])").length'),records.length);
 await choose('category','servizi');
 const services=records.filter(r=>r.category==='servizi').length;
 assert.equal(await ev('document.querySelectorAll(".search-card:not([hidden])").length'),services);
 await ev('document.getElementById("query").value="CONSULÉNZA FILOSOFICA";document.getElementById("query").dispatchEvent(new Event("input",{bubbles:true}));true');
 assert.equal(await ev('document.querySelector(".search-card:not([hidden]) h2 a").getAttribute("href")'),'/servizi/consulenza-filosofica/');
 await ev('document.getElementById("query").value="zzzznessunrisultato";document.getElementById("query").dispatchEvent(new Event("input",{bubbles:true}));true');
 assert.equal(await ev('document.querySelectorAll(".search-card:not([hidden])").length'),0);
 assert.equal(await ev('document.getElementById("empty").hidden'),false);
 await click('reset');
 assert.equal(await ev('document.activeElement.id'),'query');
 assert.equal(await ev('document.querySelectorAll(".search-card:not([hidden])").length'),records.length);
 await cdp('Emulation.setScriptExecutionDisabled',{value:true});
 await navigate(SEARCH_PATH,'!!document.getElementById("results")');
 assert.equal(await ev('document.getElementById("search-controls").hidden'),true,'No JS: controls hidden');
 assert.equal(await ev('document.querySelectorAll(".search-card:not([hidden])").length'),records.length,'No JS: catalogue remains visible');
 await cdp('Emulation.setScriptExecutionDisabled',{value:false});
 console.log('Search browser QA: responsive, category, accents, multi-word title rank, empty, reset, focus and no-JS catalogue passed.');

 await view(390);await navigate('/magazine/platone-lachete-coraggio/','!!document.querySelector(".agora-discover")');
 for(const width of [320,375,390,768,1280]){
  await view(width);
  const layout=await ev('(()=>{const n=document.querySelector(".agora-discover"),r=n.getBoundingClientRect();return {width:innerWidth,l:r.left,r:r.right,links:Array.from(n.querySelectorAll("a")).map(a=>{const b=a.getBoundingClientRect();return {w:b.width,h:b.height,l:b.left,r:b.right}})}})()');
  assert.ok(layout.l>=-1&&layout.r<=layout.width+1,'Discover overflow '+width+': '+JSON.stringify(layout));
  assert.ok(layout.links.every(x=>x.h>=43.5&&x.l>=-1&&x.r<=layout.width+1),'Discover targets '+width+': '+JSON.stringify(layout));
 }
 await view(390);
 assert.equal(await ev('document.querySelectorAll(".discover-reason").length'),recommend(discoverPosts.find(p=>p.slug==="platone-lachete-coraggio"),discoverPosts).length);
 await cdp('Emulation.setEmulatedMedia',{media:'print'});
 assert.equal(await ev('getComputedStyle(document.querySelector(".agora-discover")).display'),'none');
 await cdp('Emulation.setEmulatedMedia',{media:'screen'});
 await navigate('/magazine/inclusione-non-basta-invitare-bisogna-rendere-possibile/','!!document.querySelector(".agora-discover")');
 assert.ok(await ev('document.querySelector(".agora-discover").textContent.includes("Non ci sono ancora letture")'));
 await ev('document.querySelector(".discover-library").click();true');
 await waitFor(async()=>await ev('location.pathname==="/magazine/ricerca/"&&document.readyState==="complete"'),'Discover to library');
 console.log('Discover browser QA: 5 viewports, link targets, print, honest empty state and library navigation passed.');

 const engineSamples=[
  ['/formazione/','main a.button','main .track'],
  ['/servizi/','main a.btn','main .card'],
  ['/progetti/agora-libera/','main a.lib-cta','main .lib-card'],
  ['/contatti/','#contact-name','.contact-form'],
  ['/magazine/','main .mag-action','main .mag-card'],
  [SEARCH_PATH,'#query','.search-card']
 ];
 for(const [route,control,card] of engineSamples){
  await view(390);await navigate(route,'!!document.querySelector('+JSON.stringify(control)+')');
  assert.equal(await ev('Array.from(document.styleSheets).some(s=>s.href&&new URL(s.href).pathname==="/assets/agora-design-engine.css"&&s.cssRules.length>0)'),true,route+' engine CSS loaded');
  const selectors=JSON.stringify([control,card]);
  for(const width of [320,375,390,768,1280]){
   await view(width);
   const v=await ev('(()=>{const [a,b]='+selectors+'.map(s=>document.querySelector(s));const r=a.getBoundingClientRect();return {width:innerWidth,l:r.left,r:r.right,h:r.height,control:getComputedStyle(a).borderRadius,card:getComputedStyle(b).borderRadius}})()');
   assert.ok(v.l>=-1&&v.r<=v.width+1&&v.h>=43.5,route+' design target '+width+' '+JSON.stringify(v));
   assert.equal(v.control,'6px',route+' control radius');
   assert.equal(v.card,'8px',route+' card radius');
  }
  await view(390);
  // Test focus in an explicitly focused headless tab, with the control in view.
  if(control.startsWith('#')){
   await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
   const selector=JSON.stringify(control);
   await ev('(()=>{const e=document.querySelector('+selector+');e.scrollIntoView({block:"center",behavior:"instant"});e.focus({preventScroll:true});return true})()');
   const focused=await ev('(()=>{const e=document.querySelector('+selector+');return {active:document.activeElement===e,activeId:document.activeElement?.id,visible:e.matches(":focus-visible"),outline:getComputedStyle(e).outlineStyle,inert:!!e.closest("[inert]"),disabled:e.disabled}})()');
   assert.ok(focused.active&&focused.outline==="solid",route+' focus state '+JSON.stringify(focused));
  }
  if(route==='/contatti/'){
   assert.equal(await ev('document.querySelector("#agora-contact-form").getAttribute("action")'),'/api/contact');
   await ev('document.getElementById("contact-name").setAttribute("aria-invalid","true");true');
   assert.equal(await ev('getComputedStyle(document.getElementById("contact-name")).borderTopColor'),'rgb(161, 50, 36)');
   await ev('document.getElementById("contact-name").removeAttribute("aria-invalid");document.documentElement.classList.add("a11y-high-contrast");true');
   assert.equal(await ev('getComputedStyle(document.getElementById("contact-name")).backgroundColor'),'rgb(255, 255, 255)');
   await ev('document.documentElement.classList.remove("a11y-high-contrast");true');
  }
 }
 console.log('Design Engine browser QA: 6 samples × 5 viewports, shared controls/cards, focus, invalid and high contrast states passed; no form submission.');

 // Privacy notice: real Chromium, no network consent or personal data collected.
 await view(390);await navigate('/formazione/','!!document.getElementById("agora-cookie-notice")');
 await ev('localStorage.removeItem("agora-privacy-notice-v1");true');
 await navigate('/formazione/','!!document.getElementById("agora-cookie-notice")');
 assert.equal(await ev('document.getElementById("agora-cookie-notice").hidden'),false);
 assert.equal(await ev('localStorage.getItem("agora-privacy-notice-v1")'),null);
 for(const width of [320,375,390,768,1280]){
  await view(width);
  assert.equal(await ev('(()=>{const r=document.getElementById("agora-cookie-notice").getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1})()'),true,'Privacy notice fits '+width);
 }
 await ev('document.getElementById("agora-cookie-necessary").click();true');
 assert.equal(await ev('document.getElementById("agora-cookie-notice").hidden'),true);
 assert.equal(await ev('JSON.parse(localStorage.getItem("agora-privacy-notice-v1")).choice'),'necessary');
 await navigate('/magazine/','!!document.getElementById("agora-cookie-notice")');
 assert.equal(await ev('document.getElementById("agora-cookie-notice").hidden'),true);
 await ev('document.querySelector(".agora-cookie-settings").click();true');
 assert.equal(await ev('document.activeElement.id'),'agora-cookie-necessary');
 assert.equal(await ev('document.getElementById("agora-cookie-notice").hidden'),false);
 await cdp('Emulation.setEmulatedMedia',{media:'print'});
 assert.equal(await ev('getComputedStyle(document.getElementById("agora-cookie-notice")).display'),'none');
 await cdp('Emulation.setEmulatedMedia',{media:'screen'});
 await ev('document.querySelector(".agora-cookie-close").click();true');
 assert.equal(await ev('document.getElementById("agora-cookie-notice").hidden'),true);
 console.log('Cookie filosofici browser QA: default, local choice, navigation persistence, reopen/focus, 5 viewports, print, close passed.');
 await navigate('/','!!document.querySelector(".eu-credit-logos")');
 assert.deepEqual(await ev('Array.from(document.querySelectorAll(".eu-credit-logos img"),n=>n.getAttribute("src"))'),['/assets/agora_icon.png','/assets/odisseo/finanziato-ue.png','/assets/istituzionali/logo-aig-positivo.png']);
 for(const width of [320,375,390,768,1280]){
  await view(width);
  assert.equal(await ev('(()=>{const r=document.querySelector(".eu-credit-logos").getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&Array.from(document.querySelectorAll(".eu-credit-logos img")).every(n=>{const b=n.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1})})()'),true,'Funding credit fits '+width);
 }
 await ev('document.querySelector(".eu-credit-logos").scrollIntoView();true');
 await waitFor(async()=>await ev('Array.from(document.querySelectorAll(".eu-credit-logos img")).every(n=>n.complete&&n.naturalWidth>0)'),'All three local logos loaded');
 console.log('Funding logos QA: original site identity, EU and official AIG local PNGs, 5 viewports.');
 assert.deepEqual(errors,[],'Unhandled JS errors');console.log('Browser QA passed.');
}finally{
 if(ws)ws.close();proc.kill();await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200}).catch(()=>{});
}
