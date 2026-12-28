import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { easterSunday, seasonFor, newYearNumber } from '../js/season.js';

const D = (y, m, d) => new Date(y, m - 1, d);
let failed = 0;
function check(name, fn) { try { fn(); console.log('ok', name); } catch (e) { failed++; console.error('FAIL', name, e.message); } }

check('Easter Sundays match the civil calendar', () => {
  const ymd = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()];
  assert.deepEqual(ymd(easterSunday(2024)), [2024, 3, 31]);
  assert.deepEqual(ymd(easterSunday(2026)), [2026, 4, 5]);
});

check('December 1-30 is Christmas and Dec 31 through Jan 31 is New Year', () => {
  assert.equal(seasonFor(D(2026, 12, 1)), 'christmas');
  assert.equal(seasonFor(D(2026, 12, 28)), 'christmas');
  assert.equal(seasonFor(D(2026, 12, 30)), 'christmas');
  assert.equal(seasonFor(D(2026, 12, 31)), 'newyear');
  assert.equal(seasonFor(D(2027, 1, 1)), 'newyear');
  assert.equal(seasonFor(D(2027, 1, 7)), 'newyear');
  assert.equal(seasonFor(D(2027, 1, 31)), 'newyear');
  assert.equal(seasonFor(D(2027, 2, 1)), 'valentine');
  assert.equal(newYearNumber(D(2026, 12, 31)), 2027);
  assert.equal(newYearNumber(D(2027, 1, 3)), 2027);
});

check('the rest of the year follows the decoration calendar', () => {
  assert.equal(seasonFor(D(2026, 2, 1)), 'valentine');
  assert.equal(seasonFor(D(2026, 2, 28)), 'valentine');
  assert.equal(seasonFor(D(2026, 3, 1)), 'stpatricks');
  assert.equal(seasonFor(D(2026, 3, 31)), 'stpatricks');
  assert.equal(seasonFor(D(2026, 4, 1)), 'easter');
  assert.equal(seasonFor(D(2026, 4, 30)), 'easter');
  assert.equal(seasonFor(D(2026, 5, 1)), 'normal');
  assert.equal(seasonFor(D(2026, 6, 1)), 'summer');
  assert.equal(seasonFor(D(2026, 6, 30)), 'summer');
  assert.equal(seasonFor(D(2026, 7, 1)), 'july4');
  assert.equal(seasonFor(D(2026, 7, 31)), 'july4');
  assert.equal(seasonFor(D(2026, 8, 1)), 'summer');
  assert.equal(seasonFor(D(2026, 8, 31)), 'summer');
  assert.equal(seasonFor(D(2026, 9, 1)), 'fall');
  assert.equal(seasonFor(D(2026, 9, 30)), 'fall');
  assert.equal(seasonFor(D(2026, 10, 1)), 'halloween');
  assert.equal(seasonFor(D(2026, 10, 31)), 'halloween');
  assert.equal(seasonFor(D(2026, 11, 1)), 'thanksgiving');
  assert.equal(seasonFor(D(2026, 11, 30)), 'thanksgiving');
});

check('season overrides include valentine and halloween', () => {
  assert.equal(seasonFor(D(2026, 12, 28), 'valentine'), 'valentine');
  assert.equal(seasonFor(D(2026, 12, 28), 'halloween'), 'halloween');
  assert.equal(seasonFor(D(2026, 11, 9), 'christmas'), 'christmas');
  assert.equal(seasonFor(D(2026, 12, 25), 'thanksgiving'), 'thanksgiving');
  const dress = readFileSync(new URL('../js/lobbydress.js', import.meta.url), 'utf8');
  assert.match(dress, /season === 'valentine'/);
  assert.match(dress, /season === 'halloween'/);
  assert.match(dress, /spreadSummer/);
});

if (failed) { console.error(failed + ' failed'); process.exit(1); }
console.log('season checks passed');
