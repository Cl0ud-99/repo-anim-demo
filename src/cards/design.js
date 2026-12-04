import { INK, rectPts, ellPts, starPts, rotPts, wavePts } from '../g.js';
import { ease, on, hop, squash, jolt } from '../mo.js';
import { face, pointer, typeRuns, quad } from './kit.js';
// slots 6..15: one file per card in design2/
import { card as d3 } from './design2/d3.js';
import { card as paperjs } from './design2/paperjs.js';
import { card as konva } from './design2/konva.js';
import { card as fabricjs } from './design2/fabricjs.js';
import { card as pixijs } from './design2/pixijs.js';
import { card as mermaid } from './design2/mermaid.js';
import { card as grapesjs } from './design2/grapesjs.js';
import { card as onlook } from './design2/onlook.js';
import { card as chromajs } from './design2/chromajs.js';
import { card as svgo } from './design2/svgo.js';

// Theme "design": open-source design, whiteboard and graphics tools.
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const edge = (x0, y0, x1, y1, n) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
// Arc-length prefixes give the marker a real drawing tip, including around corners.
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
function reveal(g, pts, p, o) { const q = prefix(pts, p); if (q.length > 1) g.line(q, o); }
const tipAt = (pts, p) => { const q = prefix(pts, p); return q.length ? q[q.length - 1] : pts[0]; };
// 32-unit pen-up travel leaves a genuinely open gap after the 7.5-unit round caps.
function dashed(g, pts, o) {
  let down = true, left = 18, run = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x, y] = pts[i], [ex, ey] = pts[i + 1], n = Math.hypot(ex - x, ey - y);
    let d = 0;
    while (d < n) {
      if (down && !run.length) run.push([x + (ex - x) * d / n, y + (ey - y) * d / n]);
      const step = Math.min(left, n - d); d += step; left -= step;
      if (down) run.push([x + (ex - x) * d / n, y + (ey - y) * d / n]);
      if (left < 1e-6) { if (down && run.length > 1) g.line(run, o); run = []; down = !down; left = down ? 18 : 32; }
    }
  }
  if (run.length > 1) g.line(run, o);
}
function tag(g, x, y, name, c) { g.rect(x, y, 22 + name.length * 22, 46, 23, { fill: c, lw: 4, grain: false }); g.text(name, x + 11 + name.length * 11, y + 24, { size: 30, weight: 700, color: '#ffffff' }); }

