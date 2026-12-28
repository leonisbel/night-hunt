import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Core = require('../core.js');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const game = readFileSync(new URL('../game.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');

let failed = 0;
function check(name, fn) { try { fn(); console.log('ok', name); } catch (e) { failed++; console.error('FAIL', name, e.message); } }

check('join screen has quick join, code entry, search, filters, and refresh', () => {
  for (const id of ['bquick', 'bquick2', 'jcode', 'bjoin', 'brefresh', 'ssearch', 'smapf', 'smodef', 'slist', 'joinstatus']) assert.ok(html.includes(`id="${id}"`), id);
  assert.match(game, /function quickJoin/);
  assert.match(game, /function bestServer/);
  assert.match(game, /Loading servers/);
  assert.match(game, /Could not load the server list/);
  assert.match(css, /\.srv \.bar/);
});

check('public server list still includes host, map, mode, and player counts', () => {
  const a = { readyState: 1, msgs: [], send(s) { this.msgs.push(JSON.parse(s)); } };
  const conn = Core.handleConnection(a);
  conn.message(JSON.stringify({ t: 'create', player: 'Mara', name: 'Neon Night', max: 8, isPublic: true, theme: 'Neon Spire', diff: 'normal' }));
  const list = { readyState: 1, msgs: [], send(s) { this.msgs.push(JSON.parse(s)); } };
  Core.handleConnection(list).message(JSON.stringify({ t: 'list' }));
  const servers = list.msgs.find(m => m.t === 'list').servers;
  const room = servers.find(s => s.name === 'Neon Night');
  assert.ok(room);
  assert.equal(room.host, 'Mara');
  assert.equal(room.map, 'Neon Spire');
  assert.equal(room.diff, 'normal');
  assert.equal(room.players, 1);
  assert.equal(room.max, 8);
});

check('phone host controls stay clear of the drive button', () => {
  assert.match(css, /body\.touchmode\.ingame #hostbox\{top:calc\(52px/);
  assert.match(css, /body\.touchmode #topen\{right:calc\(18px/);
  assert.match(html, /id="hostfold"/);
});

if (failed) process.exit(1);
console.log('join checks passed');
