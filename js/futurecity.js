// Neon Spire dressing: a dense downtown of varied towers, storefronts, traffic and a far skyline.
// Traffic, drones, bridges and the horizon skyline do not collide. Counts shrink on the low tier.
import * as THREE from '../vendor/three.module.min.js';

const S = 1 / 20;
const BUDGET = {
  low: { fly: 4, drone: 4, lamp: 10, sky: 28, steam: 0, bridge: 0, shaft: 0, parked: 8 },
  med: { fly: 8, drone: 8, lamp: 18, sky: 48, steam: 4, bridge: 4, shaft: 3, parked: 16 },
  high: { fly: 12, drone: 12, lamp: 28, sky: 72, steam: 8, bridge: 8, shaft: 6, parked: 24 },
  ultra: { fly: 14, drone: 16, lamp: 36, sky: 96, steam: 10, bridge: 10, shaft: 8, parked: 32 },
};
const SHOPS = ['LUMEN MART', 'COPPER NOODLE', 'VOID CAFE', 'PULSE ARCADE', 'MIST TEA', 'IRON BAKERY', 'DRIFT RECORDS', 'ASH BOOKS'];
const NEON = ['#3ee0ff', '#ff3ec8', '#ffb020', '#b388ff', '#7dffc3'];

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
function facadeTex(hex) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#1a2430'; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = '#c5d4e2'; g.lineWidth = 2;
  for (let y = 0; y <= 256; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
  for (let x = 0; x <= 128; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 2; y < 256; y += 16) for (let x = 2; x < 128; x += 16) {
    const lit = ((x * 5 + y * 3) % 40) > 6;
    g.fillStyle = !lit ? '#243040' : ((x + y) % 48 === 0 ? '#ffd27a' : (x % 32 === 0 ? '#ff7ad4' : hex));
    g.fillRect(x, y, 12, 12);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function std(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.42, metalness: o.m ?? 0.28, emissive: o.e || '#000', emissiveIntensity: o.ei || 0 });
}
function heightOf(b) {
  const floors = b.floors || 4;
  if (b.shape === 'needle') return 78 + floors * 6;
  if (b.shape === 'slab' || b.shape === 'midrise') return 14 + floors * 4.2;
  return 36 + floors * 7.2;
}

