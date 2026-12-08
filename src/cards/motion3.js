// Theme 'motion', slots 9-11: Popmotion, Swiper, Vanta.js.
// Silhouette cards, as in motion2.js: each base is a figure (a toaster, a phone in a hand, a snow globe) instead of
// one big rounded panel, and sticker() cuts along it. Same drawing language as motion.js (frame units, 1000 wide,
// y down). Original drawings, not brand marks. artSpeed 2: each card's key beat lands by artwork 1.5 s. Content that
// must read stays above y ~560, where the front strip starts to cover the card.
import { INK, rectPts, ellPts, arcPts, starPts, heartPts } from '../g.js';
import { ease, on, jolt } from '../mo.js';
import { face, pointer } from './kit.js';

const popIn = (a, t) => ({ vis: a > t, s: Math.max(0.01, ease((a - t) / 0.18)) * (1 + 0.1 * jolt(a, t + 0.18, 20, 6)) });
const lerp2 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
function track(keys, a) {   // eased path through [time, point] keys
  if (a <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) { const [t0, p] = keys[i], [t1, q] = keys[i + 1]; if (a <= t1) return lerp2(p, q, ease((a - t0) / (t1 - t0))); }
  return keys[keys.length - 1][1];
}

// ---------- Popmotion: a toaster. The lever goes down (animate), the toast pops out on a spring and bounces ----------
// to rest (physics), the lever springs back up. The front strip lights the function in use and reads the toast height.
const PM = '#ff2f6d', BODY = '#ff9fb8', TOAST = '#e9a55b', CRUMB = '#f6d59a', POP1 = 0.5, LEVER = [0.1, 0.2];
const bnc = (a, t0, h) => { const u = a - t0; return u <= 0 ? 0 : h * Math.exp(-2.6 * u) * Math.abs(Math.sin(5 * u)); };
const leverDown = (a) => on(a, LEVER[0], LEVER[1]) * (1 - on(a, POP1 - 0.04, 0.06));
function toast(g, x, butter) {
  g.rect(x, 130, 150, 180, 40, { fill: TOAST, lw: 6 });
  g.rect(x + 16, 148, 118, 146, 30, { fill: CRUMB, lw: 4 });
  if (butter) g.rect(x + 46, 166, 58, 32, 8, { fill: '#ffe066', lw: 4 });
  face(g, x + 75, 250, 32);
}
const toastM = (t, h, dir) => (a) => ({ vis: a > t, y: -bnc(a, t, h), sy: 0.25 + 0.75 * ease((a - t) / 0.12),
  r: dir * 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, a - t))) });
export const popmotion = {
  title: 'Popmotion', color: PM, sub: ['small functions for', 'tweens and physics'], repo: 'Popmotion/popmotion',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.line([[222, 560], [150, 586], [96, 640], [70, 720]], { lw: 8, ink: '#4b5563' });   // cord
    for (const x of [280, 650]) g.rect(x, 598, 70, 46, 14, { fill: '#4b5563', lw: 6 });
    g.rect(220, 296, 560, 320, 90, { fill: BODY, lw: 7 });
    g.rect(262, 330, 476, 16, 8, { fill: '#ffd0dc', ink: null, sketch: false });
    g.rect(770, 330, 18, 232, 9, { fill: '#3b302a', lw: 4 });   // lever track
    for (const x of [300, 530]) g.rect(x, 286, 170, 30, 15, { fill: '#3b302a', lw: 5 });
    face(g, 500, 470, 72);
    g.ell(300, 540, 26, 26, { fill: '#ffffff', lw: 5 }); g.line([[300, 540], [312, 520]], { lw: 5 });   // browning dial

    g.sec('toastL'); toast(g, 310, true);
    g.sec('toastR'); toast(g, 540, false);
    g.sec('lever');
    g.rect(744, 330, 96, 42, 16, { fill: '#3b302a', lw: 5 });
    g.rect(762, 340, 44, 10, 5, { fill: '#8a8f99', ink: null, sketch: false });
    g.sec('pop');
    g.shape(starPts(830, 150, 110, 72, 10), { fill: '#ffd23f', lw: 6 });
    g.text('POP!', 830, 154, { size: 50, weight: 800, color: PM });
    g.sec();
  },
  parts: {
    toastL: { z: 0.02, pivot: [385, 310], motion: toastM(POP1, 420, -1) },
    toastR: { z: 0.024, pivot: [615, 310], motion: toastM(POP1 + 0.05, 360, 1) },
    lever: { z: 0.03, pivot: [792, 351], motion: (a) => ({ y: 170 * leverDown(a) - 14 * jolt(a, POP1, 16, 6) }) },
    pop: { z: 0.036, pivot: [830, 150], motion: (a) => ({ ...popIn(a, POP1 + 0.05), r: 0.08 * Math.sin(a * 2) * on(a, POP1 + 0.3) }) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the function in use lights up; the readout follows the toast
      const y = h / 2, cur = a < LEVER[0] ? -1 : a < POP1 ? 0 : a < POP1 + 0.55 ? 1 : 2; let x = 36;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#2b1d26', lw: 6 });
      ['animate()', 'spring()', 'decay()'].forEach((s, i) => { const wd = s.length * 18 + 40;
        g.rect(x, y - 30, wd, 60, 30, { fill: i === cur ? PM : '#4a3442', lw: 4, grain: false });
        g.text(s, x + wd / 2, y + 2, { size: 30, font: 'mono', weight: 700, color: '#ffffff' }); x += wd + 16; });
      g.text(`y ${Math.round(bnc(a, POP1, 420))}`, 960, y + 2, { size: 32, font: 'mono', weight: 800, color: '#ffd7a8', align: 'right' });
    } },
};

