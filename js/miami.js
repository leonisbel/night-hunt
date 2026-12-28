// Miami waterfront dressing for the expanded lobby: ocean, beach, palms, boardwalk, boats, pastel towers.
// Collision stays in the lobby walls. Low tier keeps the shoreline and a few palms.
import * as THREE from '../vendor/three.module.min.js';
const S = 1 / 20;

function std(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.55, metalness: o.m ?? 0.04, emissive: o.e || '#000', emissiveIntensity: o.ei || 0 });
}
function palm(x, z, h = 5.2) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, h, 7), std('#8a6238', { r: 0.85 }));
  trunk.position.y = h / 2; trunk.rotation.z = 0.08; g.add(trunk);
  const leafM = std('#2f8a3a', { r: 0.6 });
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.55, 6, 4), leafM);
    const a = i / 7 * Math.PI * 2;
    leaf.scale.set(1.6, 0.18, 0.45);
    leaf.position.set(Math.cos(a) * 0.7, h - 0.1, Math.sin(a) * 0.7);
    leaf.rotation.y = -a; g.add(leaf);
  }
  g.position.set(x, 0, z);
  return g;
}
function tower(x, z, w, d, h, color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, { r: 0.42, m: 0.08 }));
  body.position.y = h / 2; body.castShadow = true; g.add(body);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.28, d + 0.3), std('#fff6ea', { r: 0.4 }));
  trim.position.y = h * 0.72; g.add(trim);
  const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, h * 0.45, 0.08), new THREE.MeshStandardMaterial({ color: '#dff4ff', emissive: '#ffe2a8', emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.2 }));
  win.position.set(0, h * 0.55, d / 2 + 0.05); g.add(win);
  g.position.set(x, 0, z);
  return g;
}
function boat(x, z, yaw, color) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), std(color, { r: 0.35, m: 0.15 }));
  hull.scale.set(0.55, 0.28, 1.7); hull.position.y = 0.15; g.add(hull);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.9), std('#f7f1e6', { r: 0.4 }));
  cabin.position.set(0, 0.5, -0.2); g.add(cabin);
  g.position.set(x, 0.05, z); g.rotation.y = yaw;
  return g;
}

export function dressMiami(map, tier) {
  const group = new THREE.Group(); group.name = 'miami';
  if (!map || !map.miami) return { group, tick() {} };
  const low = tier === 'low';
  const M = map.miami;
  const gw = map.w * S, shore = M.shore * S, sand0 = M.sand * S;
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(gw - 2, Math.max(4, shore - sand0)), std('#f0d7a4', { r: 0.92 }));
  sand.rotation.x = -Math.PI / 2; sand.position.set(gw / 2, 0.03, (sand0 + shore) / 2); sand.receiveShadow = true; group.add(sand);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(gw + 40, Math.max(8, map.h * S - shore + 20)), new THREE.MeshStandardMaterial({ color: '#1aa0b8', roughness: 0.08, metalness: 0.35, emissive: '#0a4050', emissiveIntensity: 0.25 }));
  water.rotation.x = -Math.PI / 2; water.position.set(gw / 2, 0.02, shore + (map.h * S - shore) / 2 + 4); group.add(water);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(gw - 8, 0.12, 3.2), std('#e7d3b0', { r: 0.7 }));
  walk.position.set(gw / 2, 0.08, sand0 - 1.2); group.add(walk);

  const palmN = low ? 8 : 18;
  for (let i = 0; i < palmN; i++) {
    const x = 8 + (i * (gw - 16) / palmN);
    group.add(palm(x, sand0 + 2.5 + (i % 3) * 1.4, 4.6 + (i % 4) * 0.4));
  }
  const pastels = ['#f7c6d4', '#f6e2b8', '#c9e7f2', '#f3d0b5', '#d9c8f0', '#f8efe2'];
  const towers = low ? 4 : 8;
  for (let i = 0; i < towers; i++) {
    const x = 16 + i * ((gw - 32) / towers);
    group.add(tower(x, (M.sand - 280) * S, 7 + (i % 3), 6, 10 + (i % 4) * 3.5, pastels[i % pastels.length]));
  }
  // modern glass high-rises east of the mall
  if (map.w > 5000) {
    for (let i = 0; i < (low ? 2 : 4); i++) {
      group.add(tower((map.w - 900 + i * 160) * S, (900 + i * 420) * S, 8, 8, 22 + i * 6, i % 2 ? '#d5e4ee' : '#f4f7fb'));
    }
  }
  const boats = low ? 3 : 6;
  for (let i = 0; i < boats; i++) group.add(boat(18 + i * (gw / boats), shore + 8 + (i % 2) * 4, 0.4 + i * 0.3, i % 2 ? '#f4f7fb' : '#ff8a6a'));

  return {
    group,
    tick(t) {
      water.position.y = 0.02 + Math.sin(t * 0.7) * 0.03;
    },
  };
}
