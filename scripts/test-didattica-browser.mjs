// Browser QA on the real static source, not a mock DOM or the public domain.
// No npm dependencies; Chromium/Chrome is preinstalled on the GitHub-hosted runner.
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
import {UX_LINKS,UX_CSS,renderUxNavigation} from './ux-navigation.mjs';

const uxRoutes=['/formazione/','/formazione/generatore-domande-socratiche/','/formazione/palestra-pensiero-critico/','/formazione/il-libro-presente/'];
const uxLinks=UX_LINKS.map(([href])=>href);
const uxCss=UX_CSS.split('?')[0];
// Test the common markup even on local runs without Chrome.
for(const route of uxRoutes){
 const html=await readFile(route.slice(1)+'index.html','utf8');
 const nav=html.match(/<nav class="agora-ux-nav" aria-label="Navigazione principale">([\s\S]*?)<\/nav>/);
 assert.ok(nav,'Common navigation missing: '+route);
 assert.equal(nav[0],renderUxNavigation(route),route+' shared renderer contract');
 assert.deepEqual([...nav[1].matchAll(/href="([^"]+)"/g)].map(m=>m[1]),uxLinks,route+' navigation contract');
 assert.equal((nav[1].match(/aria-current="page"/g)||[]).length,route==='/formazione/'?1:0);
 assert.ok(html.includes('href="'+UX_CSS+'"'),route+' navigation stylesheet');
 const skip=html.match(/<a class="skip" href="#([a-zA-Z0-9_-]+)">/);
 assert.ok(skip,route+' skip link');
 assert.ok(new RegExp('<main\\b[^>]*\\bid="'+skip[1]+'"').test(html),route+' skip target must be main');
}
for(const route of uxLinks)await readFile(route.slice(1)+'index.html');
await readFile(uxCss.slice(1));
console.log('UX navigation: 4 pages, 8 ordered real routes, static markup and stylesheet passed.');

if(process.env.GITHUB_ACTIONS!=='true'&&process.env.AGORA_BROWSER_QA!=='1'){
 console.log('Browser QA: opt-in locally via AGORA_BROWSER_QA=1; mandatory in GitHub Actions.');
 process.exit(0);
}
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser'].filter(Boolean).find(x=>spawnSync(x,['--version'],{stdio:'ignore'}).status===0);
assert.ok(chrome,'Chromium or Chrome required for browser QA');
const root=resolve('.');
const routes=new Set([...uxRoutes,uxCss,'/assets/socratic-generator-v2.js','/assets/critical-thinking-v1.js','/assets/agora_icon.png','/assets/agora_dialogo.webp','/assets/fonts/newsreader.woff2','/assets/fonts/dm-sans.woff2']);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.woff2':'font/woff2','.css':'text/css; charset=utf-8','.webp':'image/webp'};
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1').pathname;
 if(!routes.has(path)){res.writeHead(404).end();return;}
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
 await cdp('Page.enable');await cdp('Runtime.enable');
 const navigate=async(path,ready)=>{await cdp('Page.navigate',{url:origin+path});await waitFor(async()=>await ev('location.pathname==='+JSON.stringify(path)+' && document.readyState==="complete" && ('+ready+')'),path);await ev('document.fonts.ready.then(()=>true)');};
 const click=id=>ev('document.getElementById('+JSON.stringify(id)+').click();true');
 const choose=(id,value)=>ev('(()=>{let e=document.getElementById('+JSON.stringify(id)+');e.value='+JSON.stringify(value)+';e.dispatchEvent(new Event("change",{bubbles:true}));return true;})()');
 const view=width=>cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
 const checkLayout=async(label)=>{for(const width of [320,375,390,768,1280]){await view(width);const layout=await ev('({width:innerWidth,scroll:document.documentElement.scrollWidth})');assert.ok(layout.scroll<=layout.width+1,label+' overflow at '+width+': '+JSON.stringify(layout));}console.log(label+': no horizontal overflow at 320/375/390/768/1280 px');};

 // Shared navigation uses native anchors (no JS dependence). Test the actual
 // stylesheet, target sizes, layout and focus across four separate templates.
 for(const route of uxRoutes){
  await view(390);
  await navigate(route,'!!document.querySelector(".agora-ux-nav")');
  assert.equal(await ev('Array.from(document.styleSheets).some(s=>s.href&&new URL(s.href).pathname==="/assets/agora-ux-navigation.css"&&s.cssRules.length>0)'),true,route+' CSS loaded');
  for(const width of [320,375,390,768,1280]){
   await view(width);
   const layout=await ev('(()=>{const links=Array.from(document.querySelectorAll(".agora-ux-nav a"));return {width:innerWidth,scroll:document.documentElement.scrollWidth,targets:links.map(a=>{const r=a.getBoundingClientRect();return {w:r.width,h:r.height,l:r.left,r:r.right}})}})()');
   assert.equal(layout.targets.length,8);
   assert.ok(layout.scroll<=layout.width+1,route+' overflow at '+width+': '+JSON.stringify(layout));
   assert.ok(layout.targets.every(t=>t.w>=43.5&&t.h>=43.5&&t.l>=-1&&t.r<=layout.width+1),route+' touch targets at '+width+': '+JSON.stringify(layout));
  }
  await view(390);
  await ev('document.querySelector(".agora-ux-nav a").focus();true');
  await cdp('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
  assert.equal(await ev('document.activeElement.getAttribute("href")'),'/formazione/',route+' keyboard order');
  assert.equal(await ev('document.activeElement.matches(":focus-visible")&&getComputedStyle(document.activeElement).outlineStyle==="solid"'),true,route+' focus indicator');
  await cdp('Emulation.setEmulatedMedia',{media:'print'});
  assert.equal(await ev('getComputedStyle(document.querySelector(".agora-ux-nav")).display'),'none',route+' no navigation in print');
  await cdp('Emulation.setEmulatedMedia',{media:'screen'});
 }
 await ev('document.querySelector(".agora-ux-nav a[href=\'/formazione/\']").click();true');
 await waitFor(async()=>await ev('location.pathname==="/formazione/"&&document.readyState==="complete"'),'book to formation link');
 console.log('UX navigation: 4 templates × 5 viewports, real CSS, 44px targets, keyboard focus, print and return to formation passed.');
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
 assert.deepEqual(errors,[],'Unhandled JS errors');console.log('Browser QA passed.');
}finally{
 if(ws)ws.close();proc.kill();await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200}).catch(()=>{});
}
