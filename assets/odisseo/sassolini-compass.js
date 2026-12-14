'use strict';
(function(){
 const box=document.querySelector('[data-bussola]');
 if(!box)return;
 const outcomes={
  catania:['Catania · prima di partire','Fai una prova di progettazione nel luogo di partenza: scegli una domanda comune e verifica una barriera pratica prima di disegnare l’itinerario.','Nel racconto di Odisseo, Catania è il punto di partenza. Qui diventa una proposta per preparare meglio il prossimo viaggio.'],
  gottinga:['Göttingen · ascoltare le parole','Parti da una parola che sembra ovvia e confronta due usi con persone che la intendono diversamente. Prima di attribuire una frase, torna alla sua fonte.','Nel progetto, il confronto con Stefan Klingner apre la questione delle parole e delle etichette.'],
  atene:['Atene · guardare e partecipare','Scegli un’opera o uno spazio comune. Descrivi un dettaglio, poi verifica chi può accedere e quale informazione cambia il tuo primo giudizio.','Nel progetto, gli incontri di Atene mettono in dialogo arte, democrazia e uso degli spazi comuni.']
 };
 const out=box.querySelector('.result');
 box.querySelector('button').addEventListener('click',()=>{
  const sel=box.querySelector('input:checked');
  out.replaceChildren();
  if(!sel||!outcomes[sel.value]){
   out.textContent='Scegli che cosa vuoi allenare nel prossimo viaggio.';
   return;
  }
  const [title,tip,reason]=outcomes[sel.value];
  const h=document.createElement('strong');h.textContent=title;
  const p=document.createElement('p');p.textContent=tip;
  const why=document.createElement('p');why.textContent=reason;
  out.append(h,p,why);
 });
})();
