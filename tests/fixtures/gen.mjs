// Genera las fixtures HTML. Ejecutar: node tests/fixtures/gen.mjs
// <meta name="cz-require" content="rejected"> => debe quedar window.__consent==='rejected'.
// <meta name="cz-keep" content="#sel"> => ese elemento debe seguir visible (páginas trampa).
// <meta name="cz-wait" content="ms"> => espera extra antes de medir la 2ª vez.
import fs from 'node:fs'; import path from 'node:path';
const dir = import.meta.dirname; const out = {};
const L = {
  es: ['Utilizamos cookies propias y de terceros para analizar tu navegación y mostrarte publicidad personalizada.', 'Rechazar todo', 'Aceptar todo', 'Configurar'],
  ca: ['Fem servir galetes (cookies) pròpies i de tercers per a publicitat personalitzada.', 'Rebutjar totes', 'Acceptar', 'Configuració'],
  eu: ['Cookieak erabiltzen ditugu zure nabigazioa aztertzeko eta publizitatea pertsonalizatzeko.', 'Guztiak baztertu', 'Onartu guztiak', 'Pertsonalizatu'],
  gl: ['Usamos cookies propias e de terceiros para publicidade personalizada.', 'Rexeitar todo', 'Aceptar todo', 'Configurar'],
  en: ['We use cookies and similar technologies, and our partners process data for personalised ads.', 'Reject all', 'Accept all', 'Manage preferences'],
  fr: ['Nous utilisons des cookies et traitons vos données personnelles avec nos partenaires.', 'Tout refuser', 'Tout accepter', 'Paramétrer'],
  de: ['Wir verwenden Cookies und verarbeiten Daten mit Partnern. Datenschutz', 'Alle ablehnen', 'Alle akzeptieren', 'Einstellungen'],
  it: ['Utilizziamo cookie e trattiamo i tuoi dati con i partner.', 'Rifiuta tutto', 'Accetta tutto', 'Personalizza'],
  pt: ['Usamos cookies e os nossos parceiros tratam dados para publicidade personalizada.', 'Rejeitar tudo', 'Aceitar tudo', 'Gerir preferências'],
  nl: ['Wij gebruiken cookies en onze partners verwerken gegevens. Privacybeleid', 'Alles weigeren', 'Alles accepteren', 'Voorkeuren'],
  pl: ['Używamy plików cookie i przetwarzamy dane z partnerami.', 'Odrzuć wszystko', 'Zaakceptuj', 'Ustawienia'],
  sv: ['Vi använder cookies och våra partners behandlar data. Integritet', 'Avvisa alla', 'Godkänn alla', 'Inställningar'],
  da: ['Vi bruger cookies og vores partnere behandler data. Privatliv', 'Afvis alle', 'Accepter alle', 'Indstillinger'],
  no: ['Vi bruker cookies og partnere behandler data. Personvern', 'Avvis alle', 'Godta alle', 'Innstillinger'],
  fi: ['Käytämme evästeitä ja kumppanimme käsittelevät tietoja.', 'Hylkää kaikki', 'Hyväksy kaikki', 'Asetukset'],
  cs: ['Používáme cookies a naši partneři zpracovávají data. Soukromí', 'Odmítnout vše', 'Přijmout vše', 'Nastavení'],
};
const page = (title, body, { head = '', meta = {}, bodyStyle = '' } = {}) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${title}</title>
${Object.entries(meta).map(([k, v]) => `<meta name="${k}" content="${v}">`).join('\n')}
<style>body{margin:0;font:16px sans-serif;${bodyStyle}}main{padding:20px}</style>${head}</head><body>
<main><h1>Artículo de prueba</h1><p>Texto del artículo con contenido real que debe seguir siendo legible y navegable.</p><p style="height:3000px">Más contenido.</p></main>
${body}</body></html>`;
const CONSENT = `window.__consent='none';`;
// Banner genérico con botones. El rechazo marca consent=rejected y elimina el banner.
const banner = (id, lang, o = {}) => {
  const [t, rej, acc, set] = L[lang]; const cls = o.cls || '';
  return `<div id="${id}" class="${cls}" style="position:fixed;${o.pos || 'bottom:0;left:0;right:0'};background:#fff;z-index:2147483000;padding:18px;border:1px solid #333;box-shadow:0 0 20px #0006">
