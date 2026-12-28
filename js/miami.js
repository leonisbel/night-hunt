// Miami waterfront dressing for the expanded lobby: ocean, beach, palms, boardwalk, boats, pastel towers.
// Collision stays in the lobby walls. Low tier keeps the shoreline and a few palms.
import * as THREE from '../vendor/three.module.min.js';
const S = 1 / 20;

function std(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.55, metalness: o.m ?? 0.04, emissive: o.e || '#000', emissiveIntensity: o.ei || 0, envMapIntensity: o.env ?? 1 });
}
function palm(x, z, h = 6.4) {
  const g = new THREE.Group();
  const trunkM = std('#8d6236', { r: 0.88 });
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.13 - i * 0.008, 0.16 - i * 0.008, h / 5, 8), trunkM);
    seg.position.set(Math.sin(i * 0.18) * 0.08, (i + 0.5) * (h / 5), 0);
    seg.rotation.z = 0.06; seg.castShadow = true; g.add(seg);
  }
  const leafM = new THREE.MeshStandardMaterial({ color: '#2f9a42', roughness: 0.58, side: THREE.DoubleSide });
  for (let i = 0; i < 11; i++) {
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 2.35), leafM);
    const a = i / 11 * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.85, h - 0.05, Math.sin(a) * 0.85);
    leaf.rotation.set(0.95, -a, 0.15);
    leaf.castShadow = true; g.add(leaf);
  }
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), std('#3d7a34', { r: 0.7 }));
  crown.position.y = h; g.add(crown);
  g.position.set(x, 0, z);
  return g;
}
function artDeco(x, z, w, d, h, color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, { r: 0.42, m: 0.08, env: 1.15 }));
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const step = new THREE.Mesh(new THREE.BoxGeometry(w * 0.74, h * 0.14, d * 0.74), std(color, { r: 0.4 }));
  step.position.y = h + h * 0.07; g.add(step);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.4, h * 0.1, d * 0.4), std('#fff8ee', { r: 0.32 }));
  cap.position.y = h + h * 0.18; g.add(cap);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.2, d + 0.4), std('#fff6ea', { r: 0.36 }));
  trim.position.y = h * 0.82; g.add(trim);
  const fin = std('#fffaf2', { r: 0.38 });
  for (const sx of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.18, h * 0.78, 0.18), fin);
    f.position.set(sx * w * 0.44, h * 0.42, d / 2 + 0.06); g.add(f);
  }
  const winM = new THREE.MeshStandardMaterial({ color: '#e7f6ff', emissive: '#ffe7b0', emissiveIntensity: 0.55, roughness: 0.1, metalness: 0.28 });
  const rows = Math.max(3, Math.round(h / 3.2));
  for (let row = 0; row < rows; row++) for (let col = 0; col < 4; col++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.14, 0.85, 0.06), winM);
    win.position.set((col - 1.5) * w * 0.2, 2.1 + row * ((h - 3.2) / rows), d / 2 + 0.04); g.add(win);
  }
  const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.08, 1.2), std('#ff8aa0', { r: 0.5 }));
  awning.position.set(0, 2.6, d / 2 + 0.55); g.add(awning);
  const neon = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 0.18, 0.08), new THREE.MeshStandardMaterial({ color: '#ffd0e4', emissive: '#ff7ab0', emissiveIntensity: 1.4, roughness: 0.3 }));
  neon.position.set(0, 3.5, d / 2 + 0.08); g.add(neon);
  g.position.set(x, 0, z);
  return g;
}
function glassTower(x, z, w, d, h) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshPhysicalMaterial({ color: '#d5e6f2', roughness: 0.06, metalness: 0.5, clearcoat: 0.85, clearcoatRoughness: 0.08, envMapIntensity: 1.55 }));
  body.position.y = h / 2; body.castShadow = true; g.add(body);
  const band = new THREE.MeshStandardMaterial({ color: '#f4fbff', emissive: '#cfe8ff', emissiveIntensity: 0.4, roughness: 0.12, metalness: 0.35 });
  for (let y = 2.2; y < h - 1; y += 2.2) {
    const row = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.62, 0.06), band);
    row.position.set(0, y, d / 2 + 0.04); g.add(row);
  }
  g.position.set(x, 0, z);
  return g;
}
function boat(x, z, yaw, color) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1.35, 14, 10), std(color, { r: 0.28, m: 0.22 }));
  hull.scale.set(0.62, 0.32, 1.85); hull.position.y = 0.18; g.add(hull);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.58, 1.1), std('#f7f1e6', { r: 0.34 }));
  cabin.position.set(0, 0.64, -0.15); g.add(cabin);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.28, 0.06), new THREE.MeshPhysicalMaterial({ color: '#b9e4f4', roughness: 0.05, transparent: true, opacity: 0.55 }));
  glass.position.set(0, 0.72, 0.4); g.add(glass);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.6, 6), std('#eee8dc', { r: 0.4 }));
  mast.position.set(0, 1.8, 0.1); g.add(mast);
  g.position.set(x, 0.02, z); g.rotation.y = yaw;
  return g;
}
function umbrella(x, z, color) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), std('#f4efe6', { r: 0.5 }));
  pole.position.y = 0.9; g.add(pole);
  const top = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.38, 12), std(color, { r: 0.55 }));
  top.position.y = 1.85; g.add(top);
  g.position.set(x, 0, z);
  return g;
}

