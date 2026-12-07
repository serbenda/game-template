import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepBody, overlaps } from '../../js/engine/physics.js';

const body = (x, y, vx = 0, vy = 0) => ({ x, y, w: 40, h: 56, vx, vy, onGround: false });
const floor = { x: 0, y: 460, w: 1000, h: 80 };

test('a body falls and lands on the floor', () => {
  const b = body(100, 300);
  for (let i = 0; i < 120; i++) stepBody(b, 1 / 60, [floor]);
  assert.equal(b.onGround, true);
  assert.equal(b.y + b.h, floor.y);
});

test('a wall stops a body walking into it', () => {
  const wall = { x: 300, y: 300, w: 40, h: 160 };
  const b = body(200, 404, 600);
  for (let i = 0; i < 30; i++) { b.vx = 600; stepBody(b, 1 / 60, [floor, wall]); }
  assert.ok(b.x + b.w <= wall.x + 0.001);
});

test('a one-way platform lets a body jump up through it and land on top', () => {
  const ledge = { x: 0, y: 300, w: 400, h: 18, oneWay: true };
  const b = body(100, 404, 0, -900);
  let wasAbove = false;
  for (let i = 0; i < 120; i++) {
    stepBody(b, 1 / 60, [floor, ledge]);
    if (b.y + b.h < ledge.y) wasAbove = true;
  }
  assert.ok(wasAbove, 'went up through the platform');
  assert.equal(b.y + b.h, ledge.y);
});

test('overlaps is strict at the edges', () => {
  assert.equal(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 }), false);
  assert.equal(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 9, y: 9, w: 10, h: 10 }), true);
});
