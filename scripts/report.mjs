// Genera reports/index.html y reports/summary.json a partir de reports/data. Uso: node scripts/report.mjs
import fs from 'node:fs'; import { createHash } from 'node:crypto';
const rd = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const sitesDir = (n) => { const d = `reports/data/sites/${n}`; return fs.existsSync(d) ? fs.readdirSync(d).map((f) => rd(`${d}/${f}`)).filter(Boolean) : []; };
// Última medición válida por URL: base iter4 + registros más recientes encima.
const by = new Map(); for (const r of [...sitesDir('sample30-iter4'), ...sitesDir('sample30')]) by.set(r.url, r);
const sites = [...by.values()].sort((a, b) => a.url.localeCompare(b.url));
const fxC = rd('reports/data/fixtures-chromium.json') || [], ffx = rd('reports/data/fixtures-firefox.json') || { results: [], real: [] };
const ban = sites.filter((r) => ['resuelto', 'FALLO'].includes(r.verdict)), ok = ban.filter((r) => r.verdict === 'resuelto');
const real = ok.filter((r) => /^(api|button)/.test(r.ext?.method || ''));
const noBan = sites.filter((r) => r.verdict.startsWith('sin-banner'));
const summary = { generado: new Date().toISOString(), muestraWeb: { total: sites.length, conBanner: ban.length, resueltas: ok.length, pctResueltas: ban.length ? Math.round(1000 * ok.length / ban.length) / 10 : null, rechazoRealApiBoton: real.length, porHeuristica: ok.filter((r) => r.ext?.method === 'heuristic').length, sinBanner: noBan.length, roturasSinBanner: sites.filter((r) => r.verdict === 'sin-banner-ROTURA').length, antibot: sites.filter((r) => r.verdict === 'skipped-antibot').length, noMedible: sites.filter((r) => r.verdict === 'error-medicion').length, acceptedByMistake: sites.filter((r) => r.acceptedByMistake).length },
  fixturesChromium: { total: fxC.length, ok: fxC.filter((r) => r.pass).length }, fixturesFirefox: { total: ffx.results.length, ok: ffx.results.filter((r) => r.pass).length, realesOk: ffx.real.filter((r) => r.ok).length, reales: ffx.real.length } };
fs.writeFileSync('reports/summary.json', JSON.stringify(summary, null, 1));
{
  const h = (u) => createHash('md5').update(u).digest('hex').slice(0, 10); const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rows = sites.map((r) => `<tr class="${r.verdict}"><td><a href="${esc(r.url)}">${esc(r.url.replace('https://', ''))}</a></td><td>${esc(r.cat)}</td><td>${esc(r.verdict)}</td><td>${esc(r.ext?.method ?? '-')}</td><td>${r.ext?.tcf ? (r.ext.tcf.anyConsent ? '<b style="color:#c00">CONSENTIMIENTO</b>' : 'sin consentimiento') : '-'}</td><td><a href="shots/sample30/${h(r.url)}-base.jpg"><img loading="lazy" src="shots/sample30/${h(r.url)}-base.jpg" height="60"></a> <a href="shots/sample30/${h(r.url)}-ext.jpg"><img loading="lazy" src="shots/sample30/${h(r.url)}-ext.jpg" height="60"></a></td></tr>`).join('\n');
  const fails = [...sites.filter((r) => ['FALLO', 'sin-banner-ROTURA', 'error-medicion'].includes(r.verdict)).map((r) => `<li>${esc(r.url)} — ${esc(r.verdict)}</li>`), ...fxC.filter((r) => !r.pass).map((r) => `<li>fixture Chromium ${esc(r.f)}: ${esc(r.why.join(','))}</li>`), ...ffx.results.filter((r) => !r.pass).map((r) => `<li>fixture Firefox ${esc(r.f)}: ${esc(r.why.join(','))}</li>`)];
  const s = summary;
  fs.writeFileSync('reports/index.html', `<!doctype html><meta charset="utf-8"><title>CookieZero — informe</title><style>body{font:14px system-ui;margin:24px;max-width:1200px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:4px 8px;text-align:left}th{cursor:pointer;background:#f3f3f3}.resuelto td:nth-child(3){color:#2e7d32}.FALLO td:nth-child(3),.sin-banner-ROTURA td:nth-child(3){color:#c00}.kpi{display:inline-block;margin:0 16px 12px 0;padding:8px 14px;background:#f1f5f1;border-radius:8px}input{padding:6px;width:300px;margin:8px 0}</style>
<h1>CookieZero — informe</h1><p>Generado ${esc(s.generado)}. Muestra pequeña (${s.muestraWeb.total} webs reales), <b>no</b> es la batería de 500 URLs.</p>
<div><span class="kpi">Fixtures Chromium <b>${s.fixturesChromium.ok}/${s.fixturesChromium.total}</b></span><span class="kpi">Fixtures Firefox <b>${s.fixturesFirefox.ok}/${s.fixturesFirefox.total}</b></span><span class="kpi">Webs reales Firefox <b>${s.fixturesFirefox.realesOk}/${s.fixturesFirefox.reales}</b></span>
<span class="kpi">Con banner resueltas <b>${s.muestraWeb.resueltas}/${s.muestraWeb.conBanner} (${s.muestraWeb.pctResueltas}%)</b></span><span class="kpi">Por rechazo real (API/botón) <b>${s.muestraWeb.rechazoRealApiBoton}</b></span><span class="kpi">Por heurística <b>${s.muestraWeb.porHeuristica}</b></span><span class="kpi">acceptedByMistake <b>${s.muestraWeb.acceptedByMistake}</b></span><span class="kpi">Anti-bot (no cuentan) <b>${s.muestraWeb.antibot}</b></span></div>
<h2>Webs reales (Chromium)</h2><input id="q" placeholder="filtrar…" oninput="for(const r of document.querySelectorAll('#t tbody tr'))r.style.display=r.textContent.toLowerCase().includes(this.value.toLowerCase())?'':'none'">
<table id="t"><thead><tr>${['Web', 'Categoría', 'Veredicto', 'Método', 'TCF final', 'Antes / después'].map((c, i) => `<th onclick="const b=this.closest('table').tBodies[0];[...b.rows].sort((x,y)=>x.cells[${i}].textContent.localeCompare(y.cells[${i}].textContent)).forEach(r=>b.appendChild(r))">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
<h2>Fallos y roturas</h2>${fails.length ? `<ul>${fails.join('')}</ul>` : '<p>Ninguno en las últimas ejecuciones.</p>'}`);
  console.log(JSON.stringify(summary, null, 1));
}
