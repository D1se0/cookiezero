import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import AdmZip from 'adm-zip';

const targets = process.argv[2] ? [process.argv[2]] : ['chrome', 'firefox'];
const root = path.resolve(import.meta.dirname, '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));

const entries = {
  'content/early': 'src/content/early.ts',
  'content/main-world': 'src/content/main-world.ts',
  'content/index': 'src/content/index.ts',
  'background/background': 'src/background/background.ts',
  'popup/popup': 'src/popup/popup.ts',
  'welcome/welcome': 'src/popup/welcome.ts',
};

for (const t of targets) {
  const out = path.join(root, 'dist', t);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  await build({
    entryPoints: Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, path.join(root, v)])),
    outdir: out, bundle: true, format: 'iife', target: 'es2022', minify: false,
    define: { __BROWSER__: JSON.stringify(t), __DEBUG__: JSON.stringify(!!process.env.CZ_DEBUG) }, logLevel: 'warning',
  });
  // Chrome MV3 service worker module: iife también vale (no usa import).
  const manifest = { ...read('src/manifest.base.json'), ...read(`src/manifest.${t}.json`) };
  if (t === 'chrome') delete manifest.background.type;
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
  fs.cpSync(path.join(root, 'src/icons'), path.join(out, 'icons'), { recursive: true });
  for (const f of ['popup/popup.html', 'popup/popup.css', 'popup/welcome.html', 'popup/welcome.css']) {
    const src = path.join(root, 'src', f);
    if (fs.existsSync(src)) {
      const dst = f === 'popup/welcome.html' ? path.join(out, 'welcome/welcome.html') : path.join(out, f);
      fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst);
    }
  }
  const zip = new AdmZip(); zip.addLocalFolder(out);
  const ext = t === 'firefox' ? 'xpi' : 'zip';
  zip.writeZip(path.join(root, `cookiezero-${t}.${ext}`));
  if (t === 'firefox') zip.writeZip(path.join(root, 'cookiezero-firefox.zip'));
  console.log(`built ${t} -> dist/${t}`);
}
