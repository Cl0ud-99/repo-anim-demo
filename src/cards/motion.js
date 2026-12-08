import { INK, rectPts, ellPts, starPts, rotPts } from '../g.js';
import { ease, on, hop, squash } from '../mo.js';
import { FILL, face, pointer, typeRuns, icon, quad } from './kit.js';
import { autoanimate, rive, theatrejs } from './motion2.js';
import { popmotion, swiper, vantajs } from './motion3.js';
import { tsparticles, typedjs, barbajs, mojs } from './motion4.js';

// Theme "motion": web animation and interaction libraries.
const io2 = (f) => (f < 0.5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2);   // power2.inOut
// gsap: the ball tweens along a motion path and back; the dot on the ease graph follows the same tween
const S0 = [120, 470], C0 = [450, 30], E0 = [870, 330], PATH = quad(S0, C0, E0, 40);
const tw = (a) => { const u = (a * 0.42) % 1, f = Math.min(1, Math.max(0, (u < 0.5 ? u : 1 - u) * 2.5 - 0.125)); return { f, e: io2(f) }; };
const qpt = (p) => { const u = 1 - p; return [u * u * S0[0] + 2 * u * p * C0[0] + p * p * E0[0], u * u * S0[1] + 2 * u * p * C0[1] + p * p * E0[1]]; };

export const gsap = {
  title: 'GSAP', color: '#2e8b1f', sub: ['timelines that animate', 'anything on the web'], repo: 'greensock/GSAP',
  w: 0.62, h: 0.42,
  draw(g, w, h, a = 0) {
    g.rect(8, 8, w - 16, h - 16, 44, { fill: '#232b3b', lw: 7, grainK: 0.4 });
    // Two-segment dashes, three-segment gaps: round marker caps must not close the gaps.
    for (let i = 0; i < 39; i += 5) g.line(PATH.slice(i, Math.min(i + 3, PATH.length)), { lw: 7, ink: '#88ce02', jit: 0.3 });
    for (const [x, y] of [S0, E0]) g.shape(ellPts(x, y, 50, 50, 30), { fill: null, ink: '#4b5563', lw: 5 });
    for (const [x, y, r] of [[320, 120, 14], [640, 470, 11], [560, 110, 9]]) g.shape(starPts(x, y, r, r * 0.4, 4), { fill: '#f7d23a', ink: null });
    // ease graph
    g.rect(600, 410, 340, 230, 24, { fill: '#3a465e', lw: 5, grainK: 0.4 });
    g.line([[640, 450], [640, 600], [910, 600]], { lw: 4, ink: '#6b7280' });
    g.line(Array.from({ length: 31 }, (_, i) => [640 + 260 * i / 30, 600 - 150 * io2(i / 30)]), { lw: 7, ink: '#88ce02', jit: 0.3 });
    g.text('power2.inOut', 620, 446, { size: 24, font: 'mono', weight: 700, color: '#cbd5e1', align: 'left' });
    g.sec('edot'); g.ell(640, 600, 15, 15, { fill: '#ffffff', lw: 4 });
    g.sec('code');
    g.rect(50, 36, 560, 78, 39, { fill: '#0f131a', lw: 5 });
    typeRuns(g, [['gsap', '#88ce02'], ['.to(', '#e5e7eb'], ['".ball"', '#fde68a'], [', { x: ', '#e5e7eb'], ['750', '#ff9ad0'], [' })', '#e5e7eb']], 99, 92, 76, { size: 28 });
    g.sec('ball'); g.ell(S0[0], S0[1], 48, 48, { fill: '#88ce02', lw: 6 }); face(g, S0[0], S0[1] + 2, 44);
    g.sec();
  },
  parts: {
    ball: { z: 0.026, pivot: S0, motion: (a) => { const k = on(a), { f, e } = tw(a), [x, y] = qpt(e), v = f > 0 && f < 1 ? (f < 0.5 ? 2 * f : 2 - 2 * f) : 0;
      return { x: (x - S0[0]) * k, y: (y - S0[1]) * k, r: 0.5 * (e - 0.5) * k, sx: 1 + 0.16 * v * k, sy: 1 - 0.1 * v * k }; } },
    edot: { z: 0.016, pivot: [640, 600], motion: (a) => { const k = on(a), { f, e } = tw(a); return { x: 260 * f * k, y: -150 * e * k }; } },
    code: { z: 0.018, pivot: [330, 114], motion: (a) => { const k = on(a); return { r: 0.03 * Math.sin(a * 2.3) * k, y: -5 * Math.sin(a * 3.1) * k }; } },
  },
  front: { w: 0.6, h: 0.075, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // one timeline sweep, complete before the 2.6s redraw freeze
      g.rect(6, 6, w - 12, h - 12, (h - 12) / 2, { fill: '#1e2430', lw: 6 });
      for (const [x, l, c, s] of [[100, 240, '#88ce02', 'x'], [300, 220, '#5cc8ff', 'rotate'], [480, 230, '#ff9ad0', 'scale']]) {
        g.rect(x, h / 2 - 24, l, 48, 14, { fill: c, ink: null }); g.text(s, x + 18, h / 2 + 1, { size: 28, font: 'mono', weight: 700, color: '#10141c', align: 'left' }); }
      const p = ease((a - 0.15) / 2.15), px = 100 + 610 * p;
      g.rect(px - 4, h / 2 - 40, 8, 80, 4, { fill: '#ffffff', ink: null }); g.shape([[px - 14, 12], [px + 14, 12], [px, 28]], { fill: '#ffffff', ink: null });
      g.text(`tl ${p.toFixed(2)}`, 860, h / 2 + 2, { size: 36, font: 'mono', weight: 700, color: '#88ce02' });
    } },
};