// penpot: the pen tool draws a blob on the artboard (anchors and handles show), it fills in and gets selected
const BL = [[400, 230], [600, 150], [775, 300], [640, 525], [365, 470]];
const OUT = BL.flatMap((p, i) => quad(mid(BL[(i + 4) % 5], p), p, mid(p, BL[(i + 1) % 5]), 12).slice(0, -1));
OUT.push(OUT[0]);
const penP = (a) => ease((a - 0.1) / 0.9);
export const penpot = {
  title: 'Penpot', color: '#1e8f86', sub: ['open-source design', 'for the whole team'], repo: 'penpot/penpot',
  w: 0.62, h: 0.42, anim: 15,
  draw(g, w, h, a = 0) {
    g.rect(8, 8, w - 16, h - 16, 44, { fill: '#25233a', lw: 7, grainK: 0.4 });
    g.text('Layers', 40, 74, { size: 28, font: 'mono', weight: 700, color: '#a1a1aa', align: 'left' });
    ['Board', 'Blob', 'Title', 'Logo'].forEach((s, i) => { const y = 130 + i * 62;
      if (i === 1) g.rect(28, y - 26, 166, 52, 14, { fill: '#33304a', ink: null, grain: false });
      g.rect(44, y - 13, 26, 26, 6, { fill: ['#a1a1aa', '#31efb8', '#f472b6', '#facc15'][i], ink: null, grain: false });
      g.text(s, 84, y + 2, { size: 30, weight: 600, color: '#e4e4e7', align: 'left' }); });
    g.rect(205, 36, 768, 604, 24, { fill: '#efece4', lw: 5 });
    g.text('Home', 272, 102, { size: 26, weight: 700, color: '#6b7280', align: 'left' });
    g.rect(268, 118, 570, 470, 10, { fill: '#ffffff', lw: 5 });
    const p = penP(a), k = Math.round(p * (OUT.length - 1));
    if (p >= 1) {
      g.shape(OUT, { fill: '#7be3c9', ink: '#0f766e', lw: 7, jit: 0.4 });
      dashed(g, [...edge(345, 140, 795, 140, 30), ...edge(795, 140, 795, 548, 27), ...edge(795, 548, 345, 548, 30), ...edge(345, 548, 345, 140, 27)], { lw: 4, ink: '#3b82f6', jit: 0 });
      for (const [x, y] of [[345, 140], [795, 140], [795, 548], [345, 548]]) g.rect(x - 10, y - 10, 20, 20, 3, { fill: '#ffffff', ink: '#3b82f6', lw: 4, grain: false });
    } else if (k > 0) g.line(OUT.slice(0, k + 1), { lw: 7, ink: '#0f766e', jit: 0.4 });
    BL.forEach((q, i) => { const m = mid(BL[(i + 4) % 5], q), idx = i * 12; if (k < idx) return;
      if (Math.abs(k - idx) < 10 && p < 1) { g.line([BL[(i + 4) % 5].map((v, j) => (v + m[j]) / 2), m, mid(q, m)], { lw: 3, ink: '#3b82f6', jit: 0 });
        for (const e of [BL[(i + 4) % 5].map((v, j) => (v + m[j]) / 2), mid(q, m)]) g.ell(e[0], e[1], 8, 8, { fill: '#3b82f6', ink: null, grain: false }); }
      g.rect(m[0] - 11, m[1] - 11, 22, 22, 3, { fill: '#ffffff', ink: '#0f766e', lw: 4, grain: false }); });
    g.sec('pen');   // pen-tool nib, tip at the start of the outline
    const [tx, ty] = OUT[0], nib = rotPts([[tx, ty], [tx - 24, ty - 52], [tx - 16, ty - 84], [tx + 16, ty - 84], [tx + 24, ty - 52]], tx, ty, 0.55);
    g.shape(nib, { fill: '#ffffff', lw: 5 }); const hc = rotPts([[tx, ty - 50]], tx, ty, 0.55)[0]; g.ell(hc[0], hc[1], 7, 7, { fill: INK, ink: null, grain: false });
    g.shape(rotPts(rectPts(tx - 18, ty - 132, 36, 50, 8), tx, ty, 0.55), { fill: '#31efb8', lw: 5 });
    g.sec('cur1'); pointer(g, 300, 520, 1); tag(g, 336, 584, 'Ana', '#ec4899');
    g.sec('cur2'); pointer(g, 860, 84, 1, '#ffffff'); tag(g, 800, 150, 'Leo', '#3b82f6');
    g.sec();
  },
  parts: {
    pen: { z: 0.03, pivot: OUT[0], motion: (a) => { const p = penP(a), q = OUT[Math.round(p * (OUT.length - 1))], k = on(a, 1.05, 0.4);
      return { x: q[0] - OUT[0][0] + 30 * k, y: q[1] - OUT[0][1] - 40 * k - 8 * Math.sin(a * 4) * k, r: -0.15 * k }; } },
    cur1: { z: 0.024, pivot: [300, 520], delay: 0.2, motion: (a) => { const k = on(a, 0.3); return { x: 60 * Math.sin(a * 1.1) * k, y: -40 * Math.sin(a * 1.7 + 1) * k }; } },
    cur2: { z: 0.024, pivot: [860, 84], delay: 0.3, motion: (a) => { const k = on(a, 0.4); return { x: -50 * Math.sin(a * 1.3 + 2) * k, y: 30 * Math.sin(a * 0.9) * k }; } },
  },
  front: { w: 0.6, h: 0.075, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the tool bar: the highlight steps along and settles on the pen
      g.rect(6, 6, w - 12, h - 12, (h - 12) / 2, { fill: '#1f1d2b', lw: 6 });
      const y = h / 2, hi = Math.min(4, Math.floor(a * 2.5)), o = { fill: null, ink: '#ffffff', lw: 6, grain: false, jit: 0.4 };
      g.rect(70 + hi * 92 - 36, y - 36, 72, 72, 18, { fill: '#31efb8', ink: null, grain: false });
      g.text('#', 70, y + 2, { size: 46, font: 'mono', weight: 800, color: '#ffffff' });
      g.rect(162 - 22, y - 18, 44, 36, 4, o); g.ell(254, y, 24, 18, o);
      g.text('T', 346, y + 2, { size: 48, weight: 800, color: '#ffffff' });
      g.shape([[438, y + 24], [424, y - 6], [430, y - 24], [446, y - 24], [452, y - 6]], o);
      g.rect(508, y - 20, 44, 40, 5, o); g.line([[512, y + 14], [526, y], [536, y + 8], [548, y - 6]], { ...o, lw: 4 });
      g.rect(690, y - 26, 52, 52, 12, { fill: '#31efb8', lw: 4, grain: false });
      g.text('#31EFB8', 840, y + 2, { size: 38, font: 'mono', weight: 700, color: '#e4e4e7' });
    } },
};

