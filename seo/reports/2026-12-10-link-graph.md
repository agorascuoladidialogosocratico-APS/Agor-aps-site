# Audit grafo interno e percorsi contestuali — 10 dicembre 2026

## Metodo ed evidenze
Ripresa del ciclo precedente (seo/reports/2026-12-10.md), non nuova finestra di rendimento Google. Snapshot sorgente immutabile feaec434b3d1d04ab19ddd257d2dd764f71faabf. Letti sitemap.xml e tutti i 64 HTML, in quattro gruppi da 16. Estrazione tag anchor href, canonical, robots/googlebot, title e description; normalizzazione di URL assoluti sul medesimo host e root-relative, rimozione query/fragment/index.html. Nessun href relativo senza slash rilevato. Archi deduplicati per coppia pagina origine/destinazione (esclusi self-link); inclusi menu, footer, contesto e card, esclusi link verso URL fuori sitemap. Non è un crawl DOM live e non misura click utenti. Nessun link personale aggiunto in homepage. Portfolio confermato noindex,follow nel sorgente.

- 64/64 canonical corrispondenti all'URL sitemap, 64 title, 64 description; nessun noindex rilevato sulle 64 pagine.
- 946 collegamenti distinti tra pagine della sitemap, zero orfani; profondità minima da homepage: 1 radice, 13 pagine a un clic, 50 a due clic. La fonte principale di scoperta del Magazine è l'indice.
- Sovrapposizione con 30 URL indicizzati nell'ispezione del 10/12 già registrata: non inferire causalità o nuovo stato Google.

| Destinazione | Origini distinte | Origini indicizzate | Profondità |
|---|---:|---:|---:|
| /formazione/ |42|20|1|
| /progetti/agora-libera/ |3|1|2|
| /progetti/agoghe-megara/ |2|1|2|
| /servizi/ |8|3|2|
| /servizi/consulenza-filosofica/ |6|1|2|
| /servizi/coaching-orientativo/ |7|1|2|
| /servizi/formazione-facilitazione/ |10|3|2|
| /servizi/progettazione-europea/ |5|1|2|
| /chi-siamo/gioele-pio-fragale/ |7|1|2|
| /magazine/platone-lachete-coraggio/ |11|4|2|
| /magazine/platone-alcibiade-cura-di-se/ |9|4|2|
| /magazine/laboratorio-dialogo-socratico-scuola-45-minuti/ |17|9|2|

## Intervento
PR #67 https://github.com/agorascuoladidialogosocratico-APS/Agor-aps-site/pull/67, head 60b4e83a8baa9673a45cc8c0ba5d792a8cf7b39d, merge 0cf5f56d4b33b997e95e12685b29f6690814a049.
Modificati quattro file: scripts/generate-pages.mjs, dialogo-socratico/index.html, progetti/soda-labs/index.html, sitemap.xml. Controllo diff 6 aggiunte/6 eliminazioni, quattro collegamenti contestuali:
- /dialogo-socratico/ → /progetti/agora-libera/, /servizi/coaching-orientativo/, /progetti/agoghe-megara/ (distingue iniziativa associativa, servizio e concept preliminare).
- /progetti/soda-labs/ → /servizi/progettazione-europea/ (risorsa per analisi bisogni/obiettivi/indicatori, non risultato del progetto).
- Le quattro destinazioni passano nel sorgente da una a due origini già indicizzate secondo lo snapshot GSC precedente; origini totali rispettivamente 3→4, 7→8, 2→3, 5→6. Quattro archi aggiunti, 946→950 per differenza verificata, non nuovo crawl integrale. Nessun URL aggiunto.
- Date lastmod delle due pagine sorgenti aggiornate al 10/12 anche nella sitemap persistente. Fonte Google: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap.
- CI PR 48497260022 e CI post-merge 48497336094: build statica, validazione asset Cloudflare e sintassi JS tutte success. Rilettura su main conferma entrambi i paragrafi e date. Nessuna modifica a grafica, homepage, privacy, area soci o workflow.
- Audit pubblico dopo merge a7ad7811-6331-4d28-be49-e758ef63d695, 50 pagine (limite gratuito), entrambe le pagine HTTP 200 e tecnicamente indicizzabili ma dati invariati rispetto all'audit precedente: Dialogo socratico 752 parole/21 link; SODA-LABS 360 parole/13 link. Web diretto non recuperabile; XML pubblico e ancore esatte non verificati. Non dichiarare deploy completato. Nessun IndexNow inviato, nessuna richiesta Google.

## Priorità successiva
Verificati 10 articoli di archivio già indicizzati nello snapshot Google: sette riportano esattamente Gioele Pio Fragale come autore con fonte Internet Archive presente nell'HTML, nessuno dei sette ha collegamento al profilo istituzionale. Sono: Three ways to read a philosophy book, antropologia strutturale, Kant, ecologia, Zarathustra, Komi Can't Communicate, Il reale colpevole. Gli altri tre sono attribuiti ad Alessandro Agnello o Mario Guarnera: non associarli al profilo Gioele. Proposta, non implementata: verificare attribuzioni CMS/archivio e aggiungere byline collegata esclusivamente per autori effettivamente verificati con profili pubblici, senza homepage o portfolio noindex; PR e build gate. Nessuna nuova pubblicazione di articoli, social, email, acquisizione backlink, costo o osservazione IA. Rendimento GSC non ripetuto a distanza di minuti, nessun effetto di ranking attribuito a questo ciclo. Ricontrollare deploy delle due pagine prima di IndexNow e completare richiesta Google manuale.
