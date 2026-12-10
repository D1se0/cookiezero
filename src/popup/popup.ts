import { ext, Settings, PageStatus, loadSettings } from '../shared/api';

const T = {
  es: {
    tag: 'Cookies, sin pensar', on: 'CookieZero activo', paused: 'En pausa', pausedD: 'Las cookies no se gestionan en ninguna web.', pausedC: 'Pausada',
    siteOff: 'Desactivado en este sitio', siteOffD: 'Actívalo para que gestione los avisos de esta web.', unsupported: 'Página no compatible', unsupportedD: 'El navegador no permite modificar esta página.',
    ok: 'Cookies rechazadas', okApi: (c?: string) => `${c ? c + ' · ' : ''}rechazadas con la API del aviso`, okBtn: 'Pulsado «Rechazar» automáticamente', okC: 'Rechazadas',
    hid: 'Aviso ocultado', hidD: 'Esta web solo ofrece aceptar o pagar: se ha ocultado sin aceptar nada.', hidC: 'Sin rechazo posible',
    idle: 'Todo en orden', idleD: 'No se ha detectado ningún aviso de cookies.', idleC: 'Vigilando',
    siteLabel: 'Activo en este sitio', total: 'Avisos resueltos', real: 'Rechazados', hidden: 'Ocultados',
    fix: 'Esta página sigue bloqueada', fixing: 'Reintentando…', fixed: 'Reintentado en modo agresivo', pick: 'Elegir un elemento para ocultar',
    settings: 'Ajustes', walls: 'Ocultar muros sin rechazo', wallsD: 'Si solo hay «aceptar o pagar», se oculta el aviso sin aceptar.', reset: 'Estadísticas', resetD: 'Poner contadores a cero', resetB: 'Restablecer', resetDone: 'Contadores a cero',
    sites: 'Reglas por sitio', sitesD: 'Sitios desactivados, modo agresivo y selectores', sitesB: 'Borrar', sitesDone: 'Reglas borradas',
    foot: '100 % local · gratis · sin límites', reloading: 'Recargando…', last: (d: string) => `última vez: ${d}`, applied: 'Aplicado',
  },
  en: {
    tag: 'Cookies, no thinking', on: 'CookieZero is on', paused: 'Paused', pausedD: 'Cookie notices are not handled on any site.', pausedC: 'Paused',
    siteOff: 'Off for this site', siteOffD: 'Turn it on to handle this site’s notices.', unsupported: 'Unsupported page', unsupportedD: 'The browser doesn’t allow changing this page.',
    ok: 'Cookies rejected', okApi: (c?: string) => `${c ? c + ' · ' : ''}rejected through the notice’s API`, okBtn: 'Clicked “Reject” automatically', okC: 'Rejected',
    hid: 'Notice hidden', hidD: 'This site only offers accept or pay: it was hidden without accepting anything.', hidC: 'No reject option',
    idle: 'All clear', idleD: 'No cookie notice was detected.', idleC: 'Watching',
    siteLabel: 'Active on this site', total: 'Notices handled', real: 'Rejected', hidden: 'Hidden',
    fix: 'This page is still blocked', fixing: 'Retrying…', fixed: 'Retried in aggressive mode', pick: 'Pick an element to hide',
    settings: 'Settings', walls: 'Hide walls without reject', wallsD: 'If it only says “accept or pay”, hide the notice without accepting.', reset: 'Statistics', resetD: 'Reset the counters', resetB: 'Reset', resetDone: 'Counters reset',
    sites: 'Per-site rules', sitesD: 'Disabled sites, aggressive mode and selectors', sitesB: 'Clear', sitesDone: 'Rules cleared',
    foot: '100% local · free · unlimited', reloading: 'Reloading…', last: (d: string) => `last: ${d}`, applied: 'Applied',
  },
};
const L = (navigator.language || 'es').toLowerCase().startsWith('es') ? T.es : T.en;
const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E;
const app = $('app');

