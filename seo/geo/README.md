# GEO gratuito — registro operativo
Avvio 2026-12-09. Nessuna API a pagamento, nessun programma di scraping, nessun nuovo workflow o servizio attivato. La directory seo/ è esclusa dal deploy; repository pubblico: non inserire dati personali, screenshot con account o informazioni riservate.

## File
- prompt-map.csv: 38 domande originali, inalterate, con URL obiettivo già presente in sitemap, intento, lacuna ipotizzata e link di apertura manuale. Un URL associato non significa risposta completa, ranking o citazione.
- supplementary.csv: 2 domande aggiuntive, separate dalla baseline 38, sulle risorse PR #65.
- observations.csv: registro append-only, inizialmente con sola intestazione. Nessuna osservazione IA simulata.
- search-sample-2026-12-09.md: campione web ordinario, NON AI Overviews/AI Mode e NON ranking Google.

## Raccolta gratuita
1. Search Console: aprire https://search.google.com/search-console/ e la proprietà Agorà. Verificare report Generative AI/AI generativa e Insights; esportare aggregati di impressioni, clic e CTR se effettivamente disponibili. Il connettore attuale espone il rendimento web, non la vista IA separata. Il risultato vuoto per searchAppearance non dimostra zero citazioni.
2. Per ogni prompt aprire manualmente i due link; osservare AI Overview (se presente) e AI Mode. Usare italiano/Italia, data e contesto comparabile; non forzare l'apparizione delle risposte. Annotare una riga per motore e domanda. answer_status: observed, no_answer, unavailable. Solo per observed compilare brand_mentioned e domain_cited con true/false in base alla risposta effettiva; negli altri casi lasciare vuoto. Se Agorà è citata, registrare gli URL esatti. Non registrare risposte intere o dati account. Nessuna falsa evidenza. Un'assenza in un campione non dimostra assenza universale.
3. Bing Webmaster Tools: https://www.bing.com/webmasters/ — report AI Performance se proprietà verificata e funzione disponibile; registrare citazioni aggregate separatamente. Non creare o modificare account senza autorizzazione.
4. Fonti ufficiali: https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports?hl=it ; https://developers.google.com/search/blog/2026/12/search-generative-ai-insights?hl=it ; https://developers.google.com/search/docs/fundamentals/ai-optimization-guide?hl=it ; https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/ .

## Indicatori e decisioni
Ogni settimana: copertura = controlli effettuati / 76 osservazioni previste (38 x 2); tasso menzione e citazione = osservazioni positive / risposte effettivamente osservate, per motore e finestra omogenea. Separare no_answer e unavailable; denominatore zero => null. Le 2 domande aggiuntive non cambiano la baseline. Misurare GSC e GA4 separatamente; nessun costo senza consenso. Priorità: contenuto pertinente già online ma non indicizzato; poi lacune documentate da domande osservate e fonti. Nessun markup o testo creato solo per manipolare risposte. Mantenere membership differita, URL, privacy e limiti editoriali. Attivazione monitor OpenSEO a pagamento non autorizzata. La routine esistente può consultare questi file, ma la raccolta IA resta manuale finché non è disponibile un canale gratuito autorizzato.
