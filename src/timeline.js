import * as THREE from 'three';

export const DURATION = 35.07;
export const FPS = 60;
// Time (s) at which each pop-up card stands upright, measured from the reference video.
export const POP = [0.60, 2.90, 4.56, 6.29, 8.00, 9.80, 11.45, 13.55, 15.22, 16.87, 18.56, 20.18, 21.84, 23.68, 25.30];
export const PAGE_W = 1.0, PAGE_D = 1.25;
export const pageX = (i) => i * PAGE_W;

// per-card phase windows (seconds relative to POP[i])
export function phases(i, t) {
  const P = POP[i];
  const cl = (a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  // measured on the HD original: colour P-0.60..-0.35, title P-0.30..-0.20, card lies flat until ~P-0.02
  // and snaps upright in ~0.12 s (back-eased, so it overshoots a little and settles by P+0.06)
  if (i === 0) return { draw: 1, color: cl(-0.5, 0.12), title: 1, pop: cl(0.54, 0.70), popF: cl(0.58, 0.74) };
  return {
    draw: cl(P - 1.02, P - 0.60),
    color: cl(P - 0.60, P - 0.35),
    title: cl(P - 0.30, P - 0.20),
    pop: cl(P - 0.02, P + 0.14),
    popF: cl(P + 0.02, P + 0.18),
  };
}
// Wave in the low parade shot: one card after another, from the far end toward the camera, folds back toward
// the page and springs up again while its sticker layers fly out and settle. Measured on the original:
// Real-ESRGAN is lowest at ~28.90 s, Open Design ~29.00 s, Hallmark ~29.10 s (0.1 s per card).
// f = upright factor for the card's stand-up angle, sink = 0..1 while folding down, rise = s since the lowest point.
export const WAVE = { t12: 28.90, step: 0.1, down: 0.11, up: 0.2, depth: 0.88 };
const easeW = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const backW = (x) => { const s = 1.9; x = Math.min(1, Math.max(0, x)); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
export function waveAt(i, t) {
  const u = t - (WAVE.t12 + WAVE.step * (i - 12));
  if (u < -WAVE.down) return { f: 1, sink: 0, rise: -1 };
  if (u < 0) { const sink = easeW((u + WAVE.down) / WAVE.down); return { f: 1 - WAVE.depth * sink, sink, rise: -1 }; }
  return { f: 1 - WAVE.depth + WAVE.depth * backW(u / WAVE.up), sink: 1, rise: u };
}
// drawing tools: f = how far the tool is lowered onto the paper (0 = lifted away)
export function toolPhases(i, t) {
  const P = POP[i];
  const cl = (a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  if (i === 0) return { pen: 0, pencil: 1 - cl(0.12, 0.30) };
  return { pen: cl(P - 1.17, P - 1.02) * (1 - cl(P - 0.60, P - 0.48)), pencil: cl(P - 0.72, P - 0.60) * (1 - cl(P - 0.20, P - 0.08)) };
}

const D = Math.PI / 180;
// camera pose relative to a page: yaw (deg, + = camera on the right), pitch (deg above desk),
// dist to target, roll (deg), target offset [x, y, z] from page centre, vertical fov
// view depth of world point p for a camera at pos looking at look (what the DOF shader compares with)
const depthOf = (pos, look, p) => { const v = new THREE.Vector3(...look).sub(new THREE.Vector3(...pos)).normalize(); return new THREE.Vector3(...p).sub(new THREE.Vector3(...pos)).dot(v); };
// focus on the middle of the standing card (not the look-at point on the paper in front of it)
function pose(page, yaw, pitch, dist, roll = 0, tgt = [0, 0.13, 0.04], fov = 38) {
  const look = [pageX(page) + tgt[0], tgt[1], tgt[2]], cp = Math.cos(pitch * D);
  const pos = [look[0] + dist * Math.sin(yaw * D) * cp, look[1] + dist * Math.sin(pitch * D), look[2] + dist * Math.cos(yaw * D) * cp];
  return { tx: look[0], ty: look[1], tz: look[2], yaw, pitch, dist, roll, fov, fd: depthOf(pos, look, [pageX(page), 0.2, 0.03]), blur: 1 };
}
// fd: focus depth, or a world point [x, y, z] to focus on
export function absPose(pos, look, roll = 0, fov = 38, fd, blur = 1) {
  const d = new THREE.Vector3(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
  const dist = d.length(), f = Array.isArray(fd) ? depthOf(pos, look, fd) : fd ?? dist;
  return { tx: look[0], ty: look[1], tz: look[2], yaw: Math.atan2(d.x, d.z) / D, pitch: Math.asin(d.y / dist) / D, dist, roll, fov, fd: f, blur };
}

const ST = [
  pose(0, -33, 42, 1.9, 2, [0.02, 0.14, 0.05]),
  pose(1, 28, 38, 2.25, -3, [0.0, 0.06, 0.12]),
  pose(2, 27, 41, 1.89, 0),
  pose(3, 20, 27, 1.85, -2, [0.0, 0.19, 0.06]),
  pose(4, 3, 41, 2.0, 0),
  pose(5, 8, 47, 1.89, 0),
  pose(6, -22, 40, 1.89, 1),
  pose(7, 28, 25, 1.66, -2, [0.04, 0.16, 0.04]),
  pose(8, 50, 41, 1.76, 0),
  // Papercraft: a wider, less oblique hold keeps the sky panel and pull tab readable (17.3 s reference).
  pose(9, 25, 12, 2.1, 1, [-0.15, 0.21, 0.02]),
  pose(10, 18, 40, 1.89, 0),
  pose(11, 2, 36, 1.85, 0),
  pose(12, -22, 45, 1.75, 1, [0.12, 0.08, 0.12]),
  pose(13, -6, 40, 1.89, 0),
  pose(14, 22, 15, 1.85, -1, [-0.1, 0.17, 0.02]),
];
const APPROACH = { 1: pose(1, 0, 55, 1.85, 0, [0, 0.05, 0.05]), 7: pose(7, 0, 52, 1.85, 0, [0, 0.05, 0.05]) };

export const CAM_KEYS = (() => {
  const k = [];
  const add = (t, p, ease = 'io') => k.push({ t, p, ease });
  // the original moves page-to-page in ~0.6 s (P-0.65 .. P-0.05), then keeps pushing in (~18 %) while it holds
  const drift = (p, k = 1) => ({ ...p, dist: p.dist * (1 - 0.18 * k), fd: p.fd * (1 - 0.18 * k), yaw: p.yaw + 1.6 * k * Math.sign(p.yaw || 1) });
  add(0, ST[0]);
  for (let i = 1; i < 15; i++) {
    if (APPROACH[i]) {
      add(POP[i - 1] + (i === 1 ? 0.9 : 0.7), drift(ST[i - 1], i === 1 ? 1.0 : 0.7), 'lin');
      add(POP[i] - 0.33, APPROACH[i]);
      add(POP[i] - 0.25, APPROACH[i]);
      add(POP[i] + 0.55, ST[i]);
    } else {
      add(POP[i] - 0.65, drift(ST[i - 1]), 'lin');
      add(POP[i] - 0.05, ST[i], 'move');
    }
  }
  add(26.40, drift(ST[14]), 'lin');
  // low shot along the row, fitted to the original's 28.6 s frame with fitcam.mjs (Hallmark cut at the right edge)
  const FOC = [13.8, 0.25, 0.0], HM = [14.0, 0.25, 0.02];   // focus: between Hallmark and Open Design / on Hallmark
  const parade = absPose([15.527, 0.192, 0.536], [13.078, 0.331, 0.05], 6.2, 22, FOC, 0.18);
  add(27.75, parade);
  add(28.70, parade);
  const parade2 = absPose([15.46, 0.196, 0.53], [13.0, 0.335, 0.04], 5.8, 23, FOC, 0.18);
  add(29.40, parade2);
  add(29.85, parade2);
  // exit (matched to the original 30.25-31.15 s): the camera rises and swings round Hallmark toward the back desk
  add(30.25, absPose([15.6, 0.24, 0.62], [13.15, 0.33, 0.06], 4, 24, HM, 0.3), 'in');
  add(30.42, absPose([15.55, 0.36, 0.78], [13.3, 0.3, -0.05], 2, 28, HM, 0.35), 'lin');
  add(30.62, absPose([15.3, 0.66, 0.92], [13.4, 0.27, -0.25], 1, 32, HM, 0.4), 'lin');
  add(30.85, absPose([15.0, 0.95, 1.05], [13.3, 0.25, -0.9], 0, 34, HM, 0.4), 'lin');
  add(31.15, absPose([14.9, 1.0, 0.9], [13.9, 0.1, -1.1], 0, 36, HM, 0.4), 'lin');
  add(31.65, absPose([14.45, 1.12, 0.7], [14.6, 0.05, -0.7], 0, 40, 1.5, 0.5), 'lin');
  const FIN = absPose([15.035, 1.758, 0.69], [15.035, 0.0, -0.13], 2.5, 40);
  add(32.05, absPose([14.8, 1.5, 0.75], [14.85, 0.0, -0.4], 2, 40, 1.6, 0.6));
  add(33.2, FIN, 'out');
  add(DURATION + 1, FIN);
  return k;
})();

export const MOVE_PULL = 0.35;
const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 2.6) * (1 - 0.0 * x);

export function cameraAt(t) {
  const K = CAM_KEYS;
  let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
  const a = K[i], b = K[i + 1];
  let u = Math.min(1, Math.max(0, (t - a.t) / Math.max(1e-6, b.t - a.t)));
  const raw = u;
  u = b.ease === 'out' ? 1 - Math.pow(1 - u, 2.2) : b.ease === 'in' ? u * u : b.ease === 'lin' ? u : b.ease === 'move' ? 0.5 - 0.5 * Math.cos(Math.PI * u) : easeIO(u);
  const L = (x, y) => x + (y - x) * u;
  const pull = b.ease === 'move' ? 1 + MOVE_PULL * Math.pow(Math.sin(Math.PI * raw), 0.8) : 1;
  return { tx: L(a.p.tx, b.p.tx), ty: L(a.p.ty, b.p.ty), tz: L(a.p.tz, b.p.tz), yaw: L(a.p.yaw, b.p.yaw),
    pitch: L(a.p.pitch, b.p.pitch), dist: L(a.p.dist, b.p.dist) * pull, roll: L(a.p.roll, b.p.roll), fov: L(a.p.fov, b.p.fov), fd: L(a.p.fd, b.p.fd) * pull, blur: L(a.p.blur, b.p.blur) };
}

export function applyCamera(cam, p) {
  const tgt = new THREE.Vector3(p.tx, p.ty, p.tz);
  const cp = Math.cos(p.pitch * D);
  cam.position.set(tgt.x + p.dist * Math.sin(p.yaw * D) * cp, tgt.y + p.dist * Math.sin(p.pitch * D), tgt.z + p.dist * Math.cos(p.yaw * D) * cp);
  cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.rotateZ(p.roll * D);
  if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); }
  return tgt;
}
