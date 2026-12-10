// Se inyecta en la página: calcula métricas 9.5 (compartido por fixtures y webs reales).
export const measure = () => {
  const vw = innerWidth, vh = innerHeight;
  const COOKIE = /cookie|galleta|galetes|cookieak|evaste|consent|datenschutz|privacy|privacidad|vie priv|rgpd|gdpr/i;
  const WALL = /cookie|galleta|consen|zgod|privacy|privacid|datenschutz|abbon|subscri|suscri|abonn|abonament|paywall|premium|consentless|profilaz|einwillig|rgpd|gdpr/i;
  const deep = (root, fn) => { for (const el of root.querySelectorAll('*')) { fn(el); if (el.shadowRoot) deep(el.shadowRoot, fn); } };
  const vis = (el) => { const c = getComputedStyle(el), r = el.getBoundingClientRect(); return r.width > 20 && r.height > 20 && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0.05 && +c.opacity > 0.05 && r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw; };
  const fixedAnc = (el) => { for (let p = el; p && p !== document.documentElement; p = p.parentElement) { const ps = getComputedStyle(p).position; if (ps === 'fixed' || ps === 'sticky') return p; } return null; };
  const cover = (el) => { const r = el.getBoundingClientRect(); return (Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0))) / (vw * vh); };
  let bannerAfter = false; let bannerEl = null;
  deep(document, (el) => {
    if (bannerAfter || !vis(el)) return;
    const fx = fixedAnc(el); if (!fx || !vis(fx)) return;
    // Una barra de navegación fija (muchos enlaces, no cubre el viewport) no es un banner aunque tenga un enlace a "cookies".
    if (fx.querySelectorAll('a').length > 8 && cover(fx) < 0.25) return;
    if (el.tagName === 'IFRAME' && cover(el) > 0.3) { bannerAfter = true; bannerEl = 'IFRAME ' + (el.src || '').slice(0, 60); return; }
    if (el.children.length < 8 && COOKIE.test(el.textContent || '') && (el.textContent || '').length < 1500 && (cover(fx) > 0.05 || fx.getBoundingClientRect().top < 5 || fx.getBoundingClientRect().bottom > vh - 5)) { bannerAfter = true; bannerEl = `${fx.tagName}#${fx.id}.${String(fx.className).slice(0, 40)} <- ${el.tagName}.${String(el.className).slice(0, 25)} "${(el.textContent || '').trim().slice(0, 50)}"`; }
  });
  const pts = [[vw * .1, vh * .1], [vw * .5, vh * .5], [vw * .9, vh * .9], [vw * .5, vh - 8], [vw * .5, 8], [vw * .1, vh * .6]];
  const sig = (e) => `${e.tagName}#${e.id}.${String(e.className).slice(0, 30)}`; const culprits = [];
  const clickOk = !pts.some(([x, y]) => { const e = document.elementFromPoint(x, y); if (!e) return false; let bad = null; if (e.tagName === 'IFRAME') bad = cover(e) > 0.3 ? e : null; else { const f = fixedAnc(e); const ft = (f?.textContent || '').trim(); if (f && cover(f) > 0.25 && !/^(header|nav)$/i.test(f.tagName) && (WALL.test(ft) || ft.length < 40)) bad = f; } if (bad) culprits.push(sig(bad)); return !!bad; });
  const mainEl = document.querySelector('main, article, [role=main]') || document.body;
  const cs = getComputedStyle(mainEl), bs = getComputedStyle(document.body), hs = getComputedStyle(document.documentElement);
  const noBlur = !/blur/.test(cs.filter + bs.filter + hs.filter) && +cs.opacity >= 0.95 && cs.pointerEvents !== 'none' && bs.pointerEvents !== 'none';
  // Sólo cuenta inert/aria-hidden sobre contenedores grandes, visibles y con contenido (un menú/buscador cerrado inerte es legítimo).
  const bigVisible = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width * r.height > 0.3 * vw * vh && c.display !== 'none' && c.visibility !== 'hidden' && (e.innerText || '').length > 200; };
  const noInert = !Array.from(document.querySelectorAll('[inert], [aria-hidden="true"]')).some((e) => !/^(svg|img|i)$/i.test(e.tagName) && bigVisible(e)) && !mainEl.closest('[aria-hidden=true], [inert]');
  // Scroll instantáneo y restaurado: no acumula entre mediciones ni falla si ya se está al final de una página corta.
  const y0 = scrollY; const max = document.documentElement.scrollHeight - vh;
  scrollTo({ top: y0 + 1000, behavior: 'instant' }); const moved = scrollY > y0; scrollTo({ top: y0, behavior: 'instant' });
  const scrollOk = moved || max - y0 < 5 || max <= 50;
  return { bannerAfter, clickOk, noBlur, noInert, scrollOk, consent: window.__consent ?? null, culprits, bannerEl, inertEl: (Array.from(document.querySelectorAll('[inert], [aria-hidden="true"]')).find((e) => !/^(svg|img|i)$/i.test(e.tagName) && bigVisible(e)) || {}).outerHTML?.slice(0, 90) ?? null };
};
