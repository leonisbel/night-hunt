// Original procedural intro dragon. The older CC0 GLB is a standing toy mesh and is not used for the lobby wipe.
// Charcoal and deep crimson hide, bronze horns and claws, translucent wing membranes.
import * as THREE from '../vendor/three.module.min.js';

function scaleTex() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#6a6a6a'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 7) for (let x = 0; x < 256; x += 9) {
    const ox = (y / 7) % 2 ? 4 : 0;
    g.fillStyle = ((x + y) % 21 === 0) ? '#c8c8c8' : '#3e3e3e';
    g.beginPath(); g.ellipse(x + ox, y, 3.6, 2.6, 0.4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 0.6; g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 7);
  return t;
}
function membraneTex() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#6a2428'; g.fillRect(0, 0, 256, 256);
  const grd = g.createRadialGradient(40, 200, 8, 140, 120, 220);
  grd.addColorStop(0, '#8a3438'); grd.addColorStop(1, '#3a1014');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#2a0c10'; g.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    g.beginPath(); g.moveTo(18, 230); g.quadraticCurveTo(90 + i * 8, 120 - i * 6, 240, 24 + i * 28); g.stroke();
  }
  g.strokeStyle = '#c47870'; g.lineWidth = 1;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(24, 40 + i * 36); g.quadraticCurveTo(120, 70 + i * 20, 230, 30 + i * 34); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function hideMat(color, bump) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.46, metalness: 0.18, bumpMap: bump || null, bumpScale: 0.45 });
}
function tube(points, radius, mat, tubular = 36, radial = 12) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, tubular, radius, radial, false), mat);
  mesh.castShadow = true;
  return mesh;
}
function wing(side, membrane, bone) {
  const g = new THREE.Group(); g.name = side < 0 ? 'wingL' : 'wingR';
  const geo = new THREE.BufferGeometry();
  const s = side;
  const pos = new Float32Array([
    0, 0, 0,
    s * 1.8, 0.2, -0.15,
    s * 4.4, 0.85, 0.15,
    s * 6.4, 0.35, 1.15,
    s * 5.6, -0.05, 2.55,
    s * 3.4, -0.15, 3.15,
    s * 1.5, -0.05, 2.15,
    s * 0.45, 0, 1.05,
  ]);
  const idx = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7];
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  const skin = new THREE.Mesh(geo, membrane); skin.castShadow = true; g.add(skin);
  const bones = [[1.8, 0.2, -0.15], [4.4, 0.85, 0.15], [6.4, 0.35, 1.15], [5.6, -0.05, 2.55], [3.4, -0.15, 3.15]];
  for (const b of bones) {
    const len = Math.hypot(b[0], b[1], b[2]);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.09, len, 7), bone);
    m.position.set(s * b[0] / 2, b[1] / 2, b[2] / 2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(s * b[0], b[1], b[2]).normalize());
    g.add(m);
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), bone);
    joint.position.set(s * b[0], b[1], b[2]); g.add(joint);
  }
  g.position.set(s * 0.42, 0.42, 0.05);
  return g;
}

