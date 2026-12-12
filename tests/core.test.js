import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSeptember25,
  getNextSeptember25,
  getLastSeptember25,
  getSeptember25Metrics,
  padTwo,
} from '../js/dateMath.js';
import {
  validateLanternWish,
  parsePersistedState,
  createDefaultState,
} from '../js/storage.js';
import {
  UI_COPY,
  GIFT_SURPRISES,
  LETTERS,
  MEMORIES,
  CONSTELLATION_STARS,
  MELODY_TRACKS,
} from '../js/content.js';

test('isSeptember25 identifies 25 September accurately', () => {
  assert.equal(isSeptember25(new Date(2026, 8, 25, 14, 30, 0)), true);
  assert.equal(isSeptember25(new Date(2026, 8, 24, 23, 59, 59)), false);
  assert.equal(isSeptember25(new Date(2026, 8, 26, 0, 0, 0)), false);
  assert.equal(isSeptember25(new Date(2026, 7, 25, 12, 0, 0)), false);
});

test('getNextSeptember25 rolls over correctly before, on, and after 25 September', () => {
  const before = getNextSeptember25(new Date(2026, 8, 20, 10, 0, 0));
  assert.equal(before.getFullYear(), 2026);
  assert.equal(before.getMonth(), 8);
  assert.equal(before.getDate(), 25);

  const onDay = getNextSeptember25(new Date(2026, 8, 25, 9, 0, 0));
  assert.equal(onDay.getFullYear(), 2027);

  const after = getNextSeptember25(new Date(2026, 11, 11, 12, 0, 0));
  assert.equal(after.getFullYear(), 2027);
});

test('getSeptember25Metrics computes exact countdown and elapsed days', () => {
  const sample = new Date(2026, 8, 24, 12, 0, 0); // 12 hours before 25 Sept 2026
  const m = getSeptember25Metrics(sample);
  assert.equal(m.todayIsSpecial, false);
  assert.equal(m.days, 0);
  assert.equal(m.hours, 12);
  assert.equal(m.minutes, 0);
  assert.equal(m.seconds, 0);
  assert.equal(m.nextYear, 2026);
  assert.equal(m.daysSinceLast, 364);

  const last = getLastSeptember25(sample);
  assert.equal(last.getFullYear(), 2025);
  assert.equal(padTwo(5), '05');
  assert.equal(padTwo(14), '14');
});

test('validateLanternWish rejects empty/short/long inputs and normalizes spaces', () => {
  assert.equal(validateLanternWish('   ').ok, false);
  assert.equal(validateLanternWish('a').ok, false);
  assert.equal(validateLanternWish('x'.repeat(141)).ok, false);
  const valid = validateLanternWish('  Happy   25 September Jiya!  ');
  assert.equal(valid.ok, true);
  assert.equal(valid.value, 'Happy 25 September Jiya!');
});

test('parsePersistedState recovers cleanly from invalid JSON and validates fields', () => {
  const def = createDefaultState();
  assert.deepEqual(parsePersistedState('not-json'), def);
  assert.deepEqual(parsePersistedState(null), def);

  const validRaw = JSON.stringify({
    lang: 'hi',
    favorites: ['mem-2', 999],
    discoveredStars: [0, 3, 'bad'],
    lanterns: [{ id: 'w1', text: 'Stay happy always', createdAt: '25 Sept' }],
  });
  const parsed = parsePersistedState(validRaw);
  assert.equal(parsed.lang, 'hi');
  assert.deepEqual(parsed.favorites, ['mem-2']);
  assert.deepEqual(parsed.discoveredStars, [0, 3]);
  assert.equal(parsed.lanterns.length, 1);
  assert.equal(parsed.lanterns[0].text, 'Stay happy always');
});

test('bilingual content dictionary and collections are complete and consistent', () => {
  const enKeys = Object.keys(UI_COPY.en).sort();
  const hiKeys = Object.keys(UI_COPY.hi).sort();
  assert.deepEqual(enKeys, hiKeys);

  assert.equal(GIFT_SURPRISES.length, 5);
  assert.equal(LETTERS.length, 3);
  assert.equal(MEMORIES.length, 6);
  assert.equal(CONSTELLATION_STARS.length, 9);
  assert.equal(MELODY_TRACKS.length, 3);
});
