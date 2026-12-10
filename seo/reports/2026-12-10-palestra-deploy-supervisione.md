# Verifica pubblica complessiva didattica — 10/12/2026, ore 11:57 Europe/Rome
Ambito: sprint 02; nessun altro sprint avviato. PR73 già integrata, merge 4f6756d5d26a13fe1d39f1d19af75234bbb58179. Riletti main, HTML ee4414161f78a723ea36af025146d92d25d59922, JS 39ee164dad1e6202291fb20b780e7f686399b360, test 8e3762e0f295bb2cfa03255dbfa8b653134fbdcb, formazione 7fc4ae019ec7395691796b7f26ef225b2acbdb6c, sitemap lastmod 10/12 e package test. Riletti job CI 48529727243 e 48529855747: tutti success, build statica, dry run Cloudflare e sintassi. Test 40 esercizi, feedback e navigazione DOM simulata, non browser reale.
## Audit pubblici
| Risorsa | HTTP | Parole | Link | Audit |
|---|---|---|---|---|
| /formazione/ | 200 | 903 (882 prima) | 22 (21 prima) | c64504f8-6e48-40a7-80e0-802aced388bd |
| /formazione/generatore-domande-socratiche/ | 200 | 596 | 6 | 04a04a73-85b8-4825-931c-11f11416fe54 |
| /magazine/laboratorio-dialogo-socratico-scuola-45-minuti/ | 200 | 1168 | 20 | 7bf7f69f-ef50-4769-a6f7-b64313e6132a |
| /assets/risorse/laboratorio-socratico-kit-45-minuti/ | 200 | 419 | 1 | ced16ea2-e336-45f3-ac56-c3b0b2f5a0cd |
| /formazione/palestra-pensiero-critico/ | 200 (prima 404) | 255 | 5 | b7d9fc68-597e-4566-9b7d-ef5908a3ab8f |
| /assets/socratic-generator-v2.js | 200 | — | — | 419968c0-278a-4b56-b348-acee9a9ab89b |
| /assets/critical-thinking-v1.js | 200 | — | — | c91fcc8a-a01b-4b51-bb6d-b86bafdb728f |
La formazione rileva anche la nuova Palestra nel crawl. Palestra, generatore, formazione e articolo indexable e in sitemap; kit noindex intenzionale. Audit: unico rilievo informativo titolo Palestra 69 caratteri rispetto soglia suggerita 60, duplicato in audit formazione/Palestra; zero rilievi negli audit generatore e articolo. Non è errore di indicizzazione né priorità urgente; nessuna modifica applicativa in questo ciclo. Tempo risposta HTTP 11/13/19/35/12 ms rispettivamente per formazione/generatore/articolo/kit/palestra, non CWV. JS HTTP 200 non equivale a verifica byte/MIME o esecuzione. DNS curl in container fallito (6: Could not resolve host) anche in questa verifica. QA browser reale, layout, stampa effettiva di strumenti interattivi e CWV non verificati; kit QA locale A4 precedente resta valido per blob invariato. 
## Ricerca
GSC: formazione e articolo rilevati non indicizzati; generatore e Palestra sconosciuti a Google; kit sconosciuto coerentemente con noindex intenzionale. IndexNow formazione + Palestra: 2 submitted, 0 skipped; nessun reinvio delle altre pagine. Nessuna richiesta Google manuale eseguita, nessuna posizione o volume inventato.
## Supervisione
Automazione Agorà SEO Autopilot riletta tramite peek: attiva, cadenza DAILY 08:00, prossimo ciclo 11/12/2026 ore 08:00 Europe/Rome, append SUPERVISIONE DIDATTICA presente. Nessuna nuova automazione. Nessuna spesa, social o modifica altri sprint. Prossimo: QA browser reale, richiesta Google manuale, monitoraggio GSC, eventuale titolo più conciso dopo valutazione. 
