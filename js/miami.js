// Miami waterfront dressing for the expanded lobby: ocean, beach, palms, boardwalk, boats, pastel towers.
// Collision stays in the lobby walls. Low tier keeps the shoreline and a few palms.
import * as THREE from '../vendor/three.module.min.js';
import { pbrMat, waterMat } from './gfx.js';
import { facadeMat, facadeTile, tiledBox } from './facade.js';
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
  const leafMap = typeof document !== 'undefined' ? new THREE.TextureLoader().load(new URL('../models/nature/palm_card.png', import.meta.url).href) : null;
  if (leafMap) leafMap.colorSpace = THREE.SRGBColorSpace;
  const leafM = new THREE.MeshStandardMaterial({ map: leafMap, color: '#d7efc4', roughness: 0.62, alphaTest: 0.32, side: THREE.DoubleSide });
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
  const podium = new THREE.Mesh(tiledBox(w * 1.04, 3.4, d * 1.04, [5.5, 5.5]), pbrMat('stucco', 2, 1, { color, r: 0.82 }));
  podium.position.y = 1.7; podium.castShadow = true; podium.receiveShadow = true; g.add(podium);
  const body = new THREE.Mesh(tiledBox(w, h - 3.2, d, facadeTile('Facade015')), facadeMat('Facade015', { color: '#f7f4ee', r: 0.62 }));
  body.position.y = 3.2 + (h - 3.2) / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const roof = new THREE.Mesh(tiledBox(w * 0.98, 0.18, d * 0.98, [3, 3]), pbrMat('pavement', 3, 3, { color: '#6d6860', r: 0.94 }));
  roof.position.y = h + 0.08; g.add(roof);
  const parapet = new THREE.Mesh(tiledBox(w * 1.02, 0.7, d * 1.02, [4, 4]), pbrMat('stucco', 2, 1, { color: '#f7f1e6', r: 0.8 }));
  parapet.position.y = h + 0.42; g.add(parapet);
  const fin = pbrMat('stucco', 1, 2, { color: '#fffaf2', r: 0.55 });
  for (const sx of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.16, h * 0.72, 0.16), fin);
    f.position.set(sx * w * 0.46, h * 0.48, d / 2 + 0.05); g.add(f);
  }
  const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.08, 1.2), std('#c45d6e', { r: 0.55 }));
  awning.position.set(0, 2.7, d / 2 + 0.55); g.add(awning);
  g.position.set(x, 0, z);
  return g;
}
function glassTower(x, z, w, d, h) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(tiledBox(w, h, d, facadeTile('Facade014')), facadeMat('Facade014', { color: '#eef3f6', r: 0.42, m: 0.28 }));
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const roof = new THREE.Mesh(tiledBox(w * 0.96, 0.16, d * 0.96, [3, 3]), pbrMat('pavement', 3, 3, { color: '#5a5854', r: 0.94 }));
  roof.position.y = h + 0.08; g.add(roof);
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, 0.65, d * 1.02), pbrMat('concrete', 2, 1, { color: '#d5dbe0', r: 0.7 }));
  parapet.position.y = h + 0.38; g.add(parapet);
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
  const glassId = style === 'gold' ? 'Facade002' : 'Facade014';
  const glassM = () => facadeMat(glassId, { color: '#f4f7f8' });
  const add = (geo, mat, y, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.rotation.y = ry; m.castShadow = true; g.add(m); return m; };
  if (style === 'twist') {
    for (let i = 0; i < 8; i++) add(tiledBox(11 - i * 0.45, h / 8 + 0.3, 11 - i * 0.45, facadeTile('Facade014')), glassM(), (i + 0.5) * h / 8, i * 0.12);
  } else if (style === 'spire') {
    add(new THREE.CylinderGeometry(2.2, 7.2, h * 0.78, 16), glassM(), h * 0.39);
    add(new THREE.ConeGeometry(2.1, h * 0.28, 12), facadeMat('Facade001'), h * 0.9);
  } else if (style === 'deco') {
    add(tiledBox(14, h * 0.62, 12, facadeTile('Facade006')), facadeMat('Facade006', { color: '#f7f1e6' }), h * 0.31);
    add(tiledBox(10, h * 0.22, 9, facadeTile('Facade002')), facadeMat('Facade002'), h * 0.72);
    add(tiledBox(5, h * 0.16, 5, facadeTile('Facade015')), facadeMat('Facade015'), h * 0.9);
  } else if (style === 'cantilever') {
    add(tiledBox(9, h, 9, facadeTile('Facade014')), glassM(), h / 2);
    add(tiledBox(16, h * 0.14, 7, facadeTile('Facade001')), facadeMat('Facade001'), h * 0.62);
  } else {
    add(tiledBox(12, h, 10, facadeTile(glassId)), glassM(), h / 2);
  }
  const podium = new THREE.Mesh(tiledBox(style === 'spire' ? 12 : 14.5, 4.4, style === 'spire' ? 12 : 12.5, [6, 6]), pbrMat('concrete', 2, 1, { color: '#ddd6cc', r: 0.86 }));
  podium.position.y = 2.2; g.add(podium);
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
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(gw - 2, Math.max(8, shore - sand0 + 6)), pbrMat('sand', Math.max(4, (gw - 2) / 4), Math.max(2, (shore - sand0 + 6) / 4), { tile: true, color: '#f0d7a8' }));
  sand.rotation.x = -Math.PI / 2; sand.position.set(gw / 2, 0.03, (sand0 + shore) / 2); sand.receiveShadow = true; group.add(sand);
  const waterM = waterMat({ deep: '#083044', shallow: '#146878', foam: '#d5e2e6', amp: 1.15 });
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(gw + 90, Math.max(18, map.h * S - shore + 50), 96, 48),
    waterM,
  );
  water.rotation.x = -Math.PI / 2; water.position.set(gw / 2, 0.02, shore + (map.h * S - shore) / 2 + 8); water.receiveShadow = true; group.add(water);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(gw - 8, 0.16, 4.6), pbrMat('sidewalk', Math.max(2, (gw - 8) / 3), 1.4, { tile: true, color: '#efe4d2' }));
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
    water: waterM,
    tick(t) {
      waterM.userData.water.uTime.value = t;
      water.position.y = 0.02 + Math.sin(t * 0.7) * 0.02;
    },
  };
}
