// Theme 'design', slot 9 and slots 13-15: Fabric.js, Onlook, chroma.js, SVGO.
// Silhouette cards, as in design2.js / design3.js: each base is a figure (an embroidery hoop, an owl, a paint
// palette, a screw press) instead of one big rounded panel, and sticker() cuts along it. Same drawing language as
// design.js (frame units, 1000 wide, y down). Original drawings, not brand marks.
// artSpeed 2: each card's key beat lands by artwork 1.5 s. Content that must read stays above y ~560.
import { INK, starPts, heartPts, ellPts, rotPts } from '../g.js';
import { ease, on, jolt } from '../mo.js';
import { face, pointer, typeRuns, dashLine, bar } from './kit.js';

const pops = (a, times, f = 20, d = 6) => times.reduce((n, t) => n + jolt(a, t, f, d), 0);
const popK = (a, t) => Math.max(0, ease((a - t) / 0.15)) * (1 + 0.12 * jolt(a, t + 0.15, 20, 6));
const closed = (pts) => [...pts, pts[0]];
const lerp2 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
// eased track through [time, point] keys (times strictly increasing)
function track(keys, a) {
  if (a <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) { const [t0, p] = keys[i], [t1, q] = keys[i + 1]; if (a <= t1) return lerp2(p, q, ease((a - t0) / (t1 - t0))); }
  return keys[keys.length - 1][1];
}