// tldraw: an arrow gets drawn from the idea to the launch, a scribble star, then the ellipse is selected
const AS = [390, 280], AC = [720, 220], AE = [720, 518], ARROW = quad(AS, AC, AE, 30), STAR = [...starPts(822, 178, 82, 36, 5), starPts(822, 178, 82, 36, 5)[0]];
export const tldraw = {
  title: 'tldraw', color: '#1f5fd6', sub: ['an infinite canvas', 'whiteboard SDK'], repo: 'tldraw/tldraw',
  w: 0.5, h: 0.46, anim: 15,
  draw(g, w, h, a = 0) {
    g.rect(20, 40, 960, 860, 40, { fill: '#f8f9fa', lw: 6 });
    if (g.on && !g.sketch) { const c = g.ctx; c.save(); c.fillStyle = '#d4d4d8';
      for (let y = 80; y < 880; y += 40) for (let x = 60; x < 960; x += 40) { c.beginPath(); c.arc(x, y, 2.6, 0, Math.PI * 2); c.fill(); } c.restore(); }
    g.rect(90, 140, 300, 190, 26, { fill: '#dbe7ff', lw: 7 }); g.text('idea', 240, 237, { size: 66, weight: 800, color: '#1e3a8a' });
    g.ell(720, 650, 190, 118, { fill: '#ffe1d6', lw: 7 }); g.text('launch', 720, 652, { size: 60, weight: 800, color: '#9a3412' });
    const pa = ease((a - 0.15) / 0.7), na = Math.round(pa * 30);
    if (na > 0) g.line(ARROW.slice(0, na + 1), { lw: 9, jit: 1.6 });
    if (pa >= 1) g.line([[694, 490], [720, 526], [746, 490]], { lw: 9 });
    const ps = ease((a - 0.75) / 0.6), ns = Math.round(ps * (STAR.length - 1) * 4);
    if (ns > 0) { const pts = []; for (let i = 0; i <= ns; i++) { const j = Math.floor(i / 4), f = (i % 4) / 4, p = STAR[j], q = STAR[Math.min(j + 1, STAR.length - 1)]; pts.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); }
      g.line(pts, { lw: 8, ink: '#e03131', jit: 2.4 }); }
    if (a > 1.15) { dashed(g, [...edge(515, 520, 925, 520, 24), ...edge(925, 520, 925, 780, 15), ...edge(925, 780, 515, 780, 24), ...edge(515, 780, 515, 520, 15)], { lw: 4, ink: '#3b82f6', jit: 0 });
      for (const [x, y] of [[515, 520], [925, 520], [925, 780], [515, 780]]) g.rect(x - 11, y - 11, 22, 22, 4, { fill: '#ffffff', ink: '#3b82f6', lw: 4, grain: false }); }
    g.sec('note');
    g.shape(rotPts(rectPts(90, 450, 300, 280, 8), 240, 590, -0.07), { fill: '#ffe066', lw: 6 });
    g.text('ship it!', 236, 580, { size: 76, font: 'serif', italic: true, weight: 400, color: '#3f3a2e', rot: -0.07 });
    g.sec('you'); pointer(g, 560, 410, 1.05); tag(g, 600, 480, 'you', '#3b82f6');
    g.sec('pal'); pointer(g, 420, 790, 1.05); tag(g, 458, 852, 'Mia', '#16a34a');
    g.sec();
  },
  parts: {
    note: { z: 0.02, pivot: [240, 730], motion: (a) => { const k = on(a); return { r: 0.06 * Math.sin(a * 2.2) * k, y: -8 * Math.sin(a * 3.1) * k }; } },
    // "you" follows the arrow tip while it is drawn, then drifts
    you: { z: 0.03, pivot: [560, 410], motion: (a) => { const pa = ease((a - 0.15) / 0.7), q = ARROW[Math.round(pa * 30)], k = on(a, 0.9, 0.5);
      return { x: (q[0] - 560) * (1 - k) + 40 * Math.sin(a * 1.2) * k + 40 * k, y: (q[1] - 410) * (1 - k) + 25 * Math.sin(a * 1.7) * k + 40 * k }; } },
    pal: { z: 0.026, pivot: [420, 790], delay: 0.25, motion: (a) => { const k = on(a, 0.35); return { x: 70 * Math.sin(a * 1.05) * k, y: -30 * Math.sin(a * 1.6 + 1) * k }; } },
  },
  front: { w: 0.5, h: 0.07, dz: 0.06, anim: 15,
    draw(g, w, h, a = 0) {   // the toolbar, the active tool steps along and settles on draw
      g.rect(6, 6, w - 12, h - 12, 40, { fill: '#ffffff', lw: 6 });
      const y = h / 2, hi = a < 2.4 ? Math.floor(a * 3.3) % 8 : 1, X = (i) => 75 + i * 121, o = { fill: null, ink: INK, lw: 6, grain: false, jit: 0.4 };
      g.rect(X(hi) - 40, y - 40, 80, 80, 20, { fill: '#cfe0ff', ink: null, grain: false });
      pointer(g, X(0) - 12, y - 28, 0.7);
      g.line(wavePts(X(1) - 26, X(1) + 26, y, 10, 1.2), o);
      g.shape(rotPts(rectPts(X(2) - 26, y - 14, 52, 28, 6), X(2), y, -0.6), { ...o, fill: '#fca5a5' });
      g.line([[X(3) - 24, y + 22], [X(3) + 22, y - 20]], o); g.line([[X(3) + 2, y - 22], [X(3) + 22, y - 20], [X(3) + 20, y]], o);
      g.text('A', X(4), y + 2, { size: 50, weight: 800 });
      g.rect(X(5) - 24, y - 24, 48, 48, 6, { ...o, fill: '#ffe066' });
      g.rect(X(6) - 26, y - 20, 52, 40, 6, o); g.ell(X(7), y, 28, 20, o);
    } },
};

