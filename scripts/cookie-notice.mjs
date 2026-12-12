// Public-only privacy notice. No optional tags or external requests are enabled.
export const COOKIE_SCRIPT='<script defer src="/assets/agora-cookie.js?v=1"></script>';
export function attachCookieNotice(html){
 const clean=html.replace(/<script defer src="\/assets\/agora-cookie\.js\?v=\d+"><\/script>/g,'');
 if(!/<\/head>/i.test(clean))throw Error('Missing head for cookie notice');
 return clean.replace(/<\/head>/i,COOKIE_SCRIPT+'</head>');
}
export function assertNoUnmanagedTracking(html,path){
 const pattern=/(?:googletagmanager\.com\/(?:gtag\/js|gtm\.js|ns\.html)|google-analytics\.com\/(?:analytics\.js|g\/collect|collect)|connect\.facebook\.net|static\.cloudflareinsights\.com\/beacon|clarity\.ms\/tag|\bgtag\s*\()/i;
 if(pattern.test(html))throw Error('Unmanaged tracking marker in '+path+'; review actual purpose and consent before publication');
}

export function assertNoticeOnce(html,path){
 if(html.split(COOKIE_SCRIPT).length!==2)throw Error('Missing or duplicated privacy notice: '+path);
 assertNoUnmanagedTracking(html,path);
}