// ---------- Fabric.js: an embroidery hoop is the canvas. The pointer takes the star patch's corner handle and ----------
// scales it up, then its rotate handle and turns it; the object's JSON follows on the front strip
const FB = '#2f6fd6', WOOD = '#d9a066', CLOTH = '#f6f0e4', SEL = '#3b82f6';
const FO = [600, 300], FT = 120, MTR = 52, SC = [0.3, 0.45], RT = [0.95, 0.4];
const fScale = (a) => 0.72 + 0.28 * ease((a - SC[0]) / SC[1]);
const fTurn = (a) => (Math.PI / 6) * ease((a - RT[0]) / RT[1]);
const F_TIP0 = [FO[0] + FT * 0.72, FO[1] + FT * 0.72];
function fabHand(a) {
  const s = fScale(a), th = fTurn(a), R = FT + MTR;
  const corner = [FO[0] + FT * s, FO[1] + FT * s], top = [FO[0] + R * Math.sin(th), FO[1] - R * Math.cos(th)];
  const p = lerp2(corner, top, ease((a - 0.8) / 0.14)), away = 1 - on(a, 0.02, 0.22) + ease((a - 1.55) / 0.3);
  return { x: p[0] + 130 * away - F_TIP0[0], y: p[1] + 90 * away - F_TIP0[1] };
}
export const fabricjs = {
  title: 'Fabric.js', color: FB, sub: ['an object model', 'for HTML canvas'], repo: 'fabricjs/fabric.js',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.rect(440, 18, 60, 52, 12, { fill: '#b8bcc4', lw: 6 });   // tension screw
    g.ell(470, 44, 14, 14, { fill: '#8a8f99', lw: 4 });
    g.ell(470, 340, 300, 280, { fill: WOOD, lw: 7 });
    g.ell(470, 340, 270, 250, { fill: '#c98a4f', lw: 4 });
    g.ell(470, 340, 256, 236, { fill: CLOTH, lw: 5 });
    g.clip(ellPts(470, 340, 250, 230, 48), () => {   // the weave
      for (let x = 236; x < 720; x += 34) g.line([[x, 100], [x, 580]], { ink: '#e6dccb', lw: 3, jit: 0.4, sketch: false });
      for (let y = 124; y < 580; y += 34) g.line([[214, y], [726, y]], { ink: '#e6dccb', lw: 3, jit: 0.4, sketch: false });
    });
    // objects already on the canvas: a stitched heart and a circle
    g.shape(heartPts(370, 400, 90), { fill: '#f07aa0', lw: 6 });
    dashLine(g, closed(heartPts(370, 400, 70)), { ink: '#ffffff', lw: 4, jit: 0.3 }, 10, 10);
    g.ell(340, 225, 56, 56, { fill: '#6be3a1', lw: 6 });
    g.ell(322, 206, 14, 10, { fill: '#c8f5dc', ink: null });

    g.sec('obj');            // the active object with its controls (corner and middle handles, rotate handle on top)
    const [ox, oy] = FO;
    g.shape(starPts(ox, oy, 108, 50, 5), { fill: '#ffd23f', lw: 6 });
    dashLine(g, closed(starPts(ox, oy, 90, 41, 5)), { ink: '#c98a00', lw: 4, jit: 0.3 }, 10, 9);
    face(g, ox, oy + 10, 40);
    g.rect(ox - FT, oy - FT, 2 * FT, 2 * FT, 2, { fill: null, ink: SEL, lw: 3, grain: false });
    g.line([[ox, oy - FT], [ox, oy - FT - MTR]], { ink: SEL, lw: 3 });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) g.rect(ox + sx * FT - 10, oy + sy * FT - 10, 20, 20, 3, { fill: '#ffffff', ink: SEL, lw: 3, grain: false });
    g.ell(ox, oy - FT - MTR, 12, 12, { fill: '#ffffff', ink: SEL, lw: 3, grain: false });
    g.sec('cushion');        // a tomato pincushion keeps watch
    g.ell(150, 480, 96, 80, { fill: '#e5484d', lw: 7 });
    for (const x of [110, 150, 190]) g.line([[x, 406], [x + (x - 150) * 0.3, 554]], { lw: 3, ink: '#b3262c' });
    g.shape(starPts(150, 404, 40, 16, 5), { fill: '#5fae4a', lw: 4 });
    for (const [x0, y0, x1, y1, c] of [[96, 440, 60, 380, '#ffd23f'], [204, 436, 246, 382, '#6be3a1']]) { g.line([[x0, y0], [x1, y1]], { lw: 4, ink: '#868e96' }); g.ell(x1, y1, 12, 12, { fill: c, lw: 4, grain: false }); }
    face(g, 150, 494, 54);
    g.sec('hand');
    pointer(g, F_TIP0[0], F_TIP0[1], 1.3);
    g.sec();
  },
  parts: {
    obj: { z: 0.026, pivot: FO, motion: (a) => ({ s: fScale(a), r: fTurn(a) + 0.04 * jolt(a, RT[0] + RT[1], 18, 6) }) },
    cushion: { z: 0.032, pivot: [150, 540], motion: (a) => ({ s: 1 + 0.08 * pops(a, [SC[0] + SC[1], RT[0] + RT[1]]), r: 0.05 * Math.sin(a * 1.6) * on(a) }) },
    hand: { z: 0.044, pivot: F_TIP0, motion: fabHand },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the object's JSON: the field being edited lights up
      const y = h / 2, s = fScale(a), deg = Math.round(fTurn(a) * 180 / Math.PI);
      const act = a >= RT[0] - 0.1 ? 1 : a >= SC[0] - 0.05 ? 0 : -1;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#14325c', lw: 6 });
      g.text('toJSON()', 40, y, { size: 32, font: 'mono', weight: 700, color: '#9cc6ff', align: 'left' });
      [`scaleX ${s.toFixed(2)}`, `angle ${deg}`].forEach((t, i) => { const x = 250 + i * 280, lit = i === act;
        g.rect(x, y - 32, 260, 64, 16, { fill: lit ? '#fff4d6' : '#24497a', lw: 4, grain: false });
        g.text(t, x + 130, y + 2, { size: 30, font: 'mono', weight: 700, color: lit ? '#7a4a12' : '#ffffff' }); });
      g.text('3 objects', 960, y + 2, { size: 30, font: 'mono', weight: 700, color: '#9cc6ff', align: 'right' });
    } },
};

// ---------- Onlook: an owl looks on while the pointer edits a live React page: select the heading, pick pink ----------
// from the colour panel, then drag the button wider. The front strip shows the code it writes
const OL = '#6d4fe0', OWL = '#9c7656', BELLY = '#ecd6b3', PINK = '#e8467c', SELC = '#3b82f6';
const HEAD = [660, 220], BTN = [660, 440], BW0 = 200, BW1 = 300, PICK_T = 0.72, SEL1 = 0.3, SEL2 = 1.0, GROW = [1.08, 0.35];
const btnW = (a) => BW0 + (BW1 - BW0) * ease((a - GROW[0]) / GROW[1]);
const EDGE = (bw) => [BTN[0] + bw / 2 + 12, BTN[1]];
const O_KEYS = [[0, [800, 540]], [0.25, [700, 236]], [0.5, [700, 236]], [0.66, [875, 300]], [0.84, [875, 300]], [1.0, EDGE(BW0)],
  [GROW[0], EDGE(BW0)], [GROW[0] + GROW[1], EDGE(BW1)], [1.6, EDGE(BW1)], [1.9, [920, 560]]];
