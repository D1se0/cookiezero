// Mundo MAIN, document_start. (1) intercepta attachShadow para Shadow DOM cerrado, (2) resuelve por API de CMP a petición,
// (3) neutraliza listeners que bloquean scroll SOLO cuando el ISOLATED lo activa.
import { CHANNEL } from '../shared/channel';
import { tryApiReject, tcfConsentState } from './resolvers/cmp-api';
import { scoreButtons, realClick, uncheckAll } from './resolvers/buttons';
import { cookieHits } from './detector/score';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const w = window as any;
if (!w.__cookiezeroMain) {
  w.__cookiezeroMain = true;
  // 1) Shadow roots cerrados: guardarlos en un WeakMap accesible solo desde este mundo y exponer un atributo marca.
  const closed = new WeakMap<Element, ShadowRoot>();
  const orig = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (init: ShadowRootInit) {
    const sr = orig.call(this, init);
    if (init.mode === 'closed') { closed.set(this, sr); this.setAttribute('data-cz-closed-shadow', ''); }
    return sr;
  };
  // 3) Listeners bloqueantes
  let neutralize = false;
  const BLOCKING = new Set(['wheel', 'touchmove', 'keydown', 'scroll', 'mousewheel', 'DOMMouseScroll']);
  const origAdd = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type: string, fn: any, opts?: any) {
    if (BLOCKING.has(type) && typeof fn === 'function' && (this === window || this === document || this === document.documentElement || this === document.body)) {
      const wrapped = function (this: any, ev: Event) {
        if (!neutralize) return fn.call(this, ev);
        const pd = ev.preventDefault; ev.preventDefault = () => {}; try { return fn.call(this, ev); } finally { ev.preventDefault = pd; }
      };
      return origAdd.call(this, type, wrapped, opts);
    }
    return origAdd.call(this, type, fn, opts);
  };
  // Rutas SPA: se engancha aquí porque el mundo ISOLATED no ve las llamadas de la página.
  const notify = () => window.postMessage({ ch: CHANNEL, dir: 'to-iso', type: 'route' }, location.origin === 'null' ? '*' : location.origin);
  for (const k of ['pushState', 'replaceState'] as const) { const o = history[k]; history[k] = function (this: History, ...a: any[]) { const r = (o as any).apply(this, a); notify(); return r; } as any; }
  // Shadow DOM cerrado: sólo MAIN tiene la referencia. Mismo orden: rechazar > configurar+guardar > (muro) eliminar el host.
  async function closedShadow(): Promise<string | null> {
    let acted: string | null = null;
    for (const host of Array.from(document.querySelectorAll('[data-cz-closed-shadow]'))) {
      const sr = closed.get(host); if (!sr) continue;
      const b = scoreButtons(sr); const rej = b.find((x) => x.kind === 'reject');
      if (rej) { realClick(rej.el); acted = 'button'; continue; }
      const set = b.find((x) => x.kind === 'settings');
      if (set) { realClick(set.el); await sleep(500); uncheckAll(sr); const b2 = scoreButtons(sr); const r2 = b2.find((x) => x.kind === 'reject') ?? b2.find((x) => x.kind === 'save'); if (r2) { realClick(r2.el); acted = 'button'; continue; } }
      const fixed = Array.from(sr.querySelectorAll('*')).some((e) => getComputedStyle(e).position === 'fixed');
      if (fixed && cookieHits(sr.textContent || '') >= 2) { host.remove(); acted = 'heuristic'; }
    }
    return acted;
  }
  // Canal con ISOLATED
  window.addEventListener('message', async (e) => {
    if (e.source !== window || e.data?.ch !== CHANNEL || e.data.dir !== 'to-main') return;
    const { type, id } = e.data;
    const reply = (data: object) => window.postMessage({ ch: CHANNEL, dir: 'to-iso', id, type: type + ':result', ...data }, window.location.origin === 'null' ? '*' : window.location.origin);
    if (type === 'api-reject') {
      // Sólo se rechaza si el DOM ya mostró un banner (force) o el CMP TCF dice que su UI está visible: nunca pisar un consentimiento previo.
      let go = !!e.data.force; if (!go) { const t = await tcfConsentState(w); go = t.event === 'cmpuishown'; }
      reply({ result: go ? await tryApiReject(w) : null, gated: !go });
    }
    else if (type === 'closed-shadow') reply({ acted: await closedShadow() });
    else if (type === 'tcf-state') reply({ state: await tcfConsentState(w) });
    else if (type === 'neutralize') { neutralize = !!e.data.on; reply({ ok: true }); }
  });
}
