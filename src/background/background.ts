import { ext, DEFAULT_SETTINGS, Settings, PageStatus, loadSettings } from '../shared/api';

// Serializa las escrituras de ajustes (varias pestañas pueden contar a la vez).
let chain: Promise<unknown> = Promise.resolve();
const update = (fn: (s: Settings) => void) => (chain = chain.then(async () => { const s = await loadSettings(); fn(s); await ext.storage.local.set({ settings: s }); }).catch(() => {}));

const key = (id: number) => `tab${id}`;
const setStatus = (id: number, st: PageStatus | null) => (st ? ext.storage.session.set({ [key(id)]: st }) : ext.storage.session.remove(key(id)));
const getStatus = async (id: number): Promise<PageStatus | null> => ((await ext.storage.session.get(key(id)))[key(id)] as PageStatus) ?? null;

const SIZES = [16, 32, 48, 128];
async function paintIcon(enabled: boolean) {
  const n = enabled ? 'on' : 'off';
  try { await ext.action.setIcon({ path: Object.fromEntries(SIZES.map((s) => [s, `icons/${n}-${s}.png`])) as any }); } catch { /* */ }
  try { await ext.action.setBadgeBackgroundColor({ color: enabled ? '#10b981' : '#64748b' }); } catch { /* */ }
}
async function paintBadge(tabId: number, st: PageStatus | null, enabled: boolean) {
  const text = !enabled ? '' : st && st.method !== 'none' ? '✓' : '';
  try { await ext.action.setBadgeText({ tabId, text }); } catch { /* */ }
}

ext.runtime.onMessage.addListener(async (m: any, sender: any) => {
  const tabId: number | undefined = sender?.tab?.id;
  if (m.type === 'status' && tabId != null && sender.frameId === 0) {
    await setStatus(tabId, m.status); const s = await loadSettings(); await paintBadge(tabId, m.status, s.enabled);
  } else if (m.type === 'count' && tabId != null && sender.frameId === 0) {
    let host = ''; try { host = new URL(sender.tab.url).hostname; } catch { /* */ }
    await update((s) => { s.stats.total++; s.counter = s.stats.total; if (m.method === 'api' || m.method === 'button' || m.method === 'heuristic') s.stats[m.method as 'api']++; if (host) s.memory[host] = { method: m.method, cmp: m.cmp, ts: Date.now() }; });
  } else if (m.type === 'get-status') {
    return (await getStatus(m.tabId)) ?? { method: 'none' };
  }
  return undefined;
});

// Nueva navegación en el documento superior: el estado anterior ya no vale.
ext.tabs.onUpdated.addListener(async (id: number, info: any) => { if (info.status === 'loading') { await setStatus(id, null); try { await ext.action.setBadgeText({ tabId: id, text: '' }); } catch { /* */ } } });
ext.tabs.onRemoved.addListener((id: number) => { setStatus(id, null); });

// Icono según estado global (también al cambiarlo desde el popup)
ext.storage.onChanged.addListener((ch: any, area: string) => { if (area === 'local' && ch.settings) paintIcon(ch.settings.newValue?.enabled !== false); });
const boot = async () => paintIcon((await loadSettings()).enabled);
ext.runtime.onStartup.addListener(boot); boot();

ext.runtime.onInstalled.addListener(async (d: any) => {
  if (d.reason === 'install') {
    await ext.storage.local.set({ settings: DEFAULT_SETTINGS });
    ext.tabs.create({ url: ext.runtime.getURL('welcome/welcome.html') });
  }
});