function megaTower(x, z, style, h) {
  const g = new THREE.Group();
  const glassM = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.05, metalness: 0.48, clearcoat: 0.9, clearcoatRoughness: 0.06, envMapIntensity: 1.6 });
  const add = (geo, mat, y, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.rotation.y = ry; m.castShadow = true; g.add(m); return m; };
  if (style === 'twist') {
    for (let i = 0; i < 8; i++) add(new THREE.BoxGeometry(11 - i * 0.45, h / 8 + 0.3, 11 - i * 0.45), glassM('#cfe6f6'), (i + 0.5) * h / 8, i * 0.18);
  } else if (style === 'spire') {
    add(new THREE.CylinderGeometry(2.2, 7.2, h * 0.78, 12), glassM('#d7ecf8'), h * 0.39);
    add(new THREE.ConeGeometry(2.1, h * 0.28, 10), glassM('#f4fbff'), h * 0.9);
  } else if (style === 'deco') {
    add(new THREE.BoxGeometry(14, h * 0.62, 12), std('#f6e2c4', { r: 0.38 }), h * 0.31);
    add(new THREE.BoxGeometry(10, h * 0.22, 9), std('#fff6ea', { r: 0.32 }), h * 0.72);
    add(new THREE.BoxGeometry(5, h * 0.16, 5), std('#ffe7b0', { e: '#ffd080', ei: 0.35 }), h * 0.9);
  } else if (style === 'cantilever') {
    add(new THREE.BoxGeometry(9, h, 9), glassM('#b9d4ea'), h / 2);
    add(new THREE.BoxGeometry(16, h * 0.14, 7), glassM('#e8f4fc'), h * 0.62);
  } else {
    add(new THREE.BoxGeometry(12, h, 10), glassM(style === 'gold' ? '#e6d3a0' : '#9ec4e4'), h / 2);
    for (let y = 4; y < h - 2; y += 3.4) add(new THREE.BoxGeometry(11.2, 0.18, 10.2), std('#f4fbff', { e: '#cfe8ff', ei: 0.25 }), y);
    for (let y = 3; y < h - 3; y += 4.2) add(new THREE.BoxGeometry(10.4, 1.1, 10.3), std('#1a2834', { e: '#ffe2a8', ei: 0.35, r: 0.2 }), y);
  }
  for (let y = 6; y < h - 6; y += 5.2) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(style === 'spire' ? 6.4 : 10.6, 0.7, style === 'spire' ? 6.4 : 10.4), std('#15202c', { e: '#ffe6b0', ei: 0.42, r: 0.18 }));
    band.position.y = y; g.add(band);
  }
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 8, 6), std('#e8eef4', { m: 0.6 }));
  crown.position.y = h + 4; g.add(crown);
  g.position.set(x, 0, z);
  return g;
}

