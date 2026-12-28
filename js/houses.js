// House dressing: gable roofs, fitted doors, chimneys, and window frames.
// Collision stays in the simulation walls. Units are metres.
import * as THREE from '../vendor/three.module.min.js';
const S = 1 / 20;

function std(color, o = {}) {
  return new THREE.MeshStandardMaterial({
    color, roughness: o.r ?? 0.72, metalness: o.m ?? 0.04,
    emissive: o.e || '#000000', emissiveIntensity: o.ei || 0,
  });
}

function box(g, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}

const ROOF = {
  cabin: '#5a3224', farmhouse: '#6a2a22', bungalow: '#3e4a38', shack: '#4a4030',
  hut: '#3a4a28', cottage: '#4a3040', keep: '#2a2430', twostory: '#3a2a28',
};

export function houseWallH(b) { return (b.floors || 1) > 1 ? 6.2 : 3.35; }

export function dressHouses(map, tier) {
  const group = new THREE.Group();
  group.name = 'houses';
  const low = tier === 'low';
  const doorMat = std('#3a2418', { r: 0.62 });
  const trim = std('#d8c8a8', { r: 0.55 });
  const knob = std('#c8b070', { m: 0.7, r: 0.28 });
  const chim = std('#6a5648', { r: 0.9 });
  for (const b of map.bld || []) {
    if (b.type !== 'house') continue;
    const g = new THREE.Group();
    const bw = b.w * S, bh = b.h * S, wallH = houseWallH(b);
    const cx = (b.x + b.w / 2) * S, cz = (b.y + b.h / 2) * S;
    const roofC = ROOF[b.kind] || '#4a3028';
    const roofM = std(roofC, { r: 0.78 });
    const over = 0.38, rise = Math.min(2.4, 1.15 + Math.min(bw, bh) * 0.08);
    const rw = bw + over * 2, rd = bh + over * 2;
    // Two pitched slabs meeting at a ridge, sized to the house footprint.
    const slope = Math.atan2(rise, rd / 2);
    const slabL = Math.hypot(rd / 2, rise) + 0.08;
    box(g, rw, 0.12, slabL, roofM, 0, wallH + rise / 2, -rd / 4, slope, 0, 0);
    box(g, rw, 0.12, slabL, roofM, 0, wallH + rise / 2, rd / 4, -slope, 0, 0);
    box(g, rw + 0.08, 0.1, 0.16, std('#2a2018', { r: 0.7 }), 0, wallH + rise + 0.04, 0);
    // Gable ends close the triangular gaps so the house is not an open box.
    const gable = new THREE.Shape();
    gable.moveTo(-bw / 2, 0); gable.lineTo(bw / 2, 0); gable.lineTo(0, rise); gable.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gable, { depth: 0.12, bevelEnabled: false });
    const wallM = std(b.kind === 'keep' ? '#6a6670' : '#c8b49a', { r: 0.82 });
    for (const z of [-bh / 2 + 0.02, bh / 2 - 0.14]) {
      const mesh = new THREE.Mesh(gableGeo, wallM);
      mesh.position.set(0, wallH, z); mesh.castShadow = true; g.add(mesh);
    }
    if (!low) box(g, 0.42, 1.15, 0.42, chim, bw * 0.28, wallH + rise * 0.55, -bh * 0.18);
    // Doors sit in the two openings cut by addBuilding: top centre and left centre.
    const doorW = 1.55, doorH = 2.15;
    const topDoor = box(g, doorW, doorH, 0.08, doorMat, 0, doorH / 2, -bh / 2 - 0.02);
    box(g, doorW + 0.16, doorH + 0.12, 0.05, trim, 0, doorH / 2 + 0.04, -bh / 2 - 0.05);
    box(g, 0.06, 0.06, 0.06, knob, 0.52, 1.05, -bh / 2 - 0.08);
    topDoor.userData.houseDoor = 1;
    box(g, 0.08, doorH, doorW, doorMat, -bw / 2 - 0.02, doorH / 2, 0);
    box(g, 0.05, doorH + 0.12, doorW + 0.16, trim, -bw / 2 - 0.05, doorH / 2 + 0.04, 0);
    box(g, 0.06, 0.06, 0.06, knob, -bw / 2 - 0.08, 1.05, 0.52);
    if (!low) {
      box(g, 1.9, 0.08, 0.7, std('#6a5a48', { r: 0.85 }), 0, 0.04, -bh / 2 - 0.42);
    }
    g.position.set(cx, 0, cz);
    group.add(g);
  }
  return group;
}

export function fitWindowSize(long, wallThick) {
  const pane = 1.05, thick = 0.07;
  return long ? { w: pane, h: 1.12, d: thick } : { w: thick, h: 1.12, d: pane };
}
