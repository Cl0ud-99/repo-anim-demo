// Theme 'motion', slots 12-15: tsParticles, Typed.js, Barba.js, mo.js.
// Silhouette cards, as in motion2.js / motion3.js: each base is a figure (a party popper, a typewriter, a barber pole
// beside a browser, a heart on a spring) instead of one big rounded panel, and sticker() cuts along it. Same drawing
// language as motion.js (frame units, 1000 wide, y down). Original drawings, not brand marks.
// artSpeed 2: each card's key beat lands by artwork 1.5 s. Content that must read stays above y ~560.
import { rectPts, starPts, heartPts, rotPts } from '../g.js';
import { ease, on, jolt } from '../mo.js';
import { face, pointer, typeRuns } from './kit.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const popIn = (a, t) => ({ vis: a > t, s: Math.max(0.01, ease((a - t) / 0.18)) * (1 + 0.1 * jolt(a, t + 0.18, 20, 6)) });
const lerp2 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
function track(keys, a) {   // eased path through [time, point] keys
  if (a <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) { const [t0, p] = keys[i], [t1, q] = keys[i + 1]; if (a <= t1) return lerp2(p, q, ease((a - t0) / (t1 - t0))); }
  return keys[keys.length - 1][1];
}
const fr = (k, m) => { const s = Math.sin(k * 127.1 + m * 311.7) * 43758.5453; return s - Math.floor(s); };
const CONF = ['#ff5d73', '#ffd23f', '#6be3a1', '#5cc8ff', '#c792ea'];
function chips(g, list, x, y, act, on, off, txt = '#ffffff') {
  for (const [i, s] of list.entries()) { const wd = s.length * 18 + 40;
    g.rect(x, y - 30, wd, 60, 30, { fill: i === act ? on : off, lw: 4, grain: false });
    g.text(s, x + wd / 2, y + 2, { size: 30, font: 'mono', weight: 700, color: txt }); x += wd + 14; }
  return x;
}

