// Paints the game. Everything is drawn with code; when an image with the same name is listed in
// assets/manifest.json it is used instead (img('player'), img('bg-level-1'), …).

import { img } from '../engine/assets.js';
import { t } from '../engine/i18n.js';
import { WORLD_H } from '../game/level.js';

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

const COLORS = {
  skyTop: '#7ec8f0',
  skyBottom: '#d8f1ff',
  hill: '#8fcf7a',
  ground: '#6b4a2f',
  grass: '#58b33f',
  platform: '#c98a4b',
  coin: '#ffcc33',
  goal: '#e8484c',
  player: '#3b5bdb',
  ink: '#1f2430',
  paper: 'rgba(255, 255, 255, 0.92)',
};

/** @typedef {import('../game/game.js').Game} Game */

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {Game} game
 * @param {number} viewW visible world width
 */
export function render(ctx, game, viewW) {
  background(ctx, game, viewW);
  ctx.save();
  ctx.translate(-Math.round(game.camX), 0);
  world(ctx, game);
  ctx.restore();
  if (game.state !== 'title') hud(ctx, game);
  if (game.state === 'title') banner(ctx, viewW, t('title'), t('tapToStart'), game.time);
  if (game.state === 'paused') banner(ctx, viewW, t('paused'), t('resume'), game.time);
  if (game.state === 'win') banner(ctx, viewW, t('win'), t('playAgain'), game.time);
}

/** @param {CanvasRenderingContext2D} ctx @param {Game} game @param {number} viewW */
function background(ctx, game, viewW) {
  const painted = img('bg-level-1');
  if (painted) {
    const h = WORLD_H, w = (painted.width / painted.height) * h;
    const x = -((game.camX * 0.3) % w);
    for (let i = x; i < viewW; i += w) ctx.drawImage(painted, i, 0, w, h);
    return;
  }
  const g = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, viewW, WORLD_H);
  // Far hills move slower than the ground: a little depth for free.
  ctx.fillStyle = COLORS.hill;
  for (let i = -1; i < viewW / 300 + 2; i++) {
    const x = i * 300 - ((game.camX * 0.4) % 300);
    ctx.beginPath();
    ctx.ellipse(x + 150, 470, 220, 120, 0, Math.PI, 0);
    ctx.fill();
  }
}

/** @param {CanvasRenderingContext2D} ctx @param {Game} game */
function world(ctx, game) {
  for (const s of game.level.solids) {
    ctx.fillStyle = s.oneWay ? COLORS.platform : COLORS.ground;
    ctx.fillRect(s.x, s.y, s.w, s.h);
    if (!s.oneWay) {
      ctx.fillStyle = COLORS.grass;
      ctx.fillRect(s.x, s.y, s.w, 10);
    }
  }
  for (const c of game.coins) {
    if (c.taken) continue;
    const squash = Math.abs(Math.cos(game.time * 3 + c.x));
    ctx.fillStyle = COLORS.coin;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 12 * squash + 2, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const g = game.level.goal;
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(g.x, g.y, 6, g.h);
  ctx.fillStyle = COLORS.goal;
  ctx.beginPath();
  ctx.moveTo(g.x + 6, g.y);
  ctx.lineTo(g.x + 6 + 44 + Math.sin(game.time * 4) * 4, g.y + 16);
  ctx.lineTo(g.x + 6, g.y + 32);
  ctx.fill();
  player(ctx, game);
}

/** @param {CanvasRenderingContext2D} ctx @param {Game} game */
function player(ctx, game) {
  const p = game.player;
  const sprite = img('player');
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h);
  ctx.scale(p.facing, 1);
  if (sprite) {
    const h = p.h * 1.2, w = (sprite.width / sprite.height) * h;
    ctx.drawImage(sprite, -w / 2, -h, w, h);
  } else {
    const bob = p.onGround && p.vx ? Math.abs(Math.sin(game.time * 14)) * 3 : 0;
    ctx.fillStyle = COLORS.player;
    roundRect(ctx, -p.w / 2, -p.h - bob, p.w, p.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(4, -p.h + 14 - bob, 10, 10);
    ctx.fillStyle = COLORS.ink;
    ctx.fillRect(9, -p.h + 17 - bob, 5, 5);
  }
  ctx.restore();
}

/** @param {CanvasRenderingContext2D} ctx @param {Game} game */
function hud(ctx, game) {
  ctx.fillStyle = COLORS.paper;
  roundRect(ctx, 16, 16, 170, 44, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.font = `600 20px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(`${t('coins')}: ${game.score}/${game.coins.length}`, 30, 39);
}

/**
 * @param {CanvasRenderingContext2D} ctx @param {number} viewW
 * @param {string} title @param {string} sub @param {number} time
 */
function banner(ctx, viewW, title, sub, time) {
  ctx.fillStyle = 'rgba(20, 24, 40, 0.35)';
  ctx.fillRect(0, 0, viewW, WORLD_H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.font = `800 ${Math.min(56, viewW / 11)}px ${FONT}`;
  ctx.fillText(title, viewW / 2, WORLD_H / 2 - 30);
  ctx.globalAlpha = 0.6 + Math.sin(time * 3) * 0.4;
  ctx.font = `500 ${Math.min(24, viewW / 26)}px ${FONT}`;
  ctx.fillText(sub, viewW / 2, WORLD_H / 2 + 34);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x @param {number} y @param {number} w @param {number} h @param {number} r
 */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
