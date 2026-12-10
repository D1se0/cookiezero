import { describe, it, expect, beforeEach } from 'vitest';
import { unlock } from '../../src/content/unlocker';
beforeEach(() => { document.documentElement.removeAttribute('style'); document.documentElement.className = ''; document.body.innerHTML = '<main><p>texto</p></main>'; document.body.removeAttribute('style'); document.body.className = ''; });
describe('unlocker', () => {
  it('overflow hidden en html y body', () => { document.body.style.overflow = 'hidden'; document.documentElement.style.overflow = 'hidden'; unlock(); expect(document.body.style.overflow).toBe('auto'); expect(document.documentElement.style.overflow).toBe('auto'); });
  it('clases de bloqueo', () => { document.documentElement.className = 'sp-message-open didomi-popup-open keep'; document.body.className = 'modal-open no-scroll ot-overflow-hidden'; unlock(); expect(document.documentElement.className).toBe('keep'); expect(document.body.className).toBe(''); });
  it('inert y aria-hidden en el contenido', () => { document.body.innerHTML = '<div id="w" inert aria-hidden="true"><main><p>t</p></main></div>'; unlock(); const w = document.getElementById('w')!; expect(w.hasAttribute('inert')).toBe(false); expect(w.hasAttribute('aria-hidden')).toBe(false); });
  it('no toca aria-hidden de elementos decorativos sin contenido', () => { document.body.innerHTML = '<div id="d" aria-hidden="true"><svg></svg></div><main><p>t</p></main>'; unlock(); expect(document.getElementById('d')!.getAttribute('aria-hidden')).toBe('true'); });
  it('inert anidado en un contenedor grande y visible', () => {
    (Element.prototype as any).getBoundingClientRect = () => ({ width: 1280, height: 800, top: 0, left: 0, right: 1280, bottom: 800 });
    document.body.innerHTML = '<div><div id="w" inert aria-hidden="true"><p>' + 'texto '.repeat(60) + '</p></div></div>'; unlock();
    expect(document.getElementById('w')!.hasAttribute('inert')).toBe(false); expect(document.getElementById('w')!.hasAttribute('aria-hidden')).toBe(false);
  });
  it('blur en contenido', () => { document.body.innerHTML = '<div id="w" style="filter: blur(5px)"><p>t</p></div>'; unlock(); expect(document.getElementById('w')!.style.filter).toBe('none'); });
  it('pointer-events none en body', () => { document.body.style.pointerEvents = 'none'; unlock(); expect(document.body.style.pointerEvents).toBe('auto'); });
  it('no cambia nada si la página está limpia', () => expect(unlock().changed).toEqual([]));
});
