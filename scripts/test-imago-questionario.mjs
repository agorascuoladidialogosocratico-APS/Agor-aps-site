import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { ARCHETYPES, COLORS, QUESTIONS, questionsFor, score, composition } from "../imago-philosophica/quest-engine.js";

assert.equal(ARCHETYPES.length,24);
assert.equal(new Set(ARCHETYPES.map(a=>a.name)).size,24);
assert.equal(new Set(QUESTIONS.slice(0,8).flatMap(q=>q.answers.map(a=>a.id))).size,24);
assert.equal(new Set(ARCHETYPES.map(a=>a.motto)).size,24);
assert.throws(()=>questionsFor("invalida"),TypeError);
assert.throws(()=>score("rapida",[]),TypeError);
assert.throws(()=>score("rapida",Array(8).fill(100)),TypeError);
assert.throws(()=>composition([0,0,1]),TypeError);
assert.throws(()=>composition([0,-1,1]),TypeError);
assert.throws(()=>composition([0,1,7.5]),TypeError);
assert.ok(Object.values(COLORS).every(c=>/^#[a-f0-9]{6}$/.test(c)));

for(const [mode,count] of [["rapida",8],["approfondita",28]]){
 const q=questionsFor(mode);
 assert.equal(q.length,count);
 assert.equal(score(mode,q.map(()=>null)),null);
 for(let sample=0;sample<81;sample++){
   const choices=q.map((item,i)=>item.answers[Math.floor(sample/3**(i%4))%3].id);
   const ids=score(mode,choices);
   assert.equal(new Set(ids).size,3);
   assert.deepEqual(score(mode,choices),ids);
   const design=composition(ids);
   assert.equal(design.main.id,ids[0]);
   assert.deepEqual(design.companions.map(x=>x.id),ids.slice(1));
   assert.ok(design.palette.every(p=>COLORS[p.key]===p.hex));
   assert.ok(design.scene.includes(design.main.symbols));
   assert.ok(design.prompt.includes("Senza testo, loghi o persone identificabili"));
 }
}

// Execute the actual entry-point controller against a minimal, purpose-built DOM fixture.
// This is not a substitute for testing visual layout or accessibility in a browser.
class FakeNode{
 children=[];listeners={};style={};
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=children;}
 setAttribute(key,value){this[key]=value;}
 addEventListener(name,fn){this.listeners[name]=fn;}
 focus(){this.focused=true;}
}
const app=Object.fromEntries(["quiz","output","rapida","approfondita","libera"].map(id=>[id,new FakeNode()]));
const document={getElementById:id=>app[id],createElement:()=>new FakeNode()};
const file=await readFile(new URL("../imago-philosophica/quest-ui.js",import.meta.url),"utf8");
vm.runInNewContext(file.replace(/^\s*import .+;/,""),{
 document,ARCHETYPES,questionsFor,score,composition,
 fetch(){throw new Error("Unallowed network request");}
});
for(const [mode,count] of [["rapida",8],["approfondita",28]]){
 app[mode].listeners.click();
 const form=app.quiz.children[0];
 const fields=form.children.slice(2,2+count);
 assert.ok(form.children[0].focused);
 assert.equal(fields.length,count);
 assert.ok(fields.every(f=>f.children.length===5));
 form.listeners.submit({preventDefault(){}});
 assert.equal(app.output.children.length,0);
 fields.forEach((f,i)=>f.children[1+i%3].children[0].checked=true);
 form.listeners.submit({preventDefault(){}});
 assert.equal(app.output.children.length,1);
 assert.equal(app.output.children[0].children.at(-1).children.filter(x=>x.rows).length,3);
 form.listeners.reset();
 assert.equal(app.output.children.length,0);
}
app.libera.listeners.click();
assert.equal(app.quiz.children.length,0);
const custom=app.output.children[0];
const selects=[custom.children[2],custom.children[4],custom.children[6]];
const apply=custom.children[7].children[0].listeners.click;
selects.forEach((x,i)=>x.value=String(i));
apply();
assert.equal(custom.children.at(-1).children.filter(x=>x.rows).length,3);
selects[1].value="0";
apply();
assert.equal(custom.children[8].textContent,"Scegli tre archetipi differenti.");

const html=await readFile(new URL("../imago-philosophica/index.html",import.meta.url),"utf8");
assert.match(html,/connect-src 'none'/);
assert.match(html,/form-action 'none'/);
assert.match(html,/name="robots" content="noindex,nofollow"/);
assert.doesNotMatch(html+file,/\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|setCookie)\b/);
console.log("Imago: catalogo, punteggi, composizione e controller verificati");
