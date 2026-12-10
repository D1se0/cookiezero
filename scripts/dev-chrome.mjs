// Abre Chromium con la extensión cargada (perfil temporal).
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const ext = path.resolve('dist/chrome'); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cz-dev-'));
spawn(process.env.CHROME || '/usr/bin/chromium', [`--user-data-dir=${dir}`, `--disable-extensions-except=${ext}`, `--load-extension=${ext}`, 'https://www.spiegel.de'], { stdio: 'inherit' });
