# 18 dicembre 2026 — Sprint didattico 02: censimento Google, Palestra senza JS (PR #112)

## Fonti lette e controllo preliminare
Repository GitHub **Primary**, branch `main`, HEAD osservata `0c17304e47691f3d866d88039899bab9e5ccd8f7` (18/12/2026); ultimi commit posteriori al 16/12 riguardano soprattutto contenuti Odisseo e aggiornamenti tecnici, senza inferire da ciò assenza di altri cambi. Consultati `seo/README.md`, `seo/STATE.json`, `seo/log.md`, `seo/context.md`, `seo/decisions.md`, `seo/backlog.md`, `seo/keyword-map.csv`, `seo/ai-prompts.md`, documentazione editoriale e outreach, benchmark professionale, schede serie Platone, e report del 16/12 su indicizzazione e PR108. Nessun articolo nuovo: il pilota esiste già ed è ancora non indicizzato in GSC.

**Sitemap**: `sitemap.xml` sorgente main (blob `cffb2b845df31ce3b97f222455e9ec8aedea7731`) contiene 82 `<loc>` univoci, contro i 79 del precedente censimento del 16/12. XML **pubblico** non direttamente recuperato: accesso web fallito, anche tramite richiesta HTTP diretta in ambiente di lavoro. Non equiparare questa indisponibilità a un 404 o a una deindicizzazione. Non è stato svolto un nuovo crawl HTML integrale né un audit browser a 82 pagine.

## Ispezione Search Console 82/82
- 9 lotti attraverso `OpenSEO.inspect_urls`, 82 risultati, 0 errori API.
- **39** `Submitted and indexed` (47,56%); **26** `Discovered - currently not indexed`; **17** `URL is unknown to Google`.
- Tutte le 39 pagine indicizzate hanno canonical Google coincidente con l'URL interrogato; non implica verifica di tutte le canonical HTML delle non indicizzate.
- Baseline 02/12: 56 URL, 30 indicizzati, 16 rilevati, 10 sconosciuti. Ultimo 16/12: 79 URL, 39 indicizzati, 30 rilevati, 10 sconosciuti. Poiché il catalogo è cresciuto e GSC può variare, non attribuire causalità a cambi aggregati.
- Stato prioritario: `/formazione/` e `/formazione/palestra-pensiero-critico/` indicizzate; `/formazione/generatore-domande-socratiche/` rilevata non indicizzata nel censimento completo, ma riportata sconosciuta dalla prima ispezione puntuale dello stesso ciclo (discordanza GSC; entrambe negative); `/magazine/laboratorio-dialogo-socratico-scuola-45-minuti/` rilevata non indicizzata. `/dialogo-socratico/`, `/servizi/` e `/tirocini/` indicizzate; verticali professionali non indicizzate; `/progetti/agora-libera/` e scheda istituzionale Gioele rilevate non indicizzate; `/progetti/agoghe-megara/` sconosciuta.
- GSC non fornisce tramite questa API il comando per richiedere scansione manuale. Né HTTP 200 né IndexNow garantiscono indicizzazione.

## Performance GSC — finestre finali omogenee
| Periodo (Pacific Time) | Clic | Impressioni | CTR |
|---|---:|---:|---:|
| 02–08/12/2026 | 9 | 35 | 25,71% |
| 09–15/12/2026 | 6 | 77 | 7,79% |

Impressioni +120%, clic -33,3%: campioni limitati, variazione di composizione query e pagine non controllata; nessun nesso causale stabilito.

28 giorni finali 18/11–15/12, per pagina: homepage 114 impressioni / 21 clic / pos. 3,8; `/chi-siamo/` 90 / 2 / 4,8; `/dialogo-socratico/` 23 / 0 / 14,7; `/formazione/palestra-pensiero-critico/` 17 / 0 / 10,4; `/tirocini/` 7 / 0 / 5,3; `/servizi/` 1 / 0 / 10,0. Query Palestra visibile: «esercizi per sviluppare il pensiero critico», 2 impressioni, 0 clic, pos. 29; altre query possono essere anonimizzate. Tra le query con posizione 8–20, «agorà catania» pos. 20 su 1 impressione, non sufficiente per un intervento su title. Non adottare una politica CTR sulla base di pochi dati.

**GSC scope `generativeAi`**, 18/11–15/12: 99 impressioni e 7 clic sommando le pagine restituite. Sono dati attribuiti dal provider a funzioni Google di ricerca IA; NON equivalgono a citazioni o menzioni nei risultati dei modelli conversazionali. Tracker esterno OpenSEO: non configurato, 0 run. Nessun credito acquistato o utilizzato per generare risposte sintetiche; baseline delle 38 domande non svolta.

**GA4**: richiesta key events `organic_search` 18/11–15/12 restituisce 0 righe; richieste pertinenti e conversioni **non misurabili**, non presumibilmente pari a zero. Il join di 17 candidati GSC non trova righe GA4 corrispondenti.

