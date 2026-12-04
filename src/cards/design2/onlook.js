import { INK } from '../../g.js';
import { ease, on, jolt } from '../../mo.js';
import { pointer, typeRuns } from '../kit.js';

// Onlook: an element is dragged in the app preview and the class line in the code pane follows in step.
const BASE = '#0f6e8c', PAPER = '#fffdf5', CODE = '#102b36', SEL = '#f0562b', AMBER = '#ffd166';
const KW = '#7fd1e8', TAGC = '#ffb86b', TXT = '#e8f1f4';

// The drag runs from a = 0.4 to a = 1.8; the class value steps p-6 -> p-7 -> p-8 while it moves.
const T0 = 0.4, DRAG = 1.4, K1 = 0.25, K2 = 0.8;
const grow = (a) => ease((a - T0) / DRAG);
const step = (a) => { const k = grow(a); return k < K1 ? 0 : k < K2 ? 1 : 2; };
const TOKENS = ['p-6', 'p-7', 'p-8'], PX = ['24px', '28px', '32px'];
// the two moments the value steps, found from the eased drag so the parts can jolt on them
const timeOf = (k) => { let lo = T0, hi = T0 + DRAG; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (grow(m) < k) lo = m; else hi = m; } return (lo + hi) / 2; };
const T1 = timeOf(K1), T2 = timeOf(K2);

// The selected element: a fixed inner card with a padding band that grows around it.
const C = [240, 440], INNER = 140, PAD0 = 22, PAD1 = 58, D = PAD1 - PAD0;
const box = (a) => { const p = PAD0 + D * grow(a); return [C[0] - INNER / 2 - p, C[1] - INNER / 2 - p, INNER + 2 * p, INNER + 2 * p]; };
const HANDLE = [C[0] + INNER / 2 + PAD0, C[1]];                 // the right-hand handle the pointer drags
const TAG = [C[0] - INNER / 2 - PAD0 - 20, C[1] - INNER / 2 - PAD0 - 58];
const CHIP = [852, 320, 94, 56], LINE_Y = 348, CODE_X = 496;

function pill(g, x, y, name, c) {
  g.rect(x, y, 22 + name.length * 22, 46, 23, { fill: c, lw: 4, grain: false });
  g.text(name, x + 11 + name.length * 11, y + 24, { size: 30, weight: 700, color: '#ffffff' });
}
function handles(g, [x, y, w, h]) {
  for (const [hx, hy] of [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x + w / 2, y], [x + w, y + h / 2], [x + w / 2, y + h], [x, y + h / 2]])
    g.rect(hx - 14, hy - 14, 28, 28, 4, { fill: '#ffffff', ink: SEL, lw: 4, grain: false });
}

const CODE_LINES = [
  [['function', KW], [' Page() {', TXT]],
  [['  return (', TXT]],
  [['    <', KW], ['div', TAGC]],
  null,   // the class line is drawn on its own: its value changes with the drag
  [['    >', KW]],
  [['      <', KW], ['h1', TAGC], ['>Hello</', TXT], ['h1', TAGC], ['>', KW]],
  [['    </', KW], ['div', TAGC], ['>', KW]],
  [['  )', TXT]],
  [['}', TXT]],
];