// motion: a box on a spring is pulled down by the pointer and let go; a profile card swipes and springs back
const T = 2.2, spr = (a) => { const u = a % T; return (u < 0.6 ? 130 * ease(u / 0.6) : 130 * Math.exp(-(u - 0.6) * 3.4) * Math.cos((u - 0.6) * 13)) * on(a, 0.3, 0.4); };
const COIL = [[260, 134], ...Array.from({ length: 12 }, (_, i) => [i % 2 ? 300 : 220, 150 + i * 20]), [260, 400]];
export const motion = {
  title: 'Motion', color: '#7a2cbf', sub: ['springs and gestures', 'for React and JS'], repo: 'motiondivision/motion',
  w: 0.5, h: 0.46,
  draw(g, w, h, a = 0) {
    g.rect(20, 50, 960, 860, 44, { fill: '#f3e8ff', lw: 6 });
    g.rect(110, 100, 300, 34, 12, { fill: '#5b3d8f', lw: 5 });
    g.shape(rotPts(rectPts(600, 230, 310, 380, 30), 755, 610, -0.1), { fill: '#ddd6fe', lw: 5 });
    g.shape(rotPts(rectPts(600, 230, 310, 380, 30), 755, 610, 0.06), { fill: '#e9d5ff', lw: 5 });
    g.rect(60, 770, 440, 120, 30, { fill: '#1e1b2e', lw: 5 });
    typeRuns(g, [['type: ', '#c4b5fd'], ['"spring"', '#fde68a'], [',', '#e5e7eb']], 99, 92, 808, { size: 32 });
    typeRuns(g, [['stiffness: ', '#c4b5fd'], ['300', '#ff9ad0']], 99, 92, 852, { size: 32 });
    g.sec('coil'); g.line(COIL, { lw: 8, ink: '#3b2f4a' });
    g.sec('box'); g.rect(160, 400, 200, 200, 36, { fill: '#ffd23f', lw: 7 }); face(g, 260, 500, 72);
    g.sec('hand'); pointer(g, 330, 590, 1.2);
    g.sec('swipe');
    g.rect(600, 230, 310, 380, 30, { fill: '#ffffff', lw: 6 });
    g.ell(755, 350, 72, 72, { fill: '#fca5a5', lw: 6 }); face(g, 755, 354, 60);
    g.rect(660, 450, 190, 20, 10, { fill: '#e4e4e7', ink: null }); g.rect(690, 486, 130, 20, 10, { fill: '#e4e4e7', ink: null });
    icon(g, 'heart', 755, 560, 0.7, '#e0443e', 9, '#ffd1d1');
    g.sec('btn');
    g.rect(590, 690, 330, 104, 52, { fill: '#a855f7', lw: 6 }); g.text('hover me', 755, 743, { size: 46, weight: 800, color: '#ffffff' });
    pointer(g, 860, 760, 0.9);
    g.sec();
  },
  parts: {
    coil: { z: 0.012, pivot: [260, 134], motion: (a) => ({ sy: (266 + spr(a)) / 266 }) },
    box: { z: 0.022, pivot: [260, 400], motion: (a) => { const d = spr(a); return { y: d, sx: 1 - 0.0005 * d, sy: 1 + 0.0007 * d, r: 0.0006 * d }; } },
    hand: { z: 0.03, pivot: [330, 590], motion: (a) => { const u = a % T, k = on(a, 0.3, 0.4);
      if (u < 0.6 || k < 1) return { y: spr(a) };
      if (u < 1.0) return { x: 160 * ease((u - 0.6) / 0.4), y: 130 + 30 * ease((u - 0.6) / 0.4) };
      if (u > T - 0.35) return { x: 160 * (1 - ease((u - T + 0.35) / 0.35)), y: 30 * (1 - ease((u - T + 0.35) / 0.35)) };
      return { vis: false }; } },
    swipe: { z: 0.018, pivot: [755, 610], delay: 0.1, motion: (a) => { const u = a % 2.6, k = on(a, 0.4);
      const f = u < 0.45 ? ease(u / 0.45) : u < 0.7 ? 1 : Math.exp(-(u - 0.7) * 5) * Math.cos((u - 0.7) * 9);
      return { x: 40 * f * k, r: 0.075 * f * k }; } },
    btn: { z: 0.02, pivot: [755, 742], delay: 0.2, motion: (a) => ({ s: 1 + 0.07 * (0.5 + 0.5 * Math.sin(a * 3.4)) * on(a) }) },
  },
  front: { w: 0.5, h: 0.07, dz: 0.06, anim: 20,
    draw(g, w, h, a = 0) {   // the spring curve traces itself out
      g.rect(6, 6, w - 12, h - 12, 26, { fill: '#1e1b2e', lw: 6, grain: false });
      const n = Math.max(2, Math.round(60 * Math.min(1, a / 1.4))), pts = [];
      for (let i = 0; i <= n; i++) { const x = i / 60; pts.push([60 + x * 640, h / 2 - 40 * Math.exp(-x * 3.2) * Math.cos(x * 16)]); }
      g.line(pts, { lw: 7, ink: '#c084fc', jit: 0.3 }); const [ex, ey] = pts[pts.length - 1]; g.ell(ex, ey, 13, 13, { fill: '#ffffff', ink: null });
      g.text('spring', 850, h / 2 + 2, { size: 40, font: 'mono', weight: 700, color: '#fde68a' });
    } },
};