// ---------- Swiper: a phone held in a hand. The finger swipes twice; the slide track glides one slide each time ----------
// with a small rubber-band settle, and the pagination pill follows
const SWC = '#0a84ff', SKIN = '#ffd7b5', SCR = [330, 110, 340, 450], SW = 340, S1 = 0.4, S2 = 1.0;
const swk = (a, t) => ease((a - t) / 0.3);
const swOff = (a) => -SW * (swk(a, S1) + swk(a, S2)) - 22 * (jolt(a, S1 + 0.3, 14, 6) + jolt(a, S2 + 0.3, 14, 6));
const swAct = (a) => Math.min(2, Math.max(0, Math.round(-swOff(a) / SW)));
const SLIDES = [['#ffd166', 'sun'], ['#ef476f', 'heart'], ['#06d6a0', 'star']];
const F_TIP = [610, 320];
const F_KEYS = [[0, [760, 660]], [S1 - 0.12, F_TIP], [S1 + 0.3, [400, 320]], [S1 + 0.42, [470, 420]], [S2 - 0.12, F_TIP], [S2 + 0.3, [400, 320]], [1.65, [700, 640]]];
function slide(g, x, i) {
  const [c, kind] = SLIDES[i], cx = x + SW / 2;
  g.rect(x + 20, 136, SW - 40, 340, 28, { fill: c, lw: 6 });
  if (kind === 'sun') { g.shape(starPts(cx, 270, 96, 70, 12), { fill: '#ffe9a8', lw: 5 }); g.ell(cx, 270, 62, 62, { fill: '#ffb703', lw: 5 }); face(g, cx, 276, 52); }
  else if (kind === 'heart') g.shape(heartPts(cx, 280, 100), { fill: '#ffffff', lw: 6 });
  else g.shape(starPts(cx, 280, 100, 44, 5), { fill: '#ffffff', lw: 6 });
  g.text(`${i + 1} / 3`, cx, 432, { size: 36, weight: 800, color: i === 0 ? '#7a4a00' : '#ffffff' });
}
export const swiper = {
  title: 'Swiper', color: SWC, sub: ['touch sliders that', 'swipe smoothly'], repo: 'nolimits4web/swiper',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.ell(500, 700, 240, 110, { fill: SKIN, lw: 7 });   // palm
    g.rect(300, 66, 400, 650, 64, { fill: '#2b2d42', lw: 7 });
    g.rect(450, 84, 100, 14, 7, { fill: '#555a73', ink: null, sketch: false });
    const [sx, sy, sw, sh] = SCR;
    g.rect(sx, sy, sw, sh, 34, { fill: '#eef2f7', lw: 4, grain: false });
    for (const y of [300, 372, 444, 516]) g.ell(290, y, 40, 30, { fill: SKIN, lw: 6 });   // fingers wrap the left edge
    g.ell(712, 520, 34, 58, { fill: SKIN, lw: 6 });   // thumb

    g.sec('track');          // the slides, clipped to the screen, and the pagination
    const off = swOff(a), act = swAct(a);
    g.clip(rectPts(sx, sy, sw, sh, 34), () => { for (let i = 0; i < 3; i++) slide(g, sx + i * SW + off, i); });
    for (let i = 0; i < 3; i++) { const x = 446 + i * 54;
      if (i === act) g.rect(x - 22, 504, 44, 18, 9, { fill: SWC, ink: null, grain: false });
      else g.ell(x, 513, 9, 9, { fill: '#b8c0d0', ink: null, grain: false }); }
    g.sec('hint');
    g.rect(740, 120, 220, 76, 38, { fill: '#ffffff', lw: 6 });
    g.shape([[758, 158], [790, 136], [790, 180]], { fill: SWC, ink: null, grain: false });
    g.text('swipe', 874, 160, { size: 34, weight: 800, color: SWC });
    g.sec('finger');
    pointer(g, F_TIP[0], F_TIP[1], 1.4);
    g.sec();
  },
  parts: {
    track: { z: 0.018, pivot: [500, 330], anim: 20, motion: () => ({}) },
    hint: { z: 0.03, pivot: [850, 196], motion: (a) => ({ ...popIn(a, 0.15), x: -10 * Math.sin(a * 3) * on(a, 0.4) }) },
    finger: { z: 0.042, pivot: F_TIP, motion: (a) => { const p = track(F_KEYS, a); return { x: p[0] - F_TIP[0], y: p[1] - F_TIP[1] }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the call fires on each swipe; the index and the progress follow the track
      const y = h / 2, fire = (a >= S1 && a < S1 + 0.3) || (a >= S2 && a < S2 + 0.3), k = -swOff(a) / (2 * SW);
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#0b2545', lw: 6 });
      g.rect(30, y - 32, 360, 64, 32, { fill: fire ? SWC : '#1d3a63', lw: 5, grain: false });
      g.text('swiper.slideNext()', 210, y + 2, { size: 28, font: 'mono', weight: 700, color: '#ffffff' });
      g.text(`activeIndex ${swAct(a)}`, 430, y + 2, { size: 30, font: 'mono', weight: 700, color: '#9cc6ff', align: 'left' });
      g.rect(740, y - 12, 220, 24, 12, { fill: '#1d3a63', ink: null, grain: false });
      if (k > 0.08) g.rect(740, y - 12, 220 * Math.min(1, k), 24, 12, { fill: '#6be3a1', ink: null, grain: false });
    } },
};