export const card = {
  title: 'Onlook', color: BASE, sub: ['a visual editor', 'for React apps'], repo: 'onlook-dev/onlook',
  w: 0.62, h: 0.48, anim: 20, artSpeed: 3,
  draw(g, w, h, a = 0) {
    const t = g.sketch ? 2.6 : Math.min(2.6, a);
    g.rect(10, 10, w - 20, h - 20, 44, { fill: BASE, lw: 7 });
    // left: the running app in a browser frame
    g.rect(30, 36, 420, 716, 26, { fill: PAPER, lw: 6 });
    ['#f0562b', '#f5b83d', '#3fae7a'].forEach((c, i) => g.ell(62 + i * 30, 68, 10, 10, { fill: c, ink: null, grain: false, sketch: false }));
    g.rect(150, 50, 276, 36, 18, { fill: '#e3edf0', ink: null, grain: false });
    g.text('localhost:3000', 288, 69, { size: 26, font: 'mono', weight: 700, color: '#3c5a66' });
    g.line([[40, 104], [440, 104]], { lw: 5 });
    // the app itself: a nav row, the selected card (its own sticker part), text rows underneath
    g.rect(60, 132, 360, 54, 14, { fill: '#eef3f4', ink: null, grain: false });
    g.ell(88, 159, 14, 14, { fill: BASE, ink: null, grain: false, sketch: false });
    g.rect(296, 152, 46, 14, 7, { fill: '#b9c9cf', ink: null, grain: false, sketch: false });
    g.rect(354, 152, 46, 14, 7, { fill: '#b9c9cf', ink: null, grain: false, sketch: false });
    [360, 290, 210].forEach((bw, i) => g.rect(60, 618 + i * 34, bw, 14, 7, { fill: '#dfe7ea', ink: null, grain: false, sketch: false }));
    // right: the code pane, with the class line highlighted
    g.rect(474, 36, 496, 716, 26, { fill: CODE, lw: 6, grainK: 0.4 });
    g.text('page.tsx', 722, 74, { size: 28, font: 'mono', weight: 700, color: '#8fb9c7' });
    g.line([[484, 104], [960, 104]], { ink: '#2c586b', lw: 4, jit: 0.6 });
    g.rect(486, LINE_Y - 28, 472, 56, 12, { fill: '#1d4a5c', ink: null, grain: false });
    g.rect(486, LINE_Y - 28, 9, 56, 4, { fill: AMBER, ink: null, grain: false, sketch: false });
    CODE_LINES.forEach((runs, i) => { if (runs) typeRuns(g, runs, 99, CODE_X, 168 + i * 60, { size: 26 }); });
    const cx = typeRuns(g, [['      className=', TXT]], 99, CODE_X, LINE_Y, { size: 26 });
    typeRuns(g, [[`"${TOKENS[step(t)]}"`, AMBER]], 99, cx, LINE_Y, { size: 26 });

    g.sec('sel');   // the selected element: padding band, its own content, outline and handles
    const [bx, by, bw, bh] = box(t);
    g.rect(bx, by, bw, bh, 18, { fill: '#cdeaf3', ink: null, grain: false });
    g.rect(C[0] - INNER / 2, C[1] - INNER / 2, INNER, INNER, 12, { fill: '#ffffff', lw: 5 });
    g.text('Hello', C[0], C[1] - 26, { size: 36, weight: 800 });
    g.rect(C[0] - 50, C[1] + 10, 100, 38, 19, { fill: BASE, lw: 4, grain: false });
    g.text('Go', C[0], C[1] + 30, { size: 26, weight: 800, color: '#ffffff' });
    g.rect(bx, by, bw, bh, 18, { fill: null, ink: SEL, lw: 6, grain: false });
    // the padded space, marked the way a visual editor marks it: a band and a little double arrow
    g.rect(bx + 5, by + 5, bw - 10, bh - 10, 14, { fill: null, ink: '#5fa9bf', lw: 3, grain: false, jit: 0.5 });
    g.line([[C[0] + INNER / 2 + 5, C[1]], [bx + bw - 6, C[1]]], { ink: SEL, lw: 4, grain: false, jit: 0.3 });
    handles(g, [bx, by, bw, bh]);
    g.sec('tag'); pill(g, TAG[0], TAG[1], 'class', SEL);
    g.sec('drag'); pointer(g, HANDLE[0], HANDLE[1], 1.15);
    g.sec('chip');   // the padding in px, popping out of the highlighted line
    g.rect(CHIP[0], CHIP[1], CHIP[2], CHIP[3], 16, { fill: AMBER, lw: 5, grain: false });
    g.text(PX[step(t)], CHIP[0] + CHIP[2] / 2, LINE_Y + 1, { size: 26, font: 'mono', weight: 800 });
    g.sec();
  },
  parts: {
    sel: { z: 0.02, pivot: C, anim: 20, motion: (a) => { const k = on(a);
      return { s: 1 + 0.014 * Math.sin(a * 2.3) * k + 0.03 * jolt(a, T2), r: 0.006 * Math.sin(a * 1.7) * k }; } },
    tag: { z: 0.028, pivot: [TAG[0] + 66, TAG[1] + 23], delay: 0.14, motion: (a) => { const i = on(a, 2, 0.5);
      return { x: -D * grow(a) + 5 * Math.sin(a * 1.5) * i, y: -D * grow(a) + 6 * Math.sin(a * 2.3 + 2) * i, r: -0.05 * Math.sin(a * 1.9) * i }; } },
    drag: { z: 0.034, pivot: HANDLE, delay: 0.2, motion: (a) => { const press = on(a, 0.3, 0.1) * (1 - on(a, 1.85, 0.2)), i = on(a, 2, 0.5);
      return { x: D * grow(a) + 12 * Math.sin(a * 1.4) * i, y: 8 * Math.sin(a * 2.1 + 1) * i, s: 1 - 0.1 * press }; } },
    chip: { z: 0.03, pivot: [CHIP[0] + CHIP[2] / 2, LINE_Y], anim: 20, delay: 0.26, motion: (a) => { const j = jolt(a, T1, 24, 7) + jolt(a, T2, 24, 7), i = on(a, 2, 0.5);
      return { s: 1 + 0.2 * j + 0.03 * Math.sin(a * 2.6) * i, y: -5 * Math.sin(a * 2.6) * i, r: 0.06 * j }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the same class line, with the value in a highlighted pill and a padding slider
      const y = h / 2, kx = 596 + 200 * grow(a);
      g.rect(6, 6, w - 12, h - 12, (h - 12) / 2, { fill: CODE, lw: 6, grainK: 0.4 });
      g.text('className=', 40, y + 2, { size: 44, font: 'mono', weight: 700, color: TXT, align: 'left' });
      g.rect(330, y - 44, 180, 88, 26, { fill: AMBER, lw: 6, grain: false });
      g.text(`"${TOKENS[step(a)]}"`, 420, y + 2, { size: 44, font: 'mono', weight: 800, color: INK });
      g.line([[596, y], [796, y]], { ink: '#2c586b', lw: 10, jit: 0.5 });
      g.line([[596, y], [kx, y]], { ink: AMBER, lw: 10, jit: 0.5 });
      g.ell(kx, y, 20, 21, { fill: '#ffffff', lw: 5, grain: false });
      g.text(PX[step(a)], 896, y + 2, { size: 44, font: 'mono', weight: 700, color: '#ffffff' });
    } },
};
