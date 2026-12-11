// Shared static public navigation. No runtime JS or private routes.
export const UX_LINKS=Object.freeze([
 Object.freeze(['/','Home']),Object.freeze(['/chi-siamo/','Chi siamo']),
 Object.freeze(['/formazione/','Formazione']),Object.freeze(['/dialogo-socratico/','Metodo']),
 Object.freeze(['/progetti/','Progetti']),Object.freeze(['/magazine/','Magazine']),
 Object.freeze(['/tirocini/','Tirocini']),Object.freeze(['/volontariato-esc/','ESC']),
 Object.freeze(['/partecipa/','Associati']),Object.freeze(['/sostienici/','Sostienici']),
 Object.freeze(['/contatti/','Contatti'])
]);
export const UX_CSS='/assets/agora-ux-navigation.css?v=1';
export const SITE_NAV_CSS='/assets/agora-ux-site-nav.css?v=2';
export function renderNavigationLinks(route){
 return UX_LINKS.map(([href,label])=>'<a href="'+href+'"'+(href===route?' aria-current="page"':href!=='/'&&route.startsWith(href)?' data-section="current"':'')+'>'+label+'</a>').join('');
}
export function renderUxNavigation(route){
 return '<nav class="agora-ux-nav" aria-label="Navigazione principale">'+renderNavigationLinks(route)+'</nav>';
}
export function renderSiteNavigation(route,family){
 if(!['info','mag'].includes(family))throw Error('Unknown navigation family');
 return '<nav class="'+family+'-nav" data-ux-nav="v2" aria-label="Navigazione principale">'+renderNavigationLinks(route)+'</nav>';
}