export function dressFuture(map, tier) {
  const group = new THREE.Group(); group.name = 'future';
  const B = BUDGET[tier] || BUDGET.high;
  const low = tier === 'low';
  const steel = std('#c5d0da', { m: 0.78, r: 0.24 });
  const dark = std('#141820', { m: 0.4, r: 0.5 });
  const facades = {};
  const facade = (hex) => facades[hex] || (facades[hex] = new THREE.MeshPhysicalMaterial({
    map: facadeTex(hex), emissiveMap: facadeTex(hex), color: '#f2f7fb', emissive: hex, emissiveIntensity: low ? 0.85 : 1.15,
    roughness: 0.14, metalness: 0.62, envMapIntensity: 1.35, clearcoat: low ? 0 : 0.55, clearcoatRoughness: 0.18,
  }));
  const neonMats = NEON.map(c => std('#10141c', { e: c, ei: 2.1, m: 0.3, r: 0.28 }));
  const spires = (map.bld || []).filter(b => b.kind === 'spire');
  const dummy = new THREE.Object3D();
  const flick = [];

  const addBox = (w, h, d, mat, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = !low; m.receiveShadow = true; group.add(m); return m;
  };

  spires.forEach((b, i) => {
    const H = heightOf(b);
    const w = b.w * S * 0.9, d = b.h * S * 0.9;
    const cx = (b.x + b.w / 2) * S, cz = (b.y + b.h / 2) * S;
    const col = b.light || NEON[i % NEON.length];
    const mat = facade(col);
    const shape = b.shape || 'setback';
    if (low || shape === 'slab' || shape === 'midrise') {
      addBox(w, H, d, mat, cx, H / 2, cz);
    } else if (shape === 'needle') {
      addBox(w * 0.42, H, d * 0.42, mat, cx, H / 2, cz);
      addBox(w * 0.62, H * 0.18, d * 0.62, mat, cx, H * 0.12, cz);
    } else if (shape === 'taper') {
      addBox(w, H * 0.46, d, mat, cx, H * 0.23, cz);
      addBox(w * 0.72, H * 0.32, d * 0.72, mat, cx, H * 0.62, cz);
      addBox(w * 0.42, H * 0.22, d * 0.42, mat, cx, H * 0.89, cz);
    } else if (shape === 'twist') {
      const steps = 5;
      for (let s = 0; s < steps; s++) {
        const sc = 1 - s * 0.08;
        addBox(w * sc, H / steps + 0.2, d * sc, mat, cx, (s + 0.5) * (H / steps), cz, s * 0.16);
      }
    } else {
      addBox(w, H * 0.52, d, mat, cx, H * 0.26, cz);
      addBox(w * 0.74, H * 0.28, d * 0.74, mat, cx, H * 0.66, cz);
      addBox(w * 0.46, H * 0.2, d * 0.46, mat, cx, H * 0.9, cz);
    }
    const podium = addBox(w * 1.02, 3.4, d * 1.02, dark, cx, 1.7, cz);
    podium.castShadow = false;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(8.5, w * 0.72), 1.15), holo(SHOPS[i % SHOPS.length], col));
    sign.position.set(cx, 2.5, cz - d * 0.52); group.add(sign);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.1, 0.1), neonMats[i % neonMats.length]);
    strip.position.set(cx, 3.55, cz - d * 0.5); group.add(strip); flick.push(strip);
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
    if (!low && b.name && i % 5 === 0) {
      const board = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(10, w * 0.7), 1.8), holo(b.name, col));
      board.position.set(cx, Math.min(H * 0.55, 28), cz - d * 0.52); group.add(board); flick.push(board);
    }
  });

  // sky bridges between neighboring towers
  if (B.bridge) {
    let made = 0;
    for (let i = 0; i < spires.length && made < B.bridge; i++) {
      const a = spires[i], b = spires[i + 1];
      if (!b || Math.abs(a.y - b.y) > 8) continue;
      const y = 16 + (i % 3) * 6;
      const x0 = (a.x + a.w) * S, x1 = b.x * S;
      const z = (a.y + a.h / 2) * S;
      const len = Math.max(1, x1 - x0);
      addBox(len, 0.45, 1.6, steel, (x0 + x1) / 2, y, z);
      const glow = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.12), neonMats[i % neonMats.length]);
      glow.position.set((x0 + x1) / 2, y - 0.28, z); group.add(glow);
      made++;
    }
  }

  // wet streets and crosswalks
  const roadMat = new THREE.MeshStandardMaterial({ color: '#1a1e24', roughness: 0.18, metalness: 0.42, envMapIntensity: 1.2 });
  const spanX = map.w * S, spanZ = map.h * S;
  for (const y of map.roadY || []) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(spanX - 8, 9.2), roadMat);
    road.rotation.x = -Math.PI / 2; road.position.set(spanX / 2, 0.04, y * S); road.receiveShadow = true; group.add(road);
  }
  for (const x of map.roadX || []) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(9.2, spanZ - 8), roadMat);
    road.rotation.x = -Math.PI / 2; road.position.set(x * S, 0.045, spanZ / 2); road.receiveShadow = true; group.add(road);
  }
  const stripe = new THREE.MeshBasicMaterial({ color: '#e8eef4' });
  for (const x of map.roadX || []) for (const y of map.roadY || []) {
    for (let k = -3; k <= 3; k++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 2.4), stripe);
      bar.position.set(x * S + k * 0.7, 0.06, y * S); group.add(bar);
    }
  }

  // planters, lamps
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
    const x = alongX ? 12 + (i * 19) % Math.max(20, spanX - 24) : roadsX[i % roadsX.length] * S + (i % 4 < 2 ? 5.4 : -5.4);
    const z = alongX ? roadsY[i % roadsY.length] * S + (i % 4 < 2 ? 5.2 : -5.2) : 12 + (i * 17) % Math.max(20, spanZ - 24);
    dummy.position.set(x, 2.7, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    poles.setMatrixAt(poles.count++, dummy.matrix);
    dummy.position.set(x, 5.45, z); dummy.updateMatrix(); heads.setMatrixAt(heads.count++, dummy.matrix);
    dummy.position.set(x + 1.8, 0.28, z); dummy.updateMatrix(); pots.setMatrixAt(pots.count++, dummy.matrix);
    dummy.position.set(x + 1.8, 0.95, z); dummy.scale.set(1, 0.8, 1); dummy.updateMatrix(); leaves.setMatrixAt(leaves.count++, dummy.matrix);
    dummy.scale.set(1, 1, 1);
  }
  poles.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = pots.instanceMatrix.needsUpdate = leaves.instanceMatrix.needsUpdate = true;

  // holographic billboards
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

  // maglev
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

  // flying cars on several sky lanes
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

  // street-level parked cars, visual only
  const parked = new THREE.InstancedMesh(new THREE.BoxGeometry(3.6, 0.7, 1.5), std('#2a3344', { m: 0.55, r: 0.28 }), B.parked);
  parked.count = 0; group.add(parked);
  for (let i = 0; i < B.parked; i++) {
    const y = roadsY[i % roadsY.length] * S + (i % 2 ? 3.6 : -3.6);
    const x = 16 + (i * 23) % Math.max(20, spanX - 30);
    dummy.position.set(x, 0.4, y); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    parked.setMatrixAt(parked.count++, dummy.matrix);
  }
  parked.instanceMatrix.needsUpdate = true;

  // drones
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

  // steam
  const steam = [];
  for (let i = 0; i < B.steam; i++) {
    const v = (map.vents || [])[i];
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), new THREE.MeshBasicMaterial({ color: '#d5e4ee', transparent: true, opacity: 0.28, depthWrite: false }));
    puff.userData = { x: v ? v.x * S : 20 + i * 8, z: v ? v.y * S : 24, phase: i * 0.7 };
    group.add(puff); steam.push(puff);
  }

  // light shafts
  for (let i = 0; i < B.shaft; i++) {
    const shaft = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 10, 1, true), new THREE.MeshBasicMaterial({ color: NEON[i % NEON.length], transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    const x = (roadsX[i % roadsX.length] || 700) * S;
    const z = (roadsY[i % roadsY.length] || 700) * S;
    shaft.position.set(x + 4, 4.6, z + 4); group.add(shaft);
  }

  // distant skyline filling the horizon
  const skyN = B.sky;
  const skyMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), facade(NEON[0]), skyN);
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
