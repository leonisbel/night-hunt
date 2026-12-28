// Vice Harbor dressing: districts, varied towers, wet roads, traffic, streetlights, and landmarks.
import * as THREE from '../vendor/three.module.min.js';

const S = 1 / 20;

function std(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.45, metalness: o.m ?? 0.12, emissive: o.e || '#000', emissiveIntensity: o.ei || 0, envMapIntensity: o.env ?? 1.1 });
}
function glass(color) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.06, metalness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.08, envMapIntensity: 1.5 });
}

function tower(b, i, low) {
  const g = new THREE.Group();
  const w = b.w * S * 0.86, d = b.h * S * 0.86, H = 18 + (b.floors || 3) * (low ? 3.6 : 6.2);
  const cx = (b.x + b.w / 2) * S, cz = (b.y + b.h / 2) * S;
  const shape = b.shape || 'taper';
  const body = glass(b.light || '#d5e6f2');
  const add = (bw, bh, bd, y, ry = 0, mat = body) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    m.position.set(0, y, 0); m.rotation.y = ry; m.castShadow = !low; m.receiveShadow = true; g.add(m);
  };
  if (shape === 'twist') {
    const n = low ? 3 : 7;
    for (let s = 0; s < n; s++) add(w * (1 - s * 0.06), H / n + 0.2, d * (1 - s * 0.06), (s + 0.5) * H / n, s * 0.16);
  } else if (shape === 'taper' || shape === 'needle') {
    add(w * (shape === 'needle' ? 0.42 : 1), H * 0.55, d * (shape === 'needle' ? 0.42 : 1), H * 0.28);
    add(w * 0.62, H * 0.28, d * 0.62, H * 0.68);
    add(w * 0.28, H * 0.2, d * 0.28, H * 0.9);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(w * 0.08, H * 0.16, 8), std('#f4f7fb', { m: 0.4, r: 0.25 }));
    spire.position.y = H * 1.06; g.add(spire);
  } else if (shape === 'artdeco') {
    add(w, H * 0.62, d, H * 0.31, 0, std('#f3e2c4', { r: 0.4 }));
    add(w * 0.72, H * 0.22, d * 0.72, H * 0.72, 0, std('#fff6ea', { r: 0.35 }));
    add(w * 0.4, H * 0.16, d * 0.4, H * 0.9, 0, std('#ffe7b0', { e: '#ffd080', ei: 0.3 }));
  } else if (shape === 'cantilever') {
    add(w * 0.7, H, d * 0.7, H / 2);
    add(w * 1.15, H * 0.16, d * 0.55, H * 0.62);
  } else if (shape === 'diagrid') {
    add(w, H, d, H / 2, 0, glass('#9ec4e0'));
    if (!low) for (let k = 0; k < 6; k++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, H * 0.9, 0.12), std('#e8eef4', { m: 0.7, r: 0.25 }));
      bar.position.set(-w * 0.4 + k * w * 0.16, H / 2, d / 2 + 0.05); bar.rotation.z = 0.5; g.add(bar);
    }
  } else if (shape === 'curve') {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.42, w * 0.5, H, low ? 10 : 18), glass('#cfe6f4'));
    m.position.y = H / 2; g.add(m);
  } else if (shape === 'fins') {
    add(w, H, d, H / 2, 0, glass('#d7c48a'));
    if (!low) for (const sx of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, H * 0.86, 0.4), std('#fff4d0', { e: '#ffe7a0', ei: 0.45 }));
      fin.position.set(sx * w * 0.48, H * 0.48, d / 2); g.add(fin);
    }
  } else {
    add(w, H * 0.7, d, H * 0.35);
    add(w * 0.8, H * 0.3, d * 0.8, H * 0.82);
  }
  if (!low) {
    const rows = Math.min(10, Math.floor(H / 4));
    const win = new THREE.MeshStandardMaterial({ color: '#fff4d8', emissive: '#ffe2a8', emissiveIntensity: 0.55, roughness: 0.15 });
    for (let r = 0; r < rows; r++) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.45, 0.06), win);
      pane.position.set(0, 3 + r * 3.2, d / 2 + 0.04); g.add(pane);
    }
  }
  g.position.set(cx, 0, cz);
  g.userData.h = H;
  return g;
}

