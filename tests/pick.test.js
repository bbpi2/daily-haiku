import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { modernKana } from '../site/kana.js';
import { haikuFor, hemisphereOf, lastShown, seasonOn } from '../site/pick.js';
import { TRANSLATORS } from '../site/translators.js';

const haiku = JSON.parse(readFileSync(new URL('../haiku.json', import.meta.url), 'utf8'));
const NORTH = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
const FLIP = { winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring' };
// Local midnight, noon and the last minute, as a visitor's clock gives them.
const days = function* (from, to) { for (let d = new Date(from, 0, 1); d.getFullYear() <= to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) yield d; };

for (const hemisphere of ['north', 'south']) {
  test(`${hemisphere}: right season, and no repeats within a season, 2026 to 2036`, () => {
    let key = '', seen = new Set(), last = -1, seasons = 0;
    for (const d of days(2026, 2036)) {
      const expected = hemisphere === 'north' ? NORTH[d.getMonth()] : FLIP[NORTH[d.getMonth()]];
      const { season, poem } = haikuFor(haiku, d, hemisphere), at = seasonOn(d, hemisphere);
      assert.equal(season, expected, d.toDateString());
      assert.equal(poem.season, expected, d.toDateString());
      const next = at.year + at.season;
      if (next !== key) {
        if (key) { assert.equal(at.day, 0, d.toDateString()); assert.equal(d.getDate(), 1); }
        key = next; seen = new Set(); last = at.day - 1; seasons++;
      }
      assert.equal(at.day, last + 1, d.toDateString()); last = at.day;
      assert.ok(!seen.has(poem.id), `${poem.id} repeats on ${d.toDateString()}`);
      seen.add(poem.id);
    }
    assert.equal(seasons, 45);
  });
}

test('the poem holds from midnight to midnight', () => {
  for (const [m, d] of [[2, 29], [10, 1], [3, 5], [0, 1]]) {
    const at = (h, min) => haikuFor(haiku, new Date(2026, m, d, h, min), 'north').poem.id;
    assert.equal(at(0, 0), at(12, 0)); assert.equal(at(0, 0), at(23, 59));
  }
});

test('winter runs through New Year and a leap day', () => {
  assert.deepEqual(seasonOn(new Date(2027, 11, 31), 'north'), { season: 'winter', year: 2027, day: 30 });
  assert.deepEqual(seasonOn(new Date(2028, 0, 1), 'north'), { season: 'winter', year: 2027, day: 31 });
  assert.deepEqual(seasonOn(new Date(2028, 1, 29), 'north'), { season: 'winter', year: 2027, day: 90 });
  assert.deepEqual(seasonOn(new Date(2028, 2, 1), 'north'), { season: 'spring', year: 2028, day: 0 });
});

test('a different year gives a different order', () => {
  const run = (y) => Array.from({ length: 30 }, (_, k) => haikuFor(haiku, new Date(y, 3, k + 1), 'north').poem.id).join();
  assert.notEqual(run(2027), run(2028));
});

test('every credited haiku has a last day shown, never after today', () => {
  for (const hemisphere of ['north', 'south']) for (const today of [new Date(2026, 11, 23), new Date(2028, 1, 29), new Date(2027, 2, 1)]) {
    for (const h of haiku.filter((x) => x.translation !== 'ai')) {
      const d = lastShown(haiku, h, today, hemisphere);
      assert.ok(d && d <= today, h.id);
      assert.equal(haikuFor(haiku, d, hemisphere).poem.id, h.id);
    }
  }
});

test('obsolete kana are shown in their modern form', () => {
  assert.equal(modernKana('ゑびす講 [声|こゑ] ゐる ヰヱ'), 'えびす講 [声|こえ] いる イエ');
});

test('hemisphere from time zone', () => {
  for (const z of ['Australia/Sydney', 'Pacific/Auckland', 'America/Sao_Paulo', 'America/Argentina/Buenos_Aires', 'Africa/Johannesburg', 'Asia/Jakarta']) assert.equal(hemisphereOf(z), 'south', z);
  for (const z of ['Asia/Tokyo', 'Europe/London', 'America/New_York', 'Asia/Singapore', 'Africa/Lagos', 'UTC', '', undefined]) assert.equal(hemisphereOf(z), 'north', String(z));
});

test('every haiku has what the page shows', () => {
  for (const h of haiku) {
    assert.equal(h.furigana.length, 3, h.id);
    const plain = (t) => t.replace(/\[([^|]+)\|[^\]]+\]/g, '$1');
    assert.equal(h.furigana.map(plain).join(''), h.text, h.id);
    assert.equal(plain(h.kigo_furigana), h.kigo, h.id);
    assert.equal(plain(h.author_furigana), h.author_standard, h.id);
    for (const k of ['author_birth_year', 'author_death_year']) assert.ok(Number.isInteger(h[k]), `${h.id} ${k}`);
    for (const k of ['english', 'kigo_english', 'author_romaji']) assert.ok(h[k], `${h.id} ${k}`);
    assert.ok(h.translation === 'ai' || h.translation in TRANSLATORS, h.id);
  }
});
