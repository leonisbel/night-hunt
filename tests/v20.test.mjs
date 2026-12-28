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

check('mall doors stay shut until a player approaches from either side', () => {
  const a = { readyState: 1, msgs: [], send(s) { this.msgs.push(JSON.parse(s)); } };
  const conn = Core.handleConnection(a);
  conn.message(JSON.stringify({ t: 'create', player: 'Alex', name: 'Doors', max: 4 }));
  const room = [...Core.rooms.values()].at(-1);
  const p = [...room.players.values()][0];
  const main = room.map.mall.entrances.find(e => e.id === 'main');
  assert.ok(room.map.walls.some(w => w.door === 'main'));
  p.x = 1100; p.y = 1500; p.fl = 0; p.keys = {};
  Core.step();
  assert.equal(room.doors.main, 0);
  assert.equal(Core.collides(room.map, main.x + 8, main.y + main.h / 2, 16, 0), true);
  p.x = main.x - 40; p.y = main.y + main.h / 2;
  Core.step();
  assert.equal(room.doors.main, 1);
  assert.equal(Core.collides(room.map, main.x + 8, main.y + main.h / 2, 16, 0), false);
  p.x = main.x + 50; p.y = main.y + main.h / 2;
  Core.step();
  assert.equal(room.doors.main, 1);
});

check('shops open from a nearby button instead of a floor pad', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const game = readFileSync(new URL('../game.js', import.meta.url), 'utf8');
  const rend = readFileSync(new URL('../js/render3d.js', import.meta.url), 'utf8');
  assert.match(html, /id="zoneprompt"/);
  assert.match(game, /open this shop/);
  assert.equal(game.includes('locker.open(ZONE_TAB[z.k]'), true);
  assert.equal(game.includes('if (z && z.k !== \'sky\') { sfx(\'click\'); locker.open'), false);
  assert.equal(rend.includes('PlaneGeometry(z.w * S * .9'), false);
});

if (failed) process.exit(1);
console.log('v20 checks passed');
