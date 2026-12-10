// Agorà APS — esercizi originali, composizione deterministica nel browser.
export const themes=Object.freeze({
 giustizia:{label:"Giustizia",term:"giusto",cases:["Due bambini vogliono lo stesso gioco, ma uno non ha ancora avuto un turno.","La biblioteca ha un budget limitato: molti libri economici o meno libri accessibili a più studenti?","Una scuola distribuisce risorse in parti uguali, anche quando i bisogni sono diversi."],challenge:"Trattare tutti nello stesso modo è sempre giusto?"},
 liberta:{label:"Libertà",term:"libero",cases:["Un bambino vuole giocare a pallone dove altri stanno leggendo.","Una classe discute se ogni studente debba poter usare il telefono durante la pausa.","Una comunità discute una regola comune che limita alcune scelte individuali."],challenge:"Una scelta può essere libera e insieme rispettare limiti condivisi?"},
 verita:{label:"Verità",term:"vero",cases:["Due compagni raccontano in modo diverso una storia che hanno ascoltato.","Circola una notizia nel gruppo della classe, ma nessuno sa da dove provenga.","Due fonti attendibili sembrano offrire interpretazioni diverse dello stesso fatto."],challenge:"Una convinzione condivisa da molti può essere falsa?"},
 amicizia:{label:"Amicizia",term:"amico",cases:["Un amico vuole che tu scelga sempre il suo gioco.","Un gruppo invita un amico a sostenere una decisione che non condivide.","Un amico chiede lealtà anche quando non sei d’accordo con le sue azioni."],challenge:"Essere amici significa essere sempre d’accordo?"},
 coraggio:{label:"Coraggio",term:"coraggioso",cases:["Un bambino vorrebbe fare una cosa nuova, ma ha paura di sbagliare.","Una studentessa vuole esprimere un’opinione diversa da quella del gruppo.","Una persona continua un progetto difficile nonostante nuovi elementi suggeriscano di cambiare strada."],challenge:"Continuare nonostante la paura è sempre un gesto di coraggio?"},
 responsabilita:{label:"Responsabilità",term:"responsabile",cases:["Dopo un gioco, alcuni riordinano e altri vanno via.","Un gruppo deve consegnare un lavoro, ma una parte non è stata svolta.","Un gruppo prende una decisione comune che ha conseguenze su persone assenti."],challenge:"Siamo responsabili soltanto delle conseguenze che volevamo?"}
});
export const levels=Object.freeze({
 primaria:{label:"Primaria (classi IV–V)",index:0,questions:t=>["Che cosa vuol dire per te essere "+t.term+"?", "Perché pensi così? Racconta un esempio inventato.", "Come spiegheresti l’idea di un compagno con parole tue?",t.challenge,"Hai cambiato idea? Che cosa pensi adesso?"],note:"Leggi il caso ad alta voce; accetta disegni, risposte brevi e tempi di attesa."},
 media:{label:"Secondaria di I grado",index:1,questions:t=>["Quali criteri usiamo per dire che qualcosa è "+t.term+"?", "Quale ragione sostiene la tua definizione? Quale esempio la rende concreta?", "Come riformuleresti una ragione diversa dalla tua?",t.challenge+" Cerca un controesempio.","Quale parte della definizione manterresti o cambieresti, e perché?"],note:"Fai scrivere una tesi e una ragione prima del confronto in coppia."},
 superiore:{label:"Secondaria di II grado",index:2,questions:t=>["Quali condizioni consideri necessarie per definire qualcosa "+t.term+"?", "Quale argomento giustifica il tuo criterio? Distingui la premessa dalla conclusione.", "Quale obiezione seria potrebbe formulare chi non condivide il criterio?",t.challenge+" Verifica se il criterio regge in un caso diverso.","Riformula la tesi, esplicita ciò che resta problematico e motiva ogni revisione."],note:"Confronta criteri alternativi; conserva le obiezioni non risolte senza forzare un consenso."}
});
export const durations=Object.freeze({10:[2,2,2,2,2],25:[3,5,6,6,5],45:[5,8,12,12,8]});
const phases=["Definire","Argomentare","Ascoltare","Mettere alla prova","Riformulare"];
export function makePlan(theme,level,duration){
 if(!Object.hasOwn(themes,theme)||!Object.hasOwn(levels,level)||!Object.hasOwn(durations,duration))throw new RangeError("Scelta non valida");
 const t=themes[theme],l=levels[level],times=durations[duration],qs=l.questions(t);
 return {theme:t.label,level:l.label,minutes:Number(duration),case:t.cases[l.index],note:l.note,steps:phases.map((name,i)=>({name,minutes:times[i],question:qs[i]}))};
}
export function planText(p){return ["AGORÀ APS — "+p.theme,p.level+" · "+p.minutes+" minuti","Caso: "+p.case,...p.steps.map((s,i)=>(i+1)+". "+s.name+" ("+s.minutes+" min): "+s.question),"Per il docente: "+p.note,"Proposta originale con assistenza IA; non protocollo validato."].join("\n");}
export function mount(root,win){
 const $=id=>root.getElementById(id);
 const theme=$("theme"),level=$("level"),duration=$("duration"),generate=$("generate"),copy=$("copy"),print=$("print"),status=$("status"),output=$("plan");
 let current;
 function render(){
  current=makePlan(theme.value,level.value,duration.value);
  $("plan-title").textContent=current.theme+" · "+current.minutes+" minuti";
  $("plan-level").textContent=current.level;
  $("plan-case").textContent=current.case;
  $("plan-note").textContent=current.note;
  const list=$("plan-steps");list.replaceChildren();
  for(const s of current.steps){const li=root.createElement("li"),strong=root.createElement("strong"),p=root.createElement("p");strong.textContent=s.name+" · "+s.minutes+" min";p.textContent=s.question;li.append(strong,p);list.append(li);}
  status.textContent="Percorso aggiornato: "+current.theme+", "+current.level+", "+current.minutes+" minuti.";
 }
 generate.addEventListener("click",render);
 copy.addEventListener("click",async()=>{try{if(!win.navigator.clipboard)throw new Error("clipboard");await win.navigator.clipboard.writeText(planText(current));status.textContent="Percorso copiato.";}catch{status.textContent="Copia automatica non disponibile. Seleziona il testo del percorso oppure usa Stampa.";}});
 print.addEventListener("click",()=>win.print());
 for(const e of [theme,level,duration,generate,copy,print])e.disabled=false;
 render();status.textContent="Scegli tema, classe e durata, poi genera il percorso.";
}
if(typeof document!=="undefined"){mount(document,window);}
