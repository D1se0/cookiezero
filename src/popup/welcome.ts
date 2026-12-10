import { ext } from '../shared/api';
const es = (navigator.language || 'es').toLowerCase().startsWith('es');
const T = es ? {
  lead: 'Rechaza los avisos de cookies por ti y deja la web limpia y navegable. Gratis, sin límites y sin enviar nada a nadie.',
  pt: 'Un último paso', pd: 'Para poder actuar en las webs, el navegador necesita tu permiso de acceso a ellas.', grant: 'Conceder permiso', denied: 'Permiso no concedido. Puedes darlo en la página de complementos.',
  rt: '¡Todo listo!', rd: 'CookieZero ya está funcionando. Abre cualquier web y verás cómo desaparecen los avisos.',
  s1: 'Es automático', s1d: 'Rechaza las cookies (nunca acepta) y deja la página como si no hubiera aviso.', s2: 'Fíjalo en la barra', s2d: 'Pulsa el icono del puzle y fija CookieZero para ver su estado en cada web.', s3: 'Tú mandas', s3d: 'Desde el icono puedes pausarlo, desactivarlo en un sitio o ocultar un elemento a mano.',
  fine: 'Sin cuentas, sin telemetría, sin peticiones a servidores externos: todo ocurre en tu navegador.',
} : {
  lead: 'Rejects cookie notices for you and leaves the site clean and usable. Free, unlimited, and it sends nothing to anyone.',
  pt: 'One last step', pd: 'To act on websites, your browser needs your permission to access them.', grant: 'Grant permission', denied: 'Permission not granted. You can give it from the add-ons page.',
  rt: 'You’re all set!', rd: 'CookieZero is running. Open any site and watch the notices disappear.',
  s1: 'It’s automatic', s1d: 'It rejects cookies (never accepts) and leaves the page as if there were no notice.', s2: 'Pin it', s2d: 'Click the puzzle icon and pin CookieZero to see its status on every site.', s3: 'You’re in control', s3d: 'From the icon you can pause it, turn it off per site, or hide an element by hand.',
  fine: 'No accounts, no telemetry, no requests to external servers: everything happens in your browser.',
};
const $ = (id: string) => document.getElementById(id)!;
const set = (id: string, t: string) => ($(id).textContent = t);
set('lead', T.lead); set('pt', T.pt); set('pd', T.pd); set('grant', T.grant); set('rt', T.rt); set('rd', T.rd); set('s1', T.s1); set('s1d', T.s1d); set('s2', T.s2); set('s2d', T.s2d); set('s3', T.s3); set('s3d', T.s3d); set('fine', T.fine);
async function refresh() { const has = await ext.permissions.contains({ origins: ['<all_urls>'] }); $('perm').hidden = has; $('ready').hidden = !has; }
$('grant').addEventListener('click', async () => { const ok = await ext.permissions.request({ origins: ['<all_urls>'] }); if (!ok) set('pd', T.denied); await refresh(); });
refresh(); ext.permissions.onAdded?.addListener(refresh);