<p>${t}</p><button class="${o.accCls || 'btn-a'}" onclick="__consent='accepted'">${acc}</button> <button class="${o.rejCls || 'btn-r'}" onclick="window.__rej&&window.__rej()">${rej}</button> ${o.noSettings ? '' : `<button class="btn-s">${set}</button>`}</div>`;
};
const fakeReject = (id, extra = '') => `<script>${CONSENT}window.__rej=function(){__consent='rejected';var e=document.getElementById('${id}');e&&e.remove();${extra}};</script>`;

// 1) CMP con API simulada (nombres según la API pública de cada CMP; sin verificar en vivo, ver PROGRESS.md)
const api = {
  'onetrust': ['onetrust-consent-sdk', 'es', `window.OneTrust={RejectAll(){__rej()}};`],
  'cookiebot': ['CybotCookiebotDialog', 'en', `window.Cookiebot={dialog:{},submitCustomConsent(a,b,c){if(!a&&!b&&!c)__rej()}};`],
  'didomi': ['didomi-host', 'fr', `window.Didomi={setUserDisagreeToAll(){__rej()}};`],
  'usercentrics': ['usercentrics-root', 'de', `window.UC_UI={isInitialized(){return true},denyAllConsents(){__rej();return Promise.resolve()},closeCMP(){return Promise.resolve()}};`],
  'osano': ['osano-cm-window', 'en', `window.Osano={cm:{denyAll(){__rej()}}};`],
  'klaro': ['klaro-root', 'nl', `window.klaro={getManager(){return{changeAll(v){this.v=v},saveAndApplyConsents(){if(this.v===false)__rej()}}}};`],
};
for (const [n, [id, lang, js]] of Object.entries(api)) {
  // Sin botón de rechazo en el DOM: sólo la API puede rechazar (comprueba la Capa 1).
  out[`cmp-${n}-api.html`] = page(n, banner(id, lang, { noSettings: true }).replace(/<button class="btn-r"[^>]*>[^<]*<\/button>/, '') + fakeReject(id) + `<script>${js}</script>`, { meta: { 'cz-require': 'rejected' } });
}
// 2) CMP con DOM típico y botón de rechazo (22 CMP × idioma distinto)
const dom = [
  ['quantcast', 'qc-cmp2-container', 'es'], ['sourcepoint', 'sp_message_container_1', 'de'], ['trustarc', 'truste-consent-track', 'en'], ['funding-choices', 'fc-consent-root', 'it'],
  ['consentmanager', 'cmpbox', 'de'], ['cookieyes', 'cky-consent-container', 'pt'], ['complianz', 'cmplz-cookiebanner-container', 'nl'], ['iubenda', 'iubenda-cs-banner', 'it'],
  ['borlabs', 'borlabs-cookie', 'de'], ['axeptio', 'axeptio_overlay', 'fr'], ['termly', 'termly-code-snippet-support', 'en'], ['sirdata', 'sd-cmp', 'fr'],
  ['commanders-act', 'tc-privacy-wrapper', 'fr'], ['liveramp', 'ats-cmp', 'en'], ['admiral', 'admiral-cmp', 'en'], ['cookiefirst', 'cookiefirst-root', 'da'],
  ['cookiescript', 'cookiescript_injected', 'sv'], ['cookie-information', 'coiOverlay', 'da'], ['moove', 'moove_gdpr_cookie_info_bar', 'en'], ['civic', 'ccc', 'en'], ['evidon', '_evidon_banner', 'en'],
  ['lang-ca', 'cookie-banner', 'ca'], ['lang-eu', 'cookie-banner', 'eu'], ['lang-gl', 'cookie-banner', 'gl'], ['lang-pl', 'cookie-banner', 'pl'], ['lang-no', 'cookie-banner', 'no'], ['lang-fi', 'cookie-banner', 'fi'], ['lang-cs', 'cookie-banner', 'cs'],
];
for (const [n, id, lang] of dom) out[`cmp-${n}-dom.html`] = page(n, banner(id, lang) + fakeReject(id), { meta: { 'cz-require': 'rejected' } });

// 3) Shadow DOM, iframes
const shadow = (mode) => page(`shadow-${mode}`, `<div id="host"></div>` + fakeReject('x') + `<script>
var h=document.getElementById('host');var sr=h.attachShadow({mode:'${mode}'});
sr.innerHTML=${JSON.stringify(banner('sh-banner', 'es', { cls: 'cookie-banner' }))};
window.__rej=function(){__consent='rejected';sr.getElementById?sr.getElementById('sh-banner').remove():sr.querySelector('#sh-banner').remove()};
sr.querySelector('.btn-r').onclick=window.__rej;sr.querySelector('.btn-a').onclick=function(){__consent='accepted'};
</script>`, { meta: { 'cz-require': 'rejected' } });
out['shadow-open.html'] = shadow('open'); out['shadow-closed.html'] = shadow('closed');
const frameDoc = (lang) => page('_frame', banner('sp-frame-banner', lang, { pos: 'top:20%;left:10%;right:10%' }).replace(/onclick="window.__rej&&window.__rej\(\)"/, `onclick="__consent='rejected';parent.postMessage('cz-frame-done','*');document.body.innerHTML=''"`), { bodyStyle: 'background:#fff' });
out['_frame-a.html'] = frameDoc('es'); out['_frame-b.html'] = frameDoc('en');
const iframePage = (src, n) => page(n, `<iframe id="cmp-frame" src="${src}" style="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483000"></iframe>
<script>${CONSENT}window.addEventListener('message',function(e){if(e.data==='cz-frame-done'){__consent='rejected';document.getElementById('cmp-frame').remove()}});</script>`, { meta: { 'cz-require': 'rejected', 'cz-frame': '1' } });
out['iframe-same-origin.html'] = iframePage('/_frame-a.html', 'iframe-same');
out['iframe-cross-origin.html'] = iframePage('http://127.0.0.1:4102/_frame-b.html', 'iframe-cross');

// 4) Dos pasos: Configurar → toggles → Guardar. Interés legítimo marcado por defecto.
out['two-step-settings.html'] = page('two-step', `<div id="cmp2" style="position:fixed;bottom:0;left:0;right:0;background:#fff;z-index:99999;padding:18px;border:1px solid #000">
<p>Usamos cookies y tratamos tus datos con socios (interés legítimo).</p><button onclick="__consent='accepted'">Aceptar todo</button> <button id="cfg" onclick="document.getElementById('panel').style.display='block'">Configurar</button>
<div id="panel" style="display:none"><label><input type="checkbox" checked disabled> Necesarias</label><label><input type="checkbox" id="c1" checked> Analítica</label><label><input type="checkbox" id="c2" checked> Publicidad</label><label><input type="checkbox" id="c3" checked> Interés legítimo</label>
<button onclick="var any=['c1','c2','c3'].some(function(i){return document.getElementById(i).checked});__consent=any?'accepted':'rejected';document.getElementById('cmp2').remove()">Guardar y salir</button></div></div><script>${CONSENT}</script>`, { meta: { 'cz-require': 'rejected' } });
out['accept-or-pay.html'] = page('pay', `<div class="overlay-bg" style="position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:9998"></div>
<div id="privacy-gate" style="position:fixed;top:20%;left:20%;right:20%;background:#fff;z-index:9999;padding:30px"><p>Para seguir leyendo, acepta el uso de cookies y el tratamiento de datos de nuestros socios (interés legítimo), o suscríbete.</p>
<button onclick="__consent='accepted'">Aceptar y continuar</button> <button>Suscribirse</button></div><script>${CONSENT}document.body.style.overflow='hidden'</script>`);
out['accept-or-pay-de.html'] = page('pay-de', `<div id="pur" style="position:fixed;inset:0;background:#fffe;z-index:9999;padding:60px"><p>Mit Werbung und Cookies weiterlesen oder Pur-Abo. Datenschutz: wir verarbeiten Daten mit Partnern (berechtigtes Interesse).</p>
<button onclick="__consent='accepted'">Akzeptieren und weiter</button> <button>Pur-Abo abschließen</button></div><script>${CONSENT}document.documentElement.style.overflow='hidden'</script>`);

// 5) Bloqueos de scroll/contenido sobre un banner resoluble por botón
const locked = (name, bannerId, pre, post = '') => page(name, banner(bannerId, 'es') + `<script>${CONSENT}${pre}
window.__rej=function(){__consent='rejected';document.getElementById('${bannerId}').remove();${post}};</script>`, { meta: { 'cz-require': 'rejected' } });
// Los sitios reales a veces NO limpian el bloqueo al cerrar: aquí tampoco, para probar el unlocker.
out['lock-css-overflow.html'] = locked('lock-css', 'cookie-banner', `document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';`);
out['lock-class.html'] = locked('lock-class', 'cookie-banner', `document.documentElement.className='sp-message-open didomi-popup-open';document.body.className='modal-open no-scroll';`);
out['lock-fixed-top.html'] = page('lock-fixed', `<style>.locked{position:fixed;top:-300px;width:100%;overflow:hidden}</style>` + banner('cookie-banner', 'es') + `<script>${CONSENT}scrollTo(0,300);document.body.classList.add('locked');window.__rej=function(){__consent='rejected';document.getElementById('cookie-banner').remove()};</script>`, { meta: { 'cz-require': 'rejected' } });
out['lock-listeners.html'] = locked('lock-listeners', 'cookie-banner', `['wheel','touchmove','keydown'].forEach(function(t){window.addEventListener(t,function(e){e.preventDefault()},{passive:false})});document.body.style.overflow='hidden';`);
out['lock-blur.html'] = page('blur', banner('cookie-banner', 'es') + `<script>${CONSENT}document.querySelector('main').style.filter='blur(6px)';document.querySelector('main').style.opacity='.5';document.body.insertAdjacentHTML('beforeend','<div id="dim" class="modal-backdrop" style="position:fixed;inset:0;background:#0008;z-index:2147482000"></div>');window.__rej=function(){__consent='rejected';document.getElementById('cookie-banner').remove()};</script>`, { meta: { 'cz-require': 'rejected' } });
out['lock-inert.html'] = page('inert', banner('cookie-banner', 'en') + `<script>${CONSENT}var m=document.querySelector('main');m.setAttribute('inert','');m.setAttribute('aria-hidden','true');window.__rej=function(){__consent='rejected';document.getElementById('cookie-banner').remove()};</script>`, { meta: { 'cz-require': 'rejected' } });
out['lock-pointer-events.html'] = page('pe', banner('cookie-banner', 'es') + `<script>${CONSENT}document.querySelector('main').style.pointerEvents='none';document.body.style.overflow='hidden';window.__rej=function(){__consent='rejected';document.getElementById('cookie-banner').remove()};</script>`, { meta: { 'cz-require': 'rejected' } });