function toast(msg: string) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout((toast as any).h); (toast as any).h = setTimeout(() => t.classList.remove('show'), 1800); }
function countUp(el: HTMLElement, to: number) { const from = +(el.dataset.v ?? 0); el.dataset.v = String(to); const t0 = performance.now(), d = 650; const f = (n: number) => { const k = Math.min(1, (n - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = String(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function ripple(e: MouseEvent) { const b = e.currentTarget as HTMLElement; const r = b.getBoundingClientRect(), s = document.createElement('span'); s.className = 'ripple'; const d = Math.max(r.width, r.height); s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`; b.appendChild(s); setTimeout(() => s.remove(), 600); }
function setHero(state: 'ok' | 'warn' | 'idle' | 'off', title: string, detail: string, chip: string) {
  const changed = app.dataset.state !== state || $('title').textContent !== title;
  app.dataset.state = state; $('title').textContent = title; $('detail').textContent = detail; $('chip').textContent = chip;
  if (changed) { app.setAttribute('data-pop', ''); setTimeout(() => app.removeAttribute('data-pop'), 600); }
}

(async () => {
  // Textos estáticos
  $('tagline').textContent = L.tag; $('l-total').textContent = L.total; $('l-real').textContent = L.real; $('l-hid').textContent = L.hidden;
  $('t-fix').textContent = L.fix; $('t-pick').textContent = L.pick; $('t-settings').textContent = L.settings; $('t-walls').textContent = L.walls; $('t-walls-d').textContent = L.wallsD;
  $('t-reset').textContent = L.reset; $('t-reset-d').textContent = L.resetD; $('reset').textContent = L.resetB; $('t-sites').textContent = L.sites; $('t-sites-d').textContent = L.sitesD; $('clearsites').textContent = L.sitesB;
  $('t-foot').textContent = L.foot; $('ver').textContent = 'v' + ext.runtime.getManifest().version;
  document.querySelectorAll<HTMLElement>('.btn').forEach((b) => b.addEventListener('click', ripple as any));

  // Pestaña objetivo (?tab=ID permite abrirlo como pestaña en pruebas)
  const qs = new URLSearchParams(location.search); const tid = qs.get('tab');
  const tab = tid ? await ext.tabs.get(+tid) : (await ext.tabs.query({ active: true, currentWindow: true }))[0];
  let host = ''; let supported = false; try { const u = new URL(tab?.url ?? ''); supported = /^https?:$/.test(u.protocol); host = u.hostname; } catch { /* */ }
  $('host').textContent = supported ? host : '—';
  let s = await loadSettings(); const save = async () => { await ext.storage.local.set({ settings: s }); };
  const reload = () => { if (tab?.id != null && supported) { toast(L.reloading); setTimeout(() => ext.tabs.reload(tab.id!), 350); } };

  async function render() {
    ($('global') as HTMLInputElement).checked = s.enabled; ($('site') as HTMLInputElement).checked = !s.disabledSites.includes(host); ($('walls') as HTMLInputElement).checked = s.hideWalls;
    countUp($('s-total'), s.stats.total); countUp($('s-real'), s.stats.api + s.stats.button); countUp($('s-hid'), s.stats.heuristic);
    const mem = s.memory[host]; $('memo').textContent = mem ? '· ' + L.last(new Date(mem.ts).toLocaleDateString()) : '';
    app.toggleAttribute('data-disabled', !s.enabled);
    ($('fix') as HTMLButtonElement).disabled = !supported || !s.enabled || s.disabledSites.includes(host); ($('pick') as HTMLButtonElement).disabled = !supported || !s.enabled;
    ($('site') as HTMLInputElement).disabled = !supported;
    if (!supported) return setHero('off', L.unsupported, L.unsupportedD, '—');
    if (!s.enabled) return setHero('off', L.paused, L.pausedD, L.pausedC);
    if (s.disabledSites.includes(host)) return setHero('off', L.siteOff, L.siteOffD, L.pausedC);
    const st = (await ext.runtime.sendMessage({ type: 'get-status', tabId: tab!.id })) as PageStatus | null;
    if (st?.method === 'api') setHero('ok', L.ok, L.okApi(st.cmp), L.okC);
    else if (st?.method === 'button') setHero('ok', L.ok, L.okBtn, L.okC);
    else if (st?.method === 'heuristic') setHero('warn', L.hid, L.hidD, L.hidC);
    else setHero('idle', L.idle, L.idleD, L.idleC);
  }
  await render();

  $('global').addEventListener('change', async (e) => { s.enabled = (e.target as HTMLInputElement).checked; await save(); await render(); reload(); });
  $('site').addEventListener('change', async (e) => { s.disabledSites = s.disabledSites.filter((h) => h !== host); if (!(e.target as HTMLInputElement).checked) s.disabledSites.push(host); await save(); await render(); reload(); });
  $('walls').addEventListener('change', async (e) => { s.hideWalls = (e.target as HTMLInputElement).checked; await save(); toast(L.applied); });
  $('reset').addEventListener('click', async () => { s.stats = { total: 0, api: 0, button: 0, heuristic: 0 }; s.counter = 0; await save(); await render(); toast(L.resetDone); });
  $('clearsites').addEventListener('click', async () => { s.disabledSites = []; s.aggressiveSites = []; s.manualRules = {}; s.memory = {}; await save(); await render(); toast(L.sitesDone); });
  $('fix').addEventListener('click', async () => {
    const b = $('fix'); b.classList.add('busy'); $('t-fix').textContent = L.fixing;
    if (!s.aggressiveSites.includes(host)) s.aggressiveSites.push(host); await save();
    try { await ext.tabs.sendMessage(tab!.id!, { type: 'rerun-aggressive' }); } catch { /* sin script en la página */ }
    setTimeout(async () => { b.classList.remove('busy'); $('t-fix').textContent = L.fix; toast(L.fixed); await render(); }, 1200);
  });
  $('pick').addEventListener('click', async () => { await ext.scripting.executeScript({ target: { tabId: tab!.id! }, func: pickElement, args: [host] }); if (!tid) window.close(); });
  // Si cambian los ajustes desde otro sitio (p. ej. un contador), refrescar
  ext.storage.onChanged.addListener(async (ch: any, area: string) => { if (area === 'local' && ch.settings) { s = await loadSettings(); await render(); } });
})();

// Selector manual: clic en un elemento → se guarda un selector CSS para este dominio y se oculta al instante.
function pickElement(host: string) {
  const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;cursor:crosshair;background:rgba(14,165,233,.06)';
  const tip = document.createElement('div'); tip.textContent = 'Haz clic en el elemento a ocultar · Esc para cancelar'; tip.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:8px 14px;border-radius:99px;font:600 13px system-ui;z-index:2147483647;box-shadow:0 8px 24px #0006';
  let last: HTMLElement | null = null; const done = () => { if (last) last.style.outline = ''; ov.remove(); tip.remove(); removeEventListener('keydown', esc, true); }; const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') done(); };
  addEventListener('keydown', esc, true);
  ov.onmousemove = (e) => { ov.style.pointerEvents = 'none'; const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement; ov.style.pointerEvents = 'auto'; if (last) last.style.outline = ''; last = el; if (el) el.style.outline = '3px solid #0ea5e9'; };
  ov.onclick = async (e) => {
    e.preventDefault(); e.stopPropagation(); if (!last) return; const el = last; el.style.outline = '';
    const css = el.id ? `#${CSS.escape(el.id)}` : el.tagName.toLowerCase() + (el.classList[0] ? '.' + CSS.escape(el.classList[0]) : '');
    const api: any = (globalThis as any).browser ?? (globalThis as any).chrome; const cur = (await api.storage.local.get('settings')).settings ?? {};
    cur.manualRules = cur.manualRules ?? {}; (cur.manualRules[host] = cur.manualRules[host] ?? []).push(css); await api.storage.local.set({ settings: cur });
    el.style.setProperty('display', 'none', 'important'); done();
  };
  document.documentElement.append(ov, tip);
}
