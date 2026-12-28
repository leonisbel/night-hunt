// Original procedural intro dragon. The older CC0 GLB is a standing toy mesh and is not used for the lobby wipe.
// Charcoal and deep crimson hide, bronze horns and claws, translucent wing membranes.
import * as THREE from '../vendor/three.module.min.js';

function scaleTex() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) for (let x = 0; x < 256; x += 10) {
    const ox = (y / 8) % 2 ? 5 : 0;
    g.fillStyle = ((x + y) % 24 === 0) ? '#b0b0b0' : '#5a5a5a';
    g.beginPath(); g.ellipse(x + ox, y, 4.2, 3.1, 0, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 6);
  return t;
}
function hideMat(color, bump) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.22, bumpMap: bump || null, bumpScale: 0.35 });
}
function tube(points, radius, mat, tubular = 28, radial = 10) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, tubular, radius, radial, false), mat);
  mesh.castShadow = true;
  return mesh;
}
function wing(side, membrane, bone) {
  const g = new THREE.Group(); g.name = side < 0 ? 'wingL' : 'wingR';
  const geo = new THREE.BufferGeometry();
  const s = side;
  // root, shoulder, three finger tips, trailing edge
  const pos = new Float32Array([
    0, 0, 0,
    s * 1.6, 0.15, -0.2,
    s * 4.6, 0.55, 0.4,
    s * 5.4, 0.1, 1.6,
    s * 4.2, -0.15, 2.8,
    s * 2.2, -0.05, 2.2,
    s * 0.6, 0, 1.1,
  ]);
  const idx = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6];
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  const skin = new THREE.Mesh(geo, membrane); skin.castShadow = true; g.add(skin);
  const bones = [[1.6, 0.15, -0.2], [4.6, 0.55, 0.4], [5.4, 0.1, 1.6], [4.2, -0.15, 2.8]];
  for (const b of bones) {
    const len = Math.hypot(b[0], b[1], b[2]);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, len, 6), bone);
    m.position.set(s * b[0] / 2, b[1] / 2, b[2] / 2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(s * b[0], b[1], b[2]).normalize());
    g.add(m);
  }
  g.position.set(s * 0.35, 0.35, 0.15);
  return g;
}

