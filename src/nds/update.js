// Offline copy and new versions. A new version is fetched in the background and taken up only on the title screen or when the player asks.
let reg = null, going = false, asked = false; const sw = navigator.serviceWorker;
const take = w => { if (!going) { going = true; w.postMessage('activate'); } };
/** calm: whether a reload now would disturb nobody. */
export async function watch(calm) {
  if (!sw) return; const had = !!sw.controller; let done = false; sw.addEventListener('controllerchange', () => { if (!done && (asked || had && calm())) { done = true; location.reload(); } });
  try {
    reg = await sw.register(new URL('../../sw.js', import.meta.url), { updateViaCache: 'none' }); const see = () => { if (reg.waiting && sw.controller && calm()) take(reg.waiting); };
    see(); reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', see)); addEventListener('takhta-title', see);
  } catch (e) { console.warn('Offline copy unavailable', e); }
}
/** 'new' (the page is about to reload), 'same' or 'fail'. */
export async function check() {
  if (!reg || navigator.onLine === false) return 'fail'; try {
    await reg.update(); const s = reg.installing; if (s) await new Promise((ok, bad) => { const see = () => s.state === 'installed' || s.state === 'activated' ? ok() : s.state === 'redundant' && bad(new Error('install failed')); s.addEventListener('statechange', see); see(); });
    if (reg.waiting) { asked = true; take(reg.waiting); return 'new'; } return 'same';
  } catch (e) { console.warn('Version check failed', e); return 'fail'; }
}
