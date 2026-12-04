import { INK, rectPts, bez } from '../../g.js';
import { ease, on, jolt } from '../../mo.js';
import { typeRuns } from '../kit.js';

// Paper.js: a vector path you build with a script. The pen drops six points, every point grows its two
// bezier handles, and path.smooth() relaxes the polygon into one closed curve that fills with colour.
const BLUE = '#2f6fe4', PAPER = '#fffdf5', CODE = '#1c2433', GRID = '#dfe6f2';
const KW = '#8fb8ff', FN = '#ffd166', TXT = '#e6ebf5', MUTE = '#8792a8';
const PINK = '#ff8fb3', MINT = '#5fd3b3', ORANGE = '#ffb347';

// the stage, inside the card frame
const SX = 40, SY = 40, SW = 564, SH = 600;
const P = [[140, 240], [290, 130], [500, 170], [536, 400], [370, 520], [160, 450]];
const PEN_AT = [0.25, 0.4, 0.55, 0.7, 0.85, 1.0];     // when each point is dropped
const HANDLE_T = 1.2, SMOOTH_T = 1.5, SMOOTH_D = 0.5, FILL_T = 1.95;
const HAND = 62;                                      // handle length in frame units
const REST = [-60, 320];                              // where the pen is set down after the last point

// Catmull-Rom through the points: the closed curve that path.smooth() leaves behind
function closedCurve(Pp, steps = 12) {
  const n = Pp.length, c = [];
  for (let i = 0; i < n; i++) {
    const p0 = Pp[(i + n - 1) % n], p1 = Pp[i], p2 = Pp[(i + 1) % n], p3 = Pp[(i + 2) % n];
    c.push(p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2);
  }
  return bez(c, steps);
}
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// a polygon and a curve are matched index by index, so the relaxation can be shown as one morph
const STEPS = 12, POLY = P.map((p, i) => [...Array(STEPS)].map((_, s) => lerp(p, P[(i + 1) % P.length], s / STEPS))).flat();
const SMOOTH = closedCurve(P, STEPS);
const morphAt = (k) => POLY.map((p, i) => lerp(p, SMOOTH[i], k));

// the script that builds the path, typed on the right
const SIZE = 27, CW = SIZE * 0.6, CODE_X = 648, LINE0 = 156, LINE_DY = 70;
const lineY = (i) => LINE0 + i * LINE_DY;
const LINES = [
  [['path', TXT], [' = ', MUTE], ['new ', KW], ['Path', FN], ['()', TXT]],
  [['path.', TXT], ['add', FN], ['(', TXT], ['6 pts', PINK], [')', TXT]],
  [['path.', TXT], ['smooth', FN], ['()', TXT]],
  [['path.', TXT], ['fill', FN], ['(', TXT], ['pink', PINK], [')', TXT]],
];
const LINE_LEN = LINES.map((runs) => runs.reduce((m, [s]) => m + s.length, 0));
const TOTAL = LINE_LEN.reduce((s, n) => s + n, 0);
const TYPE0 = 0.25, TYPE1 = 1.5;
const typed = (a) => Math.floor(Math.min(1, Math.max(0, (a - TYPE0) / (TYPE1 - TYPE0))) * TOTAL);
const lineOf = (n) => { let i = 0; while (i < LINES.length - 1 && n > LINE_LEN[i]) { n -= LINE_LEN[i]; i++; } return [i, n]; };

