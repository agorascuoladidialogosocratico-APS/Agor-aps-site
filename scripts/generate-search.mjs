// Public metadata catalogue. Never read or crawl private routes, profiles, PDFs or user data.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const BASE='https://agora-scuoladidialogosocraticoecittadinanzattiva.site';
export const SEARCH_PATH='/magazine/ricerca/';
const institution=new Set(['/chi-siamo/','/dialogo-socratico/','/tirocini/','/volontariato-esc/','/partecipa/','/contatti/','/trasparenza/','/privacy/','/accessibilita/','/sostienici/']);
export const categories=Object.freeze({formazione:'Formazione e metodo',magazine:'Magazine',progetti:'Progetti e opportunità',servizi:'Servizi e collaborazioni',associazione:'Associazione e informazioni'});
export function categoryOf(route){
 if(/^\/progetti\/odisseo-philosophorum\/puntate\/[0-9]+-[a-z0-9-]+\/$/.test(route))return 'progetti';
 if(route===SEARCH_PATH||!/^\/[a-z0-9-]+\/(?:[a-z0-9-]+\/)?$/.test(route))return null;
 const root=route.split('/')[1];
 if(root==='formazione'||root==='magazine'||root==='progetti'||root==='servizi')return root;
 if(route==='/dialogo-socratico/')return 'formazione';
 if(['/tirocini/','/volontariato-esc/'].includes(route))return 'progetti';
 return institution.has(route)?'associazione':null;
}
const decode=s=>String(s??'').replace(/&(?:#(\d+)|#x([\da-f]+)|(amp|quot|apos|lt|gt|nbsp));/gi,(m,d,h,n)=>{if(n)return {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' '}[n.toLowerCase()];const v=d?Number(d):parseInt(h,16);return v>0&&v<=0x10ffff&&!(v>=0xd800&&v<=0xdfff)?String.fromCodePoint(v):m;}).replace(/\s+/g,' ').trim();
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const attr=(tag,key)=>tag.match(new RegExp('\\b'+key+'\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27)','i'))?.slice(1).find(v=>v!==undefined);
export function record(route,html){
 const category=categoryOf(route);if(!category)return null;
 const head=html.split(/<\/head>/i)[0];
 const tags=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]);
 if(tags.some(t=>['robots','googlebot'].includes((attr(t,'name')||'').toLowerCase())&&/(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(attr(t,'content')||'')))return null;
 const canonical=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]).find(t=>attr(t,'rel')==='canonical');
 if(decode(attr(canonical||'','href'))!==BASE+route)throw Error('Search canonical mismatch '+route);
 const title=decode(head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
 const description=decode(attr(tags.find(t=>(attr(t,'name')||'').toLowerCase()==='description')||'','content'));
 if(!title||!description)throw Error('Search metadata missing '+route);
 return {route,category,title,description};
}
export function renderCatalogue(records,template){
 const seen=new Set();
 const cards=records.map(r=>{
  if(categoryOf(r.route)!==r.category||seen.has(r.route))throw Error('Invalid search record '+r.route);
  seen.add(r.route);
  return '<li class="search-card" data-category="'+esc(r.category)+'"><p class="search-category">'+esc(categories[r.category])+'</p><h2><a href="'+esc(r.route)+'">'+esc(r.title)+'</a></h2><p class="search-description">'+esc(r.description)+'</p></li>';
 }).join('\n');
 if(!template.includes('<!-- SEARCH_RESULTS -->')||!template.includes('<!-- SEARCH_COUNT -->'))throw Error('Invalid search template');
 return template.replace('<!-- SEARCH_COUNT -->',String(records.length)).replace('<!-- SEARCH_RESULTS -->',cards);
}
export function generateSearch(){
 const xml=readFileSync('sitemap.xml','utf8');
 const paths=[...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(u=>u.startsWith(BASE+'/')).map(u=>u.slice(BASE.length)).filter(categoryOf);
 const records=paths.map(route=>record(route,readFileSync(route.slice(1)+'index.html','utf8'))).filter(Boolean);
 const html=renderCatalogue(records,readFileSync('scripts/search-template.html','utf8'));
 mkdirSync('magazine/ricerca',{recursive:true});writeFileSync('magazine/ricerca/index.html',html);
 console.log('Agorà Search: '+records.length+' public metadata records; profiles, noindex and private routes excluded.');
 return records;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)generateSearch();