// ---------- tsParticles: a party popper. The string is pulled, confetti bursts out of the mouth and drifts ----------
// down; then two fireworks go off. The front strip lights the preset in use and counts the particles.
const TP = '#0e7490', PULL = 0.3, BANG = 0.42, FW = [1.0, 1.25], FWC = [[720, 170], [860, 340]], N_CONF = 26;
const BASE = [240, 560], TILT = 0.62;
const PP = (pts) => rotPts(pts.map(([x, y]) => [BASE[0] + x, BASE[1] + y]), BASE[0], BASE[1], TILT);
const MOUTH = PP([[0, -280]])[0], DIR = -Math.PI / 2 + TILT;
const halfW = (y) => 16 + 68 * (-y / 270);
function confetti(g, a) {
  const u = a - BANG; if (u <= 0) return;
  for (let k = 0; k < N_CONF; k++) {
    const ang = DIR + 1.5 * (fr(k, 1) - 0.5), v = 620 * (0.55 + 0.6 * fr(k, 2)), d = v * (1 - Math.exp(-3 * u)) / 3;
    const x = MOUTH[0] + Math.cos(ang) * d + 20 * Math.sin(u * 3 + k) * clamp01(u * 2), y = Math.min(540, MOUTH[1] + Math.sin(ang) * d + 40 * u * u);
    const c = CONF[k % 5], sz = (16 + 10 * fr(k, 3)) * Math.min(1, 0.4 + u * 4), spin = u * (4 + 6 * fr(k, 4)) + k;
    if (k % 3 === 0) g.shape(rotPts(rectPts(x - sz, y - sz * 0.45, sz * 2, sz * 0.9, 3), x, y, spin), { fill: c, lw: 4, grain: false });
    else if (k % 3 === 1) g.ell(x, y, sz * 0.7, sz * 0.7, { fill: c, lw: 4, grain: false });
    else g.shape(starPts(x, y, sz, sz * 0.45, 5, spin), { fill: c, lw: 4, grain: false });
  }
}
function firework(g, a, t0, [cx, cy], c, n = 10) {
  const u = a - t0; if (u <= 0) return;
  const r = 110 * (1 - Math.exp(-5 * u)), len = 46 * (1 - 0.6 * clamp01((u - 0.5) / 0.6));
  for (let i = 0; i < n; i++) { const an = i * Math.PI * 2 / n, r0 = Math.max(0, r - len), co = Math.cos(an), si = Math.sin(an);
    if (r - r0 > 4) g.line([[cx + co * r0, cy + si * r0], [cx + co * r, cy + si * r]], { ink: c, lw: 9, jit: 0.3 });
    g.ell(cx + co * (r + 12), cy + si * (r + 12), 7, 7, { fill: '#ffd23f', ink: null, grain: false }); }
  g.shape(starPts(cx, cy, 26, 11, 4), { fill: '#ffffff', lw: 4, grain: false });
}
const pCount = (a) => (a > BANG ? N_CONF : 0) + (a > FW[0] ? 11 : 0) + (a > FW[1] ? 11 : 0);
export const tsparticles = {
  title: 'tsParticles', color: TP, sub: ['confetti, particles', 'and fireworks'], repo: 'tsparticles/tsparticles',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    // the popper: a striped paper cone with a face, mouth up and to the right
    g.shape(PP([[-16, 0], [16, 0], [84, -270], [-84, -270]]), { fill: '#ffd23f', lw: 7 });
    for (const [y0, y1] of [[-70, -110], [-170, -210]]) g.shape(PP([[-halfW(y0), y0], [halfW(y0), y0], [halfW(y1), y1], [-halfW(y1), y1]]), { fill: '#ff5d73', lw: 4 });
    const m = PP([[0, -270]])[0];
    g.shape(rotPts(rectPts(m[0] - 92, m[1] - 26, 184, 52, 26), m[0], m[1], TILT), { fill: '#5cc8ff', lw: 6 });
    g.shape(rotPts(rectPts(m[0] - 66, m[1] - 13, 132, 26, 13), m[0], m[1], TILT), { fill: '#1d3557', ink: null, grain: false });
    const fc = PP([[0, -140]])[0];
    face(g, fc[0], fc[1], 40);

    g.sec('string');         // the pull string with its tab
    g.line([BASE, [190, 590], [130, 560], [110, 520]], { lw: 5, ink: '#7d5074' });
    g.shape([[80, 470], [140, 470], [140, 520], [80, 520]], { fill: '#f3a5bd', lw: 5 });
    g.text('pull', 110, 496, { size: 24, weight: 800 });
    g.sec('confetti'); confetti(g, a);
    g.sec('fw'); firework(g, a, FW[0], FWC[0], '#ff5d73'); firework(g, a, FW[1], FWC[1], '#5cc8ff', 11);
    g.sec();
  },
  parts: {
    string: { z: 0.016, pivot: [110, 470], motion: (a) => ({ y: 44 * on(a, PULL - 0.15, 0.15) * (1 - on(a, BANG, 0.2)), r: 0.1 * jolt(a, BANG, 16, 6) }) },
    fw: { z: 0.022, pivot: [790, 255], anim: 20, motion: () => ({}) },
    confetti: { z: 0.03, pivot: MOUTH, anim: 20, motion: () => ({}) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the preset in use, and how many particles are flying
      const y = h / 2, act = a < BANG ? -1 : a < FW[0] ? 0 : 1;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#0b2a33', lw: 6 });
      g.text('tsParticles.load', 36, y, { size: 30, font: 'mono', weight: 700, color: '#a8e4d4', align: 'left' });
      chips(g, ['confetti', 'fireworks'], 346, y, act, TP, '#16434f');
      g.text(`${pCount(a)} particles`, 964, y + 2, { size: 26, font: 'mono', weight: 800, color: '#ffd23f', align: 'right' });
    } },
};

