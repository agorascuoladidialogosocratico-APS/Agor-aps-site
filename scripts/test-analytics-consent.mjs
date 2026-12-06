import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../assets/analytics-consent.js',import.meta.url),'utf8');
function boot({path='/',search='',saved=null,blocked=false}={}){
 const nodes=[],tags=[];let stored=saved,reloads=0;
 function el(tag){return {tag,children:[],textContent:'',hidden:false,append(...x){this.children.push(...x)},appendChild(x){this.children.push(x);if(x.tag==='script')tags.push(x)},setAttribute(){},addEventListener(_,fn){this.click=fn},querySelector(){return this.children.find(x=>x.tag==='button')},focus(){}}}
 const body=el('body'),head=el('head');
 const document={body,head,cookie:'',referrer:'',getElementById(){return null},createElement(tag){const n=el(tag);nodes.push(n);return n}};
 const location={pathname:path,search,hash:'',origin:'https://example.test',hostname:'example.test',reload(){reloads++}};
 const localStorage={getItem(){return stored},setItem(_,v){if(blocked)throw Error('disabled');stored=v}};
 const listeners={}; const window={addEventListener(name,fn){listeners[name]=fn}};
 runInNewContext(source,{window,document,location,localStorage,URL});
 const click=label=>nodes.find(n=>n.textContent===label).click();
 return {tags,window,click,stored:()=>stored,reloads:()=>reloads,externalChoice(value){stored=value;listeners.storage({key:'agora.analytics.consent.v1'})}};
}
const deny='ga-disable-G-S786TNK8TV';
const fresh=boot();assert.equal(fresh.tags.length,0);assert.equal(fresh.window[deny],true);
fresh.click('Rifiuta statistiche');assert.equal(fresh.tags.length,0);
const accepted=boot();accepted.click('Accetta statistiche');assert.equal(accepted.tags.length,1);assert.equal(accepted.window[deny],false);
accepted.click('Rifiuta statistiche');assert.equal(accepted.window[deny],true);assert.equal(accepted.reloads(),1);
assert.equal(boot({saved:accepted.stored()}).tags.length,0);
assert.equal(boot({path:'/operatore/',saved:JSON.stringify({value:'yes',at:Date.now()})}).tags.length,0);
assert.equal(boot({search:'?email=test',saved:JSON.stringify({value:'yes',at:Date.now()})}).tags.length,0);
const fail=boot({blocked:true});fail.click('Accetta statistiche');assert.equal(fail.tags.length,0);
assert.equal(boot({saved:JSON.stringify({value:'yes',at:Date.now()-181*86400000})}).tags.length,0);
const otherTab=boot();otherTab.click('Accetta statistiche');otherTab.externalChoice(JSON.stringify({value:'no',at:Date.now()}));assert.equal(otherTab.window[deny],true);assert.equal(otherTab.reloads(),1);
console.log('Analytics consent pilot: simulated DOM checks passed');
