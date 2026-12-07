// Spanish and English. The language follows the browser the first time and is remembered.
// HTML elements with data-i18n="key" get their text from here; the game uses t('key').

const TEXT = {
  es: {
    title: 'Mi juego',
    tapToStart: 'Toca o pulsa Intro para empezar',
    paused: 'Pausa',
    resume: 'Seguir',
    restart: 'Empezar otra vez',
    win: '¡Lo has conseguido!',
    playAgain: 'Toca para jugar otra vez',
    coins: 'Monedas',
    sound: 'Sonido',
    language: 'English',
  },
  en: {
    title: 'My game',
    tapToStart: 'Tap or press Enter to start',
    paused: 'Paused',
    resume: 'Resume',
    restart: 'Start again',
    win: 'You did it!',
    playAgain: 'Tap to play again',
    coins: 'Coins',
    sound: 'Sound',
    language: 'Español',
  },
};

/** @typedef {keyof typeof TEXT} Lang */
/** @typedef {keyof typeof TEXT.es} Key */

/** @type {Lang} */
let lang = 'es';
try {
  const saved = localStorage.getItem('game-lang');
  lang = saved === 'en' || saved === 'es' ? saved : navigator.language.startsWith('es') ? 'es' : 'en';
} catch { /* storage may be blocked */ }

export function getLang() { return lang; }

/** @param {Key} key */
export function t(key) {
  return TEXT[lang][key] ?? TEXT.es[key] ?? key;
}

/** @param {Lang} value */
export function setLang(value) {
  lang = value;
  try { localStorage.setItem('game-lang', value); } catch { /* not kept */ }
  applyToPage();
}

export function toggleLang() {
  setLang(lang === 'es' ? 'en' : 'es');
}

export function applyToPage() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = t(/** @type {Key} */ (/** @type {HTMLElement} */ (el).dataset.i18n));
  }
}

/** Every language must have every key (checked in tests/unit/i18n.test.js). */
export const LANGS = TEXT;
