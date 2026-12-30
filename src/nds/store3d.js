// Characters the player brought in, kept on this device only (IndexedDB), and which one the game shows. The files themselves are never changed.
const KEY = 'takhta.c3d', HERO = new URL('../../assets/3d/characters/hero.glb', import.meta.url).href;
export const setting = () => { try { return { on: false, use: '', ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { on: false, use: '' }; } }, change = o => { try { localStorage.setItem(KEY, JSON.stringify({ ...setting(), ...o })); } catch { } };
const db = () => new Promise((ok, no) => { const q = indexedDB.open('takhta-c3d', 1); q.onupgradeneeded = () => q.result.createObjectStore('glb', { keyPath: 'name' }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const ask = async (mode, f) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('glb', mode), q = f(t.objectStore('glb')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
export const names = () => ask('readonly', s => s.getAllKeys()).catch(() => []), save = (name, data) => ask('readwrite', s => s.put({ name, data })), drop = name => ask('readwrite', s => s.delete(name));
/** The file with this name; '' is the hero that comes with the game. */
export async function fetchGlb(name = '') { if (name) { const o = await ask('readonly', s => s.get(name)); if (o) return o.data; throw new Error('watak tiada dalam simpanan: ' + name); } const r = await fetch(HERO); if (!r.ok) throw new Error('hero.glb tak sampai'); return r.arrayBuffer(); }
