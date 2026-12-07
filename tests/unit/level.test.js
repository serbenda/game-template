// Every level must be finishable: the player starts above ground, coins and the goal are inside
// the page, and the goal stands on something.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL_1, WORLD_H } from '../../js/game/level.js';
import { createGame, startGame, update } from '../../js/game/game.js';
import { createInput } from '../../js/engine/input.js';

test('level data is inside the page', () => {
  const { width, start, coins, goal, solids } = LEVEL_1;
  assert.ok(start.x >= 0 && start.x < width && start.y < WORLD_H);
  for (const c of coins) assert.ok(c.x > 0 && c.x < width && c.y > 0 && c.y < WORLD_H, `coin at ${c.x}`);
  assert.ok(goal.x + goal.w <= width);
  assert.ok(solids.some((s) => s.y === goal.y + goal.h && s.x <= goal.x && s.x + s.w >= goal.x + goal.w), 'goal stands on ground');
});

test('holding right and jumping reaches the goal', () => {
  const game = createGame();
  startGame(game);
  const input = createInput();
  input.right = true;
  for (let i = 0; i < 60 * 30 && game.state === 'playing'; i++) {
    // Jump whenever on the ground: enough to clear every gap in the example level.
    if (game.player.onGround && i % 20 === 0) { input.jumpPressed = true; input.jump = true; }
    if (i % 20 === 15) input.jump = false;
    update(game, input, 1 / 60, 960);
  }
  assert.equal(game.state, 'win');
});
