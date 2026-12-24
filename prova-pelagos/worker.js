/* Ambiente di prova PELAGOS: solo il modulo, senza il resto del sito. Soli dati inventati. */
import {handlePelagos} from '../src/pelagos.js';
export default {async fetch(req,env){
 const p=new URL(req.url).pathname;
 if(p==='/')return Response.redirect(new URL('/pelagos/',req.url),302);
 if(/^\/(pelagos|api\/pelagos|segreteria\/pelagos)(\/|$)/.test(p))return handlePelagos(req,env);
 return new Response('Pagina non presente nell’ambiente di prova.',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex'}});
}};
