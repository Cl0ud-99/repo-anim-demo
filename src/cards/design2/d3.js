import { INK, rectPts, bez } from '../../g.js';
import { ease, on, jolt } from '../../mo.js';

// D3: bars grow out of the baseline, a smooth line is drawn through their tops, then a brush sweeps
// across the chart and settles on two bars: they turn orange, their values appear, a tooltip pops out.
const VMAX = 80, AX = 196, AY = 612, PY0 = 136, PX1 = 884, UNIT = (AY - PY0) / VMAX;
const DATA = [30, 48, 38, 62, 45, 70], NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const BAND = 108, BW = 68, X0 = 232;
const SOFT = '#6f675d', BAR = '#c9d9e8', PICKED = '#e2711d';
const barX = (i) => X0 + i * BAND + (BAND - BW) / 2;
const barC = (i) => barX(i) + BW / 2;
const barTop = (i) => AY - DATA[i] * UNIT;
const TOPS = DATA.map((v, i) => [barC(i), barTop(i)]);
const PICK = [3, 4], PICK_T = 2.45;   // the frame at which the brushed bars hand over to their sticker layer
const BX0 = barX(3) - 18, BX1 = barX(4) + BW + 18, BY0 = 150, BY1 = AY - 8;
const TIP_AT = [TOPS[3][0], TOPS[3][1] - 8];

// uniform Catmull-Rom through the bar tops, sampled as one polyline (a d3.curveCatmullRom look)
function smooth(P) {
  const c = [P[0]];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    c.push([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2);
  }
  return bez(c, 10);
}
const LINE = smooth(TOPS);
// arc-length prefixes give the line a real drawing tip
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
// 18-unit dashes with 32-unit gaps: open enough that the 7.5-unit round caps do not close them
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
// tooltip body with its caret spliced into the bottom edge of the rounded rectangle
const TIP = (() => {
  const [x, y] = TIP_AT, by = y - 98, p = rectPts(x - 98, by, 196, 58, 16);
  return [...p.slice(0, 14), [x + 18, by + 58], [x, by + 78], [x - 18, by + 58], ...p.slice(14)];
})();
// the brush slides in from the left and stops over the two picked bars
const brushOff = (t) => -340 * (1 - ease((t - 2.05) / 0.4));

