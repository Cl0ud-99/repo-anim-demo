// Theme 'ui', slots 12-14: Open Props, Panda CSS, UnoCSS.
// Silhouette cards, like ui3.js: a painter's palette, a panda by a bamboo stalk, an atom whose electrons are utility
// classes. Same drawing language as ui.js (frame units, 1000 wide, y down). Original drawings, not brand marks.
// artSpeed 2: each card's key beat lands by artwork 1.5 s.
import { INK, ellPts, arcPts, rotPts, wavePts } from '../g.js';
import { ease, on, hop, jolt } from '../mo.js';
import { face, icon, bar, typeRuns } from './kit.js';

const pick = (a, times) => times.reduce((n, t) => n + (a >= t ? 1 : 0), 0);
const tap = (a, t) => on(a, t - 0.06, 0.06) * (1 - on(a, t + 0.06, 0.1));
const pop = (a, t) => Math.max(0.01, ease((a - t) / 0.18)) * (1 + 0.1 * jolt(a, t + 0.18, 20, 6));

// ---------- Open Props: a painter's palette whose paints are CSS variables. The brush dips --pink-5 and paints ----------
// a button; --radius-3 rounds it and --shadow-4 lifts it
const OP = '#7048e8', WOOD = '#e9c48a', DIP = 0.5, PAINT_AT = 0.78, ROUND = 0.95, SHADOW = 1.25;
const PAINTS = [['--blue-6', '#228be6', 330, 215], ['--red-5', '#fa5252', 500, 180], ['--pink-5', '#f06595', 670, 215],
  ['--yellow-4', '#ffd43b', 805, 330], ['--green-5', '#51cf66', 330, 490], ['--violet-5', '#845ef7', 790, 480]];
function palettePts(cx, cy, rx, ry, notch = Math.PI * 0.8) {
  const p = [];
  for (let i = 0; i < 72; i++) { const t = (i / 72) * Math.PI * 2, d = Math.abs(Math.atan2(Math.sin(t - notch), Math.cos(t - notch)));
    const k = 1 + 0.05 * Math.sin(2 * t + 0.6) - (d < 0.32 ? 0.26 * (1 - d / 0.32) ** 2 : 0);
    p.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]); }
  return p;
}
function brush(g, x, y, tip) {   // bristle tip at (x, y), handle up and to the right
  bar(g, [x + 64, y - 64], [x + 190, y - 190], 24, { fill: '#e8590c', lw: 6 });
  bar(g, [x + 34, y - 34], [x + 72, y - 72], 34, { fill: '#adb5bd', lw: 5 });
  g.shape(rotPts(ellPts(x + 20, y - 20, 32, 15, 24), x + 20, y - 20, -Math.PI / 4), { fill: tip, lw: 5 });
}
export const openprops = {
  title: 'Open Props', color: OP, sub: ['ready CSS variables', 'for design tokens'], repo: 'argyleink/open-props',
  w: 0.6, h: 0.46, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.shape(palettePts(500, 370, 430, 250), { fill: WOOD, lw: 7 });
    g.ell(205, 330, 46, 38, { fill: '#f6ecd9', lw: 6 });   // thumb hole
    PAINTS.forEach(([s, c, x, y], i) => {
      g.shape(ellPts(x, y, 48 + (i % 2) * 6, 38, 28, i), { fill: c, lw: 5 });
      g.text(s, x, y + 62, { size: 24, font: 'mono', weight: 700, color: '#6b4a1f' });
    });
    face(g, 560, 540, 44);

    g.sec('btn');            // the painted button: colour first, then the radius token, then the shadow token
    const rr = 6 + 38 * on(a, ROUND, 0.25), sh = on(a, SHADOW, 0.25);
    if (sh > 0.01) g.rect(400 + 14 * sh, 335 + 18 * sh, 240, 88, rr, { fill: '#b98a50', ink: null, sketch: false });
    g.rect(400, 335, 240, 88, rr, { fill: '#f06595', lw: 6 });
    g.text('Button', 520, 380, { size: 38, weight: 800, color: '#ffffff' });
    g.sec('brush'); brush(g, 670, 215, a >= DIP ? '#f06595' : '#5c3d1e');
    g.sec();
  },
  parts: {
    btn: { z: 0.02, pivot: [520, 423], anim: 12, motion: (a) => ({ vis: a > PAINT_AT, s: pop(a, PAINT_AT) + 0.08 * jolt(a, ROUND, 20, 6) + 0.06 * jolt(a, SHADOW, 20, 6), y: -10 * on(a, SHADOW, 0.25) }) },
    brush: { z: 0.034, pivot: [670, 215], anim: 12, delay: 0.15, motion: (a) => {   // enter, dip, paint the button, step aside
      const k = on(a, 0.1, 0.35), mv = on(a, 0.6, 0.2), out = on(a, 1.15, 0.3), wig = on(a, 0.78, 0.08) * (1 - on(a, 1.0, 0.1));
      return { x: 120 * (1 - k) - 150 * mv + 30 * Math.sin(a * 14) * wig + 200 * out, y: -100 * (1 - k) + 10 * tap(a, DIP) + 165 * mv - 120 * out, r: 0.15 * wig * Math.sin(a * 14) }; } },
  },
  front: { w: 0.58, h: 0.08, dz: 0.065, anim: 12,
    draw(g, w, h, a = 0) {   // the tokens light up as they are applied
      const y = h / 2; let x = 130;
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#f3f0ff', lw: 6 });
      g.text('var(', 40, y + 2, { size: 32, font: 'mono', weight: 700, align: 'left', color: '#5f3dc4' });
      [['--pink-5', PAINT_AT], ['--radius-3', ROUND], ['--shadow-4', SHADOW]].forEach(([s, t]) => { const lit = a >= t, wd = s.length * 18 + 40;
        g.rect(x, y - 30, wd, 60, 30, { fill: lit ? OP : '#ffffff', lw: 5 });
        g.text(s, x + wd / 2, y + 2, { size: 28, font: 'mono', weight: 700, color: lit ? '#ffffff' : '#5f3dc4' }); x += wd + 16; });
      g.text(')', x + 4, y + 2, { size: 32, font: 'mono', weight: 700, align: 'left', color: '#5f3dc4' });
    } },
};

