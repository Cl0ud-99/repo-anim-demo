import { starPts, rotPts } from '../../g.js';
import { ease, on, jolt } from '../../mo.js';
import { face, quad } from '../kit.js';

// PixiJS: one texture is stamped into a whole batch of identical sprites on a dark stage; a few of them
// then fly out along curved paths and grow (the scene graph), and one of them is scaled up as the hero.
const STAGE = '#241b30', SPRITE = '#ffd45e', PAPER = '#fffdf5', CHALK = '#e8dcc4', SLOT = '#8e1446';
const COLS = 7, ROWS = 6, GX = 116, GY = 178, PX = 74, PY = 62, TOTAL = COLS * ROWS;
const cell = (i, j) => [GX + i * PX, GY + j * PY];
// the batch wave: row j starts at 0.2 + 0.16 j, so the last sprite is stamped by a = 1.2
const stamp = (t, i, j) => ease((t - (0.2 + j * 0.16 + i * 0.012)) / 0.16);
function stamped(t) { let n = 0; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) if (stamp(t, i, j) > 0.5) n++; return n; }
// dashes with a real pen-up gap, so the flight paths stay open
function dashed(g, pts, o, dash = 14, gap = 20) {
  let down = true, left = dash, run = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x, y] = pts[i], [ex, ey] = pts[i + 1], n = Math.hypot(ex - x, ey - y);
    let d = 0;
    while (d < n) {
      const step = Math.min(left, n - d);
      if (down && !run.length) run.push([x + (ex - x) * d / n, y + (ey - y) * d / n]);
      d += step; left -= step;
      if (down) run.push([x + (ex - x) * d / n, y + (ey - y) * d / n]);
      if (left < 1e-6) { if (down && run.length > 1) g.line(run, o); run = []; down = !down; left = down ? dash : gap; }
    }
  }
  if (down && run.length > 1) g.line(run, o);
}
function arrowHead(g, pts, o, s = 15) {
  const [x1, y1] = pts[pts.length - 1], [x0, y0] = pts[pts.length - 3] || pts[0], a = Math.atan2(y1 - y0, x1 - x0);
  g.line([[x1 - Math.cos(a - 0.55) * s, y1 - Math.sin(a - 0.55) * s], [x1, y1], [x1 - Math.cos(a + 0.55) * s, y1 - Math.sin(a + 0.55) * s]], o);
}
// the three sprites that leave the batch, and the flight paths that take them into the scene graph
const FLY = [[712, 196], [800, 158], [886, 212]];
const FLY_SPIN = (i) => (i === 1 ? -1 : 1) * (1.5 + i * 0.45);
const PATH1 = quad([548, 150], [640, 50], [690, 140], 24), PATH2 = quad([590, 380], [640, 340], [690, 356], 14);
const arrive = (t) => ease((t - 0.3) / 0.9);

