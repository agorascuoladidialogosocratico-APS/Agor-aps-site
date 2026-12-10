import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {themes,levels,durations,makePlan,planText,mount} from '../assets/socratic-generator-v1.js';
let n=0;const unique=new Set();
for(const t of Object.keys(themes))for(const l of Object.keys(levels))for(const d of Object.keys(durations)){
 const p=makePlan(t,l,d);
 assert.equal(p.steps.length,5);assert.equal(p.steps.reduce((s,x)=>s+x.minutes,0),Number(d));
 assert.ok(p.case&&p.note&&p.steps.every(x=>x.question.length>10&&x.minutes>0));
 unique.add(planText(p));n++;
}
assert.equal(n,54);assert.equal(unique.size,54);
for(const args of [['constructor','media',45],['giustizia','toString',45],['giustizia','media',99]])assert.throws(()=>makePlan(...args),RangeError);
const html=readFileSync('formazione/generatore-domande-socratiche/index.html','utf8');
assert.equal((html.match(/<h1>/g)||[]).length,1);assert.match(html,/type="module" src="\/assets\/socratic-generator-v1\.js"/);
assert.ok(!/<form\b/.test(html));assert.match(html,/role="status"/);assert.match(html,/@media print/);
const els=new Map();const el=()=>({value:'',disabled:true,textContent:'',children:[],handlers:{},addEventListener(k,f){this.handlers[k]=f;},append(...x){this.children.push(...x);},replaceChildren(){this.children=[];}});
for(const id of ['theme','level','duration','generate','copy','print','status','plan','plan-title','plan-level','plan-case','plan-note','plan-steps'])els.set(id,el());
els.get('theme').value='giustizia';els.get('level').value='media';els.get('duration').value='45';
let copied='',printed=false;const root={getElementById:id=>els.get(id),createElement:()=>el()};const win={navigator:{clipboard:{writeText:async t=>{copied=t;}}},print:()=>{printed=true;}};
mount(root,win);assert.equal(els.get('plan-steps').children.length,5);assert.equal(els.get('generate').disabled,false);
els.get('theme').value='verita';els.get('level').value='primaria';els.get('duration').value='10';els.get('generate').handlers.click();assert.equal(els.get('plan-title').textContent,'Verità · 10 minuti');
await els.get('copy').handlers.click();assert.ok(copied.includes('Verità'));els.get('print').handlers.click();assert.equal(printed,true);
win.navigator.clipboard=null;await els.get('copy').handlers.click();assert.match(els.get('status').textContent,/non disponibile/);
console.log('Generatore socratico: 54 combinazioni distinte, tempi, validazione, simulazione DOM, copia e stampa verificati.');
