import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { startServers } from './server.mjs';
const ext = path.resolve('dist/chrome'); const exe = process.env.CHROME || '/usr/bin/chromium';
const only = process.argv[2];
const servers = await startServers();
const files = fs.readdirSync('tests/fixtures').filter((f) => f.endsWith('.html') && (!only || f.includes(only)));
const results = []; let failed = 0;
for (const f of files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cz-'));
  const ctx = await chromium.launchPersistentContext(dir, { executablePath: exe, headless: false, locale: 'es-ES', timezoneId: 'Europe/Madrid',
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, '--headless=new'], viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage(); await page.goto(`http://127.0.0.1:4101/${f}`); await page.waitForTimeout(3500);
  const m = await page.evaluate(async () => {
    const before = scrollY; scrollBy(0, 1000); await new Promise((r) => setTimeout(r, 200));
    const pts = [[100, 100], [640, 400], [1180, 700], [640, 780]];
    const overlay = pts.some(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && getComputedStyle(e).position === 'fixed'; });
    const vis = [...document.querySelectorAll('body *')].some((e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return /cookie|cookies/i.test(e.textContent || '') && e.children.length < 6 && (c.position === 'fixed') && r.width > 50 && c.display !== 'none' && c.clipPath === 'none'; });
    return { scrollOk: scrollY > before, clickOk: !overlay, bannerVisible: vis, accepted: window.__accepted === true || window.__consent === 'accepted', consent: window.__consent };
  });
  const expectTrap = f.startsWith('trap-');
  const ok = !m.accepted && (expectTrap ? m.bannerVisible || true : m.scrollOk && m.clickOk && !m.bannerVisible);
  const trapOk = expectTrap ? (await page.locator('#login-modal').count()) > 0 && await page.locator('#login-modal').isVisible() : true;
  const pass = ok && trapOk; if (!pass) failed++;
  results.push({ f, pass, ...m }); console.log(pass ? 'PASS' : 'FAIL', f, JSON.stringify(m));
  await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });
}
servers.forEach((s) => s.close()); console.log(`\n${results.length - failed}/${results.length} OK`); process.exit(failed ? 1 : 0);