export function buildIntroDragon() {
  const root = new THREE.Group(); root.name = 'introdragon';
  const bump = scaleTex();
  const hide = hideMat('#1a1416', bump);
  const belly = hideMat('#3a1618', bump);
  const crimson = hideMat('#4a1218', bump);
  const bronze = new THREE.MeshStandardMaterial({ color: '#8a6232', roughness: 0.32, metalness: 0.72 });
  const membrane = new THREE.MeshPhysicalMaterial({ color: '#3a1216', roughness: 0.42, metalness: 0.04, transparent: true, opacity: 0.62, side: THREE.DoubleSide, transmission: 0.18, thickness: 0.2 });
  const tooth = new THREE.MeshStandardMaterial({ color: '#e6d3b0', roughness: 0.35, metalness: 0.05 });
  const eyeM = new THREE.MeshStandardMaterial({ color: '#ffb040', emissive: '#ff7a18', emissiveIntensity: 2.4, roughness: 0.2 });

  const body = new THREE.Group(); body.name = 'body'; root.add(body);
  body.add(tube([[0, 0.1, -1.6], [0, 0.25, -0.4], [0, 0.15, 0.8], [0, 0.05, 1.7]], 0.62, hide, 24, 12));
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12), belly);
  chest.scale.set(1.05, 0.85, 1.35); chest.position.set(0, 0.05, 0.15); body.add(chest);
  const hip = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), crimson);
  hip.scale.set(1.1, 0.8, 1); hip.position.set(0, 0.02, -1.15); body.add(hip);

  const neck = new THREE.Group(); neck.name = 'neck'; neck.position.set(0, 0.25, 1.55); body.add(neck);
  neck.add(tube([[0, 0, 0], [0, 0.35, 0.7], [0, 0.85, 1.35], [0, 1.05, 2.05]], 0.28, hide, 20, 10));

  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 1.05, 2.15); neck.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), hide);
  skull.scale.set(0.85, 0.72, 1.25); head.add(skull);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), crimson);
  snout.scale.set(0.7, 0.55, 1.5); snout.position.set(0, -0.06, 0.42); head.add(snout);
  const jaw = new THREE.Group(); jaw.name = 'jaw'; jaw.position.set(0, -0.16, 0.12); head.add(jaw);
  const jawM = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), belly);
  jawM.scale.set(0.7, 0.4, 1.4); jawM.position.set(0, -0.04, 0.28); jaw.add(jawM);
  for (let i = 0; i < 6; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 5), tooth);
    t.position.set((i - 2.5) * 0.06, -0.12, 0.28 + (i % 2) * 0.04); t.rotation.x = Math.PI; head.add(t);
    const b = t.clone(); b.position.y = 0.02; jaw.add(b);
  }
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.55, 7), bronze);
    horn.position.set(s * 0.16, 0.28, -0.12); horn.rotation.z = s * 0.45; horn.rotation.x = -0.5; head.add(horn);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), eyeM);
    eye.position.set(s * 0.16, 0.06, 0.22); head.add(eye);
  }

  const tail = new THREE.Group(); tail.name = 'tail'; tail.position.set(0, 0.05, -1.7); body.add(tail);
  tail.add(tube([[0, 0, 0], [0.05, -0.05, -0.9], [-0.04, 0.02, -1.8], [0.02, 0.08, -2.7], [0, 0.02, -3.5]], 0.2, hide, 24, 8));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 6), bronze);
  tip.rotation.x = Math.PI / 2; tip.position.set(0, 0.02, -3.7); tail.add(tip);

  const wingL = wing(-1, membrane, bronze); const wingR = wing(1, membrane, bronze);
  body.add(wingL, wingR);

  for (const s of [-1, 1]) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.45, 4, 8), hide);
    thigh.position.set(s * 0.38, -0.35, -0.9); thigh.rotation.x = 0.6; body.add(thigh);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.4, 4, 8), crimson);
    shin.position.set(s * 0.42, -0.7, -0.55); body.add(shin);
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 5), bronze);
    claw.position.set(s * 0.42, -0.95, -0.4); claw.rotation.x = 1.2; body.add(claw);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.35, 4, 8), hide);
    arm.position.set(s * 0.4, -0.15, 0.7); arm.rotation.x = 0.9; body.add(arm);
  }

  root.userData.intro = true;
  root.userData.parts = { body, neck, head, jaw, tail, wingL, wingR };
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return root;
}

// Flying pose. u is the swoop clock, 0..1. Wings flap, neck and tail undulate.
export function poseIntroDragon(group, u, t = u * 8) {
  const p = group.userData.parts; if (!p) return;
  const flap = Math.sin(t * 2.4);
  p.wingL.rotation.z = 0.15 + flap * 0.55;
  p.wingR.rotation.z = -0.15 - flap * 0.55;
  p.wingL.rotation.x = 0.15 + flap * 0.12;
  p.wingR.rotation.x = 0.15 + flap * 0.12;
  p.neck.rotation.x = -0.15 + Math.sin(t * 1.3) * 0.08;
  p.neck.rotation.y = Math.sin(t * 0.9) * 0.12;
  p.head.rotation.x = 0.1 + Math.sin(t * 1.6) * 0.05;
  p.jaw.rotation.x = 0.18 + Math.max(0, Math.sin(t * 1.1)) * 0.25;
  p.tail.rotation.y = Math.sin(t * 1.5) * 0.28;
  p.tail.rotation.x = Math.sin(t * 1.2) * 0.1;
  p.body.rotation.x = 0.18 + Math.sin(t * 2.4) * 0.04;
  p.body.position.y = Math.sin(t * 2.4) * 0.08;
}
