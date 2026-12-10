import { describe, it, expect } from 'vitest';
import { REJECT, FORBIDDEN, SETTINGS, SAVE, norm } from '../../src/rules/dictionaries';
describe('diccionarios', () => {
  it('norm quita acentos y mayúsculas', () => { expect(norm('  Rechazar  TODO ')).toBe('rechazar todo'); expect(norm('Odrzuć')).toBe('odrzuc'); expect(norm("J’accepte")).toBe("j'accepte"); });
  it('ninguna frase de rechazo está en la lista prohibida (y viceversa)', () => {
    const f = new Set(FORBIDDEN.map(norm)); const r = new Set(REJECT.map(norm));
    expect(REJECT.map(norm).filter((x) => f.has(x))).toEqual([]); expect(FORBIDDEN.map(norm).filter((x) => r.has(x))).toEqual([]);
  });
  it('rechazo no contiene "aceptar/accept" sin negación', () => { for (const x of REJECT.map(norm)) if (/^(aceptar|accept|akzept)/.test(x)) throw new Error(x); });
  it('cubre los 16 idiomas', () => { for (const w of ['rechazar todo', 'rebutjar totes', 'guztiak baztertu', 'rexeitar todo', 'reject all', 'tout refuser', 'alle ablehnen', 'rifiuta tutto', 'rejeitar tudo', 'alles weigeren', 'odrzuc wszystko', 'avvisa alla', 'afvis alle', 'avvis alle', 'hylkaa kaikki', 'odmitnout vse']) expect(REJECT.map(norm)).toContain(w); });
  it('prohibidas incluyen pago/suscripción', () => { for (const w of ['suscribirse', 'pagar', 'abonnieren', 'pur-abo']) expect(FORBIDDEN.map(norm)).toContain(w); });
  it('settings y save no vacíos', () => { expect(SETTINGS.length).toBeGreaterThan(30); expect(SAVE.length).toBeGreaterThan(30); });
});