// ---------- Panda CSS: a panda holds a clipboard of styles. A token typo gets a red squiggle at once, the fix ----------
// turns it blue with a check, then a 0 kB runtime badge pops on the bamboo
const BAMBOO = '#2b8a3e', BLK = '#2a2420', FUR = '#fbfaf6', ERR = 0.35, FIX = 0.95, ZERO = 1.25;
export const pandacss = {
  title: 'Panda CSS', color: BAMBOO, sub: ['type-safe styles', 'with zero runtime'], repo: 'chakra-ui/panda',
  w: 0.56, h: 0.5, artSpeed: 2,
  draw(g, w, h, a = 0) {
    for (let i = 0; i < 5; i++) g.rect(822, 96 + i * 128, 54, 124, 14, { fill: '#69db7c', lw: 6 });   // bamboo stalk
    g.shape(rotPts(ellPts(916, 170, 62, 18, 24), 916, 170, -0.5), { fill: '#40c057', lw: 5 });
    g.shape(rotPts(ellPts(782, 360, 58, 17, 24), 782, 360, 0.5), { fill: '#40c057', lw: 5 });
    g.ell(470, 540, 230, 190, { fill: FUR, lw: 7 });
    for (const s of [-1, 1]) g.shape(rotPts(ellPts(470 + s * 190, 470, 66, 110, 28), 470 + s * 190, 470, -s * 0.5), { fill: BLK, lw: 6 });
    for (const s of [-1, 1]) { g.ell(470 + s * 120, 696, 84, 50, { fill: BLK, lw: 6 }); g.ell(470 + s * 120, 690, 30, 20, { fill: '#f3a5b6', ink: null }); }

    g.sec('head');           // the panda's head: worried 'o' while the typo stands, a smile once it is fixed
    const ok = a >= FIX;
    for (const s of [-1, 1]) g.ell(470 + s * 150, 120, 58, 55, { fill: BLK, lw: 6 });
    g.ell(470, 250, 200, 165, { fill: FUR, lw: 7 });
    for (const s of [-1, 1]) { const ex = 470 + s * 72, ey = 240;
      g.shape(rotPts(ellPts(ex, ey + 6, 50, 36, 28), ex, ey + 6, s * 0.55), { fill: BLK, lw: 4 });
      g.ell(ex + s * 4, ey, 15, 15, { fill: '#ffffff', ink: null, grain: false });
      g.ell(ex + s * 6, ey + 2, 7, 8, { fill: BLK, ink: null, grain: false });
      g.ell(470 + s * 120, 305, 24, 14, { fill: '#f59a8a', ink: null }); }
    g.ell(470, 300, 24, 16, { fill: BLK, lw: 3 });
    if (ok) g.line(arcPts(470, 300, 36, 34, 0.5, Math.PI - 0.5, 12), { lw: 5 });
    else g.ell(470, 350, 14, 18, { fill: '#3b1530', lw: 3, grain: false });
    g.sec('board');          // the clipboard of styles, held by both paws
    g.rect(250, 430, 440, 230, 22, { fill: '#ffffff', lw: 6 });
    g.rect(410, 414, 120, 36, 10, { fill: '#adb5bd', lw: 5 });
    g.text('css({', 280, 488, { size: 30, font: 'mono', weight: 700, align: 'left', color: '#495057' });
    g.text('color:', 312, 545, { size: 30, font: 'mono', weight: 700, align: 'left', color: '#495057' });
    g.text(ok ? `'blue.500'` : `'blue.5000'`, 432, 545, { size: 30, font: 'mono', weight: 700, align: 'left', color: ok ? '#1c7ed6' : '#e03131' });
    if (!ok && a >= ERR) g.line(wavePts(432, 632, 570, 5, 6), { lw: 4, ink: '#e03131', sketch: false });
    if (ok) icon(g, 'check', 650, 545, 0.36, '#2f9e44', 6);
    g.text('})', 280, 605, { size: 30, font: 'mono', weight: 700, align: 'left', color: '#495057' });
    for (const s of [-1, 1]) g.ell(470 + s * 225, 560, 44, 40, { fill: BLK, lw: 5 });
    g.sec('err');            // the type error, shown the moment the typo is made
    g.shape([[520, 522], [500, 468], [550, 470]], { fill: '#fa5252', lw: 4 });
    g.rect(470, 400, 290, 72, 18, { fill: '#fa5252', lw: 5 });
    g.text('not a token', 615, 437, { size: 30, weight: 800, color: '#ffffff' });
    g.sec('zero');           // 0 kB runtime, hung on the bamboo
    g.line([[848, 140], [848, 172]], { lw: 4 });
    g.ell(848, 250, 78, 78, { fill: '#fcc419', lw: 6 });
    g.text('0 kB', 848, 238, { size: 40, weight: 800 });
    g.text('runtime', 848, 280, { size: 24, weight: 800, color: '#5c3d1e' });
    g.sec();
  },
  parts: {
    head: { z: 0.014, pivot: [470, 400], anim: 12, motion: (a) => ({ r: 0.05 * Math.sin(a * 1.2) * on(a) - 0.06 * jolt(a, FIX, 16, 6) }) },
    board: { z: 0.022, pivot: [470, 660], anim: 12, delay: 0.08, motion: (a) => ({ s: 1 + 0.05 * jolt(a, FIX, 20, 6), y: -4 * Math.sin(a * 1.4) * on(a, 1.3) }) },
    err: { z: 0.032, pivot: [520, 522], motion: (a) => ({ vis: a > ERR + 0.05 && a < FIX, s: pop(a, ERR + 0.05), x: 4 * jolt(a, ERR + 0.2, 26, 5) }) },
    zero: { z: 0.028, pivot: [848, 172], delay: 0.15, motion: (a) => ({ vis: a > ZERO, s: pop(a, ZERO), r: 0.08 * Math.sin(a * 1.3) * on(a, ZERO + 0.3) }) },
  },
  front: { w: 0.54, h: 0.08, dz: 0.065, anim: 12,
    draw(g, w, h, a = 0) {   // styled-system helpers, and the type check that fails on the typo and passes on the fix
      const y = h / 2, ok = a >= FIX, bad = a >= ERR && !ok; let x = 40;
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#ebfbee', lw: 6 });
      ['css()', 'cva()', 'tokens'].forEach((s) => { const wd = s.length * 18 + 40;
        g.rect(x, y - 30, wd, 60, 30, { fill: '#ffffff', lw: 4 });
        g.text(s, x + wd / 2, y + 2, { size: 30, font: 'mono', weight: 700, color: '#2b8a3e' }); x += wd + 16; });
      g.rect(700, y - 32, 256, 64, 32, { fill: ok ? '#40c057' : bad ? '#fa5252' : '#dee2e6', lw: 5 });
      g.text(ok ? 'types ok' : bad ? 'type error' : 'types', 828, y + 2, { size: 30, weight: 800, color: ok || bad ? '#ffffff' : '#495057' });
    } },
};