// anime.js: the letters bounce in a stagger, a ripple runs out through the dot grid and settles
const LET = ['a', 'n', 'i', 'm', 'e'], LC = ['#ff5d73', '#ffb347', '#ffe066', '#6be3a1', '#5cc8ff'];
export const animejs = {
  title: 'anime.js', color: '#d6334f', sub: ['one light API for', 'JS animation'], repo: 'juliangarnier/anime',
  w: 0.62, h: 0.5, anim: 20,
  draw(g, w, h, a = 0) {
    g.rect(8, 8, w - 16, h - 16, 44, { fill: '#342c3f', lw: 7, grainK: 0.4 });
    const R = (a - 0.15) * 520;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) {
      const x = 140 + c * 90, y = 476 + r * 74, d = Math.hypot(x - 500, y - 587), k = a > 0.15 ? Math.exp(-(((d - R) / 60) ** 2)) : 0;
      // These small bulbs are colour accents; a second heavy ring would swallow their centres.
      g.ell(x, y - 18 * k, 18 + 10 * k, 18 + 10 * k, { fill: k > 0.35 ? LC[(r + c) % 5] : '#8a78a0', ink: null, grain: false }); }
    LET.forEach((ch, i) => { g.sec('l' + i); g.text(ch, 160 + i * 170, 262, { size: 160, font: 'title', weight: 400, color: LC[i], stroke: INK, slw: 14 }); });
    g.sec('chip');
    g.rect(355, 34, 290, 74, 37, { fill: '#ff5d73', lw: 5 }); g.text('stagger(90)', 500, 72, { size: 34, font: 'mono', weight: 800, color: '#2b0a12' });
    g.sec();
  },
  parts: {
    ...Object.fromEntries(LET.map((_, i) => ['l' + i, { z: 0.018 + i * 0.002, pivot: [160 + i * 170, 330], delay: i * 0.09,
      motion: (a) => { const k = on(a, 0.3 + i * 0.09, 0.3), b = hop(a - i * 0.09, 4.2); return { y: -42 * b * k, ...squash(b, k, 0.14) }; } }])),
    chip: { z: 0.026, pivot: [500, 108], delay: 0.5, motion: (a) => { const k = on(a, 0.55); return { r: 0.05 * Math.sin(a * 2.6) * k, s: 1 + 0.05 * Math.sin(a * 5.2) * k }; } },
  },
  front: { w: 0.58, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // squares make a quarter turn one after another, then rest
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#2b2533', lw: 6, grain: false });
      for (let i = 0; i < 8; i++) { const e = ease((a - 0.2 - i * 0.09) / 0.6), x = 90 + i * 82, y = h / 2 - 16 * Math.sin(Math.PI * e);
        g.shape(rotPts(rectPts(x - 26, y - 26, 52, 52, 10), x, y, e * Math.PI / 2), { fill: LC[i % 5], lw: 4, grain: false }); }
      g.text('rotate: 90', 850, h / 2 + 2, { size: 36, font: 'mono', weight: 700, color: '#ffe066' });
    } },
};

