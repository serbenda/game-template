// Images listed in assets/manifest.json ({ "name": "folder/file.png" }).
// Every image is optional: when one is missing, the game draws that thing with code.
// Each file is asked for with ?v=<fingerprint> (assets/versions.json, written by
// tools/stamp_versions.py), so a changed picture is downloaded again instead of read from cache.

/** @type {Record<string, HTMLImageElement>} */
const images = {};
/** @type {Record<string, (priority?: 'high' | 'low' | 'auto') => Promise<void>>} */
const loaders = {};
/** @type {Record<string, string>} */
let versions = {};
const asked = new Set();

/** Images whose name matches load after the game has started (big, or only needed later). */
export const LOAD_LATER = /^(bg-level-[2-9]|scene-)/;

const FILE = /^[a-z]+\/[a-z0-9-]+\.(png|jpg|webp)$/;

/** @param {string} file path inside assets/ */
export function hasAsset(file) {
  return Boolean(versions[file]);
}

/** @param {string} file path inside assets/ */
export function assetUrl(file) {
  const v = versions[file];
  return v && /^[0-9a-f]+$/.test(v) ? `assets/${file}?v=${v}` : `assets/${file}`;
}

/** @param {string} url */
async function readJson(url) {
  try {
    const res = await fetch(url, { cache: 'no-cache' });
    return res.ok ? await res.json() : {};
  } catch {
    return {};
  }
}

/**
 * Loads what is needed to start playing; the rest keeps loading in the background.
 * @returns {Promise<void>}
 */
export async function loadAssets() {
  const manifest = await readJson('assets/manifest.json');
  versions = await readJson('assets/versions.json');
  /** @param {string} name @param {string} file */
  const load = (name, file) => (priority = 'auto') => /** @type {Promise<void>} */ (new Promise((resolve) => {
    if (typeof file !== 'string' || !FILE.test(file)) { resolve(); return; }
    const im = new Image();
    // @ts-ignore: fetchPriority is not in every DOM typing yet.
    im.fetchPriority = priority;
    im.onload = () => { images[name] = im; resolve(); };
    im.onerror = () => resolve();
    im.src = assetUrl(file);
  }));
  const names = Object.keys(manifest);
  for (const n of names) loaders[n] = load(n, manifest[n]);
  await Promise.all(names.filter((n) => !LOAD_LATER.test(n)).map((n) => loaders[n]()));
  (async () => {
    for (const n of names.filter((x) => LOAD_LATER.test(x))) if (!images[n]) await loaders[n]('low');
  })();
}

/** Is there an image with this name (loaded or not)? @param {string} name */
export function listed(name) {
  return Boolean(loaders[name]);
}

/** Asks for an image now, ahead of the background queue. @param {string} name */
export function want(name) {
  if (images[name] || !loaders[name] || asked.has(name)) return;
  asked.add(name);
  loaders[name]('high').then(() => asked.delete(name));
}

/** @param {string} name @returns {HTMLImageElement | null} */
export function img(name) {
  return images[name] || null;
}
