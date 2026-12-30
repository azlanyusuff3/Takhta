// Local server: npm start [port]. `overlay` lets tests swap in files without touching the repo.
import http from 'node:http'; import fs from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
export function serve(port = 0, { root = ROOT, overlay = {} } = {}) {
  const s = http.createServer(async (q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = overlay[p] || path.join(root, p);
    try { if (!overlay[p] && !path.resolve(f).startsWith(root + path.sep)) throw 0; const b = await fs.readFile(f); r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(b); } catch { r.writeHead(404); r.end('Not found'); }
  }); return new Promise(ok => s.listen(port, () => ok({ url: `http://localhost:${s.address().port}/`, close: () => { s.closeAllConnections(); s.close(); } })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log('TAKHTA at', (await serve(+process.argv[2] || 8080)).url);