const O_TIP0 = O_KEYS[1][1];
function selTag(g, x, y, s) { g.rect(x, y, 22 + s.length * 15, 34, 8, { fill: SELC, ink: null, grain: false }); g.text(s, x + 11 + s.length * 7.5, y + 18, { size: 22, font: 'mono', weight: 800, color: '#ffffff' }); }
export const onlook = {
  title: 'Onlook', color: OL, sub: ['a visual editor', 'for React apps'], repo: 'onlook-dev/onlook',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    // the owl
    for (const s of [-1, 1]) { const X = (x) => 195 + s * (x - 195);
      g.shape([[X(80), 250], [X(92), 118], [X(170), 215]], { fill: OWL, lw: 6 }); }
    g.ell(195, 400, 150, 200, { fill: OWL, lw: 7 });
    for (const x of [62, 328]) g.ell(x, 440, 46, 118, { fill: '#7d5c42', lw: 6 });
    g.ell(195, 470, 96, 118, { fill: BELLY, lw: 5 });
    for (const [x, y] of [[160, 440], [230, 440], [195, 480], [160, 520], [230, 520]]) g.line([[x - 16, y - 8], [x, y + 6], [x + 16, y - 8]], { lw: 3, ink: '#b89a72' });
    for (const x of [150, 240]) g.ell(x, 290, 58, 58, { fill: '#ffffff', lw: 6 });
    g.shape([[178, 332], [212, 332], [195, 368]], { fill: '#f2b134', lw: 4 });
    // the browser window with the app running in it
    g.rect(370, 70, 590, 500, 26, { fill: '#ffffff', lw: 7 });
    g.rect(370, 70, 590, 60, 26, { fill: '#ece8ff', lw: 6 });
    ['#ff6b6b', '#ffd23f', '#6be3a1'].forEach((c, i) => g.ell(406 + i * 30, 100, 9, 9, { fill: c, lw: 3, grain: false }));
    g.rect(520, 84, 300, 32, 16, { fill: '#ffffff', lw: 3, grain: false });
    g.text('localhost:3000', 670, 101, { size: 22, font: 'mono', color: '#8a7a98' });
    g.rect(560, 292, 200, 16, 8, { fill: '#d9d4ea', ink: null, grain: false });
    g.rect(580, 322, 160, 16, 8, { fill: '#d9d4ea', ink: null, grain: false });

    g.sec('eyes');           // pupils follow the pointer
    for (const x of [150, 240]) { g.ell(x, 292, 24, 26, { fill: INK, ink: null, grain: false }); g.ell(x + 8, 282, 7, 7, { fill: '#ffffff', ink: null, grain: false }); }
    g.sec('page');           // the live page: heading, button, the selection outline and the colour panel
    const picked = a >= PICK_T, bw = btnW(a);
    g.text('Hello', HEAD[0], HEAD[1], { size: 76, weight: 800, color: picked ? PINK : INK });
    g.rect(BTN[0] - bw / 2, BTN[1] - 40, bw, 80, 40, { fill: OL, lw: 6 });
    g.text('Sign up', BTN[0], BTN[1] + 2, { size: 38, weight: 800, color: '#ffffff' });
    if (a >= SEL1 && a < SEL2) { g.rect(HEAD[0] - 128, HEAD[1] - 50, 256, 100, 6, { fill: null, ink: SELC, lw: 4, grain: false }); selTag(g, HEAD[0] - 128, HEAD[1] - 86, 'h1'); }
    else if (a >= SEL2) {
      g.rect(BTN[0] - bw / 2 - 12, BTN[1] - 52, bw + 24, 104, 8, { fill: null, ink: SELC, lw: 4, grain: false });
      g.rect(BTN[0] + bw / 2 + 4, BTN[1] - 18, 16, 36, 4, { fill: '#ffffff', ink: SELC, lw: 3, grain: false });
      selTag(g, BTN[0] - bw / 2 - 12, BTN[1] - 88, 'button');
    }
    if (a >= 0.45 && a < SEL2) {
      g.rect(800, 262, 150, 76, 20, { fill: '#ffffff', lw: 5 });
      [INK, PINK, '#22a06b'].forEach((c, i) => g.ell(838 + i * 37, 300, 14, 14, { fill: c, lw: 3, grain: false }));
      if (picked) g.ell(875, 300, 22, 22, { fill: null, ink: SELC, lw: 4, grain: false });
    }
    g.sec('hand');
    pointer(g, O_TIP0[0], O_TIP0[1], 1.3);
    g.sec();
  },
  parts: {
    eyes: { z: 0.02, pivot: [195, 290], motion: (a) => { const p = track(O_KEYS, a), dx = p[0] - 195, dy = p[1] - 290, n = Math.hypot(dx, dy) || 1;
      return { x: 14 * dx / n, y: 14 * dy / n }; } },
    page: { z: 0.026, pivot: [660, 330], anim: 20, motion: (a) => ({ s: 1 + 0.03 * pops(a, [PICK_T, GROW[0] + GROW[1]], 16, 6) }) },
    hand: { z: 0.044, pivot: O_TIP0, motion: (a) => { const p = track(O_KEYS, a); return { x: p[0] - O_TIP0[0], y: p[1] - O_TIP0[1] }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the source it writes back; the new class lights yellow
      const y = h / 2, st = a < PICK_T ? 0 : a < GROW[0] ? 1 : 2, saved = a >= GROW[0] + GROW[1] + 0.1;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#1e1838', lw: 6 });
      g.text('App.tsx', 40, y, { size: 28, font: 'mono', weight: 700, color: '#b7a8ff', align: 'left' });
      const runs = [
        [['<h1 ', '#f4a8d0'], ['className="', '#ffffff'], ['text-4xl', '#a8e4d4'], ['">', '#ffffff']],
        [['<h1 ', '#f4a8d0'], ['className="', '#ffffff'], ['text-4xl ', '#a8e4d4'], ['text-pink', '#ffd23f'], ['">', '#ffffff']],
        [['<button ', '#f4a8d0'], ['className="', '#ffffff'], ['w-72', '#ffd23f'], ['">', '#ffffff']],
      ][st];
      typeRuns(g, runs, 99, 190, y, { size: 28 });
      g.rect(830, y - 30, 130, 60, 30, { fill: saved ? '#59a14f' : '#3a3260', lw: 4, grain: false });
      g.text(saved ? 'saved' : 'live', 895, y + 2, { size: 28, weight: 800, color: '#ffffff' });
    } },
};

