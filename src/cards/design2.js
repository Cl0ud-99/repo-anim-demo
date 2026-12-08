// Theme 'design', slots 6-8: D3, Paper.js, Konva.
// Silhouette cards, as in ui2.js / ui3.js: each base is a figure (a flower pot, a paper plane, a puppet stage)
// instead of one big rounded panel, and sticker() cuts along it. Same drawing language as design.js
// (frame units, 1000 wide, y down). Original drawings, not brand marks.
// artSpeed 2: each card's key beat lands by artwork 1.5 s (about 0.75 s after the pop).
import { starPts } from '../g.js';
import { ease, on, jolt } from '../mo.js';
import { face, pointer, typeRuns, smoothPts, drawTo, dashLine } from './kit.js';

const pick = (a, times) => times.reduce((n, t) => n + (a >= t ? 1 : 0), 0);
const popIn = (a, t) => ({ vis: a > t, s: Math.max(0.01, ease((a - t) / 0.18)) * (1 + 0.1 * jolt(a, t + 0.18, 20, 6)) });
// rounded bar that never asks for a corner wider than half its height
const bar = (g, x, y, w, h, r, o) => g.rect(x, y, w, h, Math.min(r, h / 2, w / 2), o);

// ---------- D3: a flower pot of data. Six values join one by one and grow out of the soil as bars, ----------
// a line threads their tops and a tooltip reads off the tallest
const D3C = '#e8702a', VALS = [4, 8, 15, 16, 23, 42], PAL = ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948'];
const SOIL = 508, GROW = 0.3, BAR_T = VALS.map((_, i) => 0.15 + i * 0.12), LINE_T = 0.95, TIP_T = 1.4;
const BX = (i) => 360 + i * 62, BY = (v) => SOIL - v * 9.2;
const D3_LINE = smoothPts(VALS.map((v, i) => [BX(i), BY(v) - 40]), 10);
export const d3 = {
  title: 'D3', color: D3C, sub: ['bring data to life', 'with SVG and canvas'], repo: 'd3/d3',
  w: 0.62, h: 0.5, artSpeed: 2,
  draw(g, w, h, a = 0) {
    // the pot is the character; the y axis is a garden stake pushed into the soil
    g.shape([[304, 556], [696, 556], [664, 778], [336, 778]], { fill: '#c8623e', lw: 7 });
    g.line([[318, 600], [682, 600]], { lw: 3, ink: '#9e4529' });
    face(g, 500, 678, 58);
    g.rect(276, 498, 448, 66, 22, { fill: '#de7a4f', lw: 7 });
    g.text('<svg>', 500, 533, { size: 30, font: 'mono', weight: 700, color: '#fff4e6' });
    g.ell(500, 502, 200, 15, { fill: '#5a3a28', lw: 5 });
    g.rect(296, 118, 18, 392, 8, { fill: '#c9a46a', lw: 5 });
    [10, 20, 30, 40].forEach((v) => { const y = BY(v);
      g.line([[296, y], [276, y]], { lw: 5 });
      g.text(String(v), 266, y + 1, { size: 26, font: 'mono', weight: 700, color: '#7a5a3a', align: 'right' }); });
    g.shape([[314, 122], [384, 138], [314, 156]], { fill: D3C, lw: 4 });   // a little flag on the stake

    g.sec('bars');           // .data(values).join('rect'): each bar grows out of the soil as its value lands
    VALS.forEach((v, i) => { const k = ease((a - BAR_T[i]) / GROW); if (k <= 0.01) return;
      const top = SOIL - (SOIL - BY(v)) * k, x = BX(i);
      bar(g, x - 23, top, 46, SOIL + 8 - top, 12, { fill: PAL[i], lw: 5 });
      for (const s of [-1, 1]) g.ell(x + s * 17, top - 9, 16 * k, 8 * k, { fill: '#7cc36b', lw: 4 }); });
    g.sec('curve');          // d3.line() threads the tops; each dot lands as the pen passes it
    const lp = ease((a - LINE_T) / 0.4);
    drawTo(g, D3_LINE, lp, { ink: '#3b302a', lw: 6, jit: 0.5 });
    VALS.forEach((v, i) => { if (lp > 0 && lp >= i / 5 - 1e-6) g.ell(BX(i), BY(v) - 40, 11, 11, { fill: '#ffffff', lw: 4, grain: false }); });
    g.sec('tip');            // the tooltip reads off the tallest bar
    g.shape([[716, 92], [684, 84], [716, 114]], { fill: '#ffffff', lw: 5 });
    g.rect(706, 36, 230, 96, 24, { fill: '#ffffff', lw: 6 });
    g.text('d = 42', 821, 85, { size: 38, font: 'mono', weight: 800, color: D3C });
    g.sec();
  },
  parts: {
    bars: { z: 0.018, pivot: [500, SOIL], anim: 20, motion: (a) => ({ sy: 1 + 0.025 * jolt(a, BAR_T[5] + GROW, 14, 5) }) },
    curve: { z: 0.026, pivot: [515, 260], anim: 20, motion: (a) => ({ y: -4 * Math.sin(a * 1.4) * on(a, 1.4) }) },
    tip: { z: 0.034, pivot: [690, 96], motion: (a) => ({ ...popIn(a, TIP_T), r: 0.03 * Math.sin(a * 1.2) * on(a, TIP_T + 0.3) }) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the data array: each number lights in its bar's colour as it joins, then .join turns green
      const y = h / 2, cw = 20.4, o = { size: 34 };
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#2b2622', lw: 6 });
      let x = typeRuns(g, [['.data([', '#ffd7a8']], 99, 36, y, o);
      VALS.forEach((v, i) => { const s = String(v), lit = a >= BAR_T[i] + GROW * 0.5;
        if (lit) g.rect(x - 3, y - 26, s.length * cw + 6, 52, 10, { fill: PAL[i], ink: null, grain: false });
        x = typeRuns(g, [[s, lit ? '#ffffff' : '#bfb3a6']], 99, x, y, o);
        if (i < 5) x = typeRuns(g, [[',', '#bfb3a6']], 99, x, y, o); });
      x = typeRuns(g, [['])', '#ffd7a8']], 99, x, y, o);
      const j = on(a, LINE_T, 0.2);
      g.rect(x + 22, y - 32, 290, 64, 32, { fill: j > 0.5 ? '#59a14f' : '#4a423b', lw: 5, grain: false });
      g.text(`.join('rect')`, x + 167, y + 1, { size: 30, font: 'mono', weight: 700, color: '#ffffff' });
    } },
};

