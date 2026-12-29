// Neon Spire dressing: a dense downtown of glass and steel towers, storefronts, traffic and a far skyline.
// Traffic, drones, bridges and the horizon skyline do not collide. Counts shrink on the low tier.
import * as THREE from '../vendor/three.module.min.js';
import { pbrMat } from './gfx.js';
import { facadeMat, facadeTile, tiledBox as facadeBox } from './facade.js';

const S = 1 / 20;
const BUDGET = {
  low: { fly: 4, drone: 4, lamp: 10, sky: 28, steam: 0, bridge: 0, shaft: 0, parked: 8 },
  med: { fly: 8, drone: 8, lamp: 18, sky: 48, steam: 4, bridge: 4, shaft: 3, parked: 16 },
  high: { fly: 12, drone: 12, lamp: 28, sky: 72, steam: 8, bridge: 8, shaft: 6, parked: 24 },
  ultra: { fly: 14, drone: 16, lamp: 36, sky: 96, steam: 10, bridge: 10, shaft: 8, parked: 32 },
};
const SHOPS = ['LUMEN MART', 'COPPER NOODLE', 'VOID CAFE', 'PULSE ARCADE', 'MIST TEA', 'IRON BAKERY', 'DRIFT RECORDS', 'ASH BOOKS'];
const NEON = ['#3ee0ff', '#ff3ec8', '#ffb020', '#b388ff', '#7dffc3'];
const STONE = ['#8d97a3', '#6f7c88', '#9aa3ad', '#5c6874', '#a8b0b8'];

function holo(text, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#05070ee6'; g.fillRect(0, 0, 512, 160);
  g.strokeStyle = color; g.lineWidth = 8; g.strokeRect(12, 12, 488, 136);
  g.fillStyle = color; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = color; g.shadowBlur = 22; g.fillText(text, 256, 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false });
}
function facadeTex(accent, stone) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = stone; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#1a222c';
  for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 256, 3);
  for (let y = 6; y < 512; y += 32) for (let x = 6; x < 256; x += 28) {
    const n = (x * 13 + y * 7) % 17;
    const lit = n > 3;
    g.fillStyle = !lit ? '#15202c' : n > 13 ? '#ffe7b0' : n > 9 ? '#d7f3ff' : '#f0c98a';
    g.fillRect(x, y, 18, 20);
    g.fillStyle = '#0c1218'; g.fillRect(x + 8, y, 2, 20);
    if (lit) { g.fillStyle = accent; g.globalAlpha = 0.35; g.fillRect(x, y + 18, 18, 2); g.globalAlpha = 1; }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
function tiledBox(w, h, d, tile = 7.5) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const faces = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    const ru = Math.max(1, faces[f][0] / tile), rv = Math.max(1, faces[f][1] / tile);
    for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * ru, uv.getY(k) * rv); }
  }
  uv.needsUpdate = true;
  return geo;
}
function std(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.42, metalness: o.m ?? 0.28, emissive: o.e || '#000', emissiveIntensity: o.ei || 0 });
}
function heightOf(b) {
  const floors = b.floors || 4;
  if (b.shape === 'needle') return 78 + floors * 6;
  if (b.shape === 'slab' || b.shape === 'midrise') return 16 + floors * 4.4;
  return 38 + floors * 7.4;
}

