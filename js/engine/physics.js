// Axis-aligned boxes: gravity, walking and one-way platforms.
// No DOM, no canvas: tested in tests/unit/physics.test.js.

export const GRAVITY = 1900;      // units/s²
export const MAX_FALL = 1100;

/** @typedef {{ x: number, y: number, w: number, h: number }} Box */
/** @typedef {Box & { vx: number, vy: number, onGround: boolean }} Body */
/** @typedef {Box & { oneWay?: boolean }} Solid */

/** @param {Box} a @param {Box} b */
export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/**
 * Moves a body for dt seconds against solid boxes: x first, then y.
 * One-way platforms only stop a body falling onto them from above.
 * @param {Body} body
 * @param {number} dt
 * @param {Solid[]} solids
 */
export function stepBody(body, dt, solids) {
  body.vy = Math.min(MAX_FALL, body.vy + GRAVITY * dt);

  body.x += body.vx * dt;
  for (const s of solids) {
    if (s.oneWay || !overlaps(body, s)) continue;
    if (body.vx > 0) body.x = s.x - body.w;
    else if (body.vx < 0) body.x = s.x + s.w;
    body.vx = 0;
  }

  const prevBottom = body.y + body.h;
  body.y += body.vy * dt;
  body.onGround = false;
  for (const s of solids) {
    if (!overlaps(body, s)) continue;
    if (body.vy >= 0 && prevBottom <= s.y + 0.01) {
      body.y = s.y - body.h;
      body.vy = 0;
      body.onGround = true;
    } else if (!s.oneWay && body.vy < 0) {
      body.y = s.y + s.h;
      body.vy = 0;
    }
  }
  return body;
}
