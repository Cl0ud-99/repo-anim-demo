// Theme 'design', slots 9-11: PixiJS, Mermaid, GrapesJS.
// Silhouette cards, as in design2.js: each base is a figure (a handheld console, a mermaid on her rock, a grape
// vine) instead of one big rounded panel, and sticker() cuts along it. Same drawing language as design.js
// (frame units, 1000 wide, y down). Original drawings, not brand marks.
// artSpeed 2: each card's key beat lands by artwork 1.5 s. Content that must read stays above y ~560, where the
// front strip starts to cover the card.
import { INK, starPts, arcPts, rectPts } from '../g.js';
import { ease, on, jolt } from '../mo.js';
import { face, pointer, typeRuns, smoothPts, drawTo, dashLine, bar } from './kit.js';

const pick = (a, times) => times.reduce((n, t) => n + (a >= t ? 1 : 0), 0);
const pops = (a, times, f = 20, d = 6) => times.reduce((n, t) => n + jolt(a, t, f, d), 0);
const popIn = (a, t) => ({ vis: a > t, s: Math.max(0.01, ease((a - t) / 0.18)) * (1 + 0.1 * jolt(a, t + 0.18, 20, 6)) });
const closed = (pts) => [...pts, pts[0]];

// ---------- PixiJS: a handheld console running a sprite stress test. Bunnies hop across the screen and ----------
// their number doubles at each beat, while the fps badge stays at 60
const PX = '#e72264', PXL = '#f7709a', SCR = [262, 110, 476, 290], DOUBLE = [0.45, 0.85, 1.25], FPS_T = 0.3;
const COUNTS = [4, 8, 16, 32], BUN_C = ['#ffffff', '#ffd6e5', '#d6f0ff', '#fff1b8'];
const bunnyN = (a) => COUNTS[pick(a, DOUBLE)];
const fr = (k, m) => { const s = Math.sin(k * 127.1 + m * 311.7) * 43758.5453; return s - Math.floor(s); };
const tri = (u) => { const v = ((u % 2) + 2) % 2; return v < 1 ? v : 2 - v; };
function bunny(g, x, y, s, c) {
  for (const e of [-1, 1]) g.ell(x + e * 8 * s, y - 32 * s, 6 * s, 16 * s, { fill: c, lw: 3, grain: false });
  g.ell(x, y - 9 * s, 19 * s, 15 * s, { fill: c, lw: 3, grain: false });
  g.ell(x + 7 * s, y - 12 * s, 2.6 * s, 3.2 * s, { fill: INK, ink: null, grain: false });
}
function bunnies(g, a) {
  const n = bunnyN(a), [sx, sy, sw, sh] = SCR, floor = sy + sh - 16;
  for (let k = 0; k < n; k++) {
    const dir = fr(k, 3) < 0.5 ? 1 : -1, u = fr(k, 1) + a * (0.25 + 0.35 * fr(k, 2)) * dir;
    const born = k < COUNTS[0] ? 0 : DOUBLE[COUNTS.findIndex((c) => c > k) - 1];
    // newcomers drop in from the top of a hop
    const ph = born ? Math.PI / 2 : 6 * fr(k, 6);
    const y = floor - (40 + 140 * fr(k, 4)) * Math.abs(Math.sin((a - born) * (2.6 + 2 * fr(k, 5)) + ph));
    bunny(g, sx + 34 + (sw - 68) * tri(u), y, 0.9 + 0.25 * fr(k, 7), BUN_C[k % 4]);
  }
}
export const pixijs = {
  title: 'PixiJS', color: PX, sub: ['fast 2D graphics', 'with WebGL'], repo: 'pixijs/pixijs',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    for (const x of [300, 700]) g.ell(x, 520, 120, 150, { fill: PXL, lw: 7 });   // grips
    g.rect(170, 60, 660, 400, 80, { fill: PXL, lw: 7 });
    g.rect(200, 80, 600, 16, 8, { fill: '#ffa6c1', ink: null, sketch: false });
    g.rect(240, 92, 520, 326, 26, { fill: '#3a2a48', lw: 6 });
    const [sx, sy, sw, sh] = SCR;
    g.rect(sx, sy, sw, sh, 16, { fill: '#1d1a33', lw: 4, grain: false });
    for (let x = sx + 40; x < sx + sw; x += 60) g.ell(x, sy + sh - 10, 3, 3, { fill: '#3c3560', ink: null, grain: false, sketch: false });
    g.rect(255, 535, 90, 30, 8, { fill: '#3a2a48', lw: 5 }); g.rect(285, 505, 30, 90, 8, { fill: '#3a2a48', lw: 5 });   // d-pad
    g.ell(670, 560, 26, 26, { fill: '#ffd23f', lw: 5 }); g.ell(730, 515, 26, 26, { fill: '#6be3a1', lw: 5 });
    for (const x of [450, 530]) g.rect(x, 430, 50, 16, 8, { fill: '#3a2a48', ink: null });

    g.sec('bunnies');        // the sprite batch
    bunnies(g, a);
    g.sec('fps');            // the fps badge never drops
    g.rect(780, 40, 190, 90, 26, { fill: '#6be3a1', lw: 6 });
    g.text('60 fps', 875, 87, { size: 40, font: 'mono', weight: 800, color: '#0f3d2a' });
    g.sec('bolt');           // speed
    g.shape([[150, 50], [96, 150], [140, 150], [108, 236], [196, 118], [150, 118], [184, 50]], { fill: '#ffd23f', lw: 6 });
    g.sec();
  },
  parts: {
    bunnies: { z: 0.02, pivot: [500, 255], anim: 20, motion: (a) => ({ s: 1 + 0.03 * pops(a, DOUBLE) }) },
    fps: { z: 0.034, pivot: [875, 85], motion: (a) => ({ ...popIn(a, FPS_T), r: 0.04 * Math.sin(a * 1.4) * on(a, FPS_T + 0.3) }) },
    bolt: { z: 0.03, pivot: [145, 145], motion: (a) => ({ r: 0.1 * Math.sin(a * 2) * on(a), s: 1 + 0.25 * pops(a, DOUBLE, 22, 6) }) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the sprite counter climbs while the frame-time trace stays flat
      const y = h / 2, n = bunnyN(a);
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#21142c', lw: 6 });
      g.text('sprites', 40, y, { size: 30, font: 'mono', color: '#ffd6e5', align: 'left' });
      g.rect(190, y - 32, 190, 64, 16, { fill: '#fff1f6', lw: 5, grain: false });
      g.text(String(n * 250), 285, y + 2, { size: 38, font: 'mono', weight: 800, color: PX });
      g.rect(410, y - 32, 250, 64, 12, { fill: '#2f2240', ink: null, grain: false });
      g.line(Array.from({ length: 21 }, (_, i) => [422 + i * 11.3, y - 12 + 3 * Math.sin(i * 1.7 + a * 9)]), { ink: '#6be3a1', lw: 5, jit: 0.3 });
      g.text('60 fps', 750, y + 2, { size: 34, font: 'mono', weight: 800, color: '#6be3a1' });
      g.rect(840, y - 30, 120, 60, 30, { fill: PX, lw: 4, grain: false });
      g.text('WebGL', 900, y + 2, { size: 28, weight: 800, color: '#ffffff' });
    } },
};

