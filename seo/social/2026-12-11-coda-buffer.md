# Agorà — nuova sequenza social (11 dicembre 2026)
Autorizzazione utente 11/12: pubblicare nuovi contenuti tramite Buffer; continuare didattica e ampliare editoriale. Non modificare campagna attiva, registro invii, segreti o workflow. Calendari precedenti: 23 slot + 5. Ledger 30 chiavi; due slot contemporanei ancora privi di ID: cittadinanza oggi e viaggiare. Alcuni Instagram risultano sending nel registro, non prova del loro stato live. Verificare coda reale e completamento prima di aggiungere. Nessun dispatch disponibile dal connettore GitHub.
## Coda proposta (non programmata)
Dopo i due slot pendenti e verifica della coda Buffer, un solo post principale al giorno (date indicative, non confermate).
| Ordine | Slug articolo | Facebook | Instagram | Condizione |
|---|---|---|---|---|
| 1 | laboratorio-dialogo-socratico-scuola-45-minuti | cover + link | cover + caption | già online, verificare ledger e cover |
| 2 | platone-alcibiade-cura-di-se | cover + link | cover + caption | già online, verificare ledger e cover |
| 3 | platone-lachete-coraggio | cover + link | cover + caption | già online, verificare ledger e cover |
| 4 | verificare-risposte-ia-scheda-didattica | cover + link | cover + caption | solo dopo build, PNG e deploy pubblico |
## Carosello testuale originale per il nuovo articolo (grafica non ancora renderizzata)
1. Una risposta convincente non è una prova. Come verifichi l'IA?
2. Isola la tesi. Chi? Dove? Quando? Quali eccezioni?
3. Apri la fonte originale. Il documento contiene davvero ciò che leggi?
4. Confronta le prove. Due copie non sono due fonti indipendenti.
5. Cerca un controesempio. Cosa ti farebbe cambiare idea?
6. Riscrivi il verdetto. Confermata, contraddetta o evidenze insufficienti.
7. Salva la traccia. Scheda da 30 minuti sul Magazine Agorà APS.
Story: «Una risposta ben scritta è necessariamente vera?» Sondaggio Sì / No, poi «Quale prova ti convincerebbe?». Non simulare sticker o link attivi, aggiungere in Buffer/piattaforma se supportati.
Reel: storyboard 35 s (0–5 domanda; 5–25 cinque mosse; 25–30 verdetto; 30–35 invito alla scheda). Nessuna voce o MP4 prodotti. Non attivare flag reel.
## Fonti e confronto
Riaperti 11/12: UNESCO https://www.unesco.org/en/articles/ai-competency-framework-students?disableGlobalInfoCollect=false&hub=195885 ; Commissione https://education.ec.europa.eu/it/focus-topics/digital-education/actions/plan/guidelines-for-teachers-to-foster-digital-literacy-and-tackle-disinformation ; INDIRE https://www.indire.it/2026/11/02/intelligenza-artificiale-a-scuola-dalle-idee-di-26-scuole-nascono-gli-scenari-duso-della-rete-ai/ . Confronto: INDIRE scenari educativi, Cyberpedia https://startbrain.io/cyberpedia/it/articles/verifica-incrociata-risposte-ia-tre-fonti/ metodo per dipendenti, TechMilano https://www.techmilano.it/come-verificare-risposte-intelligenza-artificiale/ guida generale; differenziazione: lezione senza account, tempi definiti, caso inventato e scheda socratica originale. Nessun ranking/volume misurato.
## Esecuzione
Workflow già esistente social-buffer.yml: selezionare main, task=send, mode=queue, article=slug; il registro anti-duplicato usa slug/piattaforma. Non inviare bozze multiple dello stesso slug (il ledger impedirebbe reinvio). Se ledger contiene ID, gestire in Buffer senza ricreare. Confermare URL pubblico e media, canali, calendario e stato, poi registrare ID restituiti e stato effettivo. Non dichiarare programmato/sent senza prova.
