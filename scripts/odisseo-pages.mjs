import {readFileSync} from 'node:fs';

export const ODISSEO_PATH = '/progetti/odisseo-philosophorum/';
const dateFormat = new Intl.DateTimeFormat('it-IT', {dateStyle:'long', timeZone:'Europe/Rome'});
const episodeNo = episode => String(episode.number).padStart(2, '0');
const pathFor = episode => ODISSEO_PATH + 'puntate/' + episodeNo(episode) + '-' + episode.slug + '/';
const duration = s => Math.floor(s/60) + ' min ' + (s%60) + ' s';
const isoDuration = s => 'PT' + Math.floor(s/60) + 'M' + (s%60) + 'S';
const externalHosts = new Set(['open.spotify.com','www.youtube.com','youtu.be','podcasts.apple.com','pocketcasts.com','www.deezer.com']);
const sourceAsset = /^\/assets\/odisseo\/[a-z0-9-]+\.(?:png|jpg|webp|vtt)$/;
function checkExternal(entries) {
  for (const {url} of entries) {
    const link = new URL(url);
    if(link.protocol !== 'https:' || !externalHosts.has(link.hostname) || link.username || link.password)
      throw new Error('Canale Odisseo non valido: ' + url);
  }
}
function transcriptMarkup(path, e) {
  if (!sourceAsset.test(path) || !path.endsWith('.vtt')) throw new Error('Sorgente VTT non valida');
  const source = readFileSync('.' + path, 'utf8');
  if (!source.trimStart().startsWith('WEBVTT')) throw new Error('Sorgente VTT assente o non valida');
  const cues = source.replace(/\r/g,'').split(/\n\s*\n/).flatMap(block => {
    const rows = block.trim().split('\n');
    const position = rows.findIndex(line => line.includes(' --> '));
    if(position < 0) return [];
    const marks = rows[position].match(/^(\d\d):(\d\d):(\d\d)\.\d{3} --> /);
    if(!marks) throw new Error('Timecode VTT non riconosciuto');
    const [,hh,mm,ss] = marks;
    const label=(Number(hh)?hh+':':'') + mm + ':' + ss;
    return ['<li><span class="od-time">'+label+'</span> '+e(rows.slice(position+1).join(' ').replace(/<[^>]*>/g,''))+'</li>'];
  });
  if(!cues.length) throw new Error('Nessuna battuta VTT');
  return `<details class="od-transcript"><summary>Apri la trascrizione integrale in italiano</summary><ol>${cues.join('')}</ol></details><p><a href="${e(path)}" download>Scarica i sottotitoli italiani (WebVTT)</a></p>`;
}