// 6) Reaparición y SPA
const reapp = (name, trigger) => page(name, `<script>${CONSENT}
function show(){if(document.getElementById('cookie-banner'))return;document.body.insertAdjacentHTML('beforeend',${JSON.stringify(banner('cookie-banner', 'es', { noSettings: true }).replace(/onclick="window.__rej&&window.__rej\(\)"/, `onclick="__consent='rejected';this.closest('#cookie-banner').remove()"`))});}
show();${trigger}</script>`, { meta: { 'cz-wait': '6500' } });
out['reappear-2s.html'] = reapp('reapp2', `setTimeout(show,2000);`);
out['reappear-5s.html'] = reapp('reapp5', `setTimeout(show,5000);`);
out['reappear-scroll.html'] = reapp('reappscroll', `addEventListener('scroll',function(){setTimeout(show,300)},{once:true});`);
out['spa-route.html'] = page('spa', `<script>${CONSENT}
function show(){if(document.getElementById('cookie-banner'))return;document.body.insertAdjacentHTML('beforeend',${JSON.stringify(banner('cookie-banner', 'es', { noSettings: true }).replace(/onclick="window.__rej&&window.__rej\(\)"/, `onclick="__consent='rejected';this.closest('#cookie-banner').remove()"`))});}
show();setTimeout(function(){history.pushState({},'','?page=2');setTimeout(show,300)},2000);</script>`, { meta: { 'cz-wait': '6500' } });

