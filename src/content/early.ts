// ISOLATED, document_start: CSS preventivo. Usa clip-path (no display:none) para que el banner siga siendo "clicable" por script.
import { ext, DEFAULT_SETTINGS, Settings } from '../shared/api';
import { KNOWN_BANNER_SELECTORS } from '../rules/selectors';

(async () => {
  try {
    const s: Settings = { ...DEFAULT_SETTINGS, ...((await ext.storage.local.get('settings')).settings as object) };
    const host = location.hostname;
    if (!s.enabled || s.disabledSites.includes(host)) return;
    const manual = s.manualRules[host] ?? [];
    const css = [...KNOWN_BANNER_SELECTORS, ...manual].map((x) => `${x}`).join(',\n') +
      ' { clip-path: inset(100%) !important; pointer-events: none !important; }\n' +
      'html.cz-unlock, html.cz-unlock body { overflow: auto !important; }';
    const st = document.createElement('style'); st.id = 'cookiezero-early'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  } catch { /* contexto sin storage */ }
})();
