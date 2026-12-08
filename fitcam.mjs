// Fit a camera pose to screen positions measured on a reference frame (720x900 px).
// usage: node fitcam.mjs            -> prints best pose as absPose args + per-point error
const W = 720, H = 900, ASP = W / H, PY = 0.026, HZ = 0.02, TILT = 0.1;
const CARD = { 12: [0.58, 0.46], 13: [0.58, 0.46], 14: [0.56, 0.5] };
const fr = (i, fx, fy) => { const [w, h] = CARD[i], k = w / 1000, y = h - fy * k; return [i + (fx - 500) * k, PY + y * Math.cos(TILT), HZ - y * Math.sin(TILT)]; };
// [world point, screen target, weight]
const T = [
  [fr(14, 200, 30), [645, 225], 1], [fr(14, 200, 820), [603, 745], 1], [fr(14, 20, 150), [592, 292], 1], [fr(14, 20, 580), [580, 605], 1],
  [fr(13, 140, 70), [360, 372], 1], [fr(13, 900, 70), [543, 328], 1], [fr(13, 40, 640), [292, 660], 1], [fr(13, 40, 200), [312, 415], 1],
  [fr(13, 920, 170), [478, 422], 1], [fr(13, 920, 610), [468, 690], 1],
  [fr(12, 20, 80), [236, 402], 0.7], [fr(12, 840, 80), [326, 360], 0.7], [fr(12, 20, 700), [206, 640], 0.7],
  [[14.0, 0.025, 0.21], [300, 790], 0.5], [[13.0, 0.025, 0.21], [45, 700], 0.3],
];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
// p = [px, py, pz, yawDeg (0 = looking -z, + = turning toward -x), pitchDeg (+ up), rollDeg, fov]
function basis(p) {
  const D = Math.PI / 180, yw = p[3] * D, pt = p[4] * D;
  const f = [-Math.sin(yw) * Math.cos(pt), Math.sin(pt), -Math.cos(yw) * Math.cos(pt)];
  const z = f.map((v) => -v), x = nrm(cross([0, 1, 0], z)), y = cross(z, x), r = -p[5] * D;   // three: cam.rotateZ(roll)
  const x2 = x.map((v, i) => v * Math.cos(-r) + y[i] * Math.sin(-r)), y2 = y.map((v, i) => -x[i] * Math.sin(-r) + v * Math.cos(-r));
  return { f, x: x2, y: y2, z };
}
function proj(p, B, w) {
  const d = sub(w, p), xc = dot(d, B.x), yc = dot(d, B.y), zc = dot(d, B.z), t = Math.tan(p[6] * Math.PI / 360);
  return [(xc / -zc / (t * ASP) + 1) / 2 * W, (1 - yc / -zc / t) / 2 * H];
}
function err(p) {
  const B = basis(p); let e = 0;
  for (const [w, s, k] of T) { const q = proj(p, B, w); e += k * ((q[0] - s[0]) ** 2 + (q[1] - s[1]) ** 2); }
  const ZM = +(process.env.ZMAX || 0.6); if (p[2] > ZM) e += 1e5 * (p[2] - ZM);   // keep the camera over the board (no front edge in view)
  if (p[6] < +(process.env.FMIN || 0)) e += 1e4 * (+process.env.FMIN - p[6]);
  if (p[3] > +(process.env.YMAX || 90)) e += 1e4 * (p[3] - +process.env.YMAX);
  if (p[1] < 0.05) e += 1e5 * (0.05 - p[1]);
  return e;
}
const lo = [14.2, 0.05, 0.1, 30, -15, -8, +(process.env.FLO || 18)], hi = [16.5, 0.4, +(process.env.ZMAX || 0.6), 85, 15, 8, +(process.env.FHI || 45)];
let best = null, be = Infinity;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let n = 0; n < 60000; n++) { const p = lo.map((l, i) => l + (hi[i] - l) * rnd()); const e = err(p); if (e < be) { be = e; best = p; } }
let step = hi.map((h, i) => (h - lo[i]) * 0.05);
for (let it = 0; it < 4000; it++) {
  let imp = false;
  for (let i = 0; i < 7; i++) for (const s of [1, -1]) { const q = best.slice(); q[i] += s * step[i]; const e = err(q); if (e < be) { be = e; best = q; imp = true; } }
  if (!imp) step = step.map((v) => v * 0.6);
}
const B = basis(best), look = best.slice(0, 3).map((v, i) => v + B.f[i] * 2.5), f2 = (a) => a.map((v) => +v.toFixed(3));
console.log('rms px', Math.sqrt(be / T.reduce((a, t) => a + t[2], 0)).toFixed(1));
console.log(`absPose([${f2(best.slice(0, 3))}], [${f2(look)}], ${best[5].toFixed(2)}, ${best[6].toFixed(1)})  yaw ${best[3].toFixed(1)} pitch ${best[4].toFixed(1)}`);
for (const [w, s] of T) { const q = proj(best, B, w); console.log(' ', s.join(','), '->', q.map((v) => Math.round(v)).join(',')); }
// where does the board front edge land?
for (const x of [13, 14, 15]) console.log(' board edge x', x, proj(best, B, [x, 0.02, 0.68]).map(Math.round).join(','));