// React Spring: a spring-supported cut-paper bird, not another dragged UI square.
// A single tug is released with zero initial velocity, then the physical damping settles.
const BIRD_FOOT = [405, 420], SPRING_FOOT = [405, 672];
const BIRD_COIL = [[405, 420], [405, 442], [350, 462], [460, 498], [350, 534], [460, 570], [350, 606], [405, 644], [405, 672]];
const birdTug = (a) => {
  const t = Math.max(0, a);
  if (t <= 0.24 || t >= 2.4) return 0;
  if (t < 0.7) return 90 * ease((t - 0.24) / 0.46);
  const u = t - 0.7;
  return 90 * Math.exp(-4.4 * u) * (Math.cos(13.2 * u) + Math.sin(13.2 * u) / 3) * (1 - ease((t - 2) / 0.4));
};

export const reactspring = {
  title: 'React Spring', color: '#237f80', sub: ['spring-physics', 'animation for React'], repo: 'pmndrs/react-spring',
  w: 0.56, h: 0.48, artSpeed: 3,
  draw(g, w, h, a = 0) {
    g.rect(20, 32, w - 40, h - 64, 46, { fill: '#e9e2f4', lw: 7 });
    g.text('a little physics', 500, 104, { size: 44, font: 'serif', italic: true, weight: 400, color: '#574267' });
    // The spring is planted on a solid toy pedestal; the paper mass sits on its free end.
    g.rect(115, 690, 650, 90, 24, { fill: '#60507f', lw: 7 });
    g.rect(170, 775, 112, 25, 10, { fill: '#f2d457', lw: 5 });
    g.rect(598, 775, 112, 25, 10, { fill: '#f2d457', lw: 5 });
    g.rect(338, 663, 134, 31, 10, { fill: '#60cfc4', lw: 5 });
    g.text('pull, release, settle', 440, 737, { size: 33, weight: 800, color: '#ffffff' });
    // Sparse registration marks are long, open strokes, not tiny dotted construction lines.
    g.line([[205, 429], [244, 429]], { lw: 5, ink: '#9b8cb5' });
    g.line([[575, 429], [614, 429]], { lw: 5, ink: '#9b8cb5' });
    g.sec('spring');
    g.line(BIRD_COIL, { lw: 9, ink: '#3e3454', jit: 0.5 });
    g.sec('paperBird');
    g.shape([[250, 320], [220, 245], [355, 292], [435, 240], [515, 255], [540, 295], [595, 315], [540, 338], [520, 400], [410, 420], [300, 390]], { fill: '#60cfc4', lw: 7 });
    g.shape([[355, 292], [345, 368], [449, 331]], { fill: '#f2d457', lw: 5 });
    g.flat([[541, 300], [580, 315], [540, 328]], '#ff9a76');
    g.ell(498, 296, 9, 10, { fill: INK, ink: null, grain: false, sketch: false });
    g.ell(501, 293, 3, 3, { fill: '#ffffff', ink: null, grain: false, sketch: false });
    g.line([[484, 337], [498, 347], [513, 336]], { lw: 5 });
    g.sec('pullTab');
    // The cord starts at the same pivot as the mass, so its swinging tag stays attached.
    g.line([[405, 420], [622, 465], [622, 506]], { lw: 5, ink: '#7d5074' });
    g.shape([[565, 506], [605, 484], [643, 484], [683, 506], [683, 581], [565, 581]], { fill: '#f3a5bd', lw: 6 });
    g.ell(623, 506, 8, 8, { fill: '#7d5074', ink: null, grain: false, sketch: false });
    g.text('pull', 624, 548, { size: 34, weight: 800 });
    g.sec();
  },
  parts: {
    spring: { z: 0.014, pivot: SPRING_FOOT, motion: (a) => ({ sy: (252 - birdTug(a)) / 252 }) },
    paperBird: { z: 0.027, pivot: BIRD_FOOT, delay: 0.06, motion: (a) => {
      const d = birdTug(a), k = d / 90;
      return { y: d, sx: 1 + 0.025 * k, sy: 1 - 0.04 * k };
    } },
    pullTab: { z: 0.032, pivot: BIRD_FOOT, delay: 0.12, motion: (a) => {
      const u = Math.max(0, a - 0.7), d = birdTug(a);
      return { y: d, r: a >= 2.4 ? 0 : 0.055 * Math.exp(-4.6 * u) * Math.sin(13.2 * u) * on(a, 0.7, 0.1) * (1 - ease((a - 2) / 0.4)) };
    } },
  },
  front: { w: 0.56, h: 0.09, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {
      const d = birdTug(a), end = 330 - d * 0.9, y = h / 2 + 12;
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#352c49', lw: 6, grainK: 0.5 });
      g.text('tension', 72, 36, { size: 30, color: '#f2d457', align: 'left' });
      g.text('friction', 552, 36, { size: 30, color: '#60cfc4', align: 'left' });
      g.line([[65, y], ...Array.from({ length: 8 }, (_, i) => [87 + (end - 114) * i / 7, y + (i % 2 ? 14 : -14)]), [end, y]], { lw: 5, ink: '#f2d457', jit: 0.3 });
      g.ell(end, y, 23, 23, { fill: '#60cfc4', lw: 5 });
      // A paper strip is slowed between brake pads, driven by the very same tug.
      g.rect(565 + d * 0.5, y - 11, 280, 22, 7, { fill: '#f3a5bd', ink: null });
      g.rect(670, y - 35, 72, 19, 7, { fill: '#60cfc4', lw: 5 });
      g.rect(670, y + 16, 72, 19, 7, { fill: '#60cfc4', lw: 5 });
      g.shape([[851 + d * 0.5, y - 19], [879 + d * 0.5, y], [851 + d * 0.5, y + 19]], { fill: '#f3a5bd', ink: null });
    } },
};

