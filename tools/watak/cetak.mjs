// node tools/watak/cetak.mjs [nama ...]: prints the people of tools/watak/studio.html into assets/iso and writes src/nds/watak.js.
// Everybody is one recipe in that file (ORANG). Open it in a browser to see and change them. Without names all are printed.
import fs from 'node:fs/promises'; import path from 'node:path'; import { chromium } from '../pw.mjs'; import { ROOT } from '../serve.mjs';
const OUT = path.join(ROOT, 'assets/iso'), Q = 2.5, CELL = [64, 84, 78], FIGHT = [136, 134, 54, 116], STEPS = { kau: 8, teo: 8, nessa: 8 }, PARTY = ['kau', 'teo', 'nessa'], FOES = { krik: 'goblin', kok: 'pelontar' };
const only = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 400, height: 300 } });
p.on('pageerror', e => { console.error(e); process.exitCode = 1; }); await p.goto('file://' + path.join(ROOT, 'tools/watak/studio.html'));
// The houses are soft gouache: people are toned down a little to belong to them.
await p.evaluate(() => { globalThis.tone = async (src, q = .9) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.filter = 'saturate(.84) brightness(.97) sepia(.06)'; g.drawImage(i, 0, 0); return c.toDataURL('image/webp', q); }; });
const ids = await p.evaluate(() => Object.keys(ORANG)), put = (n, d) => fs.writeFile(path.join(OUT, n + '.webp'), Buffer.from(d.split(',')[1], 'base64')), px = a => a.map(v => Math.round(v * Q)), faces = [], fights = {}, sheet = {};
for (const id of ids) {
  const party = PARTY.includes(id), steps = STEPS[id] || 6, [w, h, fy] = px(CELL); sheet[id] = [steps, party ? 1 : 0]; await p.evaluate(k => { studio = open_(k); }, id); faces.push(await p.evaluate(() => studio.wajah(180))); if (only.length && !only.includes(id)) continue;
  await put('orang-' + id, await p.evaluate(async o => tone(studio.cetak(o)), { w, h, fx: w / 2, fy, steps, run: party, full: party }));
  if (party || FOES[id]) { const [w, h, fx, fy] = px(FIGHT), r = await p.evaluate(async o => { const q = studio.lawan(o); return [q.names, await tone(q.png, .92)]; }, { w, h, fx: party ? fx : w - fx, fy, pusing: party ? -.25 : .25, per: .94, goblin: !party }); await put('tarung-' + (FOES[id] || id), r[1]); fights[FOES[id] || id] = r[0]; }
  console.log(id);
}
await put('muka', await p.evaluate(async l => { const c = document.createElement('canvas'); c.width = 180 * 8; c.height = 180 * Math.ceil(l.length / 8); const g = c.getContext('2d'); for (let i = 0; i < l.length; i++) { const q = new Image(); q.src = l[i]; await q.decode(); g.drawImage(q, i % 8 * 180, (i >> 3) * 180); } return tone(c.toDataURL()); }, faces));
if (!only.length) await fs.writeFile(path.join(ROOT, 'src/nds/watak.js'), `// Written by tools/watak/cetak.mjs. sheet: id -> [steps in a walk, 1 when all four ways and running are drawn]. fight: names of the poses, eight in a row.\nexport const WATAK = ${JSON.stringify({ cell: CELL, arena: FIGHT, sheet, fight: fights })};\n`);
await b.close();
