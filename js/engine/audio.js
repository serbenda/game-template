// Sound made with the Web Audio API: no audio files needed to start.
// Browsers only allow sound after a tap or a key, so initAudio() is called from one.

/** @type {AudioContext | null} */
let ac = null;
/** @type {GainNode} */
let master;
let muted = false;
try { muted = localStorage.getItem('game-muted') === '1'; } catch { /* storage may be blocked */ }

export function isMuted() { return muted; }

/** @param {boolean} value */
export function setMuted(value) {
  muted = value;
  try { localStorage.setItem('game-muted', value ? '1' : '0'); } catch { /* not kept */ }
  if (ac) master.gain.setTargetAtTime(muted ? 0 : 0.8, ac.currentTime, 0.05);
}

export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  // @ts-ignore: Safari before 14.1
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  ac = new Ctx();
  master = ac.createGain();
  master.gain.value = muted ? 0 : 0.8;
  master.connect(ac.destination);
}

/** The page went to the background: silence; back again: carry on. @param {boolean} hidden */
export function setHidden(hidden) {
  if (!ac) return;
  if (hidden && ac.state === 'running') ac.suspend();
  else if (!hidden && ac.state === 'suspended') ac.resume().catch(() => {});
}

/** Short synth effects: [frequency from, frequency to, seconds, wave]. */
const SOUNDS = {
  jump: [420, 760, 0.14, 'square'],
  coin: [880, 1320, 0.12, 'triangle'],
  win: [523, 1046, 0.6, 'triangle'],
  start: [330, 660, 0.25, 'sine'],
};

/** @param {keyof typeof SOUNDS} name */
export function play(name) {
  if (!ac || muted || ac.state !== 'running') return;
  const [f0, f1, dur, type] = /** @type {[number, number, number, OscillatorType]} */ (SOUNDS[name]);
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
  gain.gain.setValueAtTime(0.25, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}