export const card = {
  title: 'PixiJS', color: '#c2185b', sub: ['fast 2D graphics', 'with WebGL'], repo: 'pixijs/pixijs',
  w: 0.62, h: 0.48, anim: 20, artSpeed: 2.2,
  draw(g, w, h, a = 0) {
    const t = g.sketch ? 2.6 : Math.min(2.6, a);
    g.rect(8, 8, w - 16, h - 16, 44, { fill: '#c2185b', lw: 7 });
    g.rect(36, 36, w - 72, h - 72, 28, { fill: STAGE, lw: 6, grainK: 0.4 });
    // the one texture every sprite is stamped from
    g.rect(70, 58, 92, 80, 14, { fill: PAPER, ink: null, grain: false });
    g.shape(starPts(116, 98, 27, 12, 5), { fill: SPRITE, ink: null, grain: false });
    g.text('1 texture', 182, 100, { size: 30, font: 'mono', weight: 700, color: CHALK, align: 'left' });
    g.text('scene graph', 940, 100, { size: 28, font: 'mono', weight: 700, color: CHALK, align: 'right' });
    // the batch: identical sprites stamped row by row
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const p = stamp(t, i, j);
      if (p < 0.04) continue;
      const [x, y] = cell(i, j);
      g.shape(starPts(x, y, 26 * p, 11.5 * p, 5), { fill: SPRITE, ink: null, grain: false, jit: 0.6 });
    }
    // a few sprites leave the grid along curved paths
    const path = { ink: CHALK, lw: 4, jit: 0.4, grain: false };
    const p1 = arrive(t), p2 = ease((t - 0.55) / 0.6);
    if (p1 > 0) { dashed(g, PATH1.slice(0, Math.max(2, Math.round(p1 * 24) + 1)), path); if (p1 >= 1) arrowHead(g, PATH1, path); }
    if (p2 > 0) { dashed(g, PATH2.slice(0, Math.max(2, Math.round(p2 * 14) + 1)), path); if (p2 >= 1) arrowHead(g, PATH2, path); }
    // the bracket that gathers the whole grid into one batch
    const bp = ease((t - 0.45) / 0.5), half = 262 * bp, o = { ink: CHALK, lw: 5, jit: 0.4, grain: false };
    if (bp > 0) {
      g.line([[340 - half, 520], [340 - half, 544], [340 + half, 544], [340 + half, 520]], o);
      if (bp >= 1) g.line([[340, 544], [340, 558]], o);
    }
    g.sec('batch');   // the tag hanging off the bracket
    g.shape([[340, 538], [366, 562], [444, 562], [444, 614], [236, 614], [236, 562], [314, 562]], { fill: '#c2185b', lw: 5 });
    g.text('batched', 340, 589, { size: 32, weight: 800, color: '#ffffff' });
    g.sec('counter');   // counts the sprites as they are stamped
    g.rect(622, 528, 296, 84, 22, { fill: PAPER, lw: 6 });
    g.text('sprites:', 646, 571, { size: 32, font: 'mono', weight: 700, color: '#6b6470', align: 'left' });
    g.text(String(Math.round(256 * stamped(t) / TOTAL)), 900, 571, { size: 40, font: 'mono', weight: 800, color: '#c2185b', align: 'right' });
    g.sec('flyers');   // three sprites that lifted off the page: they spin in and grow as they arrive
    FLY.forEach(([x, y], i) => {
      const k = arrive(t);
      if (k < 0.04) return;
      const rot = (i - 1) * 0.22 + FLY_SPIN(i) * (1 - k);
      g.shape(rotPts(starPts(x, y, 28 * k, 12.5 * k, 5), x, y, rot), { fill: SPRITE, ink: k > 0.6 ? undefined : null, lw: 4, grain: false });
    });
    g.sec('hero');   // the same texture, scaled up
    g.shape(starPts(840, 400, 92, 41, 5), { fill: SPRITE, lw: 7 });
    face(g, 840, 404, 32);
    g.sec();
  },
  parts: {
    flyers: { z: 0.03, pivot: [800, 188], delay: 0.3, anim: 20, motion: (a) => { const k = on(a, 0.4, 0.5);
      return { x: 16 * Math.sin(a * 1.25) * k, y: -12 * Math.sin(a * 1.9 + 0.8) * k, r: 0.1 * Math.sin(a * 1.5) * k }; } },
    hero: { z: 0.036, pivot: [840, 400], delay: 0.25, motion: (a) => { const k = on(a, 0.45, 0.5);
      return { s: 0.62 + 0.38 * ease((a - 0.4) / 0.7) + 0.1 * jolt(a, 1.1, 17, 5) + 0.035 * Math.sin(a * 2.3) * k, r: 0.07 * Math.sin(a * 1.7) * k, y: -8 * Math.sin(a * 2.3) * k }; } },
    counter: { z: 0.026, pivot: [770, 570], delay: 0.4, anim: 20, motion: (a) => { const k = on(a, 0.5, 0.5), pop = Math.max(0, jolt(a, 1.25, 18, 6));
      return { y: -6 * Math.sin(a * 2.1) * k - 8 * pop, r: 0.02 * Math.sin(a * 1.4) * k, s: 1 + 0.07 * pop }; } },
    batch: { z: 0.022, pivot: [340, 588], delay: 0.35, motion: (a) => { const k = on(a, 0.5, 0.5);
      return { y: -5 * Math.sin(a * 2.0 + 1) * k, r: 0.03 * Math.sin(a * 1.3) * k }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // one draw call for the whole batch: the frame meter fills and settles on 60 fps
      const y = h / 2, k = g.sketch ? 1 : ease((a - 0.25) / 0.95), lit = Math.round(10 * k);
      g.rect(6, 6, w - 12, h - 12, (h - 12) / 2, { fill: '#c2185b', lw: 6 });
      g.text('draw calls: 1', 44, y + 2, { size: 30, font: 'mono', weight: 700, color: '#ffffff', align: 'left' });
      for (let i = 0; i < 10; i++) g.rect(312 + i * 45, y - 26, 36, 52, 8, { fill: i < lit ? SPRITE : SLOT, ink: null, grain: false });
      g.text(`${Math.round(60 * k)} fps`, 952, y + 2, { size: 38, font: 'mono', weight: 800, color: SPRITE, align: 'right' });
    } },
};
