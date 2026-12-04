// GrapesJS: a block is dragged out of the palette and dropped on the page, where it lands as a real
// section; the dashed drop zone then steps down while the next sections fill in and the page grows.
import { INK, rectPts, ellPts } from '../../g.js';
import { ease, on, jolt } from '../../mo.js';
import { pointer } from '../kit.js';

const C = '#7b3fa0', PLUM = '#2f2340', PAPER = '#fffdf5', DESK = '#efe6f7';
const CHIPS = ['image', 'text', 'button', 'form'];
const SEC_X = 470, SEC_W = 470, SEC_H = 104, SLOT = [102, 228, 354, 480, 606];
const TILE_X = 62, TILE_W = 326, TILE_H = 72, TILE_Y = [144, 264, 384, 504];
const U = TILE_W / SEC_W;                                              // a palette tile is its page section scaled down
const DEST = [SEC_X + SEC_W / 2, SLOT[1] + SEC_H / 2];                 // where the dragged block lands
const PICK = [TILE_X + TILE_W / 2 + 26, TILE_Y[0] + TILE_H / 2 - 30];  // where it is picked up
const TIP = [DEST[0] + 55, DEST[1] + 5], TIP0 = [PICK[0] + 38, PICK[1] + 4];   // pointer tip, held on the block
const land = (a, t0, d) => ease((a - t0) / d);
const travel = (a) => ease((a - 0.3) / 0.55);
const dzTop = (a) => SLOT[1] + (SLOT[2] - SLOT[1]) * ease((a - 0.85) / 0.18)
  + (SLOT[3] - SLOT[2]) * ease((a - 1.3) / 0.17) + (SLOT[4] - SLOT[3]) * ease((a - 1.75) / 0.2);

// walking dashes along a polyline (open gaps, so the drop zone reads as a target and not as a border)
function dashed(g, pts, o, onLen = 26, offLen = 20) {
  let down = true, left = onLen, run = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x, y] = pts[i], [ex, ey] = pts[i + 1], n = Math.hypot(ex - x, ey - y);
    let d = 0;
    while (d < n) {
      if (down && !run.length) run.push([x + (ex - x) * d / n, y + (ey - y) * d / n]);
      const step = Math.min(left, n - d); d += step; left -= step;
      if (down) run.push([x + (ex - x) * d / n, y + (ey - y) * d / n]);
      if (left < 1e-6) { if (down && run.length > 1) g.line(run, o); run = []; down = !down; left = down ? onLen : offLen; }
    }
  }
  if (run.length > 1) g.line(run, o);
}

// one block, drawn at any size (k = how far a landing section has grown, 0..1)
function block(g, kind, x, y, w, h, k = 1, ring = false) {
  const u = w / SEC_W, hh = h * k;
  if (hh < 4) return;
  const X = (d) => x + d * u, Y = (d) => y + d * u * k, S = (d) => d * u, V = (d) => d * u * k;
  if (ring) g.rect(x - 9, y - 9, w + 18, h + 18, 22 * u, { fill: '#ffd23f', ink: null, grain: false });
  g.rect(x, y, w, hh, 14 * u, { fill: kind === 'image' ? '#d9ecff' : kind === 'button' ? '#f6eefc' : PAPER, lw: 6 });
  if (kind === 'image') {
    g.ell(X(372), Y(34), S(21), V(21), { fill: '#ffd23f', lw: 4 });
    g.shape([[X(44), Y(92)], [X(138), Y(32)], [X(204), Y(68)], [X(258), Y(44)], [X(338), Y(92)]], { fill: '#8fbfe8', lw: 5 });
  } else if (kind === 'text') {
    g.rect(X(28), Y(18), S(200), V(18), S(9), { fill: INK, ink: null, grain: false, sketch: false });
    [404, 404, 250].forEach((len, i) => g.rect(X(28), Y(50 + i * 17), S(len), V(10), S(5), { fill: '#b9b1c8', ink: null, grain: false, sketch: false }));
  } else if (kind === 'button') {
    const ph = V(56);
    g.rect(X(135), y + (hh - ph) / 2, S(200), ph, ph / 2, { fill: C, lw: 5 });
    if (k > 0.6) g.text('Send', X(235), y + hh / 2, { size: Math.max(26, S(30)), weight: 800, color: '#ffffff' });
  } else {
    g.rect(X(28), Y(16), S(250), V(30), S(8), { fill: '#e7dff0', ink: null, grain: false, sketch: false });
    g.rect(X(28), Y(58), S(250), V(30), S(8), { fill: '#e7dff0', ink: null, grain: false, sketch: false });
    g.rect(X(310), Y(28), S(132), V(48), V(24), { fill: C, ink: null, grain: false });
  }
}

