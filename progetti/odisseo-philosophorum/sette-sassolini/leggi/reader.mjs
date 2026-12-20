import {stages} from './stage-map.mjs';
import {plates} from './plates.mjs';
import {chunkSize} from './editions.mjs';
import {makeBookSource} from './range-transport.mjs';

const $ = id => document.getElementById(id);
const mobile = matchMedia('(max-width:760px)');
const hub = new URL('../',location.href);
const site = 'agora-scuoladidialogosocraticoecittadinanzattiva.site';
const external = new Set(['creativecommons.org','erasmus-plus.ec.europa.eu','europa.eu']);
const activities = new Set(['01-partire','02-muoversi','03-parole','04-partecipare','05-guardare','06-quattro-carte','07-restituire','bussola-del-viaggio','leggere-i-simboli'].map(v => new URL(v+'/',hub).pathname));
const msg = {
  it:{title:'Sette sassolini nella scarpa',subtitle:'Il manuale del viaggio, da sfogliare online.',index:'Indice del viaggio',page:'Pagina',pages:'Pagine',go:'Vai',zoom:'Ingrandisci',fit:'Adatta',prev:'Pagina precedente',next:'Pagina successiva',prevBottom:'← Indietro',nextBottom:'Avanti →',reader:'Lettore del manuale',book:'Pagine del libro. Usa le frecce sinistra e destra per sfogliare.',loading:'Apertura del libro…',failed:'Impossibile aprire il libro. Riprova ricaricando la pagina o scarica il PDF qui sotto.',activity:'Apri l’attività',activityNote:'',back:'Torna alla pagina di partenza',download:'Preferisci il PDF?',link:'Apri il collegamento',editions:'Edizioni',skip:'Vai al libro'},
  en:{title:'Seven Pebbles in Your Shoe',subtitle:'Read the journey handbook online.',index:'Journey contents',page:'Page',pages:'Pages',go:'Go',zoom:'Zoom in',fit:'Fit page',prev:'Previous page',next:'Next page',prevBottom:'← Back',nextBottom:'Next →',reader:'Handbook reader',book:'Book pages. Use the left and right arrow keys to turn pages.',loading:'Opening the book…',failed:'The book could not open. Reload the page to try again, or download the PDF below.',activity:'Open the activity',activityNote:'Online activities are in Italian.',back:'Return to where you were reading',download:'Prefer the PDF?',link:'Open link',editions:'Editions',skip:'Skip to the book'},
};

