// Smoke de Firefox: fixtures locales + unas pocas webs reales. Extensión instalada como complemento temporal.
import { Builder, Browser } from 'selenium-webdriver'; import firefox from 'selenium-webdriver/firefox.js';
import fs from 'node:fs'; import path from 'node:path';
import { startServers } from '../e2e-chromium/server.mjs'; import { measure } from '../e2e-chromium/metrics.mjs';
const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || '').split('=')[1] ?? d;
const only = arg('only', ''); const real = (arg('real', 'https://www.spiegel.de,https://www.bild.de,https://www.marca.com,https://www.berria.eus,https://www.repubblica.it,https://www.wp.pl')).split(',').filter(Boolean);
const gd = path.resolve('tools/geckodriver'); const xpi = path.resolve('cookiezero-firefox.xpi');
const servers = await startServers();
// Instalación como complemento normal en un perfil (el instalador temporal de Selenium no carga los scripts en este entorno) + permiso de host concedido.
const prof = fs.mkdtempSync(path.join(process.env.CZ_WORK || '/mnt/datos/cookiezero-work', 'profiles', 'ffp-')); fs.mkdirSync(prof + '/extensions');
fs.copyFileSync(xpi, prof + '/extensions/cookiezero@local.invalid.xpi');
const opts = new firefox.Options().addArguments('-headless', '-profile', prof).setBinary('/usr/bin/firefox-esr').setPreference('intl.accept_languages', 'es-ES')
  .setPreference('xpinstall.signatures.required', false).setPreference('extensions.autoDisableScopes', 0).setPreference('extensions.enabledScopes', 15);
const driver = await new Builder().forBrowser(Browser.FIREFOX).setFirefoxOptions(opts).setFirefoxService(new firefox.ServiceBuilder(gd).addArguments('--allow-system-access')).build();
await driver.manage().window().setRect({ width: 1280, height: 800 });
await new Promise((r) => setTimeout(r, 3000));
await driver.setContext(firefox.Context.CHROME);
await driver.executeAsyncScript(`const cb = arguments[arguments.length - 1]; const { ExtensionPermissions } = ChromeUtils.importESModule('resource://gre/modules/ExtensionPermissions.sys.mjs'); ExtensionPermissions.add('cookiezero@local.invalid', { permissions: [], origins: ['<all_urls>'] }).then(() => cb('ok'), (e) => cb('err ' + e));`);
await driver.setContext(firefox.Context.CONTENT);
const M = `return (${measure.toString()})()`; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const meta = (html, n) => (html.match(new RegExp(`<meta name="${n}" content="([^"]*)"`)) || [])[1];
const results = [];
const files = fs.readdirSync('tests/fixtures').filter((f) => f.endsWith('.html') && !f.startsWith('_') && f.includes(only)).sort();
for (const f of files) {
  const html = fs.readFileSync(`tests/fixtures/${f}`, 'utf8'); const keep = meta(html, 'cz-keep'), need = meta(html, 'cz-require'), forbid = meta(html, 'cz-forbid'); const wait = +(meta(html, 'cz-wait') || 0);
  await driver.get(`http://127.0.0.1:4101/${f}`); await sleep(3800 + wait);
  const m = await driver.executeScript(M); let why = [];
  if (keep) { const ok = await driver.executeScript(`var e=document.querySelector(${JSON.stringify(keep)});if(!e)return false;var c=getComputedStyle(e),r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&r.width>5`); if (!ok) why.push('trap-tocada'); }
  else { for (const k of ['clickOk', 'noBlur', 'noInert', 'scrollOk']) if (!m[k]) why.push(k); if (m.bannerAfter) why.push('bannerAfter'); if (need && m.consent !== need) why.push(`consent=${m.consent}`); if (forbid && m.consent === forbid) why.push('API-indebida'); }
  if (m.consent === 'accepted') why.push('ACCEPTED');
  results.push({ f, pass: !why.length, why }); console.log(why.length ? 'FAIL' : 'PASS', f, why.join(','));
}
const rr = [];
for (const u of real) { try { await driver.get(u); await sleep(11000); const m = await driver.executeScript(M); const ok = !m.bannerAfter && m.clickOk && m.scrollOk && m.noBlur && m.noInert; rr.push({ u, ok, m }); console.log(ok ? 'REAL-OK  ' : 'REAL-FAIL', u, ok ? '' : JSON.stringify({ b: m.bannerAfter, c: m.clickOk, s: m.scrollOk, el: m.bannerEl?.slice(0, 70) })); } catch (e) { console.log('REAL-ERR ', u, String(e.message).slice(0, 80)); } }
await driver.quit(); servers.forEach((s) => s.close()); fs.rmSync(prof, { recursive: true, force: true }); fs.rmSync(prof, { recursive: true, force: true });
fs.mkdirSync('reports/data', { recursive: true }); fs.writeFileSync('reports/data/fixtures-firefox.json', JSON.stringify({ results, real: rr }, null, 1));
const fail = results.filter((r) => !r.pass);
console.log(`\nFirefox fixtures: ${results.length - fail.length}/${results.length} OK | reales: ${rr.filter((r) => r.ok).length}/${rr.length}`); process.exit(fail.length ? 1 : 0);
