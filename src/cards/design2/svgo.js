import { INK, rectPts, ellPts, rotPts, bez } from '../../g.js';
import { ease, on, jolt } from '../../mo.js';
import { typeRuns } from '../kit.js';

// SVGO: one leaf, twice. Left: a verbose path crowded with redundant nodes and bezier handles over a
// five-line markup block. Right: the identical picture from four points and a single line. The press
// between the panels squeezes the heavy one, and the meter drops from 4.2 kB to 0.9 kB.
const GREEN = '#2b8a3e', PAPER = '#fffdf5', BOARD = '#f3f0e3', CODE = '#2a2824', YELLOW = '#ffd23f';
const TAG = '#8fd3a0', TXT = '#e9e6dd';
const PL = 24, PR = 576, PW = 400, PT = 30, PH = 550;    // the two panels
const BX = 14, BW = PW - 28, BY = 92, BH = 270;          // artboards
const CX = 14, CW = PW - 28, CY = 380, CH = 180;         // markup blocks
const LC = [PL + PW / 2, BY + BH / 2], RC = [PR + PW / 2, BY + BH / 2];
const PRESS_Y = BY + BH / 2;

// Arc-length prefixes give the pen a real drawing tip (same trick as the reference cards).
function prefix(pts, p) {
  if (p <= 0) return [];
  if (p >= 1) return pts;
  const lengths = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let left = lengths.reduce((s, n) => s + n, 0) * p;
  const out = [pts[0]];
  for (let i = 0; i < lengths.length; i++) {
    const n = lengths[i], q = pts[i + 1];
    if (left >= n) { out.push(q); left -= n; }
    else { const k = n ? left / n : 0; out.push([pts[i][0] + (q[0] - pts[i][0]) * k, pts[i][1] + (q[1] - pts[i][1]) * k]); break; }
  }
  return out;
}
// The shared tracer rounds every corner, so pin corners with a point just inside each side of the vertex.
function sharp(pts, d = 3) {
  return pts.flatMap((p, i) => {
    const q = pts[(i + 1) % pts.length], r = pts[(i + pts.length - 1) % pts.length];
    const a = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, b = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1;
    return [[p[0] + (r[0] - p[0]) * d / b, p[1] + (r[1] - p[1]) * d / b], [p[0] + (q[0] - p[0]) * d / a, p[1] + (q[1] - p[1]) * d / a]];
  });
}
// A thin ink stick: lines through g.line are never narrower than 7.5 units, so build the band by hand.
function stick(g, p, q, w, color) {
  const dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy) || 1, ox = -dy / n * w / 2, oy = dx / n * w / 2;
  g.flat([[p[0] + ox, p[1] + oy], [q[0] + ox, q[1] + oy], [q[0] - ox, q[1] - oy], [p[0] - ox, p[1] - oy]], color);
}
// small details are flat fills, so the heavy ink never swallows them
function node(g, p, k) {
  if (k <= 0.02) return;
  const s = 8.5 * k;
  g.flat(rectPts(p[0] - s, p[1] - s, 2 * s, 2 * s, 2.5), INK);
  g.flat(rectPts(p[0] - s * 0.5, p[1] - s * 0.5, s, s, 1), '#ffffff');
}
function anchor(g, p, k) {
  if (k <= 0.02) return;
  const s = 13 * k;
  g.flat(rectPts(p[0] - s, p[1] - s, 2 * s, 2 * s, 3.5), INK);
  g.flat(rectPts(p[0] - s * 0.62, p[1] - s * 0.62, s * 1.24, s * 1.24, 1.5), '#ffffff');
}