// ---------- chroma.js: a paint palette. A brush carries yellow across to slate, one dab per step of the scale; ----------
// the hex readout follows. Colours are chroma.scale(['#fafa6e', '#2a4858']).mode('lch').colors(6)
const CR = '#d4552a', CHEX = ['#fafa6e', '#9cdf7c', '#4abd8c', '#00968e', '#106e7c', '#2a4858'];
const DAB = CHEX.map((_, i) => [210 + i * 118, 300 - 70 * Math.sin(Math.PI * i / 5)]);
const DAB_T = [0, 0.35, 0.55, 0.75, 0.95, 1.2];
const cur = (a) => { let n = 0; for (let i = 1; i < 6; i++) if (a >= DAB_T[i]) n = i; return n; };
const B_KEYS = [[0, DAB[0]], [0.2, DAB[0]], [0.35, DAB[1]], [0.42, DAB[1]], [0.55, DAB[2]], [0.62, DAB[2]], [0.75, DAB[3]], [0.82, DAB[3]],
  [0.95, DAB[4]], [1.02, DAB[4]], [1.2, DAB[5]], [1.6, DAB[5]], [1.9, [DAB[5][0] + 40, DAB[5][1] - 60]]];
const PALETTE = [[110, 330], [170, 190], [330, 112], [520, 96], [720, 130], [870, 230], [905, 370], [850, 480], [720, 520], [610, 500],
  [560, 540], [520, 600], [400, 630], [230, 600], [130, 490]];
