import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { playGate, flyPose } from '../js/playgate.js';
import { buildIntroDragon, poseIntroDragon } from '../js/introdragon.js';

const require = createRequire(import.meta.url);
const Core = require('../core.js');

let failed = 0;
function check(name, fn) { try { fn(); console.log('ok', name); } catch (e) { failed++; console.error('FAIL', name, e.message); } }

check('dragon plays on Play and fades when motion should be reduced', () => {
  const full = playGate({});
  assert.equal(full.dragon, true);
  assert.equal(full.skippable, true);
  assert.ok(full.ms >= 2000 && full.ms <= 3000);
  const photo = playGate({ photo: true });
  const reduce = playGate({ reduced: true });
  assert.equal(photo.mode, 'fade');
  assert.equal(photo.dragon, false);
  assert.equal(reduce.dragon, false);
  assert.equal(reduce.skippable, true);
});

check('the wing covers the view mid-swoop and then reveals', () => {
  const early = flyPose(0.2);
  const mid = flyPose(0.68);
  const late = flyPose(0.95);
  assert.equal(early.cover, 0);
  assert.ok(mid.cover > 0.5, 'cover ' + mid.cover);
  assert.equal(mid.reveal, false);
  assert.ok(late.reveal);
  assert.ok(late.cover < 0.6);
  assert.ok(flyPose(0).x < flyPose(1).x);
});

check('the create-server form, browser, and touch labels are in the page', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of ['bplay', 'sname', 'smax', 'smap', 'smapv', 'sdiff', 'slist', 'bcreate', 'bjoin', 'bquick', 'ssearch', 'smapf', 'smodef', 'hostfold']) assert.ok(html.includes(`id="${id}"`), id);
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.match(css, /body\.touchmode #topen/);
  assert.match(css, /body\.touchmode\.ingame #hostbox/);
  assert.match(css, /body\.touchmode\.driving #hostbox/);
  assert.match(html, /Neon Spire/);
  assert.match(html, /name="priv"/);
  for (const title of ['Sprint', 'Emotes', 'Speed coil', 'Gravity coil', 'Invisibility', 'Monster ability', 'Attack or use item', 'Open or interact', 'Player list', 'Mute']) {
    assert.ok(html.includes(`title="${title}"`), title);
  }
  for (const label of ['SPRINT', 'EMOTE', 'SPEED', 'GRAV', 'CLOAK', 'ABILITY', 'ATTACK', 'OPEN', 'LIST', 'MUTE']) assert.match(html, new RegExp('>' + label + '<'));
});

check('Neon Spire loads with towers you cannot walk through and open streets', () => {
  const m = Core.genMap('Neon Spire');
  assert.equal(m.theme, 'Neon Spire');
  assert.equal(m.future, 1);
  assert.ok(m.bld.filter(b => b.kind === 'spire').length >= 6, 'spires');
  assert.ok(m.rails && m.rails.length >= 1);
  assert.ok(m.lanes && m.lanes.length >= 2);
  const tower = m.bld.find(b => b.kind === 'spire');
  const inside = m.walls.some(w => tower.x + 8 > w.x && tower.x + 8 < w.x + w.w && tower.y + 8 > w.y && tower.y + 8 < w.y + w.h);
  assert.equal(inside, true);
  const street = { x: tower.x + tower.w + 80, y: tower.y + tower.h / 2 };
  const blocked = m.walls.some(w => street.x > w.x && street.x < w.x + w.w && street.y > w.y && street.y < w.y + w.h);
  assert.equal(blocked, false, 'street ' + street.x + ',' + street.y);
  assert.ok(Core.THEMES.includes('Neon Spire'));
  assert.ok(Core.LOBBY.mall && Core.LOBBY.mall.entrances.length >= 3);
  assert.equal(m.trees.length, 0);
  assert.ok(m.bld.filter(b => b.kind === 'spire').length >= 40, 'downtown blocks');
  assert.ok(m.vehicles.some(v => Core.VEH_DEF[v.kind] && Core.VEH_DEF[v.kind].super));
});

check('driving controls, supercars, and the Miami lobby are in the build', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of ['driveguide', 'drivepad', 'dgas', 'dbrake', 'dleft', 'dright', 'dhand', 'dexit']) assert.ok(html.includes(`id="${id}"`), id);
  for (const word of ['GAS', 'BRAKE', 'LEFT', 'RIGHT', 'HAND', 'EXIT', 'accelerate', 'handbrake', 'horn']) assert.ok(html.includes(word), word);
  assert.equal(Core.DRIVE_KEYS.gas, 'KeyW');
  assert.equal(Core.DRIVE_KEYS.horn, 'KeyF');
  assert.ok(Core.VEH_DEF.vanta.vmax > Core.VEH_DEF.sedan.vmax);
  assert.ok(Core.VEH_DEF.solara.super && Core.VEH_DEF.nightfang.super);
  assert.ok(Core.LOBBY.vehicles.some(v => v.kind === 'vanta'));
  assert.ok(Core.LOBBY.w > 4600 && Core.LOBBY.h > 2800);
  assert.ok(Core.LOBBY.miami && Core.LOBBY.miami.shore > 3000);
  assert.ok(Core.LOBBY.trees.filter(t => t.palm).length >= 16);
  assert.ok(readFileSync(new URL('../js/models.js', import.meta.url), 'utf8').includes('ExtrudeGeometry'));
  assert.ok(readFileSync(new URL('../js/miami.js', import.meta.url), 'utf8').includes('artDeco'));
  assert.ok(Core.LOBBY.mall && Core.LOBBY.zones.some(z => z.k === 'weapons'));
  assert.equal(Core.VEH_DEF.vanta.name, 'Vanta RS');
  assert.equal(Core.VEH_DEF.solara.name, 'Solara GT');
  assert.equal(Core.VEH_DEF.nightfang.name, 'Nightfang');
  assert.ok(Core.LOBBY.vehicles.filter(v => Core.VEH_DEF[v.kind] && Core.VEH_DEF[v.kind].super).length >= 3);
  const city = Core.genMap('Neon Spire');
  assert.ok(city.vehicles.filter(v => Core.VEH_DEF[v.kind] && Core.VEH_DEF[v.kind].super).length >= 3);
  assert.ok(Core.LOBBY.miami.sand < Core.LOBBY.miami.shore);
});

