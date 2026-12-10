
import {ARCHETYPES,questionsFor,score,composition} from "./quest-engine.js";
const el=(tag, properties={}, children=[])=>{
 const node=document.createElement(tag); Object.assign(node,properties); node.append(...children);return node;
};
const quiz=document.getElementById("quiz");
const output=document.getElementById("output");
const describe=(tag,text)=>el(tag,{textContent:text});
function focusTitle(parent,title){
 const element=el("h2",{textContent:title,tabIndex:-1});parent.append(element);element.focus();
}
function showComposer(ids,title="Composizione simbolica"){
 output.replaceChildren();
 const block=el("section",{className:"panel"});
 output.append(block);
 focusTitle(block,title);
 const selectIds=ids??[null,null,null];
 const labels=["Archetipo principale","Primo archetipo complementare","Secondo archetipo complementare"];
 const choices=labels.map((label,i)=>{
   const select=el("select",{id:"profilo-"+i});
   select.append(el("option",{value:"",textContent:"Scegli un archetipo"}),...ARCHETYPES.map(a=>el("option",{value:String(a.id),textContent:a.name+" · "+a.meaning})));
   select.value=selectIds[i]===null?"":String(selectIds[i]);
   block.append(el("label",{htmlFor:select.id,textContent:label}),select);
   return select;
 });
 const status=el("p",{className:"status"});status.setAttribute("role","status");
 const details=el("div",{});
 const change=el("button",{type:"button",textContent:"Applica la composizione"});
 block.append(el("p",{},[change]),status,details);
 function apply(){
   const selected=choices.map(c=>c.value===""?null:Number(c.value));
   if(selected.includes(null)||new Set(selected).size!==3){
     status.textContent="Scegli tre archetipi differenti.";return;
   }
   status.textContent="";
   const a=composition(selected);
   const fields=[
     ["Motto (modificabile)",a.motto],
     ["Interpretazione simbolica (modificabile)",a.interpretation],
     ["Traccia artistica da copiare, se vuoi",a.prompt]
   ];
   details.replaceChildren(describe("h3",a.main.name+" con "+a.companions.map(x=>x.name).join(" e ")),
      describe("p",a.scene), describe("p","Palette: "+a.palette.map(x=>x.key+" "+x.hex).join(" · ")),
      ...fields.flatMap(([label,value],i)=>{const id="testo-"+i;return [el("label",{htmlFor:id,textContent:label}),el("textarea",{id,value,rows:i===0?2:5})];}));
 }
 change.addEventListener("click",apply);
 if(ids)apply();
}
function show(mode) {
 output.replaceChildren();quiz.replaceChildren();
 if(mode==="libera") {showComposer(null);return;}
 const questions=questionsFor(mode);
 const form=el("form",{});
 quiz.append(form);
 focusTitle(form,"Modalità "+mode);
 form.append(describe("p","Puoi saltare le domande. Per ricevere una proposta personalizzata, esprimi almeno tre preferenze differenti."));
 const status=el("p",{className:"status"});status.setAttribute("role","status");
 const radios=questions.map(({text,answers},i)=>{
   const fieldset=el("fieldset",{});
   fieldset.append(describe("legend",(i+1)+". "+text));
   const options=[...answers,{id:null,label:"Salta questa domanda"}];
   const group=options.map(({id,label})=>{
      const control=el("input",{type:"radio",name:"domanda-"+i,value:id===null?"":String(id)});
      fieldset.append(el("label",{},[control,label]));return control;
   });
   form.append(fieldset);
   return group;
 });
 const submit=el("button",{type:"submit",textContent:"Crea la mia composizione"});
 const clear=el("button",{type:"reset",textContent:"Svuota risposte"});
 form.append(status,el("div",{className:"controls"},[submit,clear]));
 form.addEventListener("submit",event=>{
    event.preventDefault();
    const answers=radios.map(group=>group.find(control=>control.checked)?.value || null).map(value=>value===null?null:Number(value));
    const suggested=score(mode,answers);
    if(!suggested){output.replaceChildren();status.textContent="Servono tre preferenze differenti. Puoi anche scegliere «Componi liberamente».";return;}
    status.textContent="";showComposer(suggested);
 });
 form.addEventListener("reset",()=>{status.textContent="";output.replaceChildren();});
}
for(const mode of ["rapida","approfondita","libera"])document.getElementById(mode).addEventListener("click",()=>show(mode));
