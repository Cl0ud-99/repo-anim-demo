import { INK, rectPts, starPts, rotPts } from '../../g.js';
import { ease, on, jolt } from '../../mo.js';
import { pointer, quad } from '../kit.js';

// Konva: flat shapes on a stage. The selected star is dragged across it and leaves a dashed trail,
// while the layer panel underneath highlights the row that belongs to it.
const GREEN = '#1f8a5b', PANEL = '#17211d', CHIP = '#25332d', BLUE = '#2563eb', YELLOW = '#ffc93c', CORAL = '#ef6b4f';
const edge = (x0, y0, x1, y1, n) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
// Arc-length prefixes give the trail a real tip, including around corners.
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
// 32-unit pen-up travel leaves a genuinely open gap after the round caps.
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

// the drag: the star starts bottom-left, travels up and to the right between a = 0.3 and a = 1.5
const S = [250, 330], E = [620, 196], TRAIL = quad(S, [310, 130], E, 40);
const dragP = (a) => ease((a - 0.3) / 1.2);
const tip = (a) => TRAIL[Math.round(dragP(a) * (TRAIL.length - 1))];
const BOX = 86, STAR = starPts(S[0], S[1], 70, 32, 5);
// the layer panel sits high enough to stay clear of the front strip
const CHIP_X = [196, 452, 708], CHIP_Y = 494, CHIP_W = 240, CHIP_H = 84;
const HAND = [266, 344];

