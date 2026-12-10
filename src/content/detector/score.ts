import { COOKIE_WORDS, NOT_COOKIE_HINTS, ID_CLASS_HINT, norm } from '../../rules/dictionaries';

export interface Features {
  tag: string; fixedLike: boolean; zIndex: number; coverage: number; // 0..1 del viewport
  anchoredEdge: boolean; text: string; textLen: number; idClass: string;
  role: string; ariaModal: boolean; isMainLike: boolean; hasButtons: boolean; pageTextRatio: number;
}
export interface Score { score: number; reasons: string[]; cookieHits: number; veto?: string }

export const THRESHOLD_HIDE = 5;   // oculta con CSS (reversible)
export const THRESHOLD_REMOVE = 8; // elimina del DOM

export function cookieHits(text: string): number {
  const t = norm(text); let n = 0;
  for (const w of COOKIE_WORDS) if (t.includes(norm(w))) n++;
  return n;
}

export function scoreFeatures(f: Features): Score {
  const reasons: string[] = []; let score = 0;
  const hits = cookieHits(f.text);
  // Vetos duros: nunca tocar contenido principal ni elementos con mucho texto.
  if (f.isMainLike || ['main', 'article', 'body', 'html'].includes(f.tag)) return { score: -99, reasons, cookieHits: hits, veto: 'main-like' };
  if (['header', 'nav', 'footer'].includes(f.tag)) return { score: -99, reasons, cookieHits: hits, veto: 'structural-tag' };
  if (f.textLen > 6000 || (f.pageTextRatio > 0.6 && f.textLen > 1500)) return { score: -99, reasons, cookieHits: hits, veto: 'too-much-text' };
  const t = norm(f.text);
  const notCookie = NOT_COOKIE_HINTS.filter((h) => t.includes(norm(h))).length;
  if (hits === 0 && !ID_CLASS_HINT.test(f.idClass)) return { score: -50, reasons, cookieHits: hits, veto: 'no-cookie-signal' };
  if (f.fixedLike) { score += 2; reasons.push('fixed'); }
  if (f.zIndex >= 100) { score += 1; reasons.push('z-high'); }
  if (f.coverage >= 0.25) { score += 2; reasons.push('coverage'); }
  if (f.anchoredEdge) { score += 1; reasons.push('anchored'); }
  if (hits >= 3) { score += 4; reasons.push('text3+'); } else if (hits >= 2) { score += 3; reasons.push('text2'); } else if (hits === 1) { score += 1; reasons.push('text1'); }
  if (ID_CLASS_HINT.test(f.idClass)) { score += 3; reasons.push('idclass'); }
  if ((f.role === 'dialog' || f.role === 'alertdialog' || f.ariaModal) && hits > 0) { score += 2; reasons.push('dialog'); }
  if (f.hasButtons) score += 1;
  // Penalización: texto de login/newsletter/edad/etc. sin identidad clara de cookies.
  if (notCookie > 0 && !ID_CLASS_HINT.test(f.idClass) && hits < 3) { score -= 4 * notCookie; reasons.push('not-cookie'); }
  // Un banner de cookies exige que la palabra "cookie"-like aparezca realmente o un id/clase específico.
  if (!/cook|galleta|galete|kekse|temoin|evaste|ciastecz|cookieak|consen|zgod|einwillig|zustimm|samtykk|suostumu|souhlas|toestemming|profilaz/.test(t) && !ID_CLASS_HINT.test(f.idClass) && hits < 3) { score -= 6; reasons.push('no-cookie-word'); }
  return { score, reasons, cookieHits: hits };
}