// ---------- Paper.js: a paper plane. A jagged path on its wing shows its anchors, grows handles and ----------
// smooths into one curve (path.smooth()); a dashed flight trail loops out behind the tail
const PJ = '#4e9a3c', PATH_INK = '#2f6fd6';
const NOSE = [940, 250], TAIL = [90, 330], FOLD = [470, 520], KEEL = [380, 720];
const ZIG = [[230, 380], [330, 330], [430, 410], [530, 320], [630, 400], [730, 320]];
const SM_T = 0.55, SM_D = 0.5, TAG_T = 0.42;
// Hermite through the anchors with stretched tangents: rounder lobes than plain Catmull-Rom, so the smoothing
// still reads at thumbnail size
const TS = 1.7;
function herm(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = -2 * t3 + 3 * t2, h3 = t3 - 2 * t2 + t, h4 = t3 - t2;
  return [0, 1].map((j) => h1 * p1[j] + h2 * p2[j] + h3 * TS * (p2[j] - p0[j]) / 2 + h4 * TS * (p3[j] - p1[j]) / 2);
}
// m = 0: straight segments, m = 1: the smoothed curve through the same anchors
function zigAt(m, k = 10) {
  const out = [], n = ZIG.length;
  for (let i = 0; i + 1 < n; i++) {
    const p0 = ZIG[Math.max(0, i - 1)], p1 = ZIG[i], p2 = ZIG[i + 1], p3 = ZIG[Math.min(n - 1, i + 2)];
    for (let s = 0; s < k; s++) { const t = s / k, c = herm(p0, p1, p2, p3, t);
      out.push([0, 1].map((j) => { const l = p1[j] + (p2[j] - p1[j]) * t; return l + (c[j] - l) * m; })); }
  }
  out.push(ZIG[n - 1]); return out;
}
const TRAIL = smoothPts([[360, 612], [260, 648], [160, 628], [112, 566], [160, 512], [222, 540], [206, 612], [128, 676], [44, 700]], 8);
export const paperjs = {
  title: 'Paper.js', color: PJ, sub: ['vector graphics', 'scripting'], repo: 'paperjs/paper.js',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    // the plane is the card: the keel underneath carries the face, the folded wing lies on top
    g.shape([NOSE, FOLD, KEEL], { fill: '#e6dfcf', lw: 7 });
    face(g, 565, 522, 40);
    g.shape([NOSE, TAIL, FOLD], { fill: '#fbf8ef', lw: 7 });
    g.line([[170, 352], [900, 262]], { lw: 3, ink: '#cfc5b0' });

    g.sec('trail');          // a dashed flight trail loops out behind the tail
    dashLine(g, TRAIL, { ink: '#86b86a', lw: 6, jit: 0.4 }, 20, 26);
    g.sec('path');           // the jagged path shows its anchors, grows handles and smooths out
    const m = ease((a - SM_T) / SM_D), hk = on(a, SM_T - 0.15, 0.2) * (1 - on(a, SM_T + SM_D + 0.2, 0.25));
    // the jagged original stays behind as a faint dashed guide, so before and after sit side by side
    if (m > 0) dashLine(g, ZIG, { ink: '#a9bde3', lw: 4, jit: 0.3 }, 12, 16);
    g.line(zigAt(m), { ink: PATH_INK, lw: 8, jit: 0.4 });
    const sel = Math.min(ZIG.length - 1, Math.floor(on(a, 0.1, SM_T + SM_D) * ZIG.length));
    ZIG.forEach((p, i) => {
      if (hk > 0.02 && i > 0 && i < ZIG.length - 1) {
        const q = ZIG[i - 1], r = ZIG[i + 1], f = hk * (0.35 + 0.65 * m), dx = (r[0] - q[0]) / 5 * f, dy = (r[1] - q[1]) / 5 * f;
        g.line([[p[0] - dx, p[1] - dy], [p[0] + dx, p[1] + dy]], { ink: PATH_INK, lw: 4, jit: 0.3 });
        for (const s of [-1, 1]) g.ell(p[0] + s * dx, p[1] + s * dy, 9, 9, { fill: '#ffffff', ink: PATH_INK, lw: 4, grain: false });
      }
      g.rect(p[0] - 12, p[1] - 12, 24, 24, 4, { fill: i === sel ? PATH_INK : '#ffffff', ink: PATH_INK, lw: 4, grain: false });
    });
    g.sec('tag');            // the call that does it
    g.shape([[176, 168], [232, 168], [208, 210]], { fill: '#ffffff', lw: 5 });
    g.rect(40, 86, 360, 88, 28, { fill: '#ffffff', lw: 6 });
    g.text('path.smooth()', 220, 131, { size: 34, font: 'mono', weight: 700, color: PJ });
    g.sec();
  },
  parts: {
    trail: { z: 0.014, pivot: [200, 600], motion: (a) => ({ x: -8 * Math.sin(a * 1.5) * on(a), y: 4 * Math.sin(a * 2.1) * on(a) }) },
    path: { z: 0.022, pivot: [480, 365], anim: 20, motion: (a) => ({ s: 1 + 0.05 * jolt(a, SM_T + SM_D, 16, 5) }) },
    tag: { z: 0.032, pivot: [204, 206], motion: (a) => ({ ...popIn(a, TAG_T), r: 0.04 * Math.sin(a * 1.3) * on(a, TAG_T + 0.3) }) },
  },
  front: { w: 0.6, h: 0.08, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the calls light up in order; the counter says when the lines became curves
      const y = h / 2, cur = pick(a, [0.12, 0.3, SM_T]) - 1; let x = 36;
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#eef6e8', lw: 6 });
      ['new Path()', 'add(point)', 'smooth()'].forEach((s, i) => { const wd = s.length * 18 + 40;
        g.rect(x, y - 30, wd, 60, 30, { fill: i === cur ? PJ : i < cur ? '#cfe6c2' : '#ffffff', lw: 4, grain: false });
        g.text(s, x + wd / 2, y + 2, { size: 30, font: 'mono', weight: 700, color: i === cur ? '#ffffff' : '#2f5d22' }); x += wd + 16; });
      const done = a >= SM_T + SM_D;
      g.text(done ? '5 curves' : '5 lines', 960, y + 2, { size: 32, font: 'mono', weight: 800, color: done ? PJ : '#7d8a74', align: 'right' });
    } },
};