// Lenis: the long paper page is really clipped inside a browser. Its thumb and
// roller ticks share the page's eased travel; all illustration redraws settle by 2.4s.
const scrollProgress = (a) => ease((Math.max(0, a) - 0.24) / 2.12);
const scrollPressure = (a) => { const p = Math.min(1, Math.max(0, (a - 0.24) / 2.12)); return 4 * p * (1 - p); };
const RIBBON_TRAVEL = 1420 - 492, THUMB_TRAVEL = 312;
const RIBBON_VIEW = rectPts(125, 192, 530, 492, 9);
const WHEEL_VIEW = rectPts(849, 358, 34, 72, 12);

export const lenis = {
  title: 'Lenis', color: '#c05d48', sub: ['smooth scrolling', 'that still feels native'], repo: 'darkroomengineering/lenis',
  w: 0.62, h: 0.51, artSpeed: 3,
  draw(g, w, h, a = 0) {
    g.rect(16, 24, w - 32, h - 48, 44, { fill: '#e2eaf1', lw: 7 });
    g.rect(80, 55, 660, 686, 38, { fill: '#405264', lw: 7 });
    g.rect(99, 76, 622, 84, 23, { fill: '#b8ccdc', lw: 5 });
    for (const [x, c] of [[130, '#f28c77'], [170, '#f2d457'], [210, '#85c9bb']]) g.ell(x, 116, 10, 10, { fill: c, ink: null, grain: false, sketch: false });
    g.rect(255, 91, 435, 50, 18, { fill: '#e9f0f3', ink: null });
    g.text('lenis / scroll', 470, 117, { size: 28, font: 'mono', color: '#405264' });
    g.rect(110, 178, 600, 520, 20, { fill: '#b8ccdc', lw: 5 });
    g.rect(677, 196, 18, 482, 9, { fill: '#243547', ink: null, grain: false });
    // A broad, readable mouse silhouette; the rolling ribs are their own clipped sticker part.
    g.rect(800, 316, 134, 202, 61, { fill: '#fff7e8', lw: 7 });
    g.line([[867, 320], [867, 348]], { lw: 5 });
    g.line([[806, 410], [844, 410]], { lw: 5 });
    g.line([[890, 410], [929, 410]], { lw: 5 });
    g.line([[866, 556], [866, 620]], { lw: 7, ink: '#c05d48' });
    g.shape([[842, 603], [866, 630], [890, 603]], { fill: '#f28c77', lw: 5 });
    g.text('one long page', 410, 766, { size: 32, weight: 800, color: '#405264' });
    g.sec('ribbon');
    g.clip(RIBBON_VIEW, () => {
      const y = 192 - RIBBON_TRAVEL * scrollProgress(a);
      g.rect(126, y, 528, 1420, 7, { fill: '#fff7e8', lw: 5 });
      g.text('Take the', 168, y + 63, { size: 53, font: 'title', weight: 400, align: 'left' });
      g.text('long way.', 168, y + 131, { size: 53, font: 'title', weight: 400, align: 'left' });
      g.rect(160, y + 190, 458, 242, 22, { fill: '#85c9bb', lw: 5 });
      g.ell(531, y + 249, 35, 35, { fill: '#f2d457', ink: null });
      g.shape([[171, y + 413], [284, y + 291], [374, y + 370], [470, y + 306], [607, y + 413]], { fill: '#5e869c', lw: 5 });
      g.line([[231, y + 397], [289, y + 340], [321, y + 364]], { lw: 6, ink: '#d8eaf0' });
      g.text('One continuous page', 166, y + 482, { size: 32, weight: 800, align: 'left' });
      g.rect(167, y + 521, 424, 16, 8, { fill: '#b8ccdc', ink: null });
      g.rect(167, y + 556, 346, 16, 8, { fill: '#b8ccdc', ink: null });
      g.rect(160, y + 625, 458, 239, 22, { fill: '#f4b4a1', lw: 5 });
      g.text('Soft turns.', 389, y + 679, { size: 42, font: 'title', weight: 400 });
      // A paper road inside the page, not an easing/data plot.
      g.line([[216, y + 807], [300, y + 807], [364, y + 747], [441, y + 747], [551, y + 802]], { lw: 20, ink: '#fff7e8', jit: 0.6 });
      g.text('Still in control.', 166, y + 960, { size: 35, font: 'title', weight: 400, align: 'left' });
      g.rect(160, y + 1003, 458, 219, 22, { fill: '#a5bcd5', lw: 5 });
      g.ell(389, y + 1112, 65, 65, { fill: '#f2d457', lw: 5 });
      icon(g, 'check', 389, y + 1112, 0.75, '#405264', 7);
      g.rect(167, y + 1270, 424, 16, 8, { fill: '#b8ccdc', ink: null });
      g.rect(167, y + 1305, 304, 16, 8, { fill: '#b8ccdc', ink: null });
      g.text('Same page. Less jolt.', 390, y + 1370, { size: 28, color: '#405264', weight: 800 });
    });
    g.sec('scrollbar');
    g.rect(673, 198, 26, 166, 13, { fill: '#f28c77', lw: 5 });
    g.sec('wheel');
    g.rect(845, 354, 42, 80, 18, { fill: '#405264', lw: 5 });
    g.clip(WHEEL_VIEW, () => {
      const travel = 216 * scrollProgress(a);
      for (let i = -10; i < 5; i++) g.rect(852, 356 + i * 24 + travel, 28, 8, 4, { fill: '#f28c77', ink: null, grain: false, sketch: false });
    });
    g.sec();
  },
  parts: {
    ribbon: { z: 0.012, pivot: [390, 438], anim: 20, motion: () => ({}) },
    scrollbar: { z: 0.023, pivot: [686, 281], motion: (a) => ({ y: THUMB_TRAVEL * scrollProgress(a) }) },
    wheel: { z: 0.029, pivot: [866, 394], anim: 20, motion: (a) => ({ sy: 1 - 0.045 * scrollPressure(a) }) },
  },
  front: { w: 0.6, h: 0.09, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#283b4b', lw: 6, grainK: 0.5 });
      g.rect(52, 23, 296, 104, 17, { fill: '#b8ccdc', lw: 5 });
      g.clip(rectPts(66, 34, 268, 82, 9), () => {
        const y = 34 - 148 * scrollProgress(a);
        g.rect(66, y, 268, 230, 0, { fill: '#fff7e8', ink: null });
        for (let i = 0; i < 4; i++) {
          g.rect(82, y + 13 + i * 56, 233, 39, 8, { fill: ['#85c9bb', '#f4b4a1', '#a5bcd5', '#f2d457'][i], ink: null });
          g.rect(98, y + 26 + i * 56, 130, 12, 6, { fill: '#fff7e8', ink: null });
        }
      });
      g.line([[389, h / 2], [468, h / 2]], { lw: 7, ink: '#85c9bb' });
      g.line([[447, h / 2 - 20], [469, h / 2], [447, h / 2 + 20]], { lw: 7, ink: '#85c9bb' });
      g.text('smooth scroll', 717, h / 2 + 1, { size: 41, weight: 800, color: '#fff7e8' });
    } },
};

