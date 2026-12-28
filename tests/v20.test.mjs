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

check('v2.0 maps, monsters, vehicles, clothing, and hashed cheats are present', () => {
  for (const theme of ['Lava Colosseum', 'Frozen Citadel', 'Neon Rooftop', 'Haunted Ruins', 'Jungle Temple', 'Neon Arcade', 'Night Pitch', 'Vice Harbor']) {
    assert.ok(Core.THEMES.includes(theme), theme);
    const m = Core.genMap(theme);
    assert.equal(m.theme, theme);
  }
  const arena = Core.genMap('Lava Colosseum');
  assert.equal(arena.arena.aura, 'fire');
  assert.ok(arena.walls.some(w => w.aura && w.drop));
  assert.ok(Core.V20.ARENA_WEAPONS.length >= 12);
  for (const k of ['grinmaw', 'blankform', 'tidefang', 'sawdrone', 'rotbrute', 'mauljack', 'hookshade', 'mothwing', 'keenwail', 'veilpelt', 'brinewraith']) assert.ok(Core.MONSTERS[k], k);
  for (const k of ['jet', 'heli', 'cycle', 'tank', 'atv', 'hover', 'ski', 'sub']) assert.ok(Core.VEH_DEF[k], k);
  assert.ok(Core.OUTFITS.includes('harbor') && Core.OUTFITS.includes('hoodie') && Core.OUTFITS.includes('plate'));
  const hashes = Object.values(Core.V20.CHEATS);
  assert.equal(hashes.length, 12);
  assert.ok(hashes.every(h => /^[0-9a-f]{64}$/.test(h)));
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const game = readFileSync(new URL('../game.js', import.meta.url), 'utf8');
  assert.match(html, /id="cheatbox"/);
  assert.match(html, /id="votecard"/);
  assert.match(html, /id="wheelcard"/);
  assert.match(game, /trim\(\)\.toUpperCase\(\)/);
  assert.match(game, /nighthunt:/);
  assert.equal(game.includes(hashes[0]) || readFileSync(new URL('../js/v20.js', import.meta.url), 'utf8').includes('nighthunt:'), false);
  assert.match(readFileSync(new URL('../js/minigames.js', import.meta.url), 'utf8'), /snake/);
  assert.ok(Core.genMap('Neon Arcade').cabinets.length >= 7);
  assert.ok(Core.genMap('Night Pitch').goals.length === 2);
  assert.ok(Core.genMap('Vice Harbor').story);
  const harbor = Core.genMap('Vice Harbor');
  assert.ok(harbor.bld.filter(b => b.kind === 'spire').length >= 200, 'Vice Harbor city fill');
  for (const [x, y] of [[4200, 5480], [1800, 5480], [8400, 700], [780, 1540], [480, 760]]) {
    assert.equal(harbor.walls.some(w => x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h), false, 'story path ' + x + ',' + y);
  }
});

check('arena walls hold players until the pick ends, then drop', () => {
  process.env.THEME = 'Lava Colosseum';
  process.env.TEST_ROLES = 'humans-survive';
  const a = { readyState: 1, msgs: [], send(s) { this.msgs.push(JSON.parse(s)); } };
  const b = { readyState: 1, msgs: [], send(s) { this.msgs.push(JSON.parse(s)); } };
  const ca = Core.handleConnection(a), cb = Core.handleConnection(b);
  ca.message(JSON.stringify({ t: 'create', player: 'Alex', name: 'Arena', max: 4, theme: 'Lava Colosseum' }));
  const code = a.msgs.find(m => m.t === 'joined').code;
  cb.message(JSON.stringify({ t: 'join', code, player: 'Blair' }));
  const room = [...Core.rooms.values()].find(r => r.code === code);
  ca.message(JSON.stringify({ t: 'addBot' }));
  room.boarded = [...room.players.values()].map(p => p.id);
  for (const p of room.players.values()) p.seated = true;
  ca.message(JSON.stringify({ t: 'start' }));
  room.revealEnd = 0; Core.step();
  room.flightEnd = 0; Core.step();
  assert.equal(room.state, 'pick');
  assert.ok(room.map.walls.some(w => w.drop && !w.gone));
  room.pickEnd = 0; Core.step();
  assert.equal(room.state, 'playing');
  assert.ok(room.map.walls.filter(w => w.drop).every(w => w.gone));
  delete process.env.THEME;
  delete process.env.TEST_ROLES;
});

