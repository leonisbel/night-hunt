// Vice Harbor dressing: photo-facade towers, scanned roads, palms, traffic, and landmarks.
import * as THREE from '../vendor/three.module.min.js';
import { pbrMat, natTex } from './gfx.js';
import { facadeFor, facadeIdFor, facadeMat, facadeTile, tiledBox } from './facade.js';
import { buildVehicle } from './models.js';

const S = 1 / 20;

function std(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.45, metalness: o.m ?? 0.12, emissive: o.e || '#000', emissiveIntensity: o.ei || 0, envMapIntensity: o.env ?? 1.1 });
}
function paint(color) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0.62, clearcoat: 0.8, clearcoatRoughness: 0.16, envMapIntensity: 1.45 });
}
function glass(color) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, metalness: 0.18, transparent: true, opacity: 0.42, clearcoat: 1, envMapIntensity: 1.6 });
}

function tower(b, i, low) {
  const g = new THREE.Group();
  const w = b.w * S * 0.9, d = b.h * S * 0.9, H = 14 + (b.floors || 3) * (low ? 3.3 : 3.55);
  const cx = (b.x + b.w / 2) * S, cz = (b.y + b.h / 2) * S;
  const shape = b.shape || 'slab';
  const id = facadeIdFor(i + (b.floors || 0), false);
  const body = facadeMat(id);
  const tile = facadeTile(id);
  const roof = pbrMat('pavement', Math.max(2, w / 1.4), Math.max(2, d / 1.4), { color: '#5c5852', r: 0.95 });
  const stone = pbrMat(i % 2 ? 'stucco' : 'concrete', 2, 2, { color: i % 3 ? '#cfc8be' : '#b7b2aa', r: 0.9 });
  const add = (bw, bh, bd, y, ry = 0, mat = body, useTile = tile) => {
    const m = new THREE.Mesh(tiledBox(bw, bh, bd, useTile), mat);
    m.position.set(0, y, 0); m.rotation.y = ry; m.castShadow = !low; m.receiveShadow = true; g.add(m);
    return m;
  };
  const podiumH = Math.min(5.2, H * 0.22);
  add(w * 1.04, podiumH, d * 1.04, podiumH / 2, 0, stone, [6.5, 6.5]);
  const shaftH = H - podiumH;
  if (shape === 'twist') {
    const n = low ? 3 : 5;
    for (let s = 0; s < n; s++) add(w * (1 - s * 0.035), shaftH / n + 0.15, d * (1 - s * 0.035), podiumH + (s + 0.5) * shaftH / n, s * 0.08);
  } else if (shape === 'needle') {
    add(w * 0.55, shaftH, d * 0.55, podiumH + shaftH / 2);
  } else if (shape === 'artdeco') {
    add(w, shaftH * 0.7, d, podiumH + shaftH * 0.35, 0, facadeMat('Facade006', { color: '#f4efe6' }), facadeTile('Facade006'));
    add(w * 0.78, shaftH * 0.3, d * 0.78, podiumH + shaftH * 0.85, 0, facadeMat('Facade002'), facadeTile('Facade002'));
  } else if (shape === 'cantilever') {
    add(w * 0.72, shaftH, d * 0.78, podiumH + shaftH / 2);
    add(w * 1.08, Math.min(4.2, shaftH * 0.18), d * 0.62, podiumH + shaftH * 0.58);
  } else if (shape === 'curve') {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(w, d) * 0.46, Math.min(w, d) * 0.5, shaftH, low ? 12 : 22), body);
    m.position.y = podiumH + shaftH / 2; m.castShadow = !low; m.receiveShadow = true; g.add(m);
  } else if (shape === 'taper') {
    add(w, shaftH * 0.62, d, podiumH + shaftH * 0.31);
    add(w * 0.82, shaftH * 0.38, d * 0.82, podiumH + shaftH * 0.81);
  } else {
    add(w, shaftH, d, podiumH + shaftH / 2);
  }
  if (!low && (shape === 'fins' || shape === 'diagrid')) {
    const finMat = pbrMat('metal', 1, 2, { color: '#d5dbe0', m: 0.72, r: 0.32 });
    for (const sx of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, shaftH * 0.9, 0.28), finMat);
      fin.position.set(sx * w * 0.5, podiumH + shaftH * 0.48, d * 0.5); g.add(fin);
    }
  }
  const parapet = new THREE.Mesh(tiledBox(w * 1.02, 0.85, d * 1.02, [4.2, 4.2]), stone);
  parapet.position.y = H + 0.28; parapet.castShadow = !low; g.add(parapet);
  const cap = new THREE.Mesh(tiledBox(w * 0.96, 0.16, d * 0.96, [3.2, 3.2]), roof);
  cap.position.y = H + 0.02; cap.receiveShadow = true; g.add(cap);
  if (!low) {
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.6, w * 0.3), 0.85, Math.min(1.8, d * 0.24)), pbrMat('metal', 1, 1, { color: '#8d969e', m: 0.78, r: 0.38 }));
    hvac.position.set(w * 0.16, H + 0.7, -d * 0.1); hvac.castShadow = true; g.add(hvac);
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.7, 10), pbrMat('metal', 1, 1, { color: '#8e969c', m: 0.7, r: 0.4 }));
    vent.position.set(-w * 0.18, H + 0.62, d * 0.12); g.add(vent);
  }
  g.position.set(cx, 0, cz);
  g.userData.h = H;
  return g;
}

