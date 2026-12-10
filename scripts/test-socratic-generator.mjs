import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {themes,levels,durations,presets,makePlan,planText,mount} from '../assets/socratic-generator-v2.js';
let n=0;const unique=new Set(),cases=new Set();
for(const t of Object.keys(themes))for(const l of Object.keys(levels))for(const d of Object.keys(durations)){
 const p=makePlan(t,l,d);
 assert.equal(p.steps.length,5);assert.equal(p.steps.reduce((s,x)=>s+x.minutes,0),Number(d));
 assert.ok(p.case&&p.note&&p.objective&&p.exit&&p.steps.every(x=>x.question.length>10&&x.minutes>0&&x.support&&x.action));
 unique.add(planText(p));cases.add(p.case);n++;
}
assert.equal(Object.keys(themes).length,24);assert.equal(n,288);assert.equal(unique.size,288);assert.equal(cases.size,72);
for(const args of [['constructor','media',45],['giustizia','toString',45],['giustizia','media',99]])assert.throws(()=>makePlan(...args),RangeError);
const html=readFileSync('formazione/generatore-domande-socratiche/index.html','utf8');
assert.equal((html.match(/<h1>/g)||[]).length,1);assert.match(html,/type="module" src="\/assets\/socratic-generator-v2\.js"/);
assert.ok(!/<form\b/.test(html));assert.match(html,/role="status"/);assert.match(html,/@media print/);assert.match(html,/288 combinazioni/);
const themeOptions=[...html.match(/<select id="theme"[\s\S]*?<\/select>/)[0].matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(new Set(themeOptions),new Set(Object.keys(themes)));
const els=new Map();const el=()=>({value:'',disabled:true,checked:false,open:false,hidden:false,textContent:'',children:[],handlers:{},addEventListener(k,f){this.handlers[k]=f;},append(...x){this.children.push(...x);},replaceChildren(){this.children=[];}});
for(const id of ['theme','level','duration','copy','print','status','help','reset','worksheet','plan-title','plan-level','plan-case','plan-note','plan-objective','student-topic','student-case','plan-steps',...Object.keys(presets).map(k=>'preset-'+k)])els.set(id,el());
els.get('theme').value='giustizia';els.get('level').value='media';els.get('duration').value='45';
let copied='',printed=false;const root={getElementById:id=>els.get(id),createElement:()=>el()};const win={navigator:{clipboard:{writeText:async t=>{copied=t;}}},print:()=>{printed=els.get('worksheet').open;}};
mount(root,win);assert.equal(els.get('plan-steps').children.length,5);assert.equal(els.get('theme').disabled,false);
els.get('preset-digitale').handlers.click();assert.equal(els.get('plan-title').textContent,'Intelligenza artificiale · 25 minuti');
els.get('theme').value='verita';els.get('level').value='primaria';els.get('duration').value='10';els.get('theme').handlers.change();assert.equal(els.get('plan-title').textContent,'Verità · 10 minuti');assert.equal(els.get('student-topic').textContent,'Verità');
els.get('help').checked=true;els.get('help').handlers.change();assert.equal(els.get('plan-steps').children[0].children[2].hidden,false);
await els.get('copy').handlers.click();assert.ok(copied.includes('Verità')&&copied.includes('Restituzione'));els.get('print').handlers.click();assert.equal(printed,true);assert.equal(els.get('worksheet').open,false);
win.navigator.clipboard=null;await els.get('copy').handlers.click();assert.match(els.get('status').textContent,/non disponibile/);
els.get('reset').handlers.click();assert.equal(els.get('plan-title').textContent,'Giustizia · 45 minuti');assert.equal(els.get('help').checked,false);
console.log('Generatore v2: 288 combinazioni, 72 casi, tempi, preset, aggiornamento automatico, scheda, copia e stampa simulata verificati.');