const PLAN = [
  ['GSAP', 'timelines that animate', 'anything on the web', 'greensock/GSAP'],
  ['Motion', 'springs and gestures', 'for React and JS', 'motiondivision/motion'],
  ['anime.js', 'one light API for', 'JS animation', 'juliangarnier/anime'],
  ['React Spring', 'spring-physics', 'animation for React', 'pmndrs/react-spring'],
  ['Lenis', 'smooth scrolling', 'that still feels native', 'darkroomengineering/lenis'],
  ['AutoAnimate', 'one line of code adds', 'motion to your lists', 'formkit/auto-animate'],
  ['Rive', 'interactive animation', 'with state machines', 'rive-app/rive-wasm'],
  ['Theatre.js', 'a motion design', 'editor for the web', 'theatre-js/theatre'],
  ['Popmotion', 'small functions for', 'tweens and physics', 'Popmotion/popmotion'],
  ['Swiper', 'touch sliders that', 'swipe smoothly', 'nolimits4web/swiper'],
  ['Vanta.js', 'animated 3D', 'website backgrounds', 'tengbao/vanta'],
  ['tsParticles', 'confetti, particles', 'and fireworks', 'tsparticles/tsparticles'],
  ['Typed.js', 'text that types', 'itself out', 'mattboldt/typed.js'],
  ['Barba.js', 'smooth transitions', 'between pages', 'barbajs/barba'],
  ['mo.js', 'bursts and shapes', 'for motion graphics', 'mojs/mojs'],
].map(([title, s1, s2, repo]) => ({ title, sub: [s1, s2], repo }));

export const CARDS_MOTION = { gsap, motion, animejs, reactspring, lenis, autoanimate, rive, theatrejs, popmotion, swiper, vantajs,
  tsparticles, typedjs, barbajs, mojs };
// all 15 slots drawn, in the PLAN order: 1-5 here, 6-8 motion2.js, 9-11 motion3.js, 12-15 motion4.js
export const THEME_MOTION = { label: 'Web motion & interaction', ids: ['gsap', 'motion', 'animejs', 'reactspring', 'lenis',
  'autoanimate', 'rive', 'theatrejs', 'popmotion', 'swiper', 'vantajs', 'tsparticles', 'typedjs', 'barbajs', 'mojs'], plan: PLAN };
