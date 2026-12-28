// Adventure and Kingdom are two cameras and two sets of controls over one world.
// Switching saves one camera and restores the other. It touches nothing else.
export const VIEWS = {
  adventure: { zoom: [.35, 1.8], start: .85, allowed: () => true },
  // Opens in batch 08, once the player's person holds land.
  kingdom: { zoom: [.12, .9], start: .3, allowed: w => Object.values(w.land).some(l => l.owner === w.player.person) },
};
export function switchView(world, mode, camera) {
  if (!VIEWS[mode] || !VIEWS[mode].allowed(world)) return false;
  world.views.bookmarks[world.views.mode] = camera.bookmark(); world.views.mode = mode;
  camera.restore(world.views.bookmarks[mode] || { ...camera.bookmark(), zoom: VIEWS[mode].start, follow: false }, VIEWS[mode].zoom); return true;
}
