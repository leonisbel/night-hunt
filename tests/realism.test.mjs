import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { xmasAlign, xmasBranchRadius, xmasOrnamentRadius, xmasPlatformTop } from '../js/xmastree.js';

const root = new URL('../', import.meta.url);
const need = [
  'models/facade/Facade014_col.jpg',
  'models/facade/Facade001_col.jpg',
  'models/facade/Facade002_col.jpg',
  'models/facade/Facade008_nor.jpg',
  'models/facade/Facade006_nor.jpg',
  'models/ground/sidewalk_col.jpg',
  'models/ground/roof_col.jpg',
  'models/ground/metal_col.jpg',
  'models/hdri/qwantani_noon_puresky_1k.hdr',
  'models/hdri/docklands_02_1k.hdr',
  'models/sky/noon.jpg',
  'models/sky/puresky.jpg',
  'models/tex/denim_col.jpg',
  'vendor/RGBELoader.js',
];
for (const rel of need) {
  const path = new URL(rel, root);
  assert.ok(existsSync(path), 'missing ' + rel);
  assert.ok(statSync(path).size > 1000, rel + ' is too small');
}

const harbor = readFileSync(new URL('../js/harbor.js', import.meta.url), 'utf8');
const miami = readFileSync(new URL('../js/miami.js', import.meta.url), 'utf8');
const future = readFileSync(new URL('../js/futurecity.js', import.meta.url), 'utf8');
const render = readFileSync(new URL('../js/render3d.js', import.meta.url), 'utf8');
const dress = readFileSync(new URL('../js/lobbydress.js', import.meta.url), 'utf8');
assert.match(harbor, /facadeFor/);
assert.match(harbor, /facadeTile/);
assert.match(miami, /waterMat/);
assert.match(render, /miami.water/);
assert.match(miami, /facadeMat/);
assert.match(future, /facadeMat/);
assert.match(render, /loadCinemaEnv/);
assert.match(render, /skyTex\('puresky'\)/);
assert.match(dress, /xmasOrnamentRadius/);
assert.match(dress, /xmasBranchRadius/);

const align = xmasAlign();
assert.equal(align.trunkBottom, align.platformTop);
assert.equal(align.centered, true);
for (const y of [xmasPlatformTop() + 1.2, xmasPlatformTop() + 3.1, xmasPlatformTop() + 4.8]) {
  assert.ok(xmasOrnamentRadius(y) < xmasBranchRadius(y), 'ornament sits inside the branch radius');
  assert.ok(xmasOrnamentRadius(y) > 0.08);
}
console.log('realism checks passed');
