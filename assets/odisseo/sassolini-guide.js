'use strict';
let changed=false;
const interactive=[...document.querySelectorAll('.interactive')];
for(const section of interactive)section.hidden=false;
function present(node,lines){
 node.replaceChildren();
 const ul=document.createElement('ul');
 for(const line of lines){const li=document.createElement('li');li.textContent=line;ul.append(li);}
 node.append(ul);
}
function anyAnswer(){
 return [...document.querySelectorAll('.interactive select,.interactive input,.interactive textarea')].some(control=>control.matches('input[type=radio],input[type=checkbox]')?control.checked:Boolean(control.value.trim()));
}
function confirmLoss(){
 return !anyAnswer()||window.confirm('Le risposte non sono salvate. Vuoi uscire o cancellare le scelte?');
}
document.addEventListener('change',ev=>{if(ev.target.closest('.interactive'))changed=anyAnswer();});
document.addEventListener('input',ev=>{if(ev.target.closest('.interactive'))changed=anyAnswer();});
for(const a of document.querySelectorAll('[data-leave]'))a.addEventListener('click',ev=>{if(!confirmLoss())ev.preventDefault();else changed=false;});
window.addEventListener('beforeunload',ev=>{if(changed){ev.preventDefault();ev.returnValue='';}});
for(const button of document.querySelectorAll('[data-reset]'))button.addEventListener('click',()=>{
 if(!confirmLoss())return;
 for(const control of document.querySelectorAll('.interactive select,.interactive input,.interactive textarea')){
  if(control.matches('input[type=radio],input[type=checkbox]'))control.checked=false;else control.value='';
  control.removeAttribute('aria-invalid');
 }
 for(const node of document.querySelectorAll('.result,.paper-preview'))node.replaceChildren();
 document.querySelectorAll('.field[data-needed]').forEach(x=>x.removeAttribute('data-needed'));
 changed=false;document.querySelector('.interactive select,.interactive input')?.focus();
});
for(const block of document.querySelectorAll('[data-sort]')){
 const picks=[...block.querySelectorAll('select')];const status=block.querySelector('.result');
 block.querySelector('[data-check]').addEventListener('click',()=>{
  let empty=[];
  for(const s of picks){if(!s.value){empty.push(s.dataset.letter);s.setAttribute('aria-invalid','true');}else s.removeAttribute('aria-invalid');}
  if(empty.length){present(status,['Scegli una funzione per le carte '+empty.join(', ')+'. Le altre scelte restano.']);return;}
  const contrast={
   'Fatto':'Il dato iniziale riguarda le presenze; qui la frase introduce un’altra funzione.',
   'Interpretazione':'Un’interpretazione propone una spiegazione, non un dato, una fonte o una decisione.',
   'Riscontro':'Il riscontro controlla l’ipotesi: un dato di partenza, l’ipotesi e l’azione non la verificano da soli.',
   'Scelta successiva':'La scelta indica cosa proveremo a fare, non soltanto che cosa descriviamo o controlliamo.'
  };
  const lines=picks.map(s=>'Carta '+s.dataset.letter+': '+(s.value===s.dataset.key?'qui funziona come ':'qui la funzione più adatta è ')+s.dataset.key+'. '+s.dataset.why+(s.value!==s.dataset.key&&block.dataset.sort==='06'&&contrast[s.value]?' '+contrast[s.value]:''));
  if(block.dataset.sort==='06')lines.push('Fatto → interpretazione → riscontro → scelta. La carta D contiene anche un dato fattuale: qui la chiamiamo “riscontro” per il ruolo di verifica che svolge.');
  present(status,lines);changed=anyAnswer();
 });
}
for(const block of document.querySelectorAll('[data-question]')){
 const status=block.querySelector('.result');
 block.querySelector('[data-check]').addEventListener('click',()=>{
  const marked=[...block.querySelectorAll('input:checked')];
  if(!marked.length){present(status,['Scegli almeno una risposta.']);return;}
  const lines=marked.map(x=>x.parentElement.innerText.trim()+': '+x.dataset.why);
  if(block.querySelector('input[type=checkbox]'))for(const x of block.querySelectorAll('[data-good]:not(:checked)'))lines.push('Considera anche: '+x.parentElement.innerText.trim()+'. '+x.dataset.why);
  present(status,lines);changed=anyAnswer();
 });
}
for(const btn of document.querySelectorAll('[data-print]'))btn.addEventListener('click',()=>window.print());
const worksheet=document.querySelector('[data-worksheet]');
if(worksheet){
 const fields=[...worksheet.querySelectorAll('textarea')], out=worksheet.querySelector('.paper-preview'), status=worksheet.querySelector('.result');
 let example=false;
 const credit='Agorà APS · Odisseo Philosophorum\nLogo di Odisseo Philosophorum disegnato dalla partecipante Giada Mantini.';
 function show(){
  const notes=[];
  if(!fields[3].value.trim())notes.push('Prova: indica, se puoi, quale traccia renderebbe controllabile il risultato.');
  if(!fields[5].value.trim())notes.push('Limite: che cosa non puoi ancora concludere?');
  if(fields[6].value.trim()&&!fields[7].value.trim())notes.push('Criterio: come riconoscerai se il prossimo passo è servito?');
  present(status,notes.length?notes:['Anteprima disponibile. Le risposte non sono inviate al sito.']);
  out.textContent=['Scheda di restituzione',example?'Esempio ipotetico (anche se modificato).':'Scheda locale, non inviata.',...fields.map(el=>el.labels[0].childNodes[0].textContent.trim()+': '+(el.value.trim()||'__________')),credit].join('\n\n');
  return out.textContent;
 }
 worksheet.querySelector('[data-example]').addEventListener('click',()=>{
  if(fields.some(x=>x.value.trim())&&!window.confirm('Sostituire la scheda con l’esempio ipotetico?'))return;
  ['Che cosa è documentato?','Distribuzione di schede','Prova simulata','10 presenti, 6 schede restituite','3 dei 6 rispondenti motivano una scelta rivista','Non si misura l’apprendimento del gruppo','Ripetere la prova','Confrontare spiegazioni motivate e denominatore dichiarato'].forEach((value,i)=>fields[i].value=value);
  example=true;changed=true;show();
 });
 document.querySelector('[data-reset]').addEventListener('click',()=>{if(!anyAnswer())example=false;});
 worksheet.querySelector('[data-preview]').addEventListener('click',show);
 worksheet.querySelector('[data-download]').addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([show()],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='scheda-restituzione-odisseo.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 });
 worksheet.querySelector('[data-print-worksheet]').addEventListener('click',()=>{show();window.print();});
}
window.addEventListener('beforeprint',()=>{for(const t of document.querySelectorAll('details:not([open])')){t.dataset.printOpen='';t.open=true;}});
window.addEventListener('afterprint',()=>{for(const t of document.querySelectorAll('[data-print-open]')){t.open=false;delete t.dataset.printOpen;}});
document.querySelector('[data-show-solution]')?.addEventListener('click',()=>{document.querySelector('#carta details').open=true;});