export const card = {
  title: 'D3', color: '#e2711d', sub: ['bring data to life', 'with SVG and canvas'], repo: 'd3/d3',
  w: 0.62, h: 0.48, anim: 20, artSpeed: 3,
  draw(g, w, h, a = 0) {
    const t = g.sketch ? 2.6 : Math.min(2.6, a), picked = t > PICK_T;
    g.rect(10, 10, w - 20, h - 20, 46, { fill: '#e2711d', lw: 7 });
    g.rect(52, 44, w - 104, h - 88, 26, { fill: '#fffdf5', lw: 6 });
    g.text("selectAll('rect')", 88, 96, { size: 30, font: 'mono', weight: 700, color: SOFT, align: 'left' });
    // the legend sits inside the plot, clear of the tooltip that pops out over the brushed bars
    g.rect(216, 148, 26, 26, 5, { fill: BAR, lw: 4, grain: false });
    g.text('data', 254, 162, { size: 28, font: 'mono', weight: 700, color: SOFT, align: 'left' });
    g.line([[340, 162], [382, 162]], { lw: 6, jit: 0.4 });
    g.text('trend', 394, 162, { size: 28, font: 'mono', weight: 700, color: SOFT, align: 'left' });
    // faint gridlines behind the bars; left out of the pencil stage so it stays airy
    for (const v of [20, 40, 60, 80]) g.line([[AX, AY - v * UNIT], [PX1 - 10, AY - v * UNIT]], { ink: '#e6dfd0', lw: 3, jit: 0.3, sketch: false });
    // the bars grow out of the baseline one after another
    DATA.forEach((v, i) => {
      if (picked && PICK.includes(i)) return;
      const hgt = v * UNIT * ease((t - (0.2 + i * 0.25)) / 0.45);
      if (hgt < 4) return;
      g.rect(barX(i), AY - hgt, BW, hgt, 8, { fill: BAR, lw: 6 });
    });
    g.line([[AX, PY0], [AX, AY], [PX1, AY]], { lw: 6, jit: 0.5 });
    for (const v of [0, 20, 40, 60, 80]) {
      const y = AY - v * UNIT;
      g.line([[AX - 16, y], [AX, y]], { lw: 5, jit: 0.3 });
      g.text(String(v), AX - 28, y + 1, { size: 28, font: 'mono', weight: 700, color: SOFT, align: 'right' });
    }
    NAMES.forEach((s, i) => g.text(s, barC(i), AY + 42, { size: 28, font: 'mono', weight: 700, color: picked && PICK.includes(i) ? '#b4540f' : SOFT }));
    g.sec('pick');   // the two brushed bars, lifted off the page with their values
    if (picked) for (const i of PICK) {
      const hgt = DATA[i] * UNIT;
      g.rect(barX(i), AY - hgt, BW, hgt, 8, { fill: PICKED, lw: 6 });
      g.text(String(DATA[i]), barC(i), AY - hgt + 64, { size: 34, weight: 800, color: '#ffffff' });
    }
    g.sec('trend');   // the smooth line through the bar tops, drawn on from left to right
    reveal(g, LINE, ease((t - 2.0) / 0.42), { lw: 7, jit: 0.5 });
    TOPS.forEach(([x, y], i) => {
      const k = on(t, 2.0 + 0.42 * i / 5, 0.12);
      if (k > 0.05) g.ell(x, y, 14 * k, 14 * k, { fill: '#ffffff', lw: 5, grain: false });
    });
    g.sec('brush');   // the selection band, with its two grips
    if (t > 2.0) {
      const off = brushOff(t), x0 = BX0 + off, x1 = BX1 + off;
      dashed(g, [[x0, BY0], [x1, BY0], [x1, BY1], [x0, BY1], [x0, BY0]], { lw: 5, jit: 0 });
      g.rect(x0 - 13, 330, 26, 96, 9, { fill: '#fffdf5', lw: 5, grain: false });
      g.rect(x1 - 13, 330, 26, 96, 9, { fill: '#fffdf5', lw: 5, grain: false });
    }
    g.sec('tip');   // the tooltip tag, caret on the tallest picked bar
    if (t > 2.5) {
      g.shape(TIP, { fill: INK, lw: 5, grain: false });
      g.text('Apr 62', TIP_AT[0], TIP_AT[1] - 69, { size: 32, font: 'mono', weight: 800, color: '#ffffff' });
    }
    g.sec();
  },
  parts: {
    pick: { z: 0.03, pivot: [barC(3), 560], anim: 20, delay: 0.1,
      motion: (a) => { const k = on(a, 2.5, 0.35); return { y: -9 * k + 2.5 * Math.sin(a * 2.6) * k, s: 1 + 0.025 * k, r: 0.008 * Math.sin(a * 2.1) * k }; } },
    trend: { z: 0.034, pivot: TOPS[2], anim: 20, delay: 0.14,
      motion: (a) => { const k = on(a, 2.5, 0.4); return { y: -4 * Math.sin(a * 2.3) * k, r: 0.005 * Math.sin(a * 1.7) * k }; } },
    brush: { z: 0.022, pivot: [BX0, 378], anim: 20, delay: 0.06,
      motion: (a) => ({ r: 0.012 * jolt(a, 2.45, 20, 5) }) },
    tip: { z: 0.04, pivot: [TIP_AT[0], TIP_AT[1] - 12], anim: 20, delay: 0.18,
      motion: (a) => ({ s: a < 2.5 ? 1 : 0.4 + 0.6 * ease((a - 2.5) / 0.1) + 0.06 * jolt(a, 2.6, 22, 6),
        y: -5 * Math.sin(a * 2.8) * on(a, 2.6, 0.4) }) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the scales the chart is made of; the highlight steps along and settles on the brush
      const y = h / 2, hi = a < 0.8 ? 0 : a < 1.9 ? 1 : 2;
      g.rect(6, 6, w - 12, h - 12, 34, { fill: '#2e2622', lw: 6 });
      let x = 34;
      [['x: scaleBand', 270], ['y: scaleLinear', 306], ['brush', 126]].forEach(([s, cw], i) => {
        g.rect(x, y - 32, cw, 64, 18, { fill: i === hi ? PICKED : '#463d37', ink: null, grain: false });
        g.text(s, x + cw / 2, y + 1, { size: 30, font: 'mono', weight: 700, color: '#ffffff' });
        x += cw + 16;
      });
      g.line([[800, y], [948, y]], { ink: '#6f675d', lw: 8, jit: 0.4 });
      g.rect(796 + 46 * ease((a - 1.9) / 0.5), y - 24, 62, 48, 10, { fill: PICKED, lw: 5, grain: false });
    } },
};
