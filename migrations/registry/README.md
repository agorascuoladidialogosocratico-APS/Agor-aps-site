# Attivazione Registro soci + QR sul sito Agorà
## URL
- Pubblico: /tessere/ (nessun dato personale, QR con token nel frammento URL).
- Privato: /segreteria/registro-soci/ (Cloudflare Access JWT firmato, audience e allowlist amministratori separati dai soci).
- API: POST /api/tessere/verifica e GET /api/tessere/admin/export (quest'ultima protetta).
## Installazione Cloudflare
1. Creare un database D1 dedicato (non usare il DB della chat): `npx wrangler d1 create agora-registro-soci`.
2. Nel wrangler.jsonc, aggiungere il binding d1_databases con binding AGORA_REGISTRY_DB, database_name agora-registro-soci e database_id restituito da Cloudflare. Non inventare l'ID. Applicare la migrazione: `npx wrangler d1 execute agora-registro-soci --remote --file=migrations/registry/0001_registry.sql`.
3. Cloudflare Zero Trust → Access → Applications: creare una app self-hosted con i percorsi /segreteria/registro-soci* e /api/tessere/admin/*, consentendo solo operatori della segreteria. L'accesso a /tessere/ e /api/tessere/verifica deve restare pubblico. Usare l'audience dell'app dedicata e configurare CF_ACCESS_TEAM_DOMAIN (senza sostituire quella già in uso), AGORA_REGISTRY_ACCESS_AUD, AGORA_REGISTRY_ADMIN_EMAILS come secrets; quest'ultimo contiene solo gli indirizzi approvati, separati da virgola. Non usare l'allowlist dei soci.
4. Impostare AGORA_REGISTRY_ENABLED=true solo dopo verifica migrazione e policy; build e deploy. Senza binding, flag e accesso valido, il registro resta indisponibile. Verificare anche la configurazione dei binding esistenti prima del deploy, senza rimuoverli.
5. Eseguire npm test e prove reali con nominativi sintetici: accesso negato anonimo, inserimento pending, ammissione documentata, emissione, scansione, revoca, cessazione, rinnovo. Verificare esito pubblico senza nominativo.
6. Importare i record riservati dal registro locale esclusivamente dopo riconciliazione documentale. Non aggiungere al repository pubblico database, esportazioni, token o QR.
## Operatività
Il codice socio è stabile; le tessere hanno codice e anno distinti. La validità termina al 31 dicembre dell'anno indicato; una revoca o la cessazione blocca la verifica. Il QR contiene un token casuale di 256 bit, il database conserva solo SHA-256. Salvare PNG/URL al momento dell'emissione; se perso, revocare e riemettere. La scansione verifica soltanto lo stato, non l'identità di chi presenta la tessera. Il QR viene prodotto localmente con qrcodejs (MIT). Nessun servizio esterno riceve il codice.
L'archivio iniziale non contiene nominativi reali; esportazione JSON riservata e audit automatico. Il backup D1 deve includere anche gli hash delle tessere, conservato in modo riservato. L'esportazione JSON operativa non è un backup di ripristino.
## Limiti della prima versione
Importazione massiva, riconciliazione quote, editor grafico completo Imago Philosophica, registro formale da convalidare e QR precedenti non migrati: da integrare dopo configurazione. Prima di attivare su dati reali verificare ruoli, conservazione, backup e informativa privacy.

### Collaudo dei permessi e della verifica pubblica

- `AGORA_REGISTRY_ADMIN_EMAILS`: amministratori del registro, già autorizzati; accesso, gestione ed export.
- `AGORA_REGISTRY_PRESIDENCY_EMAILS`: Presidenza; consultazione, ammissioni, emissioni, revoche e cessazioni.
- `AGORA_REGISTRY_SECRETARY_EMAILS`: Segreteria; consultazione operativa e inserimento di nuove posizioni da verificare.
- `AGORA_REGISTRY_EXPORT_EMAILS`: delega esplicita di export per la Segreteria. Da sola non autorizza l'accesso. Non assegnare lo stesso indirizzo a ruoli diversi.
- Lasciare gli indirizzi in secret distinti per ambiente e mantenerli coerenti con l'app Cloudflare Access. Non usare dati reali o il database di produzione nelle anteprime.
- La verifica pubblica richiede il binding Workers `AGORA_QR_RATE_LIMITER`: 20 chiamate in 60 secondi per identità di rete Cloudflare, per singola località. Non è un limite globale garantito. Se la protezione manca o non è disponibile, non interrogare il database. Il codice non registra indirizzi né token QR.
- Il limite di questa modifica è l'area amministrativa: l'accesso personale dei soci, quote e rinnovi dedicati non vengono attivati.
- Eseguire `node migrations/registry/test-isolated.mjs`, `npm run build` e collaudo con browser sull'ambiente isolato. Prima di abilitare la produzione verificare database D1 e binding corretti, Access e autorizzazioni specifiche; mantenere il flag disattivato se un controllo non passa.

### Test ripetibile nel browser

Con Node 24 e Playwright/Chromium installati, eseguire `node migrations/registry/test-browser-isolated.mjs`. Il test apre un server temporaneo solo su loopback, usa il database in memoria, genera chiavi e identità fittizie e blocca le richieste esterne. Non richiede accesso a Cloudflare. Impostare `IMAGO_QA_OUTPUT` a una directory privata fuori dal repository per salvare schermate e PNG di prova. Il test include i POST del browser, la riapertura di un QR nello stesso tab, la revoca, l’export e il diniego per la Segreteria. Non equivale al collaudo di Cloudflare Access o del binding D1 in anteprima.

Il collaudo salva tramite il link nativo `Salva QR PNG` e controlla il file scaricato (640 × 640). Se sono configurati i moduli facoltativi Sharp e jsQR, verifica il contenuto del QR a 640, 320 e 192 pixel.

Il controllo dei ruoli usa cinque identità fittizie. Verifica che il visitatore e l’autenticato non autorizzato non possano vedere il registro o scaricare l’archivio; che la Presidenza possa ammettere, emettere e revocare ma non esportare; e che la Segreteria non ottenga poteri aggiuntivi oltre alla sola esportazione se delegata esplicitamente. L’export registra l’operatore; togliere la delega blocca l’export alla richiesta successiva anche se la sessione rimane aperta. Un’identità assegnata a due ruoli chiude l’accesso amministrativo anziché sommare i permessi.

Prima di abilitare una persona reale, confermare i ruoli con la Presidenza e verificare app Access e Worker con due identità autorizzate distinte nell’ambiente isolato. Non riutilizzare la stessa identità per dimostrare la separazione dei ruoli. Questi test non coprono l’area personale del socio o funzioni amministrative non implementate (quote, rinnovi, documenti).
