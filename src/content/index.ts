import { ext, CHANNEL, DEFAULT_SETTINGS, Settings, PageStatus, Strategy } from '../shared/api';
import { findCandidates, Candidate } from './detector/detect';
import { cookieHits } from './detector/score';
import { scoreButtons, realClick, uncheckAll, listLabels, clickRowRejects, isAllLabel, isRowReject } from './resolvers/buttons';
import { unlock, removeBackdrops } from './unlocker';
import { startGuardian } from './guardian';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let seq = 0;
function callMain<T = any>(type: string, extra: object = {}, timeout = 3000): Promise<T | null> {
  return new Promise((resolve) => {
    const id = ++seq; const t = setTimeout(() => { window.removeEventListener('message', h); resolve(null); }, timeout);
    const h = (e: MessageEvent) => { if (e.source === window && e.data?.ch === CHANNEL && e.data.dir === 'to-iso' && e.data.id === id) { clearTimeout(t); window.removeEventListener('message', h); resolve(e.data); } };
    window.addEventListener('message', h);
    window.postMessage({ ch: CHANNEL, dir: 'to-main', id, type, ...extra }, location.origin === 'null' ? '*' : location.origin);
  });
}
const status: PageStatus = { method: 'none', url: location.href };
const report = (s: Partial<PageStatus>) => { Object.assign(status, s); if (window !== window.top && status.method !== 'none') { try { window.parent.postMessage({ ch: CHANNEL, dir: 'frame-up', method: status.method, cmp: status.cmp, detail: status.detail }, '*'); } catch { /* */ } } try { document.documentElement.setAttribute('data-cookiezero', status.method + (status.cmp ? ':' + status.cmp : '')); } catch { /* */ } if (window === window.top) { try { ext.runtime.sendMessage({ type: 'status', status }); } catch { /* */ } if (['api', 'button', 'heuristic'].includes(status.method)) countSoon(); } };
// Estadística: una sola vez por página (sólo el documento superior), con el método final tras un breve margen.
let counted = false; const countSoon = () => { if (counted) return; counted = true; setTimeout(() => { try { ext.runtime.sendMessage({ type: 'count', method: status.method, cmp: status.cmp }); } catch { /* */ } }, 2500); };
let cfg: Settings = DEFAULT_SETTINGS;
// Un iframe de CMP (p. ej. Sourcepoint) se destruye al resolver: avisa al documento superior para que el estado/popup sea correcto.
window.addEventListener('message', (e) => {
  const d0 = e.data;
  if (e.source !== window && d0?.ch === CHANNEL && d0.dir === 'frame-up' && d0.kind === 'wall') {
    // Sólo si el iframe es realmente un muro: fijo/posicionado y grande. Nunca un embed cualquiera.
    const fr = Array.from(document.querySelectorAll('iframe')).find((f) => f.contentWindow === e.source); if (!fr) return;
    const r = fr.getBoundingClientRect(); const big = (r.width * r.height) / (innerWidth * innerHeight) > 0.25;
    let fixed = false; for (let p: Element | null = fr; p && p !== document.documentElement; p = p.parentElement) { const ps = getComputedStyle(p).position; if (ps === 'fixed' || ps === 'sticky') { fixed = true; break; } }
    if (big && fixed) { dbg('wall-iframe -> ocultar'); hideNode(wrapperOf(fr)); report({ method: 'heuristic', detail: 'Muro en iframe sin salida: ocultado' }); unlock(); removeBackdrops(); }
    return;
  }
  const d = e.data; if (e.source !== window && d?.ch === CHANNEL && d.dir === 'frame-up' && ['api', 'button', 'heuristic'].includes(d.method)) report({ method: d.method, cmp: d.cmp, detail: d.detail }); });
/** Oculta (reversible) con atributo + regla CSS !important + estilo inline. Nunca remove(): hay webs que reinsertan el mismo nodo. */
const hideNode = (el: Element) => {
  if (!document.getElementById('cookiezero-hide')) { const st = document.createElement('style'); st.id = 'cookiezero-hide'; // Varias capas: algunas webs reescriben el style inline con `display:flex!important` (que gana a cualquier hoja). Ellas no tocan estas otras propiedades.
    st.textContent = '[data-cz-hidden]{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;width:0!important;height:0!important;min-height:0!important;max-height:0!important;overflow:hidden!important;clip-path:inset(100%)!important;transform:scale(0)!important;z-index:-1!important}'; (document.head || document.documentElement).appendChild(st); }
  (el as HTMLElement).style.setProperty('display', 'none', 'important'); el.setAttribute('data-cz-hidden', '');
};

