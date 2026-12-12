(()=>{'use strict';
const key='agora-privacy-notice-v1',version=1;
if(document.getElementById('agora-cookie-notice'))return;
const style=document.createElement('style');style.textContent=`
#agora-cookie-notice{position:fixed;z-index:2147482000;bottom:max(12px,env(safe-area-inset-bottom));left:12px;width:min(440px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;box-sizing:border-box;background:#f8f1e5;color:#36291e;border:1px solid #8a5139;border-radius:12px;box-shadow:0 10px 40px #0004;padding:18px;font:16px/1.5 system-ui,sans-serif;text-align:left;letter-spacing:normal}
#agora-cookie-notice[hidden]{display:none!important}
#agora-cookie-notice h2{color:#36291e;font:700 23px/1.2 Georgia,serif;margin:4px 36px 8px 0}
#agora-cookie-notice p{margin:8px 0;font:inherit;color:inherit}
#agora-cookie-notice .agora-cookie-kicker{font-size:11px;letter-spacing:.08em;font-weight:700;color:#70432f}
#agora-cookie-notice a{color:#70432f;text-decoration:underline}
#agora-cookie-notice button,.agora-cookie-settings{min-height:44px;min-width:44px;cursor:pointer;font:600 14px/1.35 system-ui,sans-serif;border:1px solid #70432f;border-radius:6px;padding:10px 14px;background:#70432f;color:#fff;text-align:center;letter-spacing:normal}
#agora-cookie-notice button:focus-visible,#agora-cookie-notice a:focus-visible,.agora-cookie-settings:focus-visible{outline:3px solid #1565a0!important;outline-offset:3px}
#agora-cookie-notice .agora-cookie-close{position:absolute;right:9px;top:9px;background:transparent;color:#36291e;border-color:transparent;font-size:23px;padding:0}
#agora-cookie-notice .agora-cookie-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}
.agora-cookie-settings{display:inline-flex;align-items:center;justify-content:center;margin:8px;position:relative;z-index:1}
#agora-cookie-notice .agora-cookie-meta{font-size:12px}
@media(max-width:480px){#agora-cookie-notice{padding:14px;font-size:14px}#agora-cookie-notice h2{font-size:21px}}
@media print{#agora-cookie-notice,.agora-cookie-settings{display:none!important}}
`;document.head.append(style);
const panel=document.createElement('aside');panel.id='agora-cookie-notice';panel.hidden=true;panel.setAttribute('aria-labelledby','agora-cookie-title');panel.innerHTML='<button class="agora-cookie-close" type="button" aria-label="Chiudi, continua con i soli strumenti necessari">×</button><p class="agora-cookie-kicker">AGORÀ · PRIVACY E LIBERTÀ</p><h2 id="agora-cookie-title">Cookie filosofici</h2><p><em>La libertà comincia da una scelta consapevole.</em></p><p>Le funzioni del sito possono memorizzare preferenze tecniche sul tuo dispositivo. Questo avviso non attiva cookie pubblicitari o statistici facoltativi. Puoi continuare senza fornire alcun consenso facoltativo.</p><div class="agora-cookie-actions"><button type="button" id="agora-cookie-necessary">Continua con i soli necessari</button><a href="/privacy/#cookie">Informativa cookie</a></div><p class="agora-cookie-meta">Non devi accettare condizioni per leggere le pagine pubbliche. Puoi riaprire questo avviso dal collegamento Cookie e privacy.</p>';
document.body.append(panel);
const trigger=document.createElement('button');trigger.type='button';trigger.className='agora-cookie-settings';trigger.textContent='Cookie e privacy';trigger.setAttribute('aria-controls',panel.id);trigger.setAttribute('aria-expanded','false');
const footer=document.querySelector('footer');(footer||document.body).append(trigger);
let reopened=false;
const show=focus=>{reopened=focus;panel.hidden=false;trigger.setAttribute('aria-expanded','true');if(focus)panel.querySelector('#agora-cookie-necessary').focus();};
const dismiss=()=>{try{localStorage.setItem(key,JSON.stringify({version,choice:'necessary',acknowledgedAt:new Date().toISOString()}));}catch{}panel.hidden=true;trigger.setAttribute('aria-expanded','false');if(reopened||panel.contains(document.activeElement))trigger.focus({preventScroll:true});};
trigger.addEventListener('click',()=>show(true));panel.querySelector('.agora-cookie-close').addEventListener('click',dismiss);panel.querySelector('#agora-cookie-necessary').addEventListener('click',dismiss);
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dismiss();}});
let acknowledged=false;try{const p=JSON.parse(localStorage.getItem(key)||'null');acknowledged=p?.version===version&&p?.choice==='necessary';}catch{}if(!acknowledged)show(false);
})();
