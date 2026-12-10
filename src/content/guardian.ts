import { unlock, removeBackdrops } from './unlocker';

/** Reaplica la limpieza si el sitio vuelve a bloquear. Con debounce y límite de reintentos. */
export function startGuardian(rescan: () => void, opts = { maxRuns: 40, debounceMs: 250 }) {
  let runs = 0, timer: number | undefined;
  const run = () => { timer = undefined; if (runs++ >= opts.maxRuns) { mo.disconnect(); return; } unlock(); removeBackdrops(); rescan(); };
  const kick = () => { if (timer === undefined) timer = window.setTimeout(run, opts.debounceMs); };
  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'attributes') { if (m.target === document.documentElement || m.target === document.body) { kick(); return; } }
      else if (m.addedNodes.length) { for (const n of m.addedNodes) if (n.nodeType === 1) { kick(); return; } }
    }
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'], childList: true, subtree: true });
  // SPA: cambios de ruta
  const hook = (k: 'pushState' | 'replaceState') => { const o = history[k]; history[k] = function (this: History, ...a: any[]) { const r = (o as any).apply(this, a); runs = Math.max(0, runs - 10); setTimeout(kick, 300); return r; } as any; };
  hook('pushState'); hook('replaceState');
  window.addEventListener('popstate', () => { runs = Math.max(0, runs - 10); kick(); });
  window.addEventListener('scroll', () => kick(), { passive: true, once: true });
  return () => mo.disconnect();
}
