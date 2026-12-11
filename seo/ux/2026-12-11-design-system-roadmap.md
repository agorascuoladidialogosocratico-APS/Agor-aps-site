# Agorà UX Design 2.0 — proposta tecnica 11/12/2026
Stato: proposta e baseline sorgente; nessuna modifica al sito pubblico. Mandato: pensare a implementazione trasversale. Non implica autorizzazione a cambiare autenticazione, registro, dati personali o infrastruttura. Preservare URL, grafica immersiva, privacy, contenuti, SEO, Buffer, portfolio noindex e assenza di collegamento personale diretto dalla homepage. 
## Baseline verificata
Main 492f641c874eb7d62c854b874910497faa88e0d0, sitemap 66 URL. Campione sorgente 9 pagine: home, formazione, generatore, palestra, servizi, progetti, magazine, contatti, partecipa. Tutte main, H1 e skip link presenti nel campione; non certificazione di accessibilità. Home usa CSS bundle e nav rapida con Chi siamo, Progetti, Magazine, Tirocini e ESC, Partecipa; formazione usa CSS inline e nav distinta; generatore e palestra CSS inline, senza nav esplicita, link di ritorno nel contenuto; servizi CSS inline e nav correlata; progetti/contatti/partecipa usano sections.css, people.css, accessibility.css, experience.css, visual-story.css, site-polish.css, whatsapp-chat.css, cinematic-system.css; magazine usa sections.css, magazine.css, cinematic-system.css, whatsapp-chat.css e nav distinta. Homepage live letta via web: quattro porte di ingresso, esperienza con opzioni di salto. Nessuna verifica visiva mobile o test utenti reale in questo ciclo. Tentativo inventario 66 sorgenti interrotto per limite chiamate; non dichiarato completato. PR77 e PR79 aperte; non sovrapporre modifiche ai file interessati.
## Principio
Un solo linguaggio visivo, due modalità complementari: esplora il libro / raggiungi un obiettivo. Nessuna homepage rifatta alla cieca; percorso rapido già esistente va migliorato. Menu: mantenere tutti i collegamenti esistenti, organizzare macro-aree Home, Chi siamo, Formazione, Progetti e opportunità, Magazine, Servizi, Partecipa, Contatti. Area riservata separata, non esporre dati o modificare controlli accesso. Menu e focus coerenti, breadcrumb, link di ritorno e titolo esplicito; non sovraccaricare mobile.
## Roadmap e gate
UX0 inventario: tutti gli URL sitemap e URL fuori sitemap pubblici/riservati da contratto URL e rotte autorizzate; template, componenti, stili, percorsi, screenshot 320/375/390/768/1280, tastiera, zoom 200%, motion ridotto, errori, CWV. Separare fonte e live; non aprire dati soci. 
UX1 fondazione: token semantici, tipografia locale Newsreader e DM Sans, colori derivati dagli asset esistenti, spacing, focus, componenti pulsanti/card/form/notice/breadcrumb; layer CSS circoscritto, senza framework nuovo. Prototipo non pubblico; contrasto da testare. Nessuna sostituzione del logo.
UX2 navigazione: sorgenti generate-pages.mjs e generate-magazine.mjs e home bundle/template; mappare sorgenti delle pagine statiche. Prototipare menu comune preservando link e privacy, nessun link personale diretto in home. Interazioni tastiera, chiusura Escape, focus e responsive. Test no-JS e menu attuale prima di sostituzione.
UX3 formazione e strumenti: schede per intento, accesso diretto, stampa, errori e feedback, conservare 288 combinazioni e 40 esercizi, kit noindex. Test DOM e Chromium già presenti; non alterare funzionalità.
UX4 magazine: gerarchia di lettura, filtri per rubriche, navigazione tra contenuti pertinenti; progressive enhancement, articoli e RSS invariati, link canonici e asset social preservati.
UX5 servizi/progetti/opportunità: schede per destinatario, stato progetto, requisiti e CTA pertinenti; nessuna promessa non documentata; form contatti, adesione, tirocinio testati con mock e senza invii reali.
UX6 aree riservate: solo prototipo UX su dati fittizi e audit autorizzato; modifiche frontend isolate, nessun cambio permessi, database, QR, API, autenticazione, noindex. Necessaria approvazione specifica prima di integrazione.
UX7 social e documenti: allineare copertine, caroselli 4:5, storie 9:16, A4 e palette. Nessuna modifica della coda Buffer senza verifica.
UX8 QA finale: test unitari, browser e regressioni per template e percorsi, diff URL/canonical/noindex, test mobile, Safari/VoiceOver manuali se disponibili, collaudo live dopo deploy. PR per sprint, CI obbligatoria e blocco merge se fallimento o rischio estraneo; misurare prima/dopo senza inventare metriche.
## Criteri proposti
- 100% URL inventariati e classificati; 0 link interni rotti, 0 regressioni note sui percorsi primari, 0 overflow a 320/375/390/768/1280 salvo componenti con scorrimento intenzionale e accessibile.
- WCAG 2.2 AA come obiettivo, non certificazione; target minimo 24x24 CSS px salvo eccezioni/spacing (2.5.8), preferire 44x44 per controlli principali; focus non nascosto (2.4.11), contrasto testo 4.5:1 normale, 3:1 grande, verifica componenti e stati. 
- Core Web Vitals obiettivo al 75° percentile: LCP <=2.5 s, INP <=200 ms, CLS <=0.1. Dati di campo e laboratorio separati; non dichiarare target raggiunti senza misurazione.
- Test di usabilità: raggiungere risorsa per docente, trovare opportunità giovane, capire adesione, contatto partner, leggere articolo, accesso socio autorizzato con fixture. Misurare successo, errori, tempo e passaggi, senza raccogliere PII.
- Nessun nuovo costo, framework o tracciamento invasivo. OpenSEO Lighthouse risultava senza crediti; usare strumenti locali gratuiti ove disponibili.
## Riferimenti consultati
https://agora-scuoladidialogosocraticoecittadinanzattiva.site/
https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
https://web.dev/articles/vitals
## Prossimo
Completare UX0 con inventario a batch e screenshot, poi UX1 prototipo e prima PR applicativa. Non cambiare main in questa fase.
