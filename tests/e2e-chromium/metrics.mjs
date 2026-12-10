// Se inyecta en la página: calcula métricas 9.5 (compartido por fixtures y webs reales).
export const measure = () => {
  const vw = innerWidth, vh = innerHeight;
  const COOKIE = /cookie|galleta|galetes|cookieak|evaste|consent|datenschutz|privacy|privacidad|vie priv|rgpd|gdpr/i;
  const deep = (root, fn) => { for (const el of root.querySelectorAll('*')) { fn(el); if (el.shadowRoot) deep(el.shadowRoot, fn); } };
  const vis = (el) => { const c = getComputedStyle(el), r = el.getBoundingClientRect(); return r.width > 20 && r.height > 20 && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0.05 && c.clipPath === 'none' && r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw; };
  const fixedAnc = (el) => { for (let p = el; p && p !== document.documentElement; p = p.parentElement) { const ps = getComputedStyle(p).position; if (ps === 'fixed' || ps === 'sticky') return p; } return null; };
  const cover = (el) => { const r = el.getBoundingClientRect(); return (Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0))) / (vw * vh); };
  let bannerAfter = false;
  deep(document, (el) => {
    if (bannerAfter || !vis(el)) return;
    const fx = fixedAnc(el); if (!fx || !vis(fx)) return;
    if (el.tagName === 'IFRAME' && cover(el) > 0.3) { bannerAfter = true; return; }
    if (el.children.length < 8 && COOKIE.test(el.textContent || '') && (el.textContent || '').length < 1500 && (cover(fx) > 0.05 || fx.getBoundingClientRect().top < 5 || fx.getBoundingClientRect().bottom > vh - 5)) bannerAfter = true;
  });
  const pts = [[vw * .1, vh * .1], [vw * .5, vh * .5], [vw * .9, vh * .9], [vw * .5, vh - 8], [vw * .5, 8], [vw * .1, vh * .6]];
  const clickOk = !pts.some(([x, y]) => { const e = document.elementFromPoint(x, y); if (!e) return false; if (e.tagName === 'IFRAME') return cover(e) > 0.3; const f = fixedAnc(e); return !!f && cover(f) > 0.25 && !/^(header|nav)$/i.test(f.tagName); });
  const mainEl = document.querySelector('main, article, [role=main]') || document.body;
  const cs = getComputedStyle(mainEl), bs = getComputedStyle(document.body), hs = getComputedStyle(document.documentElement);
  const noBlur = !/blur/.test(cs.filter + bs.filter + hs.filter) && +cs.opacity >= 0.95 && cs.pointerEvents !== 'none' && bs.pointerEvents !== 'none';
  const noInert = !document.querySelector('[inert]') && !(mainEl.closest('[aria-hidden=true]')) && !Array.from(document.body.children).some((c) => c.getAttribute('aria-hidden') === 'true' && c.querySelector('p,h1,main'));
  const before = scrollY; scrollBy(0, 1000);
  const scrollOk = scrollY > before || document.documentElement.scrollHeight <= vh + 50;
  return { bannerAfter, clickOk, noBlur, noInert, scrollOk, consent: window.__consent ?? null };
};
