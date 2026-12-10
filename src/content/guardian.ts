import { unlock, removeBackdrops } from './unlocker';
import { CHANNEL } from '../shared/channel';

/** Reaplica la limpieza si el sitio vuelve a bloquear. Con debounce y límite de reintentos. */
export function startGuardian(rescan: () => void, opts = { maxRuns: 40, debounceMs: 100 }) {
  let runs = 0, timer: number | undefined;
  const run = () => { timer = undefined; if (runs++ >= opts.maxRuns) { mo.disconnect(); return; } unlock(); removeBackdrops(); rescan(); mo.takeRecords(); };
  const kick = () => { if (timer === undefined) timer = window.setTimeout(run, opts.debounceMs); };
  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'attributes') { if (m.target === document.documentElement || m.target === document.body) { kick(); return; } }
      else if (m.addedNodes.length) { for (const n of m.addedNodes) if (n.nodeType === 1) { kick(); return; } }
    }
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'], childList: true, subtree: true });
  // SPA: cambios de ruta
  window.addEventListener('message', (e) => { if (e.source === window && e.data?.ch === CHANNEL && e.data.type === 'route') { runs = Math.max(0, runs - 10); setTimeout(kick, 300); } });
  window.addEventListener('popstate', () => { runs = Math.max(0, runs - 10); kick(); });
  window.addEventListener('scroll', () => kick(), { passive: true, once: true });
  return () => mo.disconnect();
}
