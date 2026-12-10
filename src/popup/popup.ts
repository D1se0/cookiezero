import { ext, DEFAULT_SETTINGS, Settings } from '../shared/api';
const $ = (id: string) => document.getElementById(id) as any;
(async () => {
  const [tab] = await ext.tabs.query({ active: true, currentWindow: true }); const host = new URL(tab.url!).hostname;
  const s: Settings = { ...DEFAULT_SETTINGS, ...((await ext.storage.local.get('settings')).settings ?? {}) };
  const save = () => ext.storage.local.set({ settings: s });
  $('host').textContent = host; $('global').checked = s.enabled; $('site').checked = !s.disabledSites.includes(host); $('count').textContent = String(s.counter);
  const st: any = await ext.runtime.sendMessage({ type: 'get-status', tabId: tab.id });
  $('status').textContent = st?.detail ?? 'Nada detectado';
  $('global').onchange = (e: any) => { s.enabled = e.target.checked; save(); };
  $('site').onchange = (e: any) => { s.disabledSites = s.disabledSites.filter((h) => h !== host); if (!e.target.checked) s.disabledSites.push(host); save(); };
  $('fix').onclick = async () => {
    if (!s.aggressiveSites.includes(host)) s.aggressiveSites.push(host); await save();
    await ext.tabs.sendMessage(tab.id!, { type: 'rerun-aggressive' }).catch(() => {}); $('status').textContent = 'Reintentado en modo agresivo'; $('pick').hidden = false;
  };
  $('pick').onclick = async () => { await ext.scripting.executeScript({ target: { tabId: tab.id! }, func: pickElement, args: [host] }); window.close(); };
})();
// Selector manual: el usuario hace clic en un elemento; se guarda un selector CSS para este dominio.
function pickElement(host: string) {
  const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;cursor:crosshair;background:rgba(46,125,50,.08)';
  let last: HTMLElement | null = null;
  ov.onmousemove = (e) => { ov.style.pointerEvents = 'none'; const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement; ov.style.pointerEvents = 'auto'; if (last) last.style.outline = ''; last = el; if (el) el.style.outline = '3px solid #2e7d32'; };
  ov.onclick = async (e) => {
    e.preventDefault(); e.stopPropagation(); if (!last) return; last.style.outline = '';
    const css = last.id ? `#${CSS.escape(last.id)}` : last.tagName.toLowerCase() + (last.classList[0] ? '.' + CSS.escape(last.classList[0]) : '');
    const api: any = (globalThis as any).browser ?? (globalThis as any).chrome; const cur = (await api.storage.local.get('settings')).settings ?? {};
    cur.manualRules = cur.manualRules ?? {}; (cur.manualRules[host] = cur.manualRules[host] ?? []).push(css); await api.storage.local.set({ settings: cur });
    last.style.setProperty('display', 'none', 'important'); ov.remove();
  };
  document.documentElement.appendChild(ov);
}
