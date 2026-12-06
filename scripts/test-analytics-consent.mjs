import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../assets/analytics-consent.js',import.meta.url),'utf8');
const origin='https://agora-scuoladidialogosocraticoecittadinanzattiva.site';
const deny='ga-disable-G-S786TNK8TV',KEY='agora.analytics.consent.v2',VETO='agora_analytics_optout';
const decision=value=>JSON.stringify({value,at:Date.now()});
function boot({path='/',search='',hash='',site=origin,referrer='',saved=null,blocked=false,cookieBlocked=false,veto=false}={}){
 const nodes=[],tags=[];let stored=saved,reloads=0,storageBlocked=blocked,blockCookie=cookieBlocked;
 const cookies=new Map(veto?[[VETO,'1']]:[]);
 function el(tag){return {tag,children:[],textContent:'',hidden:false,append(...x){this.children.push(...x)},appendChild(x){this.children.push(x);if(x.tag==='script')tags.push(x)},setAttribute(){},addEventListener(_,fn){this.click=fn},querySelector(){return this.children.find(x=>x.tag==='button')},focus(){}}}
 const body=el('body'),head=el('head');
 const document={body,head,referrer,get cookie(){return [...cookies].map(([k,v])=>k+'='+v).join('; ')},set cookie(s){if(blockCookie)return;const [k,v]=s.split(';')[0].split('=');if(/Max-Age=0(?:;|$)/.test(s))cookies.delete(k);else cookies.set(k,v)},getElementById(){return null},createElement(tag){const n=el(tag);nodes.push(n);return n}};
 const location={pathname:path,search,hash,origin:site,hostname:new URL(site).hostname,reload(){reloads++}};
 const localStorage={getItem(){return stored},setItem(_,v){if(storageBlocked)throw Error('disabled');stored=v},removeItem(){if(storageBlocked)throw Error('disabled');stored=null}};
 const listeners={}; const window={addEventListener(name,fn){listeners[name]=fn}};
 runInNewContext(source,{window,document,location,localStorage,URL});
 const click=label=>nodes.find(n=>n.textContent===label).click();
 return {tags,window,click,stored:()=>stored,reloads:()=>reloads,cookies,nodes,blockStorage(){storageBlocked=true},blockCookies(){blockCookie=true},externalChoice(value){stored=value;listeners.storage({key:KEY})}};
}
const fresh=boot();assert.equal(fresh.tags.length,0);assert.equal(fresh.window[deny],true);
fresh.click('Rifiuta statistiche');assert.equal(fresh.tags.length,0);assert.equal(fresh.cookies.get(VETO),'1');
const accepted=boot();accepted.click('Accetta statistiche');assert.equal(accepted.tags.length,1);assert.equal(accepted.window[deny],false);
accepted.click('Rifiuta statistiche');assert.equal(accepted.window[deny],true);assert.equal(accepted.reloads(),1);
assert.equal(boot({saved:accepted.stored(),veto:true}).tags.length,0);
assert.equal(boot({path:'/operatore/',saved:decision('yes')}).tags.length,0);
assert.equal(boot({search:'?email=test',saved:decision('yes')}).tags.length,0);
assert.equal(boot({hash:'#test',saved:decision('yes')}).tags.length,0);
assert.equal(boot({site:'https://preview.example.test',saved:decision('yes')}).tags.length,0);
assert.equal(boot({referrer:origin+'/operatore/',saved:decision('yes')}).tags.length,0);
const fail=boot({blocked:true});fail.click('Accetta statistiche');assert.equal(fail.tags.length,0);
assert.equal(boot({saved:JSON.stringify({value:'yes',at:Date.now()-181*86400000})}).tags.length,0);
const otherTab=boot();otherTab.click('Accetta statistiche');otherTab.externalChoice(decision('no'));assert.equal(otherTab.window[deny],true);assert.equal(otherTab.reloads(),1);
const fallback=boot();fallback.click('Accetta statistiche');fallback.blockStorage();fallback.click('Rifiuta statistiche');assert.equal(fallback.cookies.get(VETO),'1');assert.equal(fallback.reloads(),1);assert.equal(boot({saved:fallback.stored(),veto:true}).tags.length,0);
const unavailable=boot();unavailable.click('Accetta statistiche');unavailable.blockStorage();unavailable.blockCookies();unavailable.click('Rifiuta statistiche');assert.equal(unavailable.window[deny],true);assert.equal(unavailable.reloads(),0);assert.ok(unavailable.nodes.some(n=>n.textContent.includes('non ha salvato il rifiuto')));
console.log('Analytics consent pilot: simulated DOM checks passed');