check('soccer tricks, same-size monsters, story entry, and the seven brute roles', () => {
  assert.equal(Core.V20.TRICKS.length, 8);
  for (const k of ['rainbow', 'stepover', 'elastico', 'roulette', 'nutmeg', 'bicycle', 'scorpion', 'rabona']) assert.ok(Core.V20.TRICKS.some(t => t.k === k), k);
  for (const k of ['sawdrone', 'rotbrute', 'mauljack', 'pickvein', 'hornskew', 'hookshade', 'ironmaul']) assert.ok(Core.MONSTERS[k], k);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const game = readFileSync(new URL('../game.js', import.meta.url), 'utf8');
  const rend = readFileSync(new URL('../js/render3d.js', import.meta.url), 'utf8');
  const models = readFileSync(new URL('../js/models.js', import.meta.url), 'utf8');
  const gfx = readFileSync(new URL('../js/gfx.js', import.meta.url), 'utf8');
  assert.match(html, /id="bstory"/);
  assert.match(html, /id="hstory"/);
  assert.match(html, /id="trickbar"/);
  assert.match(html, /keys 1–8 perform tricks/);
  assert.match(game, /Digit\[1-8\]/);
  assert.match(game, /t: 'trick'/);
  assert.match(game, /t: 'story'/);
  assert.match(rend, /function poseTrick/);
  assert.match(rend, /if \(p\.tr\) poseTrick/);
  assert.match(rend, /fitSoccerSize/);
  assert.match(rend, /dressPitch/);
  assert.match(rend, /1\.78 \/ h/);
  assert.equal(rend.includes("o.rotation.x = 0; o.position.y = 0"), false);
  for (const k of ['sawdrone', 'rotbrute', 'mauljack', 'pickvein', 'hornskew', 'hookshade', 'ironmaul']) assert.match(models, new RegExp('B\\.' + k + ' ='));
  assert.match(models, /chainsaw|1\.05/);
  assert.match(gfx, /low:   \{ pr: 1,/);
  assert.match(gfx, /bloom: 9/);
  assert.match(gfx, /vol: 44/);
  assert.match(gfx, /if \(coarse\) return 'high'/);
  assert.equal(gfx.includes('adaptPr'), false);
  assert.match(rend, /this\.mobile = GFX\.tier === 'low'/);
  assert.equal(html.includes('Low (phones)'), false);
  assert.match(readFileSync(new URL('../README.md', import.meta.url), 'utf8'), /Auto picks High on phones and computers/);
  assert.match(readFileSync(new URL('../js/realism.js', import.meta.url), 'utf8'), /LOW = TIER === 'low'/);
  assert.match(readFileSync(new URL('../js/skinfx.js', import.meta.url), 'utf8'), /storm/);
  assert.ok(Core.MSKINS.includes('storm') && Core.MSKINS.includes('bone'));
  assert.ok(Core.OUTFITS.includes('circuit') && Core.OUTFITS.includes('royal'));
  const pitch = Core.genMap('Night Pitch');
  assert.ok(Core.V20.STADIUMS.includes(pitch.soccer.stadium));
  process.env.THEME = 'Night Pitch';
  process.env.TEST_ROLES = 'humans-survive';
  const a = { readyState: 1, msgs: [], send(s) { this.msgs.push(JSON.parse(s)); } };
  const b = { readyState: 1, msgs: [], send(s) { this.msgs.push(JSON.parse(s)); } };
  const ca = Core.handleConnection(a), cb = Core.handleConnection(b);
  ca.message(JSON.stringify({ t: 'create', player: 'Alex', name: 'Pitch', max: 4, theme: 'Night Pitch' }));
  const code = a.msgs.find(m => m.t === 'joined').code;
  cb.message(JSON.stringify({ t: 'join', code, player: 'Blair' }));
  const room = [...Core.rooms.values()].find(r => r.code === code);
  ca.message(JSON.stringify({ t: 'story' }));
  assert.equal(room.themePick, 'Vice Harbor');
  room.themePick = 'Night Pitch'; room.diff = 'normal';
  ca.message(JSON.stringify({ t: 'addBot' }));
  room.boarded = [...room.players.values()].map(p => p.id);
  ca.message(JSON.stringify({ t: 'start' }));
  for (let i = 0; i < 8 && room.state !== 'playing'; i++) { room.revealEnd = 0; room.flightEnd = 0; room.pickEnd = 0; Core.step(); }
  assert.equal(room.map.theme, 'Night Pitch');
  const mon = [...room.players.values()].find(p => p.role === 'monster');
  const surv = [...room.players.values()].find(p => p.role === 'survivor');
  assert.equal(mon.r, surv.r);
  const ball = room.map.soccer.ball;
  const vx = ball.vx;
  ca.message(JSON.stringify({ t: 'trick', k: 'rainbow' }));
  assert.equal(surv.trick, 'rainbow');
  assert.ok(ball.h > 1 || ball.vx !== vx);
  delete process.env.THEME;
  delete process.env.TEST_ROLES;
});

if (failed) process.exit(1);
console.log('v20 checks passed');
