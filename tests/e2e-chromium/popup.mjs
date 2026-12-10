// E2E del popup: estados, interruptores, recarga y contadores. Capturas en reports/shots/popup.
import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path'; import { startServers } from './server.mjs';
const ext = path.resolve('dist/chrome'), out = 'reports/shots/popup'; fs.mkdirSync(out, { recursive: true });
const servers = await startServers(); const prof = fs.mkdtempSync('/mnt/datos/cookiezero-work/profiles/pp-');
const ctx = await chromium.launchPersistentContext(prof, { executablePath: '/usr/bin/chromium', headless: false, args: ['--headless=new', `--disable-extensions-except=${ext}`, `--load-extension=${ext}`], viewport: { width: 1000, height: 700 } });
let sw = ctx.serviceWorkers()[0] ?? await ctx.waitForEvent('serviceworker'); const id = sw.url().split('/')[2];
const res = []; const ok = (n, c, x = '') => { res.push([n, !!c]); console.log(c ? 'OK  ' : 'FAIL', n, x); };
const page = await ctx.newPage(); const url = 'http://127.0.0.1:4101/cmp-onetrust-api.html';
await page.goto(url); await page.waitForTimeout(3500);
const tabId = await sw.evaluate(async (u) => (await chrome.tabs.query({})).find((t) => t.url === u)?.id, url);
const pop = await ctx.newPage(); const open = async () => { await pop.goto(`chrome-extension://${id}/popup/popup.html?tab=${tabId}`); await pop.waitForTimeout(1300); };
const title = () => pop.textContent('#title');
await open(); await pop.screenshot({ path: `${out}/1-ok.png` });
ok('estado rechazado', /rechazadas|rejected/i.test(await title()), await title());
// espera al contador (2.5 s tras resolver)
await page.waitForTimeout(1500); await open();
ok('contador >=1', +(await pop.textContent('#s-total')) >= 1, await pop.textContent('#s-total'));
// pausa global
await pop.click('#global'); await pop.waitForTimeout(900); await pop.screenshot({ path: `${out}/2-paused.png` });
ok('pausa global', /pausa|paused/i.test(await title()));
const iconOff = await sw.evaluate(async () => { const s = (await chrome.storage.local.get('settings')).settings; return s.enabled; });
ok('ajuste guardado enabled=false', iconOff === false);
await page.waitForTimeout(1500);
// reactivar y comprobar que la web vuelve a resolverse tras la recarga
await pop.click('#global'); await pop.waitForTimeout(1200);
await page.waitForTimeout(3500);
ok('tras reactivar, banner resuelto', await page.evaluate(() => window.__consent === 'rejected'), await page.evaluate(() => window.__consent));
// por sitio
await open(); await pop.click('#site'); await pop.waitForTimeout(900); await pop.screenshot({ path: `${out}/3-site-off.png` });
ok('sitio desactivado', /sitio|site/i.test(await title()), await title());
await pop.click('#site'); await pop.waitForTimeout(800);
// ajustes
await open(); await pop.click('summary'); await pop.waitForTimeout(500); await pop.screenshot({ path: `${out}/4-settings.png` });
await pop.click('#reset'); await pop.waitForTimeout(900);
ok('reset contadores', (await pop.textContent('#s-total')) === '0');
// muro oculto (heurística)
const w = await ctx.newPage(); const wurl = 'http://127.0.0.1:4101/accept-or-pay.html'; await w.goto(wurl); await w.waitForTimeout(4000);
const wid = await sw.evaluate(async (u) => (await chrome.tabs.query({})).find((t) => t.url === u)?.id, wurl);
await pop.goto(`chrome-extension://${id}/popup/popup.html?tab=${wid}`); await pop.waitForTimeout(1300); await pop.screenshot({ path: `${out}/5-wall.png` }); console.log('wall:', wurl, await title());
// vista oscura y página no compatible
await pop.emulateMedia({ colorScheme: 'dark' }); await open(); await pop.screenshot({ path: `${out}/6-dark.png` });
const nt = await ctx.newPage(); await nt.goto('about:blank'); const nid = await sw.evaluate(async () => (await chrome.tabs.query({})).find((t) => t.url === 'about:blank')?.id);
await pop.goto(`chrome-extension://${id}/popup/popup.html?tab=${nid}`); await pop.waitForTimeout(1000); ok('página no compatible', /compatible|unsupported/i.test(await title()), await title());
// bienvenida
await pop.goto(`chrome-extension://${id}/welcome/welcome.html`); await pop.waitForTimeout(1200); await pop.screenshot({ path: `${out}/7-welcome.png` });
await ctx.close(); servers.forEach((s) => s.close()); fs.rmSync(prof, { recursive: true, force: true });
const bad = res.filter((r) => !r[1]); console.log(`\n${res.length - bad.length}/${res.length} OK`); process.exit(bad.length ? 1 : 0);