// ---------- UnoCSS: an atom. Type a utility class and it appears on the spot as an electron, ----------
// on demand; a lightning bolt marks it instant
const UNO = '#3b4a5a', C0 = [500, 370], ORX = 340, ORY = 110, TYPE0 = 0.1, CPS = 20, BOLT = 1.4;
const RUNS = [['class="', '#64748b'], ['p-4', '#db2777'], [' flex', '#7c3aed'], [' text-xl', '#0891b2'], ['"', '#64748b']];
// [class, orbit tilt, start angle, colour, chars typed when the class is complete]
const ELEC = [['p-4', 0, 0.3, '#f472b6', 10], ['flex', Math.PI / 3, 2.4, '#a78bfa', 15], ['text-xl', -Math.PI / 3, 4.4, '#22d3ee', 23]]
  .map(([s, tilt, t0, c, n]) => ({ s, tilt, t0, c, at: TYPE0 + n / CPS }));
const orbit = (tilt, t) => { const x = ORX * Math.cos(t), y = ORY * Math.sin(t), c = Math.cos(tilt), s = Math.sin(tilt);
  return [C0[0] + x * c - y * s, C0[1] + x * s + y * c]; };
export const unocss = {
  title: 'UnoCSS', color: UNO, sub: ['an instant, on-demand', 'atomic CSS engine'], repo: 'unocss/unocss',
  w: 0.6, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    for (const e of ELEC) g.shape(rotPts(ellPts(C0[0], C0[1], ORX, ORY, 64), C0[0], C0[1], e.tilt), { fill: null, ink: '#64748b', lw: 6, grain: false });

    g.sec('core');           // the nucleus is a character; it bounces each time a class lands
    g.ell(C0[0], C0[1], 100, 100, { fill: '#cbd5e1', lw: 7 });
    face(g, C0[0], C0[1] + 6, 84);
    ELEC.forEach((e, i) => {
      g.sec(`e${i}`);         // one electron per class, drawn at its start angle; the motion carries it round the orbit
      const [x, y] = orbit(e.tilt, e.t0), wd = e.s.length * 19 + 44;
      g.rect(x - wd / 2, y - 30, wd, 60, 30, { fill: e.c, lw: 5 });
      g.text(e.s, x, y + 2, { size: 30, font: 'mono', weight: 800, color: '#1e1b2e' });
    });
    g.sec('bolt');           // instant
    g.shape([[868, 20], [800, 130], [846, 130], [812, 220], [910, 96], [860, 96], [900, 20]], { fill: '#facc15', lw: 6 });
    g.rect(720, 226, 200, 56, 28, { fill: '#ffffff', lw: 5 });
    g.text('instant', 820, 255, { size: 30, weight: 800, color: UNO });
    g.sec();
  },
  parts: {
    core: { z: 0.016, pivot: [C0[0], C0[1] + 100], motion: (a) => ({ s: 1 + 0.08 * ELEC.reduce((n, e) => n + jolt(a, e.at, 20, 6), 0), y: -8 * hop(a, 2) * on(a, 1.6) }) },
    ...Object.fromEntries(ELEC.map((e, i) => [`e${i}`, { z: 0.026 + 0.003 * i, pivot: orbit(e.tilt, e.t0), motion: (a) => {
      const [x0, y0] = orbit(e.tilt, e.t0), [x, y] = orbit(e.tilt, e.t0 + 0.9 * Math.max(0, a - e.at));
      return { vis: a > e.at, s: pop(a, e.at), x: x - x0, y: y - y0 }; } }])),
    bolt: { z: 0.032, pivot: [850, 220], motion: (a) => ({ vis: a > BOLT, s: pop(a, BOLT), r: 0.05 * Math.sin(a * 1.6) * on(a, BOLT + 0.3) }) },
  },
  front: { w: 0.58, h: 0.08, dz: 0.065, anim: 16,
    draw(g, w, h, a = 0) {   // the class attribute is typed out; the rule count follows the classes as they complete
      const y = h / 2, n = Math.max(0, Math.floor((a - TYPE0) * CPS));
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#f1f5f9', lw: 6 });
      const x = typeRuns(g, RUNS, n, 46, y + 2, { size: 32 });
      if (n < 24 && Math.floor(a * 4) % 2 === 0) g.rect(x + 2, y - 22, 5, 44, 2, { fill: INK, ink: null });
      const k = pick(a, ELEC.map((e) => e.at));
      g.text(`${k} rule${k === 1 ? '' : 's'}`, 960, y + 2, { size: 30, weight: 800, align: 'right', color: UNO });
    } },
};
