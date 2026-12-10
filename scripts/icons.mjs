// Genera los iconos PNG (activo/inactivo) a partir del SVG del logo. Uso: node scripts/icons.mjs
import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path';
const svg = (a, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="SIZE" height="SIZE"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><mask id="m"><rect width="128" height="128" fill="#fff"/><circle cx="90" cy="44" r="11" fill="#000"/></mask></defs>
<path d="M64 6 L114 25 V60 C114 91 93 114 64 124 C35 114 14 91 14 60 V25 Z" fill="url(#g)"/>
<g mask="url(#m)"><circle cx="63" cy="68" r="31" fill="#fff"/></g><circle cx="52" cy="62" r="4.6" fill="${b}"/><circle cx="72" cy="80" r="4.6" fill="${b}"/><circle cx="56" cy="82" r="3.6" fill="${b}"/><circle cx="74" cy="60" r="3.2" fill="${b}"/></svg>`;
const out = 'src/icons'; fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/logo.svg`, svg('#34d399', '#0ea5e9').replace(/SIZE/g, '128'));
const br = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true }); const p = await br.newPage();
for (const [name, a, b] of [['on', '#34d399', '#0ea5e9'], ['off', '#cbd5e1', '#64748b']]) for (const s of [16, 32, 48, 128]) {
  await p.setViewportSize({ width: s, height: s }); await p.setContent(`<body style="margin:0;background:transparent">${svg(a, b).replace(/SIZE/g, s)}</body>`);
  await p.screenshot({ path: `${out}/${name}-${s}.png`, omitBackground: true, clip: { x: 0, y: 0, width: s, height: s } });
}
await br.close(); console.log(fs.readdirSync(out).join(' '));