// ---------- Mermaid: a mermaid on her rock holds a scroll of plain text. Each line she types turns into a ----------
// node of the flowchart floating beside her, and the arrows draw themselves between them
const MER = '#d6336c', TAILC = '#2fb5a6', SKIN = '#ffd7b5', HAIR = '#7d4fd6';
const MER_CODE = [
  [['flowchart', '#b5179e'], [' TD', '#3b1530']],
  [['A', '#c2410c'], ['[idea]', '#1f7a6d'], [' --> ', '#3b1530'], ['B', '#c2410c']],
  [['B', '#c2410c'], [' --> ', '#3b1530'], ['C', '#c2410c'], ['[ship]', '#1f7a6d']],
  [['B', '#c2410c'], [' --> ', '#3b1530'], ['D', '#c2410c'], ['[fix]', '#1f7a6d']],
];
const LINE_T = [[0.05, 0.3], [0.32, 0.6], [0.62, 0.9], [0.92, 1.15]];
const A_T = 0.4, B_T = 0.62, C_T = 0.9, D_T = 1.15, EDGES = [[0.62, 0.78], [0.76, 0.9], [1.0, 1.15]];
const NA = [760, 130], NB = [760, 320], NC = [640, 520], ND = [880, 520];
function tube(C, w0, w1) {
  const P = smoothPts(C, 10), L = [], R = [];
  P.forEach((p, i) => {
    const q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], n = Math.hypot(dx, dy) || 1;
    const wd = (w0 + (w1 - w0) * i / (P.length - 1)) / 2;
    L.push([p[0] - dy / n * wd, p[1] + dx / n * wd]); R.push([p[0] + dy / n * wd, p[1] - dx / n * wd]);
  });
  return { poly: [...L, ...R.reverse()], mid: P };
}
const TAIL = tube([[210, 400], [205, 500], [240, 590], [320, 655], [410, 660], [470, 626]], 124, 34);
const popK = (a, t) => Math.max(0, ease((a - t) / 0.15)) * (1 + 0.12 * jolt(a, t + 0.15, 20, 6));
function node(g, kind, [x, y], label, k, c) {
  if (k <= 0.01) return;
  if (kind === 'diamond') g.shape([[x, y - 64 * k], [x + 96 * k, y], [x, y + 64 * k], [x - 96 * k, y]], { fill: c, lw: 6 });
  else { const w = 170 * k, h = 76 * k; g.rect(x - w / 2, y - h / 2, w, h, kind === 'round' ? h / 2 : 14 * k, { fill: c, lw: 6 }); }
  if (k > 0.6) g.text(label, x, y + 2, { size: 34 * Math.min(1, k), weight: 800, color: '#3b1530' });
}
function arrow(g, p, q, k, ink) {
  drawTo(g, [p, q], k, { ink, lw: 6, jit: 0.4 });
  if (k < 1) return;
  const dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
  g.shape([[q[0] + ux * 4, q[1] + uy * 4], [q[0] - ux * 24 - uy * 14, q[1] - uy * 24 + ux * 14], [q[0] - ux * 24 + uy * 14, q[1] - uy * 24 - ux * 14]], { fill: ink, lw: 3, grain: false });
}
export const mermaid = {
  title: 'Mermaid', color: MER, sub: ['diagrams written', 'as plain text'], repo: 'mermaid-js/mermaid',
  w: 0.62, h: 0.5, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.shape([[60, 560], [110, 480], [230, 456], [350, 490], [400, 580], [380, 700], [90, 712]], { fill: '#9aa3ad', lw: 7 });   // rock
    g.line([[150, 520], [190, 560]], { lw: 3, ink: '#6f7882' }); g.line([[300, 610], [340, 640]], { lw: 3, ink: '#6f7882' });
    g.shape([[455, 636], [500, 552], [544, 582], [522, 630], [590, 652], [544, 694], [476, 664]], { fill: '#1f8f83', lw: 6 });   // fin
    g.shape(TAIL.poly, { fill: TAILC, lw: 7 });
    TAIL.mid.forEach((p, i) => { if (i % 6 === 3 && i < TAIL.mid.length - 6) g.line(arcPts(p[0], p[1] - 6, 18, 12, 0.3, Math.PI - 0.3, 8), { lw: 3, ink: '#1f8f83' }); });
    g.shape([[120, 90], [170, 60], [250, 60], [300, 96], [312, 200], [296, 300], [310, 360], [110, 360], [126, 300], [110, 200]], { fill: HAIR, lw: 7 });   // hair, behind
    g.shape([[160, 215], [260, 215], [282, 330], [262, 420], [158, 420], [138, 330]], { fill: SKIN, lw: 6 });
    for (const [p, q] of [[[170, 236], [88, 334]], [[250, 236], [332, 334]]]) bar(g, p, q, 36, { fill: SKIN, lw: 5 });
    g.ell(210, 150, 64, 68, { fill: SKIN, lw: 7 });
    g.shape([...arcPts(210, 146, 70, 74, Math.PI * 1.02, Math.PI * 1.98, 16), [262, 120], [232, 104], [206, 124], [178, 102], [150, 124]], { fill: HAIR, lw: 5 });   // fringe
    face(g, 210, 162, 54);
    g.shape(starPts(270, 98, 26, 11, 5), { fill: '#ffb347', lw: 4 });   // starfish clip

    g.sec('code');           // the scroll: plain text, typed line by line
    g.rect(46, 240, 348, 232, 10, { fill: '#fdf3dc', lw: 6 });
    g.rect(36, 226, 368, 30, 15, { fill: '#e8d2a6', lw: 5 }); g.rect(36, 458, 368, 30, 15, { fill: '#e8d2a6', lw: 5 });
    MER_CODE.forEach((runs, i) => {
      const [t0, t1] = LINE_T[i], len = runs.reduce((m, [s]) => m + s.length, 0), n = Math.floor(Math.min(1, Math.max(0, (a - t0) / (t1 - t0))) * len);
      const x = typeRuns(g, runs, n, 64, 292 + i * 42, { size: 26 });
      if (a >= t0 && (a < t1 + 0.08 || i === 3) && Math.floor(a * 4) % 2 === 0) g.rect(x + 2, 278 + i * 42, 4, 28, 1, { fill: MER, ink: null, grain: false, sketch: false });
    });
    for (const x of [84, 336]) g.ell(x, 340, 24, 22, { fill: SKIN, lw: 5 });   // her hands on the scroll
    g.sec('nodes');          // the rendered flowchart
    arrow(g, [760, 170], [760, 252], ease((a - EDGES[0][0]) / (EDGES[0][1] - EDGES[0][0])), '#3b1530');
    arrow(g, [714, 352], [652, 476], ease((a - EDGES[1][0]) / (EDGES[1][1] - EDGES[1][0])), '#3b1530');
    arrow(g, [806, 352], [868, 476], ease((a - EDGES[2][0]) / (EDGES[2][1] - EDGES[2][0])), '#3b1530');
    node(g, 'box', NA, 'idea', popK(a, A_T), '#ffe08a');
    node(g, 'diamond', NB, 'ok?', popK(a, B_T), '#ffd6e5');
    node(g, 'round', NC, 'ship', popK(a, C_T), '#a8e4d4');
    node(g, 'box', ND, 'fix', popK(a, D_T), '#f9c0a8');
    g.sec('bubbles');
    for (const [x, y, r] of [[340, 110, 16], [372, 58, 11], [330, 30, 8], [470, 200, 13]]) {
      g.ell(x, y, r, r, { fill: '#e6f7ff', lw: 4, grain: false }); g.ell(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.25, { fill: '#ffffff', ink: null, grain: false });
    }
    g.sec();
  },
  parts: {
    code: { z: 0.024, pivot: [220, 360], anim: 20, motion: (a) => ({ y: -5 * Math.sin(a * 1.3) * on(a) }) },
    nodes: { z: 0.03, pivot: [760, 330], anim: 20, motion: (a) => ({ y: -6 * Math.sin(a * 1.1 + 1) * on(a, D_T, 0.4) }) },
    bubbles: { z: 0.036, pivot: [380, 110], delay: 0.2, motion: (a) => ({ y: -14 * Math.sin(a * 1.6) * on(a), x: 4 * Math.sin(a * 2.3) * on(a) }) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the counts follow the text, and the render lights once the last line lands
      const y = h / 2, nN = pick(a, [A_T, B_T, C_T, D_T]), nE = pick(a, EDGES.map(([, t]) => t)), ok = a >= D_T + 0.1;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#2a2238', lw: 6 });
      g.text('```mermaid', 40, y, { size: 32, font: 'mono', weight: 700, color: '#f4a8d0', align: 'left' });
      [['nodes', nN], ['edges', nE]].forEach(([s, v], i) => { const x = 300 + i * 240;
        g.rect(x, y - 32, 220, 64, 16, { fill: '#3c3150', ink: null, grain: false });
        g.text(`${s} ${v}`, x + 110, y + 2, { size: 30, font: 'mono', weight: 700, color: '#ffffff' }); });
      g.rect(800, y - 32, 160, 64, 32, { fill: ok ? '#59a14f' : '#4a4058', lw: 5, grain: false });
      g.text('SVG', 880, y + 2, { size: 32, weight: 800, color: '#ffffff' });
    } },
};

