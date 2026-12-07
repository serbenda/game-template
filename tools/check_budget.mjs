// Fails when what a player downloads before the game can start grows past the budget in
// package.json ("budget": { "initialKB": … }). Counts index.html, style.css, every module under
// js/, the icons the page links, and every image in assets/manifest.json except those that load
// later (LOAD_LATER in js/engine/assets.js).
//   node tools/check_budget.mjs

import { readFileSync, statSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOAD_LATER } from '../js/engine/assets.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const budgetKB = pkg.budget?.initialKB ?? 3000;

const size = (rel) => { try { return statSync(join(ROOT, rel)).size; } catch { return 0; } };
const walk = (dir) => readdirSync(join(ROOT, dir), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

const files = ['index.html', 'style.css', 'icons/icon.svg', 'icons/icon-180.png', ...walk('js')];
const manifest = JSON.parse(readFileSync(join(ROOT, 'assets/manifest.json'), 'utf8'));
for (const [name, file] of Object.entries(manifest)) if (!LOAD_LATER.test(name)) files.push(join('assets', file));

const rows = files.map((f) => [f, size(f)]).sort((a, b) => b[1] - a[1]);
const totalKB = rows.reduce((s, [, b]) => s + b, 0) / 1024;
console.log(`Initial download: ${totalKB.toFixed(0)} KB of ${budgetKB} KB`);
for (const [f, b] of rows.slice(0, 5)) console.log(`  ${(b / 1024).toFixed(0).padStart(6)} KB  ${f}`);
if (totalKB > budgetKB) {
  console.error('Over budget: load more images later (LOAD_LATER) or make them smaller.');
  process.exit(1);
}