// The picture: a leaf with a midrib. Same silhouette on both sides, only the path data differs.
const LEAF_ROT = -0.5;
function leaf(cx, cy) {
  const L = 105, W = 72;
  const at = (pts) => rotPts(pts.map(([x, y]) => [cx + x, cy + y]), cx, cy, LEAF_ROT);
  const up = bez([[L, 0], [L * 0.4, -W], [-L * 0.4, -W], [-L, 0]], 20);
  const dn = bez([[-L, 0], [-L * 0.4, W], [L * 0.4, W], [L, 0]], 20);
  const out = [...up.slice(0, 20), ...dn.slice(0, 20)];   // 40 points, tip first, no duplicate
  return { out: at(out), rib: at([[-L - 30, 0], [L * 0.8, 0]]), anchors: at([out[0], up[10], out[20], dn[10]]) };
}
const HL = leaf(LC[0], LC[1]), HR = leaf(RC[0], RC[1]);
// the verbose path: a node on every other outline point plus four along the midrib
const HN = HL.out.filter((_, i) => i % 2 === 0);
const HN_ALL = [...HN, ...[0.14, 0.36, 0.58, 0.8].map((t) => [HL.rib[0][0] + (HL.rib[1][0] - HL.rib[0][0]) * t, HL.rib[0][1] + (HL.rib[1][1] - HL.rib[0][1]) * t])];
const NODE_T0 = 0.4, NODE_STEP = 0.032;
const HANDLES = [2, 8, 14, 26, 32, 38].map((i) => {
  const p = HL.out[i], a = HL.out[(i + 1) % 40], b = HL.out[(i + 39) % 40];
  let nx = a[1] - b[1], ny = b[0] - a[0]; const n = Math.hypot(nx, ny) || 1; nx /= n; ny /= n;
  if ((p[0] - LC[0]) * nx + (p[1] - LC[1]) * ny < 0) { nx = -nx; ny = -ny; }
  return { p, q: [p[0] + nx * 26, p[1] + ny * 26], at: NODE_T0 + (i / 2) * NODE_STEP };
});

const VERBOSE = [
  [['<g ', TAG], ['id="layer1">', TXT]],
  [['<path ', TAG], ['d="M12.4 3.1C40.2 5.5 71.9 20.4', YELLOW]],
  [['<rect ', TAG], ['x="0" y="0" width="120" height="120"', TXT]],
  [['<path ', TAG], ['d="M12.4 3.1C40.2 5.5 71.9 20.4', YELLOW]],
  [['<g ', TAG], ['transform="translate(0,0)">', TXT]],
];
const CLEAN = [[['<path ', TAG], ['d="M4 8C96 36"/>', YELLOW]]];

function panel(g, x, label, count, lines, t0, t) {
  g.rect(x, PT, PW, PH, 26, { fill: PAPER, lw: 7 });
  g.text(label, x + 16, 64, { size: 28, font: 'mono', weight: 700, align: 'left' });
  g.text(count, x + PW - 16, 64, { size: 28, font: 'mono', weight: 700, color: '#77736b', align: 'right' });
  g.rect(x + BX, BY, BW, BH, 14, { fill: BOARD, lw: 5 });
  g.rect(x + CX, CY, CW, CH, 14, { fill: CODE, lw: 5, grainK: 0.4 });
  // the markup types itself; the long lines run off the right edge of the block
  g.clip(rectPts(x + CX + 4, CY + 4, CW - 8, CH - 8, 10), () => {
    lines.forEach((runs, i) => {
      const total = runs.reduce((m, [s]) => m + s.length, 0);
      typeRuns(g, runs, Math.floor(ease((t - t0 - i * 0.17) / 0.3) * total), x + CX + 12, CY + 32 + i * 33, { size: 26 });
    });
  });
}

const squeeze = (a) => on(a, 1.2, 0.14) * (1 - on(a, 1.42, 0.4));   // quick press, slow release