// ---------- Typed.js: a typewriter. It types 'fun.', backspaces it and types 'typing!', the carriage stepping ----------
// left with each letter; the bell dings at the end of the line
const TYC = '#e8590c', STR = ['fun.', 'typing!'], T1 = [0.15, 0.35], BS = [0.62, 0.18], T2 = [0.85, 0.45], DING = 1.36;
function typedAt(a) {
  if (a < BS[0]) return [0, Math.floor(clamp01((a - T1[0]) / T1[1]) * 4)];
  if (a < T2[0]) return [0, 4 - Math.floor(clamp01((a - BS[0]) / BS[1]) * 4)];
  return [1, Math.floor(clamp01((a - T2[0]) / T2[1]) * 7)];
}
const busy = (a) => (a >= T1[0] && a < T1[0] + T1[1]) || (a >= BS[0] && a < T2[0] + T2[1]);
export const typedjs = {
  title: 'Typed.js', color: TYC, sub: ['text that types', 'itself out'], repo: 'mattboldt/typed.js',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.shape([[150, 380], [850, 380], [940, 640], [60, 640]], { fill: '#5fb3a1', lw: 7 });
    g.rect(230, 330, 540, 110, 40, { fill: '#3f8f7f', lw: 6 });
    face(g, 500, 388, 44);
    [[9, 480], [8, 530], [7, 580]].forEach(([n, y]) => { for (let i = 0; i < n; i++) g.ell(500 + (i - (n - 1) / 2) * 76, y, 22, 20, { fill: '#fff7e8', lw: 4 }); });
    g.rect(360, 606, 280, 26, 13, { fill: '#fff7e8', lw: 4 });

    g.sec('paper');          // the carriage: roller and sheet, stepping left as letters land
    g.rect(310, 40, 380, 270, 8, { fill: '#ffffff', lw: 6 });
    for (const y of [236, 266]) g.line([[340, y], [660, y]], { lw: 3, ink: '#d9d2c4' });
    g.text('Typed.js is', 340, 100, { size: 40, weight: 800, align: 'left', color: '#3b302a' });
    const [s, n] = typedAt(a), x = typeRuns(g, [[STR[s], TYC]], n, 340, 180, { size: 60 });
    if (busy(a) || Math.floor(a * 3) % 2 === 0) g.rect(x + 4, 150, 8, 60, 3, { fill: '#3b302a', ink: null, grain: false });
    g.rect(170, 286, 660, 52, 26, { fill: '#3b302a', lw: 6 });
    for (const kx of [160, 840]) g.ell(kx, 312, 30, 40, { fill: '#8a8f99', lw: 5 });
    g.sec('bell');
    g.shape([[850, 240], [856, 196], [880, 182], [904, 196], [910, 240]], { fill: '#ffd23f', lw: 5 });
    g.ell(880, 244, 10, 8, { fill: '#3b302a', ink: null, grain: false });
    g.sec('ding');
    g.shape([[860, 158], [880, 174], [892, 152]], { fill: '#ffffff', lw: 5 });
    g.rect(790, 74, 190, 86, 30, { fill: '#ffffff', lw: 6 });
    g.text('ding!', 885, 118, { size: 42, weight: 800, color: TYC });
    g.sec();
  },
  parts: {
    paper: { z: 0.02, pivot: [500, 300], anim: 20, motion: (a) => { const n = typedAt(a)[1]; return { x: -18 * n, y: -3 * jolt(a, T2[0] + T2[1], 16, 6) }; } },
    bell: { z: 0.028, pivot: [880, 182], motion: (a) => ({ r: 0.35 * jolt(a, DING, 26, 5) }) },
    ding: { z: 0.036, pivot: [880, 170], motion: (a) => ({ ...popIn(a, DING), r: 0.04 * Math.sin(a * 1.6) * on(a, DING + 0.3) }) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the strings array: the one being typed lights up
      const y = h / 2, act = a < T1[0] ? -1 : typedAt(a)[0];
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#2b2118', lw: 6 });
      g.text('strings', 36, y, { size: 30, font: 'mono', weight: 700, color: '#ffd7a8', align: 'left' });
      const x = chips(g, ["'fun.'", "'typing!'"], 180, y, act, TYC, '#4a3a2c');
      g.text('typeSpeed 40', 930, y + 2, { size: 28, font: 'mono', weight: 700, color: '#ffd7a8', align: 'right' });
      if (Math.floor(a * 3) % 2 === 0) g.rect(944, y - 26, 8, 52, 3, { fill: '#ffd7a8', ink: null, grain: false });
      void x;
    } },
};

