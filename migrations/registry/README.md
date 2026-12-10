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
