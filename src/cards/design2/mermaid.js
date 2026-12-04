import { INK, rectPts } from '../../g.js';
import { ease, on, jolt } from '../../mo.js';
import { typeRuns } from '../kit.js';

// Mermaid: a handful of plain-text lines are typed on the left, and the diagram they describe
// draws itself on the right — one box per node, one arrow per edge, in the order they are written.
const ACCENT = '#c2416b', BODY = '#f7d3de', PLUM = '#33212e', PLUM_HI = '#4a2f45', PAPER = '#fffdf5', TINT = '#f9c6d6', YEL = '#ffc857';
const KW = '#f7a8c0', TXT = '#ffffff', ARR = '#b992a8', MUTE = '#9a7d8e';

// the definition: five short lines, typed from a = 0.25 to a = 1.4
const SIZE = 40, CW = SIZE * 0.6, CODE_X = 96, LINE0 = 180, LINE_DY = 80;
const lineY = (i) => LINE0 + i * LINE_DY;
const LINES = [
  [['graph', KW], [' TD', YEL]],
  [['A', TXT], [' --> ', ARR], ['B', TXT]],
  [['A', TXT], [' --> ', ARR], ['C', TXT]],
  [['B', TXT], [' --> ', ARR], ['D', TXT]],
  [['C', TXT], [' --> ', ARR], ['D', TXT]],
];
const LINE_LEN = LINES.map((runs) => runs.reduce((m, [s]) => m + s.length, 0));
const TOTAL = LINE_LEN.reduce((s, n) => s + n, 0);
const TYPE0 = 0.25, TYPE1 = 1.4;
const typed = (a) => Math.floor(Math.min(1, Math.max(0, (a - TYPE0) / (TYPE1 - TYPE0))) * TOTAL);
// which line the caret sits on, and how many characters along it
const lineOf = (n) => { let i = 0; while (i < LINES.length - 1 && n > LINE_LEN[i]) { n -= LINE_LEN[i]; i++; } return [i, n]; };

// the diagram: four boxes top-down, an arrow for every "-->" line
const NODES = [[750, 176], [645, 366], [855, 366], [750, 556]], BW = 160, BH = 72, NAMES = ['A', 'B', 'C', 'D'];
const NODE_T = [0.5, 0.9, 1.15, 1.4];
const LINKS = [[[708, 228], [668, 314]], [[792, 228], [832, 314]], [[668, 418], [708, 504]], [[832, 418], [792, 508]]];
const LINK_T = [0.9, 1.15, 1.4, 1.65], LINK_D = 0.25;
const MID = [750, 366];
const part = (p, q, k) => [p, [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]];
function arrowHead(g, p, q, o) {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d, L = 26, W = 15;
  g.line([[q[0] - ux * L - uy * W, q[1] - uy * L + ux * W], q, [q[0] - ux * L + uy * W, q[1] - uy * L - ux * W]], o);
}

