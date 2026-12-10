import { ext, DEFAULT_SETTINGS, Settings, PageStatus } from '../shared/api';

const tabStatus = new Map<number, PageStatus>();
const get = async (): Promise<Settings> => ({ ...DEFAULT_SETTINGS, ...((await ext.storage.local.get('settings')).settings ?? {}) });
ext.runtime.onMessage.addListener(async (m: any, sender: any) => {
  const tabId = sender?.tab?.id;
  if (m.type === 'status' && tabId != null && sender.frameId === 0 || (m.type === 'status' && m.status?.method !== 'none' && tabId != null)) {
    tabStatus.set(tabId, m.status);
    await ext.action.setBadgeText({ tabId, text: m.status.method === 'none' ? '' : '✓' });
    await ext.action.setBadgeBackgroundColor({ tabId, color: '#2e7d32' });
  } else if (m.type === 'count') { const s = await get(); s.counter++; await ext.storage.local.set({ settings: s }); }
  else if (m.type === 'get-status') return tabStatus.get(m.tabId) ?? { method: 'none', detail: 'Nada detectado' };
  return undefined;
});
ext.tabs.onRemoved.addListener((id: number) => tabStatus.delete(id));
ext.runtime.onInstalled.addListener(async (d: any) => {
  if (d.reason === 'install') {
    await ext.storage.local.set({ settings: DEFAULT_SETTINGS });
    if (!(await ext.permissions.contains({ origins: ['<all_urls>'] }))) ext.tabs.create({ url: ext.runtime.getURL('welcome/welcome.html') });
  }
});