check('a supercar accelerates, brakes, and steers from the driving controls', () => {
  const a = { readyState: 1, msgs: [], send(s) { this.msgs.push(JSON.parse(s)); } };
  const conn = Core.handleConnection(a);
  conn.message(JSON.stringify({ t: 'create', player: 'Alex', name: 'Drive', max: 4 }));
  const room = [...Core.rooms.values()].at(-1);
  const car = room.vehicles.find(v => v.kind === 'vanta');
  const p = [...room.players.values()][0];
  p.x = car.x + 8; p.y = car.y; p.bot = false;
  conn.message(JSON.stringify({ t: 'open' }));
  assert.equal(car.by, p.id);
  const x0 = car.x, a0 = car.a;
  for (let i = 0; i < 20; i++) { conn.message(JSON.stringify({ t: 'input', k: {}, a: 0, drive: { gas: 1, steer: 0 } })); Core.step(); }
  assert.ok(car.spd > 40, 'spd ' + car.spd);
  assert.ok(Math.hypot(car.x - x0, car.y - car.y) > 8 || car.x !== x0);
  for (let i = 0; i < 12; i++) { conn.message(JSON.stringify({ t: 'input', k: {}, a: 0, drive: { brake: 1, steer: 1 } })); Core.step(); }
  assert.ok(car.spd < 80, 'braked ' + car.spd);
  assert.ok(Math.abs(car.a - a0) > 0.05, 'steer ' + car.a);
});

check('the intro dragon is a dark flying model', () => {
  const d = buildIntroDragon();
  assert.equal(d.userData.intro, true);
  assert.ok(d.userData.parts.wingL && d.userData.parts.wingR && d.userData.parts.jaw);
  poseIntroDragon(d, 0.4, 2);
  assert.ok(Math.abs(d.userData.parts.wingL.rotation.z) > 0.05);
});

if (failed) process.exit(1);
console.log('v193 checks passed');