/** En iframes: informar de que se va a pulsar un botón de rechazo (el iframe puede destruirse al resolver). */
const announce = () => { if (window !== window.top) report({ method: 'button', detail: 'Rechazado pulsando botón (iframe del CMP)' }); };
async function resolveCandidate(c: Candidate): Promise<Strategy> {
  // Capa 2: rechazo directo (global). Un "reject" suelto de fila NO cuenta: es parte de un panel de preferencias.
  let btns = scoreButtons(c.el);
  const rej = btns.find((b) => b.kind === 'reject' && !isRowReject(b.el));
  if (rej) { announce(); realClick(rej.el); await sleep(500); if (!c.el.isConnected || !isShown(c.el)) return 'button'; }
  // Modo panel (2ª capa): desmarcar todo + rechazar cada fila + guardar/aplicar
  btns = scoreButtons(c.el);
  const rows = btns.filter((b) => b.kind === 'reject' && isRowReject(b.el)); const saveBtn = btns.find((b) => b.kind === 'save');
  if ((rows.length || saveBtn) && (panelTries.get(c.el) ?? 0) < 2) {
    panelTries.set(c.el, (panelTries.get(c.el) ?? 0) + 1);
    uncheckAll(c.el); clickRowRejects(c.el); await sleep(300);
    const fin = scoreButtons(c.el).find((b) => b.kind === 'save') ?? scoreButtons(c.el).find((b) => b.kind === 'reject' && isAllLabel(b.el));
    dbg('panel', `rows=${rows.length}`, fin ? fin.el.textContent?.trim().slice(0, 30) : 'sin-guardar');
    if (fin) { announce(); realClick(fin.el); await sleep(600); if (!c.el.isConnected || !isShown(c.el)) return 'button'; }
  }
  // Flujo de dos pasos: ajustes -> desmarcar todo (+ rechazos por fila) -> "rechazar todo" o "guardar/aplicar". Máx. 2 intentos por banner.
  btns = scoreButtons(c.el); const set = btns.find((b) => b.kind === 'settings');
  if (set && (settingsTries.get(c.el) ?? 0) < 2) {
    settingsTries.set(c.el, (settingsTries.get(c.el) ?? 0) + 1);
    realClick(set.el); await sleep(700);
    const scope: ParentNode = document;
    // La segunda capa puede tardar en pintarse: sondeo hasta 3 s a que exista un botón final.
    let pick: ReturnType<typeof scoreButtons>[number] | undefined;
    for (let i = 0; i < 12 && !pick; i++) {
      uncheckAll(scope); clickRowRejects(scope); await sleep(250);
      const again = scoreButtons(scope);
      pick = again.find((b) => b.kind === 'reject' && isAllLabel(b.el)) ?? again.find((b) => b.kind === 'save');
      if (i === 11 || i === 3) dbg('final-scan', i, JSON.stringify(again.map((b) => b.kind + ':' + (b.el.textContent || '').trim().slice(0, 20))), JSON.stringify(listLabels(scope).slice(0, 40)));
    }
    dbg('settings-flow', pick ? `${pick.kind}:${pick.el.textContent?.trim().slice(0, 30)}` : 'sin-boton-final');
    if (pick) { announce(); realClick(pick.el); await sleep(700); if (!c.el.isConnected || !isShown(c.el)) return 'button'; }
  }
  return 'none';
}
const isShown = (el: Element) => { const r = (el as HTMLElement).getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 2 && r.height > 2 && cs.display !== 'none' && cs.visibility !== 'hidden'; };

declare const __DEBUG__: boolean;
const dbg = (...a: unknown[]) => { if (__DEBUG__) console.log('[cz]', Math.round(performance.now()), location.hostname, ...a); };
const firstSeen = new WeakMap<Element, number>();
const settingsTries = new WeakMap<Element, number>();
const panelTries = new WeakMap<Element, number>();
/** En un iframe de CMP no hay elementos `fixed`: el propio cuerpo es el banner. */
function allCandidates(): Candidate[] {
  const c = findCandidates(); if (c.length || window === window.top) return c;
  const b = document.body; const t = (b?.innerText || '').slice(0, 3000); if (__DEBUG__ && window !== window.top && (((window as any).__czf = ((window as any).__czf || 0) + 1) % 7) === 1) { dbg('frame-probe', t.length, cookieHits(t), b ? scoreButtons(b).length : -1, JSON.stringify(b ? listLabels(b) : [])); }
  if (b && cookieHits(t) >= 2 && scoreButtons(b).length) return [{ el: b, score: { score: 99, reasons: ['frame-body'], cookieHits: 0 } }];
  return c;
}
const GRACE_IFRAME = 6000, GRACE_PLAIN = 1500;
/** Sube hasta el envoltorio posicionado más externo que no contenga nada más que el banner (backdrop/frame del muro). */
function wrapperOf(el: Element): Element {
  let best = el; const own = ((el as HTMLElement).innerText || '').length;
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const pos = getComputedStyle(p).position;
    if (!['fixed', 'absolute', 'sticky'].includes(pos)) { if (((p as HTMLElement).innerText || '').length > own + 120) break; continue; }
    if (((p as HTMLElement).innerText || '').length > own + 120 || p.querySelector('main, article, video, canvas')) break;
    best = p;
  }
  return best;
}
/** Aplica la heurística (eliminar/ocultar) sólo a candidatos que superaron su gracia. Devuelve true si actuó. */
function heuristicPass(aggressive: boolean, immediate = false): boolean {
  if (!cfg.hideWalls && !aggressive) return false; // el usuario prefiere no ocultar muros sin opción de rechazo
  let acted = false;
  for (const c of allCandidates()) {
    if (c.score.reasons.includes('frame-body')) continue;
    if (!firstSeen.has(c.el)) firstSeen.set(c.el, performance.now());
    // El guardián (página ya resuelta) actúa sin gracia salvo en contenedores con iframe de CMP.
    if (performance.now() - firstSeen.get(c.el)! < (c.el.querySelector('iframe') ? GRACE_IFRAME : immediate ? 0 : GRACE_PLAIN)) continue;
    dbg('HEURISTIC', c.el.tagName + '#' + c.el.id, c.score.reasons.join(','));
    callMain('neutralize', { on: true });
    const target = wrapperOf(c.el);
    hideNode(target);
    report({ method: 'heuristic', detail: `Banner ocultado por heurística (${c.score.reasons.join(',')})` }); acted = true;
  }
  return acted;
}