const readLocation = () => {
  const q = new URLSearchParams(location.search);
  const number = q.get('p') || '1';
  return {lang:q.get('lang')==='en'?'en':'it',page:/^\d{1,3}$/.test(number)?Math.max(1,Math.min(276,Number(number))):1};
};
let {lang,page} = readLocation();
let zoom = false, total = 276, revision = 0, currentLoad, currentSource, currentLocale, doc, resize, library;
let active = [];
const t = () => msg[lang];
const platesUI={
  it:{index:'128 tavole illustrate',search:'Cerca per opera, artista o pagina',matches:'Tavole trovate:',see:'Vai alla tavola',facing:'Torna alla pagina a fronte',cross:'Tavola e pagina a fronte',text:'Leggi o copia il testo',unavailable:'Nessun testo selezionabile su questa pagina.'},
  en:{index:'128 illustrated plates',search:'Find an artwork, artist or page',matches:'Plates found:',see:'Go to the plate',facing:'Return to the facing page',cross:'Plate and facing page',text:'Read or copy the text',unavailable:'No selectable text on this page.'}
};
const plateAt = pages => plates.filter(plate=>pages.includes(plate.page)||pages.includes(plate.facing));
const normalized = input => input.normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase();
let plateLanguage;
function refreshPlateList() {
  const ui=platesUI[lang];
  const query=normalized($('plate-filter').value.trim());
  const matches=plates.filter(p=>normalized(p.title[lang]+' '+p.page).includes(query));
  const links=matches.map(plate=>{
    const a=document.createElement('a');
    a.href=readerURL(lang,plate.page); a.textContent=plate.page+' · '+plate.title[lang];
    a.dataset.page=plate.page; return a;
  });
  $('plate-index').replaceChildren(...links);
  $('plate-count').textContent=ui.matches+' '+links.length;
  plateLanguage=lang;
}
function plateControls() {
  const ui=platesUI[lang];
  $('gallery-label').textContent=ui.index;
  $('plate-filter-label').textContent=ui.search;
  $('read-text-label').textContent=ui.text;
  if(plateLanguage!==lang) refreshPlateList();
  for(const a of $('plate-index').querySelectorAll('a')) {
    if(Number(a.dataset.page)===page) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  const visiblePlate=plateAt([page])[0];
  const bridge=$('plate-bridge');
  bridge.hidden=!visiblePlate;
  bridge.replaceChildren();
  if(!visiblePlate) return;
  bridge.setAttribute('aria-label',ui.cross);
  const showingPlate=visiblePlate.page===page;
  const target=showingPlate?visiblePlate.facing:visiblePlate.page;
  const link=document.createElement('a');
  link.href=readerURL(lang,target);
  link.textContent=(showingPlate?ui.facing:ui.see)+' · '+target;
  link.dataset.page=target;
  const name=document.createElement('span');
  name.textContent=visiblePlate.title[lang];
  bridge.append(name,link);
}
function followPlate(e) {
  const a=e.target.closest('a[data-page]'); if(!a||!nativeClick(e)) return;
  e.preventDefault(); navigate(Number(a.dataset.page),lang,{internal:true,source:page});
  if(mobile.matches) $('gallery').open=false;
  $('book').focus({preventScroll:true});
}
$('plate-filter').addEventListener('input',()=>{refreshPlateList();plateControls();});
$('plate-index').addEventListener('click',followPlate);
$('plate-bridge').addEventListener('click',followPlate);

const readerURL = (language,number) => '?lang='+language+'&p='+number;
const pages = () => mobile.matches||zoom||page===1 ? [page] : [page-page%2,page-page%2+1].filter(p=>p<=total);
const setLocale = () => {
  const m = t();
  document.documentElement.lang = lang;
  document.title = m.title+' | Odisseo Philosophorum';
  for(const key of ['title','subtitle','go']) $(key).textContent=m[key];
  for(const [id,key] of Object.entries({'index-label':'index','jump-label':'page','prev-bottom':'prevBottom','next-bottom':'nextBottom','return':'back','download-label':'download'})) $(id).textContent=m[key];
  $('zoom').textContent=zoom?m.fit:m.zoom;
  $('zoom').setAttribute('aria-pressed',String(zoom));
  for (const id of ['book','prev','next']) $(id).setAttribute('aria-label',m[id]);
  document.querySelector('.reader').setAttribute('aria-label',m.reader);
  $('languages').setAttribute('aria-label',m.editions);
  document.querySelector('.skip').textContent=m.skip;
  for(const a of $('languages').querySelectorAll('a')){
    a.href=readerURL(a.hreflang,page);
    if(a.hreflang===lang) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
};

function activityURL(path,sourcePage) {
  const url = new URL(path,hub);
  if(!activities.has(url.pathname)) return url;
  url.searchParams.set('libro',lang);
  url.searchParams.set('pagina',String(sourcePage));
  return url;
}
function index() {
  $('chapters').replaceChildren();
  const valid = stages.filter(s=>Number.isInteger(s.page[lang])).sort((a,b)=>a.page[lang]-b.page[lang]);
  const current = valid.filter(s=>s.page[lang]<=page).at(-1);
  for(const s of valid) {
    const a=document.createElement('a');
    a.href=readerURL(lang,s.page[lang]); a.textContent=s.title[lang]+' · '+s.page[lang];
    if(s===current) a.setAttribute('aria-current','location');
    $('chapters').append(a);
  }
  $('context').hidden=!current?.path;
  if(current?.path) {
    $('activity').href=activityURL(current.path,page);
    $('activity').textContent=t().activity;
    $('activity-note').textContent=t().activityNote;
  }
}
function controls() {
  const visible=pages();
  $('prev').disabled=$('prev-bottom').disabled=visible[0]<=1;
  $('next').disabled=$('next-bottom').disabled=visible.at(-1)>=total;
  $('page').max=total; $('page').value=page;
  $('return-row').hidden=!history.state?.bookReturn;
  setLocale(); index(); plateControls();
}
function navigate(number,language=lang,{internal=false,source=page}={}) {
  number=Math.max(1,Math.min(total,Number(number)||1));
  if(number===page && language===lang) return;
  const previous = history.state?.bookReturn;
  const bookReturn = internal?{page:source,lang}:language===lang?previous:null;
  history.pushState({bookReturn},'',readerURL(language,number));
  const changed=lang!==language;
  lang=language; page=number;
  if(changed) zoom=false;
  void render();
}
function turn(delta) {
  const spread = pages();
  if(delta < 0 && spread[0]>1) navigate(mobile.matches||zoom?spread[0]-1:Math.max(1,spread[0]-2));
  if(delta > 0 && spread.at(-1)<total) navigate(spread.at(-1)+1);
}
function nativeClick(e) {
  return e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey;
}
$('languages').addEventListener('click',e=>{
  const a=e.target.closest('a'); if(!a||!nativeClick(e)) return;
  e.preventDefault(); navigate(page,a.hreflang);
});
$('chapters').addEventListener('click',e=>{
  const a=e.target.closest('a'); if(!a||!nativeClick(e)) return;
  e.preventDefault(); navigate(Number(new URL(a).searchParams.get('p'))); $('book').focus({preventScroll:true});
});
$('jump').addEventListener('submit',e=>{e.preventDefault(); navigate(Number($('page').value));});
for (const id of ['prev','prev-bottom']) $(id).onclick=()=>turn(-1);
for (const id of ['next','next-bottom']) $(id).onclick=()=>turn(1);
$('zoom').onclick=()=>{zoom=!zoom; void render();};
$('return').onclick=()=>{
  const back=history.state?.bookReturn;
  if(!back) return;
  history.pushState({},'',readerURL(back.lang,back.page));
  ({lang,page}=readLocation());
  void render();
  $('book').focus({preventScroll:true});
};
$('book').addEventListener('keydown',e=>{
  if(zoom||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault(); turn(e.key==='ArrowLeft'?-1:1);
});
addEventListener('popstate',()=>{({lang,page}=readLocation());void render();});
mobile.addEventListener('change',()=>{ if(mobile.matches) $('index').querySelector('details').open=false; void render();});
if(mobile.matches) $('index').querySelector('details').open=false;

async function pdf() {
  const local=lang;
  library ??= import('./vendor/pdf.mjs');
  const pdfjs=await library;
  if(local!==lang) return null;
  if(currentLoad&&currentLocale===local) return Promise.race([currentLoad.promise,currentSource.failure]);
  if(currentLoad) {
    currentSource.range.abort();
    void currentLoad.destroy().catch(()=>{});
  }
  pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.mjs',import.meta.url).href;
  currentLocale=local;
  currentSource=makeBookSource(pdfjs,local);
  currentLoad=pdfjs.getDocument({range:currentSource.range,disableStream:true,disableAutoFetch:true,rangeChunkSize:chunkSize,isEvalSupported:false,useSystemFonts:true,cMapPacked:true,cMapUrl:new URL('./vendor/cmaps/',import.meta.url).href,standardFontDataUrl:new URL('./vendor/standard_fonts/',import.meta.url).href,wasmUrl:new URL('./vendor/wasm/',import.meta.url).href});
  return Promise.race([currentLoad.promise,currentSource.failure]);
}
async function resolveDestination(doc,dest) {
  const value=typeof dest==='string'?await doc.getDestination(dest):dest;
  if(!Array.isArray(value)) return null;
  const ref=value[0];
  const i=Number.isInteger(ref)?ref:ref&&await doc.getPageIndex(ref);
  return Number.isInteger(i)&&i>=0&&i<doc.numPages?i+1:null;
}
function safeExternal(raw,source) {
  try {
    let url=new URL(raw);
    if(url.protocol!=='https:'||url.port||url.username||url.password) return null;
    if(url.hostname===site) {
      url=new URL(url.pathname+url.search+url.hash,location.origin);
      return activityURL(url,source);
    }
    return external.has(url.hostname)?url:null;
  } catch {return null;}
}

async function makeSheet(pdfDoc,number,width,version) {
  const pdfPage=await pdfDoc.getPage(number);
  if(version!==revision) return null;
  const base=pdfPage.getViewport({scale:1});
  const logical=pdfPage.getViewport({scale:width/base.width});
  const pixelRatio=Math.min(devicePixelRatio||1,2,Math.sqrt(4e6/(logical.width*logical.height)));
  const pixels=pdfPage.getViewport({scale:width/base.width*pixelRatio});
  const sheet=document.createElement('div'); sheet.className='sheet';
  sheet.style.width=logical.width+'px'; sheet.style.height=logical.height+'px'; sheet.dataset.page=number;
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(pixels.width); canvas.height=Math.ceil(pixels.height);
  canvas.setAttribute('role','img'); canvas.setAttribute('aria-label',t().page+' '+number);
  sheet.append(canvas);
  const task=pdfPage.render({canvasContext:canvas.getContext('2d',{alpha:false}),viewport:pixels,annotationMode:0});
  active.push(task);
  const [annotations]=await Promise.all([pdfPage.getAnnotations(),task.promise]);
  if(version!==revision) return null;
  const seen=new Set();
  for(const item of annotations) {
    if(item.subtype!=='Link'||!item.rect) continue;
    const externalURL=item.url&&safeExternal(item.url,number);
    let internalPage=null;
    if(item.dest) {
      try { internalPage=await resolveDestination(pdfDoc,item.dest); } catch {/* A single broken annotation must not break reading. */}
    }
    if(version!==revision) return null;
    if(!externalURL&&!internalPage) continue;
    const [a0,b0,c0,d0,e0,f0]=logical.transform;
    const [u,v,w0,z]=item.rect;
    const [x0,y0,x1,y1]=[a0*u+c0*v+e0,b0*u+d0*v+f0,a0*w0+c0*z+e0,b0*w0+d0*z+f0];
    const x=Math.max(0,Math.min(x0,x1)),y=Math.max(0,Math.min(y0,y1));
    const w=Math.min(logical.width,Math.max(x0,x1))-x,h=Math.min(logical.height,Math.max(y0,y1))-y;
    if(w<=0||h<=0) continue;
    const key=[internalPage||externalURL.href,...[x,y,w,h].map(v=>Math.round(v))].join(':');
    if(seen.has(key)) continue;
    seen.add(key);
    const a=document.createElement('a');
    a.className='sheet-link'; a.dataset.link=internalPage?'internal':'external';
    Object.assign(a.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    if(internalPage) {
      a.href=readerURL(lang,internalPage);
      a.setAttribute('aria-label',t().go+' · '+t().page+' '+internalPage);
      a.addEventListener('click',e=>{
        if(!nativeClick(e)) return;
        e.preventDefault(); navigate(internalPage,lang,{internal:true,source:number}); $('book').focus({preventScroll:true});
      });
    } else {
      a.href=externalURL.href;
      const stage=stages.find(s=>s.path&&new URL(s.path,hub).pathname===externalURL.pathname);
      a.setAttribute('aria-label',stage?.title[lang]||t().link+' · '+ (externalURL.origin===location.origin?externalURL.pathname.split('/').filter(Boolean).at(-1):externalURL.hostname));
    }
    sheet.append(a);
  }
  return sheet;
}
async function renderReadingText(version=revision) {
  if(!doc||$('read-text').hidden||$('text-pages').childElementCount) return;
  try {
    const sections=await Promise.all(pages().map(async number=>{
      const pdfPage=await doc.getPage(number);
      const data=await pdfPage.getTextContent();
      const part=document.createElement('section');
      const heading=document.createElement('h3');
      const text=document.createElement('p');
      heading.textContent=t().page+' '+number;
      text.textContent=data.items.map(item=>(item.str||'')+(item.hasEOL?'\n':' ')).join('').trim()||platesUI[lang].unavailable;
      part.append(heading,text); return part;
    }));
    if(version===revision) $('text-pages').replaceChildren(...sections);
  } catch {
    if(version===revision) $('text-pages').textContent=platesUI[lang].unavailable;
  }
}
$('read-text').addEventListener('toggle',()=>{if($('read-text').open) void renderReadingText();});
let touchStart=null;
$('book').addEventListener('touchstart',e=>{
  if(mobile.matches&&!zoom&&e.touches.length===1)
    touchStart=[e.touches[0].clientX,e.touches[0].clientY];
},{passive:true});
$('book').addEventListener('touchcancel',()=>{touchStart=null;},{passive:true});
$('book').addEventListener('touchend',e=>{
  if(!touchStart||!e.changedTouches.length||zoom) return;
  const x=e.changedTouches[0].clientX-touchStart[0],y=e.changedTouches[0].clientY-touchStart[1];
  touchStart=null;
  if(Math.abs(x)>60&&Math.abs(x)>1.8*Math.abs(y)) turn(x<0?1:-1);
},{passive:true});
async function render() {
  const version=++revision;
  for(const task of active) task.cancel();
  active=[];
  controls();
  $('book').setAttribute('aria-busy','true');
  $('book').replaceChildren();
  $('text-pages').replaceChildren();
  $('read-text').hidden=true;
  $('status').textContent=t().loading;
  try {
    doc=await pdf();
    if(version!==revision||!doc) return;
    total=doc.numPages; page=Math.min(page,total); controls();
    const visible=pages();
    const track=$('book');
    // Empty book is hidden: measure the reader column, whose width does not change.
    const extra=parseFloat(getComputedStyle(track).paddingLeft)*2+8;
    const width=Math.max(120,Math.floor((track.parentElement.clientWidth-extra)/visible.length));
    const sheets=await Promise.race([Promise.all(visible.map(number=>makeSheet(doc,number,zoom?Math.max(720,width*1.35):width,version))),currentSource.failure]);
    if(version!==revision) return;
    track.replaceChildren(...sheets.filter(Boolean));
    track.scrollTop=0; track.scrollLeft=0;
    $('read-text').hidden=false;
    if($('read-text').open) void renderReadingText(version);
    $('status').textContent=(visible.length===1?t().page:t().pages)+' '+visible.join('–')+' / '+total;
  } catch {
    if(version!==revision) return;
    $('status').textContent=t().failed;
  } finally {
    if(version===revision) $('book').setAttribute('aria-busy','false');
  }
}

for(const id of ['index','toolbar','lower']) $(id).hidden=false;
let currentWidth=$('book').parentElement.clientWidth;
new ResizeObserver(entries=>{
  const width=Math.round(entries[0].contentRect.width);
  if(Math.abs(width-currentWidth)<4) return;
  currentWidth=width; clearTimeout(resize); resize=setTimeout(()=>void render(),120);
}).observe($('book').parentElement);
void render();
