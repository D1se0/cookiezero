import { ext, CHANNEL, DEFAULT_SETTINGS, Settings, PageStatus, Strategy } from '../shared/api';
import { findCandidates, Candidate } from './detector/detect';
import { THRESHOLD_REMOVE } from './detector/score';
import { scoreButtons, realClick, uncheckAll } from './resolvers/buttons';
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
const report = (s: Partial<PageStatus>) => { Object.assign(status, s); try { ext.runtime.sendMessage({ type: 'status', status }); } catch { /* */ } };
const hideNode = (el: Element) => { (el as HTMLElement).style.setProperty('display', 'none', 'important'); el.setAttribute('data-cz-hidden', ''); };

async function resolveCandidate(c: Candidate): Promise<Strategy> {
  // Capa 2: botón de rechazo directo
  let btns = scoreButtons(c.el);
  const rej = btns.find((b) => b.kind === 'reject');
  if (rej) { realClick(rej.el); await sleep(500); if (!c.el.isConnected || !isShown(c.el)) return 'button'; }
  // Flujo de dos pasos
  btns = scoreButtons(c.el); const set = btns.find((b) => b.kind === 'settings');
  if (set) {
    realClick(set.el); await sleep(600);
    const scope = (c.el.isConnected ? document : document) as ParentNode;
    uncheckAll(scope); await sleep(150);
    const again = scoreButtons(scope); const r2 = again.find((b) => b.kind === 'reject') ?? again.find((b) => b.kind === 'save');
    if (r2) { realClick(r2.el); await sleep(600); if (!c.el.isConnected || !isShown(c.el)) return 'button'; }
  }
  return 'none';
}
const isShown = (el: Element) => { const r = (el as HTMLElement).getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 2 && r.height > 2 && cs.display !== 'none' && cs.visibility !== 'hidden'; };

async function run(s: Settings, aggressive = false) {
  const t0 = performance.now(); let resolved = false;
  const deadline = t0 + (aggressive ? 4000 : 8000);
  let closedTries = 0;
  while (performance.now() < deadline) {
    if (closedTries < 3 && document.querySelector('[data-cz-closed-shadow]')) {
      closedTries++; const r: any = await callMain('closed-shadow');
      if (r?.acted) { report({ method: r.acted === 'button' ? 'button' : 'heuristic', detail: `Shadow DOM cerrado: ${r.acted === 'button' ? 'rechazado' : 'eliminado'}` }); resolved = true; await sleep(300); }
    }
    const cands = findCandidates();
    if (cands.length) {
      // Capa 1: API (en MAIN)
      const api: any = await callMain('api-reject');
      if (api?.result?.ok) { await sleep(300); if (!findCandidates().length) { report({ cmp: api.result.cmp, method: 'api', detail: `${api.result.cmp} — rechazado vía API` }); resolved = true; break; } }
      for (const c of cands) {
        const m = await resolveCandidate(c);
        if (m === 'button') { report({ method: 'button', detail: 'Rechazado pulsando botón' }); resolved = true; }
      }
      if (resolved && !findCandidates().length) break;
      // Capa 3: heurística (sólo si hay muro sin rechazo posible)
      await callMain('neutralize', { on: true });
      for (const c of findCandidates()) {
        if (c.score.score >= THRESHOLD_REMOVE && !aggressive) { c.el.remove(); } else hideNode(c.el);
        report({ method: 'heuristic', detail: `Banner ${c.score.score >= THRESHOLD_REMOVE ? 'eliminado' : 'ocultado'} por heurística (${c.score.reasons.join(',')})` });
        resolved = true;
      }
      break;
    }
    await sleep(400);
  }
  if (resolved) { const u = unlock(); removeBackdrops(); if (u.truncated) report({ unavailable: true }); startGuardian(() => { const c = findCandidates(); c.forEach((x) => hideNode(x.el)); }); try { ext.runtime.sendMessage({ type: 'count' }); } catch { /* */ } }
  else report({ method: 'none', detail: 'Nada detectado' });
}

(async () => {
 
  const s: Settings = { ...DEFAULT_SETTINGS, ...((await ext.storage.local.get('settings')).settings ?? {}) };
  if (!s.enabled || s.disabledSites.includes(location.hostname)) return;
  const aggressive = s.aggressiveSites.includes(location.hostname);
  if (document.readyState === 'loading') await new Promise((r) => document.addEventListener('DOMContentLoaded', r, { once: true }));
  await run(s, aggressive);
})();
ext.runtime.onMessage.addListener((m: any) => { if (m?.type === 'rerun-aggressive') return run({ ...DEFAULT_SETTINGS }, true).then(() => ({ ok: true })); return undefined; });
