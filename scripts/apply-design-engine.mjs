// Public Design Engine registration. Static output, no runtime dependency.
// Homepage intentionally excluded: existing single CSS bundle and book layout.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {attachCookieNotice,assertNoUnmanagedTracking,assertNoticeOnce} from './cookie-notice.mjs';
export const ENGINE_HREF='/assets/agora-design-engine.css?v=1';
export const ENGINE_LINK='<link rel="stylesheet" href="'+ENGINE_HREF+'">';
const ROOT='https://agora-scuoladidialogosocraticoecittadinanzattiva.site';
const ALLOWED=/^\/progetti\/odisseo-philosophorum\/puntate\/[0-9]+-[a-z0-9-]+\/$|^\/(?:formazione|progetti|servizi|magazine|chi-siamo)(?:\/[a-z0-9-]+)?\/$|^\/(?:dialogo-socratico|tirocini|volontariato-esc|partecipa|contatti|trasparenza|privacy|accessibilita|sostienici)\/$/;
export function publicEngineRoutes(xml){
 const routes=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(x=>x.startsWith(ROOT+'/')).map(x=>x.slice(ROOT.length)).filter(x=>ALLOWED.test(x));
 return [...new Set([...routes,'/magazine/ricerca/'])];
}
export function attachEngine(html){
 if(!/<\/head>/i.test(html))throw Error('Missing document head');
 const cleaned=html.replace(/<link rel="stylesheet" href="\/assets\/agora-design-engine\.css\?v=\d+">/g,'');
 return attachCookieNotice(cleaned.replace(/<\/head>/i,ENGINE_LINK+'</head>'));
}
export function applyDesignEngine(){
 const routes=publicEngineRoutes(readFileSync('sitemap.xml','utf8'));
 for(const route of routes){
  const path=route.slice(1)+'index.html',before=readFileSync(path,'utf8'),after=attachEngine(before);
  assertNoticeOnce(after,path);
  if(after!==before)writeFileSync(path,after);
 }
 for(const path of ['index.html','assets/risorse/laboratorio-socratico-kit-45-minuti/index.html']){
  const before=readFileSync(path,'utf8'),after=attachCookieNotice(before);assertNoticeOnce(after,path);if(after!==before)writeFileSync(path,after);
 }
 console.log('Agorà Design Engine: '+routes.length+' public internal pages; homepage bundle unchanged.');
 return routes;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)applyDesignEngine();
