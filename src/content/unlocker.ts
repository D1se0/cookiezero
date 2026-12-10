// Restaura la navegabilidad tras quitar/ocultar un banner.
const LOCK_CLASS = /(modal-open|no-?scroll|overflow-?hidden|scroll-?lock|sp-message-open|didomi-popup-open|ot-overflow-hidden|cookie.*(open|lock|block)|consent.*(open|lock|block)|noscroll|is-locked|fixed-body|stop-scrolling|disable-scroll|no_scroll|has-modal|modal-active|cmplz-blocked|qc-cmp-ui-showing|truste_?overlay)/i;

export interface UnlockReport { changed: string[]; truncated: boolean }

export function unlock(doc: Document = document): UnlockReport {
  const changed: string[] = []; const win = doc.defaultView!;
  for (const el of [doc.documentElement, doc.body].filter(Boolean) as HTMLElement[]) {
    const cs = win.getComputedStyle(el);
    const name = el.tagName.toLowerCase();
    if (cs.overflow === 'hidden' || cs.overflowY === 'hidden' || cs.overflowY === 'clip') { el.style.setProperty('overflow', 'auto', 'important'); changed.push(`${name}:overflow`); }
    if (cs.position === 'fixed') {
      const top = parseInt(el.style.top || cs.top, 10);
      el.style.setProperty('position', 'static', 'important');
      if (!Number.isNaN(top) && top < 0) { el.style.removeProperty('top'); win.scrollTo(0, -top); }
      changed.push(`${name}:position`);
    }
    if (el === doc.documentElement && /^(100%|100vh)$/.test(cs.height) && cs.overflowY === 'hidden') { el.style.setProperty('height', 'auto', 'important'); }
    if (name === 'body' && cs.height === win.innerHeight + 'px' && doc.documentElement.scrollHeight > win.innerHeight + 50 && cs.overflowY !== 'visible') { el.style.setProperty('height', 'auto', 'important'); changed.push('body:height'); }
    el.classList.forEach((c) => { if (LOCK_CLASS.test(c)) { el.classList.remove(c); changed.push(`${name}.${c}`); } });
    if (el.style.pointerEvents === 'none' || cs.pointerEvents === 'none') { el.style.setProperty('pointer-events', 'auto', 'important'); changed.push(`${name}:pointer-events`); }
    if (cs.filter !== 'none' && /blur/.test(cs.filter)) { el.style.setProperty('filter', 'none', 'important'); changed.push(`${name}:filter`); }
  }
  // Contenido principal: blur, inert, aria-hidden, opacity.
  const roots = Array.from(doc.body?.children ?? []) as HTMLElement[];
  for (const el of roots) {
    if (/^(script|style|link|noscript)$/i.test(el.tagName)) continue;
    const cs = win.getComputedStyle(el);
    if (/blur/.test(cs.filter)) { el.style.setProperty('filter', 'none', 'important'); changed.push('child:filter'); }
    if (/blur/.test(cs.backdropFilter || '') && cs.position !== 'fixed') el.style.setProperty('backdrop-filter', 'none', 'important');
    if (el.hasAttribute('inert')) { el.removeAttribute('inert'); changed.push('child:inert'); }
    if (el.getAttribute('aria-hidden') === 'true' && el.querySelector('main, article, p, h1')) { el.removeAttribute('aria-hidden'); changed.push('child:aria-hidden'); }
    if (cs.pointerEvents === 'none' && cs.position !== 'fixed' && el.querySelector('p, a, h1, main')) { el.style.setProperty('pointer-events', 'auto', 'important'); changed.push('child:pointer-events'); }
    if (parseFloat(cs.opacity) < 0.95 && cs.position !== 'fixed' && el.querySelector('main, article, p')) { el.style.setProperty('opacity', '1', 'important'); changed.push('child:opacity'); }
  }
  // inert / aria-hidden en cualquier contenedor grande y visible con contenido (no sólo hijos directos del body)
  doc.querySelectorAll<HTMLElement>('[inert], [aria-hidden="true"]').forEach((el) => {
    if (/^(svg|img|i|use|path)$/i.test(el.tagName)) return;
    const r = el.getBoundingClientRect(); const big = r.width * r.height > 0.3 * win.innerWidth * win.innerHeight;
    if (big && win.getComputedStyle(el).display !== 'none' && (el.innerText || '').length > 200) { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); changed.push('desc:inert'); }
  });
  // Truncado con max-height + degradado
  let truncated = false;
  doc.querySelectorAll<HTMLElement>('[class*="truncat"], [class*="paywall"], [class*="read-more"], [class*="fade"]').forEach((el) => {
    const cs = win.getComputedStyle(el);
    if (cs.maxHeight !== 'none' && cs.overflow === 'hidden' && el.scrollHeight > el.clientHeight + 20 && !/subscri|paywall/i.test(el.className)) {
      el.style.setProperty('max-height', 'none', 'important'); el.style.setProperty('overflow', 'visible', 'important'); changed.push('truncated:css');
    } else if (cs.maxHeight !== 'none' && cs.overflow === 'hidden') truncated = true;
  });
  return { changed, truncated };
}

/** Elimina overlays/backdrops a pantalla completa sin texto relevante (restos del banner). */
export function removeBackdrops(doc: Document = document): number {
  let n = 0; const win = doc.defaultView!;
  doc.querySelectorAll<HTMLElement>('body > *, html > *').forEach((el) => {
    if (/^(script|style|link|noscript|head|body)$/i.test(el.tagName)) return;
    const cs = win.getComputedStyle(el); const r = el.getBoundingClientRect();
    if ((cs.position === 'fixed' || cs.position === 'absolute') && r.width >= win.innerWidth * 0.9 && r.height >= win.innerHeight * 0.9 &&
        (el.innerText || '').trim().length < 40 && !el.querySelector('video, canvas, iframe, img, main, article') &&
        /overlay|backdrop|mask|dim|shadow|underlay|filter|bg/i.test(`${el.id} ${el.className}`)) {
      el.style.setProperty('display', 'none', 'important'); n++;
    }
  });
  return n;
}
