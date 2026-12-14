'use strict';
(function(){
 const main=document.querySelector('main');
 const first=main?.querySelector('#scenario');
 const body=first?.closest('.body');
 const originalTitle=main?.querySelector('h1');
 const paper=body?.querySelector('#carta');
 if(!first||!body||!originalTitle||!paper)return;
 const all=[...body.querySelectorAll(':scope > section[data-sort], :scope > section[data-question], :scope > section[data-bussola], :scope > section[data-worksheet]')];
 if(!all.length)return;
 const explain=first.nextElementSibling;
 const device=window.matchMedia('(max-width: 39rem)');
 const make=(tag,cls,content)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(content)a.textContent=content;return a;};
 const button=(t,cls='secondary')=>{const a=make('button',cls,t);a.type='button';return a;};
 const shell=make('div','play-shell');
 const head=make('header','play-bar');
 const top=make('div','play-top');
 const home=make('a','', '← Tutte le tappe');
 home.href='/progetti/odisseo-philosophorum/sette-sassolini/';
 home.addEventListener('click',ev=>{
  if([...document.querySelectorAll('.interactive input,.interactive select,.interactive textarea')].some(x=>x.matches('input')?x.checked:x.value.trim())&&!window.confirm('Le risposte non sono salvate. Vuoi tornare all’indice?'))ev.preventDefault();
 });
 const count=make('span','play-progress');count.setAttribute('role','status');
 top.append(home,count);
 const title=make('h1','play-title',originalTitle.textContent);
 const start=make('span','play-sr','Uso senza account. Le risposte non vengono inviate al sito né salvate.');
 head.append(top,title,start);
 const view=make('section','play-view');view.setAttribute('aria-label','Passaggio corrente');view.tabIndex=0;
 const tail=make('nav','play-controls');tail.setAttribute('aria-label','Passaggi del gioco');
 const previous=button('Indietro');const next=button('Inizia','');
 tail.append(previous,next);
 shell.append(head,view,tail);
 main.insertBefore(shell,body);
 const material=make('details','play-material');material.append(make('summary','', 'Approfondimento, crediti e stampa'));
 if(explain?.matches('.block'))material.append(explain);
 material.append(document.querySelector('footer')||make('p','', 'Agorà APS'));
 const copy=make('p','play-hint','Non serve un account. Le risposte restano in questa pagina.');
 first.append(copy);
 first.classList.add('play-step');
 paper.append(material);
 const stages=[first,...all,paper];
 const deck=body.querySelector('[data-sort]');
 let card=0,cardAreaUpdate=()=>{};
 if(deck){
  const cards=[...deck.querySelectorAll('.cardgrid .mini')];
  const cue=make('span','play-card-pos');
  cue.setAttribute('role','status');
  const nav=make('div','play-card-controls');
  const left=button('Carta prima'),right=button('Carta dopo');
  nav.append(left,cue,right);
  deck.querySelector('.cardgrid').after(nav);
  function cardPick(delta,focus){
   card=Math.max(0,Math.min(cards.length-1,card+delta));cue.textContent=(card+1)+' di '+cards.length;
   for(const [i,v] of cards.entries())v.hidden=device.matches&&i!==card;
   left.disabled=card===0;right.disabled=card===cards.length-1;
   nav.hidden=!device.matches;
   if(focus)cards[card].querySelector('select')?.focus();
  }
  left.addEventListener('click',()=>cardPick(-1,true));
  right.addEventListener('click',()=>cardPick(1,true));
  device.addEventListener('change',()=>cardPick(0,false));
  cardAreaUpdate=()=>cardPick(0,false);
  cardAreaUpdate();
  deck.querySelector('[data-show-solution]')?.addEventListener('click',ev=>{ev.preventDefault();open(stages.length-1,true);paper.querySelector('details').open=true;});
 }
 for(const stage of stages){
  stage.classList.add('play-step');
  view.append(stage);
 }
 body.hidden=true;document.body.classList.add('play-mode');
 let current=0;
 function open(n,focus){
  current=Math.max(0,Math.min(stages.length-1,n));
  for(const [i,stage] of stages.entries())stage.hidden=i!==current;
  previous.disabled=current===0;
  count.textContent='Passo '+(current+1)+' di '+stages.length;
  next.textContent=current===0?'Inizia':current===stages.length-1?'Torna all’inizio':current===stages.length-2?'Concludi':'Continua';
  view.scrollTop=0;
  if(stages[current]===deck)cardAreaUpdate();
  if(focus){
   const h=stages[current].querySelector('h2,legend');
   if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
   else view.focus();
  }
 }
 previous.addEventListener('click',()=>open(current-1,true));
 next.addEventListener('click',()=>open((current+1)%stages.length,true));
 // Printing still includes every exercise and its sources, not just the visible pass.
 let saved=[];
 window.addEventListener('beforeprint',()=>{saved=stages.map(x=>x.hidden);stages.forEach(x=>x.hidden=false);if(deck)deck.querySelectorAll('.mini').forEach(x=>x.hidden=false);});
 window.addEventListener('afterprint',()=>{if(saved.length){stages.forEach((x,i)=>x.hidden=saved[i]);cardAreaUpdate();}saved=[];});
 document.querySelector('[data-reset]')?.addEventListener('click',()=>{
  if(![...document.querySelectorAll('.interactive input,.interactive select,.interactive textarea')].some(x=>x.matches('input')?x.checked:x.value.trim()))open(0,true);
 });
 open(0,false);
})();
