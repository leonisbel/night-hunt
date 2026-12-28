// Visual half of a monster skin: textured finish, attachments, rim light, and animated particles.
// Low tier keeps the look with fewer particles and no extra lights.
import * as THREE from '../vendor/three.module.min.js';
import { GFX } from './gfx.js';

const LOOK = {
  shadow: { color: '#121018', emissive: '#6a3cff', ei: 0.55, roughness: 0.42, metal: 0.15, opacity: 0.72, particle: '#8a6cff', light: '#b090ff', fx: 'smoke', attach: 'chains' },
  toxic: { color: '#1d4a22', emissive: '#5dff3a', ei: 0.85, roughness: 0.28, particle: '#9dff4a', light: '#7dff4a', fx: 'fumes', attach: 'vents' },
  frost: { color: '#d7f3ff', emissive: '#9fe4ff', ei: 0.4, roughness: 0.08, metal: 0.22, particle: '#eaf7ff', light: '#d7f4ff', fx: 'mist', attach: 'crystals' },
  blood: { color: '#4a0c12', emissive: '#ff2438', ei: 0.45, roughness: 0.32, particle: '#ff3040', light: '#ff4050', fx: 'drips', attach: 'veins' },
  lava: { color: '#2a120c', emissive: '#ff5a12', ei: 1.05, roughness: 0.55, particle: '#ffb020', light: '#ff7a1a', fx: 'embers', attach: 'cracks' },
  neon: { color: '#1a1028', emissive: '#ff3af0', ei: 1.1, roughness: 0.18, metal: 0.55, particle: '#7af6ff', light: '#ff4af0', fx: 'sparks', attach: 'tubes' },
  ghost: { color: '#e7f6ff', emissive: '#c8ecff', ei: 0.55, roughness: 0.16, opacity: 0.42, particle: '#f4fbff', light: '#d0f0ff', fx: 'mist', attach: 'wisps' },
  zombie: { color: '#4a5a32', emissive: '#b6e06a', ei: 0.28, roughness: 0.78, particle: '#9aaa60', light: '#c8e080', fx: 'fumes', attach: 'rot' },
  abyss: { color: '#0c1830', emissive: '#2a78ff', ei: 0.7, roughness: 0.2, metal: 0.45, particle: '#4aa0ff', light: '#3a8aff', fx: 'bubbles', attach: 'fins' },
  golden: { color: '#f0c14a', emissive: '#ffe08a', ei: 0.45, roughness: 0.16, metal: 0.92, particle: '#ffe9a0', light: '#ffd76b', fx: 'sparks', attach: 'crown' },
  storm: { color: '#1a2438', emissive: '#9ad0ff', ei: 0.8, roughness: 0.22, metal: 0.4, particle: '#d0ecff', light: '#b8e4ff', fx: 'lightning', attach: 'spikes' },
  crystal: { color: '#c8f0ff', emissive: '#7af0ff', ei: 0.5, roughness: 0.06, metal: 0.3, particle: '#e8fbff', light: '#b8f4ff', fx: 'mist', attach: 'crystals' },
  ember: { color: '#3a140c', emissive: '#ff6a20', ei: 1.0, roughness: 0.48, particle: '#ffb040', light: '#ff8a30', fx: 'embers', attach: 'flames' },
  void: { color: '#08060e', emissive: '#7a40ff', ei: 0.75, roughness: 0.3, opacity: 0.8, particle: '#a080ff', light: '#c0a0ff', fx: 'smoke', attach: 'rings' },
  plague: { color: '#3a4a18', emissive: '#d0ff40', ei: 0.55, roughness: 0.7, particle: '#e0ff70', light: '#d8ff60', fx: 'fumes', attach: 'boils' },
  chrome: { color: '#d8dee6', emissive: '#ffffff', ei: 0.2, roughness: 0.08, metal: 1, particle: '#ffffff', light: '#f4f8ff', fx: 'sparks', attach: 'plates' },
  aurora: { color: '#143028', emissive: '#5dffc8', ei: 0.7, roughness: 0.2, metal: 0.25, particle: '#9affd8', light: '#7dffd0', fx: 'mist', attach: 'ribbons' },
  bone: { color: '#e6dcc4', emissive: '#fff4d0', ei: 0.25, roughness: 0.55, particle: '#f0e6cc', light: '#fff0c8', fx: 'smoke', attach: 'spikes' },
};

const texCache = {};
function skinTex(kind) {
  if (texCache[kind]) return texCache[kind];
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = kind === 'lava' || kind === 'ember' ? '#ffb060' : kind === 'frost' || kind === 'crystal' ? '#ffffff' : kind === 'toxic' || kind === 'plague' ? '#d0ff80' : '#f0e0ff';
  g.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    g.beginPath();
    let x = (i * 47) % 256, y = (i * 29) % 256;
    g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += ((i * 13 + k * 7) % 40) - 18; y += ((i * 9 + k * 11) % 36) - 12; g.lineTo(x, y); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache[kind] = t; return t;
}

function count() { return GFX.tier === 'low' ? 6 : GFX.tier === 'med' ? 12 : 28; }

export function bloodEnabled() {
  try { return localStorage.getItem('nhBlood') !== '0'; } catch (e) { return true; }
}

