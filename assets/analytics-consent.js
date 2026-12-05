/* Agorà GA4 pilot. Local script; no external tag before explicit opt-in.
 * Do not enable until GA4 enhanced measurement and privacy review are completed.
 */
(() => {
  'use strict';
  const ID = 'G-S786TNK8TV';
  const KEY = 'agora.analytics.consent.v1';
  const TTL = 180 * 24 * 60 * 60 * 1000;
  // Exact public pilot paths only. No user areas, contact forms, query or hash data.
  if (!['/','/magazine/'].includes(location.pathname) || location.search || location.hash) return;
  if (document.getElementById('agora-analytics-preferences')) return;
  const disabled = 'ga-disable-' + ID;
  window[disabled] = true;
  let choice = null;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && ['yes','no'].includes(saved.value) && Number.isFinite(saved.at) &&
        saved.at <= Date.now() && Date.now() - saved.at < TTL) choice = saved.value;
  } catch { /* fail closed */ }
  let loaded = false;
  function start() {
    if (choice !== 'yes' || loaded || location.search || location.hash) return;
    if (document.referrer) {
      try {
        const ref = new URL(document.referrer);
        if (ref.search || ref.hash || (ref.origin === location.origin && !['/','/magazine/'].includes(ref.pathname))) return;
      } catch { return; }
    }
    loaded = true;
    window[disabled] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js', new Date());
    gtag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:'',cookie_expires:15552000,cookie_update:false});
    gtag('event','page_view',{page_location:location.origin+location.pathname,page_referrer:''});
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(tag);
  }
  function clearAnalyticsCookies() {
    for (const name of document.cookie.split(';').map(s=>s.trim().split('=')[0])) {
      if (name !== '_ga' && !name.startsWith('_ga_')) continue;
      for (const domain of ['', '; Domain=' + location.hostname, '; Domain=.' + location.hostname]) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure' + domain;
      }
    }
  }
  function save(value) {
    try {
      localStorage.setItem(KEY, JSON.stringify({value,at:Date.now()}));
      choice = value;
    } catch { choice = null; }
    if (choice !== 'yes') {
      window[disabled] = true;
      if (loaded && typeof window.gtag === 'function') window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      clearAnalyticsCookies();
      if (loaded) { location.reload(); return; }
    } else start();
    panel.hidden = choice !== null;
    status.textContent = choice === null ? 'Impossibile salvare la scelta: statistiche non attivate.' : '';
  }
  const host = document.createElement('section');
  host.id = 'agora-analytics-preferences';
  host.setAttribute('aria-label','Preferenze statistiche');
  const panel = document.createElement('div');
  panel.className = 'agora-consent-panel';
  panel.hidden = choice !== null;
  const title = document.createElement('h2'); title.textContent = 'Statistiche facoltative';
  const desc = document.createElement('p'); desc.textContent = 'Con il tuo consenso usiamo Google Analytics per comprendere le visite alle pagine pubbliche. Puoi rifiutare senza limitazioni e cambiare scelta in qualsiasi momento.';
  const info = document.createElement('a'); info.href='/privacy/'; info.textContent='Informazioni sulla privacy';
  const actions = document.createElement('div'); actions.className='agora-consent-actions';
  const status = document.createElement('p'); status.setAttribute('role','status');
  const button = (label, fn) => {const e=document.createElement('button');e.type='button';e.textContent=label;e.addEventListener('click',fn);return e;};
  actions.append(button('Rifiuta statistiche',()=>save('no')),button('Accetta statistiche',()=>save('yes')));
  panel.append(title,desc,info,actions,status);
  const settings = button('Preferenze statistiche',()=>{panel.hidden=false;actions.querySelector('button').focus();});
  settings.className='agora-consent-settings';
  host.append(panel,settings);
  document.body.appendChild(host);
  window.addEventListener('storage', event => {
    if (event.key !== KEY && event.key !== null) return;
    let valid = false;
    try {
      const current = JSON.parse(localStorage.getItem(KEY) || 'null');
      valid = current?.value === 'yes' && Number.isFinite(current.at) &&
        current.at <= Date.now() && Date.now() - current.at < TTL;
    } catch { /* fail closed */ }
    if (!valid) {
      choice = null;
      window[disabled] = true;
      clearAnalyticsCookies();
      if (loaded) { location.reload(); return; }
      panel.hidden = false;
    }
  });
  if(choice==='yes') start();
})();