// ---------- Konva: a puppet stage (Stage > Layer > shapes). The pointer drags the star across, it lifts and ----------
// drops with a bounce; then the pointer takes the box's rotate handle and turns it
const KV = '#1677c9', CURTAIN = '#d8434b', VAL = '#b5323a';
const DRAG = [0.25, 0.6], ROT_T = 1.15, BOXC = [640, 492], ARM = 140, TF = 89;
const STAR0 = [300, 286], STAR_D = [360, -30], TIP0 = [324, 316];
const dragK = (a) => ease((a - DRAG[0]) / DRAG[1]);
const lifted = (a) => on(a, DRAG[0] - 0.12, 0.12) * (1 - on(a, DRAG[0] + DRAG[1], 0.1));
const turn = (a) => 0.35 * ease((a - ROT_T) / 0.35);
function hand(a) {   // pointer offset from where it is drawn (tip on the star)
  const k = dragK(a), inn = on(a, 0.02, 0.22), mv = ease((a - 0.9) / 0.22), th = turn(a);
  const x = STAR_D[0] * k + 90 * (1 - inn), y = STAR_D[1] * k - 18 * lifted(a) + 80 * (1 - inn);
  const hx = BOXC[0] + ARM * Math.sin(th) - TIP0[0], hy = BOXC[1] - ARM * Math.cos(th) - TIP0[1];
  return { x: x + (hx - x) * mv, y: y + (hy - y) * mv };
}
export const konva = {
  title: 'Konva', color: KV, sub: ['2D canvas shapes', 'you can drag around'], repo: 'konvajs/konva',
  w: 0.62, h: 0.5, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.rect(50, 596, 900, 104, 22, { fill: '#d39a5f', lw: 7 });                 // stage floor
    for (const x of [230, 410, 590, 770]) g.line([[x, 604], [x - 14, 692]], { lw: 3, ink: '#a8723f' });
    g.rect(84, 688, 832, 70, 18, { fill: '#8a5a34', lw: 6 });                   // apron
    for (let i = 0; i < 7; i++) g.ell(170 + i * 110, 722, 20, 14, { fill: '#ffe08a', lw: 4 });   // footlights
    g.rect(176, 140, 648, 466, 12, { fill: '#fdf3dc', lw: 6 });                 // the backdrop is the canvas
    for (let y = 212; y < 590; y += 56) for (let x = 236; x < 800; x += 56) g.ell(x, y, 3, 3, { fill: '#e2d3b2', ink: null, grain: false, sketch: false });
    g.ell(330, 500, 78, 78, { fill: '#f6b73c', lw: 6 });                        // a circle resting on the layer
    g.ell(306, 474, 18, 12, { fill: '#ffe3a0', ink: null });
    for (const s of [-1, 1]) {                                                   // curtains, mirrored
      const X = (x) => (s < 0 ? x : 1000 - x), M = (pts) => pts.map(([x, y]) => [X(x), y]);
      g.shape(M([[70, 130], [262, 130], [236, 250], [200, 420], [214, 612], [70, 612]]), { fill: CURTAIN, lw: 7 });
      for (const x of [118, 166]) g.line([[X(x), 150], [X(x - 6), 600]], { lw: 3, ink: '#a52d35' });
      g.shape(M([[200, 400], [250, 380], [262, 420], [214, 436]]), { fill: '#f2c14e', lw: 4 });   // tie-back
    }
    for (let i = 0; i < 9; i++) g.ell(100 + i * 100, 156, 52, 26, { fill: VAL, lw: 6 });   // valance scallops
    g.rect(40, 56, 920, 104, 26, { fill: VAL, lw: 7 });
    g.text('Stage', 500, 108, { size: 50, weight: 800, color: '#fff1d6' });

    g.sec('box');            // a Rect with its Transformer; the rotate handle sits above it
    const [bx, by] = BOXC;
    g.rect(bx - 75, by - 75, 150, 150, 20, { fill: KV, lw: 6 });
    g.rect(bx - 40, by - 44, 80, 18, 9, { fill: '#7cc0f5', ink: null, sketch: false });
    g.rect(bx - TF, by - TF, 2 * TF, 2 * TF, 2, { fill: null, ink: '#4aa3ff', lw: 3, grain: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) g.rect(bx + sx * TF - 9, by + sy * TF - 9, 18, 18, 2, { fill: '#ffffff', ink: '#4aa3ff', lw: 3, grain: false });
    g.line([[bx, by - TF], [bx, by - ARM]], { ink: '#4aa3ff', lw: 3 });
    g.ell(bx, by - ARM, 12, 12, { fill: '#ffffff', ink: '#4aa3ff', lw: 3, grain: false });
    g.sec('star');           // the draggable star
    g.shape(starPts(STAR0[0], STAR0[1], 80, 38, 5), { fill: '#ffd23f', lw: 6 });
    face(g, STAR0[0], STAR0[1] + 8, 36);
    g.sec('hand');
    pointer(g, TIP0[0], TIP0[1], 1.3);
    g.sec();
  },
  parts: {
    box: { z: 0.02, pivot: BOXC, motion: (a) => ({ r: turn(a) + 0.05 * jolt(a, ROT_T + 0.35, 18, 6) }) },
    star: { z: 0.03, pivot: STAR0, motion: (a) => { const k = dragK(a), l = lifted(a);
      return { x: STAR_D[0] * k, y: STAR_D[1] * k - 18 * l, r: 0.18 * Math.sin(Math.PI * k), s: 1 + 0.1 * l + 0.08 * jolt(a, DRAG[0] + DRAG[1], 18, 6) }; } },
    hand: { z: 0.042, pivot: TIP0, motion: (a) => hand(a) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the node path under the pointer, and the event it just fired
      const y = h / 2, k = dragK(a), onBox = a >= 0.95; let x = 36;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#10324f', lw: 6 });
      ['Stage', 'Layer', onBox ? 'Rect' : 'Star'].forEach((s, i) => { const wd = s.length * 22 + 44, last = i === 2;
        g.rect(x, y - 30, wd, 60, 30, { fill: last ? KV : '#21507a', lw: 4, grain: false });
        g.text(s, x + wd / 2, y + 2, { size: 30, weight: 800, color: '#ffffff' }); x += wd;
        if (!last) { g.text('›', x + 16, y, { size: 40, weight: 800, color: '#8fb9de' }); x += 32; } });
      const ev = a < DRAG[0] ? 'mouseover' : a < DRAG[0] + DRAG[1] ? `dragmove ${Math.round(STAR0[0] + STAR_D[0] * k)}`
        : a < ROT_T ? 'dragend' : `rotate ${Math.round(turn(a) * 180 / Math.PI)}°`;
      g.rect(600, y - 32, 360, 64, 18, { fill: '#fff4d6', lw: 5, grain: false });
      g.text(ev, 780, y + 2, { size: 30, font: 'mono', weight: 700, color: '#7a4a12' });
    } },
};