// ---------- Barba.js: a barber pole stands beside a browser. The pointer clicks About; a striped wipe sweeps ----------
// over the page, Home swaps to About underneath and the wipe slides off, with no page reload
const BB = '#d6336c', LINK = 0.3, WIPE_IN = [0.42, 0.25], WIPE_OUT = [0.72, 0.25], SWAP = 0.67;
const CA = [320, 200, 610, 330], B_TIP = [800, 178];
const B_KEYS = [[0, [930, 600]], [LINK - 0.05, B_TIP], [LINK + 0.12, B_TIP], [0.7, [940, 540]]];
function homePage(g) {
  const [x0, y0, w, h] = CA;
  g.rect(x0, y0, w, h, 0, { fill: '#dbe4ff', ink: null, grain: false });
  g.shape([[380, 330], [470, 250], [560, 330]], { fill: '#ff8787', lw: 5 });
  g.rect(395, 330, 150, 120, 6, { fill: '#ffffff', lw: 5 });
  g.rect(450, 380, 40, 70, 6, { fill: '#748ffc', lw: 4 });
  g.text('Home', 600, 280, { size: 60, weight: 800, align: 'left', color: '#364fc7' });
  for (const [y, wd] of [[350, 260], [392, 200], [434, 230]]) g.rect(600, y, wd, 18, 9, { fill: '#a5b4fc', ink: null, grain: false });
}
function aboutPage(g) {
  const [x0, y0, w, h] = CA;
  g.rect(x0, y0, w, h, 0, { fill: '#ffe3ec', ink: null, grain: false });
  g.ell(470, 340, 92, 92, { fill: '#ffd7b5', lw: 5 });
  face(g, 470, 350, 70);
  g.text('About', 600, 280, { size: 60, weight: 800, align: 'left', color: BB });
  for (const [y, wd] of [[350, 250], [392, 210], [434, 240]]) g.rect(600, y, wd, 18, 9, { fill: '#fcc2d7', ink: null, grain: false });
}
const wipeX = (a) => CA[0] - CA[2] + CA[2] * ease((a - WIPE_IN[0]) / WIPE_IN[1]) + CA[2] * ease((a - WIPE_OUT[0]) / WIPE_OUT[1]);
export const barbajs = {
  title: 'Barba.js', color: BB, sub: ['smooth transitions', 'between pages'], repo: 'barbajs/barba',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    // barber pole: ball with a face, caps; the glass with its stripes is its own layer
    g.ell(150, 92, 62, 62, { fill: '#ffd23f', lw: 7 });
    face(g, 150, 98, 46);
    g.rect(78, 146, 144, 34, 14, { fill: '#c0c4cc', lw: 6 });
    g.rect(78, 500, 144, 50, 16, { fill: '#c0c4cc', lw: 6 });
    // the browser
    g.rect(300, 70, 650, 480, 26, { fill: '#ffffff', lw: 7 });
    g.rect(300, 70, 650, 62, 26, { fill: '#f1e4ea', lw: 6 });
    ['#ff6b6b', '#ffd23f', '#6be3a1'].forEach((c, i) => g.ell(336 + i * 30, 101, 9, 9, { fill: c, lw: 3, grain: false }));
    g.rect(450, 84, 390, 34, 17, { fill: '#ffffff', lw: 3, grain: false });

    g.sec('pole');           // the stripes keep turning
    g.rect(92, 178, 116, 324, 30, { fill: '#ffffff', lw: 6 });
    g.clip(rectPts(96, 182, 108, 316, 26), () => { const off = (a * 140) % 120;
      for (let y = -60 + off; y < 620; y += 120) {
        g.shape([[80, y], [220, y - 70], [220, y - 30], [80, y + 40]], { fill: '#e03131', ink: null, grain: false });
        g.shape([[80, y + 60], [220, y - 10], [220, y + 30], [80, y + 100]], { fill: '#3b5bdb', ink: null, grain: false }); } });
    g.line([[118, 200], [118, 480]], { ink: '#ffffff', lw: 6 });
    g.sec('page');           // URL, nav and the page itself, with the wipe running over it
    const swapped = a >= SWAP;
    g.text(swapped ? 'site.dev/about' : 'site.dev/', 645, 102, { size: 24, font: 'mono', weight: 700, color: '#8a6a7a' });
    [['Home', 690], ['About', 810]].forEach(([s, x], i) => { const act = (i === 1) === swapped;
      g.text(s, x, 168, { size: 30, weight: 800, color: act ? BB : '#5c4a54' });
      if (act) g.rect(x - 42, 186, 84, 7, 3, { fill: BB, ink: null, grain: false }); });
    const [x0, y0, cw, ch] = CA;
    g.clip(rectPts(x0, y0, cw, ch, 14), () => {
      (swapped ? aboutPage : homePage)(g);
      const wx = wipeX(a);
      if (wx > x0 - cw + 1 && wx < x0 + cw - 1) {
        g.rect(wx, y0, cw, ch, 0, { fill: '#ffffff', ink: null, grain: false });
        g.clip(rectPts(wx, y0, cw, ch, 0), () => { for (let x = wx - 360, i = 0; x < wx + cw + 40; x += 100, i++)
          g.shape([[x, y0 + ch], [x + 50, y0 + ch], [x + 250, y0], [x + 200, y0]], { fill: i % 2 ? '#3b5bdb' : '#e03131', ink: null, grain: false }); });
        g.line([[wx + cw, y0], [wx + cw, y0 + ch]], { lw: 6 });
      }
    });
    g.rect(x0, y0, cw, ch, 14, { fill: null, lw: 5, grain: false });
    g.sec('hand');
    pointer(g, B_TIP[0], B_TIP[1], 1.3);
    g.sec();
  },
  parts: {
    pole: { z: 0.018, pivot: [150, 340], anim: 20, motion: () => ({}) },
    page: { z: 0.026, pivot: [625, 330], anim: 20, motion: (a) => ({ s: 1 + 0.03 * jolt(a, SWAP, 16, 6) }) },
    hand: { z: 0.044, pivot: B_TIP, motion: (a) => { const p = track(B_KEYS, a), tap = on(a, LINK - 0.04, 0.04) * (1 - on(a, LINK + 0.04, 0.08));
      return { x: p[0] - B_TIP[0], y: p[1] - B_TIP[1], s: 1 - 0.12 * tap }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the transition hooks, lit in turn
      const y = h / 2, act = a < WIPE_IN[0] ? -1 : a < SWAP ? 0 : a < WIPE_OUT[0] + WIPE_OUT[1] ? 1 : 2;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#2a1720', lw: 6 });
      g.text('barba.init', 36, y, { size: 30, font: 'mono', weight: 700, color: '#fcc2d7', align: 'left' });
      chips(g, ['leave()', 'enter()', 'after()'], 240, y, act, BB, '#4a2a38');
      g.text('no reload', 964, y + 2, { size: 26, weight: 800, color: '#6be3a1', align: 'right' });
    } },
};