export function dressHarbor(map, tier) {
  const group = new THREE.Group(); group.name = 'harbor';
  const low = tier === 'low';
  if (!map || !map.story) return { group, tick() {} };
  let ti = 0;
  for (const b of map.bld || []) if (b.kind === 'spire') group.add(tower(b, ti++, low));
  const roadMat = pbrMat('asphalt', 22, 22, { tile: true, r: 0.9, color: '#6a6762' });
  const walkMat = pbrMat('sidewalk', 10, 10, { tile: true, r: 0.92, color: '#c8c2b8' });
  const lotMat = pbrMat('pavement', 8, 8, { tile: true, r: 0.94, color: '#9e9890' });
  for (const b of map.bld || []) {
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(b.w * S + 1.6, b.h * S + 1.6), lotMat);
    lot.rotation.x = -Math.PI / 2; lot.position.set((b.x + b.w / 2) * S, 0.02, (b.y + b.h / 2) * S); lot.receiveShadow = true; group.add(lot);
  }
  for (const road of map.roads || []) {
    const rd = new THREE.Mesh(new THREE.PlaneGeometry(road.w * S, road.h * S), roadMat);
    rd.rotation.x = -Math.PI / 2; rd.position.set((road.x + road.w / 2) * S, 0.04, (road.y + road.h / 2) * S); rd.receiveShadow = true; group.add(rd);
    const alongX = road.w >= road.h;
    const walk = new THREE.Mesh(new THREE.PlaneGeometry(alongX ? road.w * S : 2.2, alongX ? 2.2 : road.h * S), walkMat);
    walk.rotation.x = -Math.PI / 2;
    walk.position.set((road.x + road.w / 2) * S + (alongX ? 0 : road.w * S * 0.5 + 1.2), 0.035, (road.y + road.h / 2) * S + (alongX ? road.h * S * 0.5 + 1.2 : 0));
    walk.receiveShadow = true; group.add(walk);
  }
  const palmMap = typeof document !== 'undefined' ? natTex('palm_card') : null;
  const palmMat = new THREE.MeshStandardMaterial({ map: palmMap, color: '#d7efc8', roughness: 0.72, alphaTest: 0.35, side: THREE.DoubleSide });
  if (!low) {
    const kinds = ['sedan', 'suv', 'pickup'];
    for (let i = 0; i < 28; i++) {
      const car = buildVehicle(kinds[i % kinds.length]);
      car.scale.setScalar(0.92);
      const road = map.roads[i % map.roads.length];
      const alongX = road.w >= road.h;
      car.position.set(alongX ? (road.x + 180 + i * 280) * S : (road.x + road.w + 36) * S, 0, alongX ? (road.y + road.h + 36) * S : (road.y + 160 + i * 240) * S);
      if (alongX) car.rotation.y = Math.PI / 2;
      group.add(car);
    }
    const bark = pbrMat('bark', 1, 2, { color: '#8a7058' });
    for (let i = 0; i < 22; i++) {
      const x = 18 + (i * 19) % Math.max(24, map.w * S - 36);
      const z = 14 + (i % 5) * 18;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.4, 8), bark);
      trunk.position.set(x, 1.2, z); trunk.castShadow = true; group.add(trunk);
      for (let k = 0; k < 6; k++) {
        const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.1), palmMat);
        const a = k / 6 * Math.PI * 2;
        leaf.position.set(x + Math.cos(a) * 0.7, 2.55, z + Math.sin(a) * 0.7);
        leaf.rotation.set(0.9, -a, 0.1); leaf.castShadow = true; group.add(leaf);
      }
    }
  }
  const lampN = low ? 10 : 36;
  const poleGeo = new THREE.CylinderGeometry(0.07, 0.1, 5.2, 8);
  const poleMat = pbrMat('metal', 1, 2, { color: '#8d949c', m: 0.75, r: 0.4 });
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampN);
  const dummy = new THREE.Object3D();
  poles.count = 0;
  for (let i = 0; i < lampN; i++) {
    const x = 16 + (i * 37) % Math.max(20, map.w * S - 30);
    const z = (map.roads[i % map.roads.length].y + 70) * S;
    dummy.position.set(x, 2.6, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    poles.setMatrixAt(poles.count++, dummy.matrix);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), std('#ffe2b0', { e: '#ffd090', ei: 1.8 }));
    bulb.position.set(x, 5.2, z); group.add(bulb);
  }
  poles.instanceMatrix.needsUpdate = true; poles.castShadow = true; group.add(poles);
  const cars = [];
  const carN = low ? 6 : 18;
  for (let i = 0; i < carN; i++) {
    const car = buildVehicle(i % 3 === 0 ? 'suv' : 'sedan');
    car.scale.setScalar(0.9);
    car.userData = { ...car.userData, z: (map.roads[i % 4].y + 40) * S, speed: 8 + (i % 4) * 2, phase: i * 40, span: map.w * S };
    group.add(car); cars.push(car);
  }
  for (const mark of map.landmarks || []) {
    const x = mark.x * S, z = mark.y * S;
    if (mark.k === 'lighthouse') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 16, 16), pbrMat('stucco', 2, 4, { color: '#f4f1ea' }));
      shaft.position.set(x, 8, z); shaft.castShadow = true; group.add(shaft);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), std('#fff4c8', { e: '#ffe08a', ei: 2.2 }));
      lamp.position.set(x, 16.4, z); group.add(lamp);
    } else if (mark.k === 'crane') {
      const steel = pbrMat('metal', 1, 2, { color: '#d8a020', m: 0.7, r: 0.4 });
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.4, 14, 0.4), steel);
      mast.position.set(x, 7, z); group.add(mast);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 0.3), steel);
      arm.position.set(x + 4, 13.5, z); group.add(arm);
    } else {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(6, 0.18, 8, 24), std('#f0f4f8', { m: 0.5, e: '#ff7ad0', ei: 0.4 }));
      wheel.position.set(x, 7, z); group.add(wheel);
    }
  }
  if (map.miami) {
    const shore = map.miami.shore * S, gw = map.w * S;
    const quay = new THREE.Mesh(new THREE.BoxGeometry(gw - 8, 0.85, 1.6), pbrMat('concrete', 24, 1, { color: '#c5bfb4', r: 0.9 }));
    quay.position.set(gw / 2, 0.32, shore - 0.5);
    quay.receiveShadow = true; group.add(quay);
  }
  return {
    group,
    tick(t) {
      for (const car of cars) {
        const u = ((t * car.userData.speed + car.userData.phase) % (car.userData.span + 20)) - 8;
        car.position.set(u, 0, car.userData.z);
      }
    },
  };
}