function attach(root, skin, L) {
  const g = new THREE.Group(); g.name = 'skinAttach';
  const glow = new THREE.MeshStandardMaterial({ color: L.light, emissive: L.emissive, emissiveIntensity: 1.4, roughness: 0.25, metalness: L.metal || 0.1 });
  const bone = new THREE.MeshStandardMaterial({ color: '#efe6d0', roughness: 0.45 });
  const n = GFX.tier === 'low' ? 4 : 8;
  if (L.attach === 'crystals' || L.attach === 'spikes') {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28 + (i % 3) * 0.08, 5), L.attach === 'spikes' ? bone : glow);
      const a = i / n * Math.PI * 2; m.position.set(Math.cos(a) * 0.28, 1.15 + (i % 3) * 0.18, Math.sin(a) * 0.22); m.rotation.z = Math.cos(a) * 0.6; g.add(m);
    }
  } else if (L.attach === 'chains' || L.attach === 'rings') {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 6, 10), glow);
      m.position.set((i % 2 ? 0.22 : -0.22), 0.7 + i * 0.12, 0.05); m.rotation.x = i * 0.4; g.add(m);
    }
  } else if (L.attach === 'flames' || L.attach === 'vents') {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 6), glow);
      m.position.set((i - n / 2) * 0.08, 1.7, -0.05); g.add(m);
    }
  } else if (L.attach === 'crown') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 12), glow);
    ring.rotation.x = Math.PI / 2; ring.position.y = 1.85; g.add(ring);
  } else if (L.attach === 'fins' || L.attach === 'ribbons') {
    for (const sx of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.28), glow);
      m.position.set(sx * 0.32, 1.2, -0.1); g.add(m);
    }
  } else {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), glow);
      m.position.set(Math.sin(i) * 0.2, 0.9 + i * 0.08, 0.18); g.add(m);
    }
  }
  root.add(g);
  root.userData.skinAttach = g;
}

export function dressSkin(root, skin) {
  const L = LOOK[skin]; if (!L || !root) return;
  const map = typeof document !== 'undefined' ? skinTex(skin) : null;
  const seen = new Set();
  root.traverse(o => {
    if (!o.isMesh || !o.material || o.parent && o.parent.name === 'skinAttach') return;
    const list = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of list) {
      if (!m.color || seen.has(m) || m.userData.keep) continue;
      seen.add(m);
      const eye = (m.emissiveIntensity || 0) > 1.2;
      if (eye) { m.emissive && m.emissive.set(L.light); continue; }
      m.color.copy(new THREE.Color(L.color));
      if (map && m.map !== map) { m.emissiveMap = map; }
      if (m.emissive) { m.emissive.set(L.emissive); m.emissiveIntensity = L.ei; }
      if (L.roughness != null) m.roughness = L.roughness;
      if (L.metal != null) m.metalness = L.metal;
      if (L.opacity != null) { m.transparent = true; m.opacity = L.opacity; m.depthWrite = L.opacity > 0.6; }
      m.userData.skinPulse = 1;
    }
  });
  if (root.userData.skinFx) return;
  attach(root, skin, L);
  if (GFX.tier !== 'low') {
    const rim = new THREE.PointLight(L.light, 1.6, 4.5, 1.6);
    rim.position.set(0, 1.4, -0.4); root.add(rim); root.userData.skinRim = rim;
  }
  const n = count();
  const pos = new Float32Array(n * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const col = skin === 'blood' && !bloodEnabled() ? '#2a241c' : L.particle;
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size: skin === 'golden' || skin === 'chrome' ? 0.07 : 0.13, transparent: true, opacity: 0.88, depthWrite: false }));
  pts.frustumCulled = false;
  root.add(pts);
  const phase = [];
  for (let i = 0; i < n; i++) phase.push(Math.random() * 6.28);
  const pulse = [];
  root.traverse(o => { if (o.isMesh && o.material && o.material.userData && o.material.userData.skinPulse) pulse.push(o.material); });
  root.userData.skinFx = { skin, pos, n, phase, pts, fx: L.fx, pulse };
}

export function tickSkinFx(root, t) {
  const fx = root && root.userData.skinFx; if (!fx) return;
  const rise = fx.fx === 'fumes' || fx.fx === 'embers' || fx.fx === 'mist' || fx.fx === 'smoke' || fx.fx === 'drips';
  for (let i = 0; i < fx.n; i++) {
    const a = fx.phase[i] + t * (fx.fx === 'lightning' || fx.fx === 'sparks' ? 4 : 0.9);
    const rad = 0.32 + (i % 5) * 0.11 + Math.sin(t * 2 + i) * 0.05;
    let y = rise ? ((t * (fx.fx === 'drips' ? -0.5 : 0.45) + i * 0.17) % 1.9) : 0.4 + Math.sin(t * 1.5 + i) * 0.35 + (i % 4) * 0.25;
    if (fx.fx === 'drips') y = 1.6 - ((t * 0.7 + i * 0.2) % 1.5);
    if (fx.fx === 'lightning') y = 0.6 + ((i * 17) % 10) * 0.12 + Math.sin(t * 18 + i) * 0.08;
    fx.pos[i * 3] = Math.cos(a) * rad;
    fx.pos[i * 3 + 1] = y;
    fx.pos[i * 3 + 2] = Math.sin(a) * rad;
  }
  fx.pts.geometry.attributes.position.needsUpdate = true;
  fx.pts.material.opacity = 0.55 + Math.sin(t * 3) * 0.25;
  if (root.userData.skinAttach) root.userData.skinAttach.rotation.y = Math.sin(t * 0.7) * 0.08;
  if (root.userData.skinRim) root.userData.skinRim.intensity = 1.1 + Math.sin(t * 2.4) * 0.5;
  if (GFX.tier !== 'low' && fx.pulse) {
    const ei = (LOOK[fx.skin] ? LOOK[fx.skin].ei : 0.5) * (0.75 + 0.35 * Math.sin(t * 2.2));
    for (const m of fx.pulse) if (m.emissiveIntensity != null) m.emissiveIntensity = ei;
  }
}
