// Prueba de la web: consola limpia, interacciones y capturas. Requiere `npm run build` previo.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const dist = path.resolve('dist'), out = path.resolve('../reports/shots/site'); fs.mkdirSync(out, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(dist, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }), r.end(d))); }).listen(0);
const url = `http://127.0.0.1:${srv.address().port}/`;
const br = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true }); const res = []; const ok = (n, c, x = '') => { res.push(!!c); console.log(c ? 'OK  ' : 'FAIL', n, x); };
for (const [name, vp] of [['desktop', { width: 1366, height: 800 }], ['mobile', { width: 390, height: 780 }]]) {
  const p = await br.newPage({ viewport: vp }); const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url); await p.waitForTimeout(1800);
  await p.screenshot({ path: `${out}/${name}-hero.png` });
  ok(`${name}: sin desborde horizontal`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await p.evaluate(() => document.documentElement.scrollWidth + '/' + innerWidth));
  // recorrer la página para disparar las animaciones de entrada
  const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); }
  await p.waitForTimeout(800);
  ok(`${name}: estadísticas animadas`, await p.evaluate(() => [...document.querySelectorAll('.stat b')].map((b) => b.textContent).join() === '62,53,16,0'), await p.evaluate(() => [...document.querySelectorAll('.stat b')].map((b) => b.textContent).join()));
  ok(`${name}: todas las secciones visibles`, await p.evaluate(() => [...document.querySelectorAll('.sec')].every((s) => s.classList.contains('seen'))));
  // interacciones
  await p.evaluate(() => document.querySelector('#capas').scrollIntoView()); await p.click('.lr:nth-child(3)'); await p.waitForTimeout(500);
  ok(`${name}: pestañas de capas`, /Botones/.test(await p.textContent('.lcard h3')));
  await p.screenshot({ path: `${out}/${name}-capas.png` });
  await p.evaluate(() => document.querySelector('#flujo').scrollIntoView()); await p.waitForTimeout(3200); await p.screenshot({ path: `${out}/${name}-flujo.png` });
  await p.evaluate(() => document.querySelector('#demo').scrollIntoView());
  for (const sc of ['Banner con API', 'Muro «acepta o paga»']) { await p.click(`.seg button:has-text("${sc}")`); await p.click('.d-ctl .btn'); await p.waitForTimeout(2600); const t = await p.textContent('.term'); ok(`${name}: demo ${sc}`, /Página navegable|nada aceptado/.test(t)); if (sc.startsWith('Banner')) await p.screenshot({ path: `${out}/${name}-demo.png` }); }
  await p.click('.sw'); await p.click('.d-ctl .btn'); await p.waitForTimeout(900); ok(`${name}: demo con la extensión en pausa`, /Sin protección/.test(await p.textContent('.term')));
  await p.click('.sw'); 
  await p.evaluate(() => document.querySelector('#guia').scrollIntoView()); await p.click('.tabs button:has-text("Firefox")'); await p.waitForTimeout(700); ok(`${name}: guía Firefox`, /dist\/firefox/.test(await p.textContent('.inst')));
  await p.hover('.hot:nth-of-type(3)').catch(() => {}); await p.screenshot({ path: `${out}/${name}-guia.png` });
  await p.evaluate(() => document.querySelector('#opciones').scrollIntoView()); await p.fill('.filt input', 'agresivo'); await p.waitForTimeout(300);
  const n = await p.locator('.opt').count(); ok(`${name}: filtro de opciones`, n >= 1 && n < 6, String(n)); await p.fill('.filt input', 'zzzz'); ok(`${name}: filtro sin resultados`, await p.locator('.empty').count() === 1); await p.fill('.filt input', '');
  await p.evaluate(() => document.querySelector('#faq').scrollIntoView()); await p.click('.faq summary >> nth=0'); await p.waitForTimeout(300); ok(`${name}: FAQ abre`, await p.evaluate(() => document.querySelector('.faq details').open));
  // sello global y hero
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.mouse.click(vp.width / 2, vp.height / 2); await p.waitForTimeout(250); ok(`${name}: sello al hacer clic`, await p.locator('.gstamp').count() >= 1);
  await p.click('.fb >> nth=0', { force: true }); await p.waitForTimeout(500); ok(`${name}: aviso se desintegra`, await p.locator('.fb.dead').count() >= 1 && +(await p.textContent('.kcount b')) >= 1);
  await p.screenshot({ path: `${out}/${name}-hero2.png` });
  if (name === 'desktop') { for (const id of ['roadmap', 'cmp', 'opciones']) { await p.evaluate((id) => document.getElementById(id).scrollIntoView(), id); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${name}-${id}.png` }); } }
  ok(`${name}: sin errores de consola`, errs.length === 0, errs.join(' | ')); await p.close();
}
await br.close(); srv.close(); const bad = res.filter((x) => !x).length; console.log(`\n${res.length - bad}/${res.length} OK`); process.exit(bad ? 1 : 0);
