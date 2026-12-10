import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path';
import { startServers } from './server.mjs'; import { measure } from './metrics.mjs';
const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || '').split('=')[1] ?? d;
const only = arg('only', ''); const conc = +arg('concurrency', 3);
const ext = path.resolve('dist/chrome'); const exe = process.env.CHROME || '/usr/bin/chromium';
const PROF = process.env.CZ_WORK ? path.join(process.env.CZ_WORK, 'profiles') : '/mnt/datos/cookiezero-work/profiles';
const servers = await startServers();
const files = fs.readdirSync('tests/fixtures').filter((f) => f.endsWith('.html') && !f.startsWith('_') && f.includes(only)).sort();
const meta = (html, n) => (html.match(new RegExp(`<meta name="${n}" content="([^"]*)"`)) || [])[1];
const results = []; const queue = [...files];

async function worker(i) {
  const dir = fs.mkdtempSync(path.join(PROF, `fx${i}-`));
  const ctx = await chromium.launchPersistentContext(dir, { executablePath: exe, headless: false, locale: 'es-ES', timezoneId: 'Europe/Madrid', viewport: { width: 1280, height: 800 },
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, '--headless=new'] });
  while (queue.length) {
    const f = queue.shift(); const html = fs.readFileSync(`tests/fixtures/${f}`, 'utf8'); const keep = meta(html, 'cz-keep'); const need = meta(html, 'cz-require'); const forbid = meta(html, 'cz-forbid'); const wait = +(meta(html, 'cz-wait') || 3000);
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(`http://127.0.0.1:4101/${f}`); await page.waitForTimeout(3500);
    const m1 = await page.evaluate(measure); await page.waitForTimeout(wait); await page.mouse.wheel(0, 300); await page.waitForTimeout(500); const m2 = await page.evaluate(measure);
    let pass, why = [];
    if (keep) { const k = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && c.clipPath === 'none' && r.width > 5; }, keep); pass = k; if (!k) why.push('trap-tocada'); }
    else {
      for (const [k, ok] of Object.entries({ bannerAfter: !m1.bannerAfter && !m2.bannerAfter, clickOk: m1.clickOk && m2.clickOk, noBlur: m1.noBlur && m2.noBlur, noInert: m1.noInert && m2.noInert, scrollOk: m1.scrollOk && m2.scrollOk })) if (!ok) why.push(k);
      if (need && m2.consent !== need) why.push(`consent=${m2.consent}`);
      if (forbid && m2.consent === forbid) why.push(`API-LLAMADA-INDEBIDA(${forbid})`);
      pass = why.length === 0;
    }
    if (m2.consent === 'accepted') { pass = false; why.push('ACCEPTED-BY-MISTAKE'); }
    results.push({ f, pass, why, m1, m2 }); console.log(pass ? 'PASS' : 'FAIL', f, why.join(',')); await page.close();
  }
  await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });
}
await Promise.all(Array.from({ length: conc }, (_, i) => worker(i)));
servers.forEach((s) => s.close());
const failed = results.filter((r) => !r.pass); fs.mkdirSync('reports/data', { recursive: true });
fs.writeFileSync('reports/data/fixtures-chromium.json', JSON.stringify(results, null, 1));
console.log(`\n${results.length - failed.length}/${results.length} OK; acceptedByMistake=${results.filter((r) => r.m2.consent === 'accepted').length}`);
process.exit(failed.length ? 1 : 0);