// ---------- GrapesJS: a grape vine. Its leaf is the Blocks panel; the pointer drags an Image block and then a ----------
// Button block onto the page, and each one grows to full size where it drops
const GR = '#7a3e9d', LEAF = '#5fae4a', VINE = '#6b4b2a';
const T1S = [125, 265], T2S = [265, 265], T1D = [670, 345], T2D = [670, 535], S1 = 2.5, S2 = 2.4, G1 = 0.2, G2 = 1.0;
const HKEYS = [[0, [T1S[0] + 150, T1S[1] + 170]], [0.15, T1S], [G1, T1S], [G1 + 0.4, T1D], [0.72, T1D], [0.95, T2S], [G2, T2S],
  [G2 + 0.4, T2D], [1.5, T2D], [1.8, [T2D[0] + 170, T2D[1] + 70]]];
function handAt(a) {
  for (let i = 0; i + 1 < HKEYS.length; i++) {
    const [t0, p] = HKEYS[i], [t1, q] = HKEYS[i + 1];
    if (a <= t1) { const k = ease((a - t0) / (t1 - t0)); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }
  }
  return HKEYS[HKEYS.length - 1][1];
}
// a block is drawn at its full size on the page and shrunk into its leaf slot until it is dropped (stays crisp)
function dragM(a, t0, S, D, sc) {
  const k = ease((a - t0) / 0.4), lift = on(a, t0 - 0.05, 0.06) * (1 - on(a, t0 + 0.4, 0.06)), grow = ease((a - t0 - 0.42) / 0.14);
  return { x: (S[0] - D[0]) * (1 - k), y: (S[1] - D[1]) * (1 - k) - 14 * lift, r: -0.05 * lift,
    s: (1 / sc + (1 - 1 / sc) * grow) * (1 + 0.08 * lift) * (1 + 0.06 * jolt(a, t0 + 0.56, 18, 6)) };
}
const LEAF_PTS = [[195, 110], [245, 150], [300, 128], [312, 190], [352, 222], [322, 272], [342, 330], [272, 332], [232, 382], [195, 352],
  [158, 382], [118, 332], [48, 330], [68, 272], [38, 222], [78, 190], [90, 128], [145, 150]];
