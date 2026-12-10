import { chromium } from 'playwright';
const br = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true }); const p = await br.newPage({ viewport: { width: 1366, height: 800 } }); const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(process.argv[2]); await p.waitForTimeout(2000);
console.log('h1:', (await p.textContent('h1.mega')).trim(), '| secciones:', await p.locator('.sec').count(), '| errores:', errs.length, errs.join(' '));
await p.screenshot({ path: '../reports/shots/site/live.png' }); await br.close();
