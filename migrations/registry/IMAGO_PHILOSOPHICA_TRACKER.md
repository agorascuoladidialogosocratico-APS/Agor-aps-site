# IMAGO PHILOSOPHICA — Tracker operativo
10 dicembre 2026. Nessun nominativo, token, QR personale o segreto.

## Evidenze e decisioni
- IM-01 · P0 · Verificato. main punta a 4686d15ea42110285fa4becd64be1b355f06d144 (PR #75). Cloudflare conferma la versione affbb859 al 100%, Ready, build main del 10 dicembre alle 18:43 UTC; il binding è stato aggiunto successivamente.
- IM-02 · P0 · Parziale. Dominio live: homepage e /tessere/ HTTP 200; registro e export senza autenticazione HTTP 503; endpoint di verifica GET HTTP 405 (previsto POST). La pagina admin mostra autenticazione non configurata. Nessuna prova di validazione di una tessera in produzione.
- IM-03 · P0 · D1 dedicato creato in giurisdizione UE; schema 0001 applicato su D1 Studio (10/10 istruzioni) e verificato. Binding AGORA_REGISTRY_DB collegato al Worker in produzione, senza riutilizzarlo nelle anteprime; CONTACT_EMAIL preservato. Flag non attivato. Cloudflare Access configurato e verificato con accesso istituzionale; il flag dati di produzione resta disattivato. Verificare che i binding persistano al prossimo deploy Git.
- IM-04 · P0 · Corretto in PR #76, non rilasciato. Modulo QR protetto prima di JavaScript e audit obbligatorio per l’export. Commit 16f219f7aac3eb4e92ab8ab286a72377adc80896. Build e suite precedenti passate. Su un Worker di collaudo separato: download 640 × 640 verificato, lettura a 640/320/192 pixel, esito positivo prima della revoca e negativo dopo. Scansione da dispositivo fisico ancora da verificare.
- IM-05 · P0 · Da completare. Limite richieste di verifica, profili amministrativi distinti, separazione dei dati dei soci, regole conservative per backup e log. Prima dei nominativi: Access con utenti di test, verifica positiva da QR sintetico e revoca, esame dei log senza token.
- IM-06 · P0 · Nessun import. La ricognizione istituzionale distingue i fondatori storici e le dichiarazioni raccolte, senza certificare lo stato corrente. Riconciliare le undici posizioni con libro, domande, delibere e quote; nessuna tessera in bozza attivata. Anteprima, idempotenza e report di conflitti da collaudare.
- IM-07 · P1 · Parziale. Registro base e tessera annuale presenti nel codice; anagrafiche complete, delibere, quote, documenti, storico completo e area personale integrata non verificati né rilasciati.
- IM-08 · P1 · Questionario simbolico separato sul ramo feature/imago-questionario-locale: 24 archetipi e percorsi da 8 o 28 domande, con elaborazione locale. Test sintetici passati; verifica browser nativa, editor, formati di stampa e deploy non confermati.
- IM-09 · P0 · Parziale. Migrazione 0001 applicata a SQLite locale con dati sintetici: unicità, ammissione, emissione, revoca, audit e copia con ripristino locale verificati. Non equivale a test di Cloudflare D1 o a un backup produttivo. Ripristino Time Travel verificato separatamente su D1 di collaudo con un record sintetico; non è un backup di produzione. Conservare un punto di rollback prima dell’attivazione.
- IM-10 · P0 · Rilascio sospeso. Lasciare la funzione dati disattivata finché non passano configurazione, collaudo sintetico e riesame. Per rollback: registrare la versione Worker corrente, disattivare la funzione e ripristinare il Worker precedente se necessario; non ripristinare dati D1 sovrascrivendo produzione senza verifica.

## Sei prospettive di revisione interna
Architettura: integrare l’area personale con un identificativo unico. Sicurezza: verificare accessi, ruoli e controllo delle richieste. Database: aggiungere entità separate e stabilire regole per i codici storici. UX: provare tastiera, smartphone, esportazioni e stampa. Amministrazione: distinguere ammissione, quota, tessera e cessazione. QA: testare Access con sessioni di test, scansione fisica, backup e ripristino. Non è una certificazione.

## Riferimenti
PR integrata: https://github.com/agorascuoladidialogosocratico-APS/Agor-aps-site/pull/75
PR difensiva: https://github.com/agorascuoladidialogosocratico-APS/Agor-aps-site/pull/76
Skill fornitore: https://github.com/cloudflare/skills (Cloudflare, Wrangler, Zero Trust, prestazioni; consultate, non installate).
Test Worker e accessibilità: https://developers.cloudflare.com/workers/testing/ e https://playwright.dev/docs/accessibility-testing
Ripristino: https://developers.cloudflare.com/d1/reference/time-travel/
Libri sociali e ammissione: D.Lgs. 117/2017, artt. 15 e 23, testo vigente su Normattiva. Minimizzazione e sicurezza: artt. 5, 25 e 32 GDPR, https://eur-lex.europa.eu/eli/reg/2016/679/oj/?locale=it .
