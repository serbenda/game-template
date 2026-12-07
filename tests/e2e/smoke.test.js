// Plays the game in a real browser, on a computer and on phones held both ways:
// it loads without errors or missing files, starts, moves, pauses and resumes.
// Screenshots go to test-results/ (kept by CI as an artifact).
//   npm run test:e2e          (needs: npx playwright install chromium)
// CHROME_PATH=/path/to/chrome uses an installed browser instead.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const PORT = 8123;
const URL = `http://127.0.0.1:${PORT}/?debug`;
const SHOTS = 'test-results';
let server, browser;

before(async () => {
  mkdirSync(SHOTS, { recursive: true });
  server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(URL)).ok) break; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
});

after(async () => {
  await browser?.close();
  server?.kill();
});

const DEVICES = [
  { name: 'desktop', viewport: { width: 1280, height: 720 } },
  { name: 'phone-landscape', viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true },
  { name: 'phone-portrait', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

for (const device of DEVICES) {
  test(`plays on ${device.name}`, async () => {
    const { name, ...options } = device;
    const context = await browser.newContext({ ...options, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', (e) => problems.push(`error: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`); });

    await page.goto(URL);
    await page.waitForFunction(() => window['__game']?.state === 'title');
    await page.screenshot({ path: `${SHOTS}/${name}-title.png` });

    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window['__game'].state === 'playing');
    const x0 = await page.evaluate(() => window['__game'].player.x);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(600);
    await page.keyboard.up('ArrowRight');
    const x1 = await page.evaluate(() => window['__game'].player.x);
    assert.ok(x1 > x0 + 50, `the player walks (${x0} → ${x1})`);

    if (options.hasTouch) {
      // The jump button must receive the touch: nothing may sit on top of it.
      const onTop = await page.evaluate(() => {
        const b = document.getElementById('btn-jump').getBoundingClientRect();
        return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.id;
      });
      assert.equal(onTop, 'btn-jump');
    }
    await page.screenshot({ path: `${SHOTS}/${name}-playing.png` });

    await page.keyboard.press('KeyP');
    await page.waitForFunction(() => window['__game'].state === 'paused', null, { timeout: 2000 });
    await page.keyboard.press('KeyP');
    await page.waitForFunction(() => window['__game'].state === 'playing', null, { timeout: 2000 });

    assert.deepEqual(problems, []);
    await context.close();
  });
}
