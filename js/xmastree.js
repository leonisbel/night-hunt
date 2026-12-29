// Shared Christmas tree layout. The trunk rests on the platform top and both share the same center.
export const XMAS = {
  floorY: 0.08,
  platformH: 0.36,
  platformR: 2.85,
  trunkH: 1.18,
  trunkR0: 0.22,
  trunkR1: 0.34,
};
export function xmasPlatformTop() { return XMAS.floorY + XMAS.platformH; }
export function xmasTrunkBottom() { return xmasPlatformTop(); }
export function xmasTrunkCenterY() { return xmasTrunkBottom() + XMAS.trunkH / 2; }
export function xmasAlign() {
  return {
    platformX: 0, platformZ: 0, trunkX: 0, trunkZ: 0,
    platformTop: xmasPlatformTop(),
    trunkBottom: xmasTrunkBottom(),
    centered: true,
  };
}
// Fir silhouette used by the lobby tree. Ornaments sit on the branch tips, not outside the foliage.
export function xmasBranchRadius(y) {
  const base = xmasPlatformTop() + 0.42;
  const tip = xmasPlatformTop() + 5.55;
  const t = Math.max(0, Math.min(1, (y - base) / (tip - base)));
  return 2.08 * (1 - t) * (1 - t * 0.15) + 0.14;
}
export function xmasOrnamentRadius(y) {
  return Math.max(0.1, xmasBranchRadius(y) * 0.74);
}
