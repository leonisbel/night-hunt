import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fitWindowSize, houseWallH } from '../js/houses.js';

const require = createRequire(import.meta.url);
const Core = require('../core.js');

let failed = 0;
function check(name, fn) { try { fn(); console.log('ok', name); } catch (e) { failed++; console.error('FAIL', name, e.message); } }

check('house windows stay fitted to the wall instead of stretching along it', () => {
  const alongX = fitWindowSize(true, 1.2);
  const alongZ = fitWindowSize(false, 1.2);
  assert.ok(alongX.w <= 1.2 && alongX.d <= 0.12, 'x pane ' + JSON.stringify(alongX));
  assert.ok(alongZ.d <= 1.2 && alongZ.w <= 0.12, 'z pane ' + JSON.stringify(alongZ));
  const src = readFileSync(new URL('../js/render3d.js', import.meta.url), 'utf8');
  assert.equal(src.includes('long ? sz + .08 : 1.15'), false);
  assert.equal(src.includes('long ? sz + .06 : 1.05'), false);
  assert.equal(src.includes('sx * .78'), false);
  assert.match(src, /long \? 1\.05 : \.07/);
  assert.match(src, /dressHouses/);
  const houses = readFileSync(new URL('../js/houses.js', import.meta.url), 'utf8');
  assert.match(houses, /gable/);
  assert.match(houses, /houseDoor/);
  const map = Core.genMap('Fester Street');
  const home = map.bld.find(b => b.type === 'house');
  assert.ok(home);
  assert.ok(houseWallH(home) >= 3.2);
  assert.ok(home.w > 200 && home.h > 180);
});

if (failed) process.exit(1);
console.log('v20 checks passed');