export const card = {
  title: 'Mermaid', color: ACCENT, sub: ['diagrams written', 'as plain text'], repo: 'mermaid-js/mermaid',
  w: 0.62, h: 0.48, anim: 20, artSpeed: 3,
  draw(g, w, h, a = 0) {
    const t = g.sketch ? 2.6 : Math.min(2.6, a);
    g.rect(10, 10, w - 20, h - 20, 44, { fill: BODY, lw: 7 });
    // left: the definition, typed in line by line
    g.rect(30, 40, 400, 694, 28, { fill: PLUM, lw: 6, grainK: 0.4 });
    g.text('flow.mmd', 58, 90, { size: 28, font: 'mono', weight: 700, color: MUTE, align: 'left' });
    g.line([[46, 118], [414, 118]], { ink: '#5d4058', lw: 4, jit: 0.6 });
    const n = typed(t), [cur] = lineOf(n);
    g.rect(44, lineY(cur) - 36, 372, 72, 14, { fill: PLUM_HI, ink: null, grain: false, sketch: false });
    let left = n;
    LINES.forEach((runs, i) => {
      g.text(String(i + 1), 62, lineY(i), { size: 28, font: 'mono', weight: 700, color: MUTE });
      typeRuns(g, runs, left, CODE_X, lineY(i), { size: SIZE });
      left -= LINE_LEN[i];
    });
    g.text('4 nodes, 4 edges', 58, 566, { size: 28, font: 'mono', weight: 700, color: MUTE, align: 'left' });
    // the paper badge between the panes: text in, diagram out
    g.ell(480, 387, 40, 40, { fill: YEL, lw: 6 });
    g.line([[458, 387], [500, 387]], { lw: 5, jit: 0.4 });
    g.line([[482, 369], [502, 387], [482, 405]], { lw: 5, jit: 0.4 });
    // right: the diagram on paper, with a light dot grid
    g.rect(530, 40, 440, 694, 28, { fill: PAPER, lw: 6 });
    g.text('diagram', 556, 90, { size: 28, font: 'mono', weight: 700, color: '#a08a96', align: 'left' });
    g.line([[546, 118], [954, 118]], { ink: '#e6d8dd', lw: 4, jit: 0.6 });
    g.clip(rectPts(544, 128, 412, 594, 12), (c) => {
      if (g.sketch) return;
      c.fillStyle = '#e3d6db';
      for (let y = 150; y < 716; y += 44) for (let x = 566; x < 950; x += 44) { c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill(); }
    });
    g.sec('boxes');   // one box per node, each popping in as its line is written
    NODES.forEach(([cx, cy], i) => {
      const k = on(t, NODE_T[i], 0.22);
      if (k <= 0.01) return;
      const s = 0.6 + 0.4 * k, bw = BW * s, bh = BH * s, hot = i === 0 || i === 3;
      g.rect(cx - bw / 2, cy - bh / 2, bw, bh, 18 * s, { fill: hot ? ACCENT : TINT, lw: 7 });
      if (k > 0.6) g.text(NAMES[i], cx, cy + 2, { size: 40, weight: 800, color: hot ? '#ffffff' : INK });
    });
    g.sec('links');   // one arrow per "-->" line, drawn on from its box to the next
    LINKS.forEach(([p, q], i) => {
      const k = ease((t - LINK_T[i]) / LINK_D);
      if (k <= 0) return;
      g.line(part(p, q, k), { lw: 6, jit: 0.5 });
      if (k >= 1) arrowHead(g, p, q, { lw: 6, jit: 0.5 });
    });
    g.sec('caret');   // the typing caret; its layer stays put and the motion walks it along the lines
    g.rect(CODE_X - 8, lineY(0) - 28, 16, 56, 5, { fill: YEL, ink: null, grain: false, sketch: false });
    g.sec('tag');   // the finished diagram gets its stamp, in the header of the diagram pane
    g.rect(730, 58, 216, 56, 28, { fill: YEL, lw: 5, grain: false });
    g.line([[752, 86], [763, 98], [783, 73]], { lw: 4, jit: 0.4 });
    g.text('rendered', 858, 88, { size: 28, weight: 800, color: INK });
    g.sec();
  },
  parts: {
    boxes: { z: 0.022, pivot: MID, anim: 20, motion: (a) => {
      const k = on(a, 2.0, 0.5);
      return { s: 1 + 0.05 * NODE_T.reduce((s, t0) => s + jolt(a, t0, 20, 7), 0) + 0.012 * Math.sin(a * 1.7) * k, y: -5 * Math.sin(a * 1.4) * k };
    } },
    links: { z: 0.03, pivot: MID, anim: 20, motion: (a) => {
      const k = on(a, 2.0, 0.5);
      return { s: 1 + 0.03 * LINK_T.reduce((s, t0) => s + jolt(a, t0 + LINK_D, 22, 8), 0) + 0.01 * Math.sin(a * 1.9 + 1) * k, y: -3 * Math.sin(a * 1.6 + 0.6) * k };
    } },
    caret: { z: 0.034, pivot: [CODE_X, lineY(0)], motion: (a) => {
      const [i, off] = lineOf(typed(a)), k = on(a, 1.5, 0.4);
      return { x: off * CW + 26, y: lineY(i) - lineY(0), sy: 1 + 0.07 * Math.sin(a * 4) * k };
    } },
    tag: { z: 0.032, pivot: [838, 86], delay: 0.3, motion: (a) => {
      const k = on(a, 2.2, 0.4);
      return { vis: a >= 1.95, s: 0.55 + 0.45 * on(a, 1.95, 0.25) + 0.12 * jolt(a, 1.95, 20, 6) + 0.02 * Math.sin(a * 2.0) * k, r: -0.05 + 0.035 * Math.sin(a * 1.5) * k };
    } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the same five lines as chips; the highlight steps along with the typing
      const y = h / 2, act = lineOf(typed(a))[0];
      g.rect(6, 6, w - 12, h - 12, (h - 12) / 2, { fill: PLUM, lw: 6, grainK: 0.4 });
      let x = 60;
      LINES.forEach((runs, i) => {
        const s = runs.map(([txt]) => txt).join(''), cw = s.length * 18 + 32, hot = i === act;
        g.rect(x, y - 38, cw, 76, 22, { fill: hot ? ACCENT : '#4a3145', ink: hot ? INK : null, lw: 5, grain: false });
        g.text(s, x + cw / 2, y + 2, { size: 30, font: 'mono', weight: 800, color: hot ? '#ffffff' : '#c7b0bf' });
        x += cw + 10;
      });
    } },
};