// storybook: the stories in the sidebar are clicked through and the button on the canvas switches with them
const STORIES = ['Primary', 'Secondary', 'Large', 'Small'], SW = [0.5, 0.95, 1.4];
const story = (a) => (a < SW[0] ? 1 : a < SW[1] ? 2 : a < SW[2] ? 3 : 0);
export const storybook = {
  title: 'Storybook', color: '#e0306f', sub: ['build UI pieces', 'in isolation'], repo: 'storybookjs/storybook',
  w: 0.62, h: 0.5, anim: 12,
  draw(g, w, h, a = 0) {
    const st = story(a);
    g.rect(390, 56, 576, 690, 36, { fill: '#ffffff', lw: 7 });
    g.rect(406, 76, 172, 650, 22, { fill: '#f6f9fc', lw: 4, grain: false });
    g.text('Button', 424, 122, { size: 28, font: 'mono', weight: 800, color: '#64748b', align: 'left' });
    STORIES.forEach((s, i) => { const y = 186 + i * 64;
      if (i === st) g.rect(414, y - 26, 156, 52, 16, { fill: '#ffd6e5', ink: null, grain: false });
      g.ell(436, y, 8, 8, { fill: i === st ? '#e0306f' : '#94a3b8', ink: null, grain: false });
      g.text(s, 452, y + 2, { size: 26, weight: i === st ? 800 : 600, color: i === st ? '#9d174d' : '#334155', align: 'left' }); });
    g.rect(594, 76, 352, 420, 22, { fill: '#f1f5f9', lw: 4, grain: false });
    g.rect(594, 514, 352, 212, 22, { fill: '#fff7fb', lw: 4, grain: false });
    g.text('Controls', 618, 552, { size: 28, font: 'mono', weight: 800, color: '#64748b', align: 'left' });
    const size = st === 2 ? 'large' : st === 3 ? 'small' : 'medium', prim = st !== 1;
    typeRuns(g, [['size  ', '#334155'], [size, '#be185d']], 99, 618, 610, { size: 28 });
    typeRuns(g, [['label ', '#334155'], ['"Click"', '#0f766e']], 99, 618, 660, { size: 28 });
    g.text('primary', 618, 706, { size: 26, font: 'mono', weight: 700, color: '#334155', align: 'left' });
    g.rect(800, 684, 90, 44, 22, { fill: prim ? '#e0306f' : '#cbd5e1', lw: 4, grain: false }); g.ell(prim ? 866 : 824, 706, 16, 16, { fill: '#ffffff', ink: null, grain: false });
    g.sec('book');   // the storybook itself, with a bookmark ribbon
    g.rect(56, 150, 300, 420, 30, { fill: '#ff7a59', lw: 7 }); g.rect(56, 150, 54, 420, 24, { fill: '#e85d3f', lw: 5 });
    g.rect(330, 170, 34, 380, 10, { fill: '#fff7ed', lw: 5, grain: false });
    g.shape([[270, 150], [312, 150], [312, 262], [291, 240], [270, 262]], { fill: '#ffd23f', lw: 5 });
    face(g, 220, 360, 84);
    g.sec('comp');   // the component under test
    const [bw, bh] = [[220, 92], [220, 92], [280, 116], [160, 66]][st], fs = [52, 52, 64, 38][st];
    g.rect(770 - bw / 2, 286 - bh / 2, bw, bh, bh / 2, { fill: prim ? '#e0306f' : '#ffffff', ink: prim ? INK : '#e0306f', lw: 7 });
    g.text('Click', 770, 288, { size: fs, weight: 800, color: prim ? '#ffffff' : '#e0306f' });
    g.sec('spark'); g.shape(starPts(900, 128, 34, 13, 4), { fill: '#ffd23f', lw: 5 });
    g.sec();
  },
  parts: {
    book: { z: 0.024, pivot: [206, 570], motion: (a) => { const k = on(a, 0.3), b = hop(a, 3.6); return { y: -28 * b * k, r: -0.04 * Math.sin(a * 3.6) * k, ...squash(b, k, 0.1) }; } },
    comp: { z: 0.02, pivot: [770, 330], anim: 12, motion: (a) => ({ s: 1 + 0.14 * SW.reduce((s, t) => s + jolt(a, t, 26, 7), 0), y: -6 * Math.sin(a * 2.5) * on(a) }) },
    spark: { z: 0.028, pivot: [900, 128], delay: 0.3, motion: (a) => ({ r: a * 1.2, s: 1 + 0.4 * Math.max(0, SW.reduce((s, t) => s + jolt(a, t, 20, 5), 0)) + 0.06 * Math.sin(a * 5) }) },
  },
  front: { w: 0.58, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // tabs, and the test counter runs up to all passing
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#2a2833', lw: 6, grain: false });
      const y = h / 2; ['Canvas', 'Docs', 'Tests'].forEach((s, i) => { const x = 40 + i * 170;
        g.rect(x, y - 30, 150, 60, 30, { fill: i === 0 ? '#e0306f' : '#3f3c4a', ink: null, grain: false });
        g.text(s, x + 75, y + 2, { size: 32, weight: 700, color: '#ffffff' }); });
      const n = Math.min(12, Math.floor(Math.max(0, a - 0.2) * 10));
      g.text(`${n}/12 passing`, 760, y + 2, { size: 36, font: 'mono', weight: 700, color: n === 12 ? '#4ade80' : '#e4e4e7' });
      if (n === 12) { g.ell(940, y, 30, 30, { fill: '#4ade80', ink: null }); g.line([[924, y], [936, y + 12], [956, y - 12]], { lw: 7, ink: '#14532d' }); }
    } },
};

