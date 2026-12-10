import { Features, scoreFeatures, Score } from './score';
import { KNOWN_CONTAINERS } from '../../rules/selectors';

export function isVisible(el: Element): boolean {
  const r = (el as HTMLElement).getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const cs = getComputedStyle(el);
  return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.002;
}

export function extractFeatures(el: Element): Features {
  const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
  const vw = innerWidth || 1, vh = innerHeight || 1;
  const cov = (Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0))) / (vw * vh);
  let fixedLike = cs.position === 'fixed' || cs.position === 'sticky';
  if (!fixedLike && cs.position === 'absolute') { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') { fixedLike = true; break; } }
  const text = (el as HTMLElement).innerText || el.textContent || '';
  const bodyLen = (document.body?.innerText || '').length || 1;
  return {
    tag: el.tagName.toLowerCase(), fixedLike, zIndex: parseInt(cs.zIndex, 10) || 0, coverage: cov,
    anchoredEdge: r.top <= 4 || Math.abs(r.bottom - vh) <= 4,
    text: text.slice(0, 4000), textLen: text.length, idClass: `${el.id} ${typeof el.className === 'string' ? el.className : ''}`,
    role: el.getAttribute('role') || '', ariaModal: el.getAttribute('aria-modal') === 'true',
    // Contenido principal = <main>/<article> propio, o que contenga un artículo/main con texto sustancial (las tarjetas de oferta de un muro son <article> pequeños).
    isMainLike: el.matches('main, article, [role=main]') || Array.from(el.querySelectorAll('main, article, [role=main]')).some((a) => (a.textContent || '').length > 1200),
    hasButtons: !!el.querySelector('button, a, [role=button], input[type=button]'), pageTextRatio: text.length / bodyLen,
  };
}

export interface Candidate { el: Element; score: Score }

/** Recorre el DOM (incl. shadow roots abiertos) y devuelve candidatos a banner ordenados por puntuación. */
export function findCandidates(root: ParentNode = document): Candidate[] {
  const out: Candidate[] = []; const seen = new Set<Element>();
  const consider = (el: Element) => {
    if (seen.has(el) || !isVisible(el)) return; seen.add(el);
    const s = scoreFeatures(extractFeatures(el));
    if (s.score >= 5) out.push({ el, score: s });
  };
  for (const sel of KNOWN_CONTAINERS) { try { root.querySelectorAll(sel).forEach(consider); } catch { /* selector inválido */ } }
  const walk = (r: ParentNode) => {
    r.querySelectorAll('*').forEach((el) => {
      const sr = (el as HTMLElement).shadowRoot; if (sr) { sr.querySelectorAll('*').forEach(() => 0); walk(sr); }
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed' || cs.position === 'sticky' || el.getAttribute('role') === 'dialog' || el.getAttribute('aria-modal') === 'true') consider(el);
    });
  };
  walk(root);
  // Quedarse con el más externo de cada cadena anidada que tenga la máxima puntuación.
  out.sort((a, b) => b.score.score - a.score.score);
  return out.filter((c, i) => !out.slice(0, i).some((o) => o.el.contains(c.el) && o.score.score >= c.score.score));
}