export const card = {
  title: 'SVGO', color: GREEN, sub: ['shrinks SVG files', 'without losing looks'], repo: 'svg/svgo',
  w: 0.62, h: 0.48, anim: 20, artSpeed: 2,
  draw(g, w, h, a = 0) {
    const t = g.sketch ? 2.6 : a;   // the pencil under-drawing shows the finished picture
    g.rect(8, 8, w - 16, h - 16, 44, { fill: GREEN, lw: 7 });
    panel(g, PL, 'before', `${HN_ALL.length} nodes`, VERBOSE, 0.4, t);
    panel(g, PR, 'after', `${HR.anchors.length} nodes`, CLEAN, 1.5, t);

    g.sec('heavy');   // the verbose leaf: nodes and handles pile up along the same silhouette
    g.shape(HL.out, { fill: GREEN, lw: 7, jit: 0.4 });
    g.line(HL.rib, { lw: 6, ink: '#1c5c2b' });
    HANDLES.forEach(({ p, q, at }) => {
      const k = ease((t - at) / 0.15); if (k <= 0.02) return;
      const e = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      stick(g, p, e, 5, INK); g.flat(ellPts(e[0], e[1], 6.5, 6.5, 14), INK);
    });
    HN_ALL.forEach((p, i) => node(g, p, ease((t - NODE_T0 - i * NODE_STEP) / 0.12)));
    g.sec();

    g.sec('clean');   // the same picture, drawn on from four points
    const p = ease((t - 1.05) / 0.6);
    if (p >= 1) g.shape(HR.out, { fill: GREEN, lw: 7, jit: 0.4 });
    else { const q = prefix(HR.out, p); if (q.length > 1) g.line(q, { lw: 7, jit: 0.4 }); }
    const rp = ease((t - 1.65) / 0.15);
    if (rp > 0.02) { const q = prefix(HR.rib, rp); if (q.length > 1) g.line(q, { lw: 6, ink: '#1c5c2b' }); }
    if (p > 0) HR.anchors.forEach((q, i) => anchor(g, q, ease((p - i / 4) / 0.1)));
    g.sec();

    g.sec('press');   // the arrow that turns one into the other
    g.shape(sharp([[464, PRESS_Y - 19], [505, PRESS_Y - 19], [505, PRESS_Y - 44], [536, PRESS_Y], [505, PRESS_Y + 44], [505, PRESS_Y + 19], [464, PRESS_Y + 19]]), { fill: YELLOW, lw: 7 });
    g.sec();

    g.sec('meter');   // the size chip in the gap between the panels: how much of the file went away
    g.rect(440, 372, 120, 170, 30, { fill: PAPER, lw: 7 });
    g.ell(500, 414, 32, 32, { fill: GREEN, lw: 5 });
    g.flat(rectPts(493, 396, 14, 26, 2), '#ffffff');
    g.flat(sharp([[484, 416], [516, 416], [500, 436]]), '#ffffff');
    g.text('79%', 500, 478, { size: 42, weight: 800 });
    g.text('smaller', 500, 516, { size: 24, weight: 700 });
    g.sec();
  },
  parts: {
    heavy: { z: 0.02, pivot: LC, anim: 20, delay: 0.25, motion: (a) => { const k = on(a, 0.35, 0.5), q = squeeze(a);
      return { x: 5 * q, sx: 1 - 0.1 * q, sy: 1 + 0.06 * q, r: 0.025 * Math.sin(a * 1.3) * k }; } },
    clean: { z: 0.024, pivot: RC, anim: 20, delay: 0.3, motion: (a) => { const k = on(a, 0.45, 0.5);
      return { s: 1 + 0.1 * jolt(a, 1.66, 15, 5), y: -7 * Math.sin(a * 1.5) * k, r: -0.02 * Math.sin(a * 1.2 + 1) * k }; } },
    press: { z: 0.03, pivot: [500, PRESS_Y], delay: 0.35, motion: (a) => { const k = on(a, 0.5, 0.5), q = squeeze(a);
      return { x: -12 * q + 5 * Math.sin(a * 2.2) * k, sx: 1 - 0.2 * q, sy: 1 + 0.12 * q }; } },
    meter: { z: 0.034, pivot: [500, 457], delay: 0.4, motion: (a) => { const k = on(a, 0.55, 0.5);
      return { y: -5 * Math.sin(a * 1.8 + 2) * k, r: 0.012 * Math.sin(a * 1.4) * k, s: 1 + 0.07 * jolt(a, 1.9, 16, 6) }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the size meter: the bar shrinks inside its own "before" ghost while the number counts down
      const y = h / 2, v = 4.2 - 3.3 * ease((a - 1.0) / 0.8), o = { align: 'left', color: '#ffffff', weight: 700, font: 'mono' };
      g.rect(6, 6, w - 12, h - 12, 44, { fill: GREEN, lw: 6 });
      g.text('size', 50, y, { ...o, size: 34 });
      g.rect(160, y - 27, 596, 54, 27, { fill: '#1d6b2d', lw: 5, grain: false });
      g.rect(160, y - 27, 596 * v / 4.2, 54, 27, { fill: YELLOW, lw: 5 });
      g.text(`${v.toFixed(1)} kB`, 786, y + 1, { ...o, size: 42 });
    } },
};