// Rough.js: one marker draws actual primitives, then the finished cut-outs lift off the page.
// Hatching is sparse enough to keep open paper between the newly thickened ink strokes.
const R_CIRCLE = Array.from({ length: 65 }, (_, i) => {
  const t = -Math.PI / 2 + i * Math.PI * 2 / 64, wobble = 1 + 0.018 * Math.sin(t * 5 + 0.4);
  return [274 + Math.cos(t) * 114 * wobble, 292 + Math.sin(t) * 102 * wobble];
});
const R_BOX = [[553, 202], [835, 212], [828, 399], [547, 389], [553, 202]];
const R_ARROW = [[406, 532], [584, 520], [813, 528]], R_HEAD = [[770, 484], [813, 528], [768, 571]];
function hatches(poly, spacing = 45) {
  const sums = poly.map(([x, y]) => x + y), out = [];
  for (let k = Math.ceil(Math.min(...sums) / spacing) * spacing; k < Math.max(...sums) - 8; k += spacing) {
    const hits = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], d = q[0] + q[1] - p[0] - p[1];
      if (Math.abs(d) < 1e-6) continue;
      const t = (k - p[0] - p[1]) / d;
      if (t >= 0 && t <= 1) hits.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
    hits.sort((p, q) => p[0] - q[0]);
    if (hits.length > 1 && Math.hypot(hits[0][0] - hits[hits.length - 1][0], hits[0][1] - hits[hits.length - 1][1]) > 28) out.push([hits[0], hits[hits.length - 1]]);
  }
  return out;
}
const R_CH = hatches(R_CIRCLE), R_BH = hatches(R_BOX, 49);
function hatchDraw(g, lines, p, ink) { lines.forEach((line, i) => reveal(g, line, ease(p * lines.length - i), { ink, lw: 4, jit: 1.8 })); }
function hatchTip(lines, p) { const i = Math.min(lines.length - 1, Math.floor(p * lines.length)); return tipAt(lines[i], ease(p * lines.length - i)); }
const between = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
function roughTip(a) {
  if (a < 0.68) return tipAt(R_CIRCLE, ease((a - 0.1) / 0.58));
  if (a < 1.04) return hatchTip(R_CH, ease((a - 0.68) / 0.36));
  if (a < 1.14) return between(hatchTip(R_CH, 1), R_BOX[0], ease((a - 1.04) / 0.1));
  if (a < 1.59) return tipAt(R_BOX, ease((a - 1.14) / 0.45));
  if (a < 1.91) return hatchTip(R_BH, ease((a - 1.59) / 0.32));
  if (a < 1.99) return between(hatchTip(R_BH, 1), R_ARROW[0], ease((a - 1.91) / 0.08));
  if (a < 2.26) return tipAt(R_ARROW, ease((a - 1.99) / 0.27));
  if (a < 2.39) return tipAt(R_HEAD, ease((a - 2.26) / 0.13));
  return between(R_HEAD[R_HEAD.length - 1], [875, 621], ease((a - 2.39) / 0.21));
}
export const roughjs = {
  title: 'Rough.js', color: '#de633f', sub: ['graphics that look', 'drawn by hand'], repo: 'rough-stuff/rough',
  w: 0.62, h: 0.46, anim: 20, artSpeed: 3,
  draw(g, w, h, a = 0) {
    const t = g.sketch ? 2.6 : Math.min(2.6, a);
    g.rect(43, 69, 914, 642, 30, { fill: '#ef855d', lw: 7 });
    g.rect(68, 48, 864, 638, 22, { fill: '#fffdf5', lw: 6 });
    for (let x = 152; x <= 872; x += 120) {
      g.ell(x, 67, 11, 11, { fill: '#e8d7c6', ink: null, grain: false, sketch: false });
      g.line([[x - 12, 67], [x - 12, 31], [x + 12, 31], [x + 12, 67]], { lw: 6, jit: 1.2 });
    }
    g.text('rough primitives', 108, 123, { size: 34, weight: 800, align: 'left' });
    g.text('sketchbook', 890, 123, { size: 28, font: 'mono', color: '#9c553e', align: 'right' });
    g.text('circle()', 274, 436, { size: 30, font: 'mono', color: '#7e6347' });
    g.text('rectangle()', 692, 436, { size: 30, font: 'mono', color: '#526483' });
    g.text('arrow()', 606, 623, { size: 30, font: 'mono', color: '#925843' });
    g.sec('circle');
    const cp = ease((t - 0.1) / 0.58);
    if (cp === 1) g.shape(R_CIRCLE, { fill: '#ffe19a', ink: null, sketch: false });
    hatchDraw(g, R_CH, ease((t - 0.68) / 0.36), '#d99233');
    reveal(g, R_CIRCLE, cp, { lw: 7, jit: 2.4 });
    g.sec('rectangle');
    const bp = ease((t - 1.14) / 0.45);
    if (bp === 1) g.shape(R_BOX, { fill: '#a7d8ed', ink: null, sketch: false });
    hatchDraw(g, R_BH, ease((t - 1.59) / 0.32), '#527dc4');
    reveal(g, R_BOX, bp, { lw: 7, jit: 2.6 });
    g.sec('arrow');
    reveal(g, R_ARROW, ease((t - 1.99) / 0.27), { ink: '#d86442', lw: 13, jit: 2 });
    reveal(g, R_HEAD, ease((t - 2.26) / 0.13), { ink: '#d86442', lw: 13, jit: 2 });
    g.sec('marker');
    const [tx, ty] = R_CIRCLE[0], tilt = 0.4;
    g.shape(rotPts([[tx, ty], [tx - 18, ty - 36], [tx + 18, ty - 36]], tx, ty, tilt), { fill: '#34303d', lw: 5 });
    g.shape(rotPts(rectPts(tx - 18, ty - 126, 36, 91, 9), tx, ty, tilt), { fill: '#ffbf51', lw: 6 });
    g.shape(rotPts(rectPts(tx - 18, ty - 145, 36, 25, 7), tx, ty, tilt), { fill: '#ed7759', lw: 5 });
    // One colour-only light edge, not another black seam on the narrow marker barrel.
    g.flat(rotPts(rectPts(tx - 9, ty - 113, 8, 62, 3), tx, ty, tilt), '#ffe39e');
    g.sec();
  },
  parts: {
    circle: { z: 0.023, pivot: [274, 292], anim: 20, motion: (a) => { const k = on(a, 1.04, 0.36); return { x: -9 * k, y: -11 * k, r: -0.075 * k + 0.025 * jolt(a, 1.04) }; } },
    rectangle: { z: 0.027, pivot: [550, 389], anim: 20, motion: (a) => { const k = on(a, 1.91, 0.36); return { y: -6 * k, r: -0.035 * k + 0.018 * jolt(a, 1.91) }; } },
    arrow: { z: 0.031, pivot: [606, 530], anim: 20, motion: (a) => { const k = on(a, 2.39, 0.21); return { x: 14 * k, y: -3 * k }; } },
    marker: { z: 0.04, pivot: R_CIRCLE[0], motion: (a) => { const q = roughTip(a); return { x: q[0] - R_CIRCLE[0][0], y: q[1] - R_CIRCLE[0][1], r: -0.35 * on(a, 2.39, 0.21) }; } },
  },
  front: { w: 0.6, h: 0.08, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {
      const y = h / 2, k = ease((a - 0.15) / 1.1), x = 320 + 144 * k;
      g.rect(6, 6, w - 12, h - 12, 35, { fill: '#302936', lw: 6 });
      g.text('roughness', 42, y, { size: 29, font: 'mono', color: '#ffffff', align: 'left' });
      g.line([[285, y], [510, y]], { ink: '#7d7185', lw: 10, jit: 0.5 });
      g.line([[285, y], [x, y]], { ink: '#ffce67', lw: 10, jit: 0.5 });
      g.ell(x, y, 20, 23, { fill: '#ffe5a2', lw: 5, grain: false });
      g.text((0.5 + k).toFixed(1), 572, y, { size: 36, font: 'mono', color: '#ffe5a2' });
      g.text('hachure', 650, y, { size: 29, font: 'mono', color: '#ffffff', align: 'left' });
      g.rect(844, y - 36, 111, 72, 13, { fill: '#a7d8ed', lw: 5 });
      for (let i = 0; i < 3; i++) reveal(g, [[858 + i * 28, y + 22], [880 + i * 28, y - 22]], ease((a - 0.6) * 3 - i), { ink: '#365b96', lw: 4 });
    } },
};

