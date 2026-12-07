// Keyboard, mouse and touch, turned into one small set of actions the game reads each frame.
// On phones the left half of the screen is a thumb stick that appears where the thumb lands;
// on-screen buttons hold their action while pressed.
// Lessons from real phones are built in: a new thumb takes over a stick whose "lift" got lost,
// and when the phone says no finger is on the glass, everything is let go.

/** @typedef {{ left: boolean, right: boolean, jump: boolean, jumpPressed: boolean, pausePressed: boolean }} Input */

/** @returns {Input} */
export function createInput() {
  return { left: false, right: false, jump: false, jumpPressed: false, pausePressed: false };
}

const KEYS = /** @type {const} */ ({
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
});

const STICK_DEAD = 14;   // px before the stick walks
const STICK_JUMP = 38;   // px up for a jump

/**
 * @param {Input} input
 * @param {{ canvas: HTMLCanvasElement, stickEl?: HTMLElement | null, onAction?: (name: string) => void }} opts
 * @returns {{ releaseAll: () => void }}
 */
export function bindInput(input, { canvas, stickEl = null, onAction = () => {} }) {
  addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;
    const action = KEYS[/** @type {keyof typeof KEYS} */ (e.code)];
    if (action) {
      e.preventDefault();
      if (action === 'jump' && !input.jump && !e.repeat) input.jumpPressed = true;
      input[action] = true;
    }
    if (e.repeat) return;
    if (e.code === 'KeyP' || e.code === 'Escape') input.pausePressed = true;
    if (e.code === 'Enter') onAction('enter');
    if (e.code === 'KeyM') onAction('sound');
    if (e.code === 'KeyL') onAction('lang');
  });
  addEventListener('keyup', (e) => {
    const action = KEYS[/** @type {keyof typeof KEYS} */ (e.code)];
    if (action) input[action] = false;
  });

  /** @type {{ id: number, x0: number, y0: number, jumped: boolean } | null} */
  let stick = null;
  const placeStick = (x = 0, y = 0, dx = 0, dy = 0) => {
    if (!stickEl) return;
    stickEl.classList.toggle('active', Boolean(stick));
    if (stick) {
      stickEl.style.left = `${x}px`;
      stickEl.style.top = `${y}px`;
      const knob = /** @type {HTMLElement | null} */ (stickEl.firstElementChild);
      if (knob) knob.style.transform = `translate(${dx}px, ${dy}px)`;
    }
  };
  const releaseStick = () => {
    if (!stick) return;
    input.left = input.right = false;
    if (stick.jumped) input.jump = false;
    stick = null;
    placeStick();
  };

  canvas.addEventListener('pointerdown', (e) => {
    onAction('tap');
    if (e.pointerType === 'mouse' || e.clientX > innerWidth / 2) return;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* the pointer may already be gone */ }
    releaseStick();
    stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, jumped: false };
    placeStick(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!stick || stick.id !== e.pointerId) return;
    const dx = Math.max(-60, Math.min(60, e.clientX - stick.x0));
    const dy = Math.max(-60, Math.min(60, e.clientY - stick.y0));
    input.left = dx < -STICK_DEAD;
    input.right = dx > STICK_DEAD;
    if (dy < -STICK_JUMP && !stick.jumped) {
      stick.jumped = true;
      if (!input.jump) input.jumpPressed = true;
      input.jump = true;
    } else if (dy > -STICK_JUMP * 0.5 && stick.jumped) {
      stick.jumped = false;
      input.jump = false;
    }
    placeStick(stick.x0, stick.y0, dx, dy);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, (e) => {
      if (stick && stick.id === /** @type {PointerEvent} */ (e).pointerId) releaseStick();
    });
  }
  for (const type of ['touchend', 'touchcancel']) {
    addEventListener(type, (e) => { if (/** @type {TouchEvent} */ (e).touches.length === 0) releaseStick(); }, { passive: true });
  }

  const releaseAll = () => {
    releaseStick();
    Object.assign(input, { left: false, right: false, jump: false, jumpPressed: false });
  };
  return { releaseAll };
}

/**
 * An on-screen button that holds an action while pressed.
 * @param {HTMLElement | null} el
 * @param {Input} input
 * @param {'jump' | 'left' | 'right'} action
 */
export function holdButton(el, input, action) {
  if (!el) return;
  const press = (/** @type {PointerEvent} */ e) => {
    e.preventDefault();
    if (action === 'jump' && !input.jump) input.jumpPressed = true;
    input[action] = true;
    el.classList.add('pressed');
  };
  const release = (/** @type {PointerEvent} */ e) => {
    e.preventDefault();
    input[action] = false;
    el.classList.remove('pressed');
  };
  el.addEventListener('pointerdown', press);
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(type, release);
}
