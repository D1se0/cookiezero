// Mundo MAIN, document_start. (1) intercepta attachShadow para Shadow DOM cerrado, (2) resuelve por API de CMP a petición,
// (3) neutraliza listeners que bloquean scroll SOLO cuando el ISOLATED lo activa.
import { CHANNEL } from '../shared/channel';
import { tryApiReject, tcfConsentState } from './resolvers/cmp-api';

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
  // Canal con ISOLATED
  window.addEventListener('message', async (e) => {
    if (e.source !== window || e.data?.ch !== CHANNEL || e.data.dir !== 'to-main') return;
    const { type, id } = e.data;
    const reply = (data: object) => window.postMessage({ ch: CHANNEL, dir: 'to-iso', id, type: type + ':result', ...data }, window.location.origin === 'null' ? '*' : window.location.origin);
    if (type === 'api-reject') reply({ result: await tryApiReject(w) });
    else if (type === 'tcf-state') reply({ state: await tcfConsentState(w) });
    else if (type === 'neutralize') { neutralize = !!e.data.on; reply({ ok: true }); }
  });
}
