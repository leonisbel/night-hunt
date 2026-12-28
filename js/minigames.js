// Short original arcade cabinets. Each game is playable with keys or taps.
export const GAMES = {
  snake: 'Coil Run',
  bricks: 'Brick Break',
  shooter: 'Star Lane',
  maze: 'Maze Bite',
  rhythm: 'Pulse Keys',
  mole: 'Burrow Bash',
  race: 'Lane Dash',
};

export function startMini(kind, root, onWin) {
  root.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.width = 480; canvas.height = 320;
  canvas.style.width = 'min(480px, 92vw)';
  canvas.style.height = 'auto';
  canvas.style.background = '#08080c';
  canvas.style.borderRadius = '10px';
  root.appendChild(canvas);
  const g = canvas.getContext('2d');
  const keys = {};
  const down = e => { keys[e.code] = 1; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault(); };
  const up = e => { keys[e.code] = 0; };
  addEventListener('keydown', down); addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    keys.tap = { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
  });
  let alive = true, won = false;
  const stop = () => { alive = false; removeEventListener('keydown', down); removeEventListener('keyup', up); };
  const win = () => { if (won) return; won = true; stop(); onWin && onWin(); };

  if (kind === 'snake') {
    let body = [{ x: 8, y: 8 }], dir = { x: 1, y: 0 }, food = { x: 14, y: 10 }, acc = 0;
    const tick = () => {
      if (!alive) return;
      if (keys.ArrowLeft || keys.KeyA) dir = { x: -1, y: 0 };
      if (keys.ArrowRight || keys.KeyD) dir = { x: 1, y: 0 };
      if (keys.ArrowUp || keys.KeyW) dir = { x: 0, y: -1 };
      if (keys.ArrowDown || keys.KeyS) dir = { x: 0, y: 1 };
      acc++;
      if (acc % 8 === 0) {
        const n = { x: body[0].x + dir.x, y: body[0].y + dir.y };
        if (n.x < 0 || n.y < 0 || n.x > 23 || n.y > 15 || body.some(b => b.x === n.x && b.y === n.y)) { stop(); return; }
        body.unshift(n);
        if (n.x === food.x && n.y === food.y) { food = { x: 2 + Math.floor(Math.random() * 20), y: 2 + Math.floor(Math.random() * 12) }; if (body.length >= 8) return win(); }
        else body.pop();
      }
      g.fillStyle = '#08080c'; g.fillRect(0, 0, 480, 320);
      g.fillStyle = '#3dff8a'; body.forEach(b => g.fillRect(b.x * 20, b.y * 20, 18, 18));
      g.fillStyle = '#ff5a3a'; g.fillRect(food.x * 20, food.y * 20, 18, 18);
      requestAnimationFrame(tick);
    };
    tick();
  } else if (kind === 'bricks') {
    let px = 200, bx = 240, by = 240, vx = 3, vy = -3;
    const bricks = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) bricks.push({ x: 20 + x * 56, y: 24 + y * 22, on: 1 });
    const tick = () => {
      if (!alive) return;
      if (keys.ArrowLeft || keys.KeyA) px -= 7;
      if (keys.ArrowRight || keys.KeyD) px += 7;
      px = Math.max(0, Math.min(400, px));
      bx += vx; by += vy;
      if (bx < 6 || bx > 474) vx *= -1;
      if (by < 6) vy *= -1;
      if (by > 292 && bx > px && bx < px + 80) vy = -Math.abs(vy);
      if (by > 320) { stop(); return; }
      for (const b of bricks) if (b.on && bx > b.x && bx < b.x + 50 && by > b.y && by < b.y + 16) { b.on = 0; vy *= -1; }
      if (bricks.every(b => !b.on)) return win();
      g.fillStyle = '#08080c'; g.fillRect(0, 0, 480, 320);
      g.fillStyle = '#9ad0ff'; g.fillRect(px, 300, 80, 10);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 6, 0, 7); g.fill();
      g.fillStyle = '#ff7a3a'; bricks.forEach(b => { if (b.on) g.fillRect(b.x, b.y, 50, 16); });
      requestAnimationFrame(tick);
    };
    tick();
  } else if (kind === 'shooter') {
    let x = 240, shots = [], foes = [], t = 0, score = 0;
    const tick = () => {
      if (!alive) return;
      t++;
      if (keys.ArrowLeft || keys.KeyA) x -= 6;
      if (keys.ArrowRight || keys.KeyD) x += 6;
      x = Math.max(16, Math.min(464, x));
      if ((keys.Space || keys.tap) && t % 8 === 0) shots.push({ x, y: 280 });
      keys.tap = null;
      if (t % 28 === 0) foes.push({ x: 30 + Math.random() * 420, y: 10 });
      shots.forEach(s => s.y -= 8); foes.forEach(f => f.y += 2.2);
      for (const s of shots) for (const f of foes) if (Math.hypot(s.x - f.x, s.y - f.y) < 16) { f.y = 999; s.y = -9; score++; }
      shots = shots.filter(s => s.y > 0); foes = foes.filter(f => f.y < 330);
      if (score >= 8) return win();
      g.fillStyle = '#08080c'; g.fillRect(0, 0, 480, 320);
      g.fillStyle = '#7af6ff'; g.fillRect(x - 12, 286, 24, 16);
      g.fillStyle = '#fff'; shots.forEach(s => g.fillRect(s.x - 2, s.y, 4, 10));
      g.fillStyle = '#ff5a8a'; foes.forEach(f => g.fillRect(f.x - 10, f.y, 20, 14));
      requestAnimationFrame(tick);
    };
    tick();
  } else if (kind === 'maze') {
    const walls = new Set(['2,2', '3,2', '4,2', '6,4', '6,5', '6,6', '3,7', '4,7', '8,3', '9,3']);
    let p = { x: 1, y: 1 }, goal = { x: 10, y: 8 }, cool = 0;
    const tick = () => {
      if (!alive) return;
      cool--;
      if (cool <= 0) {
        let nx = p.x, ny = p.y;
        if (keys.ArrowLeft || keys.KeyA) nx--;
        else if (keys.ArrowRight || keys.KeyD) nx++;
        else if (keys.ArrowUp || keys.KeyW) ny--;
        else if (keys.ArrowDown || keys.KeyS) ny++;
        if (nx !== p.x || ny !== p.y) { cool = 8; if (nx >= 0 && ny >= 0 && nx < 12 && ny < 10 && !walls.has(nx + ',' + ny)) p = { x: nx, y: ny }; }
      }
      if (p.x === goal.x && p.y === goal.y) return win();
      g.fillStyle = '#08080c'; g.fillRect(0, 0, 480, 320);
      g.fillStyle = '#334'; for (const w of walls) { const [x, y] = w.split(',').map(Number); g.fillRect(x * 40, y * 32, 38, 30); }
      g.fillStyle = '#ffe08a'; g.fillRect(goal.x * 40 + 8, goal.y * 32 + 6, 22, 18);
      g.fillStyle = '#7dff9a'; g.fillRect(p.x * 40 + 8, p.y * 32 + 6, 22, 18);
      requestAnimationFrame(tick);
    };
    tick();
  } else if (kind === 'rhythm') {
    const notes = [40, 80, 120, 160, 200, 240].map((t, i) => ({ t, lane: i % 4, hit: 0 }));
    let frame = 0, score = 0;
    const tick = () => {
      if (!alive) return;
      frame++;
      const lane = keys.KeyD || keys.ArrowLeft ? 0 : keys.KeyF || keys.ArrowDown ? 1 : keys.KeyJ || keys.ArrowUp ? 2 : keys.KeyK || keys.ArrowRight ? 3 : -1;
      for (const n of notes) if (!n.hit && lane === n.lane && Math.abs(frame - n.t) < 10) { n.hit = 1; score++; }
      if (frame > 270) return score >= 4 ? win() : stop();
      g.fillStyle = '#08080c'; g.fillRect(0, 0, 480, 320);
      g.fillStyle = '#333'; g.fillRect(0, 250, 480, 4);
      notes.forEach(n => { if (n.hit) return; const y = 250 - (n.t - frame) * 3; g.fillStyle = '#ff7ad8'; g.fillRect(60 + n.lane * 100, y, 50, 14); });
      requestAnimationFrame(tick);
    };
    tick();
  } else if (kind === 'mole') {
    let score = 0, mole = { x: 80, y: 80, on: 40 };
    const tick = () => {
      if (!alive) return;
      mole.on--;
      if (mole.on <= 0) mole = { x: 40 + Math.random() * 380, y: 40 + Math.random() * 220, on: 36 };
      if (keys.tap && Math.hypot(keys.tap.x - mole.x, keys.tap.y - mole.y) < 28) { score++; mole.on = 0; }
      keys.tap = null;
      if (score >= 6) return win();
      g.fillStyle = '#1a2810'; g.fillRect(0, 0, 480, 320);
      g.fillStyle = '#c8a060'; g.beginPath(); g.arc(mole.x, mole.y, 22, 0, 7); g.fill();
      requestAnimationFrame(tick);
    };
    tick();
  } else {
    let x = 240, t = 0, obs = [];
    const tick = () => {
      if (!alive) return;
      t++;
      if (keys.ArrowLeft || keys.KeyA) x -= 6;
      if (keys.ArrowRight || keys.KeyD) x += 6;
      x = Math.max(40, Math.min(440, x));
      if (t % 24 === 0) obs.push({ x: 60 + Math.random() * 360, y: -20 });
      obs.forEach(o => o.y += 5);
      if (obs.some(o => Math.abs(o.x - x) < 28 && o.y > 270 && o.y < 310)) { stop(); return; }
      obs = obs.filter(o => o.y < 340);
      if (t > 280) return win();
      g.fillStyle = '#101018'; g.fillRect(0, 0, 480, 320);
      g.fillStyle = '#444'; g.fillRect(30, 0, 8, 320); g.fillRect(442, 0, 8, 320);
      g.fillStyle = '#7af6ff'; g.fillRect(x - 16, 280, 32, 20);
      g.fillStyle = '#ff5a3a'; obs.forEach(o => g.fillRect(o.x - 16, o.y, 32, 18));
      requestAnimationFrame(tick);
    };
    tick();
  }
  return stop;
}