export function buildOdisseo({data, e, base, renderPage, institutional}) {
  const {title, tagline, credit, grant, disclaimer, emblem, feed, episodes} = data;
  const seen = new Set();
  for(const entry of episodes){
    if(!Number.isInteger(entry.number) || entry.number < 1 || seen.has(entry.number) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug))
      throw new Error('Identificativo puntata assente, errato o duplicato');
    seen.add(entry.number);
    if(!['bozza','programmata','pubblicata'].includes(entry.status)) throw new Error('Stato puntata non valido');
    if(entry.status === 'programmata' && (!Number.isFinite(Date.parse(entry.scheduledAt)) || entry.publishedAt)) throw new Error('Programmazione incoerente');
    if(entry.status !== 'pubblicata') continue;
    if(!Number.isFinite(Date.parse(entry.publishedAt)) || Date.parse(entry.publishedAt)>Date.now() || !Number.isInteger(entry.durationSeconds) || entry.durationSeconds<1)
      throw new Error('Dati pubblicazione non validi');
    if(!sourceAsset.test(entry.cover) || !(sourceAsset.test(entry.transcript) || (entry.transcript === null && entry.transcriptStatus === 'non_disponibile')) || !/^[A-Za-z0-9]{22}$/.test(entry.spotifyVideoId))
      throw new Error('Media puntata non validi');
    checkExternal([...entry.video,...entry.audio]);
    if(entry.mobileVideo && !entry.video.some(link=>link.name===entry.mobileVideo && !new URL(link.url).pathname.startsWith('/embed/')))
      throw new Error('Il video consigliato su mobile richiede una pagina esterna verificata, non un embed.');
  }
  const published = episodes.filter(ep=>ep.status==='pubblicata').sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
  const latest = published.at(0);
  const publisher=base+'/#agora';
  const hub = base+ODISSEO_PATH;
  const seriesId=hub+'#videopodcast';
  const series={
    '@type':'PodcastSeries','@id':seriesId,name:title,url:hub,description:tagline,
    inLanguage:'it-IT', image:base+data.cover, webFeed:feed,publisher:{'@id':publisher}
  };
  const funding = () => `<section class="info-section od-funding" aria-labelledby="od-credit"><h2 id="od-credit">Crediti del progetto</h2><p>${e(credit)}</p><p>Erasmus+ · DiscoverEU Inclusione · <strong>${e(grant)}</strong></p><img src="${e(emblem)}" alt="Finanziato dall’Unione europea" width="1200" height="255" loading="lazy"><p>${e(disclaimer)}</p></section>`;
  const meta = ep => `<p class="od-meta"><span>Puntata ${episodeNo(ep)}</span><time datetime="${e(ep.publishedAt)}">${e(dateFormat.format(new Date(ep.publishedAt)))}</time><span>${duration(ep.durationSeconds)}</span></p>`;
  const platforms = entries => `<ul class="od-platforms">${entries.map(item=>`<li><a href="${e(item.url)}">${e(item.name)}${item.note?` <small>(${e(item.note)})</small>`:''}</a></li>`).join('')}</ul>`;

  const photoCredits = photos => photos?.length ? `<details class="od-transcript"><summary>Fonti delle fotografie di trailer e puntata</summary><ul>${photos.map(photo=>{
    if(!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(photo.source)||!/^https:\/\/creativecommons\.org\/licenses\/by(?:-sa)?\/\d\.\d\/$/.test(photo.licenseUrl))
      throw new Error('Fonte o licenza fotografica non valida');
    return `<li><a href="${e(photo.source)}">${e(photo.title)}</a> · ${e(photo.author)} · <a href="${e(photo.licenseUrl)}">${e(photo.license)}</a></li>`;
  }).join('')}</ul></details>` : '';
  const pages={};
  pages[ODISSEO_PATH.slice(1)+'index.html']=renderPage(
    ODISSEO_PATH, title,
    'Un viaggio filosofico tra Italia, Germania e Grecia. Scopri il progetto DiscoverEU Inclusione di Agorà APS e guarda le puntate del videopodcast.',
    'Erasmus+ · DiscoverEU Inclusione', `
    <div class="od-layout">
      ${latest?`<section class="info-section od-feature" aria-labelledby="od-feature"><div><p class="eyebrow">In evidenza</p><h2 id="od-feature">${e(latest.title)}</h2>${meta(latest)}<p>${e(latest.summary)}</p><a class="od-action" href="${pathFor(latest)}">Guarda la puntata <span aria-hidden="true">→</span></a></div></section>`:''}
      <section id="puntate" class="info-section od-archive" aria-labelledby="od-archive"><h2 id="od-archive">Archivio delle puntate</h2>
      ${published.length?`<ol>${published.map(ep=>`<li><article><h3><a href="${pathFor(ep)}">${e(ep.title)}</a></h3>${meta(ep)}<p>${e(ep.summary)}</p></article></li>`).join('')}</ol>`:'<p>Non ci sono ancora puntate pubblicate.</p>'}
      <p><a href="${e(feed)}">Segui il podcast tramite feed RSS (audio)</a></p></section>
      <section class="info-section" aria-labelledby="od-sassolini"><p class="eyebrow">Il manuale interattivo</p><h2 id="od-sassolini">Sette sassolini nella scarpa</h2><p>Sette prove tra viaggio, parole e partecipazione. Da fare online oppure su carta, senza account.</p><p><a class="od-action" href="${ODISSEO_PATH}sette-sassolini/">Apri le sette tappe <span aria-hidden="true">→</span></a></p></section>
      <section class="info-section" aria-labelledby="od-gioco"><p class="eyebrow">Avventura narrativa · IT / EN / DE</p><h2 id="od-gioco">Europa senza volare</h2><p>Sette decisioni, da Catania a Göttingen e Atene. Gioca nel browser e scopri che cosa riporti nel tuo diario di viaggio.</p><p><a class="od-action" href="${ODISSEO_PATH}gioco/">Gioca a Europa senza volare <span aria-hidden="true">→</span></a></p></section>
      ${institutional.trim()}
      ${funding()}
    </div>`, {
      odisseo:true,tagline,credit,cover:data.cover,coverAlt:data.coverAlt,width:data.coverWidth,height:data.coverHeight,
      cta:['#puntate','Vai alle puntate'],schema:[series]
    });
  for (const ep of published) {
    const route = pathFor(ep);
    const canonical=base+route;
    const embed='https://open.spotify.com/embed/episode/'+ep.spotifyVideoId+'/video';
    const episodeId=canonical+'#episodio';
    const mobileVideo=ep.video.find(link=>link.name===ep.mobileVideo);
    const videoLinks=ep.video.filter(link=>link!==mobileVideo);
    const metadata=[
      series,
      {'@type':'PodcastEpisode','@id':episodeId,name:ep.title,url:canonical,description:ep.summary,episodeNumber:ep.number,
       datePublished:ep.publishedAt,timeRequired:isoDuration(ep.durationSeconds),inLanguage:'it-IT',partOfSeries:{'@id':seriesId},associatedMedia:{'@id':canonical+'#video'},image:base+ep.cover},
      {'@type':'VideoObject','@id':canonical+'#video',name:ep.title,description:ep.summary,duration:isoDuration(ep.durationSeconds),
       thumbnailUrl:base+ep.cover,uploadDate:ep.publishedAt,embedUrl:embed,inLanguage:'it-IT',isPartOf:{'@id':episodeId}}
    ];
    pages[route.slice(1)+'index.html']=renderPage(route,ep.title,ep.description,'Puntata '+episodeNo(ep)+' · '+title,`
    <div class="od-layout">
      <section id="video" class="info-section od-watch" aria-labelledby="od-watch"><h2 id="od-watch">Guarda la puntata</h2>
        ${mobileVideo?`<p>Apri il video completo su ${e(mobileVideo.name)}. Il video si guarda sulla piattaforma, senza un player incorporato nella pagina.</p>
        <p><a class="od-action" data-od-video-link href="${e(mobileVideo.url)}">Guarda su ${e(mobileVideo.name)} <span aria-hidden="true">↗</span></a></p>`:''}
        <p>La riproduzione avviene sulla piattaforma esterna scelta. Non carichiamo il player incorporato: prima di proseguire consulta l’<a href="https://www.spotify.com/it/legal/privacy-policy/">informativa di Spotify</a> o quella del servizio prescelto.</p>
        ${videoLinks.length?`<div class="od-wide-video"><h3>Altre opzioni video</h3>${platforms(videoLinks)}</div>`:''}
        <h3>Ascolta solo l’audio</h3>${platforms(ep.audio)}
      </section>
      <section class="info-section" aria-labelledby="od-syn"><h2 id="od-syn">Di cosa parla</h2><p>${e(ep.summary)}</p><p>${e(ep.detail)}</p></section>
      <section id="trascrizione" class="info-section" aria-labelledby="od-transcript"><h2 id="od-transcript">Trascrizione</h2>${ep.transcript ? transcriptMarkup(ep.transcript,e) : '<p>La trascrizione non è al momento disponibile.</p>'}</section>
      <section class="info-section" aria-labelledby="od-media"><h2 id="od-media">Crediti della puntata</h2><ul>${ep.credits.map(line=>`<li>${e(line)}</li>`).join('')}</ul>${photoCredits(ep.photoCredits)}</section>
      ${funding()}
      <p><a class="od-action od-action-outline" href="${ODISSEO_PATH}#puntate"><span aria-hidden="true">←</span> Torna all’archivio di Odisseo Philosophorum</a></p>
    </div>`,{
      odisseo:true,credit,cover:ep.cover,coverAlt:ep.coverAlt,width:ep.coverWidth,height:ep.coverHeight,
      tagline:title,heroMeta:meta(ep),cta:['#video','Guarda o ascolta'],back:ODISSEO_PATH+'#puntate',
      schema:metadata,episode:true
    });
  }
  return pages;
}