export function dressFuture(map, tier) {
  const group = new THREE.Group(); group.name = 'future';
  const B = BUDGET[tier] || BUDGET.high;
  const low = tier === 'low';
  const steel = std('#c5d0da', { m: 0.82, r: 0.22 });
  const dark = std('#1a212b', { m: 0.45, r: 0.42 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#9eb4c6', roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.55, emissive: '#1a3040', emissiveIntensity: 0.25 });
  const facades = {};
  const facade = (accent, stone) => {
    const key = accent + stone;
    if (facades[key]) return facades[key];
    const ids = ['Facade014', 'Facade015', 'Facade001', 'Facade009', 'Facade008', 'Facade002'];
    const id = ids[Math.abs(accent.length + stone.length + key.length) % ids.length];
    const mat = facadeMat(id, { night: true, color: '#f4f1ea', ei: low ? 0.55 : 0.9 });
    mat.userData.tile = facadeTile(id);
    return facades[key] = mat;
  };
  const neonMats = NEON.map(c => std('#10141c', { e: c, ei: 2.4, m: 0.3, r: 0.28 }));
  const spires = (map.bld || []).filter(b => b.kind === 'spire');
  const dummy = new THREE.Object3D();
  const flick = [];

  const addBox = (w, h, d, mat, x, y, z, ry = 0, tile = 0) => {
    const geo = tile ? facadeBox(w, h, d, tile) : new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = !low; m.receiveShadow = true; group.add(m); return m;
  };

  spires.forEach((b, i) => {
    const H = heightOf(b);
    const w = b.w * S * 0.9, d = b.h * S * 0.9;
    const cx = (b.x + b.w / 2) * S, cz = (b.y + b.h / 2) * S;
    const col = b.light || NEON[i % NEON.length];
    const mat = facade(col, STONE[i % STONE.length]);
    const shape = b.shape || 'setback';
    const shaft = (bw, bh, bd, x, y, z, ry = 0) => addBox(bw, bh, bd, mat, x, y, z, ry, mat.userData.tile || 36);
    if (low || shape === 'slab' || shape === 'midrise') {
      shaft(w, H, d, cx, H / 2, cz);
    } else if (shape === 'needle') {
      shaft(w * 0.46, H, d * 0.46, cx, H / 2, cz);
      shaft(w * 0.7, H * 0.16, d * 0.7, cx, H * 0.1, cz);
    } else if (shape === 'taper') {
      shaft(w, H * 0.46, d, cx, H * 0.23, cz);
      shaft(w * 0.72, H * 0.32, d * 0.72, cx, H * 0.62, cz);
      shaft(w * 0.42, H * 0.22, d * 0.42, cx, H * 0.89, cz);
    } else if (shape === 'twist') {
      const steps = low ? 3 : 6;
      for (let s = 0; s < steps; s++) {
        const sc = 1 - s * 0.07;
        shaft(w * sc, H / steps + 0.25, d * sc, cx, (s + 0.5) * (H / steps), cz, s * 0.14);
      }
    } else if (shape === 'diagrid') {
      shaft(w, H, d, cx, H / 2, cz);
      if (!low) for (let k = 0; k < 5; k++) addBox(0.16, H * 0.92, 0.16, steel, cx - w * 0.4 + k * w * 0.2, H / 2, cz + d * 0.48, 0.45);
    } else if (shape === 'cantilever') {
      shaft(w * 0.62, H, d * 0.7, cx, H / 2, cz);
      shaft(w * 1.05, H * 0.16, d * 0.5, cx, H * 0.62, cz);
    } else if (shape === 'artdeco') {
      shaft(w, H * 0.58, d, cx, H * 0.29, cz);
      shaft(w * 0.7, H * 0.24, d * 0.7, cx, H * 0.7, cz);
      shaft(w * 0.38, H * 0.18, d * 0.38, cx, H * 0.9, cz);
    } else if (shape === 'curve') {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(w, d) * 0.42, Math.min(w, d) * 0.5, H, low ? 10 : 18), mat);
      cyl.position.set(cx, H / 2, cz); cyl.castShadow = !low; group.add(cyl);
    } else if (shape === 'fins') {
      shaft(w, H, d, cx, H / 2, cz);
      if (!low) for (const sx of [-1, 1]) addBox(0.18, H * 0.84, 0.45, neonMats[i % neonMats.length], cx + sx * w * 0.48, H * 0.48, cz + d * 0.42);
    } else {
      shaft(w, H * 0.5, d, cx, H * 0.25, cz);
      shaft(w * 0.76, H * 0.28, d * 0.76, cx, H * 0.64, cz);
      shaft(w * 0.48, H * 0.22, d * 0.48, cx, H * 0.89, cz);
    }
    addBox(w * 1.04, 4.2, d * 1.04, dark, cx, 2.1, cz);
    const shopGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 2.4, 0.08), glass);
    shopGlass.position.set(cx, 1.7, cz - d * 0.53); group.add(shopGlass);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(8.5, w * 0.72), 1.05), holo(SHOPS[i % SHOPS.length], col));
    sign.position.set(cx, 3.55, cz - d * 0.54); group.add(sign);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.12, 0.12), neonMats[i % neonMats.length]);
    strip.position.set(cx, 4.35, cz - d * 0.52); group.add(strip); flick.push(strip);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.16, 0.16), neonMats[(i + 2) % neonMats.length]);
    crown.position.set(cx, H + 0.15, cz - d * 0.2); group.add(crown); flick.push(crown);
    if (!low) {
      const ledge = addBox(w * 0.98, 0.18, d * 0.98, steel, cx, Math.min(H * 0.5, 22), cz);
      ledge.castShadow = false;
    }
    if (!low && i % 3 === 0) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(3.2, w * 0.22), Math.min(3.2, w * 0.22), 0.18, 16), steel);
      pad.position.set(cx, H + 0.2, cz); group.add(pad);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.min(2.2, w * 0.16), 0.06, 6, 16), neonMats[i % neonMats.length]);
      ring.rotation.x = Math.PI / 2; ring.position.set(cx, H + 0.32, cz); group.add(ring);
    }
    const mastH = shape === 'needle' || i % 4 === 0 ? 9 : 4.5;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, mastH, 6), steel);
    mast.position.set(cx, H + mastH / 2, cz); group.add(mast);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ff4a4a' : col }));
    beacon.position.set(cx, H + mastH + 0.2, cz); group.add(beacon); flick.push(beacon);
    if (!low && b.name && i % 4 === 0) {
      const board = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(10, w * 0.7), 1.8), holo(b.name, col));
      board.position.set(cx, Math.min(H * 0.42, 26), cz - d * 0.52); group.add(board); flick.push(board);
    }
  });

  if (B.bridge) {
    let made = 0;
    for (let i = 0; i < spires.length && made < B.bridge; i++) {
      const a = spires[i], b = spires[i + 1];
      if (!b || Math.abs(a.y - b.y) > 8) continue;
      const y = 18 + (i % 3) * 6;
      const x0 = (a.x + a.w) * S, x1 = b.x * S;
      const z = (a.y + a.h / 2) * S;
      const len = Math.max(1, x1 - x0);
      addBox(len, 0.55, 2.1, steel, (x0 + x1) / 2, y, z);
      const glow = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.12), neonMats[i % neonMats.length]);
      glow.position.set((x0 + x1) / 2, y - 0.32, z); group.add(glow);
      made++;
    }
  }

  const roadMat = new THREE.MeshStandardMaterial({ color: '#1c232b', roughness: 0.08, metalness: 0.62, envMapIntensity: 1.6 });
  const spanX = map.w * S, spanZ = map.h * S;
  for (const y of map.roadY || []) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(spanX - 8, 11.4), roadMat);
    road.rotation.x = -Math.PI / 2; road.position.set(spanX / 2, 0.04, y * S); road.receiveShadow = true; group.add(road);
  }
  for (const x of map.roadX || []) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(11.4, spanZ - 8), roadMat);
    road.rotation.x = -Math.PI / 2; road.position.set(x * S, 0.045, spanZ / 2); road.receiveShadow = true; group.add(road);
  }
  const stripe = new THREE.MeshBasicMaterial({ color: '#f2f6fa' });
  const lane = new THREE.MeshBasicMaterial({ color: '#e6c15a' });
  for (const x of map.roadX || []) for (const y of map.roadY || []) {
    for (let k = -4; k <= 4; k++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 2.6), stripe);
      bar.position.set(x * S + k * 0.72, 0.06, y * S); group.add(bar);
    }
  }
  for (const y of map.roadY || []) for (let x = 12; x < spanX - 12; x += 8) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.025, 0.16), lane);
    dash.position.set(x, 0.055, y * S); group.add(dash);
  }

  const nLamp = B.lamp;
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.1, 5.4, 6), steel, nLamp);
  const heads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.85, 0.08, 0.22), neonMats[0], nLamp);
  const pots = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 0.55, 1.1), std('#2a3340', { m: 0.35, r: 0.45 }), nLamp);
  const leaves = new THREE.InstancedMesh(new THREE.SphereGeometry(0.55, 8, 6), std('#1f6a48', { r: 0.7, e: '#0a3020', ei: 0.15 }), nLamp);
  poles.count = heads.count = pots.count = leaves.count = 0;
  group.add(poles, heads, pots, leaves);
  const roadsX = map.roadX || [map.w / 2], roadsY = map.roadY || [map.h / 2];
  for (let i = 0; i < nLamp; i++) {
    const alongX = i % 2 === 0;
    const x = alongX ? 12 + (i * 19) % Math.max(20, spanX - 24) : roadsX[i % roadsX.length] * S + (i % 4 < 2 ? 6.2 : -6.2);
    const z = alongX ? roadsY[i % roadsY.length] * S + (i % 4 < 2 ? 6.1 : -6.1) : 12 + (i * 17) % Math.max(20, spanZ - 24);
    dummy.position.set(x, 2.7, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    poles.setMatrixAt(poles.count++, dummy.matrix);
    dummy.position.set(x, 5.45, z); dummy.updateMatrix(); heads.setMatrixAt(heads.count++, dummy.matrix);
    dummy.position.set(x + 1.8, 0.28, z); dummy.updateMatrix(); pots.setMatrixAt(pots.count++, dummy.matrix);
    dummy.position.set(x + 1.8, 0.95, z); dummy.scale.set(1, 0.8, 1); dummy.updateMatrix(); leaves.setMatrixAt(leaves.count++, dummy.matrix);
    dummy.scale.set(1, 1, 1);
  }
  poles.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = pots.instanceMatrix.needsUpdate = leaves.instanceMatrix.needsUpdate = true;

  if (!low) {
    const boards = [['VOID MARKET', '#ff3ec8'], ['GLASS ORBIT', '#3ee0ff'], ['DRIFT HALL', '#ffb020'], ['NIGHT ANNEX', '#b388ff'], ['LUMEN ARC', '#7dffc3']];
    boards.forEach((pair, i) => {
      const board = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 3.4), holo(pair[0], pair[1]));
      const x = (roadsX[i % roadsX.length] || 800) * S;
      const z = (roadsY[(i + 2) % roadsY.length] || 800) * S;
      board.position.set(x + 8, 9 + (i % 2) * 3, z - 7);
      group.add(board); flick.push(board);
    });
  }

  const trains = [];
  for (const rail of map.rails || []) {
    const z = rail.y * S;
    addBox(spanX * 0.92, 0.4, 1.5, steel, spanX / 2, 16.5, z);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(spanX * 0.92, 0.07, 0.28), neonMats[0]);
    glow.position.set(spanX / 2, 16.2, z); group.add(glow); flick.push(glow);
    const nPillar = low ? 5 : 9;
    for (let i = 0; i < nPillar; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 16.5, 8), steel);
      p.position.set(14 + i * (spanX * 0.84 / nPillar), 8.2, z); group.add(p);
    }
    for (let i = 0; i < (low ? 1 : 2); i++) {
      const car = new THREE.Group();
      car.add(new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.45, 1.7), std(i ? '#f4fbff' : '#ffe6f6', { m: 0.72, r: 0.18, e: '#9ad7ff', ei: 0.4 })));
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.4, 1.3), new THREE.MeshBasicMaterial({ color: '#7af6ff' }));
      nose.position.set(4.1, 0, 0); car.add(nose);
      car.userData = { z, y: 17.5, speed: 12 + i * 5, phase: i * 48 };
      group.add(car); trains.push(car);
    }
  }

  const flyers = [];
  const lanes = map.lanes || [];
  for (let i = 0; i < B.fly; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.42, 1.15), std(i % 2 ? '#e7f6ff' : '#ffd6ee', { m: 0.7, r: 0.18, e: '#8fd0ff', ei: 0.5 })));
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 0.72), new THREE.MeshPhysicalMaterial({ color: '#9fd8ff', roughness: 0.04, metalness: 0.15, transparent: true, opacity: 0.72, emissive: '#7af6ff', emissiveIntensity: 0.45 }));
    cab.position.set(0.25, 0.3, 0); g.add(cab);
    const under = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 0.38), new THREE.MeshBasicMaterial({ color: NEON[i % NEON.length] }));
    under.position.y = -0.24; g.add(under);
    const lane = lanes[i % Math.max(1, lanes.length)];
    const axis = lane && lane.axis === 'z' ? 'z' : 'x';
    g.userData = {
      axis, y: 24 + (i % 4) * 5,
      z: lane ? (lane.axis === 'z' ? (lane.x + lane.w / 2) * S : (lane.y + lane.h / 2) * S) : 30 + i * 10,
      speed: 16 + (i % 5) * 3, phase: i * 19,
    };
    if (axis === 'z') g.rotation.y = Math.PI / 2;
    group.add(g); flyers.push(g);
  }

  const parkedBody = new THREE.InstancedMesh(new THREE.BoxGeometry(3.7, 0.55, 1.55), std('#2c3848', { m: 0.62, r: 0.22 }), B.parked);
  const parkedCab = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 0.42, 1.35), new THREE.MeshPhysicalMaterial({ color: '#9ec4d8', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.55 }), B.parked);
  parkedBody.count = parkedCab.count = 0; group.add(parkedBody, parkedCab);
  for (let i = 0; i < B.parked; i++) {
    const alongAve = i < Math.ceil(B.parked * 0.45);
    const x = alongAve ? roadsX[0] * S + (i % 2 ? 4.5 : -4.5) : 16 + (i * 23) % Math.max(20, spanX - 30);
    const z = alongAve ? 18 + (i * 11) % Math.max(20, spanZ - 36) : roadsY[i % roadsY.length] * S + (i % 2 ? 4.4 : -4.4);
    dummy.position.set(x, 0.38, z); dummy.rotation.set(0, alongAve ? Math.PI / 2 : 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    parkedBody.setMatrixAt(parkedBody.count++, dummy.matrix);
    dummy.position.set(x, 0.78, z); dummy.updateMatrix();
    parkedCab.setMatrixAt(parkedCab.count++, dummy.matrix);
  }
  parkedBody.instanceMatrix.needsUpdate = parkedCab.instanceMatrix.needsUpdate = true;
  const walkMat = std('#3a4450', { r: 0.7, m: 0.08 });
  for (const x of roadsX) {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, spanZ - 10), walkMat);
    walk.position.set(x * S + 6.6, 0.05, spanZ / 2); walk.receiveShadow = true; group.add(walk);
    const walk2 = walk.clone(); walk2.position.x = x * S - 6.6; group.add(walk2);
  }

  const drones = [];
  const dMat = std('#d7f6ff', { e: '#7af6ff', ei: 2.0, m: 0.4, r: 0.25 });
  for (let i = 0; i < B.drone; i++) {
    const b = spires[i % Math.max(1, spires.length)];
    if (!b) break;
    const d = new THREE.Group();
    d.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), dMat));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 10), neonMats[i % neonMats.length]);
    ring.rotation.x = Math.PI / 2; d.add(ring);
    d.userData = { cx: (b.x + b.w / 2) * S, cz: (b.y + b.h / 2) * S, r: 7 + (i % 3) * 2, y: 14 + (b.floors || 3) * 1.4, sp: 0.4 + i * 0.03 };
    group.add(d); drones.push(d);
  }

  const steam = [];
  for (let i = 0; i < B.steam; i++) {
    const v = (map.vents || [])[i];
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), new THREE.MeshBasicMaterial({ color: '#d5e4ee', transparent: true, opacity: 0.28, depthWrite: false }));
    puff.userData = { x: v ? v.x * S : 20 + i * 8, z: v ? v.y * S : 24, phase: i * 0.7 };
    group.add(puff); steam.push(puff);
  }

  for (let i = 0; i < B.shaft; i++) {
    const shaft = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 10, 1, true), new THREE.MeshBasicMaterial({ color: NEON[i % NEON.length], transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    const x = (roadsX[i % roadsX.length] || 700) * S;
    const z = (roadsY[i % roadsY.length] || 700) * S;
    shaft.position.set(x + 4, 4.6, z + 4); group.add(shaft);
  }

  const skyN = B.sky;
  const skyMesh = new THREE.InstancedMesh(facadeBox(1, 1, 1, 0.22), facade(NEON[1], '#6d7884'), skyN);
  skyMesh.count = 0; group.add(skyMesh);
  for (let i = 0; i < skyN; i++) {
    const side = i % 4;
    const t = (i / skyN);
    const h = 28 + (i * 17) % 70;
    const w = 6 + (i % 5) * 2.2;
    let x, z;
    if (side === 0) { x = -18 - (i % 3) * 8; z = t * spanZ; }
    else if (side === 1) { x = spanX + 18 + (i % 3) * 8; z = t * spanZ; }
    else if (side === 2) { x = t * spanX; z = -18 - (i % 3) * 8; }
    else { x = t * spanX; z = spanZ + 18 + (i % 3) * 8; }
    dummy.position.set(x, h / 2, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(w, h, w * 0.8); dummy.updateMatrix();
    skyMesh.setMatrixAt(skyMesh.count++, dummy.matrix);
  }
  skyMesh.instanceMatrix.needsUpdate = true;

  return {
    group,
    tick(t) {
      const span = spanX + 36;
      for (const g of flyers) {
        const u = ((t * g.userData.speed + g.userData.phase) % span) - 12;
        if (g.userData.axis === 'z') g.position.set(g.userData.z, g.userData.y, u);
        else g.position.set(u, g.userData.y, g.userData.z);
      }
      for (const c of trains) {
        const x = ((t * c.userData.speed + c.userData.phase) % span) - 12;
        c.position.set(x, c.userData.y, c.userData.z);
      }
      for (const d of drones) {
        const a = t * d.userData.sp;
        d.position.set(d.userData.cx + Math.cos(a) * d.userData.r, d.userData.y + Math.sin(a * 2) * 1.1, d.userData.cz + Math.sin(a) * d.userData.r);
      }
      for (const p of steam) {
        const k = (t * 0.35 + p.userData.phase) % 1;
        p.position.set(p.userData.x, 0.4 + k * 3.2, p.userData.z);
        p.scale.setScalar(0.6 + k * 1.4);
        p.material.opacity = 0.32 * (1 - k);
      }
      for (let i = 0; i < flick.length; i++) {
        const m = flick[i].material; if (!m) continue;
        const f = 0.55 + 0.45 * Math.sin(t * (2.1 + i * 0.15) + i);
        if (m.emissiveIntensity != null && m.emissive) m.emissiveIntensity = 0.7 + f * 1.5;
        if (m.opacity != null && m.transparent && flick[i].geometry && flick[i].geometry.type === 'PlaneGeometry') m.opacity = 0.72 + f * 0.24;
      }
    },
  };
}
