// Batería con webs reales. Cada URL: línea base (sin extensión) y con extensión, perfiles limpios. Reanudable.
import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { measure } from './metrics.mjs';
const arg = (n, d) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.split('=')[1] : (process.argv.includes(`--${n}`) ? true : d); };
const only = arg('only', ''); const fast = !!arg('fast', false); const reuseBase = arg('reuse-base', '');
const list = arg('list', 'sample30'); const conc = +arg('concurrency', 3); const resume = !!arg('resume', false); const limit = +arg('limit', 1e9);
const WORK = process.env.CZ_WORK || '/mnt/datos/cookiezero-work'; const exe = process.env.CHROME || '/usr/bin/chromium';
const ext = path.resolve('dist/chrome'); const outDir = path.join('reports/data/sites', list); fs.mkdirSync(outDir, { recursive: true });
const shots = path.join(WORK, 'screenshots', list); fs.mkdirSync(shots, { recursive: true });
const urls = fs.readFileSync(`test-sites/${list}.txt`, 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => { const [url, cat] = l.trim().split(/\s+/); return { url, cat, id: crypto.createHash('md5').update(url).digest('hex').slice(0, 10) }; }).filter((u) => !only || only.split(',').some((o) => u.url.includes(o))).slice(0, limit);
const queue = urls.filter((u) => !(resume && fs.existsSync(path.join(outDir, u.id + '.json'))));
console.log(`${queue.length}/${urls.length} URLs por probar (concurrencia ${conc})`);
const ANTIBOT = /captcha|are you a robot|access denied|just a moment|verify you are human|unusual traffic|checking your browser|attention required/i;

async function tcf() { try { return await new Promise((res) => { if (typeof window.__tcfapi !== 'function') return res({ present: false, anyConsent: false }); const t = setTimeout(() => res({ present: true, anyConsent: false, timeout: true }), 2000);
  window.__tcfapi('getTCData', 2, (d, ok) => { clearTimeout(t); res({ present: true, ev: d?.eventStatus, anyConsent: !!ok && Object.values(d?.purpose?.consents || {}).some(Boolean) }); }); }); } catch { return { present: false, anyConsent: false }; } }

async function visit(url, withExt, id, tag) {
  const dir = fs.mkdtempSync(path.join(WORK, 'profiles', `s-`)); const args = ['--headless=new', '--disable-dev-shm-usage'];
  if (withExt) args.push(`--disable-extensions-except=${ext}`, `--load-extension=${ext}`);
  const ctx = await chromium.launchPersistentContext(dir, { executablePath: exe, headless: false, locale: 'es-ES', timezoneId: 'Europe/Madrid', viewport: { width: 1280, height: 800 }, args });
  const r = { errors: 0 }; const t0 = Date.now();
  try {
    const page = ctx.pages()[0] || await ctx.newPage(); page.on('pageerror', () => r.errors++);
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch((e) => { r.navError = String(e.message).split('\n')[0]; return null; });
    if (!resp) return r; r.status = resp.status();
    await page.waitForTimeout(fast ? 2500 : 3000); const s3 = fast ? null : await page.evaluate(measure).catch(() => null);
    await page.waitForTimeout(fast ? 3500 : 3000); const s6 = await page.evaluate(measure).catch(() => null);
    await page.screenshot({ path: path.join(shots, `${id}-${tag}.jpg`), type: 'jpeg', quality: 45 }).catch(() => {});
    let s10; if (fast) s10 = s6; else { await page.mouse.wheel(0, 600); await page.waitForTimeout(4000); s10 = await page.evaluate(measure).catch(() => null); }
    r.s3 = s3; r.s6 = s6; r.s10 = s10; r.tcf = await page.evaluate(tcf).catch(() => null);
    r.textLen = await page.evaluate(() => document.body?.innerText.length ?? 0).catch(() => 0); r.title = (await page.title().catch(() => '')).slice(0, 80);
    r.antibot = ANTIBOT.test(r.title) || [403, 429].includes(r.status) && r.textLen < 600;
    r.cleanAt = [s3, s6].findIndex((m) => m && !m.bannerAfter && m.clickOk && m.scrollOk) ;
    if (withExt) { const ms = []; for (const f of page.frames()) { const v = await f.evaluate(() => document.documentElement.getAttribute('data-cookiezero')).catch(() => null); if (v) ms.push(v); } r.method = ms.find((m) => !m.startsWith('none')) || 'none'; r.methods = ms; }
    r.ms = Date.now() - t0;
  } catch (e) { r.fatal = String(e.message).split('\n')[0]; } finally { await ctx.close().catch(() => {}); fs.rmSync(dir, { recursive: true, force: true }); }
  return r;
}
async function worker() {
  while (queue.length) {
    const u = queue.shift(); let cached = null;
    if (reuseBase) { try { cached = JSON.parse(fs.readFileSync(path.join('reports/data/sites', reuseBase, u.id + '.json'), 'utf8')).base; } catch { /* sin caché */ } }
    let base = cached || await visit(u.url, false, u.id, 'base'); if (base.navError || base.fatal) base = await visit(u.url, false, u.id, 'base'); // 1 reintento ante red
    let withx = null; if (!base.navError && !base.fatal) withx = await visit(u.url, true, u.id, 'ext');
    const rec = { ...u, base, ext: withx, ts: new Date().toISOString() };
    let verdict;
    if (base.navError || base.fatal) verdict = 'error-red'; else if (!base.s10 && !base.s6 && !base.s3) verdict = 'error-medicion'; else if (base.antibot || withx?.antibot) verdict = 'skipped-antibot';
    else if (!base.s10?.bannerAfter && !base.s6?.bannerAfter) verdict = withx && (!withx.s10 || (!withx.s10.scrollOk && base.s10?.scrollOk) || (!withx.s10.clickOk && base.s10?.clickOk)) ? 'sin-banner-ROTURA' : 'sin-banner-ok';
    else { const m = withx?.s10; const reappeared = withx?.s6 && !withx.s6.bannerAfter && m?.bannerAfter; // limpia a los 6 s y reaparece a los 10 s
    const clickBad = !m?.clickOk && (m?.culprits || []).some((c) => !(base.s10?.culprits || []).includes(c) || base.s10?.clickOk !== false);
    verdict = m && !m.bannerAfter && !clickBad && m.scrollOk && m.noBlur && m.noInert && !reappeared ? 'resuelto' : 'FALLO'; }
    rec.verdict = verdict; rec.acceptedByMistake = !!withx?.tcf?.anyConsent && !base.tcf?.anyConsent;
    fs.writeFileSync(path.join(outDir, u.id + '.json'), JSON.stringify(rec, null, 1));
    console.log(verdict.padEnd(18), (withx?.method || '-').padEnd(22), u.url, base.navError ? '| ' + base.navError : '');
  }
}
await Promise.all(Array.from({ length: conc }, worker));
const all = urls.map((u) => { try { return JSON.parse(fs.readFileSync(path.join(outDir, u.id + '.json'), 'utf8')); } catch { return null; } }).filter(Boolean);
const c = {}; for (const r of all) c[r.verdict] = (c[r.verdict] || 0) + 1;
const withBanner = all.filter((r) => ['resuelto', 'FALLO'].includes(r.verdict)); const viaReject = withBanner.filter((r) => r.verdict === 'resuelto' && /^(api|button)/.test(r.ext.method)).length;
console.log('\nRESUMEN', JSON.stringify(c), `| con banner: ${withBanner.length}, resueltos por rechazo real: ${viaReject}, acceptedByMistake: ${all.filter((r) => r.acceptedByMistake).length}`);