export const card = {
  title: 'Paper.js', color: BLUE, sub: ['vector graphics', 'scripting'], repo: 'paperjs/paper.js',
  w: 0.62, h: 0.48, anim: 20, artSpeed: 2.5,
  draw(g, w, h, a = 0) {
    const t = g.sketch ? 2.6 : Math.min(2.6, a);
    g.rect(10, 10, w - 20, h - 20, 44, { fill: BLUE, lw: 7 });
    // left: the stage, a sheet of paper with a light dot grid
    g.rect(SX, SY, SW, SH, 28, { fill: PAPER, lw: 6 });
    g.clip(rectPts(SX + 14, SY + 14, SW - 28, SH - 28, 14), (c) => {
      if (g.sketch) return;
      c.fillStyle = GRID;
      for (let x = SX + 40; x < SX + SW - 20; x += 50) for (let y = SY + 40; y < SY + SH - 20; y += 50) { c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill(); }
    });
    g.rect(62, 60, 112, 40, 20, { fill: '#e8eefb', ink: null, grain: false, sketch: false });
    g.text('stage', 118, 81, { size: 26, font: 'mono', weight: 700, color: '#6b7a99' });
    // right: the script that builds the path
    g.rect(624, 40, 336, 520, 28, { fill: CODE, lw: 6, grainK: 0.4 });
    g.text('script.js', 648, 84, { size: 26, font: 'mono', weight: 700, color: MUTE, align: 'left' });
    g.line([[640, 112], [944, 112]], { ink: '#39445c', lw: 4, jit: 0.6 });
    const n = typed(t), [cur] = lineOf(n);
    g.rect(636, lineY(cur) - 28, 312, 56, 12, { fill: '#2a3550', ink: null, grain: false, sketch: false });
    let left = n;
    LINES.forEach((runs, i) => {
      typeRuns(g, runs, left, CODE_X, lineY(i), { size: SIZE });
      left -= LINE_LEN[i];
    });

    // the polygon the pen leaves behind, relaxing into the smooth curve, then filling
    const sm = ease((t - SMOOTH_T) / SMOOTH_D), fl = ease((t - FILL_T) / 0.4);
    if (fl > 0.01) g.shape(morphAt(sm), { fill: PINK, ink: null, grain: false, jit: 0.4, sketch: false });
    if (sm > 0) g.shape(morphAt(sm), { fill: null, lw: 7, jit: 0.5 });
    else {
      const m = P.length, pts = [];
      for (let i = 0; i < m; i++) {
        const p0 = P[i], p1 = P[(i + 1) % m], k0 = ease((t - PEN_AT[i]) / 0.14), k1 = i === m - 1 ? ease((t - 1.08) / 0.14) : ease((t - PEN_AT[i + 1]) / 0.14);
        if (k0 <= 0) break;
        pts.push(p0, lerp(p0, p1, Math.min(k0, k1)));
        if (k1 < 1) break;
      }
      if (pts.length > 1) g.line(pts, { lw: 7, jit: 0.5 });
    }

    g.sec('handles');   // the two bezier handles of every point, in line with its neighbours
    const hk = on(t, HANDLE_T, 0.3);
    if (hk > 0.01) P.forEach((p, i) => {
      const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length];
      const d = [b[0] - a[0], b[1] - a[1]], len = Math.hypot(d[0], d[1]) || 1, u = [d[0] / len, d[1] / len];
      const q1 = [p[0] - u[0] * HAND * hk, p[1] - u[1] * HAND * hk], q2 = [p[0] + u[0] * HAND * hk, p[1] + u[1] * HAND * hk];
      g.line([q1, q2], { lw: 4, ink: BLUE, jit: 0.3, grain: false, sketch: false });
      for (const q of [q1, q2]) g.ell(q[0], q[1], 9, 9, { fill: '#ffffff', ink: BLUE, lw: 4, grain: false, sketch: false });
    });
    g.sec('points');   // the six points themselves: white squares on the path, the last one orange
    P.forEach((p, i) => {
      const k = ease((t - PEN_AT[i]) / 0.14);
      if (k <= 0.01) return;
      const s = 11 * k;
      g.rect(p[0] - s, p[1] - s, 2 * s, 2 * s, 3, { fill: i === P.length - 1 ? ORANGE : '#ffffff', lw: 4, grain: false, sketch: false });
    });
    g.sec('pen');   // the pen tool that drops them, with its little nib
    g.shape([[0, 0], [26, 12], [12, 26]], { fill: '#ffffff', lw: 4, grain: false });
    g.line([[12, 26], [52, 66], [66, 52], [26, 12]], { lw: 4, grain: false });
    g.line([[40, 54], [52, 66]], { lw: 4, ink: ORANGE, grain: false });
    g.sec('caret');   // the typing caret in the script
    g.rect(CODE_X - 6, lineY(0) - 20, 12, 40, 4, { fill: FN, ink: null, grain: false, sketch: false });
    g.sec('tag');   // the stamp the smooth call leaves behind
    g.rect(682, 448, 220, 66, 33, { fill: MINT, lw: 5, grain: false });
    g.line([[710, 481], [723, 495], [745, 466]], { lw: 5, jit: 0.4 });
    g.text('smoothed', 826, 483, { size: 30, weight: 800, color: INK });
    g.sec();
  },
  parts: {
    points: { z: 0.024, pivot: [340, 330], delay: 0.06, anim: 20, motion: (a) => {
      const k = on(a, 2.0, 0.5), pop = P.reduce((s, _, i) => s + jolt(a, PEN_AT[i], 24, 9), 0);
      return { s: 1 + 0.03 * pop + 0.012 * Math.sin(a * 2.2) * k, y: -3 * Math.sin(a * 1.7) * k };
    } },
    handles: { z: 0.022, pivot: [340, 330], delay: 0.1, anim: 20, motion: (a) => {
      const k = on(a, 1.5, 0.4);
      return { s: 1 + 0.08 * jolt(a, HANDLE_T, 20, 7) + 0.01 * Math.sin(a * 1.9) * k, r: 0.012 * Math.sin(a * 1.3) * k };
    } },
    pen: { z: 0.034, pivot: [0, 0], delay: 0.14, anim: 20, motion: (a) => {
      let i = 0; while (i < P.length - 1 && a >= PEN_AT[i + 1]) i++;
      const k = ease((a - PEN_AT[i] + 0.12) / 0.12), q = lerp(P[i], P[(i + 1) % P.length], k);
      const lift = on(a, 1.12, 0.3), w = on(a, 1.6, 0.5);
      return { x: q[0] + REST[0] * lift, y: q[1] + REST[1] * lift + 4 * Math.sin(a * 2.4) * w, r: -0.12 * lift + 0.04 * Math.sin(a * 1.8) * w };
    } },
    caret: { z: 0.028, pivot: [CODE_X, lineY(0)], anim: 20, motion: (a) => {
      const [i, off] = lineOf(typed(a)), k = on(a, 1.6, 0.4);
      return { x: off * CW + 4 + 18 * on(a, TYPE1, 0.12), y: lineY(i) - lineY(0), sy: 1 + 0.08 * Math.sin(a * 4.2) * k };
    } },
    tag: { z: 0.032, pivot: [792, 481], delay: 0.3, anim: 20, motion: (a) => {
      const k = on(a, 2.4, 0.4);
      return { vis: a >= 1.98, s: 0.55 + 0.45 * on(a, 1.98, 0.22) + 0.12 * jolt(a, 1.98, 20, 6) + 0.02 * Math.sin(a * 2.0) * k, r: -0.05 + 0.035 * Math.sin(a * 1.5) * k };
    } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the same calls as chips; the highlight steps along with the script
      const y = h / 2, act = lineOf(typed(a))[0];
      g.rect(6, 6, w - 12, h - 12, (h - 12) / 2, { fill: CODE, lw: 6, grainK: 0.4 });
      let x = 48;
      [['new Path()', 224], ['add(6 pts)', 224], ['smooth()', 190], ['fill(pink)', 224]].forEach(([s, cw], i) => {
        const hot = i === act;
        g.rect(x, y - 36, cw, 72, 22, { fill: hot ? FN : '#2a3550', ink: hot ? INK : null, lw: 5, grain: false });
        g.text(s, x + cw / 2, y + 2, { size: 28, font: 'mono', weight: 800, color: hot ? INK : '#c3cde0' });
        x += cw + 14;
      });
    } },
};
