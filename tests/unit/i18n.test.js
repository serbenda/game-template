import { test } from 'node:test';
import assert from 'node:assert/strict';

// i18n reads localStorage and navigator at load; give it harmless stand-ins.
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const { LANGS } = await import('../../js/engine/i18n.js');

test('every language has every text', () => {
  const keys = Object.keys(LANGS.es).sort();
  for (const [lang, texts] of Object.entries(LANGS)) {
    assert.deepEqual(Object.keys(texts).sort(), keys, `missing or extra keys in ${lang}`);
    for (const k of keys) assert.ok(texts[k].trim(), `${lang}.${k} is empty`);
  }
});
