import { useEffect, useRef, useState } from 'react';
export const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** true cuando el elemento entra en pantalla (una sola vez) */
export function useSeen(threshold = 0.2) {
  const ref = useRef(null); const [seen, set] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { threshold }); io.observe(el); return () => io.disconnect(); }, [threshold]);
  return [ref, seen];
}
export function useCount(to, on, ms = 1400) {
  const [v, set] = useState(0);
  useEffect(() => { if (!on) return; if (reduced()) return set(to); let raf; const t0 = performance.now(); const f = (n) => { const k = Math.min(1, (n - t0) / ms); set(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [to, on, ms]);
  return v;
}
