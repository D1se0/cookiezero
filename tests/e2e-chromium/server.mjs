import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve(import.meta.dirname, '../fixtures');
export function startServers(ports = [4101, 4102]) {
  return Promise.all(ports.map((p) => new Promise((res) => { const s = http.createServer((q, r) => {
    const f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\//, '') || 'index.html');
    if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end('nf'); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(p, '127.0.0.1', () => res(s)); })));
}