async function run(s: Settings, aggressive = false) {
  dbg('run start', window === window.top ? 'top' : 'frame', location.href.slice(0, 60)); const t0 = performance.now(); let resolved = false; let closedTries = 0, apiTries = 0, iter = 0, wallSent = false;
  const deadline = t0 + (aggressive ? 5000 : 12000);
  while (performance.now() < deadline) {
    iter++;
    if (closedTries < 3 && document.querySelector('[data-cz-closed-shadow]')) {
      closedTries++; const r: any = await callMain('closed-shadow');
      if (r?.acted) { report({ method: r.acted === 'button' ? 'button' : 'heuristic', detail: `Shadow DOM cerrado: ${r.acted === 'button' ? 'rechazado' : 'eliminado'}` }); resolved = true; await sleep(300); }
    }
    const cands = allCandidates();
    if (window !== window.top && !wallSent && !resolved && !cands.length && performance.now() - t0 > 4000) {
      const bt = (document.body?.innerText || ''); if (bt.length > 150 && cookieHits(bt.slice(0, 3000)) >= 2) { wallSent = true; dbg('frame-wall'); try { window.parent.postMessage({ ch: CHANNEL, dir: 'frame-up', kind: 'wall' }, '*'); } catch { /* */ } }
    }
    // Capa 1: API (también sin candidato, si el CMP TCF dice que su UI está visible)
    if (cands.length && apiTries < 8 && window === window.top) {
      apiTries++; const api: any = await callMain('api-reject', { force: cands.length > 0 }); dbg('api', JSON.stringify(api?.result), 'gated', api?.gated);
      if (api?.result?.ok) { await sleep(500); if (!allCandidates().length) { report({ cmp: api.result.cmp, method: 'api', detail: `${api.result.cmp} — rechazado vía API` }); resolved = true; break; } }
    }
    if (cands.length) {
      dbg('cands', cands.map((c) => `${c.el.tagName}#${c.el.id}:${c.score.score}`).join(' '));
      for (const c of cands) { if (!firstSeen.has(c.el)) firstSeen.set(c.el, performance.now()); const m = await resolveCandidate(c); dbg('button', m, m === 'none' ? JSON.stringify(listLabels(c.el)) : ''); if (m === 'button') { report({ method: 'button', detail: 'Rechazado pulsando botón' }); resolved = true; } }
      const left = allCandidates();
      if (resolved && !left.length) break;
      // Capa 3: heurística, sólo tras un periodo de gracia (un iframe de CMP puede estar a punto de rechazar)
      if (heuristicPass(aggressive)) resolved = true;
      if (resolved && !allCandidates().length) break;
    }
    await sleep(400);
  }
  if (resolved) { const u = unlock(); removeBackdrops(); if (u.truncated) report({ unavailable: true }); startGuardian(() => { heuristicPass(false, true); }); }
  else report({ method: 'none', detail: 'Nada detectado' });
}

(async () => {
 
  const s: Settings = { ...DEFAULT_SETTINGS, ...((await ext.storage.local.get('settings')).settings ?? {}) };
  cfg = s; if (!s.enabled || s.disabledSites.includes(location.hostname)) return;
  const aggressive = s.aggressiveSites.includes(location.hostname);
  if (document.readyState === 'loading') await new Promise((r) => document.addEventListener('DOMContentLoaded', r, { once: true }));
  await run(s, aggressive);
})();
ext.runtime.onMessage.addListener((m: any) => { if (m?.type === 'rerun-aggressive') return run({ ...DEFAULT_SETTINGS }, true).then(() => ({ ok: true })); return undefined; });
