import { describe, it, expect, beforeEach } from 'vitest';
import { scoreButtons, isForbidden, uncheckAll, realClick } from '../../src/content/resolvers/buttons';
beforeEach(() => { document.body.innerHTML = ''; (Element.prototype as any).getBoundingClientRect = () => ({ width: 100, height: 30, top: 0, left: 0, right: 100, bottom: 30 }); });
const box = (html: string) => { document.body.innerHTML = `<div id="b">${html}</div>`; return document.getElementById('b')!; };
describe('resolutor de botones', () => {
  it('elige Rechazar y nunca Aceptar', () => { const r = scoreButtons(box('<button>Aceptar todo</button><button>Rechazar todo</button>')); expect(r[0].el.textContent).toBe('Rechazar todo'); expect(r.every((x) => x.el.textContent !== 'Aceptar todo')).toBe(true); });
  it('no devuelve nada si solo hay aceptar/pagar/suscribirse', () => expect(scoreButtons(box('<button>Aceptar</button><button>Suscribirse</button><button>Pagar</button><a>Pur-Abo</a>'))).toEqual([]));
  it('"Continuar sin aceptar" es rechazo', () => expect(scoreButtons(box('<a role="button">Continuar sin aceptar</a>'))[0].kind).toBe('reject'));
  it('"Accept and continue" prohibido', () => expect(isForbidden(box('<button>Accept and continue</button>').firstElementChild!)).toBe(true));
  it('detecta por clase reject', () => expect(scoreButtons(box('<button class="cky-btn-reject">✕</button>'))[0]?.kind).toBe('reject'));
  it('clase accept sin texto no se pulsa', () => expect(scoreButtons(box('<button class="btn-accept-all">OK</button>'))).toEqual([]));
  it('configurar y guardar', () => { const r = scoreButtons(box('<button>Configurar</button><button>Guardar y salir</button>')); expect(r.map((x) => x.kind).sort()).toEqual(['save', 'settings']); });
  it('atraviesa shadow DOM abierto', () => { const b = box('<div id="h"></div>'); b.querySelector('#h')!.attachShadow({ mode: 'open' }).innerHTML = '<button>Alle ablehnen</button>'; expect(scoreButtons(b)[0].kind).toBe('reject'); });
  it('uncheckAll desmarca todo salvo disabled', () => { const b = box('<input type="checkbox" checked><input type="checkbox" checked disabled><input type="checkbox">'); expect(uncheckAll(b)).toBe(1); const i = b.querySelectorAll('input'); expect(i[0].checked).toBe(false); expect(i[1].checked).toBe(true); });
  it('realClick emite la secuencia completa', () => { const b = box('<button>x</button>').firstElementChild as HTMLElement; const seen: string[] = []; for (const t of ['pointerdown', 'mousedown', 'mouseup', 'click']) b.addEventListener(t, () => seen.push(t)); realClick(b); expect(seen).toEqual(['pointerdown', 'mousedown', 'mouseup', 'click']); });
});
