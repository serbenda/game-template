// Keeps phones on the newest version. tools/stamp_versions.py writes one fingerprint for the
// whole game into build.json and <meta name="build">. On start and whenever the page comes back
// to the front, the two are compared; if the server has a newer build, the page reloads itself
// (index.html cannot carry a ?v=, so a phone could otherwise keep an old one for days).

const mine = document.querySelector('meta[name="build"]')?.getAttribute('content') || '';
let newer = false;
let lastTouch = 0;
addEventListener('pointerdown', () => { lastTouch = performance.now(); }, { capture: true, passive: true });

export async function checkBuild() {
  if (!mine || location.protocol === 'file:') return;
  try {
    const res = await fetch(`build.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const { build } = await res.json();
    if (build && build !== mine) newer = true;
  } catch { /* offline: keep playing */ }
}

/** Reloads when a newer build is waiting, but never in the middle of a touch. */
export function reloadIfNewer() {
  if (newer && performance.now() - lastTouch > 4000) location.reload();
}
