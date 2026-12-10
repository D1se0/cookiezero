import { describe, it, expect, vi } from 'vitest';
import { startGuardian } from '../../src/content/guardian';
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
describe('guardián', () => {
  it('reaplica la limpieza cuando el sitio vuelve a bloquear', async () => {
    document.body.innerHTML = '<p>x</p>'; const stop = startGuardian(() => {}, { maxRuns: 10, debounceMs: 10 });
    document.body.style.overflow = 'hidden'; await wait(80); expect(document.body.style.overflow).toBe('auto'); stop();
  });
  it('rescan se llama al añadir nodos y respeta el límite de reintentos', async () => {
    const rescan = vi.fn(); const stop = startGuardian(rescan, { maxRuns: 3, debounceMs: 5 });
    for (let i = 0; i < 10; i++) { document.body.appendChild(document.createElement('div')); await wait(15); }
    expect(rescan.mock.calls.length).toBeLessThanOrEqual(3); expect(rescan.mock.calls.length).toBeGreaterThan(0); stop();
  });
  it('no entra en bucle con sus propios cambios', async () => {
    const rescan = vi.fn(); document.body.style.overflow = 'hidden'; const stop = startGuardian(rescan, { maxRuns: 40, debounceMs: 5 });
    document.body.className = 'modal-open'; await wait(300); expect(rescan.mock.calls.length).toBeLessThan(5); stop();
  });
});
