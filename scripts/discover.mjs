// Deterministic editorial recommendations, no tracking, no user profiling.
const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('it').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const topics=p=>new Map((Array.isArray(p.topics)?p.topics:[]).filter(t=>typeof t==='string'&&norm(t)).map(t=>[norm(t),t]));
const generic=new Set(['filosofia','educazione','cultura','dialogo','liberta']);
export const RESOURCE_RULES=Object.freeze([
 {url:'/formazione/palestra-pensiero-critico/',title:'Palestra del pensiero critico',description:'Metti alla prova argomenti e ragioni con esercizi guidati.',tags:['pensiero critico','intelligenza artificiale','intelligenza artigianale','educazione digitale','algoritmi','informazione']},
 {url:'/formazione/generatore-domande-socratiche/',title:'Generatore di domande socratiche',description:'Costruisci una sequenza di domande per il dialogo.',tags:['dialogo socratico','didattica','laboratori filosofici per le scuole','educazione civica']},
 {url:'/dialogo-socratico/',title:'Il metodo socratico',description:'Approfondisci il metodo del dialogo e le sue pratiche.',tags:['dialogo socratico','dialogo','ascolto','etica']},
 {url:'/progetti/agora-libera/',title:'AGORÀ LIBERA',description:'Scopri il percorso di orientamento formativo e professionale.',tags:['orientamento','cura di se','identita','scelte']},
 {url:'/servizi/consulenza-filosofica/',title:'Consulenza filosofica',description:'Consulta le informazioni sul dialogo individuale.',tags:['consulenza filosofica','cura di se']},
 {url:'/volontariato-esc/',title:'Volontariato europeo',description:'Consulta le opportunità e le informazioni sul Corpo europeo di solidarietà.',tags:['interculturalita','viaggio filosofico','giovani','partecipazione','solidarieta']},
 {url:'/formazione/',title:'Formazione e risorse didattiche',description:'Esplora la biblioteca di strumenti e percorsi formativi.',tags:['studio','lettura','educazione','didattica','educazione non formale','laboratori filosofici per le scuole']},
 {url:'/progetti/',title:'Progetti di Agorà',description:'Scopri le iniziative e i percorsi di partecipazione.',tags:['cittadinanza attiva','inclusione','partecipazione','interculturalita','educazione non formale']}
]);
export function recommend(post,posts,limit=3){
 const mine=topics(post);
 return posts.filter(p=>p.slug!==post.slug&&/^\/magazine\/[a-z0-9-]+\/$/.test(p.url)).map(p=>{
  const shared=[...topics(p).keys()].filter(t=>mine.has(t));
  const score=shared.reduce((sum,t)=>sum+(generic.has(t)?1:4),0);
  return {post:p,shared:shared.map(t=>mine.get(t)),score};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.shared.length-a.shared.length||b.post.date.localeCompare(a.post.date)||a.post.slug.localeCompare(b.post.slug)).slice(0,limit);
}
export function recommendResources(post,limit=2){
 const mine=topics(post);
 return RESOURCE_RULES.map(r=>({r,shared:r.tags.filter(t=>mine.has(norm(t)))})).filter(x=>x.shared.length).sort((a,b)=>b.shared.length-a.shared.length).slice(0,limit).map(x=>x.r);
}
export function renderDiscover(post,posts){
 const related=recommend(post,posts),resources=recommendResources(post);
 const articleList=related.map(({post:p,shared})=>'<li class="discover-card"><p class="discover-label">Lettura · '+esc(p.category||'Magazine')+'</p><h3><a href="'+esc(p.url)+'">'+esc(p.title)+'</a></h3><p class="discover-reason">Temi in comune: '+esc(shared.join(', '))+'</p></li>').join('');
 const resourceList=resources.map(r=>'<li class="discover-card"><p class="discover-label">Risorsa pratica</p><h3><a href="'+esc(r.url)+'">'+esc(r.title)+'</a></h3><p>'+esc(r.description)+'</p></li>').join('');
 return '<section class="mag-section agora-discover" aria-labelledby="discover-title"><div class="mag-section-top"><h2 id="discover-title">Continua a esplorare</h2></div><p>Altri percorsi a partire dai temi di questa lettura.</p>'+(articleList?'<ul class="discover-grid" aria-label="Letture collegate">'+articleList+'</ul>':'<p>Non ci sono ancora letture con temi in comune nel catalogo.</p>')+(resourceList?'<h3 class="discover-subtitle">Dal pensiero alla pratica</h3><ul class="discover-grid" aria-label="Risorse pratiche">'+resourceList+'</ul>':'')+'<a class="discover-library" href="/magazine/ricerca/">Esplora tutta la biblioteca ↗</a></section>';
}
