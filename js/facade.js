// Photo facade materials for Vice Harbor, the Miami lobby, and Neon Spire.
// Maps are compressed CC0 ambientCG building scans in models/facade.
// Tile sizes are metres: one texture covers a real stretch of wall so windows stay floor-sized.
import * as THREE from '../vendor/three.module.min.js';
import { GFX } from './gfx.js';

const DOC = typeof document !== 'undefined';
const TL = DOC ? new THREE.TextureLoader() : null;
const SETS = {};
const MATS = {};

export const FACADES = ['Facade014', 'Facade006', 'Facade015', 'Facade001', 'Facade002', 'Facade008'];
export const NIGHT_FACADES = ['Facade014', 'Facade015', 'Facade009', 'Facade003', 'Facade008', 'Facade002'];
const METAL = new Set(['Facade001', 'Facade002', 'Facade003', 'Facade006', 'Facade008', 'Facade009']);
const EMIT = new Set(['Facade002', 'Facade003', 'Facade008', 'Facade009', 'Facade014', 'Facade015']);

// Measured window rows/columns. Floor height ~3.35 m, bay width ~1.7 m.
export const FACADE_TILE = {
  Facade001: [34, 50],
  Facade002: [42, 44],
  Facade003: [38, 37],
  Facade006: [46, 27],
  Facade008: [56, 110],
  Facade009: [48, 40],
  Facade014: [54, 107],
  Facade015: [54, 137],
};

function load(url, srgb) {
  if (!TL) return null;
  const t = TL.load(url);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = GFX.aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function facadeSet(id) {
  if (SETS[id]) return SETS[id];
  const b = new URL('../models/facade/' + id, import.meta.url).href;
  return SETS[id] = {
    col: load(b + '_col.jpg', true),
    nor: load(b + '_nor.jpg'),
    rough: load(b + '_rough.jpg'),
    metal: METAL.has(id) ? load(b + '_metal.jpg') : null,
    emit: EMIT.has(id) ? load(b + '_emit.jpg', true) : null,
  };
}

export function facadeTile(id) {
  return FACADE_TILE[id] || [36, 48];
}

export function facadeMat(id, o = {}) {
  const key = [id, o.color || '', o.ei ?? '', o.night ? 1 : 0, o.r ?? '', o.m ?? ''].join('|');
  if (MATS[key]) return MATS[key];
  const s = facadeSet(id);
  const night = !!o.night;
  const m = new THREE.MeshStandardMaterial({
    map: s.col,
    normalMap: s.nor,
    roughnessMap: s.rough,
    metalnessMap: s.metal || null,
    roughness: o.r ?? 1,
    metalness: o.m ?? (s.metal ? 0.62 : 0.06),
    color: o.color || '#ffffff',
    envMapIntensity: o.env ?? 1.35,
    emissiveMap: s.emit || null,
    emissive: new THREE.Color(s.emit ? (o.emit || '#ffe6c4') : '#000000'),
    emissiveIntensity: s.emit ? (o.ei ?? (night ? 0.85 : 0.18)) : 0,
  });
  if (s.nor) m.normalScale.set(1.05, 1.05);
  m.userData.facade = id;
  return MATS[key] = m;
}

export function facadeFor(i, night = false) {
  const list = night ? NIGHT_FACADES : FACADES;
  const id = list[Math.abs(i) % list.length];
  return facadeMat(id, { night });
}

export function facadeIdFor(i, night = false) {
  const list = night ? NIGHT_FACADES : FACADES;
  return list[Math.abs(i) % list.length];
}

// Scale box UVs so a facade tile covers its real-world metres instead of stretching.
export function tiledBox(w, h, d, tile = 7.5) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const tu = Array.isArray(tile) ? tile[0] : tile;
  const tv = Array.isArray(tile) ? tile[1] : tile;
  const faces = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    const ru = Math.max(0.08, faces[f][0] / tu), rv = Math.max(0.08, faces[f][1] / tv);
    for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * ru, uv.getY(k) * rv);
    }
  }
  uv.needsUpdate = true;
  return geo;
}