// p5.js: a short seeded loop grows a paper rosette; only sticker transforms keep
// the finished generative drawing turning after the renderer's 2.6-second redraw window.
const P5_INKS = ['#ed3b82', '#ffc759', '#76cfb9', '#a18ad9'];
const P5_CENTER = [690, 354];
const P5_CODE = [
  [['randomSeed', '#a8e4d4'], ['(8);', '#fff2b7']],
  [['for', '#f4a8d0'], [' (let i=0;', '#ffffff']],
  [[' i<8; i++) {', '#ffffff']],
  [[' rotate', '#a8e4d4'], ['(PI/4);', '#fff2b7']],
  [[' fill', '#a8e4d4'], ['(ink[i%4]);', '#fff2b7']],
  [[' ellipse', '#a8e4d4'], ['(110,0,', '#fff2b7']],
  [['   152,64);', '#fff2b7']],
  [['}', '#ffffff']],
];
const P5_CHARS = P5_CODE.reduce((n, line) => n + line.reduce((m, [s]) => m + s.length, 0), 0);
function paperRosette(g, cx, cy, k, n, radius, rx, ry, offset = 0) {
  if (k <= 0.01) return;
  for (let i = 0; i < n; i++) {
    const angle = offset + (i + 1) * Math.PI * 2 / n;
    const pts = rotPts(ellPts(cx + radius, cy, rx, ry, 32), cx, cy, angle).map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
    g.shape(pts, { fill: P5_INKS[i % P5_INKS.length], lw: 5, jit: 1.5 });
  }
}
export const p5js = {
  title: 'p5.js', color: '#dc3678', sub: ['creative coding', 'for everyone'], repo: 'processing/p5.js',
  w: 0.62, h: 0.48, anim: 20, artSpeed: 3,
  draw(g, w, h, a = 0) {
    const t = g.sketch ? 2.6 : Math.min(2.6, a), [cx, cy] = P5_CENTER;
    g.rect(396, 50, 574, 666, 32, { fill: '#f3a8c9', lw: 7 });
    g.rect(416, 72, 534, 622, 22, { fill: '#fffdf7', lw: 5 });
    g.text('canvas', 440, 112, { size: 28, font: 'mono', color: '#a34f73', align: 'left' });
    P5_INKS.forEach((color, i) => g.ell(834 + i * 29, 112, 8, 8, { fill: color, ink: null, grain: false, sketch: false }));
    g.text('one loop, many petals', 686, 655, { size: 29, weight: 700, color: '#91516d' });
    g.rect(30, 128, 324, 532, 26, { fill: '#332a43', lw: 7 });
    g.text('sketch.js', 54, 170, { size: 30, font: 'mono', color: '#ffffff', align: 'left' });
    g.line([[54, 193], [330, 193]], { ink: '#8d789c', lw: 4, jit: 0.7 });
    let n = Math.floor(ease((t - 0.04) / 0.72) * P5_CHARS);
    P5_CODE.forEach((runs, i) => { typeRuns(g, runs, n, 54, 228 + i * 41, { size: 26 }); n -= runs.reduce((m, [s]) => m + s.length, 0); });
    reveal(g, [[354, 365], [402, 365]], ease((t - 0.32) / 0.34), { ink: '#d9367b', lw: 8, jit: 0.6 });
    if (t > 0.6) g.line([[386, 348], [404, 365], [386, 382]], { ink: '#d9367b', lw: 8, jit: 0.6 });
    g.sec('petals');
    for (let i = 0; i < 8; i++) {
      const k = on(t, 0.58 + i * 0.1, 0.32), angle = (i + 1) * Math.PI / 4;
      if (k <= 0.01) continue;
      const pts = rotPts(ellPts(cx + 110, cy, 76, 32, 36), cx, cy, angle).map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
      g.shape(pts, { fill: P5_INKS[i % 4], lw: 6, jit: 1.5 });
      // Paper highlights have no inner contour to clog the petal tips.
      g.flat(rotPts(ellPts(cx + 137, cy - 7, 19, 5, 18), cx, cy, angle).map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]), '#fff1c9');
    }
    g.sec('orbitSeeds');
    paperRosette(g, 500, 196, on(t, 1.25, 0.4), 5, 22, 21, 11, 0.2);
    paperRosette(g, 884, 526, on(t, 1.55, 0.4), 6, 23, 22, 12, -0.1);
    g.ell(500, 196, 11, 11, { fill: '#ffe4a1', ink: null, grain: false });
    g.ell(884, 526, 12, 12, { fill: '#ed3b82', ink: null, grain: false });
    g.sec('seedCore');
    const core = on(t, 0.55, 0.35);
    if (core > 0.01) {
      g.ell(cx, cy, 48 * core, 48 * core, { fill: '#ffdc79', lw: 6 });
      if (core > 0.85) {
        g.ell(cx - 15, cy - 4, 5, 8, { fill: INK, ink: null, grain: false });
        g.ell(cx + 15, cy - 4, 5, 8, { fill: INK, ink: null, grain: false });
        g.line([[cx - 13, cy + 16], [cx, cy + 23], [cx + 14, cy + 15]], { lw: 4, jit: 0.5 });
      }
    }
    g.sec('runKey');
    g.rect(68, 566, 248, 65, 18, { fill: '#dc3678', lw: 6 });
    g.shape([[102, 582], [102, 615], [126, 599]], { fill: '#ffffff', ink: null, grain: false });
    g.text('Run', 214, 600, { size: 35, weight: 800, color: '#ffffff' });
    g.sec();
  },
  parts: {
    petals: { z: 0.025, pivot: P5_CENTER, anim: 20, motion: (a) => ({ r: 0.16 * Math.max(0, a - 1.65) * on(a, 1.65, 0.45) }) },
    orbitSeeds: { z: 0.03, pivot: P5_CENTER, anim: 20, motion: (a) => ({ r: -0.18 * Math.max(0, a - 1.95) * on(a, 1.95, 0.45) }) },
    seedCore: { z: 0.036, pivot: P5_CENTER, anim: 20, motion: (a) => ({ s: 1 + 0.08 * jolt(a, 1.6, 17, 5) + 0.025 * Math.sin(a * 2.2) * on(a, 2, 0.5) }) },
    runKey: { z: 0.032, pivot: [192, 599], motion: (a) => { const press = on(a, 0.16, 0.12) * (1 - on(a, 0.44, 0.18)); return { y: 7 * press, sy: 1 - 0.12 * press }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {
      const y = h / 2, phase = Math.min(3, Math.floor(Math.max(0, a - 0.3) * 2.8)), k = on(a, 1.55, 0.35);
      g.rect(6, 6, w - 12, h - 12, 35, { fill: '#dc3678', lw: 6 });
      g.text('seed', 52, y, { size: 32, font: 'mono', color: '#ffffff', align: 'left' });
      g.rect(156, y - 32, 95, 64, 15, { fill: '#fff6df', lw: 5 });
      g.text(a < 0.4 ? '_' : '8', 203, y + 1, { size: 40, font: 'mono' });
      P5_INKS.forEach((color, i) => {
        if (i === phase) g.rect(321 + i * 70, y - 33, 62, 66, 15, { fill: '#fff2c7', ink: null, grain: false });
        g.ell(352 + i * 70, y, 20, 23, { fill: color, lw: 4 });
      });
      g.text('loop', 655, y, { size: 32, font: 'mono', color: '#ffffff', align: 'left' });
      g.rect(767, y - 27, 106, 54, 27, { fill: k === 1 ? '#a6e2cb' : '#9c285e', lw: 5, grain: false });
      g.ell(791 + 58 * k, y, 18, 19, { fill: '#ffffff', ink: null, grain: false });
      g.shape([[926, y - 21], [926, y + 21], [958, y]], { fill: '#ffe6a1', lw: 5 });
    } },
};

const PLAN = [
  ['Penpot', 'open-source design', 'for the whole team', 'penpot/penpot'],
  ['tldraw', 'an infinite canvas', 'whiteboard SDK', 'tldraw/tldraw'],
  ['Storybook', 'build UI pieces', 'in isolation', 'storybookjs/storybook'],
  ['Rough.js', 'graphics that look', 'drawn by hand', 'rough-stuff/rough'],
  ['p5.js', 'creative coding', 'for everyone', 'processing/p5.js'],
  ['D3', 'bring data to life', 'with SVG and canvas', 'd3/d3'],
  ['Paper.js', 'vector graphics', 'scripting', 'paperjs/paper.js'],
  ['Konva', '2D canvas shapes', 'you can drag around', 'konvajs/konva'],
  ['Fabric.js', 'an object model', 'for HTML canvas', 'fabricjs/fabric.js'],
  ['PixiJS', 'fast 2D graphics', 'with WebGL', 'pixijs/pixijs'],
  ['Mermaid', 'diagrams written', 'as plain text', 'mermaid-js/mermaid'],
  ['GrapesJS', 'drag-and-drop', 'web page builder', 'GrapesJS/grapesjs'],
  ['Onlook', 'a visual editor', 'for React apps', 'onlook-dev/onlook'],
  ['chroma.js', 'colour scales and', 'conversions', 'gka/chroma.js'],
  ['SVGO', 'shrinks SVG files', 'without losing looks', 'svg/svgo'],
].map(([title, s1, s2, repo]) => ({ title, sub: [s1, s2], repo }));

export const CARDS_DESIGN = { penpot, tldraw, storybook, roughjs, p5js, d3, paperjs, konva, fabricjs, pixijs, mermaid, grapesjs, onlook, chromajs, svgo };
export const THEME_DESIGN = { label: 'Design & canvas tools', ids: Object.keys(CARDS_DESIGN), plan: PLAN };
