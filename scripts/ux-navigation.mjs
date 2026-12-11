// Shared, side-effect-free HTML renderer for opt-in Agorà public templates.
// No client-side runtime. Never pass private routes or user data.
export const UX_LINKS=Object.freeze([
 Object.freeze(['/','Home']),Object.freeze(['/formazione/','Formazione']),
 Object.freeze(['/dialogo-socratico/','Metodo']),Object.freeze(['/progetti/','Progetti']),
 Object.freeze(['/magazine/','Magazine']),Object.freeze(['/tirocini/','Tirocini']),
 Object.freeze(['/partecipa/','Associati']),Object.freeze(['/contatti/','Contatti'])
]);
export const UX_CSS='/assets/agora-ux-navigation.css?v=1';
export function renderUxNavigation(route){
 return '<nav class="agora-ux-nav" aria-label="Navigazione principale">'+UX_LINKS.map(([href,label])=>'<a href="'+href+'"'+(href===route?' aria-current="page"':href==='/formazione/'&&route.startsWith('/formazione/')?' data-section="current"':'')+'>'+label+'</a>').join('')+'</nav>';
}
