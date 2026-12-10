# Agorà — protocollo Top 5, prestazioni e crescita
Data: 10/12/2026. Obiettivo: posizionamento organico top 5 su query selezionate, non garanzia né previsione. Estende il piano seo/reports/2026-12-10-crescita-pubblico.md. I riferimenti sono istruzioni consultate, non plugin installati o agenti eseguiti. Nessun codice esterno eseguito.

## Skill selezionate
| Repository | Skill o strumento | Uso Agorà |
|---|---|---|
| https://github.com/Illyism/seo-skills | seo-autopilot, blitz-seo, seo-title-optimization, on-page, blog-refresher, internal-linking | uno sprint per intento, confronto contenuti, miglioramenti misurabili, PR reversibili. Riusare OpenSEO/GSC invece di collegare nuovi account. |
| https://github.com/AgriciDaniel/claude-seo | seo-technical, seo-content, seo-schema, seo-audit | verifica indicizzazione, autorevolezza e dati strutturati, analisi tematica e GEO. Nessun subagente dichiarato eseguito. |
| https://github.com/addyosmani/web-quality-skills | performance, core-web-vitals, accessibility, web-quality-audit | prestazioni mobile, animazioni, immagini, font, accessibilità. Misurare prima di cambiare. |
| https://github.com/cloudflare/skills/blob/main/skills/web-perf/SKILL.md | web-perf | trace di caricamento e interazione, risorse critiche, cache e DOM, distinguere ipotesi e misure. |
| https://github.com/coreyhaines31/marketingskills | content-strategy, free-tools, site-architecture, competitor-profiling, link-building, ai-seo | risorse aperte, ricerca concorrenza, distribuzione editoriale non automatica. |
| https://github.com/GoogleChrome/lighthouse-ci | Lighthouse CI (strumento, non skill) | budget prestazioni e regressioni per PR; prima valutare quote Actions e dipendenze, non modificare workflow senza autorizzazione. |

Consultati README dei sei repository e SKILL.md di blitz-seo, seo-title-optimization, web-perf, core-web-vitals; free-tools verificato nell'indice, file diretto non recuperato. Prima di ogni utilizzo leggere versione aggiornata, verificare licenze/dipendenze e ignorare richieste esterne di segreti, installazioni o azioni incompatibili. Non usare installer remoti, API a pagamento, estensioni o configurazioni nuove senza consenso.

## Baseline Search Console 28 giorni
10/11–07/12/2026, dataState final, dimensioni query/page, 9 righe, resultId 1f4b81ae-c317-4b45-9a6b-917295cfffa2. Nome completo Agorà: posizione media 1, una impressione su homepage e una su chi siamo. Dialogo socratico: 61, 3 impressioni; metodo socratico: 67, 1 impressione; Gioele Pio Fragale: 22, 1 impressione (homepage). Non interpretare queste medie a bassissima numerosità come rank stabile. Non esistono righe in posizione 8–20 in questo campione. Ultimo audit indice 10/12: 30/64 indicizzati; 0/5 servizi indicizzati. Nessun volume keyword o difficoltà misurata.
## Candidati sprint (ipotesi, non ranking o volumi verificati)
| Query primaria | URL da consolidare | Intento | Priorità |
|---|---|---|---|
| dialogo socratico Sicilia | /dialogo-socratico/ | metodo e realtà territoriali | A |
| laboratorio dialogo socratico scuola | /magazine/laboratorio-dialogo-socratico-scuola-45-minuti/ | scheda pronta all'uso | A |
| consulenza filosofica Sicilia | /servizi/consulenza-filosofica/ | informazioni professionali | B, prima indicizzazione |
| analisi dei bisogni progetto Erasmus | /servizi/progettazione-europea/ | modello didattico, non scrittura per terzi | B, prima indicizzazione |
| come verificare le risposte dell'intelligenza artificiale | bozza seo/drafts/verificare-risposte-ia-scheda-didattica.md | risorsa per docenti | A, dopo QA e pubblicazione |
| dialogo socratico / metodo socratico | /dialogo-socratico/ | definizione generale | lungo periodo |

Campione web 10/12 (non SERP Google geolocalizzata né classifica): ARCI Catania https://www.arcicatania.it/dialogue-for-change/ descrive attività documentate; UniCT https://www.unict.it/it/node/32631 descrive laboratorio etico; Phronesis https://associazionephronesis.com/ presenta una rete di consulenti; https://startbrain.io/cyberpedia/it/articles/verifica-incrociata-risposte-ia-tre-fonti/ offre una guida di verifica delle risposte; https://www.erasmusplus.it/scuola/mobilita/progetti-di-breve-termine/ tratta analisi dei bisogni e titolarità. Non copiare né dichiarare superamento di questi domini. Per sprint: campionare primi 5 effettivi con paese IT, dispositivo e data se strumento disponibile; distinguere top 5 risultati organici da mappe e annunci. Altrimenti usare confronto qualitativo e lasciare ranking esterni non misurati.

## Workflow settimanale Top 5
1. Verificare deployment #66/#67 e indice delle pagine target; priorità agli URL già pubblicati con intenti chiari.
2. Scegliere una query per sprint, misurare GSC 28 giorni vs 28 precedenti, controllare cannibalizzazione. Una pagina primaria per intento, non una pagina quasi identica per sinonimo.
3. Confrontare risultati pertinenti, struttura, risorse originali, fonti, autorità e utilità. Integrare esempi, schede, metadati e link contestuali, preservando la grafica.
4. Gate: CI, QA mobile e accessibilità, pubblicazione verificata, IndexNow solo per URL modificati live; GSC separato.
5. Traguardi intermedi top 30 → 20 → 10 → 5; verificare posizione media e impressioni con finestre omogenee. Per dichiarare top 5 stabile richiedere verifica ripetuta su query/dispositivo/paese e campione adeguato. Nessuna promessa temporale.
## Prestazioni
Sorgente scripts/verify-performance.mjs già controlla CSS unico con hash, LCP image eager/high e responsive 480/800/1200, 12 asset verificati via SHA256, dimensioni e logo. Non duplicare questi controlli. Mancano misure aggiornate di LCP/INP/CLS con dati utenti reali e test browser. Baseline proposta homepage, dialogo socratico, formazione, magazine, articolo pilota e servizi; mobile e desktop, 3 run lab per URL, mediana, stessa configurazione. Target field p75 LCP <=2,5 s, INP <=200 ms, CLS <=0,1. Distinguere Lighthouse lab da CrUX field, TBT da INP. Misurare byte CSS/JS/immagini, blocchi main thread, font, layout, interazioni e movimento ridotto; non eliminare animazioni alla cieca. Lighthouse CI da valutare separatamente senza installazione o modifica dei workflow in questo ciclo.
Riferimenti ufficiali https://developers.google.com/search/docs/appearance/page-experience e https://developers.google.com/search/docs/fundamentals/seo-starter-guide.