// ---------- Vanta.js: a snow globe with a tiny website inside. Its animated background switches effect: ----------
// rolling WAVES, then a moving NET of points, then a flock of BIRDS; the hero on top stays put
const VT = '#3d7cc9', GC = [500, 320], GR = 260, FX = ['WAVES', 'NET', 'BIRDS'], VSW = [0.6, 1.15];
const vstate = (a) => (a < VSW[0] ? 0 : a < VSW[1] ? 1 : 2);
const BG = { fill: null, ink: null, grain: false, sketch: false };
function fxWaves(g, a) {
  g.rect(220, 40, 560, 580, 0, { ...BG, fill: '#123a5e' });
  ['#1f5f8b', '#2f7fb5', '#4fa3d9', '#7cc4ef'].forEach((c, j) => {
    const y0 = 300 + j * 62, top = Array.from({ length: 29 }, (_, i) => { const x = 220 + i * 20; return [x, y0 + 20 * Math.sin(x * 0.014 + a * (2.4 + 0.5 * j) + j * 1.3)]; });
    g.shape([...top, [780, 620], [220, 620]], { fill: c, lw: 5, jit: 0.4 });
  });
}
function fxNet(g, a) {
  g.rect(220, 40, 560, 580, 0, { ...BG, fill: '#2a1b3d' });
  const P = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const k = r * 5 + c;
    P.push([270 + c * 115 + 30 * Math.sin(a * 1.7 + k * 1.9), 120 + r * 130 + 26 * Math.cos(a * 1.3 + k * 2.3)]); }
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++)
    if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < 165) g.line([P[i], P[j]], { ink: '#ff6fb5', lw: 3, jit: 0.3 });
  for (const [x, y] of P) g.ell(x, y, 10, 10, { fill: '#ffb3dd', lw: 3, grain: false });
}
function fxBirds(g, a) {
  g.rect(220, 40, 560, 580, 0, { ...BG, fill: '#ffd9a8' });
  g.ell(640, 200, 70, 70, { fill: '#ff9f43', lw: 5 });
  g.shape([[220, 560], [360, 470], [500, 520], [640, 450], [780, 520], [780, 620], [220, 620]], { fill: '#7cc36b', lw: 5 });
  for (let i = 0; i < 9; i++) {
    const x = 220 + ((i * 97 + a * 160) % 600), y = 150 + (i % 3) * 90 + 20 * Math.sin(a * 2 + i), f = 18 * Math.sin(a * 12 + i * 1.7);
    g.line([[x - 30, y - f], [x, y + 8], [x + 30, y - f]], { lw: 6, ink: '#3b302a', jit: 0.3 });
  }
}
export const vantajs = {
  title: 'Vanta.js', color: VT, sub: ['animated 3D', 'website backgrounds'], repo: 'tengbao/vanta',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.shape([[300, 560], [700, 560], [770, 720], [230, 720]], { fill: '#8a5a34', lw: 7 });
    g.rect(270, 540, 460, 44, 20, { fill: '#a8723f', lw: 6 });
    face(g, 500, 650, 50);
    g.ell(GC[0], GC[1], GR, GR, { fill: '#dff3ff', lw: 7 });

    g.sec('fx');             // the animated background, inside the glass
    const s = vstate(a), fx = [fxWaves, fxNet, fxBirds][s];
    g.clip(ellPts(GC[0], GC[1], GR - 12, GR - 12, 72), () => fx(g, a));
    g.sec('hero');           // the site on top of it
    g.rect(340, 240, 320, 96, 48, { fill: '#ffffff', lw: 6 });
    g.text('Hello', 500, 290, { size: 64, weight: 800, color: VT });
    g.rect(420, 360, 160, 56, 28, { fill: '#ffd23f', lw: 5 });
    g.text('Start', 500, 390, { size: 30, weight: 800, color: INK });
    g.sec('flakes');         // snow and the glass highlight float in front
    for (const [x, y, r] of [[330, 150, 12], [680, 130, 9], [300, 440, 10], [710, 420, 13], [560, 116, 8]]) g.ell(x, y, r, r, { fill: '#ffffff', lw: 4, grain: false });
    g.line(arcPts(GC[0], GC[1], GR - 36, GR - 36, Math.PI * 1.12, Math.PI * 1.36, 10), { ink: '#ffffff', lw: 10 });
    g.sec();
  },
  parts: {
    fx: { z: 0.016, pivot: GC, anim: 20, motion: (a) => ({ s: 1 + 0.02 * (jolt(a, VSW[0], 16, 6) + jolt(a, VSW[1], 16, 6)) }) },
    hero: { z: 0.026, pivot: [500, 330], motion: (a) => ({ y: -6 * Math.sin(a * 1.6) * on(a), s: 1 + 0.06 * (jolt(a, VSW[0], 18, 6) + jolt(a, VSW[1], 18, 6)) }) },
    flakes: { z: 0.034, pivot: GC, motion: (a) => ({ y: 10 * Math.sin(a * 1.2) * on(a), r: 0.05 * Math.sin(a * 0.8) * on(a) }) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the effect in use lights up
      const y = h / 2, s = vstate(a); let x = 180;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#10243a', lw: 6 });
      g.text('VANTA.', 40, y, { size: 32, font: 'mono', weight: 800, color: '#9cc6ff', align: 'left' });
      FX.forEach((n, i) => { const wd = n.length * 20 + 40, sel = i === s;
        g.rect(x, y - 30, wd, 60, 30, { fill: sel ? VT : '#1f3b5a', lw: 4, grain: false });
        g.text(n, x + wd / 2, y + 2, { size: 30, font: 'mono', weight: 800, color: '#ffffff' }); x += wd + 14; });
      g.text('three.js', 960, y + 2, { size: 30, font: 'mono', weight: 700, color: '#9cc6ff', align: 'right' });
    } },
};
