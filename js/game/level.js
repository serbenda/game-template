// The example level. A level is plain data, so it can be checked in tests without a browser.
// Units: the world is WORLD_H tall; x grows to the right, y grows downwards.

export const WORLD_H = 540;

/** @typedef {import('../engine/physics.js').Solid} Solid */
/**
 * @typedef {{
 *   width: number,
 *   start: { x: number, y: number },
 *   solids: Solid[],
 *   coins: { x: number, y: number }[],
 *   goal: { x: number, y: number, w: number, h: number },
 * }} Level
 */

/** @type {Level} */
export const LEVEL_1 = {
  width: 2400,
  start: { x: 80, y: 380 },
  solids: [
    { x: 0, y: 460, w: 700, h: 80 },
    { x: 820, y: 460, w: 600, h: 80 },
    { x: 1560, y: 460, w: 840, h: 80 },
    { x: 380, y: 350, w: 160, h: 18, oneWay: true },
    { x: 1000, y: 330, w: 180, h: 18, oneWay: true },
    { x: 1250, y: 240, w: 160, h: 18, oneWay: true },
    { x: 1700, y: 360, w: 60, h: 100 },
  ],
  coins: [
    { x: 460, y: 310 }, { x: 760, y: 400 }, { x: 1090, y: 290 },
    { x: 1330, y: 200 }, { x: 1490, y: 400 }, { x: 1900, y: 410 },
  ],
  goal: { x: 2250, y: 360, w: 60, h: 100 },
};
