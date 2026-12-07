// Start-up: canvas size, the frame loop, and wiring input, sound, language and updates together.
// The world is always WORLD_H units tall; its width follows the screen's shape.

import { loadAssets } from './engine/assets.js';
import { initAudio, isMuted, setMuted, setHidden } from './engine/audio.js';
import { applyToPage, toggleLang } from './engine/i18n.js';
import { createInput, bindInput, holdButton } from './engine/input.js';
import { checkBuild, reloadIfNewer } from './engine/update.js';
import { createGame, startGame, togglePause, update } from './game/game.js';
import { WORLD_H } from './game/level.js';
import { render } from './render/draw.js';

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('game'));
const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
const game = createGame();
const input = createInput();

// ?debug exposes the game to the console and to the end-to-end tests.
if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __game: game });

// Phones held upright would show a sliver of the world if it filled the height, so the world
// keeps at least MIN_VIEW_W units across and sits in a band in the middle of the screen.
const MIN_VIEW_W = 640;
let scale = 1, viewW = 960, offY = 0;
function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  scale = Math.min(canvas.height / WORLD_H, canvas.width / MIN_VIEW_W);
  viewW = canvas.width / scale;
  offY = Math.round((canvas.height - WORLD_H * scale) / 2);
  document.body.dataset.upright = offY > 0 ? 'yes' : 'no';
}
addEventListener('resize', resize);
resize();

const soundBtn = document.getElementById('btn-sound');
const showSound = () => { if (soundBtn) soundBtn.textContent = isMuted() ? '🔇' : '🔊'; };
const toggleSound = () => { initAudio(); setMuted(!isMuted()); showSound(); };

function startOrResume() {
  initAudio();
  if (game.state === 'title' || (game.state === 'win' && game.stateTime > 0.8)) startGame(game);
  else if (game.state === 'paused') togglePause(game);
}

const controls = bindInput(input, {
  canvas,
  stickEl: document.getElementById('stick'),
  onAction: (name) => {
    if (name === 'tap' || name === 'enter') startOrResume();
    if (name === 'sound') toggleSound();
    if (name === 'lang') toggleLang();
  },
});
holdButton(document.getElementById('btn-jump'), input, 'jump');
soundBtn?.addEventListener('click', toggleSound);
document.getElementById('btn-lang')?.addEventListener('click', toggleLang);
document.getElementById('btn-pause')?.addEventListener('click', () => togglePause(game));

addEventListener('visibilitychange', () => {
  setHidden(document.hidden);
  if (document.hidden) {
    controls.releaseAll();
    if (game.state === 'playing') togglePause(game);
  } else {
    checkBuild();
  }
});
checkBuild();
setInterval(reloadIfNewer, 2000);

let last = performance.now();
function frame(now) {
  const dt = Math.min(1 / 30, (now - last) / 1000);
  last = now;
  update(game, input, dt, viewW);
  document.body.dataset.state = game.state;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (offY) ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, 0, offY);
  render(ctx, game, viewW);
  requestAnimationFrame(frame);
}

applyToPage();
showSound();
loadAssets().finally(() => requestAnimationFrame(frame));