// ---------- mo.js: a heart on a spring. The pointer clicks it: it squashes, a ring expands and a burst of ----------
// shapes flies out; a second click fires a smaller burst at an offset angle
const MJ = '#f64f59', HC = [500, 300], CLICK = 0.4, B2 = 1.05, MJ_TIP = [570, 250];
const tapAt = (a, t) => on(a, t - 0.06, 0.06) * (1 - on(a, t + 0.04, 0.1));
const MJ_KEYS = [[0, [880, 620]], [CLICK - 0.08, MJ_TIP], [B2 + 0.12, MJ_TIP], [1.6, [900, 600]]];
function burst(g, a, t0, n, r1, rot, kinds) {
  const u = a - t0; if (u <= 0) return;
  const k = 1 - Math.exp(-4.5 * u), r = 150 + (r1 - 150) * k, s = 1 - 0.55 * clamp01((u - 0.25) / 0.6);
  for (let i = 0; i < n; i++) {
    const an = rot + i * Math.PI * 2 / n, x = HC[0] + Math.cos(an) * r, y = HC[1] + Math.sin(an) * r * 0.9;
    const c = CONF[i % 5], kind = kinds[i % kinds.length], sz = 28 * s;
    if (kind === 'tri') g.shape(rotPts([[x, y - sz], [x + sz * 0.9, y + sz * 0.6], [x - sz * 0.9, y + sz * 0.6]], x, y, an + u * 3), { fill: c, lw: 4, grain: false });
    else if (kind === 'circ') g.ell(x, y, sz * 0.75, sz * 0.75, { fill: c, lw: 4, grain: false });
    else if (kind === 'zig') g.line(rotPts([[x - sz, y], [x - sz / 2, y - sz / 2], [x, y], [x + sz / 2, y - sz / 2], [x + sz, y]], x, y, an), { ink: c, lw: 7, jit: 0.3 });
    else g.shape(starPts(x, y, sz, sz * 0.45, 4, an), { fill: c, lw: 4, grain: false });
  }
}
function ring(g, a, t0, r1, c) {
  const u = a - t0; if (u <= 0 || u > 0.7) return;
  const r = 160 + (r1 - 160) * (1 - Math.exp(-5 * u));
  g.ell(HC[0], HC[1], r, r * 0.9, { fill: null, ink: c, lw: 12 * (1 - u / 0.7) + 2, grain: false });
}
export const mojs = {
  title: 'mo.js', color: MJ, sub: ['bursts and shapes', 'for motion graphics'], repo: 'mojs/mojs',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.line([[500, 430], [460, 452], [540, 476], [460, 500], [540, 524], [500, 548]], { lw: 9, ink: '#4b5563', jit: 0.4 });
    g.rect(330, 544, 340, 84, 24, { fill: '#3b302a', lw: 7 });
    g.text('click', 500, 584, { size: 34, weight: 800, color: '#ffd7a8' });

    g.sec('ring'); ring(g, a, CLICK, 330, '#ffd23f'); ring(g, a, B2, 270, '#5cc8ff');
    g.sec('heart');
    g.shape(heartPts(HC[0], HC[1] - 10, 150), { fill: MJ, lw: 7 });
    g.ell(430, 236, 30, 18, { fill: '#ff9aa2', ink: null, grain: false, sketch: false });
    face(g, HC[0], HC[1] + 10, 74);
    g.sec('burst');
    burst(g, a, CLICK + 0.04, 10, 320, -Math.PI / 2, ['tri', 'circ', 'zig', 'star']);
    burst(g, a, B2 + 0.04, 8, 250, -Math.PI / 2 + Math.PI / 8, ['circ', 'star']);
    g.sec('hand');
    pointer(g, MJ_TIP[0], MJ_TIP[1], 1.3);
    g.sec();
  },
  parts: {
    ring: { z: 0.014, pivot: HC, anim: 20, motion: () => ({}) },
    heart: { z: 0.022, pivot: [HC[0], 440], motion: (a) => { const p = tapAt(a, CLICK) + 0.7 * tapAt(a, B2);
      return { s: 1 + 0.12 * (jolt(a, CLICK + 0.04, 18, 5) + 0.7 * jolt(a, B2 + 0.04, 18, 5)), sy: 1 - 0.14 * p, sx: 1 + 0.08 * p }; } },
    burst: { z: 0.032, pivot: HC, anim: 20, motion: () => ({}) },
    hand: { z: 0.044, pivot: MJ_TIP, motion: (a) => { const p = track(MJ_KEYS, a), t = tapAt(a, CLICK) + tapAt(a, B2);
      return { x: p[0] - MJ_TIP[0], y: p[1] - MJ_TIP[1] + 10 * t, s: 1 - 0.1 * t }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the Burst options; replay lights on the second click
      const y = h / 2, n = (a > CLICK ? 1 : 0) + (a > B2 ? 1 : 0), re = a >= B2 && a < B2 + 0.4;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#2b1a1d', lw: 6 });
      g.text('mojs.Burst', 36, y, { size: 30, font: 'mono', weight: 700, color: '#ffc9c9', align: 'left' });
      chips(g, ['count 10', 'radius 320'], 240, y, n === 1 ? 0 : n === 2 ? 1 : -1, MJ, '#4a2a2e');
      g.rect(760, y - 30, 200, 60, 30, { fill: re ? '#ffd23f' : '#4a2a2e', lw: 4, grain: false });
      g.text('.replay()', 860, y + 2, { size: 28, font: 'mono', weight: 700, color: re ? '#2b1a1d' : '#ffffff' });
    } },
};