export const card = {
  title: 'Konva', color: '#1f8a5b', sub: ['2D canvas shapes', 'you can drag around'], repo: 'konvajs/konva',
  w: 0.62, h: 0.48, anim: 20, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.rect(10, 10, 980, 754, 46, { fill: GREEN, lw: 7, grainK: 0.5 });
    // the stage: paper with a light dot grid
    g.rect(34, 34, 932, 412, 30, { fill: '#fffdf5', lw: 6 });
    g.clip(rectPts(52, 52, 896, 376, 14), (c) => {
      if (g.sketch) return;
      c.fillStyle = '#b4ab9b';
      for (let y = 70; y < 420; y += 36) for (let x = 70; x < 940; x += 36) { c.beginPath(); c.arc(x, y, 3.4, 0, Math.PI * 2); c.fill(); }
    });
    g.rect(800, 54, 148, 46, 23, { fill: '#efe9da', ink: null, grain: false, sketch: false });
    g.text('stage', 874, 78, { size: 28, font: 'mono', weight: 700, color: '#8a8178' });
    // where the star sat first, and the dashed trail it leaves behind
    g.shape(STAR, { fill: '#fff3c4', ink: null, grain: false, sketch: false });
    dashed(g, [...STAR, STAR[0]], { lw: 4, ink: '#8f867a', jit: 0, sketch: false });
    const p = dragP(a);
    if (p > 0) dashed(g, prefix(TRAIL, p), { lw: 6, ink: INK, jit: 0, sketch: false });
    // the layer panel: one chip per shape, the dragged one is the sticker part below
    g.rect(34, 462, 932, 150, 30, { fill: PANEL, lw: 6, grainK: 0.4 });
    g.text('Layers', 66, CHIP_Y + 44, { size: 28, font: 'mono', weight: 700, color: '#a9bcb3', align: 'left' });
    [[1, 'rect', CORAL], [2, 'circle', GREEN]].forEach(([i, name, c]) => {
      const x = CHIP_X[i];
      g.rect(x, CHIP_Y, CHIP_W, CHIP_H, 24, { fill: CHIP, ink: null, grain: false });
      if (name === 'rect') g.rect(x + 26, CHIP_Y + 22, 60, 40, 9, { fill: c, ink: null, grain: false });
      else g.ell(x + 56, CHIP_Y + 42, 26, 26, { fill: c, ink: null, grain: false });
      g.text(name, x + 104, CHIP_Y + 44, { size: 34, weight: 800, color: '#e4ebe7', align: 'left' });
    });
    g.sec('idle');   // the two shapes nobody is dragging
    g.ell(150, 140, 70, 70, { fill: GREEN, lw: 7 });
    g.shape(rotPts(rectPts(755, 270, 170, 120, 26), 840, 330, 0.06), { fill: CORAL, lw: 7 });
    g.sec('drag');   // the star with its transformer: selection box, corner anchors, rotation knob
    const [bx0, by0, bx1, by1] = [S[0] - BOX, S[1] - BOX, S[0] + BOX, S[1] + BOX];
    g.rect(bx0, by0, bx1 - bx0, by1 - by0, 6, { fill: '#eaf1ff', ink: null, grain: false });
    g.line([...edge(bx0, by0, bx1, by0, 12), ...edge(bx1, by0, bx1, by1, 12), ...edge(bx1, by1, bx0, by1, 12), ...edge(bx0, by1, bx0, by0, 12)], { lw: 4, ink: BLUE, jit: 0 });
    g.line([[S[0], by0], [S[0], by0 - 40]], { lw: 4, ink: BLUE, jit: 0 });
    g.shape(STAR, { fill: YELLOW, lw: 7 });
    g.ell(S[0], by0 - 46, 13, 13, { fill: '#ffffff', ink: BLUE, lw: 4, grain: false });
    for (const [x, y] of [[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]]) g.rect(x - 11, y - 11, 22, 22, 3, { fill: '#ffffff', ink: BLUE, lw: 4, grain: false });
    g.sec('hand'); pointer(g, HAND[0], HAND[1], 1.2, '#ffffff');
    g.sec('row');   // the layer row lights up the moment the drag starts
    const hot = a >= 0.3;
    g.rect(CHIP_X[0], CHIP_Y, CHIP_W, CHIP_H, 24, { fill: hot ? '#fffdf5' : CHIP, ink: hot ? INK : null, lw: 5, grain: false });
    g.shape(starPts(CHIP_X[0] + 56, CHIP_Y + 42, 27, 12, 5), { fill: YELLOW, ink: null, grain: false });
    g.text('star', CHIP_X[0] + 104, CHIP_Y + 44, { size: 34, weight: 800, color: hot ? INK : '#e4ebe7', align: 'left' });
    g.sec();
  },
  parts: {
    drag: { z: 0.028, pivot: S, delay: 0.06, motion: (a) => {
      const q = tip(a), k = on(a, 1.6, 0.5);
      return { x: q[0] - S[0] + 5 * Math.sin(a * 1.3) * k, y: q[1] - S[1] + 4 * Math.sin(a * 1.9 + 1) * k,
        r: -0.07 * dragP(a) + 0.05 * jolt(a, 1.5, 18, 5) + 0.02 * Math.sin(a * 1.6) * k };
    } },
    hand: { z: 0.034, pivot: HAND, delay: 0.1, motion: (a) => {
      const q = tip(a), press = on(a, 0.25, 0.1) * (1 - on(a, 1.5, 0.25)), k = on(a, 1.6, 0.5);
      return { x: q[0] - S[0] + 12 * k, y: q[1] - S[1] + 8 * k + 3 * Math.sin(a * 2.6) * k, s: 1 - 0.1 * press, r: 0.04 * Math.sin(a * 1.9) * k };
    } },
    idle: { z: 0.022, pivot: [520, 240], delay: 0.16, motion: (a) => {
      const k = on(a);
      return { x: 6 * Math.sin(a * 1.1) * k, y: 5 * Math.sin(a * 1.7 + 1) * k, r: 0.012 * Math.sin(a * 0.9) * k };
    } },
    row: { z: 0.03, pivot: [CHIP_X[0] + CHIP_W / 2, CHIP_Y + CHIP_H / 2], delay: 0.22, anim: 20, motion: (a) => {
      const k = on(a);
      return { s: 1 + 0.1 * jolt(a, 0.3, 20, 6) + 0.015 * Math.sin(a * 2.2) * k, y: -4 * Math.sin(a * 1.8) * k };
    } },
  },
  front: { w: 0.6, h: 0.075, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the position of the dragged star counts along in stage units
      const y = h / 2, q = tip(a), moving = a >= 0.3 && a < 1.5;
      g.rect(6, 6, w - 12, h - 12, 54, { fill: PANEL, lw: 6, grainK: 0.4 });
      g.shape(starPts(86, y + 2, 30, 13, 5), { fill: YELLOW, lw: 4, grain: false });
      g.text('x', 176, y + 2, { size: 40, font: 'mono', weight: 700, color: '#8fa39a' });
      g.text(String(Math.round(q[0] - 34)), 206, y + 2, { size: 42, font: 'mono', weight: 800, color: '#ffffff', align: 'left' });
      g.text('y', 356, y + 2, { size: 40, font: 'mono', weight: 700, color: '#8fa39a' });
      g.text(String(Math.round(q[1] - 34)), 386, y + 2, { size: 42, font: 'mono', weight: 800, color: '#ffffff', align: 'left' });
      g.rect(600, y - 34, 340, 68, 34, { fill: moving ? YELLOW : CHIP, ink: null, grain: false });
      g.text(a < 0.3 ? 'dragstart' : a < 1.5 ? 'dragmove' : 'dragend', 770, y + 2, { size: 36, font: 'mono', weight: 800, color: moving ? INK : '#e4ebe7' });
    } },
};