function splat(g, [x, y], r, c) {
  g.ell(x, y, r, r * 0.9, { fill: c, lw: 5 });
  g.ell(x + r * 0.7, y + r * 0.6, r * 0.28, r * 0.26, { fill: c, lw: 4 });
  g.ell(x - r * 0.3, y - r * 0.35, r * 0.22, r * 0.14, { fill: '#ffffff', ink: null, grain: false, sketch: false });
}
export const chromajs = {
  title: 'chroma.js', color: CR, sub: ['colour scales and', 'conversions'], repo: 'gka/chroma.js',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.shape(PALETTE, { fill: '#e2b583', lw: 7 });
    for (const [y, x0, x1] of [[180, 300, 520], [430, 700, 840], [560, 260, 420]]) g.line([[x0, y], [(x0 + x1) / 2, y - 10], [x1, y]], { lw: 3, ink: '#c4945e' });
    g.ell(650, 440, 42, 32, { fill: '#f2e6cf', lw: 5 });   // thumb hole
    face(g, 330, 480, 56);
    splat(g, DAB[0], 60, CHEX[0]); splat(g, DAB[5], 60, CHEX[5]);

    g.sec('dabs');           // the in-between steps, one dab each
    for (let i = 1; i < 5; i++) { const k = popK(a, DAB_T[i]); if (k > 0.01) splat(g, DAB[i], 46 * k, CHEX[i]); }
    g.sec('tag');            // hex readout of the last colour laid down
    const c = cur(a);
    g.rect(380, 20, 250, 82, 24, { fill: '#ffffff', lw: 6 });
    g.ell(424, 61, 22, 22, { fill: CHEX[c], lw: 4, grain: false });
    g.text(CHEX[c], 540, 63, { size: 34, font: 'mono', weight: 800, color: '#3b302a' });
    g.sec('brush');          // drawn with its tip on the first colour
    const [x, y] = DAB[0], th = Math.atan2(-250, 170) + Math.PI / 2;
    bar(g, [x + 60, y - 84], [x + 170, y - 250], 26, { fill: '#e85d3f', lw: 5 });
    bar(g, [x + 28, y - 40], [x + 62, y - 88], 32, { fill: '#c0c4cc', lw: 5 });
    g.shape(rotPts(ellPts(x + 14, y - 22, 17, 30, 22), x + 14, y - 22, th), { fill: CHEX[c], lw: 5 });
    g.sec();
  },
  parts: {
    dabs: { z: 0.02, pivot: [500, 300], anim: 20, motion: () => ({}) },
    tag: { z: 0.03, pivot: [505, 102], anim: 20, motion: (a) => ({ s: 1 + 0.08 * pops(a, DAB_T.slice(1)), r: 0.03 * Math.sin(a * 1.3) * on(a) }) },
    brush: { z: 0.04, pivot: DAB[0], anim: 20, motion: (a) => { const p = track(B_KEYS, a);
      return { x: p[0] - DAB[0][0], y: p[1] - DAB[0][1] + 6 * pops(a, DAB_T.slice(1), 18, 7), r: 0.05 * Math.sin(a * 2) * on(a) }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the scale as swatches; each lights when its dab lands, the ring marks the newest
      const y = h / 2, c = cur(a);
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#2a2430', lw: 6 });
      g.text(".mode('lch')", 40, y, { size: 28, font: 'mono', weight: 700, color: '#ffd7a8', align: 'left' });
      CHEX.forEach((col, i) => { const x = 290 + i * 62, lit = i === 0 || a >= DAB_T[i];
        g.rect(x, y - 28, 56, 56, 10, { fill: lit ? col : '#4a4250', lw: 4, grain: false }); });
      g.rect(284 + c * 62, y - 34, 68, 68, 14, { fill: null, ink: '#ffffff', lw: 4, grain: false });
      g.text('.colors(6)', 960, y + 2, { size: 28, font: 'mono', weight: 700, color: '#ffd7a8', align: 'right' });
    } },
};

