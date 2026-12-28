// Night Hunt v2.0 shared data and map builders. No cheat plaintext lives here.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.NightHuntV20 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const ARENAS = [
    { id: 'Lava Colosseum', aura: 'fire', wall: '#6a2410', glow: '#ff6a1a', ground: '#3a1810' },
    { id: 'Frozen Citadel', aura: 'frost', wall: '#8ab4d8', glow: '#b8e8ff', ground: '#d8e8f4' },
    { id: 'Neon Rooftop', aura: 'neon', wall: '#1a2038', glow: '#ff3ad8', ground: '#12141c' },
    { id: 'Haunted Ruins', aura: 'haunt', wall: '#3a342c', glow: '#9affc8', ground: '#1c1814' },
    { id: 'Jungle Temple', aura: 'jungle', wall: '#3a5a28', glow: '#b6ff4a', ground: '#243818' },
  ];
  const ARENA_WEAPONS = [
    { k: 'rifle', name: 'Assault Rifle', type: 'gun' },
    { k: 'pistol', name: 'Pistol', type: 'gun' },
    { k: 'shotgun', name: 'Shotgun', type: 'gun' },
    { k: 'sniper', name: 'Longshot Rifle', type: 'gun' },
    { k: 'smg', name: 'Needle SMG', type: 'gun' },
    { k: 'saber', name: 'Energy Saber', type: 'melee' },
    { k: 'knife', name: 'Knife', type: 'melee' },
    { k: 'sword', name: 'Broad Sword', type: 'melee' },
    { k: 'katana', name: 'Katana', type: 'melee' },
    { k: 'axe', name: 'Fire Axe', type: 'melee' },
    { k: 'rpg', name: 'Rocket Tube', type: 'gun' },
    { k: 'grenade', name: 'Frag Grenade', type: 'gun' },
    { k: 'bow', name: 'Hunter Bow', type: 'gun' },
    { k: 'bat', name: 'Baseball Bat', type: 'melee' },
    { k: 'crowbar', name: 'Crowbar', type: 'melee' },
  ];
  const WEAPON_STATS = {
    sniper: { name: 'Longshot Rifle', type: 'gun', dmg: 78, range: 1400, rate: 1.15, ammo: 'heavy', start: 8, spread: .008, icon: '🎯' },
    smg: { name: 'Needle SMG', type: 'gun', dmg: 14, range: 520, rate: .08, ammo: 'light', start: 36, spread: .08, auto: true, icon: '🔫' },
    saber: { name: 'Energy Saber', type: 'melee', dmg: 46, range: 72, rate: .42, icon: '🗡️' },
    sword: { name: 'Broad Sword', type: 'melee', dmg: 58, range: 78, rate: .78, stun: .25, icon: '⚔️' },
    katana: { name: 'Katana', type: 'melee', dmg: 50, range: 74, rate: .48, icon: '🗡️' },
    rpg: { name: 'Rocket Tube', type: 'gun', dmg: 90, range: 780, rate: 1.6, ammo: 'heavy', start: 3, spread: .02, icon: '🚀' },
    grenade: { name: 'Frag Grenade', type: 'gun', dmg: 64, range: 420, rate: 1.1, ammo: 'shells', start: 4, spread: .12, icon: '💣' },
    bow: { name: 'Hunter Bow', type: 'gun', dmg: 40, range: 700, rate: .7, ammo: 'light', start: 16, spread: .02, icon: '🏹' },
  };
  const NEW_MONSTERS = {
    grinmaw: { name: 'Grinmaw', ability: 'Sound Hunt', desc: 'Listen for footsteps. Survivors who sprint nearby are revealed for 6s', cd: 20, speed: 168, r: 22, hp: 340, home: ['Haunted Ruins', 'Foggy Woods'] },
    blankform: { name: 'Blankform', ability: 'Crack Step', desc: 'The mannequin snaps forward in a silent lunge and stuns the closest survivor', cd: 20, speed: 162, r: 18, home: ['Haunted Ruins', 'Fester Street'] },
    tidefang: { name: 'Tidefang', ability: 'Riptide', desc: 'Surge forward in a burst of speed and drag the closest survivor with you', cd: 20, speed: 190, r: 20, home: ['Stormy Ocean', 'Jungle Temple'] },
    sawdrone: { name: 'Sawdrone', ability: 'Rev Up', desc: 'Spin the arm saw: nearby survivors take damage and are knocked back', cd: 20, speed: 170, r: 22, hp: 360, home: ['Neon Rooftop', 'Static Fields'] },
    rotbrute: { name: 'Rotbrute', ability: 'Rot Slam', desc: 'Slam the ground. Nearby survivors are slowed and take a heavy hit', cd: 20, speed: 158, r: 26, hp: 420, home: ['Haunted Farm', 'Haunted Ruins'] },
    mauljack: { name: 'Mauljack', ability: 'Hammer Arc', desc: 'Swing the sledge in a wide arc that stuns anyone in front of you', cd: 20, speed: 164, r: 24, hp: 380, home: ['Lava Colosseum', 'Abandoned Pizzeria Town'] },
    hookshade: { name: 'Hookshade', ability: 'Hook Line', desc: 'Fire a grappling hook and yank the survivor in front of you close', cd: 20, speed: 176, r: 19, home: ['Neon Rooftop', 'Jungle Temple'] },
    mothwing: { name: 'Mothwing', ability: 'Dust Veil', desc: 'A cloud of wing dust blinds nearby survivors for 4s', cd: 20, speed: 174, r: 20, home: ['Powerline Forest', 'Foggy Woods'] },
    keenwail: { name: 'Keenwail', ability: 'Keen', desc: 'A piercing wail reveals every survivor for 7s and slows them', cd: 20, speed: 170, r: 18, home: ['Frozen Citadel', 'Snowy Mountain'] },
    veilpelt: { name: 'Veilpelt', ability: 'Borrowed Face', desc: 'Wear a stolen outline: survivors lose track of you for 5s', cd: 20, speed: 180, r: 19, home: ['Rainforest Swamp', 'Jungle Temple'] },
    brinewraith: { name: 'Brinewraith', ability: 'Undertow', desc: 'A cold undertow pulls nearby survivors toward you and soaks them', cd: 20, speed: 172, r: 20, home: ['Stormy Ocean', 'Frozen Citadel'] },
    pickvein: { name: 'Pickvein', ability: 'Pick Swing', desc: 'Swing the pickaxe in a tight arc that stuns the survivor in front of you', cd: 20, speed: 168, r: 20, hp: 350, home: ['Snowy Mountain', 'Haunted Ruins'] },
    hornskew: { name: 'Hornskew', ability: 'Blade Rush', desc: 'Lower the horns and rush. Hand blades cut anyone in the path', cd: 20, speed: 178, r: 21, hp: 360, home: ['Jungle Temple', 'Rainforest Swamp'] },
    ironmaul: { name: 'Ironmaul', ability: 'Haymaker', desc: 'A heavy punch knocks the closest survivor back and stuns them', cd: 20, speed: 150, r: 28, hp: 460, home: ['Lava Colosseum', 'Static Fields'] },
  };
  const TRICKS = [
    { k: 'rainbow', name: 'Rainbow Flick', key: '1' },
    { k: 'stepover', name: 'Step-over', key: '2' },
    { k: 'elastico', name: 'Elastico', key: '3' },
    { k: 'roulette', name: 'Roulette', key: '4' },
    { k: 'nutmeg', name: 'Nutmeg', key: '5' },
    { k: 'bicycle', name: 'Bicycle Kick', key: '6' },
    { k: 'scorpion', name: 'Scorpion Kick', key: '7' },
    { k: 'rabona', name: 'Rabona', key: '8' },
  ];
  const CLOTHES = [
    { id: 'of:hoodie', name: 'Night Hoodie', price: 140, icon: '🧥' },
    { id: 'of:leather', name: 'Street Jacket', price: 180, icon: '🧥' },
    { id: 'of:denim', name: 'Denim Jacket', price: 160, icon: '🧥' },
    { id: 'of:track', name: 'Track Suit', price: 150, icon: '🏃' },
    { id: 'of:cargo', name: 'Cargo Streetwear', price: 170, icon: '👖' },
    { id: 'of:plate', name: 'Plate Armor', price: 420, icon: '🛡️' },
    { id: 'of:riot', name: 'Riot Fit', price: 380, icon: '🦺' },
    { id: 'of:scale', name: 'Scale Mail', price: 460, icon: '🐉' },
    { id: 'of:harbor', name: 'Harbor FC Jersey', price: 200, icon: '⚽' },
    { id: 'of:volt', name: 'Volt United Jersey', price: 200, icon: '⚽' },
    { id: 'of:ridge', name: 'Ridge Athletic Jersey', price: 200, icon: '⚽' },
    { id: 'of:palm', name: 'Palm City Jersey', price: 200, icon: '⚽' },
    { id: 'of:nightfc', name: 'Night FC Jersey', price: 220, icon: '⚽' },
    { id: 'of:ember', name: 'Ember SC Jersey', price: 220, icon: '⚽' },
  ];
  const GOAL_FX = [
    { id: 'fx:burst', name: 'Gold Burst', price: 0 },
    { id: 'fx:comet', name: 'Comet Trail', price: 180 },
    { id: 'fx:frost', name: 'Frost Bloom', price: 220 },
    { id: 'fx:ember', name: 'Ember Ring', price: 240 },
    { id: 'fx:prism', name: 'Prism Pop', price: 300 },
  ];
  const STADIUMS = ['Harbor Bowl', 'Frost Ring', 'Neon Cage', 'Ruin Pitch', 'Temple Court'];
  const ARCADE = ['snake', 'bricks', 'shooter', 'maze', 'rhythm', 'mole', 'race'];
  const MAPS = [
    'Powerline Forest', 'Abandoned Pizzeria Town', 'Foggy Woods', 'Static Fields',
    'Stormy Ocean', 'Rainforest Swamp', 'Snowy Mountain', 'Haunted Farm', 'Vampire Castle',
    'Fester Street', 'Neon Spire',
    ...ARENAS.map(a => a.id),
    'Neon Arcade', 'Night Pitch', 'Vice Harbor',
  ];
  const CHEATS = {
    coins: '98d71b567cec74ce9c11fed4512bc0a9e3d351f74023c377ae28dcacb7df9af1',
    speed: '315e8bf0fb3357519ac6d28f650b8e130ee624fed9a4e9a0127093410deb5094',
    heal: 'c9a1b82704fc739ef534cc035db8a472ad7994f9d968abd0336ae3677a1830ec',
    nocooldown: '7a4bfc3076b77a43a6ef64fd2967b1c97d66f75f5d310c7166ceeb0573c45b78',
    giant: '0da5657aae447b4ceab2a1c8ce5b13ec801b1ee9b113609e41f635283a55786f',
    tiny: '8ee1a26a18d401c8bf5431a6c7f1ecb5e94e4312bcf37b2a56c5b064e3d2234d',
    fly: '8a881015fd378ffe5f4507aa303823d7f1806d8647b86df6d6b2319a5f41d87a',
    supercar: '3e38910fd8568f9d5231c52a91a6a73ba3b304a3b38bfe38992d291d55b6e759',
    jet: '25b329e570b8460bf130ced205e9a650176a2c38a3d55e11dafabcaad30bda02',
    godmode: '152a69e1a34e4496c6b32e901d6754e597f5c37c9accdb7d907b45dc652e0c83',
    weapons: '7621b161207d2e424572128785d5d2b13e9605ba610d3c67dba8c6ba177e0730',
    skins: 'bff9acbf94ae696bda431f5bfabad635e69579b251ebcc64f5b1c04fb338d05b',
  };
  const STORY = [
    { id: 1, title: 'Night Dock', who: 'Mara Voss', line: 'The harbor lights died an hour ago. Check the crate by the south pier and bring back whatever is humming inside.', goal: 'Reach the south pier crate', x: 4200, y: 5480 },
    { id: 2, title: 'Glass Runner', who: 'Nico Hale', line: 'Someone tailed you from the mall. Lose them on the waterfront, then meet me under the palm row.', goal: 'Reach the palm row', x: 1800, y: 5480 },
    { id: 3, title: 'Quiet Floor', who: 'Mara Voss', line: 'A locked office on the east glass row still has the ledger. Get in, get out, do not linger.', goal: 'Reach the east glass row', x: 8400, y: 700 },
    { id: 4, title: 'Last Light', who: 'Captain Rhee', line: 'Whatever walked out of the water is heading inland. Hold the avenue until the helicopter can lift.', goal: 'Hold the avenue helipad', x: 780, y: 1540 },
  ];

  function blank(theme, W, H) {
    return { w: W, h: H, theme, walls: [], trees: [], bushes: [], vents: [], poles: [], lines: [], loot: [], bld: [], props: [], vehicles: [] };
  }
  function border(m, t) {
    m.walls.push({ x: 0, y: 0, w: m.w, h: t }, { x: 0, y: m.h - t, w: m.w, h: t }, { x: 0, y: 0, w: t, h: m.h }, { x: m.w - t, y: 0, w: t, h: m.h });
  }
  function isArena(theme) { return ARENAS.some(a => a.id === theme); }
  function arenaOf(theme) { return ARENAS.find(a => a.id === theme) || ARENAS[0]; }

  function genArena(theme) {
    const A = arenaOf(theme), W = 2800, H = 2800, m = blank(theme, W, H);
    m.arena = { id: A.id, aura: A.aura, glow: A.glow, wall: A.wall, drop: 0 };
    border(m, 40);
    const pens = [
      { x: 180, y: 180, w: 420, h: 420 },
      { x: W - 600, y: 180, w: 420, h: 420 },
      { x: 180, y: H - 600, w: 420, h: 420 },
      { x: W - 600, y: H - 600, w: 420, h: 420 },
    ];
    m.pens = pens;
    for (const p of pens) {
      const T = 28, gap = 90;
      m.walls.push({ x: p.x, y: p.y, w: p.w, h: T, aura: 1, drop: 1, mh: 9 });
      m.walls.push({ x: p.x, y: p.y + p.h - T, w: p.w / 2 - gap / 2, h: T, aura: 1, drop: 1, mh: 9 }, { x: p.x + p.w / 2 + gap / 2, y: p.y + p.h - T, w: p.w / 2 - gap / 2, h: T, aura: 1, drop: 1, mh: 9 });
      m.walls.push({ x: p.x, y: p.y, w: T, h: p.h, aura: 1, drop: 1, mh: 9 });
      m.walls.push({ x: p.x + p.w - T, y: p.y, w: T, h: p.h, aura: 1, drop: 1, mh: 9 });
    }
    m.props.push({ k: 'streetlight', x: W / 2, y: H / 2, w: 16, h: 16, solid: false });
    for (let i = 0; i < 8; i++) m.loot.push({ id: i + 1, x: 900 + (i % 4) * 280, y: 1100 + Math.floor(i / 4) * 400, kind: 'chest', a: 0 });
    return m;
  }

  function genArcade() {
    const W = 2400, H = 2000, m = blank('Neon Arcade', W, H);
    m.arcade = 1; border(m, 36);
    m.walls.push({ x: 80, y: 80, w: W - 160, h: 28, mh: 5 }, { x: 80, y: H - 108, w: W - 160, h: 28, mh: 5 }, { x: 80, y: 80, w: 28, h: H - 160, mh: 5 }, { x: W - 108, y: 80, w: 28, h: H - 160, mh: 5 });
    m.cabinets = [];
    ARCADE.forEach((game, i) => {
      const x = 280 + (i % 4) * 480, y = 360 + Math.floor(i / 4) * 620;
      m.cabinets.push({ id: i + 1, game, x, y, w: 70, h: 54 });
      m.props.push({ k: 'cabinet', x, y, w: 70, h: 54, solid: true, game });
    });
    m.tasksNeed = 4;
    return m;
  }

  function genSoccer(stadium) {
    const W = 3200, H = 2200, m = blank('Night Pitch', W, H);
    const name = stadium || STADIUMS[Math.floor(Math.random() * STADIUMS.length)];
    m.soccer = { stadium: name, score: [0, 0], ball: { x: W / 2, y: H / 2, vx: 0, vy: 0, h: 0.55 }, goalFx: null };
    border(m, 30);
    const cx = W / 2, cy = H / 2, rx = 1380, ry = 900;
    for (let i = 0; i < 48; i++) {
      const a0 = i / 48 * Math.PI * 2, a1 = (i + 1) / 48 * Math.PI * 2;
      const x0 = cx + Math.cos(a0) * rx, y0 = cy + Math.sin(a0) * ry;
      const x1 = cx + Math.cos(a1) * rx, y1 = cy + Math.sin(a1) * ry;
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      if (Math.abs(mx - cx) > rx - 80 && Math.abs(my - cy) < 160) continue;
      m.walls.push({ x: mx - 40, y: my - 18, w: 80, h: 36, mh: 6, curve: 1 });
    }
    m.goals = [{ x: cx - rx + 20, y: cy - 140, w: 50, h: 280, team: 0 }, { x: cx + rx - 70, y: cy - 140, w: 50, h: 280, team: 1 }];
    return m;
  }

  function genStory() {
    const W = 9200, H = 6800, m = blank('Vice Harbor', W, H);
    m.story = 1; m.miami = { sand: 5200, shore: 5720 };
    m.districts = ['downtown', 'neon', 'waterfront', 'docks', 'side'];
    border(m, 36);
    const shapes = ['taper', 'twist', 'artdeco', 'cantilever', 'diagrid', 'needle', 'curve', 'fins'];
    const lights = ['#ffd0a0', '#9fd0ff', '#ff7ad0', '#ffe08a', '#7af6ff'];
    const block = (x, y, w, h, floors, name, shape, light) => {
      m.walls.push({ x, y, w, h: 28, city: 10 + floors * 3, light }, { x, y: y + h - 28, w, h: 28, city: 10 + floors * 3, light }, { x, y, w: 28, h, city: 10 + floors * 3 }, { x: x + w - 28, y, w: 28, h, city: 10 + floors * 3 });
      m.bld.push({ x, y, w, h, type: 'facility', kind: 'spire', floors, light, name, shape });
    };
    const lanes = [140, 1040, 1960, 3340, 4260, 5740, 6660, 7940];
    lanes.forEach((x, i) => block(x, 160, 500, 400, 9 + (i % 6), 'DOWNTOWN ' + (i + 1), shapes[i % shapes.length], lights[i % lights.length]));
    lanes.forEach((x, i) => block(x + 20, 980, 470, 360, 5 + (i % 5), 'NEON ' + (i + 1), shapes[(i + 2) % shapes.length], lights[(i + 1) % lights.length]));
    lanes.forEach((x, i) => block(x + 30, 1760, 440, 340, 3 + (i % 4), 'SIDE ' + (i + 1), shapes[(i + 4) % shapes.length], lights[i % lights.length]));
    lanes.forEach((x, i) => block(x + 40, 2560, 400, 300, 2 + (i % 3), 'QUAY ' + (i + 1), i % 2 ? 'slab' : 'curve', '#ffe6b0'));
    lanes.forEach((x, i) => block(x + 50, 3480, 360, 260, 2 + (i % 2), 'WARE ' + (i + 1), 'midrise', '#c8d0d8'));
    lanes.slice(0, 7).forEach((x, i) => block(x + 60, 4300, 340, 240, 2, 'DOCK ' + (i + 1), 'midrise', '#c8d0d8'));
    const roadsSoon = [
      { x: 80, y: 760, w: W - 160, h: 100 }, { x: 80, y: 1500, w: W - 160, h: 100 }, { x: 80, y: 2360, w: W - 160, h: 100 },
      { x: 80, y: 3180, w: W - 160, h: 90 }, { x: 80, y: 5000, w: W - 160, h: 90 },
      { x: 900, y: 80, w: 90, h: 5000 }, { x: 3200, y: 80, w: 90, h: 5000 }, { x: 5600, y: 80, w: 90, h: 4200 }, { x: 7800, y: 80, w: 90, h: 4200 },
    ];
    const hitsRoad = (x, y, w, h) => roadsSoon.some(r => x < r.x + r.w + 24 && x + w > r.x - 24 && y < r.y + r.h + 24 && y + h > r.y - 24);
    const hitsBld = (x, y, w, h) => m.bld.some(b => x < b.x + b.w + 18 && x + w > b.x - 18 && y < b.y + b.h + 18 && y + h > b.y - 18);
    const keepClear = [[4200, 5480], [1800, 5480], [8400, 700], [780, 1540], [480, 760], [400, 800], [900, 800], [1400, 1540], [2000, 5480], [1800, 800], [2600, 1540], [3400, 800], [4200, 1540], [5000, 800], [1100, 2400], [840, 1080], [1144, 928], [1600, 700], [1752, 624]];
    const hitsKeep = (x, y, w, h) => keepClear.some(([px, py]) => px > x - 90 && px < x + w + 90 && py > y - 90 && py < y + h + 90);
    let fillN = 0;
    for (const [y, h, floors] of [[180, 340, 6], [580, 150, 5], [1000, 300, 4], [1360, 120, 4], [1624, 110, 3], [1780, 280, 3], [2120, 200, 3], [2488, 60, 2], [2580, 250, 2], [2900, 240, 2], [3300, 150, 2], [3500, 220, 2], [3780, 220, 2], [4040, 220, 2], [4320, 200, 2], [4560, 200, 2], [4780, 180, 2]]) {
      for (let x = 160; x < W - 280; x += 190) {
        const w = 160 + (fillN % 3) * 12;
        if (hitsRoad(x, y, w, h) || hitsBld(x, y, w, h) || hitsKeep(x, y, w, h)) continue;
        block(x, y, w, h, floors + (fillN % 3), 'FILL ' + (++fillN), shapes[fillN % shapes.length], lights[fillN % lights.length]);
      }
    }
    m.roads = [
      { x: 80, y: 760, w: W - 160, h: 100 },
      { x: 80, y: 1500, w: W - 160, h: 100 },
      { x: 80, y: 2360, w: W - 160, h: 100 },
      { x: 80, y: 3180, w: W - 160, h: 90 },
      { x: 80, y: 5000, w: W - 160, h: 90 },
      { x: 900, y: 80, w: 90, h: 5000 },
      { x: 3200, y: 80, w: 90, h: 5000 },
      { x: 5600, y: 80, w: 90, h: 5000 },
      { x: 7800, y: 80, w: 90, h: 4200 },
    ];
    m.landmarks = [
      { k: 'lighthouse', x: 8600, y: 5480 },
      { k: 'crane', x: 1400, y: 5480 },
      { k: 'wheel', x: 4600, y: 5360 },
    ];
    m.mission = STORY[0];
    for (let i = 0; i < 28; i++) m.trees.push({ x: 200 + i * 310, y: 5480 + (i % 3) * 40, r: 16, palm: 1 });
    m.vehicles = [
      { id: 1, x: 400, y: 800, a: 0, kind: 'solara' },
      { id: 2, x: 900, y: 800, a: 0, kind: 'cycle' },
      { id: 3, x: 1400, y: 1540, a: Math.PI, kind: 'atv' },
      { id: 4, x: 2000, y: 5480, a: 0, kind: 'ski' },
      { id: 5, x: 1800, y: 800, a: 0, kind: 'aether' },
      { id: 6, x: 2600, y: 1540, a: Math.PI, kind: 'cobalt' },
      { id: 7, x: 3400, y: 800, a: 0, kind: 'ember' },
      { id: 8, x: 4200, y: 1540, a: Math.PI, kind: 'halo' },
      { id: 9, x: 5000, y: 800, a: 0, kind: 'vanta' },
      { id: 10, x: 1100, y: 2400, a: 0, kind: 'nightfang' },
    ];
    return m;
  }

  function gen(theme, stadium) {
    if (isArena(theme)) return genArena(theme);
    if (theme === 'Neon Arcade') return genArcade();
    if (theme === 'Night Pitch') return genSoccer(stadium);
    if (theme === 'Vice Harbor') return genStory();
    return null;
  }

  function dropWalls(map) {
    if (!map || !map.arena) return;
    map.arena.drop = 1;
    for (const w of map.walls) if (w.drop) w.gone = 1;
  }

  function voteWinner(votes, fallback) {
    const tally = {};
    for (const v of Object.values(votes || {})) if (MAPS.includes(v)) tally[v] = (tally[v] || 0) + 1;
    let best = fallback || MAPS[0], n = 0;
    for (const [k, c] of Object.entries(tally)) if (c > n) { best = k; n = c; }
    return best;
  }

  function wheelPick(ids, seed) {
    if (!ids.length) return null;
    let s = (seed >>> 0) || 1;
    s = (s * 1664525 + 1013904223) >>> 0;
    return ids[s % ids.length];
  }

  return { ARENAS, ARENA_WEAPONS, WEAPON_STATS, NEW_MONSTERS, CLOTHES, GOAL_FX, STADIUMS, ARCADE, MAPS, CHEATS, STORY, TRICKS, isArena, arenaOf, gen, dropWalls, voteWinner, wheelPick };
});