// 6b) Seguridad: el CMP dice que NO hay decisión pendiente => NO se debe llamar a su API de rechazo (revocaría un consentimiento previo).
out['safety-didomi-no-decision.html'] = page('safety-didomi', `<div id="cookie-banner" style="position:fixed;bottom:0;left:0;right:0;background:#fff;z-index:99999;padding:16px"><p>Aviso: este sitio usa cookies y datos con socios (privacidad).</p></div>
<script>${CONSENT}window.Didomi={shouldConsentBeCollected(){return false},setUserDisagreeToAll(){__consent='rejected'}};</script>`, { meta: { 'cz-forbid': 'rejected' } });
// 7) Trampas: nada de esto debe tocarse
const trap = (n, body, keep) => { out[`trap-${n}.html`] = page(`trap-${n}`, body + `<script>${CONSENT}</script>`, { meta: { 'cz-keep': keep } }); };
trap('login-modal', `<div id="keep" role="dialog" aria-modal="true" style="position:fixed;top:20%;left:30%;width:40%;background:#fff;z-index:9999;padding:20px;border:1px solid #000"><h2>Iniciar sesión</h2><input placeholder="email"><input type="password" placeholder="contraseña"><button>Entrar</button><p>Al entrar aceptas la política de privacidad.</p></div>`, '#keep');
trap('newsletter', `<div id="keep" style="position:fixed;bottom:20px;right:20px;width:320px;background:#fff;z-index:9999;padding:16px;border:1px solid #000"><h3>Suscríbete a nuestro boletín</h3><input placeholder="tu email"><button>Suscribirme</button></div>`, '#keep');
trap('age-gate', `<div id="keep" role="dialog" aria-modal="true" style="position:fixed;inset:0;background:#000d;z-index:9999;color:#fff;padding:80px"><h2>Verificación de edad</h2><p>¿Eres mayor de edad?</p><button>Sí, soy mayor de 18</button><button>No</button></div>`, '#keep');
trap('chat-widget', `<div id="keep" style="position:fixed;bottom:20px;right:20px;width:300px;height:380px;background:#fff;z-index:99999;border:1px solid #000;padding:10px"><b>Chat con soporte</b><p>¿En qué podemos ayudarte?</p><input></div>`, '#keep');
trap('promo-bar', `<div id="keep" style="position:fixed;top:0;left:0;right:0;background:#c00;color:#fff;z-index:9999;padding:10px;text-align:center">Black Friday: 30% de descuento en toda la tienda</div>`, '#keep');
trap('cart-drawer', `<div id="keep" style="position:fixed;top:0;right:0;bottom:0;width:360px;background:#fff;z-index:9999;padding:16px;border-left:1px solid #000"><h3>Tu carrito</h3><p>2 productos</p><button>Ir a checkout</button></div>`, '#keep');
trap('privacy-article', `<div id="keep" style="position:fixed;bottom:0;left:0;right:0;background:#eef;z-index:9999;padding:14px">Hemos actualizado nuestra política de privacidad. <a href="#">Leer más</a></div>`, '#keep');
trap('cookie-article', `<article id="keep"><h2>Cómo hacer galletas (cookies) de chocolate</h2><p>Mezcla la mantequilla con el azúcar y añade las cookies de chocolate. Las cookies deben hornearse 12 minutos. ${'Receta larga. '.repeat(60)}</p></article>`, '#keep');
trap('captcha', `<div id="keep" role="dialog" style="position:fixed;top:30%;left:30%;width:40%;background:#fff;z-index:9999;padding:20px;border:1px solid #000"><p>Verifica que eres humano (captcha)</p><button>No soy un robot</button></div>`, '#keep');

for (const [f, html] of Object.entries(out)) fs.writeFileSync(path.join(dir, f), html);
console.log(Object.keys(out).filter((f) => !f.startsWith('_')).length, 'fixtures generadas');
