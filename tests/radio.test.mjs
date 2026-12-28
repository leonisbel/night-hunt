import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STATIONS, radioState, cycleStation, setRadio, stopRadio } from '../js/radio.js';

let failed = 0;
function check(name, fn) { try { fn(); console.log('ok', name); } catch (e) { failed++; console.error('FAIL', name, e.message); } }

check('radio has original reggaeton, latin trap, and corridos stations', () => {
  assert.equal(STATIONS.length, 3);
  assert.deepEqual(STATIONS.map(s => s.style), ['reggaeton', 'latin-trap', 'corridos']);
  assert.deepEqual(STATIONS.map(s => s.name), ['Bahia Beat', 'Calle Menor', 'Sierra Strings']);
  const src = readFileSync(new URL('../js/radio.js', import.meta.url), 'utf8');
  assert.match(src, /audio\.master/);
  assert.match(src, /audio\.muted/);
  assert.equal(src.includes('destination'), false);
  assert.equal(/Bad Bunny|Daddy Yankee|Peso Pluma|Karol G|J Balvin/i.test(src), false);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const game = readFileSync(new URL('../game.js', import.meta.url), 'utf8');
  assert.match(html, /id="radiotoggle"/);
  assert.match(html, /id="radioprev"/);
  assert.match(html, /id="radionext"/);
  assert.match(game, /KeyR/);
  assert.match(game, /cycleStation/);
  assert.match(game, /toggleRadio/);
});

check('station cycle wraps and radio starts off', () => {
  stopRadio();
  assert.equal(radioState().on, false);
  const first = radioState().name;
  cycleStation(1);
  assert.notEqual(radioState().name, first);
  cycleStation(1);
  cycleStation(1);
  assert.equal(radioState().name, first);
  cycleStation(-1);
  assert.equal(radioState().name, 'Sierra Strings');
  setRadio(false);
  assert.equal(radioState().on, false);
});

if (failed) { console.error(failed + ' failed'); process.exit(1); }
console.log('radio checks passed');
