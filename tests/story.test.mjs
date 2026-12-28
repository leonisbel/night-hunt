import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { xmasAlign } from '../js/xmastree.js';
import { STATIONS } from '../js/radio.js';
import { storyShots } from '../js/storycut.js';

const require = createRequire(import.meta.url);
const Core = require('../core.js');

let failed = 0;
function check(name, fn) { try { fn(); console.log('ok', name); } catch (e) { failed++; console.error('FAIL', name, e.message); } }

function roomPair() {
  const a = { readyState: 1, msgs: [], send(s) { this.msgs.push(JSON.parse(s)); } };
  const ca = Core.handleConnection(a);
  ca.message(JSON.stringify({ t: 'create', player: 'Alex', name: 'Story', max: 4, theme: 'Vice Harbor', diff: 'story' }));
  const room = [...Core.rooms.values()].at(-1);
  return { a, ca, room };
}
function playUntil(room, state) {
  for (let i = 0; i < 20 && room.state !== state; i++) {
    room.revealEnd = 0; room.flightEnd = 0; room.pickEnd = 0; room.voteEnd = 0; Core.step();
  }
}

check('online host create keeps story map and difficulty', () => {
  const net = readFileSync(new URL('../net.js', import.meta.url), 'utf8');
  assert.match(net, /theme: opts\.theme, diff: opts\.diff/);
  const { room } = roomPair();
  assert.equal(room.diff, 'story');
  assert.equal(room.themePick, 'Vice Harbor');
});

check('Play Story launch skips voting and opens Vice Harbor missions', () => {
  const { ca, room } = roomPair();
  ca.message(JSON.stringify({ t: 'story', mission: 2 }));
  assert.equal(room.diff, 'story');
  assert.equal(room.map.theme, 'Vice Harbor');
  assert.equal(room.map.story, 1);
  assert.equal(room.map.mission.id, 2);
  assert.notEqual(room.state, 'vote');
  playUntil(room, 'playing');
  assert.equal(room.state, 'playing');
  assert.equal(room.map.theme, 'Vice Harbor');
  const human = [...room.players.values()].find(p => !p.bot);
  assert.equal(human.role, 'survivor');
});

check('story resume id is stored and a finished story starts over at mission 1', () => {
  const game = readFileSync(new URL('../game.js', import.meta.url), 'utf8');
  assert.match(game, /localStorage\.nhStory/);
  assert.match(game, /s\.done \? 1/);
  const { ca, room } = roomPair();
  ca.message(JSON.stringify({ t: 'story', mission: 3 }));
  assert.equal(room.map.mission.id, 3);
});

check('finishing the last mission starts a normal game and leave story does the same', () => {
  const { ca, room } = roomPair();
  ca.message(JSON.stringify({ t: 'story', mission: 4 }));
  playUntil(room, 'playing');
  const surv = [...room.players.values()].find(p => p.role === 'survivor' && !p.bot);
  const last = Core.V20.STORY[3];
  surv.x = last.x; surv.y = last.y;
  Core.step();
  assert.equal(room.diff, 'normal');
  assert.equal(room.map.story || 0, 0);
  const again = roomPair();
  again.ca.message(JSON.stringify({ t: 'story', mission: 1 }));
  playUntil(again.room, 'playing');
  again.ca.message(JSON.stringify({ t: 'leaveStory' }));
  assert.equal(again.room.diff, 'normal');
  assert.equal(again.room.map.story || 0, 0);
});

check('story progress helpers, cutscene shots, radio stations, and tree alignment exist', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const game = readFileSync(new URL('../game.js', import.meta.url), 'utf8');
  assert.match(html, /id="bstory"/);
  assert.match(html, /id="hstory"/);
  assert.match(html, /id="storycut"/);
  assert.match(html, /id="radiobar"/);
  assert.match(game, /wantStory/);
  assert.match(game, /leaveStory/);
  assert.match(game, /nhStory/);
  assert.match(game, /storyResumeId/);
  assert.match(game, /beginStory/);
  assert.match(game, /startStoryCut/);
  assert.match(html, /id="storyleave"/);
  assert.match(html, /id="storycutleave"/);
  assert.equal(game.includes('storyCutDone'), false);
  assert.equal(STATIONS.length, 3);
  assert.deepEqual(STATIONS.map(s => s.style), ['reggaeton', 'latin-trap', 'corridos']);
  assert.ok(storyShots().length >= 5);
  const align = xmasAlign();
  assert.equal(align.trunkBottom, align.platformTop);
  assert.equal(align.platformX, align.trunkX);
  assert.equal(align.platformZ, align.trunkZ);
  const dress = readFileSync(new URL('../js/lobbydress.js', import.meta.url), 'utf8');
  assert.match(dress, /xmasTrunkCenterY/);
  assert.match(dress, /season !== 'christmas'/);
  assert.match(dress, /userData\.xmas = 'platform'/);
});

if (failed) { console.error(failed + ' failed'); process.exit(1); }
console.log('story checks passed');
for (const r of Core.rooms.values()) Core.rooms.delete(r.code);