function hero(g) {
  const x = SEC_X, y = SLOT[0];
  g.rect(x, y, SEC_W, SEC_H, 14, { fill: C, lw: 6 });
  g.rect(x + 28, y + 24, 250, 24, 12, { fill: '#ffffff', ink: null, grain: false });
  g.rect(x + 28, y + 62, 170, 14, 7, { fill: '#e2cbf2', ink: null, grain: false, sketch: false });
  g.rect(x + 328, y + 30, 114, 46, 23, { fill: '#ffffff', ink: null, grain: false });
}

export const card = {
  title: 'GrapesJS', color: C, sub: ['drag-and-drop', 'web page builder'], repo: 'GrapesJS/grapesjs',
  w: 0.62, h: 0.48, anim: 20,
  draw(g, w, h, a = 0) {
    g.rect(8, 8, w - 16, h - 16, 40, { fill: DESK, lw: 7 });
    // the block palette
    g.rect(30, 34, 380, 706, 28, { fill: C, lw: 7 });
    g.text('Blocks', 62, 88, { size: 32, font: 'mono', weight: 800, color: '#ffffff', align: 'left' });
    for (const i of [1, 2, 3]) block(g, CHIPS[i], TILE_X, TILE_Y[i], TILE_W, TILE_H);
    g.text('drag a block', 62, 646, { size: 30, font: 'mono', weight: 700, color: '#ffffff', align: 'left' });
    g.text('into the page', 62, 690, { size: 30, font: 'mono', weight: 700, color: '#ffffff', align: 'left' });
    // the page canvas
    g.rect(440, 34, 530, 706, 26, { fill: PAPER, lw: 7 });
    ['#f2a7a0', '#f6d57a', '#a8dc9a'].forEach((c, i) => g.ell(476 + i * 28, 60, 9, 9, { fill: c, ink: null, grain: false, sketch: false }));
    g.rect(566, 42, 290, 36, 18, { fill: '#f1e9f7', ink: null, grain: false, sketch: false });
    g.text('index.html', 588, 61, { size: 26, font: 'mono', weight: 700, color: '#7a6a8c', align: 'left' });
    g.line([[454, 84], [956, 84]], { lw: 4, ink: '#d8cde6', jit: 0.4 });
    // the drop-zone highlight steps down as the sections land, then rests under the last one
    g.rect(SEC_X, dzTop(a), SEC_W, SEC_H, 14, { fill: '#f3e6fb', ink: null, grain: false });
    hero(g);
    block(g, 'text', SEC_X, SLOT[2], SEC_W, SEC_H, land(a, 0.98, 0.32));
    block(g, 'button', SEC_X, SLOT[3], SEC_W, SEC_H, land(a, 1.42, 0.33));
    // sticker parts
    g.sec('tile'); block(g, 'image', TILE_X, TILE_Y[0], TILE_W, TILE_H, 1, true); g.sec();
    g.sec('dropzone');
    const R = rectPts(SEC_X, SLOT[1], SEC_W, SEC_H, 14);
    dashed(g, [...R, R[0]], { lw: 4, ink: C, jit: 0 });
    g.ell(DEST[0], DEST[1], 28, 28, { fill: '#ffffff', lw: 4, ink: C });
    g.line([[DEST[0] - 13, DEST[1]], [DEST[0] + 13, DEST[1]]], { lw: 4, ink: C, jit: 0 });
    g.line([[DEST[0], DEST[1] - 13], [DEST[0], DEST[1] + 13]], { lw: 4, ink: C, jit: 0 });
    g.sec();
    g.sec('block'); block(g, 'image', SEC_X, SLOT[1], SEC_W, SEC_H); g.sec();
    g.sec('hand'); pointer(g, TIP[0], TIP[1], 0.9); g.sec();
  },
  parts: {
    tile: { z: 0.022, pivot: [TILE_X + TILE_W / 2, TILE_Y[0] + TILE_H / 2], delay: 0.1,
      motion: (a) => { const k = on(a, 0.3), press = on(a, 0.25, 0.08) * (1 - on(a, 0.36, 0.2));
        return { y: 5 * press - 4 * Math.sin(a * 2.6 + 1) * k, r: 0.02 * Math.sin(a * 1.9) * k, s: 1 - 0.05 * press }; } },
    dropzone: { z: 0.02, pivot: DEST, delay: 0.16,
      motion: (a) => ({ y: dzTop(a) - SLOT[1], s: 1 + 0.016 * Math.sin(a * 3.2) * on(a, 1, 0.5) }) },
    // the dragged block: it leaves the palette, widens into a full section and stays where it landed
    block: { z: 0.03, pivot: DEST, delay: 0.22,
      motion: (a) => { const p = travel(a), d = 1 - p, k = on(a, 0.9, 0.45);
        return { x: (PICK[0] - DEST[0]) * d, y: (PICK[1] - DEST[1]) * d - 6 * Math.sin(a * 2.2) * k,
          r: 0.07 * d + 0.012 * Math.sin(a * 1.7) * k, s: (U + (1 - U) * p) * (1 + 0.05 * jolt(a, 0.85, 20, 7)) }; } },
    hand: { z: 0.04, pivot: TIP, delay: 0.28,
      motion: (a) => { const p = travel(a), d = 1 - p, k = on(a, 0.9, 0.45), press = on(a, 0.25, 0.08) * (1 - on(a, 0.34, 0.12));
        return { x: (TIP0[0] - TIP[0]) * d, y: (TIP0[1] - TIP[1]) * d - 6 * Math.sin(a * 2.2) * k, r: 0.012 * Math.sin(a * 1.7) * k, s: 1 - 0.08 * press }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the palette as a row of chips; the highlight steps along and settles on the dragged block
      const y = h / 2, hi = a < 2 ? Math.floor(a * 2.5) % 4 : 0;
      g.rect(6, 6, w - 12, h - 12, 56, { fill: PLUM, lw: 6 });
      CHIPS.forEach((s, i) => {
        const x = 44 + i * 234, act = i === hi, col = act ? PLUM : '#ffffff', ix = x + 38;
        g.rect(x, y - 42, 210, 84, 26, { fill: act ? '#fff6df' : '#4b3a66', ink: null, grain: false });
        if (i === 0) {
          g.rect(ix - 18, y - 14, 36, 28, 6, { fill: null, ink: col, lw: 4, grain: false });
          g.flat([[ix - 11, y + 8], [ix - 2, y - 4], [ix + 11, y + 8]], col); g.flat(ellPts(ix + 8, y - 4, 4, 4, 12), col);
        } else if (i === 1) [-13, -3.5, 6].forEach((d) => g.rect(ix - 17, y + d, 34, 7, 3.5, { fill: col, ink: null, grain: false, sketch: false }));
        else if (i === 2) g.rect(ix - 19, y - 12, 38, 24, 12, { fill: col, ink: null, grain: false, sketch: false });
        else [-14, 3].forEach((d) => g.rect(ix - 17, y + d, 34, 11, 4, { fill: col, ink: null, grain: false, sketch: false }));
        g.text(s, x + 66, y + 2, { size: 30, font: 'mono', weight: 700, color: col, align: 'left' });
      });
    } },
};
