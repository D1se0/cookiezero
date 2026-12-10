import { describe, it, expect, beforeEach } from 'vitest';
import { extractFeatures } from '../../src/content/detector/detect';
beforeEach(() => { document.body.innerHTML = ''; });
describe('extractFeatures.isMainLike', () => {
  it('un muro con tarjetas <article> pequeñas NO es contenido principal', () => {
    document.body.innerHTML = '<div id="w"><article>Oferta 1: abbonamento a 1€/mese</article><article>Oferta 2</article></div>';
    expect(extractFeatures(document.getElementById('w')!).isMainLike).toBe(false);
  });
  it('un contenedor con un artículo largo SÍ es contenido principal', () => {
    document.body.innerHTML = '<div id="w"><article>' + 'palabra '.repeat(400) + '</article></div>';
    expect(extractFeatures(document.getElementById('w')!).isMainLike).toBe(true);
  });
  it('<main> propio es contenido principal', () => {
    document.body.innerHTML = '<main id="w">x</main>'; expect(extractFeatures(document.getElementById('w')!).isMainLike).toBe(true);
  });
});
