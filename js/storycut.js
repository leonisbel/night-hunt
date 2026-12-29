// Vice Harbor story intro: letterbox, camera sweeps, title cards, and dialogue. Tap or click skips.
// World units: Vice Harbor map coordinates divided by 20.
const SHOTS = [
  { t: 0, cam: { x: 230, y: 128, z: 214, lx: 230, ly: 22, lz: 36 }, title: 'VICE HARBOR', sub: 'A Night Hunt story' },
  { t: 3.2, cam: { x: 150, y: 86, z: 168, lx: 230, ly: 18, lz: 42 }, title: '', sub: '' },
  { t: 6.2, cam: { x: 196, y: 9, z: 258, lx: 210, ly: 2.4, lz: 274 }, title: 'MARA VOSS', sub: 'The harbor lights died an hour ago.' },
  { t: 9.4, cam: { x: 76, y: 8, z: 258, lx: 90, ly: 2.2, lz: 274 }, title: 'NICO HALE', sub: 'Someone tailed you from the mall.' },
  { t: 12.4, cam: { x: 28, y: 11, z: 66, lx: 39, ly: 3, lz: 77 }, title: 'CAPTAIN RHEE', sub: 'Hold the avenue until the helicopter can lift.' },
  { t: 15.4, cam: { x: 198, y: 8, z: 256, lx: 210, ly: 2, lz: 274 }, title: 'MISSION 1', sub: 'Night Dock' },
];
const END = 18.2;

export function storyShots() { return SHOTS.map(s => ({ ...s, cam: { ...s.cam } })); }

export function startStoryCut({ reduced = false, mission = null, onDone = () => {} } = {}) {
  const root = document.getElementById('storycut');
  const title = document.getElementById('storycuttitle');
  const sub = document.getElementById('storycutsub');
  if (!root) { onDone(); return { tick() { return null; }, skip() {}, active: false }; }
  const shots = storyShots();
  if (mission && mission.title) shots[shots.length - 1].title = 'MISSION ' + mission.id;
  if (mission && mission.title) shots[shots.length - 1].sub = mission.title + ' — ' + mission.goal;
  const t0 = performance.now();
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    root.classList.add('hide');
    document.body.classList.remove('storycut');
    root.onclick = null;
    onDone();
  };
  root.classList.remove('hide');
  document.body.classList.add('storycut');
  root.onclick = finish;
  const skip = document.getElementById('storycutskip');
  if (skip) skip.onclick = e => { e.stopPropagation(); finish(); };
  const leave = document.getElementById('storycutleave');
  if (leave) leave.onclick = e => { e.stopPropagation(); finish(); if (typeof window.NHLeaveStory === 'function') window.NHLeaveStory(); };
  const paint = shot => {
    if (title) title.textContent = shot.title || '';
    if (sub) sub.textContent = shot.sub || '';
  };
  paint(shots[0]);
  return {
    get active() { return !done; },
    skip: finish,
    tick(now) {
      if (done) return null;
      const elapsed = (now - t0) / 1000;
      if (reduced) {
        const shot = shots[Math.min(shots.length - 1, Math.floor(elapsed / 1.1))];
        paint(shot);
        if (elapsed >= 4.6) finish();
        return shot.cam;
      }
      if (elapsed >= END) { finish(); return null; }
      let shot = shots[0];
      for (const s of shots) if (elapsed >= s.t) shot = s;
      const next = shots[shots.indexOf(shot) + 1];
      paint(shot);
      if (!next) return shot.cam;
      const u = Math.max(0, Math.min(1, (elapsed - shot.t) / Math.max(0.001, next.t - shot.t)));
      const mix = (a, b) => a + (b - a) * u;
      return { x: mix(shot.cam.x, next.cam.x), y: mix(shot.cam.y, next.cam.y), z: mix(shot.cam.z, next.cam.z), lx: mix(shot.cam.lx, next.cam.lx), ly: mix(shot.cam.ly, next.cam.ly), lz: mix(shot.cam.lz, next.cam.lz) };
    },
  };
}
