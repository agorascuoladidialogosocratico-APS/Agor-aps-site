import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {buildPeopleSection,buildPeopleProfilePages} from './people-pages.mjs';
const keys=["association","method","projects","opportunities","contact","transparency","governance","home","whatsapp","identity"];
const D=Object.fromEntries(keys.map(key=>[key,JSON.parse(readFileSync('content/'+key+'.json','utf8'))]));
const buildPages=function buildPages(D){
 const e=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
 const base="https://agora-scuoladidialogosocraticoecittadinanzattiva.site";
 const email="agora.scuoladidialogosocratico@gmail.com";
 const mailto=subject=>"mailto:"+email+"?subject="+encodeURIComponent(subject);
 const runts="https://servizi.lavoro.gov.it/runts/it-it/Ricerca-enti";
 const internal=[["/chi-siamo/","Chi siamo"],["/progetti/","Progetti"],["/tirocini/","Tirocini"],["/volontariato-esc/","ESC"],["/magazine/","Magazine"],["/partecipa/","Partecipa"],["/sostienici/","Sostienici"],["/contatti/","Contatti"]];
 const card=(title,body,tag="")=>`<article class="info-card">${tag?`<p class="tag">${e(tag)}</p>`:""}<h3>${e(title)}</h3>${body}</article>`;

 const allowedImage=(value,fallback)=>typeof value==='string' && /^\/assets\/[a-z0-9_-]+\.webp$/i.test(value)?value:fallback;
 const photographs=[
  {src:allowedImage(D.home.hero.image,'/assets/agora_gruppo_home.webp'),alt:D.home.hero.imageAlt||'Gruppo di partecipanti ad Agorà riuniti a un tavolo',label:'Le persone'},
  {src:allowedImage(D.method.image,'/assets/agora_dialogo.webp'),alt:D.method.imageAlt||'Partecipanti seduti attorno a un tavolo',label:'Il dialogo'},
  {src:allowedImage(D.association.image,'/assets/agora_chi_siamo.webp'),alt:D.association.imageAlt||'Partecipanti di Agorà all’aperto',label:'La comunità'},
  {src:allowedImage(D.projects.featured.image,'/assets/agora_viaggio.webp'),alt:D.projects.featured.imageAlt||'Binari ferroviari al tramonto',label:'Il viaggio'}
 ];
 const photoForPath={
  '/chi-siamo/':2,'/progetti/':3,'/progetti/soda-labs/':1,'/progetti/odisseo-philosophorum/':3,
  '/tirocini/':1,'/volontariato-esc/':0,'/partecipa/':2,'/contatti/':0,
  '/trasparenza/':2,'/privacy/':1,'/accessibilita/':1
 };
 const visualThemes={
  '/chi-siamo/':'community','/progetti/':'projects','/progetti/soda-labs/':'method',
  '/progetti/odisseo-philosophorum/':'travel','/tirocini/':'method','/volontariato-esc/':'travel',
  '/partecipa/':'community','/contatti/':'contact','/trasparenza/':'community',
  '/privacy/':'method','/accessibilita/':'method'
 };
 const projectGalleryPaths=new Set(['/chi-siamo/','/progetti/','/tirocini/','/partecipa/']);
 const picture=(photo,lazy=true)=>{const src=photo.src;const low=src.replace(/\.webp$/,'-480.webp');const mid=src.replace(/\.webp$/,'-800.webp');return '<img src="'+e(src)+'" srcset="'+e(low)+' 480w, '+e(mid)+' 800w, '+e(src)+' 1300w" sizes="(max-width:760px) 94vw, 60vw" alt="'+e(photo.alt)+'" width="1300" height="731" decoding="async" loading="'+(lazy?'lazy':'eager')+'"' +(lazy?'':' fetchpriority="high"')+'>';};

 const pageSeoTitles={
  '/chi-siamo/':'Chi siamo: identità e attività',
  '/dialogo-socratico/':'Dialogo socratico: metodo e laboratori',
  '/progetti/':'Progetti Erasmus+ e cittadinanza',
  '/progetti/soda-labs/':'SODA-LABS: dialogo per la democrazia',
  '/progetti/odisseo-philosophorum/':'Odisseo Philosophorum: DiscoverEU',
  '/tirocini/':'Tirocini universitari con Agorà',
  '/volontariato-esc/':'Volontariato ESC con Agorà',
  '/partecipa/':'Come partecipare ad Agorà',
  '/contatti/':'Contatta Agorà APS',
  '/trasparenza/':'Trasparenza e RUNTS di Agorà',
  '/privacy/':'Privacy e protezione dei dati',
  '/accessibilita/':'Accessibilità del sito Agorà'
 };
 const p=(path,title,desc,eyebrow,body)=>{
   const canonical=base+path;
   const leadPhoto=photographs[photoForPath[path]??(path.startsWith('/chi-siamo/')?2:0)];
   const theme=visualThemes[path]||'community';
   const heroVisual='<figure class="visual-cover-photo">'+picture(leadPhoto,false).replace('<img ','<img data-cinema-depth="0.10" ')+'<figcaption><span class="visual-photo-count">AGORÀ / VISIONI</span><span>'+e(leadPhoto.label)+'</span></figcaption></figure>';

   const sceneByTheme={
    community:{asset:'/assets/cinema-olive-tree.svg',title:'Persone, idee, comunità'},
    projects:{asset:'/assets/cinema-columns.svg',title:'Le idee costruiscono possibilità'},
    method:{asset:'/assets/cinema-curtain.svg',title:'Il dialogo cambia le prospettive'},
    travel:{asset:'/assets/cinema-olive-tree.svg',title:'Attraversare e interrogare'},
    contact:{asset:'/assets/cinema-columns.svg',title:'La prossima domanda è tua'}
   };
   const scene=sceneByTheme[theme]||sceneByTheme.community;
   const sceneVisual='<div class="cinema-scene-art" aria-hidden="true"><img class="cinema-scene-asset" data-cinema-depth="0.28" src="'+scene.asset+'" alt="" width="1200" height="1100" loading="lazy" decoding="async"><span class="cinema-scene-orb" data-cinema-depth="-0.15"></span><span class="cinema-scene-label">'+e(scene.title)+'</span></div>';
   const interludeByTheme={
    community:['Ogni voce può cambiare la storia.','La partecipazione comincia da chi ascoltiamo.','/partecipa/','Partecipa'],
    projects:['Le idee diventano cammini.','Scopri come il confronto si traduce in percorsi educativi e civici.','/progetti/','Esplora i progetti'],
    method:['La domanda è solo l’inizio.','Nel dialogo socratico ogni risposta può aprire una nuova ricerca.','/dialogo-socratico/','Approfondisci il metodo'],
    travel:['Muoversi è cambiare sguardo.','I progetti europei sono occasioni per incontrare differenze reali.','/progetti/','Scopri le opportunità'],
    contact:['La prossima domanda è tua.','Scrivi, proponi e prendi parte alla comunità Agorà.','/partecipa/','Entra nella comunità']
   };
   const interludeConfig=interludeByTheme[theme]||interludeByTheme.community;
   const includeInterlude=!['/privacy/','/accessibilita/','/trasparenza/'].includes(path);
   const interlude=includeInterlude?'<section class="cinema-interlude cinema-motion-target" aria-label="Prosegui il viaggio in Agorà"><div><small>Agorà / Dialoghi in movimento</small><h2>'+e(interludeConfig[0])+'</h2><p>'+e(interludeConfig[1])+'</p><a href="'+interludeConfig[2]+'">'+e(interludeConfig[3])+' ↗</a></div><img src="'+scene.asset+'" alt="" loading="lazy" decoding="async" width="1200" height="1100" data-cinema-depth="0.18"></section>':'';
   const stagedBody=body.replace(/class="info-section"/g,'class="info-section cinema-motion-target"');

   const visualGallery=projectGalleryPaths.has(path)?'<section class="visual-gallery" aria-label="Fotografie delle esperienze di Agorà"><div class="visual-gallery-heading"><span>La nostra galleria</span><p>Il dialogo è fatto di persone, luoghi e incontri.</p></div><div class="visual-gallery-grid">'+photographs.filter(p=>p.src!==leadPhoto.src).map((photo,i)=>'<figure class="visual-gallery-item">'+picture(photo,true)+'<figcaption><span>0'+(i+1)+'</span> '+e(photo.label)+'</figcaption></figure>').join('')+'</div></section>':'';

   const orgId=base+'/#agora';
   const siteId=base+'/#website';
   const isPerson=/^\/chi-siamo\/[^/]+\/$/.test(path);
   const seoTitle=(path==='/chi-siamo/gioele-pio-fragale/'?'Gioele Pio Fragale – Filosofo e formatore':pageSeoTitles[path]||title)+' | Agorà APS';
   const bc=[{'@type':'ListItem',position:1,name:'Agorà APS',item:base+'/'}];
   if(path.startsWith('/progetti/')&&path!=='/progetti/')bc.push({'@type':'ListItem',position:2,name:'Progetti',item:base+'/progetti/'});
   if(isPerson)bc.push({'@type':'ListItem',position:2,name:'Chi siamo',item:base+'/chi-siamo/'});
   bc.push({'@type':'ListItem',position:bc.length+1,name:title,item:canonical});
   const schema=JSON.stringify({'@context':'https://schema.org','@graph':[
    {'@type':'NGO','@id':orgId,name:'Agorà – Scuola di Dialogo Socratico e Cittadinanza Attiva APS',alternateName:'Agorà APS',url:base+'/',logo:{'@type':'ImageObject',url:base+'/assets/agora_icon.png'},email,description:'Associazione di promozione sociale per dialogo socratico, educazione non formale e cittadinanza attiva.',sameAs:(D.identity.externalProfiles||[]).map(p=>p.url)},
    {'@type':'WebSite','@id':siteId,name:'Agorà APS',url:base+'/',inLanguage:'it-IT',publisher:{'@id':orgId}},
    {'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:bc},
    {'@type':isPerson?'ProfilePage':'WebPage','@id':canonical+'#pagina',url:canonical,name:title,description:desc,inLanguage:'it-IT',...(isPerson?{mainEntity:{'@id':canonical+'#persona'}}:{}),
     isPartOf:{'@id':siteId},breadcrumb:{'@id':canonical+'#breadcrumb'},primaryImageOfPage:{'@type':'ImageObject',url:base+leadPhoto.src}}
   ]}).replace(/</g,'\\u003c');
   const nav=internal.map(([url,label])=>`<a href="${url}"${path===url?' aria-current="page"':""}>${e(label)}</a>`).join("");
   return `<!doctype html>
<html lang="it"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#b85628">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<title>${e(seoTitle)}</title><meta name="description" content="${e(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Agorà APS"><meta property="og:locale" content="it_IT"><meta property="og:title" content="${e(seoTitle)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${canonical}">
<meta property="og:image" content="${base}${leadPhoto.src}"><meta property="og:image:alt" content="${e(leadPhoto.alt)}"><meta property="og:image:width" content="1300"><meta property="og:image:height" content="731">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(seoTitle)}"><meta name="twitter:description" content="${e(desc)}"><meta name="twitter:image" content="${base}${leadPhoto.src}">
<link rel="icon" type="image/png" href="/assets/agora_icon.png">
<link rel="alternate" type="application/rss+xml" title="Agorà Magazine" href="/magazine/rss.xml">
<link rel="stylesheet" href="/assets/sections.css?v=20261111"><link rel="stylesheet" href="/assets/people.css?v=20261122"><link rel="stylesheet" href="/assets/accessibility.css?v=20261111"><link rel="stylesheet" href="/assets/experience.css?v=20261111"><link rel="stylesheet" href="/assets/visual-story.css?v=20261111"><link rel="stylesheet" href="/assets/site-polish.css?v=20261112"><link rel="stylesheet" href="/assets/whatsapp-chat.css?v=20261112"><link rel="stylesheet" href="/assets/cinematic-system.css?v=20261113">
<script type="application/ld+json">${schema}</script><script defer src="/assets/a11y.js?v=20261111"></script><script defer src="/assets/experience.js?v=20261111"></script><script defer src="/assets/contact-form.js?v=20261111"></script><script defer src="/assets/whatsapp-chat.js?v=20261112"></script><script defer src="/assets/cinematic-system.js?v=20261113"></script>
</head><body class="info-page cinema-system">
<a class="skip-link" href="#contenuto">Salta al contenuto</a>
<header class="info-header"><div class="info-header-inner"><a class="info-brand" href="/" aria-label="Agorà APS, torna all'inizio"><img alt="" src="/assets/agora_icon.png" width="48" height="48"><span>Agorà APS<small>Scuola di Dialogo Socratico</small></span></a><nav class="info-nav" aria-label="Navigazione principale">${nav}</nav></div></header>
<main class="info-main" id="contenuto"><nav class="info-breadcrumbs" aria-label="Percorso di navigazione"><a href="/">Home</a> / <span aria-current="page">${e(eyebrow)}</span></nav>
<header class="info-hero visual-cover theme-${theme}"><div class="visual-cover-copy"><p class="eyebrow">${e(eyebrow)}</p><span class="visual-cover-number" aria-hidden="true">AG / 2026</span><h1>${e(title)}</h1><p class="lead">${e(desc)}</p><a class="visual-cover-explore" href="#approfondisci">Scopri di più <span aria-hidden="true">↘</span></a></div>${heroVisual}${sceneVisual}<span class="visual-cover-decor" aria-hidden="true">✳</span></header><div id="approfondisci" class="visual-story-body">${stagedBody}</div>${interlude}${visualGallery}</main>
<footer class="info-footer"><div class="info-footer-inner"><span>© 2026 Agorà APS</span><nav class="info-footer-links" aria-label="Informazioni e documenti"><a href="/magazine/">Magazine</a><a href="/sostienici/">Sostienici</a><a href="/trasparenza/">Trasparenza</a><a href="/privacy/">Privacy</a><a href="/accessibilita/">Accessibilità</a><a href="${runts}" rel="noopener noreferrer" target="_blank">RUNTS</a></nav><div class="accessibility-tools" aria-label="Preferenze di lettura"><button type="button" data-a11y="text" aria-pressed="false">A+ Testo</button><button type="button" data-a11y="contrast" aria-pressed="false">Contrasto</button></div></div></footer></body></html>\n`;
 };
 const A=D.association,M=D.method,P=D.projects,O=D.opportunities,C=D.contact,G=D.governance,W=D.whatsapp;
 const callDigits=String(C.phone||'').replace(/[^0-9+]/g,'');
 const waDigits=String(W.phoneNumber||'').replace(/\D/g,'');
 const waUrl=W.enabled===true && /^[1-9]\d{7,14}$/.test(waDigits)?'https://wa.me/'+waDigits:'';
 const governanceSection=buildPeopleSection(G,e,runts);
 const projectCards=(P.cards||[]).map(c=>card(c.title,`<p>${e(c.description)}</p>${c.title==="SODA-LABS"?'<p><a href="/progetti/soda-labs/">Scheda del progetto</a></p>':""}`,c.category)).join("");
 const pages={};
 pages["chi-siamo/index.html"]=p("/chi-siamo/","Chi siamo – Dialogo socratico e cittadinanza attiva",
 "Agorà APS nasce in Sicilia e promuove dialogo socratico, educazione non formale e cittadinanza attiva con progetti locali ed europei.","L'associazione",`
 <section class="info-section"><h2>Una comunità che pensa e agisce</h2><p>${e(A.description1)}</p><p>${e(A.description2)}</p>
 <p>Agorà promuove conversazioni strutturate, competenze critiche e opportunità formative per giovani, educatori, ricercatori e comunità.</p></section>
 <section class="info-section"><h2>Come lavoriamo</h2><p>${e(M.description1)}</p><p>${e(M.description2)}</p><p>Approfondisci <a href="/dialogo-socratico/">che cos’è il dialogo socratico</a> e come si svolge un laboratorio.</p></section>
 <section class="info-section"><h2>Dove verificare le informazioni sull'associazione</h2><p>La denominazione dell'ente può essere confrontata con riferimenti esterni che riportano i dati organizzativi. Il <a href="https://youth.europa.eu/volunteering/organisation/83571_mt" target="_blank" rel="noopener noreferrer">Portale europeo per i giovani</a> descrive Agorà e il ruolo di sostegno del Marchio di Qualità ESC; <a href="https://italianonprofit.it/scheda-ente/93254890879/" target="_blank" rel="noopener noreferrer">Italia non profit</a> riporta una scheda ricavata da dati pubblici del RUNTS. Le informazioni registrate più aggiornate vanno sempre verificate alla fonte istituzionale.</p><p>Questi collegamenti servono a documentare l'identità dell'associazione, non implicano che tutti i progetti siano stati finanziati o che le due organizzazioni abbiano avallato ogni contenuto del sito.</p></section>
 ${governanceSection}
 <section class="info-section"><h2>Approfondisci</h2><div class="info-grid">
 ${card("Progetti e mobilità",'<p>Scambi, laboratori e cittadinanza europea.</p><p><a href="/progetti/">Esplora i progetti</a></p>')}
 ${card("Tirocini e volontariato",'<p>Esperienze per apprendere insieme.</p><p><a href="/tirocini/">Informazioni sui tirocini</a> · <a href="/volontariato-esc/">Corpo europeo di solidarietà</a></p>')}</div></section>`);
 Object.assign(pages,buildPeopleProfilePages(G,p,e));
 pages["dialogo-socratico/index.html"]=p("/dialogo-socratico/","Dialogo socratico: metodo e laboratori","Che cos'è il dialogo socratico? Scopri il metodo maieutico, un esempio di laboratorio e le attività educative di Agorà APS.","Il nostro metodo","<section class=\"info-section\"><h2>Che cos'è il dialogo socratico?</h2><p>Il <strong>dialogo socratico</strong> è un modo di ricercare insieme il significato di una domanda. Invece di partire da risposte da memorizzare, mette al centro i concetti che utilizziamo ogni giorno: giustizia, responsabilità, libertà, rispetto, cittadinanza.</p><p>Le domande servono a chiarire ciò che intendiamo, a confrontare le ragioni e a riconoscere i limiti di una convinzione. Non significa dubitare di tutto per principio: significa imparare a motivare ciò che pensiamo e ad ascoltare chi lo interpreta diversamente.</p><p>Agorà APS richiama questa tradizione nella propria attività educativa e civica, integrandola con pratiche di <strong>educazione non formale</strong>, confronto interculturale e riflessione collettiva. L'obiettivo dichiarato è rendere il pensiero critico accessibile e utile alla partecipazione democratica.</p></section>\n<section class=\"info-section\"><h2>Come può svolgersi un laboratorio socratico?</h2><ol class=\"info-list\"><li><strong>Partire da una domanda aperta.</strong> Per esempio: che cosa significa partecipare a una decisione collettiva?</li><li><strong>Chiarire i termini.</strong> I partecipanti spiegano che cosa intendono per «partecipazione» e distinguono casi concreti.</li><li><strong>Confrontare ragioni ed esempi.</strong> Ogni idea viene sostenuta da argomenti, senza ridurre il confronto a una gara di opinioni.</li><li><strong>Esplorare le obiezioni.</strong> Un controesempio può mostrare un limite, una contraddizione o una prospettiva non considerata.</li><li><strong>Riformulare la domanda.</strong> L'incontro può concludersi senza una sola risposta definitiva, ma con una comprensione più precisa del problema.</li></ol><p>Questo è un esempio del metodo, non il programma obbligatorio di tutte le attività di Agorà: struttura, durata e destinatari dipendono dal singolo percorso.</p></section>\n<section class=\"info-section\"><h2>In che cosa differisce da un dibattito?</h2><p>In un dibattito si cerca spesso di difendere una posizione o persuadere un pubblico. Nel dialogo socratico, invece, <strong>le ragioni possono modificarsi durante il confronto</strong>. Non è necessario che tutti siano d'accordo. È essenziale che le persone possano spiegarsi, ascoltarsi e riconoscere la dignità di prospettive differenti.</p><p>Questo approccio può essere utile in scuole, associazioni, gruppi giovanili e contesti di educazione alla cittadinanza. Non sostituisce la psicoterapia e non risolve automaticamente i conflitti: è soprattutto una pratica di ricerca condivisa.</p></section>\n<section class=\"info-section\"><h2>Domande frequenti</h2><h3>Bisogna conoscere la filosofia per partecipare?</h3><p>No: è possibile iniziare da esperienze concrete e da domande che riguardano la vita quotidiana. La conoscenza dei filosofi può arricchire la ricerca, ma non ne è un requisito generale.</p><h3>Un laboratorio serve a trovare un'unica risposta?</h3><p>Non necessariamente. Può portare a una definizione più precisa, a nuove domande o alla consapevolezza delle ragioni del disaccordo.</p><h3>Come conoscere le attività disponibili?</h3><p>Consulta i <a href=\"/progetti/\">progetti di Agorà</a> e la scheda di <a href=\"/progetti/soda-labs/\">SODA-LABS</a>. Per disponibilità e partecipazione occorre <a href=\"/contatti/\">contattare l'associazione</a>: non tutte le attività sono sempre aperte.</p></section>\n<section class=\"info-section\"><h2>Dialogo socratico in Sicilia: dalla domanda alla cittadinanza</h2><p>Agorà APS collega la pratica filosofica all’educazione non formale e alla partecipazione civica. Nel 2026 le attività BYOD a Catania hanno affrontato media literacy, pensiero critico e disinformazione; il progetto europeo <a href=\"/progetti/soda-labs/\">SODA-LABS</a> sviluppa il dialogo per la resilienza democratica. Questi sono esempi delle attività documentate dell’associazione, non un calendario di incontri aperti.</p><p>Se rappresenti una scuola, un’università o un’associazione, puoi <a href=\"/contatti/\">proporre un laboratorio</a> indicando destinatari, obiettivi e territorio. Consulta anche i <a href=\"/progetti/\">progetti educativi ed europei</a>.</p><h2>Approfondimenti verificabili</h2><p><strong>Fonti per approfondire il metodo:</strong> la <a href=\"https://plato.stanford.edu/entries/plato-ethics-shorter/\" target=\"_blank\" rel=\"noopener noreferrer\">Stanford Encyclopedia of Philosophy, Plato’s Shorter Ethical Works</a>, discute il metodo di confutazione socratica e i suoi limiti. Per la progettazione educativa, il <a href=\"https://www.coe.int/en/web/reference-framework-of-competences-for-democratic-culture/model\" target=\"_blank\" rel=\"noopener noreferrer\">Quadro di riferimento delle competenze per la cultura democratica del Consiglio d’Europa</a> offre una cornice per riflettere su ascolto, pensiero critico e partecipazione. Sono riferimenti teorici, non attestazioni o affiliazioni di Agorà.</p><p><strong>Prova il metodo:</strong> il <a href=\"/magazine/laboratorio-dialogo-socratico-scuola-45-minuti/\">laboratorio di dialogo socratico in classe (45 minuti)</a> propone una sequenza didattica con domande e controesempi. Per una riflessione sulle scelte, leggi <a href=\"/magazine/platone-alcibiade-cura-di-se/\">Alcibiade I: cura di sé</a> e <a href=\"/magazine/platone-lachete-coraggio/\">Lachete: coraggio e perseveranza</a>, con esercizi originali da discutere.</p><p>Per un confronto individuale o un percorso per gruppi, esplora la <a href=\"/servizi/consulenza-filosofica/\">consulenza filosofica</a> e le proposte di <a href=\"/servizi/formazione-facilitazione/\">formazione e facilitazione</a>.</p><p>Per le scelte di studio e lavoro, distingui il percorso associativo <a href=\"/progetti/agora-libera/\">AGORÀ LIBERA</a> dalle proposte di <a href=\"/servizi/coaching-orientativo/\">coaching orientativo</a>. Per un esempio di progettazione civica che unisce sport e filosofia, consulta <a href=\"/progetti/agoghe-megara/\">AGOGHÉ MEGARA</a>, un concept ancora in elaborazione.</p><p>Consulta i <a href=\"/formazione/\">percorsi di formazione filosofica</a> dell’Accademia del Dialogo e l’articolo <a href=\"/magazine/che-cosa-significa-essere-cittadini-oggi/\">Essere cittadini: obbedire, partecipare, dissentire</a>.</p><p>Il <a href=\"/magazine/\">Magazine</a> raccoglie riflessioni di filosofia, educazione e cittadinanza; i <a href=\"/magazine/criteri-editoriali/\">Criteri editoriali</a> spiegano come attribuiamo e revisioniamo gli articoli. Le informazioni sull'associazione sono in <a href=\"/chi-siamo/\">Chi siamo</a> e <a href=\"/trasparenza/\">Trasparenza</a>.</p><a class=\"info-btn\" href=\"/contatti/\">Proponi un laboratorio o chiedi informazioni</a></section>");
 pages["progetti/index.html"]=p("/progetti/","Progetti Erasmus+ e attività di Agorà",
 "Scopri le attività di Agorà APS: SODA-LABS, DiscoverEU, scambi giovanili, laboratori di cittadinanza e percorsi di pensiero critico.","Progetti e iniziative",`
 <section class="info-section"><h2>Esperienze e opportunità</h2><p>${e(P.intro.description)}</p><div class="info-grid">
 ${card(P.featured.title,`<p>${e(P.featured.description)}</p><p><a href="/progetti/odisseo-philosophorum/">Leggi la scheda DiscoverEU</a></p>`,P.featured.kicker)}
 ${projectCards}${card('AGORÀ LIBERA','<p>Orientamento filosofico e professionale per giovani e studenti.</p><p><a href="/progetti/agora-libera/">Scopri il programma AGORÀ LIBERA</a></p>','Orientamento educativo')}${card('AGOGHÉ MEGARA','<p>Proposta in elaborazione per uno spazio civico e sport inclusivo ad Augusta.</p><p><a href="/progetti/agoghe-megara/">Leggi il progetto AGOGHÉ MEGARA</a></p>','Proposta progettuale')}</div></section>
 <section class="info-section"><h2>Vuoi partecipare o proporre un partenariato?</h2><p>Approfondisci il <a href="/dialogo-socratico/">metodo del dialogo socratico</a> e l’<a href="/formazione/">Accademia del Dialogo</a>.</p><p>Per sviluppare competenze progettuali, consulta la <a href="/servizi/progettazione-europea/">formazione alla progettazione sociale ed europea</a> e gli <a href="/servizi/">ambiti di collaborazione</a>.</p><p>Per riflettere sulle scelte di studio e lavoro, consulta anche il <a href="/servizi/coaching-orientativo/">coaching orientativo</a>: le eventuali collaborazioni professionali sono distinte dal programma associativo AGORÀ LIBERA.</p><p>Raccontaci la tua idea, il territorio o il programma europeo che ti interessa.</p><a class="info-btn" href="${mailto("Informazioni progetti europei Agorà")}">Contatta il gruppo di progetto</a></section>`);
 pages["progetti/soda-labs/index.html"]=p("/progetti/soda-labs/","SODA-LABS – Socratic Dialogue Labs",
 "SODA-LABS è un progetto Erasmus+ KA210-YOU sulla resilienza democratica e il dialogo socratico, con Agorà APS.","Progetto Erasmus+ KA210-YOU",`
 <section class="info-section"><h2>La cooperazione europea</h2><p>Socratic Dialogue Labs for Democratic Resilience: cooperazione europea per rafforzare il dialogo e la resilienza democratica.</p>
 <dl><dt><strong>Codice progetto</strong></dt><dd>2026-1-IT03-KA210-YOU-000466841</dd><dt><strong>Programma</strong></dt><dd>Erasmus+ KA210-YOU</dd><dt><strong>Stato documentale</strong></dt><dd>Convenzione perfezionata e trasmessa dall'Agenzia Italiana per la Gioventù il 3 novembre 2026, secondo le informazioni dell'associazione.</dd></dl>
 <p>Le attività e i risultati vengono comunicati progressivamente, evitando di presentare come realizzati interventi non ancora documentati.</p></section>
 <section class="info-section"><h2>Perché il dialogo può sostenere la resilienza democratica</h2><p>Una democrazia ha bisogno non solo di regole, ma anche di persone capaci di confrontarsi, motivare le proprie scelte e riconoscere l'esistenza di opinioni diverse. Il dialogo socratico propone un esercizio di domande, ascolto e analisi delle ragioni: si parte da un'esperienza concreta e si prova a comprendere che cosa significhino termini come rispetto, partecipazione e responsabilità.</p><p>Il titolo completo del progetto, <em>Socratic Dialogue Labs for Democratic Resilience</em>, esprime questa direzione di lavoro. Non implica che attività, strumenti o risultati specifici siano già stati realizzati. Le informazioni aggiornate su eventi, partecipanti e materiali saranno pubblicate solo quando saranno disponibili elementi verificabili.</p></section>
 <section class="info-section"><h2>Un esempio di metodo, non un calendario annunciato</h2><p>Un possibile laboratorio può partire da una domanda come «Che cosa rende equa una decisione presa da un gruppo?». Attraverso esempi e controesempi i partecipanti possono esplorare criteri diversi, imparando a formulare obiezioni senza trasformare il confronto in contrapposizione personale. È un esempio illustrativo di <a href="/dialogo-socratico/">dialogo socratico</a>, non la descrizione di una sessione già svolta nel progetto.</p><p>Per conoscere lo stato delle attività, eventuali bandi o opportunità di collaborazione è preferibile chiedere all'associazione la documentazione aggiornata. Il programma Erasmus+ e le sue azioni sono consultabili sul <a href="https://erasmus-plus.ec.europa.eu/" target="_blank" rel="noopener noreferrer">portale ufficiale della Commissione europea</a>.</p><p>Per approfondire come passare da un bisogno educativo a obiettivi e indicatori, consulta la <a href="/servizi/progettazione-europea/">scheda di lavoro per la progettazione sociale ed europea</a>. È una risorsa formativa distinta dalle attività di SODA-LABS, non un risultato del progetto.</p></section>
 <section class="info-section"><a class="info-btn" href="${mailto("Informazioni SODA-LABS")}">Chiedi informazioni su SODA-LABS</a></section>`);
 pages["progetti/odisseo-philosophorum/index.html"]=p("/progetti/odisseo-philosophorum/","Odisseo Philosophorum – DiscoverEU Inclusione",
 "Viaggio filosofico-politico di Agorà APS per cinque giovani: mobilità europea, cittadinanza attiva e apprendimento non formale.","Erasmus+ KA155-YOU",`
 <section class="info-section"><h2>Un viaggio che diventa formazione</h2><p>${e(P.featured.description)}</p><p>${e(P.journey.description)}</p>
 <dl><dt><strong>Codice progetto</strong></dt><dd>2026-1-IT03-KA155-YOU-000400338</dd><dt><strong>Periodo previsto</strong></dt><dd>30 settembre – 11 ottobre 2026</dd><dt><strong>Gruppo previsto</strong></dt><dd>Cinque giovani e due educatori accompagnatori</dd></dl>
 <p>La selezione risulta conclusa. Per informazioni sugli esiti e sugli eventuali atti accessibili, contatta Agorà; la riservatezza dei candidati viene tutelata.</p></section>
 <section class="info-section"><h2>Che cos'è DiscoverEU Inclusione?</h2><p>DiscoverEU Inclusione è un'azione Erasmus+ pensata per rendere più accessibili le esperienze di mobilità e di esplorazione europea ai giovani con minori opportunità. Un viaggio non è soltanto uno spostamento geografico: può diventare occasione per confrontare realtà culturali, conoscere luoghi e osservare differenti modalità di partecipazione civica.</p><p>Nel progetto Odisseo Philosophorum il tema del viaggio si intreccia con una prospettiva filosofico-politica. L'idea educativa è interrogare sul campo concetti come appartenenza, democrazia e cittadinanza, favorendo un apprendimento non formale attraverso l'esperienza.</p></section>
 <section class="info-section"><h2>Documenti e stato delle attività</h2><p>Il codice progetto e il periodo riportati sopra identificano la programmazione comunicata dall'associazione. Le date previste non costituiscono, da sole, prova che tutte le tappe siano state realizzate o che i risultati siano stati già diffusi. Per informazioni su esiti, report e materiali eventualmente pubblicabili occorre contattare Agorà.</p><p>L'associazione tutela la riservatezza dei giovani partecipanti e dei candidati: documentare il progetto non richiede pubblicare dati personali. Informazioni generali sul programma sono disponibili nel <a href="https://youth.europa.eu/discovereu_en" target="_blank" rel="noopener noreferrer">portale europeo DiscoverEU</a>.</p></section>
 <section class="info-section"><a class="info-btn" href="${mailto("Informazioni Odisseo Philosophorum")}">Contatta l'associazione</a></section>`);
 pages["tirocini/index.html"]=p("/tirocini/","Tirocini universitari presso Agorà APS",
 "Percorsi di tirocinio, formazione e progettazione culturale con Agorà APS: atenei convenzionati, stato delle pratiche e modalità di accesso.","Tirocini e formazione",`
 <section class="info-section"><h2>Dallo studio all'esperienza</h2><p>${e(O.university.description)}</p>
 <div class="info-card"><p class="tag">${e(O.university.status)}</p><h3>${e(O.university.institution)}</h3><p>${e(O.university.agreementDescription)}</p></div></section>
 <section class="info-section"><h2>Altri atenei: stato delle pratiche</h2><div class="info-grid">${(O.university.agreements||[]).map(a=>card(a.institution,`<p><strong>Stato:</strong> ${e(a.status)}</p><p>${e(a.description)}</p>`)).join("")}</div></section>
 <section class="info-section"><h2>Come richiedere un tirocinio</h2><ol class="info-list">${(O.university.steps||[]).map(x=>`<li>${e(x)}</li>`).join("")}</ol><p>${e(O.university.otherUniversity)}</p><a class="info-btn" href="${mailto("Tirocinio universitario con Agorà")}">Proponi un tirocinio</a></section>`);
 pages["volontariato-esc/index.html"]=p("/volontariato-esc/","Volontariato europeo con Agorà APS",
 "Agorà APS accompagna i giovani nel Corpo europeo di solidarietà come organizzazione di sostegno con Marchio di Qualità ESC.","Corpo europeo di solidarietà",`
 <section class="info-section"><h2>Un'esperienza accompagnata</h2><p>${e(O.esc.description)}</p>
 <div class="info-card"><p class="tag">${e(O.esc.status)}</p><h3>${e(O.esc.role)}</h3><p>${e(O.esc.recognition)}</p><p><strong>Riferimento:</strong> ${e(O.esc.reference)}</p></div></section>
 <section class="info-section"><h2>Come ti accompagniamo</h2><div class="info-grid">${(O.esc.steps||[]).map(x=>card(x.title,`<p>${e(x.description)}</p>`)).join("")}</div></section>
 <section class="info-section"><h2>Qual è il ruolo di un'organizzazione di sostegno?</h2><p>Nel Corpo europeo di solidarietà l'organizzazione di sostegno accompagna i volontari soprattutto nella fase di preparazione, durante l'esperienza e nel percorso di valorizzazione successivo. Il ruolo di accoglienza presso una sede di progetto è distinto dal sostegno, e le condizioni concrete dipendono dall'opportunità scelta e dalle organizzazioni coinvolte.</p><p>Il Marchio di Qualità ESC riportato in questa pagina riguarda il ruolo di sostegno comunicato dall'Agenzia Italiana per la Gioventù. Non equivale alla disponibilità automatica di posti, né garantisce un progetto attivo in ogni periodo.</p><p>Per una verifica indipendente, consulta la <a href="https://youth.europa.eu/volunteering/organisation/83571_mt" target="_blank" rel="noopener noreferrer">scheda Agorà nel Portale europeo per i giovani</a>, che riporta ruolo riconosciuto e scadenza del Marchio di Qualità.</p></section>
 <section class="info-section"><h2>Come iniziare: tre verifiche utili</h2><ol class="info-list"><li><strong>Verifica la tua situazione</strong> e i requisiti del programma e delle singole opportunità sul <a href="https://youth.europa.eu/solidarity_en" target="_blank" rel="noopener noreferrer">Portale europeo per i giovani</a>.</li><li><strong>Chiarisci il tipo di esperienza</strong> che cerchi: paese, periodo, aree di interesse, eventuali esigenze di inclusione e supporto.</li><li><strong>Contatta l'associazione</strong> per verificare se è possibile un percorso di accompagnamento, quali documenti sono necessari e quali passaggi sono effettivamente aperti.</li></ol><p>Il volontariato non è un sostituto di un rapporto di lavoro: l'esperienza segue regole, finalità educative e modalità proprie del programma europeo. Per i requisiti aggiornati fanno fede il portale e la call ufficiale.</p></section>
 <section class="info-section"><a class="info-btn" href="${mailto("Volontariato ESC con Agorà")}">Informazioni sul volontariato ESC</a></section>`);
 pages["partecipa/index.html"]=p("/partecipa/","Partecipa e sostieni Agorà APS",
 "Scopri come prendere parte alle attività associative di Agorà APS, aderire alla comunità e sostenere le iniziative culturali.","Partecipazione associativa",`
 <section class="info-section"><h2>Una comunità cresce con te</h2><p>Puoi partecipare ai laboratori, proporre iniziative e richiedere le modalità di adesione all'associazione.</p>
 <div class="info-grid">${card("Socio ordinario",'<p>Quota riportata nel sito associativo: <strong>10 €</strong>. Per modalità e condizioni di adesione contatta la segreteria.')}
 ${card("Socio sostenitore",'<p>Quota riportata nel sito associativo: <strong>25 €</strong>. Per modalità e condizioni di adesione contatta la segreteria.')}</div>
 <p class="info-note">L'adesione all'associazione non è un requisito né un criterio di selezione per i progetti Erasmus+.</p>
 <a class="info-btn" href="${mailto("Iscrizione o sostegno ad Agorà APS")}">Richiedi le modalità di adesione</a></section>`);
 pages["contatti/index.html"]=p("/contatti/","Contatti e sedi di Agorà APS",
 "Contatta Agorà APS per attività, tirocini, partnership, dialogo socratico e progetti europei in Sicilia.","Contatti e territorio",`
 <section class="info-section contact-section" id="scrivici" aria-labelledby="contact-form-title"><span class="contact-eyebrow">Contatto diretto</span><h2 id="contact-form-title">Un dialogo inizia da qui.</h2>
 <p>${e(C.description)}</p>
 <div class="contact-layout"><form id="agora-contact-form" class="contact-form" action="/api/contact" method="post">
 <div class="contact-form-intro"><p class="contact-form-kicker">01 / Il tuo messaggio</p><h3>Raccontaci cosa hai in mente.</h3><p>Compila i campi e inviaci la tua richiesta. I campi contrassegnati sono obbligatori.</p></div>
 <div class="contact-fields"><div class="contact-field"><label for="contact-name">Nome e cognome <span aria-hidden="true">*</span></label><input id="contact-name" name="name" type="text" autocomplete="name" minlength="2" maxlength="100" placeholder="Come possiamo chiamarti?" required></div>
 <div class="contact-field"><label for="contact-email">Indirizzo email <span aria-hidden="true">*</span></label><input id="contact-email" name="email" type="email" autocomplete="email" maxlength="254" placeholder="nome@esempio.it" required></div>
 <div class="contact-field contact-field-full"><label for="contact-topic">Di cosa vuoi parlare? <span aria-hidden="true">*</span></label><select id="contact-topic" name="topic" required><option value="">Seleziona un argomento</option><option value="Informazioni generali">Informazioni generali</option><option value="Progetti Erasmus+">Progetti Erasmus+</option><option value="Tirocini universitari">Tirocini universitari</option><option value="Volontariato ESC">Volontariato ESC</option><option value="Partenariati">Partenariati e collaborazioni</option><option value="Altro">Altro</option></select></div>
 <div class="contact-field contact-field-full"><label for="contact-message">Il tuo messaggio <span aria-hidden="true">*</span></label><textarea id="contact-message" name="message" rows="6" minlength="20" maxlength="4000" placeholder="Descrivi la tua idea, la tua domanda o l'opportunità che cerchi…" required aria-describedby="contact-counter"></textarea><span id="contact-counter" class="contact-counter" data-contact-counter>0 / 4000 caratteri</span></div>
 <div class="contact-honeypot" aria-hidden="true"><label for="contact-website">Non compilare questo campo</label><input tabindex="-1" autocomplete="off" id="contact-website" name="website"></div>
 <label class="contact-consent"><input type="checkbox" name="consent" value="yes" required><span>Ho letto le <a href="/privacy/" target="_blank" rel="noopener">informazioni sul trattamento dei dati</a> e chiedo di essere ricontattato/a riguardo al mio messaggio. <span aria-hidden="true">*</span></span></label></div>
 <div class="contact-submit-row"><button class="contact-submit" type="submit">Invia il messaggio <span aria-hidden="true">↗</span></button><p class="contact-private">I dati sono usati esclusivamente per gestire la richiesta; non sono pubblicati sul sito.</p></div>
 <p class="contact-feedback" data-contact-status role="status" aria-live="polite" hidden></p>
 </form><aside class="contact-aside"><span class="contact-aside-mark" aria-hidden="true">✳</span><h3>Preferisci scriverci direttamente?</h3><p>Siamo una comunità: ogni domanda ha il suo spazio. Puoi contattarci anche via email.</p><a class="contact-direct" href="mailto:${e(C.email)}">${e(C.email)} <span aria-hidden="true">↗</span></a><div class="contact-aside-rule"></div><div class="contact-channel"><span class="contact-channel-kicker">Chiamaci al numero italiano</span><a class="contact-direct contact-call-link" href="tel:${e(callDigits)}">${e(C.phone)} <span aria-hidden="true">↗</span></a></div><div class="contact-channel"><span class="contact-channel-kicker">Conversazione WhatsApp Business</span><a class="contact-direct contact-whatsapp-link" href="https://wa.me/${e(waDigits)}" target="_blank" rel="noopener noreferrer">WhatsApp Business: ${e(C.whatsappNumber)} <span aria-hidden="true">↗</span></a></div><p><strong>Territorio operativo</strong><br>${e(C.territory)}</p><p><strong>OID Erasmus+</strong><br>${e(C.oid)}</p><p class="contact-small">Per visite o incontri in presenza, richiedi prima un appuntamento.</p></aside></div></section>
`);
 pages["trasparenza/index.html"]=p("/trasparenza/","Trasparenza e documenti istituzionali",
 "Consulta gli atti di Agorà APS depositati nel RUNTS e trova le informazioni associative, le opportunità e i contatti ufficiali.","Trasparenza associativa",`
 <section class="info-section"><h2>La fonte ufficiale: RUNTS</h2><p>Agorà APS fa riferimento al Registro Unico Nazionale del Terzo Settore per i dati istituzionali e gli atti depositati, consultabili attraverso la ricerca degli enti.</p>
 <p>Per trovare l'associazione, cerca nel RUNTS la denominazione <strong>Agorà – Scuola di Dialogo Socratico e Cittadinanza Attiva APS</strong>.</p>
 <a class="info-btn" href="${runts}" rel="noopener noreferrer" target="_blank">Consulta il RUNTS</a></section>
 <section class="info-section"><h2>Progetti e riconoscimenti</h2><p>Le schede dei <a href="/progetti/">progetti</a> e delle <a href="/tirocini/">convenzioni universitarie</a> riportano lo stato comunicato dall'associazione; per conferme aggiornate e documenti accessibili puoi contattarci.</p>
 <p>Per informazioni su graduatorie e selezioni concluse, la disponibilità di atti e dati personali viene valutata nel rispetto delle regole applicabili.</p></section>`);
 pages["privacy/index.html"]=p("/privacy/","Informazioni sul trattamento dei dati personali",
 "Informazioni sui dati personali raccolti nei contatti e nelle candidature alle attività e ai progetti di Agorà APS.","Protezione dei dati",`
 <section class="info-section"><h2>Titolare e contatti</h2><p>Agorà – Scuola di Dialogo Socratico e Cittadinanza Attiva APS è il soggetto a cui rivolgersi per informazioni sui trattamenti connessi alle attività associative.</p><p>Contatto privacy: <a href="mailto:${email}">${email}</a>.</p></section>
 <section class="info-section"><h2>Quando ci contatti</h2><p>I dati che comunichi volontariamente via email sono utilizzati per gestire le richieste, le comunicazioni e le attività associative pertinenti. Non inviare informazioni particolarmente sensibili se non richieste e attraverso canali appropriati.</p></section>
 <section class="info-section"><h2>Contatti tramite WhatsApp Business</h2><p>Il sito offre un collegamento facoltativo a WhatsApp Business sul numero ufficiale +32 466 90 21 27. Il messaggio viene preparato sul sito ma si invia soltanto quando scegli di proseguire su WhatsApp. La conversazione si svolge nella piattaforma WhatsApp e segue le sue condizioni e informative. Non conserviamo il testo nel database della chat del sito.</p><p>Per contattarci senza WhatsApp utilizza il modulo o l’email associativa; i dati comunicati vengono trattati per gestire la tua richiesta.</p></section>\n <section class="info-section"><h2>Candidature e servizi esterni</h2><p>Per le candidature a progetti e attività possono essere utilizzati moduli Google Forms o altre piattaforme. Le informazioni specifiche sul singolo trattamento, sulle relative finalità, basi giuridiche, destinatari, tempi di conservazione e strumenti utilizzati devono essere rese disponibili nel modulo o nella comunicazione dedicata.</p><p>I collegamenti a piattaforme esterne rimandano alle loro rispettive informative.</p></section>
 <section class="info-section"><h2>I tuoi diritti</h2><p>Puoi richiedere, nei casi previsti, accesso ai dati, rettifica, cancellazione, limitazione del trattamento, opposizione e gli ulteriori diritti riconosciuti dalla normativa applicabile, scrivendo al contatto indicato. Puoi anche rivolgerti al <a href="https://www.garanteprivacy.it/" target="_blank" rel="noopener noreferrer">Garante per la protezione dei dati personali</a>.</p>
 <p class="info-note">Questa pagina riassume i canali di contatto e le principali situazioni. Le informazioni specifiche dei singoli trattamenti vanno verificate e completate dall'associazione prima della raccolta di dati tramite nuovi moduli o servizi.</p></section>`);
 pages["accessibilita/index.html"]=p("/accessibilita/","Accessibilità e preferenze di lettura",
 "Strumenti di lettura, navigazione da tastiera e contatti per segnalare ostacoli di accessibilità sul sito istituzionale di Agorà APS.","Accessibilità digitale",`
 <section class="info-section"><h2>Un sito per tutte le persone</h2><p>Progettiamo i contenuti per renderli consultabili anche da smartphone, con tastiera e con tecnologie assistive. Il sito è in miglioramento continuo: non dichiariamo una conformità certificata senza una verifica indipendente.</p></section>
 <section class="info-section"><h2>Preferenze di lettura</h2><p>Usa i pulsanti qui sotto per ingrandire i testi o attivare un contrasto cromatico più netto. Le preferenze vengono conservate solo sul tuo dispositivo quando il browser lo consente.</p>
 <div class="accessibility-tools" aria-label="Preferenze di lettura"><button type="button" data-a11y="text" aria-pressed="false">A+ Testo</button><button type="button" data-a11y="contrast" aria-pressed="false">Contrasto</button></div>
 <p>Il libro interattivo nella <a href="/">homepage</a> offre inoltre il comando per fermare le animazioni e rispetta, quando disponibile, la preferenza del dispositivo per il movimento ridotto.</p></section>
 <section class="info-section"><h2>Navigare da tastiera</h2><ul class="info-list"><li><strong>Tab</strong> e <strong>Maiusc + Tab</strong> spostano il focus tra collegamenti e comandi.</li><li><strong>Invio</strong> o <strong>Spazio</strong> attivano pulsanti e dettagli, secondo il comportamento nativo del browser.</li><li>Il collegamento <strong>Salta al contenuto</strong> è disponibile come primo elemento della pagina.</li><li>Puoi usare lo zoom del browser senza modificare le tue preferenze personali.</li></ul></section>
 <section class="info-section"><h2>Segnala una difficoltà</h2><p>Se incontri un ostacolo nella lettura, nella navigazione o nell'accesso a un documento, scrivici indicando pagina, dispositivo e problema riscontrato. Valuteremo la segnalazione e una modalità alternativa per ottenere l'informazione.</p>
 <a class="info-btn" href="${mailto("Segnalazione accessibilità sito Agorà")}">Segnala una difficoltà</a></section>`);
 return pages;
};
const pages=buildPages(D);
const site='https://agora-scuoladidialogosocraticoecittadinanzattiva.site';
const previousDates=new Map();
try {
  const prior=readFileSync('sitemap.xml','utf8');
  for(const entry of prior.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)){
    const date=entry[0].match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)?.[1];
    if(date)previousDates.set(entry[1],date);
  }
}catch(error){if(error.code!=='ENOENT')throw error;}
const today=new Date().toISOString().slice(0,10);
for(const [path,html] of Object.entries(pages)){
  let previous;try{previous=readFileSync(path,'utf8')}catch(error){if(error.code!=='ENOENT')throw error;}
  if(previous!==html){mkdirSync(dirname(path),{recursive:true});writeFileSync(path,html);previousDates.set(site+'/'+path.replace(/index\.html$/,''),today);}
}
const urls=[...new Set(['/','/formazione/','/formazione/il-libro-presente/','/progetti/agora-libera/','/progetti/agoghe-megara/','/servizi/','/servizi/consulenza-filosofica/','/servizi/coaching-orientativo/','/servizi/formazione-facilitazione/','/servizi/progettazione-europea/',...Object.keys(pages).map(path=>'/'+path.replace(/index\.html$/,''))])];
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(path=>'  <url><loc>'+site+path+'</loc>'+(previousDates.has(site+path)?'<lastmod>'+previousDates.get(site+path)+'</lastmod>':'')+'</url>').join('\n')+'\n</urlset>\n';
writeFileSync('sitemap.xml',xml);
console.log('Agorà: generate '+Object.keys(pages).length+' pagine autonome e sitemap.');
