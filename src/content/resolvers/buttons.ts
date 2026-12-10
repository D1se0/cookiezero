import { REJECT, REJECT_STEMS, PAY_WORDS, ALL_WORD, ROW_REJECT, FORBIDDEN, SETTINGS, SAVE, norm, REJECT_ATTR_HINT, ACCEPT_ATTR_HINT } from '../../rules/dictionaries';
import { isVisible } from '../detector/detect';

const CLICKABLE = 'button, a, [role=button], input[type=button], input[type=submit], [onclick], label, span[tabindex], div[tabindex]';
const REJECT_N = new Set(REJECT.map(norm)); const FORBID_N = new Set(FORBIDDEN.map(norm));
const SETTINGS_N = new Set(SETTINGS.map(norm)); const SAVE_N = new Set(SAVE.map(norm));

export function* deepQueryAll(root: ParentNode, sel: string): Generator<Element> {
  for (const el of root.querySelectorAll(sel)) yield el;
  for (const el of root.querySelectorAll('*')) { const sr = (el as HTMLElement).shadowRoot; if (sr) yield* deepQueryAll(sr, sel); }
}
const labelOf = (el: Element) => norm(((el as HTMLInputElement).value && el.tagName === 'INPUT' ? (el as HTMLInputElement).value : (el as HTMLElement).innerText || el.textContent || '') || el.getAttribute('aria-label') || el.getAttribute('title') || '');

export function isForbidden(el: Element): boolean {
  const t = labelOf(el); const attrs = `${el.id} ${el.className} ${el.getAttribute('data-testid') ?? ''} ${el.getAttribute('data-action') ?? ''}`;
  if (FORBID_N.has(t)) return true;
  if (/^(accept|aceptar|akzept|accetta|accepter|aceitar|acceptera|godta|hyvaksy)\b/.test(t) && !/sin |without|ohne|sans|senza|sem /.test(t)) return true;
  if (ACCEPT_ATTR_HINT.test(attrs) && !REJECT_ATTR_HINT.test(attrs)) return true;
  return false;
}

export interface Scored { el: HTMLElement; score: number; kind: 'reject' | 'settings' | 'save' }
export function scoreButtons(container: ParentNode): Scored[] {
  const out: Scored[] = [];
  for (const el of deepQueryAll(container, CLICKABLE)) {
    if (!isVisible(el)) continue; const t = labelOf(el); if (!t || t.length > 80) continue;
    if (isForbidden(el)) continue;
    const attrs = `${el.id} ${el.className} ${el.getAttribute('data-testid') ?? ''} ${el.getAttribute('data-action') ?? ''} ${el.getAttribute('aria-label') ?? ''}`;
    let kind: Scored['kind'] | null = null; let score = 0;
    if (REJECT_N.has(t)) { kind = 'reject'; score = 10; }
    else if ([...REJECT_N].some((p) => p.length > 8 && t.startsWith(p))) { kind = 'reject'; score = 7; }
    else if (t.length <= 60 && REJECT_STEMS.some((p) => t.startsWith(p)) && !PAY_WORDS.test(t) && !/accept|aceptar|akzept|accett/.test(t.replace(/sin aceptar|without accepting|ohne zustimmung/, ''))) { kind = 'reject'; score = 6; }
    else if (REJECT_ATTR_HINT.test(attrs) && /^(button|a|input)$/i.test(el.tagName)) { kind = 'reject'; score = 6; }
    else if (SAVE_N.has(t)) { kind = 'save'; score = 8; }
    else if (SETTINGS_N.has(t)) { kind = 'settings'; score = 5; }
    if (!kind) continue;
    if (REJECT_ATTR_HINT.test(attrs)) score += 1;
    if (/^(button|a|input)$/i.test(el.tagName) || el.getAttribute('role') === 'button') score += 1;
    out.push({ el: el as HTMLElement, score, kind });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Sólo depuración: etiquetas de todo lo clicable visible en el contenedor. */
export function listLabels(container: ParentNode): string[] {
  const out: string[] = []; for (const el of deepQueryAll(container, CLICKABLE)) { if (!isVisible(el)) continue; const t = labelOf(el); if (t && t.length < 50) out.push(t); } return [...new Set(out)].slice(0, 40);
}

/** Clic realista por si la web ignora element.click(). */
export function realClick(el: HTMLElement): void {
  const r = el.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, composed: true, view: window, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0 };
  el.scrollIntoView?.({ block: 'nearest' });
  for (const t of ['pointerover', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
    el.dispatchEvent(t.startsWith('pointer') ? new PointerEvent(t, { ...o, pointerType: 'mouse', isPrimary: true }) : new MouseEvent(t, o));
  }
}

const ROW_N = new Set(ROW_REJECT.map(norm));
/** Un "reject" suelto de una fila/propósito (no es un rechazo global). */
export const isRowReject = (el: Element) => ROW_N.has(labelOf(el));
export const isAllLabel = (el: Element) => ALL_WORD.test(labelOf(el));
/** Controles segmentados "Aceptar | Rechazar" por propósito: pulsa sólo los de rechazo (corto, exacto). */
export function clickRowRejects(container: ParentNode): number {
  let n = 0; const rows = new Set(ROW_REJECT.map(norm));
  for (const el of deepQueryAll(container, 'button, [role=button], [role=radio], label')) {
    if (!isVisible(el) || el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-checked') === 'true') continue;
    if (rows.has(labelOf(el)) && !isForbidden(el)) { realClick(el as HTMLElement); n++; }
  }
  return n;
}

/** Desmarca toggles no esenciales (incluye interés legítimo). Los obligatorios/disabled se respetan. */
export function uncheckAll(container: ParentNode): number {
  let n = 0;
  for (const el of deepQueryAll(container, 'input[type=checkbox], input[type=radio], [role=switch], [role=checkbox]')) {
    const i = el as HTMLInputElement;
    if (i.disabled || el.getAttribute('aria-disabled') === 'true') continue;
    if (el instanceof HTMLInputElement && el.type === 'radio') {
      const lab = norm(`${el.id} ${el.value} ${el.name} ${el.getAttribute('aria-label') ?? ''}`);
      if (/(reject|deny|refuse|off|disable|false|no|0|rechaz)/.test(lab) && !el.checked) { realClick(el); n++; }
      continue;
    }
    const on = el instanceof HTMLInputElement ? el.checked : el.getAttribute('aria-checked') === 'true';
    if (on) { realClick(el as HTMLElement); n++; }
  }
  return n;
}