export const grapesjs = {
  title: 'GrapesJS', color: GR, sub: ['drag-and-drop', 'web page builder'], repo: 'GrapesJS/grapesjs',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.line(smoothPts([[195, 116], [170, 60], [110, 36], [44, 56]], 8), { lw: 12, ink: VINE });
    g.line(smoothPts([[60, 52], [40, 30], [56, 14], [74, 28]], 6), { lw: 5, ink: VINE });   // tendril
    g.line([[195, 350], [195, 430]], { lw: 12, ink: VINE });
    g.shape(LEAF_PTS, { fill: LEAF, lw: 7 });
    for (const q of [[195, 140], [70, 225], [320, 225], [110, 320], [280, 320]]) g.line([[195, 340], q], { lw: 3, ink: '#3f8a31' });
    g.text('Blocks', 195, 188, { size: 30, weight: 800, color: '#ffffff' });
    dashLine(g, closed(rectPts(T1S[0] - 55, T1S[1] - 44, 110, 88, 10)), { ink: '#d9f2cc', lw: 4 }, 10, 10);
    dashLine(g, closed(rectPts(T2S[0] - 55, T2S[1] - 23, 110, 46, 23)), { ink: '#d9f2cc', lw: 4 }, 10, 10);
    // the bunch, with one big grape for a face
    for (const [y, xs] of [[450, [140, 195, 250]], [505, [115, 170, 225, 280]], [560, [140, 195, 250]], [615, [170, 225]], [665, [195]]]) for (const x of xs) {
      g.ell(x, y, 32, 32, { fill: GR, lw: 5 }); g.ell(x - 10, y - 11, 8, 6, { fill: '#b98ad6', ink: null, grain: false });
    }
    g.ell(195, 505, 46, 46, { fill: '#8e4fb4', lw: 6 }); face(g, 195, 508, 40);
    // the page being built
    g.rect(390, 90, 570, 550, 24, { fill: '#ffffff', lw: 7 });
    g.rect(390, 90, 570, 62, 24, { fill: '#efe7f5', lw: 6 });
    ['#ff6b6b', '#ffd23f', '#6be3a1'].forEach((c, i) => g.ell(428 + i * 30, 121, 9, 9, { fill: c, lw: 3, grain: false }));
    g.rect(530, 104, 390, 34, 17, { fill: '#ffffff', lw: 3, grain: false });
    g.text('my-page.html', 725, 122, { size: 22, font: 'mono', color: '#8a7a98' });
    g.rect(420, 174, 510, 46, 12, { fill: '#e4d4f0', lw: 4 });
    for (let i = 0; i < 3; i++) g.rect(720 + i * 66, 190, 50, 14, 7, { fill: '#b59ccc', ink: null, grain: false });
    dashLine(g, closed(rectPts(T1D[0] - 140, T1D[1] - 112, 280, 224, 18)), { ink: '#b9a3cc', lw: 4 }, 14, 12);
    g.text('+ Image', T1D[0], T1D[1], { size: 30, weight: 700, color: '#b9a3cc' });
    dashLine(g, closed(rectPts(T2D[0] - 136, T2D[1] - 58, 272, 116, 40)), { ink: '#b9a3cc', lw: 4 }, 14, 12);
    g.text('+ Button', T2D[0], T2D[1], { size: 30, weight: 700, color: '#b9a3cc' });

    g.sec('img');            // the Image block, at full size on the page
    { const [x, y] = T1D;
      g.rect(x - 137, y - 110, 274, 220, 18, { fill: '#ffffff', lw: 6 });
      g.rect(x - 121, y - 94, 242, 188, 10, { fill: '#cfe8ff', lw: 4 });
      g.ell(x + 62, y - 44, 26, 26, { fill: '#ffd23f', lw: 4 });
      g.shape([[x - 121, y + 94], [x - 50, y - 12], [x, y + 40], [x + 50, y - 30], [x + 121, y + 94]], { fill: '#7cc36b', lw: 5 }); }
    g.sec('btn');            // the Button block
    g.rect(T2D[0] - 132, T2D[1] - 55, 264, 110, 55, { fill: GR, lw: 6 });
    g.text('Buy now', T2D[0], T2D[1] + 3, { size: 46, weight: 800, color: '#ffffff' });
    g.sec('hand');
    pointer(g, T1S[0], T1S[1], 1.3);
    g.sec();
  },
  parts: {
    img: { z: 0.03, pivot: T1D, motion: (a) => dragM(a, G1, T1S, T1D, S1) },
    btn: { z: 0.034, pivot: T2D, motion: (a) => dragM(a, G2, T2S, T2D, S2) },
    hand: { z: 0.045, pivot: T1S, motion: (a) => { const [x, y] = handAt(a); return { x: x - T1S[0], y: y - T1S[1] }; } },
  },
  front: { w: 0.6, h: 0.08, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the editor panels; Export lights up once both blocks are on the page
      const y = h / 2, n = pick(a, [G1 + 0.42, G2 + 0.42]); let x = 36;
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#f3eaf8', lw: 6 });
      ['Blocks', 'Layers', 'Styles'].forEach((s, i) => { const wd = s.length * 20 + 44, sel = i === (n === 2 ? 1 : 0);
        g.rect(x, y - 30, wd, 60, 30, { fill: sel ? GR : '#ffffff', lw: 4, grain: false });
        g.text(s, x + wd / 2, y + 2, { size: 30, weight: 800, color: sel ? '#ffffff' : '#5b2a78' }); x += wd + 14; });
      g.text(`${n}/2 blocks`, 700, y + 2, { size: 30, font: 'mono', weight: 700, color: '#5b2a78' });
      g.rect(820, y - 30, 140, 60, 16, { fill: n === 2 ? '#59a14f' : '#d9c6ea', lw: 4, grain: false });
      g.text('Export', 890, y + 2, { size: 30, weight: 800, color: '#ffffff' });
    } },
};
