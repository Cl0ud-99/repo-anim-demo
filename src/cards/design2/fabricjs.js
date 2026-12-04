import { INK, rectPts, rotPts } from '../../g.js';
import { ease, on, jolt } from '../../mo.js';

// Fabric.js: every drawn thing is an object with properties. A rect is selected on the canvas and
// rotated / scaled while its inspector rows tick, the highlight steps down the rows, and a second
// object is brought to the front of the stack.
const VIOLET = '#6a4fc4', PAPER = '#fffdf5', YEL = '#ffd23f', TEAL = '#2bb3a3', CORAL = '#ff7a59', DEEP = '#2e2350';

const C = [300, 262];                 // centre of the selected rect
const H0 = [300, 143];                // its rotate knob at rest
const T0 = [300, 92];                 // the property tag hanging above the knob
const ROW_Y = [214, 316, 418, 520], PITCH = 102;
const STEP_T = [0.4, 0.8, 1.2];       // the highlight steps down the inspector rows
const T_A = 0.3, T_B = 1.9;           // the transform window (artwork seconds)
const ZT = 1.85;                      // bringToFront

// One transform drives both the sticker part and the numbers in the inspector, so they cannot drift apart.
const xf = (a) => { const p = ease((a - T_A) / (T_B - T_A)); return { p, dx: 48 * p, dy: 24 * p, ang: 0.26 * p, sc: 1 + 0.12 * p }; };
const vals = (a) => { const p = xf(a).p; return { left: Math.round(120 + 48 * p), top: Math.round(80 + 24 * p), angle: Math.round(15 * p), fill: YEL }; };
const slide = (a) => STEP_T.reduce((s, t) => s + ease((a - t) / 0.18), 0);
const step = (a) => STEP_T.filter((t) => a >= t).length;
const zpop = (a) => Math.sin(Math.PI * Math.min(1, Math.max(0, (a - ZT) / 0.3)));
const turn = (p, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
// where the rotate knob ends up once the part has moved, rotated and scaled about its pivot
const knobAt = (a) => { const x = xf(a), o = turn([H0[0] - C[0], H0[1] - C[1]], x.ang); return [C[0] + x.dx + x.sc * o[0], C[1] + x.dy + x.sc * o[1]]; };
// the tag turns about its own centre, so its translation is the one that keeps its foot on the knob
const tagAt = (a) => { const x = xf(a), q = knobAt(a), o = turn([H0[0] - T0[0], H0[1] - T0[1]], x.ang); return [q[0] - o[0], q[1] - o[1]]; };

export const card = {
  title: 'Fabric.js', color: VIOLET, sub: ['an object model', 'for HTML canvas'], repo: 'fabricjs/fabric.js',
  w: 0.62, h: 0.48, anim: 20, artSpeed: 3,
  draw(g, w, h, a = 0) {
    const t = g.sketch ? 2.6 : Math.min(2.6, a), v = vals(t);
    g.rect(8, 8, w - 16, h - 16, 44, { fill: VIOLET, lw: 7 });
    // the canvas element, with a faint grid behind everything
    g.rect(36, 40, 564, 694, 26, { fill: PAPER, lw: 6 });
    for (let i = 1; i <= 5; i++) g.flat(rectPts(36 + 94 * i - 2, 52, 5, 670, 0), '#ece5fa');
    for (let j = 1; j <= 6; j++) g.flat(rectPts(52, 40 + 96 * j - 2, 532, 5, 0), '#ece5fa');
    g.rect(50, 64, 158, 44, 12, { fill: PAPER, ink: null, grain: false, sketch: false });
    g.text('<canvas>', 62, 86, { size: 28, font: 'mono', weight: 700, color: VIOLET, align: 'left' });
    // the property inspector of the selected object
    g.rect(616, 40, 348, 694, 26, { fill: '#ffffff', lw: 6 });
    g.rect(640, 82, 40, 40, 8, { fill: YEL, lw: 4, grain: false });
    g.text('rect', 694, 103, { size: 36, font: 'mono', weight: 700, align: 'left' });
    g.line([[636, 150], [944, 150]], { lw: 4, ink: '#d6cbf5', jit: 0.5 });
    [['left', String(v.left)], ['top', String(v.top)], ['angle', String(v.angle)], ['fill', v.fill]].forEach(([name, val], i) => {
      const y = ROW_Y[i];
      g.text(name, 656, y + 1, { size: 30, font: 'mono', weight: 600, color: '#5b4b8a', align: 'left' });
      if (name === 'fill') g.rect(744, y - 13, 26, 26, 5, { fill: YEL, ink: null, grain: false });
      g.text(val, 924, y + 1, { size: 30, font: 'mono', weight: 700, align: 'right' });
    });
    const fired = t >= ZT - 0.05;   // the button that brings the second object to the front
    g.text('z-order', 462, 470, { size: 26, font: 'mono', weight: 700, color: '#5b4b8a' });
    g.rect(344, fired ? 504 : 500, 236, 56, 28, { fill: fired ? YEL : VIOLET, lw: 5 });
    g.text('bring to front', 462, fired ? 533 : 529, { size: 24, weight: 700, color: fired ? INK : '#ffffff' });

    g.sec('sel');   // the selected rect with its transform box, corner handles and rotate knob
    g.rect(C[0] - 88, C[1] - 64, 176, 128, 12, { fill: YEL, lw: 6 });
    g.rect(C[0] - 104, C[1] - 79, 208, 158, 0, { fill: null, ink: VIOLET, lw: 4, grain: false, jit: 0.4 });
    for (const [x, y] of [[C[0] - 104, C[1] - 79], [C[0] + 104, C[1] - 79], [C[0] + 104, C[1] + 79], [C[0] - 104, C[1] + 79]])
      g.rect(x - 11, y - 11, 22, 22, 3, { fill: '#ffffff', ink: VIOLET, lw: 4, grain: false });
    g.line([[C[0], C[1] - 79], [H0[0], H0[1] + 13]], { ink: VIOLET, lw: 4, jit: 0.3 });
    g.ell(H0[0], H0[1], 13, 13, { fill: '#ffffff', ink: VIOLET, lw: 4, grain: false });
    g.sec('tag');   // the property tag riding on the rotate knob
    g.rect(T0[0] - 62, T0[1] - 23, 124, 46, 23, { fill: VIOLET, lw: 5, grain: false });
    g.text('angle', T0[0], T0[1] + 1, { size: 28, font: 'mono', weight: 700, color: '#ffffff' });
    g.sec('rows');  // the highlight ring that steps down the inspector
    g.rect(636, ROW_Y[0] - 42, 308, 84, 14, { fill: null, ink: VIOLET, lw: 4, grain: false, jit: 0.4 });
    g.sec('zstack');   // two objects on the canvas: the circle is brought to the front
    const front = t >= ZT, k = front ? 1 + 0.1 * zpop(t) : 1;
    const circle = () => g.ell(190, 516, 66 * k, 66 * k, { fill: TEAL, lw: 6 });
    const square = () => g.shape(rotPts(rectPts(190, 424, 120, 120, 14), 250, 484, -0.14), { fill: CORAL, lw: 6 });
    if (front) { square(); circle(); } else { circle(); square(); }
    g.sec();
  },
  parts: {
    sel: { z: 0.03, pivot: C, delay: 0.04, motion: (a) => { const x = xf(a), k = on(a);
      return { x: x.dx, y: x.dy, r: x.ang + 0.03 * jolt(a, T_B, 20, 6) + 0.02 * Math.sin(a * 1.7) * k, s: x.sc * (1 + 0.015 * Math.sin(a * 2.1) * k) }; } },
    tag: { z: 0.036, pivot: T0, delay: 0.08, motion: (a) => { const x = xf(a), q = tagAt(a), k = on(a);
      return { x: q[0] - T0[0], y: q[1] - T0[1] - 6 * Math.sin(a * 1.9) * k, r: x.ang + 0.03 * Math.sin(a * 1.5) * k, s: 1 + 0.1 * jolt(a, STEP_T[2], 22, 7) }; } },
    rows: { z: 0.022, pivot: [790, ROW_Y[0]], delay: 0.14, motion: (a) => { const k = on(a);
      return { y: PITCH * slide(a) - 4 * Math.sin(a * 1.1) * k, s: 1 + 0.04 * STEP_T.reduce((n, t) => n + jolt(a, t, 24, 9), 0) + 0.012 * Math.sin(a * 1.6) * k }; } },
    zstack: { z: 0.024, pivot: [222, 500], anim: 20, delay: 0.2, motion: (a) => { const k = on(a);
      return { y: -7 * Math.sin(a * 1.3) * k, r: 0.025 * Math.sin(a * 0.9) * k + 0.035 * jolt(a, ZT, 20, 6) }; } },
  },
  front: { w: 0.6, h: 0.075, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the same four properties as chips; the active one steps along
      const t = g.sketch ? 2.6 : Math.min(2.6, a), v = vals(t), act = step(t), cw = 16.8, gap = 14;
      g.rect(6, 6, w - 12, h - 12, (h - 12) / 2, { fill: DEEP, lw: 6 });
      const CH = [['left', String(v.left), 3], ['top', String(v.top), 3], ['angle', String(v.angle), 2], ['fill', v.fill, 7]];
      const widths = CH.map(([n, , m]) => (n.length + m) * cw + 60), total = widths.reduce((s, n) => s + n, 0) + gap * (CH.length - 1);
      let x = (w - total) / 2;
      CH.forEach(([name, val], i) => {
        const act1 = i === act, wd = widths[i];
        g.rect(x, 20, wd, h - 40, 22, { fill: act1 ? YEL : '#4a3a85', ink: act1 ? INK : null, lw: 4, grain: false });
        g.text(name, x + 20, h / 2 + 1, { size: 28, font: 'mono', weight: 700, color: act1 ? '#5b4b8a' : '#c9bdf0', align: 'left' });
        g.text(val, x + wd - 20, h / 2 + 1, { size: 28, font: 'mono', weight: 700, color: act1 ? INK : '#ffffff', align: 'right' });
        x += wd + gap;
      });
    } },
};
