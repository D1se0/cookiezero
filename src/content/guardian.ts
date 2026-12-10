import { unlock, removeBackdrops } from './unlocker';
import { CHANNEL } from '../shared/channel';

/** Reaplica la limpieza si el sitio vuelve a bloquear. Con debounce y límite de reintentos. */
export function startGuardian(rescan: () => void, o: { maxRuns?: number; debounceMs?: number; windowMs?: number; hardCap?: number } = {}) {
  const opts = { maxRuns: 40, debounceMs: 100, windowMs: 5000, hardCap: 600, ...o };
  // Presupuesto por ventana de tiempo (no absoluto): una web con tormenta de mutaciones no agota el guardián de golpe,
  // y un tope duro evita consumo de CPU indefinido.
  let runs = 0, total = 0, timer: number | undefined; const stamps: number[] = [];
  const run = () => {
    timer = undefined; const now = performance.now(); while (stamps.length && now - stamps[0] > opts.windowMs) stamps.shift();
    if (total >= opts.hardCap) { mo.disconnect(); return; }
    if (stamps.length >= opts.maxRuns) { timer = window.setTimeout(run, 500); return; } // sin presupuesto: reintentar más tarde
    stamps.push(now); total++; runs++; unlock(); removeBackdrops(); rescan(); mo.takeRecords(); };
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