export function buildIntroDragon() {
  const root = new THREE.Group(); root.name = 'introdragon';
  const bump = scaleTex();
  const hide = hideMat('#161214', bump);
  const belly = hideMat('#4a1c1e', bump);
  const crimson = hideMat('#5a181c', bump);
  const bronze = new THREE.MeshStandardMaterial({ color: '#a07840', roughness: 0.28, metalness: 0.78 });
  const membrane = new THREE.MeshPhysicalMaterial({
    map: membraneTex(), color: '#7a3034', roughness: 0.42, metalness: 0.04, transparent: true, opacity: 0.62,
    side: THREE.DoubleSide, emissive: '#4a1014', emissiveIntensity: 0.28, depthWrite: false,
  });
  const tooth = new THREE.MeshStandardMaterial({ color: '#efe2c4', roughness: 0.32, metalness: 0.04 });
  const eyeM = new THREE.MeshStandardMaterial({ color: '#ffc14a', emissive: '#ff8a18', emissiveIntensity: 3.2, roughness: 0.18 });
  const pupil = new THREE.MeshStandardMaterial({ color: '#140804', roughness: 0.3 });

  const body = new THREE.Group(); body.name = 'body'; root.add(body);
  body.add(tube([[0, 0.12, -1.8], [0, 0.32, -0.5], [0, 0.22, 0.7], [0, 0.08, 1.85]], 0.7, hide, 28, 14));
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.82, 18, 14), belly);
  chest.scale.set(1.08, 0.82, 1.4); chest.position.set(0, 0.02, 0.2); body.add(chest);
  const hip = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), crimson);
  hip.scale.set(1.15, 0.78, 1.05); hip.position.set(0, 0.0, -1.25); body.add(hip);
  for (let i = 0; i < 5; i++) {
    const plate = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 5), bronze);
    plate.position.set(0, 0.62 - i * 0.02, 0.7 - i * 0.42); plate.rotation.x = -0.4; body.add(plate);
  }

  const neck = new THREE.Group(); neck.name = 'neck'; neck.position.set(0, 0.28, 1.7); body.add(neck);
  neck.add(tube([[0, 0, 0], [0, 0.28, 0.55], [0, 0.72, 1.15], [0, 1.05, 1.75], [0, 1.15, 2.25]], 0.3, hide, 24, 12));

  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 1.18, 2.35); neck.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), hide);
  skull.scale.set(0.88, 0.74, 1.22); head.add(skull);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.26), crimson);
  brow.position.set(0, 0.18, 0.2); head.add(brow);
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), crimson);
  cheekL.scale.set(0.7, 0.8, 1.1); cheekL.position.set(-0.22, -0.04, 0.12); head.add(cheekL);
  const cheekR = cheekL.clone(); cheekR.position.x = 0.22; head.add(cheekR);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), crimson);
  snout.scale.set(0.68, 0.48, 1.85); snout.position.set(0, -0.02, 0.58); head.add(snout);
  const jaw = new THREE.Group(); jaw.name = 'jaw'; jaw.position.set(0, -0.16, 0.18); head.add(jaw);
  const jawM = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), belly);
  jawM.scale.set(0.74, 0.34, 1.7); jawM.position.set(0, -0.04, 0.38); jaw.add(jawM);
  for (let i = 0; i < 8; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.13, 5), tooth);
    t.position.set((i - 3.5) * 0.05, -0.12, 0.42 + (i % 2) * 0.04); t.rotation.x = Math.PI; head.add(t);
    const b = t.clone(); b.position.set((i - 3.5) * 0.046, 0.05, 0.32); b.rotation.x = 0; jaw.add(b);
  }
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.95, 8), bronze);
    horn.position.set(s * 0.18, 0.4, -0.18); horn.rotation.z = s * 0.42; horn.rotation.x = -0.85; head.add(horn);
    const horn2 = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.42, 6), bronze);
    horn2.position.set(s * 0.26, 0.14, -0.24); horn2.rotation.z = s * 1.05; horn2.rotation.x = -0.35; head.add(horn2);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), eyeM);
    eye.position.set(s * 0.2, 0.08, 0.3); head.add(eye);
    const pit = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), pupil);
    pit.position.set(s * 0.23, 0.08, 0.36); head.add(pit);
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 4), pupil);
    nostril.position.set(s * 0.07, -0.01, 0.86); head.add(nostril);
  }

  const tail = new THREE.Group(); tail.name = 'tail'; tail.position.set(0, 0.04, -1.85); body.add(tail);
  tail.add(tube([[0, 0, 0], [0.06, -0.04, -1.0], [-0.05, 0.04, -2.0], [0.03, 0.1, -3.0], [0, 0.02, -3.9]], 0.22, hide, 28, 10));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 6), bronze);
  tip.rotation.x = Math.PI / 2; tip.position.set(0, 0.02, -4.15); tail.add(tip);

  const wingL = wing(-1, membrane, bronze); const wingR = wing(1, membrane, bronze);
  body.add(wingL, wingR);

  for (const s of [-1, 1]) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.5, 4, 8), hide);
    thigh.position.set(s * 0.42, -0.38, -0.95); thigh.rotation.x = 0.55; body.add(thigh);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 4, 8), crimson);
    shin.position.set(s * 0.46, -0.78, -0.58); body.add(shin);
    for (let k = 0; k < 3; k++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 5), bronze);
      claw.position.set(s * 0.46 + (k - 1) * 0.06, -1.02, -0.38); claw.rotation.x = 1.15; body.add(claw);
    }
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.38, 4, 8), hide);
    arm.position.set(s * 0.46, -0.12, 0.78); arm.rotation.x = 0.85; body.add(arm);
  }

  root.scale.setScalar(1.55);
  root.userData.intro = true;
  root.userData.parts = { body, neck, head, jaw, tail, wingL, wingR };
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return root;
}

export function poseIntroDragon(group, u, t = u * 8) {
  const p = group.userData.parts; if (!p) return;
  const flap = Math.sin(t * 2.4);
  p.wingL.rotation.z = 0.18 + flap * 0.62;
  p.wingR.rotation.z = -0.18 - flap * 0.62;
  p.wingL.rotation.x = 0.12 + flap * 0.16;
  p.wingR.rotation.x = 0.12 + flap * 0.16;
  p.neck.rotation.x = -0.08 + Math.sin(t * 1.3) * 0.08;
  p.neck.rotation.y = Math.sin(t * 0.9) * 0.12;
  p.head.rotation.x = 0.06 + Math.sin(t * 1.6) * 0.05;
  p.jaw.rotation.x = 0.22 + Math.max(0, Math.sin(t * 1.1)) * 0.32;
  p.tail.rotation.y = Math.sin(t * 1.5) * 0.28;
  p.tail.rotation.x = Math.sin(t * 1.2) * 0.1;
  p.body.rotation.x = 0.12 + Math.sin(t * 2.4) * 0.04;
  p.body.position.y = Math.sin(t * 2.4) * 0.08;
}
