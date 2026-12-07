// Game state and rules. Nothing here touches the DOM: main.js feeds it input and time,
// render/draw.js paints whatever state it is in.
//
// States:  title ─► playing ⇄ paused
//                     └─► win ─► title

import { stepBody, overlaps } from '../engine/physics.js';
import { play } from '../engine/audio.js';
import { LEVEL_1, WORLD_H } from './level.js';

const WALK = 300;           // units/s
const JUMP = 820;           // units/s, upwards
const COYOTE = 0.1;         // s: a jump still works just after walking off an edge
const PLAYER = { w: 40, h: 56 };

/** @typedef {import('../engine/input.js').Input} Input */
/** @typedef {'title' | 'playing' | 'paused' | 'win'} State */

export function createGame(level = LEVEL_1) {
  return {
    /** @type {State} */
    state: 'title',
    stateTime: 0,
    time: 0,
    level,
    player: { x: level.start.x, y: level.start.y, ...PLAYER, vx: 0, vy: 0, onGround: false, air: 0, facing: 1 },
    coins: level.coins.map((c) => ({ ...c, taken: false })),
    score: 0,
    camX: 0,
  };
}

/** @typedef {ReturnType<typeof createGame>} Game */

/** @param {Game} game @param {State} state */
export function setState(game, state) {
  game.state = state;
  game.stateTime = 0;
}

/** @param {Game} game */
export function startGame(game) {
  const fresh = createGame(game.level);
  Object.assign(game, fresh);
  setState(game, 'playing');
  play('start');
}

/** @param {Game} game */
export function togglePause(game) {
  if (game.state === 'playing') setState(game, 'paused');
  else if (game.state === 'paused') setState(game, 'playing');
}

/**
 * Advances the game by dt seconds.
 * @param {Game} game
 * @param {Input} input
 * @param {number} dt
 * @param {number} viewW width of the visible world, for the camera
 */
export function update(game, input, dt, viewW) {
  game.time += dt;
  game.stateTime += dt;
  if (input.pausePressed) { togglePause(game); input.pausePressed = false; }
  if (game.state !== 'playing') { input.jumpPressed = false; return; }

  const p = game.player;
  p.vx = (input.right ? WALK : 0) - (input.left ? WALK : 0);
  if (p.vx) p.facing = Math.sign(p.vx);
  p.air = p.onGround ? 0 : p.air + dt;
  if (input.jumpPressed && p.air < COYOTE) {
    p.vy = -JUMP;
    p.air = COYOTE;
    play('jump');
  }
  // Let go early for a short hop.
  if (!input.jump && p.vy < -JUMP * 0.4) p.vy = -JUMP * 0.4;
  input.jumpPressed = false;

  stepBody(p, dt, game.level.solids);
  p.x = Math.max(0, Math.min(game.level.width - p.w, p.x));

  // Fell off the page: back to the start, coins kept.
  if (p.y > WORLD_H + 200) Object.assign(p, { x: game.level.start.x, y: game.level.start.y, vx: 0, vy: 0 });

  for (const c of game.coins) {
    if (!c.taken && overlaps(p, { x: c.x - 14, y: c.y - 14, w: 28, h: 28 })) {
      c.taken = true;
      game.score += 1;
      play('coin');
    }
  }
  if (overlaps(p, game.level.goal)) {
    setState(game, 'win');
    play('win');
  }

  const target = p.x + p.w / 2 - viewW / 2;
  game.camX = Math.max(0, Math.min(game.level.width - viewW, game.camX + (target - game.camX) * Math.min(1, dt * 6)));
}