// ---------- SVGO: a screw press. The wheel turns, the plate comes down on a puffy SVG file, junk markup ----------
// squirts out of the sides and the file comes out a quarter of the size, with the same heart drawn on it
const SV = '#2f8f6f', IRON = '#7b8794', DARK = '#4b5563';
const DROP = 150, SHR = 0.62, FILE0 = [500, 590];
const press = (a) => ease((a - 0.3) / 0.5) * (1 - 0.35 * ease((a - 1.25) / 0.3));
const fileS = (a) => 1 - (1 - SHR) * ease((a - 0.35) / 0.45);
const kb = (a) => 24.1 - (24.1 - 6.3) * ease((a - 0.35) / 0.6);
const BITS = [['<metadata>', -1, 0.45], ['<!-- -->', 1, 0.55], ['xmlns:inkscape', -1, 0.67], ['id="g1042"', 1, 0.78]];
export const svgo = {
  title: 'SVGO', color: SV, sub: ['shrinks SVG files', 'without losing looks'], repo: 'svg/svgo',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.rect(110, 588, 780, 70, 18, { fill: DARK, lw: 7 });
    for (const x of [150, 794]) g.rect(x, 110, 56, 490, 14, { fill: IRON, lw: 6 });
    g.rect(110, 70, 780, 80, 22, { fill: IRON, lw: 7 });
    for (const x of [140, 860]) g.ell(x, 110, 10, 10, { fill: DARK, ink: null, grain: false });
    g.text('svgo', 290, 112, { size: 44, weight: 800, color: '#ffffff' });

    g.sec('file');           // the SVG file is the character
    g.shape([[360, 236], [580, 236], [640, 296], [640, 590], [360, 590]], { fill: '#ffffff', lw: 7 });
    g.shape([[580, 236], [580, 296], [640, 296]], { fill: '#e5e7eb', lw: 5 });
    g.rect(384, 254, 92, 38, 10, { fill: SV, lw: 4, grain: false });
    g.text('SVG', 430, 274, { size: 26, weight: 800, color: '#ffffff' });
    g.shape(heartPts(500, 372, 74), { fill: '#e5484d', lw: 6 });
    face(g, 500, 500, 52);
    g.sec('plate');          // screw, wheel and pressing plate travel down together
    const kn = 500 + 104 * Math.cos(a * 5 * press(a) + 0.4);
    g.rect(482, 30, 36, 170, 8, { fill: '#c0c4cc', lw: 5 });
    for (let y = 46; y < 196; y += 22) g.line([[484, y + 10], [516, y]], { lw: 3, ink: '#8a8f99' });
    g.ell(500, 30, 112, 24, { fill: '#e5484d', lw: 6 });
    g.ell(kn, 30, 14, 14, { fill: '#ffd23f', lw: 4, grain: false });
    g.rect(250, 196, 500, 32, 12, { fill: '#9aa5b1', lw: 6 });
    g.sec('bits');           // stripped markup squirts out of the sides
    for (const [s, dir, t0] of BITS) { const u = a - t0; if (u <= 0 || u > 0.9) continue;
      const k = 1 - ease((u - 0.6) / 0.3), wd = (24 + s.length * 14.4) * k, x = 500 + dir * (130 + 260 * u), y = 470 - 260 * u + 300 * u * u;
      if (k < 0.1) continue;
      g.rect(x - wd / 2, y - 20 * k, wd, 40 * k, 12 * k, { fill: '#fff1c2', lw: 4, grain: false });
      g.text(s, x, y + 1, { size: 24 * k, font: 'mono', weight: 700, color: '#8a5a12' }); }
    g.sec('size');           // file size badge counts down
    const v = kb(a), done = v < 6.35;
    g.rect(856, 250, 136, 72, 20, { fill: done ? '#4ade80' : '#ffffff', lw: 6 });
    g.text(`${v.toFixed(1)}KB`, 924, 287, { size: 30, font: 'mono', weight: 800, color: done ? '#14532d' : '#3b302a' });
    g.sec();
  },
  parts: {
    file: { z: 0.018, pivot: FILE0, motion: (a) => ({ s: fileS(a), sx: 1 + 0.05 * jolt(a, 0.8, 18, 6) }) },
    plate: { z: 0.026, pivot: [500, 212], anim: 20, motion: (a) => ({ y: DROP * press(a) }) },
    bits: { z: 0.034, pivot: [500, 420], anim: 20, motion: () => ({}) },
    size: { z: 0.03, pivot: [924, 322], anim: 20, motion: (a) => ({ s: 1 + 0.12 * jolt(a, 0.95, 18, 6), r: 0.04 * Math.sin(a * 1.2) * on(a, 1.2) }) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // progress and the saving; the look stays the same
      const y = h / 2, k = ease((a - 0.35) / 0.6);
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#1f2a2e', lw: 6 });
      g.text('$ svgo in.svg', 40, y, { size: 30, font: 'mono', weight: 700, color: '#a8e4d4', align: 'left' });
      g.rect(330, y - 14, 330, 28, 14, { fill: '#3a474d', ink: null, grain: false });
      if (k > 0.09) g.rect(330, y - 14, 330 * k, 28, 14, { fill: '#4ade80', ink: null, grain: false });
      g.text(`-${Math.round(74 * k)}%`, 760, y + 2, { size: 40, font: 'mono', weight: 800, color: k === 1 ? '#4ade80' : '#e4e4e7' });
      g.text('same look', 960, y + 2, { size: 26, weight: 700, color: '#a8e4d4', align: 'right' });
    } },
};
