// npm run build: writes precache.js (committed, so the repo root runs as it is)
// and dist/ (only what players need: no source art, tools or docs).
// `--check` fails if precache.js is out of date.
import fs from 'node:fs/promises'; import path from 'node:path'; import crypto from 'node:crypto'; import { ROOT } from './serve.mjs';
const walk = async d => (await Promise.all((await fs.readdir(path.join(ROOT, d), { withFileTypes: true })).map(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]))).flat();
// The game is what index.html can reach: its modules, its styles, its own art and the few pictures it borrows. The first game rests in arkib/ and is neither offered nor kept offline.
const read = f => fs.readFile(path.join(ROOT, f), 'utf8'), seen = new Set(), follow = async f => { if (seen.has(f)) return; seen.add(f); const t = await read(f), at = m => path.posix.join(path.posix.dirname(f), m); for (const [, m] of t.matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+\.js)'/g)) await follow(at(m)); };
await follow('src/nds/main.js'); const { BORROWED } = await import('../src/nds/manifest.js'), { SPRITES } = await import('../src/data/manifest.js'), named = [...(await read('nds.css') + await read('index.html') + await read('src/nds/main.js')).matchAll(/assets\/[\w./-]+\.\w+/g)].map(m => m[0]);
// The 3D character trial is loaded only when somebody switches it on: shipped in dist/, not in the first offline copy. The service worker keeps it once used, under this version.
const later = ['uji3d.html', 'uji3d.css', ...await walk('src/c3d'), 'src/vendor/three-c3d.js', ...await walk('assets/3d')].sort();
const files = [...new Set(['nds.css', 'nds.html', 'index.html', 'manifest.webmanifest', 'sw.js', ...seen, ...named, ...await walk('assets/icons'), ...await walk('assets/nds'), ...BORROWED.map(n => `assets/art/${SPRITES[n].art}.webp`)])].filter(f => !path.basename(f).startsWith('.') && !later.includes(f)).sort();
const hash = crypto.createHash('sha256'); for (const f of [...files, ...later]) hash.update(f).update(await fs.readFile(path.join(ROOT, f)));
const text = `// Written by npm run build. Do not edit.\nself.TAKHTA_PRECACHE = ${JSON.stringify({ version: hash.digest('hex').slice(0, 12), files: ['./', ...files.filter(f => f !== 'sw.js')] }, null, 1)};\n`, out = path.join(ROOT, 'precache.js');
if (process.argv.includes('--check')) { if (await fs.readFile(out, 'utf8').catch(() => '') !== text) { console.error('precache.js is out of date: run npm run build'); process.exit(1); } console.log('precache.js is current'); process.exit(); }
// Every release that changes the game must carry its own number, so a player can tell which one they have.
const v = (await fs.readFile(path.join(ROOT, 'src/version.js'), 'utf8')).match(/'([\d.]+)'/)[1], { execSync } = await import('node:child_process');
try { const was = f => execSync('git show HEAD:' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); if (was('src/version.js').includes(`'${v}'`) && was('precache.js') !== text) console.warn(`NOTE: the game changed but is still ${v}. Raise src/version.js before pushing.`); } catch { }
await fs.writeFile(out, text); await fs.rm(path.join(ROOT, 'dist'), { recursive: true, force: true }); let size = 0;
for (const f of [...files, ...later, 'precache.js']) { const to = path.join(ROOT, 'dist', f); await fs.mkdir(path.dirname(to), { recursive: true }); await fs.copyFile(path.join(ROOT, f), to); size += (await fs.stat(to)).size; }
console.log(files.length + later.length + 1, 'files,', (size / 1024).toFixed(0), 'KB in dist/');