export function dressHarbor(map, tier) {
  const group = new THREE.Group(); group.name = 'harbor';
  const low = tier === 'low';
  if (!map || !map.story) return { group, tick() {} };
  for (const b of map.bld || []) if (b.kind === 'spire') group.add(tower(b, 0, low));
  const roadMat = new THREE.MeshStandardMaterial({ color: '#1a222c', roughness: 0.12, metalness: 0.55, envMapIntensity: 1.4 });
  const walkMat = new THREE.MeshStandardMaterial({ color: '#c8c2b6', roughness: 0.86, metalness: 0.04 });
  const lotMat = new THREE.MeshStandardMaterial({ color: '#8d8680', roughness: 0.9 });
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
  if (!low) {
    const parked = ['#c43a3a', '#2a4a7a', '#e8e4dc', '#1a1c22', '#d8a020'];
    for (let i = 0; i < 28; i++) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.52, 1.4), std(parked[i % parked.length], { m: 0.5, r: 0.3 }));
      body.position.y = 0.48; car.add(body);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.38, 1.22), glass('#b9d4e4'));
      cab.position.set(-0.15, 0.86, 0); car.add(cab);
      const road = map.roads[i % map.roads.length];
      const alongX = road.w >= road.h;
      car.position.set(alongX ? (road.x + 180 + i * 280) * S : (road.x + road.w + 36) * S, 0, alongX ? (road.y + road.h + 36) * S : (road.y + 160 + i * 240) * S);
      if (alongX) car.rotation.y = Math.PI / 2;
      group.add(car);
    }
    for (let i = 0; i < 22; i++) {
      const x = 18 + (i * 19) % Math.max(24, map.w * S - 36);
      const z = 14 + (i % 5) * 18;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.4, 6), std('#8d6236', { r: 0.88 }));
      trunk.position.set(x, 1.2, z); group.add(trunk);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 6), std('#2f9a42', { r: 0.7 }));
      crown.position.set(x, 2.7, z); group.add(crown);
    }
  }
  const lampN = low ? 10 : 36;
  for (let i = 0; i < lampN; i++) {
    const x = 16 + (i * 37) % Math.max(20, map.w * S - 30);
    const z = (map.roads[i % map.roads.length].y + 70) * S;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 5.2, 6), std('#2a3038', { m: 0.6 }));
    pole.position.set(x, 2.6, z); group.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), std('#ffe2b0', { e: '#ffd090', ei: 1.8 }));
    bulb.position.set(x, 5.2, z); group.add(bulb);
  }
  const cars = [];
  const carN = low ? 6 : 18;
  for (let i = 0; i < carN; i++) {
    const car = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.55, 1.5), std(['#c43a3a', '#2a4a7a', '#e8e4dc', '#1a1c22'][i % 4], { m: 0.55, r: 0.28 }));
    body.position.y = 0.5; car.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 1.3), glass('#b9d4e4'));
    cab.position.set(-0.2, 0.9, 0); car.add(cab);
    car.userData = { z: (map.roads[i % 4].y + 40) * S, speed: 8 + (i % 4) * 2, phase: i * 40, span: map.w * S };
    group.add(car); cars.push(car);
  }
  for (const mark of map.landmarks || []) {
    const x = mark.x * S, z = mark.y * S;
    if (mark.k === 'lighthouse') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 16, 12), std('#f4f1ea', { r: 0.4 }));
      shaft.position.set(x, 8, z); group.add(shaft);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), std('#fff4c8', { e: '#ffe08a', ei: 2.2 }));
      lamp.position.set(x, 16.4, z); group.add(lamp);
    } else if (mark.k === 'crane') {
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.4, 14, 0.4), std('#d8a020', { m: 0.4 }));
      mast.position.set(x, 7, z); group.add(mast);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 0.3), std('#d8a020', { m: 0.4 }));
      arm.position.set(x + 4, 13.5, z); group.add(arm);
    } else {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(6, 0.18, 8, 24), std('#f0f4f8', { m: 0.5, e: '#ff7ad0', ei: 0.4 }));
      wheel.position.set(x, 7, z); group.add(wheel);
    }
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
