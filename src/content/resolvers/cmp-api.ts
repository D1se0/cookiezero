// Resolutores por API del CMP. Se ejecutan en el mundo MAIN. Cada uno: detect() + reject() + (verificación en el orquestador).
// ESTADO DE VERIFICACIÓN: los nombres marcados verified:false aún NO se han comprobado en vivo; el test de sitios los valida (ver PROGRESS.md).
// needsDecision: si el propio CMP dice que NO hay decisión pendiente (ya decidió el usuario / no se requiere consentimiento) NO se llama a reject:
// hacerlo revocaría un consentimiento previo. Sólo `false` explícito salta la llamada; si la función no existe o falla, se asume que sí hace falta.
export interface CmpApi { name: string; verified: boolean; detect(w: any): boolean; needsDecision?(w: any): boolean; reject(w: any): Promise<void> | void }
const explicitFalse = (f: () => unknown) => { try { return f() === false; } catch { return false; } };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const CMP_APIS: CmpApi[] = [
  { name: 'OneTrust', verified: false, detect: (w) => typeof w.OneTrust?.RejectAll === 'function', needsDecision: (w) => !(typeof w.OneTrust?.IsAlertBoxClosed === 'function' && explicitFalse(() => !w.OneTrust.IsAlertBoxClosed())), reject: (w) => { w.OneTrust.RejectAll(); } },
  { name: 'Cookiebot', verified: true /* en vivo: berria.eus -> declined=true */, needsDecision: (w) => w.Cookiebot?.hasResponse !== true, detect: (w) => typeof w.Cookiebot?.submitCustomConsent === 'function' && !!w.Cookiebot.dialog,
    reject: (w) => { w.Cookiebot.submitCustomConsent(false, false, false); } },
  { name: 'Didomi', verified: true /* en vivo: marca.com -> getUserStatus: 17 purposes disabled */, detect: (w) => typeof w.Didomi?.setUserDisagreeToAll === 'function', needsDecision: (w) => !explicitFalse(() => w.Didomi.shouldConsentBeCollected()) /* verificado en vivo: ara/marca/expansion -> false */, reject: (w) => { w.Didomi.setUserDisagreeToAll(); } },
  { name: 'Usercentrics', verified: false, detect: (w) => typeof w.UC_UI?.denyAllConsents === 'function' && w.UC_UI.isInitialized?.() !== false,
    reject: async (w) => { await w.UC_UI.denyAllConsents(); try { await w.UC_UI.closeCMP?.(); } catch { /* */ } } },
  { name: 'Osano', verified: false, detect: (w) => typeof w.Osano?.cm?.denyAll === 'function', reject: (w) => { w.Osano.cm.denyAll(); } },
  { name: 'Klaro', verified: false, detect: (w) => typeof w.klaro?.getManager === 'function',
    reject: (w) => { const m = w.klaro.getManager(); m.changeAll(false); m.saveAndApplyConsents(); } },
];

export async function tryApiReject(w: any): Promise<{ cmp: string; ok: boolean } | null> {
  for (const c of CMP_APIS) {
    let present = false; try { present = c.detect(w); } catch { /* */ }
    if (!present) continue;
    if (c.needsDecision && !c.needsDecision(w)) return { cmp: c.name, ok: false, skipped: 'sin-decision-pendiente' } as any;
    try { await c.reject(w); await wait(400); return { cmp: c.name, ok: true }; } catch { return { cmp: c.name, ok: false }; }
  }
  return null;
}

/** Estado TCF: true si algún propósito tiene consentimiento (métrica acceptedByMistake). */
export function tcfConsentState(w: any): Promise<{ present: boolean; anyConsent: boolean; event?: string }> {
  return new Promise((resolve) => {
    if (typeof w.__tcfapi !== 'function') return resolve({ present: false, anyConsent: false });
    const t = setTimeout(() => resolve({ present: true, anyConsent: false }), 1500);
    try {
      w.__tcfapi('getTCData', 2, (d: any, ok: boolean) => {
        clearTimeout(t);
        const p = d?.purpose?.consents ?? {};
        resolve({ present: true, event: d?.eventStatus, anyConsent: !!ok && Object.values(p).some(Boolean) });
      });
    } catch { clearTimeout(t); resolve({ present: true, anyConsent: false }); }
  });
}
