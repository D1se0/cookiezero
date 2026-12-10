import { describe, it, expect } from 'vitest';
import { scoreFeatures, Features, THRESHOLD_HIDE, THRESHOLD_REMOVE } from '../../src/content/detector/score';
const base: Features = { tag: 'div', fixedLike: true, zIndex: 9999, coverage: 0.1, anchoredEdge: true, text: '', textLen: 0, idClass: '', role: '', ariaModal: false, isMainLike: false, hasButtons: true, pageTextRatio: 0.1 };
const f = (o: Partial<Features>): Features => ({ ...base, ...o, textLen: (o.text ?? base.text).length });

describe('detector: positivos', () => {
  it('banner ES típico se elimina', () => expect(scoreFeatures(f({ text: 'Usamos cookies propias y de terceros y tratamos tus datos con socios', idClass: 'cookie-banner' })).score).toBeGreaterThanOrEqual(THRESHOLD_REMOVE));
  it('banner DE sin id', () => expect(scoreFeatures(f({ text: 'Wir verwenden Cookies. Datenschutz und Einwilligung' })).score).toBeGreaterThanOrEqual(THRESHOLD_HIDE));
  it('muro a pantalla completa', () => expect(scoreFeatures(f({ coverage: 0.9, text: 'Acepta cookies y el tratamiento de datos o suscríbete (interés legítimo)' })).score).toBeGreaterThanOrEqual(THRESHOLD_REMOVE));
  it('id de CMP conocido basta con poco texto', () => expect(scoreFeatures(f({ idClass: 'onetrust-banner-sdk', text: 'Tu privacidad' })).score).toBeGreaterThanOrEqual(THRESHOLD_HIDE));
});
describe('detector: muros sin la palabra cookie', () => {
  it('muro de pago polaco "Odrzucam zgody i płacę"', () => expect(scoreFeatures(f({ coverage: 0.3, text: 'Odrzucam zgody i płacę od 5,75 zł / miesiąc. Nie chcę płacić, jednak akceptuję zgody na reklamy' })).score).toBeGreaterThanOrEqual(5));
  it('muro italiano consentless', () => expect(scoreFeatures(f({ coverage: 0.9, text: 'Hai scelto di non dare il consenso alla profilazione. Accesso Consentless. Cookie policy' })).score).toBeGreaterThanOrEqual(8));
});
describe('detector: negativos (falsos positivos)', () => {
  const neg: [string, Partial<Features>][] = [
    ['login', { role: 'dialog', ariaModal: true, text: 'Iniciar sesión. Contraseña. Al entrar aceptas la política de privacidad.' }],
    ['newsletter', { text: 'Suscríbete a nuestro boletín. Newsletter semanal' }],
    ['verificación de edad', { coverage: 1, role: 'dialog', text: 'Verificación de edad: ¿eres mayor de edad?' }],
    ['chat de soporte', { text: 'Chat con soporte. ¿En qué podemos ayudarte?' }],
    ['barra promo', { text: 'Black Friday: 30% de descuento' }],
    ['carrito', { text: 'Tu carrito. 2 productos. Checkout' }],
    ['barra política de privacidad', { text: 'Hemos actualizado nuestra política de privacidad. Leer más' }],
    ['captcha', { text: 'Verifica que eres humano captcha' }],
  ];
  for (const [n, o] of neg) it(n, () => expect(scoreFeatures(f(o)).score).toBeLessThan(THRESHOLD_HIDE));
  it('veto: cabecera/nav/footer pegajosos', () => { for (const tag of ['header', 'nav', 'footer']) expect(scoreFeatures(f({ tag, text: 'cookies privacidad', idClass: 'cookie-x' })).veto).toBe('structural-tag'); });
  it('veto: <main>', () => expect(scoreFeatures(f({ tag: 'main', text: 'cookies cookies cookie consent', idClass: 'cookie' })).veto).toBe('main-like'));
  it('veto: contiene article', () => expect(scoreFeatures(f({ isMainLike: true, text: 'cookies' })).score).toBeLessThan(0));
  it('veto: artículo largo sobre cookies de chocolate', () => expect(scoreFeatures(f({ text: 'cookie '.repeat(1500), fixedLike: false, pageTextRatio: 0.9 })).score).toBeLessThan(0));
  it('sin ninguna señal de cookies', () => expect(scoreFeatures(f({ text: 'Hola mundo' })).veto).toBe('no-cookie-signal'));
});
