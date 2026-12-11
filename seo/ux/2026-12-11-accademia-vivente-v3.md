# Agorà UX 3.0 — L'Accademia vivente del pensiero
Estensione della proposta PR #80, non redesign pubblicato. Direzione proposta: mantenere il libro immersivo come esperienza culturale, affiancare un accesso operativo rapido. Firma visuale: portico, sole e libro aperto, con architettura geometrica originale; non sostituire il logo ufficiale.
## Riferimenti consultati 11/12/2026
- UI/UX Pro Max https://github.com/nextlevelbuilder/ui-ux-pro-max-skill : sistema, componenti, responsive.
- Frontend Design https://github.com/anthropics/skills/tree/main/skills/frontend-design : direzione artistica, gerarchie e critica dei cliché.
- Impeccable https://github.com/pbakaus/impeccable : ciclo critica, audit, rifinitura.
- Vercel https://vercel.com/design/guidelines : semantica, focus, controlli, form e stati.
- Playwright/axe https://playwright.dev/docs/accessibility-testing : regressioni automatiche e limiti del solo testing automatico.
- DTCG https://github.com/design-tokens/community-group : struttura semantica e riuso dei token.
Metodi adottati manualmente; non installati né eseguiti i pacchetti di skill. Playwright è stato eseguito nell'ambiente locale disponibile, non axe.
## Direzione
Narrativa: «Il pensiero è un luogo da abitare». Palette inchiostro #302b25, carta #f8f0e6, oliva #526247, terracotta scura #874017, oro #e4ba8a. Newsreader e DM Sans nel sito; font di sistema nel prototipo autonomo. Contrasto semantico, nessuna dipendenza runtime esterna.
Quattro porte (apprendere, partecipare, approfondire, collaborare). Cinque percorsi (docente, studente, lettore, partner, socio). Biblioteca ricercabile per formato: strumenti, schede, letture. Magazine con gerarchia editoriale e link reali. Area soci solo link informativo ufficiale: niente dati, login o permessi modificati. 
## Prototipo consegnato in chat
HTML standalone agora-accademia-vivente.html (23665 byte alla prima verifica), screenshot agora-ux-desktop.png e agora-ux-mobile.png. File non presenti in GitHub; non affermare che siano pubblicati. Marchio A segnaposto esplicitamente dichiarato. Nessun tracking o form.
QA Chromium tramite Playwright set_content sul testo HTML locale: 320/375/390/768/1280 px senza overflow; apertura/chiusura menu Escape, tab destinatari con frecce, filtro Strumenti (2 risultati), ricerca argomentazione (1), stato vuoto e assenza di errori JS non gestiti, pass. Primo tentativo file:// bloccato dall'amministratore, nessuna navigazione live. Screenshot desktop 1280x900 e mobile 390x844 esaminati. Nessun audit axe, VoiceOver, Safari, CWV, test utenti o collaudo di tutti i 66 URL.
## Procedura qualità per ogni sprint
1. Inventario pagina/template e percorso utente; foto prima e dopo, misure baseline; preservare contenuto, canonical, URL e funzione.
2. Scegliere una firma visiva coerente, evitare griglie uniformi senza gerarchia e decorazioni senza scopo.
3. Progettare stati vuoto, errore, caricamento, successo e no-JS; ridurre movimento, verificare contrasto e focus, usare elementi HTML nativi.
4. Implementare in branch isolato, sorgenti e output allineati; nessun framework nuovo senza motivazione.
5. Critica indipendente in sei dimensioni: identità 20, chiarezza 20, ergonomia 20, accessibilità 20, performance 10, robustezza 10. Rubrica proposta, non voto misurato; un difetto bloccante impedisce approvazione indipendentemente dal punteggio.
6. Gate CI: test preesistenti, screenshot responsive, percorso completo da tastiera, link, URL contract, privacy. Axe e test manuali dopo valutazione dipendenze; misure lab distinte dai CWV campo. Nessun merge se rischio registro/worker o regressione.
## Passo successivo
UX0 completare inventario a batch dei 66 URL e rotte pubbliche fuori sitemap; UX1 componenti comuni in prototipo isolato e test; UX2 solo dopo valutazione, adattare generatori e stili conservando menu/URL e libro. Aree riservate solo fixture, approvazione specifica prima di integrazione. Social/Buffer invariati.