export function dressMiami(map, tier) {
  const group = new THREE.Group(); group.name = 'miami';
  if (!map || !map.miami) return { group, tick() {} };
  const low = tier === 'low';
  const M = map.miami;
  const gw = map.w * S, shore = M.shore * S, sand0 = M.sand * S;
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(gw - 2, Math.max(8, shore - sand0 + 6)), std('#f3ddb0', { r: 0.94 }));
  sand.rotation.x = -Math.PI / 2; sand.position.set(gw / 2, 0.03, (sand0 + shore) / 2); sand.receiveShadow = true; group.add(sand);
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(gw + 90, Math.max(18, map.h * S - shore + 50)),
    new THREE.MeshPhysicalMaterial({ color: '#1496b4', roughness: 0.05, metalness: 0.48, clearcoat: 0.9, clearcoatRoughness: 0.06, emissive: '#0a5060', emissiveIntensity: 0.16 }),
  );
  water.rotation.x = -Math.PI / 2; water.position.set(gw / 2, 0.015, shore + (map.h * S - shore) / 2 + 8); group.add(water);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(gw - 8, 0.16, 4.6), std('#efe0c4', { r: 0.62 }));
  walk.position.set(gw / 2, 0.1, sand0 - 1.4); walk.receiveShadow = true; group.add(walk);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(gw - 10, 0.08, 0.08), std('#f7f1e4', { r: 0.4, m: 0.2 }));
  rail.position.set(gw / 2, 0.85, sand0 + 0.6); group.add(rail);
  const postN = low ? 10 : 32;
  for (let i = 0; i < postN; i++) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 6), std('#f7f1e4', { r: 0.4 }));
    post.position.set(8 + i * ((gw - 16) / postN), 0.48, sand0 + 0.6); group.add(post);
  }

  const palmN = low ? 12 : 28;
  for (let i = 0; i < palmN; i++) {
    const x = 10 + (i * (gw - 20) / palmN);
    group.add(palm(x, sand0 + 3.4 + (i % 3) * 1.7, 6.1 + (i % 4) * 0.5));
  }
  const pastels = ['#f7c6d4', '#f6e2b8', '#c9e7f2', '#f3d0b5', '#d9c8f0', '#f8efe2', '#ffd0c4'];
  const towers = low ? 6 : 11;
  for (let i = 0; i < towers; i++) {
    const x = 16 + i * ((gw - 32) / towers);
    group.add(artDeco(x, (M.sand - 280) * S, 9.2 + (i % 3), 7.4, 13 + (i % 5) * 3.4, pastels[i % pastels.length]));
  }
  const inland = low ? 4 : 8;
  for (let i = 0; i < inland; i++) {
    group.add(artDeco(22 + i * ((gw - 40) / inland), 118 + (i % 2) * 8, 10, 8, 11 + (i % 4) * 2.6, pastels[(i + 2) % pastels.length]));
  }
  if (map.w > 5000 && !map.story) {
    const styles = ['twist', 'spire', 'deco', 'cantilever', 'gold', 'glass'];
    const heights = [118, 146, 132, 124, 108, 156];
    const n = low ? 4 : 6;
    for (let i = 0; i < n; i++) group.add(megaTower(248 + i * 18, 78 + (i % 2) * 10, styles[i], low ? heights[i] * 0.72 : heights[i]));
    for (let i = 0; i < (low ? 2 : 6); i++) {
      group.add(glassTower((map.w - 1100 + i * 160) * S, (820 + i * 340) * S, 9.4, 9.4, 42 + i * 8));
    }
  }
  const boats = low ? 5 : 10;
  for (let i = 0; i < boats; i++) group.add(boat(18 + i * (gw / boats), shore + 5.5 + (i % 2) * 4.8, 0.2 + i * 0.18, i % 2 ? '#f4f7fb' : '#ff8a6a'));
  group.add(boat(68, shore + 7, 0.4, '#f7fbff'));
  group.add(boat(84, shore + 11, -0.3, '#ff8a6a'));
  group.add(boat(98, shore + 8, 0.55, '#f4f7fb'));
  if (!low) {
    const cols = ['#ff6b8a', '#ffd36a', '#7ad0ff', '#ffffff'];
    for (let i = 0; i < 10; i++) group.add(umbrella(18 + i * 26, sand0 + 8.5 + (i % 2) * 2.2, cols[i % cols.length]));
  }

  return {
    group,
    tick(t) {
      water.position.y = 0.015 + Math.sin(t * 0.7) * 0.035;
    },
  };
}
