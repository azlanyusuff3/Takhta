import { pack, unpack } from './schema.js';
import { readClock } from '../core/clock.js';

export const SLOTS = ['auto', '1', '2', '3', '4', '5'];
const DB = 'takhta', STORE = 'saves';

/** Browser storage. Tests pass a Map-backed stand-in with the same two methods. */
export function idbStore() {
  let db; const open = () => db ||= new Promise((ok, bad) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; bad(r.error); }; });
  const done = t => new Promise((ok, bad) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => bad(t.error || new Error('storage')); });
  return {
    async get(k) { const t = (await open()).transaction(STORE), r = t.objectStore(STORE).get(k); await done(t); return r.result; },
    /** All keys land together or not at all. */
    async put(entries) { const t = (await open()).transaction(STORE, 'readwrite', { durability: 'strict' }), s = t.objectStore(STORE); for (const [k, v] of entries) s.put(v, k); await done(t); },
  };
}

export class Saves {
  constructor(store) { this.store = store; this.queue = Promise.resolve(); }
  /** Saves run one after another. The text is fixed now, so later play cannot leak in. */
  write(slot, world) { const text = pack(world); unpack(text); return this.keep(slot, text); }
  keep(slot, text) {
    if (!SLOTS.includes(slot)) throw new Error('slot'); unpack(text);
    const job = this.queue.then(async () => {
      const old = await this.store.get(slot), put = [[slot, text]];
      if (old && old !== text) {
        let sound = true; try { unpack(old); } catch { sound = false; }
        // A save we cannot open is moved aside for export, never overwritten.
        put.push([sound ? slot + '.backup' : `${slot}.unreadable.${Date.now()}`, old]);
        if (!sound) put.push([slot + '.unreadable', old]);
      }
      await this.store.put(put);
    });
    this.queue = job.catch(() => { }); return job;
  }
  raw(slot, backup = false) { return this.store.get(slot + (backup ? '.backup' : '')); }
  async read(slot, backup = false) { const t = await this.raw(slot, backup); return t === undefined ? null : unpack(t); }
  /** One line per slot for the menu. A damaged slot is listed, with its reason. */
  async list() {
    const line = async (slot, backup) => {
      const t = await this.raw(slot, backup); if (t === undefined) return null;
      try { const { world, savedAt } = unpack(t); return { id: world.id, name: world.name, savedAt, ...readClock(world.clock.tick) }; } catch (e) { return { bad: e.code || 'damaged' }; }
    };
    return Promise.all(SLOTS.map(async slot => ({ slot, main: await line(slot, false), backup: await line(slot, true), aside: (await this.store.get(slot + '.unreadable')) !== undefined })));
  }
}