## Concorrenza — benchmark qualitativo 18/12
Pagine effettivamente aperte e lette, non ranking misurato:
- Consulenza filosofica: https://associazionephronesis.com/chi-siamo/ — metodo, riconoscimenti propri e distinzione esplicita da prestazioni terapeutiche. Per Agorà: documentare metodo e limiti senza suggerire appartenenza o accreditamenti.
- Scuole/formazione: https://www.filoedu.com/corso-online/ — pubblico docente, obiettivi, programma, risorse e modalità descritti. Per Agorà: esibire risorse didattiche originali e destinatari documentati senza inventare corsi o 25 ore.
- Coaching orientativo: https://www.jobstep.it/career-coaching/ — segmentazione per seniority, percorso e CTA. Per Agorà: spiegare il metodo di orientamento filosofico senza qualifiche ICF o promesse di collocamento.
- Progettazione UE: https://euphorianet.it/il-nostro-metodo/ e https://euphorianet.it/formazione/ — cinque fasi esplicite e formazione separata dalla consulenza. Per Agorà: insegnare analisi bisogni/criteri/partenariati, senza redazione esterna retribuita vietata di candidature Erasmus+.

Nessun traffico, posizione, link entrante o costo competitor verificato. Backlink istituzionali European Youth Portal e Spazi Esclusi non riesaminati con un indice backlink: acquisiti confermati = non aggiornabile; nessun invio outreach.

## Causa riproducibile e azione preparata
`formazione/palestra-pensiero-critico/index.html` su main contiene `<noscript>` con **solo un chiarimento del primo passaggio**; il modulo `assets/critical-thinking-v1.js` contiene 8 casi × 5 passaggi, ma richiede JS per l'interazione. Identificata una lacuna reale di fruibilità; NON è dimostrata come causa delle performance Google.

Creati branch `seo/sprint02-palestra-noscript-2026-12-18`, commit [214d379](https://github.com/agorascuoladidialogosocratico-APS/Agor-aps-site/commit/214d37912b3d9737dc3217c89d1cd3014f0e6dcc) e [PR #112 in bozza](https://github.com/agorascuoladidialogosocratico-APS/Agor-aps-site/pull/112). Solo HTML sorgente della Palestra: un caso originale completo in cinque domande con risposte motivate native `<details>`, ricavate dai dati già presenti nello script. Non toccati URL, JS, metadati, grafica, navigazione o aree soci. Verifica contenuto branch dopo scrittura superata; 5/5 `<details>` con chiusura e riferimento al JS invariato. Si tratta di test strutturali sorgente, **non** di prova browser.

CI della PR #112 all'ultima interrogazione: build `queued`, Modern Web Guidance `in_progress`. PR #77 rimane aperta e interviene sullo stesso file: confrontare e riallineare prima del merge. **Non fare merge** senza test CI riusciti, controllo mobile/stampa e QA browser con JS disattivato. Nessun deploy, nessun IndexNow; sito pubblico invariato per la PR #112.

## Blocchi e prossime operazioni
1. P0: richiedere indicizzazione *manualmente* da interfaccia GSC per Generatore, pilota e pagine strategiche; evitare richieste automatiche fittizie.
2. P0: verifica XML sitemap live e continuità del deploy PR108 (articolo, copertina, RSS); possibile solo con fetch/browser pubblico realmente funzionante.
3. P0: superare CI PR112 e verificare la funzionalità con JS disabilitato, mobile, stampa, accessibilità; risolvere interferenza con PR77. Nessun merge ora.
4. P1: valutare la guida Dialogo socratico (23 impressioni, pos 14,7) e la Palestra senza modifica frettolosa dei title; verificare query, SERP e CWV con metodi gratuiti.
5. P1: conversioni GA4, baseline GEO, backlink in entrata veri, test browser; non assegnare valori zero a metriche mancanti.

Stato: **audit e bozza PR reali; nessun deploy pubblico né variazione di indicizzazione attribuibile alla PR**. Costi aggiuntivi 0 €, nessun invio social/email, acquisto, modifica di autenticazione, account o infrastruttura.

## Addendum CI PR #112 (18/12/2026)
Riletti entrambi i run GitHub Actions sul commit `214d37912b3d9737dc3217c89d1cd3014f0e6dcc`: [Validate Agorà Studio build, run 50266885585](https://github.com/agorascuoladidialogosocratico-APS/Agor-aps-site/actions/runs/50266885585) **success** (install Wrangler, verifica build statica, validazione asset Cloudflare, sintassi JavaScript); [Modern Web Guidance audit, run 50266883013](https://github.com/agorascuoladidialogosocratico-APS/Agor-aps-site/actions/runs/50266883013) **success** (scansione legacy). Test strutturali sorgente 5/5 `<details>` e risposta modellata sui dati JS superati. **Restano pendenti** browser reale senza JavaScript, visuale mobile, stampa, XML pubblico, deploy post-merge; PR ancora draft e non unita. Nessun IndexNow.
