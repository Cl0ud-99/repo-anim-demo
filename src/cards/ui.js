import { INK, rectPts, starPts, wavePts, arcPts } from '../g.js';
import { ease, on, hop, squash, beat, jolt } from '../mo.js';
import { FILL, face, pointer, typeRuns, icon } from './kit.js';
import { mui, chakra, antd, daisyui } from './ui2.js';
import { headlessui, mantine, heroicons } from './ui3.js';
import { openprops, pandacss, unocss } from './ui4.js';

// Theme "ui": front-end components and styling. Same drawing language as art1-5 (frame units, 1000 wide, y down).
const cl = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
// tailwind: classes are typed into the editor and the button picks each one up as it lands
const TYPE0 = 0.1, CPS = 30, typed = (a) => Math.floor(Math.max(0, a - TYPE0) * CPS);
const landed = [10, 22, 31].map((n) => TYPE0 + n / CPS);
const click = (a) => Math.max(0, Math.sin(a * 5)) ** 12 * on(a, 1.2, 0.3);

export const tailwind = {
  title: 'Tailwind CSS', color: '#0b7fb3', sub: ['style anything with', 'utility classes'], repo: 'tailwindlabs/tailwindcss',
  w: 0.62, h: 0.42, anim: 12,
  draw(g, w, h, a = 0) {
    g.rect(8, 8, w - 16, h - 16, 44, { fill: '#cfeefa', lw: 7 });
    for (const [x, y, r] of [[655, 190, 20], [945, 430, 16], [620, 520, 13]]) g.shape(starPts(x, y, r, r * 0.42, 4), { fill: '#ffd93b', lw: 4 });
    // code editor: three classes get typed, one per line, cursor blinking at the end
    g.rect(48, 150, 500, 330, 26, { fill: '#1b2440', lw: 6, grainK: 0.35 });
    for (const [k, c] of [[0, '#ff5f57'], [1, '#febc2e'], [2, '#28c840']]) g.ell(84 + k * 34, 180, 10, 10, { fill: c, ink: null, grain: false });
    const n = typed(a), o = { size: 34, align: 'center' }, L = [10, 12, 9];
    typeRuns(g, [['<', '#7dd3fc'], ['button', '#ff9ad0'], [' class=', '#7dd3fc'], ['"', '#fde68a']], 99, 76, 232, o);
    let cx = 0, cy = 0, left = n;
    ['bg-sky-400', 'rounded-full', 'shadow-lg'].forEach((s, i) => { const k = cl(left, 0, L[i]); left -= L[i];
      const x = typeRuns(g, [[s, '#9be36b']], k, 116, 282 + i * 50, o); if (k > 0 || i === 0) { cx = x; cy = 282 + i * 50; } });
    if (n >= 31) cx = typeRuns(g, [['"', '#fde68a'], ['>', '#7dd3fc']], 99, cx, cy, o);
    typeRuns(g, [['Go!', '#ffffff'], ['</', '#7dd3fc'], ['button', '#ff9ad0'], ['>', '#7dd3fc']], 99, 76, 440, o);
    if (n < 31) g.rect(cx + 3, cy - 19, 14, 38, 3, { fill: '#f1f5f9', ink: null, grain: false, sketch: false });
    g.sec('palette');   // the sky colour scale
    ['#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#0ea5e9', '#0369a1'].forEach((c, i) => g.rect(70 + i * 76, 48, 62, 62, 16, { fill: c, lw: 5 }));
    g.sec('wind');      // two gusts of wind drifting across
    g.line(wavePts(640, 880, 78, 12, 1.4, 0.3), { lw: 10, ink: '#4f9fc8' }); g.line(arcPts(880, 62, 18, 18, Math.PI / 2, Math.PI * 2.1, 14), { lw: 10, ink: '#4f9fc8' });
    g.line(wavePts(700, 920, 128, 10, 1.2, 1.8), { lw: 9, ink: '#4f9fc8' });
    g.sec('btn');       // the button: grey box -> sky fill -> pill -> shadow, each step when its class lands
    const s1 = n >= 10, s2 = n >= 22, s3 = n >= 31, bw = s3 ? 260 : 230, bh = s3 ? 112 : 100, r = s2 ? bh / 2 : 10;
    if (s3) g.rect(790 - bw / 2 + 6, 300 - bh / 2 + 16, bw, bh, r, { fill: '#1d6f97', lw: 5, grain: false });
    g.rect(790 - bw / 2, 300 - bh / 2, bw, bh, r, { fill: s1 ? '#38bdf8' : '#e4e4e7', lw: 6 });
    g.text('Go!', 790, 302, { size: 60, weight: 800, color: s1 ? '#ffffff' : '#71717a', stroke: s1 ? '#0b5c85' : null, slw: 8 });
    g.sec('cursor'); pointer(g, 850, 330, 1.15);
    g.sec();
  },
  parts: {
    palette: { z: 0.016, pivot: [290, 80], motion: (a) => { const k = on(a); return { r: 0.04 * Math.sin(a * 2.1) * k, y: -6 * Math.sin(a * 3.3) * k }; } },
    wind: { z: 0.02, pivot: [780, 100], motion: (a) => { const k = on(a); return { x: 28 * Math.sin(a * 1.5) * k, y: 4 * Math.sin(a * 3) * k }; } },
    btn: { z: 0.024, pivot: [790, 356], anim: 12, motion: (a) => { const j = landed.reduce((s, t) => s + jolt(a, t, 26, 7), 0);
      return { s: 1 + 0.13 * j - 0.07 * click(a), y: -5 * Math.sin(a * 2.4) * on(a) }; } },
    cursor: { z: 0.032, pivot: [850, 330], delay: 0.3, motion: (a) => { const k = on(a, 0.3);
      return { x: 14 * Math.sin(a * 1.3) * k, y: 10 * Math.sin(a * 1.9) * k - 8 * click(a), s: 1 - 0.12 * click(a) }; } },
  },
  front: { w: 0.6, h: 0.075, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // utility chips light up one after another
      g.rect(6, 6, w - 12, h - 12, (h - 12) / 2, { fill: '#1b2440', lw: 6 });
      const chips = ['flex', 'p-6', 'gap-4', 'text-xl', 'font-bold', 'md:grid'], hi = cl(Math.floor((a - 0.1) * 3), 0, chips.length - 1); let x = 52;
      chips.forEach((s, i) => { const wd = s.length * 18 + 28, lit = a > 0.1 && i <= hi;
        g.rect(x, h / 2 - 30 - (lit ? 4 : 0), wd, 60 + (lit ? 8 : 0), 30, { fill: lit ? '#38bdf8' : '#2e3a63', ink: null });
        g.text(s, x + wd / 2, h / 2 + 1, { size: 30, font: 'mono', weight: 700, color: lit ? '#0b1a33' : '#cfe8ff' }); x += wd + 14; });
    } },
};

export const shadcn = {
  title: 'shadcn/ui', color: '#1c1414', sub: ['copy-paste components', 'that you own'], repo: 'shadcn-ui/ui',
  w: 0.5, h: 0.46, anim: 12,
  draw(g, w, h, a = 0) {
    g.rect(30, 230, 940, 670, 40, { fill: '#18181b', lw: 7, grainK: 0.4 });
    for (const [k, c] of [[0, '#ff5f57'], [1, '#febc2e'], [2, '#28c840']]) g.ell(84 + k * 38, 272, 12, 12, { fill: c, ink: null, grain: false });
    g.text('components.tsx', 600, 274, { size: 30, font: 'mono', weight: 600, color: '#a1a1aa' });
    g.rect(52, 316, 896, 562, 26, { fill: '#f4f4f5', lw: 5 });
    // checkboxes tick one by one
    ['Accept terms', 'Dark mode', 'Notify me'].forEach((s, i) => { const y = 400 + i * 88, on1 = a > 0.3 + i * 0.3;
      g.rect(90, y - 27, 54, 54, 12, { fill: on1 ? '#18181b' : '#ffffff', lw: 5, grain: false });
      if (on1) g.line([[102, y + 1], [114, y + 13], [132, y - 12]], { lw: 8, ink: '#ffffff' });
      g.text(s, 170, y + 2, { size: 40, weight: 600, align: 'left', color: '#27272a' }); });
    g.rect(90, 684, 420, 18, 9, { fill: '#d4d4d8', lw: 4, grain: false });
    g.rect(90, 762, 190, 80, 20, { fill: '#ffffff', lw: 5 }); g.text('Cancel', 185, 804, { size: 36, weight: 700, color: '#27272a' });
    g.rect(300, 762, 190, 80, 20, { fill: '#18181b', lw: 5 }); g.text('Save', 395, 804, { size: 36, weight: 700, color: '#ffffff' });
    g.rect(640, 372, 210, 100, 50, { fill: '#18181b', lw: 6 });
    // a profile card with a badge
    g.rect(600, 530, 320, 300, 26, { fill: '#ffffff', lw: 5 });
    g.ell(664, 594, 34, 34, { fill: '#fda4af', lw: 5 }); g.text('Ava Lin', 714, 586, { size: 38, weight: 700, align: 'left', color: '#18181b' });
    g.text('@ava', 714, 624, { size: 28, weight: 500, align: 'left', color: '#71717a' });
    g.rect(630, 670, 260, 18, 9, { fill: '#e4e4e7', ink: null }); g.rect(630, 704, 190, 18, 9, { fill: '#e4e4e7', ink: null });
    g.rect(630, 752, 110, 50, 25, { fill: '#18181b', ink: null }); g.text('New', 685, 778, { size: 28, weight: 700, color: '#ffffff' });
    g.sec('knob'); g.ell(300, 693, 32, 32, { fill: '#ffffff', lw: 6 });
    g.sec('toggle'); g.ell(692, 422, 40, 40, { fill: '#ffffff', lw: 5 }); face(g, 692, 424, 34);
    g.sec('clip');       // the clipboard mascot that pasted all of this in
    g.rect(84, 26, 210, 250, 26, { fill: '#c98d55', lw: 6 }); g.rect(106, 66, 166, 190, 12, { fill: '#ffffff', lw: 5 });
    g.rect(140, 8, 98, 48, 16, { fill: '#a1a1aa', lw: 5 }); face(g, 189, 160, 66, { mouth: 'o' });
    g.sec('copied');
    g.rect(330, 40, 330, 116, 44, { fill: '#bbf7d0', lw: 6 }); g.shape([[352, 120], [296, 172], [400, 146]], { fill: '#bbf7d0', lw: 6 });
    g.flat(rectPts(346, 104, 80, 44, 0), '#bbf7d0');
    g.text('Copied!', 470, 100, { size: 54, weight: 800, color: '#14532d' }); g.line([[600, 98], [614, 112], [638, 84]], { lw: 8, ink: '#14532d' });
    g.sec();
  },
  parts: {
    knob: { z: 0.014, pivot: [300, 693], motion: (a) => ({ x: 150 * Math.sin(a * 1.8) * on(a) }) },
    toggle: { z: 0.016, pivot: [692, 422], motion: (a) => { const p = (a % 1.8) / 1.8, f = p < 0.5 ? ease(p / 0.12) : 1 - ease((p - 0.5) / 0.12);
      return { x: 108 * f * on(a), r: 0.4 * Math.sin(Math.PI * f) }; } },
    clip: { z: 0.026, pivot: [189, 276], motion: (a) => { const k = on(a, 0.3), b = hop(a, 3.8); return { y: -30 * b * k, r: 0.05 * Math.sin(a * 3.8) * k, ...squash(b, k, 0.12) }; } },
    copied: { z: 0.032, pivot: [300, 170], delay: 0.35, motion: (a) => { const k = on(a, 0.45); return { r: 0.06 * Math.sin(a * 3) * k, s: 1 + 0.07 * Math.sin(a * 6) * k }; } },
  },
  front: { w: 0.5, h: 0.07, dz: 0.06, anim: 15,
    draw(g, w, h, a = 0) {   // the install command types itself, then a green check
      g.rect(6, 6, w - 12, h - 12, 26, { fill: '#18181b', lw: 6, grain: false });
      const n = Math.floor(Math.max(0, a - 0.1) * 20), y = h / 2 + 2, o = { size: 40 };
      g.text('$', 52, y, { size: 40, font: 'mono', color: '#4ade80' });
      const x = typeRuns(g, [['npx ', '#e4e4e7'], ['shadcn ', '#c4b5fd'], ['add ', '#e4e4e7'], ['button', '#fde68a']], n, 86, y, o);
      if (n < 21) { if (Math.floor(a * 3) % 2 === 0) g.rect(x + 4, h / 2 - 22, 18, 44, 3, { fill: '#e4e4e7', ink: null, grain: false }); }
      else { const s = 1 + 0.18 * Math.sin(Math.PI * on(a, 1.15, 0.4)); g.ell(900, h / 2, 34 * s, 34 * s, { fill: '#4ade80', ink: null }); g.line([[882, h / 2], [896, h / 2 + 14], [920, h / 2 - 14]], { lw: 8, ink: '#14532d' }); }
    } },
};

export const lucide = {
  title: 'Lucide', color: '#c2410c', sub: ['open icons drawn', 'in one clean stroke'], repo: 'lucide-icons/lucide',
  w: 0.62, h: 0.5, anim: 12,
  draw(g, w, h, a = 0) {
    // the big tile: a smiling sun icon gets drawn stroke by stroke on the 24-unit icon grid
    g.rect(60, 70, 400, 400, 44, { fill: '#ffffff', lw: 6 });
    // Major divisions of the 24-unit grid only: colour guides, not a dense mesh of ink.
    for (let k = 1; k < 6; k++) {
      g.rect(60 + k * 400 / 6 - 2, 90, 4, 360, 2, { fill: '#f3dcc2', ink: null, grain: false, sketch: false });
      g.rect(80, 70 + k * 400 / 6 - 2, 360, 4, 2, { fill: '#f3dcc2', ink: null, grain: false, sketch: false });
    }
    const p1 = ease((a - 0.1) / 0.5), ink = '#ea580c';
    if (p1 > 0.01) g.line(arcPts(260, 270, 78, 78, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p1, Math.max(4, Math.round(40 * p1))), { lw: 20, ink, jit: 0.5 });
    for (let i = 0; i < 8; i++) { const e = ease((a - 0.55 - i * 0.05) / 0.12); if (e <= 0) continue;
      const an = -Math.PI / 2 + i * Math.PI / 4, r0 = 112, r1 = 112 + 44 * e;
      g.line([[260 + Math.cos(an) * r0, 270 + Math.sin(an) * r0], [260 + Math.cos(an) * r1, 270 + Math.sin(an) * r1]], { lw: 20, ink, jit: 0.4 }); }
    if (a > 1.05) { g.ell(232, 256, 9, 12, { fill: ink, ink: null, grain: false }); g.ell(288, 256, 9, 12, { fill: ink, ink: null, grain: false });
      g.line(arcPts(260, 272, 34, 26, 0.45, Math.PI - 0.45, 12), { lw: 16, ink }); }
    // the icon set below
    g.rect(60, 540, 880, 200, 44, { fill: '#fff2e0', lw: 6 });
    // Keep the home's small doorway open under the shared coarse-ink mapping.
    ['home', 'search', 'mail', 'user', 'check', 'plus'].forEach((k, i) => icon(g, k, 140 + i * 144, 640, 1.05, INK, k === 'home' ? 7 : 11));
    const tile = (x, y) => g.rect(x - 92, y - 92, 184, 184, 38, { fill: '#ffffff', lw: 6 });
    g.sec('heart'); tile(620, 170); icon(g, 'heart', 620, 170, 1.25, '#e0443e', 12, '#ffd1d1');
    g.sec('star'); tile(840, 170); icon(g, 'star', 840, 170, 1.3, '#d97706', 12, '#fff1b8');
    g.sec('bell'); tile(620, 392);
    g.shape([[565, 440], [580, 420], [580, 380], ...arcPts(620, 382, 40, 46, Math.PI, Math.PI * 2, 14).slice(1, -1), [660, 380], [660, 420], [675, 440]], { fill: '#dbeafe', ink: '#2563eb', lw: 12, jit: 0.5 });
    g.ell(620, 458, 12, 10, { fill: '#2563eb', ink: null }); g.line([[620, 326], [620, 336]], { lw: 12, ink: '#2563eb' });
    g.sec('zap'); tile(840, 392);
    g.shape([[852, 322], [800, 404], [838, 404], [826, 462], [880, 380], [842, 380]], { fill: '#fef08a', ink: '#ca8a04', lw: 12, jit: 0.4 });
    g.sec();
  },
  parts: {
    heart: { z: 0.018, pivot: [620, 170], motion: (a) => ({ s: 1 + 0.14 * beat(a, 1.3) * on(a) }) },
    star: { z: 0.022, pivot: [840, 170], delay: 0.08, motion: (a) => { const k = on(a); return { r: 0.22 * Math.sin(a * 2.2) * k, s: 1 + 0.05 * Math.sin(a * 4.4) * k }; } },
    bell: { z: 0.02, pivot: [620, 310], delay: 0.16, motion: (a) => ({ r: 0.32 * Math.sin(a * 14) * Math.exp(-(a % 1.6) * 2.6) * on(a, 0.35, 0.2) }) },
    zap: { z: 0.024, pivot: [840, 392], delay: 0.24, motion: (a) => { const k = on(a, 0.4), b = hop(a, 3.2); return { y: -16 * b * k, s: 1 + 0.16 * jolt(a % 1.4, 0.15, 26, 6) * k }; } },
  },
  front: { w: 0.58, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // choose a size once; sticker-part motion continues after the redraw window
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#2a2833', lw: 6, grain: false });
      const p = on(a, 0.12, 1.9), y = h / 2;
      g.text('size', 50, y + 2, { size: 36, font: 'mono', color: '#c9c4d6', align: 'left' });
      g.rect(170, y - 6, 320, 12, 6, { fill: '#5b5966', ink: null }); g.rect(170, y - 6, 4 + 316 * p, 12, 6, { fill: '#ea580c', ink: null });
      g.ell(172 + 316 * p, y, 22, 22, { fill: '#ffffff', ink: null });
      g.text(`${Math.round(16 + 32 * p)}px`, 590, y + 2, { size: 38, font: 'mono', color: '#ffffff' });
      const s = 0.45 + 0.35 * p; ['heart', 'star', 'check'].forEach((k, i) => icon(g, k, 730 + i * 95, y, s, '#ffffff', 8));
    } },
};

// Radix: one keyboard transaction, then a settled selection. Only physical paper
// transforms continue outside the 2.6s canvas-redraw window.
const KEY_TIMES = [0.12, 0.66, 1.16, 1.8];
const keyStep = (a) => a < KEY_TIMES[1] ? 0 : a < KEY_TIMES[2] ? 1 : a < KEY_TIMES[3] ? 2 : 3;
const keyPress = (a, i) => on(a, KEY_TIMES[i], 0.07) * (1 - on(a, KEY_TIMES[i] + 0.14, 0.12));
function paperKey(g, label, x, y, w, h, fill, press = 0) {
  g.rect(x + 3, y + 8, w, h, 14, { fill: '#a18bc9', ink: null, sketch: false });
  const yy = y + 8 * press;
  g.rect(x, yy, w, h, 14, { fill: fill || '#fffdf8', lw: 6 });
  if (label === 'down') {
    const cx = x + w / 2, cy = yy + h / 2;
    g.line([[cx, cy - 18], [cx, cy + 16]], { lw: 6 });
    g.line([[cx - 15, cy + 2], [cx, cy + 17], [cx + 15, cy + 2]], { lw: 6 });
  } else g.text(label, x + w / 2, yy + h / 2 + 1, { size: Math.min(34, h * 0.4), weight: 800 });
}

export const radix = {
  title: 'Radix Primitives', color: '#7146b5', sub: ['unstyled, accessible', 'UI building blocks'], repo: 'radix-ui/primitives',
  w: 0.6, h: 0.48, artSpeed: 3,
  draw(g, w, h, a = 0) {
    // Open tool case: the primitives are separate cut-paper pieces, not a UI screenshot.
    g.rect(88, 460, 824, 190, 34, { fill: '#ffd778', lw: 7 });
    g.rect(68, 550, 864, 204, 34, { fill: '#f5a078', lw: 7 });
    g.rect(410, 582, 180, 42, 16, { fill: '#8c512e', lw: 5 });
    g.rect(434, 593, 132, 20, 8, { fill: '#ffd778', ink: null, sketch: false });
    g.text('Primitives', 500, 666, { size: 58, weight: 800 });
    g.text('Same behavior. Your style.', 500, 716, { size: 31, weight: 600 });
    for (const x of [110, 890]) g.ell(x, 594, 10, 10, { fill: '#fff0b9', ink: null, sketch: false });

    g.sec('lid');
    g.rect(84, 226, 376, 216, 30, { fill: '#ffc95e', lw: 7 });
    g.rect(106, 238, 332, 182, 20, { fill: '#fff1bf', lw: 5 });
    g.text('Mix + match', 272, 262, { size: 31, weight: 800 });

    g.sec('switch');
    g.rect(120, 286, 304, 136, 24, { fill: '#b5e9da', lw: 6 });
    const sw = on(a, 0.28, 0.6);
    g.rect(176, 310, 184, 64, 32, { fill: '#287968', lw: 5 });
    g.ell(208 + 120 * sw, 342, 23, 23, { fill: '#fffdf8', lw: 5 });
    g.text('Switch', 272, 398, { size: 30, weight: 800 });

    g.sec('slider');
    g.rect(120, 450, 304, 102, 24, { fill: '#c9e6ff', lw: 6 });
    g.rect(156, 473, 232, 14, 7, { fill: '#7698c9', ink: null, sketch: false });
    g.rect(156, 473, 16 + 172 * on(a, 0.85, 0.6), 14, 7, { fill: '#4b56a1', ink: null, sketch: false });
    g.ell(172 + 172 * on(a, 0.85, 0.6), 480, 20, 20, { fill: '#fffdf8', lw: 5 });
    g.text('Slider', 272, 526, { size: 30, weight: 800 });

    g.sec('menu');
    const selected = a >= 2.08;
    g.rect(526, 70, 398, 100, 24, { fill: selected ? '#c5eeb9' : '#d5c3fa', lw: 7 });
    g.text(selected ? 'Select' : 'Add a block', 558, 120, { size: 37, weight: 800, align: 'left' });
    g.line([[862, 110], [882, 130], [902, 110]], { lw: 7 });
    g.rect(526, 202, 398, 334, 28, { fill: '#fffdf8', lw: 7 });
    ['Dialog', 'Popover', 'Select'].forEach((s, i) => {
      const y = 264 + i * 98;
      g.rect(552, y - 32, 346, 64, 12, { fill: selected && i === 2 ? '#d5f1c8' : '#f2ecfb', ink: null, sketch: false });
      g.ell(574, y, 9, 9, { fill: ['#f5a078', '#57bfa4', '#9b77da'][i], ink: null, sketch: false });
      g.text(s, 596, y + 1, { size: 40, weight: 700, align: 'left' });
      if (selected && i === 2) g.line([[852, y], [866, y + 13], [890, y - 14]], { lw: 7, ink: '#27633b' });
    });

    g.sec('focus');
    g.rect(542, 226, 366, 76, 18, { fill: null, ink: '#7549bb', lw: 8, grain: false });

    g.sec('keys');
    const step = keyStep(a), keyFill = a >= 2.08 ? '#c5eeb9' : '#d5c3fa';
    paperKey(g, 'Tab', 96, 82, 94, 86, step === 0 ? keyFill : null, keyPress(a, 0));
    paperKey(g, 'down', 208, 82, 78, 86, step === 1 || step === 2 ? keyFill : null, keyPress(a, 1) + keyPress(a, 2));
    paperKey(g, 'Enter', 304, 82, 142, 86, step === 3 ? keyFill : null, keyPress(a, 3));
    g.text('Keyboard', 272, 198, { size: 28, weight: 700 });
    g.sec();
  },
  parts: {
    lid: { z: 0.012, pivot: [272, 442], motion: (a) => ({ r: -0.07 * (1 - on(a, 0.1, 0.65)) }) },
    switch: { z: 0.024, pivot: [272, 354], anim: 16, delay: 0.08, motion: (a) => ({ r: 0.035 * jolt(a, 0.88, 20, 7) }) },
    slider: { z: 0.028, pivot: [272, 500], anim: 16, delay: 0.16, motion: (a) => ({ x: 8 * jolt(a, 1.45, 20, 7) }) },
    menu: { z: 0.022, pivot: [724, 170], anim: 16, delay: 0.12, motion: (a) => ({ y: -10 * (1 - on(a, 0.2, 0.45)) }) },
    focus: { z: 0.038, pivot: [725, 264], delay: 0.18, motion: (a) => ({ y: -10 * (1 - on(a, 0.2, 0.45)) + 98 * on(a, 0.66, 0.2) + 98 * on(a, 1.16, 0.2) }) },
    keys: { z: 0.03, pivot: [272, 174], anim: 16, motion: (a) => ({ r: 0.018 * jolt(a, 1.8, 24, 8) }) },
  },
  front: { w: 0.6, h: 0.09, dz: 0.07, anim: 16,
    draw(g, w, h, a = 0) {
      g.rect(8, 8, w - 16, h - 16, 28, { fill: '#40305f', lw: 7 });
      g.text('Keyboard', 42, h / 2 - 23, { size: 34, color: '#ffffff', align: 'left', weight: 800 });
      g.text('focus + roles', 42, h / 2 + 23, { size: 31, color: '#e0d5f2', align: 'left' });
      const step = keyStep(a), xs = [344, 466, 564, 662], ws = [104, 80, 80, 152];
      ['Tab', 'down', 'down', 'Enter'].forEach((label, i) => paperKey(g, label, xs[i], h / 2 - 39, ws[i], 70,
        step === i ? (a >= 2.08 ? '#c5eeb9' : '#d5c3fa') : null, keyPress(a, i)));
      if (a >= 2.08) g.line([[868, h / 2], [890, h / 2 + 22], [930, h / 2 - 22]], { lw: 9, ink: '#c5eeb9' });
    } },
};

// The same browser contents reflow at the two breakpoints. The discrete layouts
// include a real row wrap (stories move from a side column to a row, then a stack).
// Transitions finish by 1.89s, safely before the final raster sample at 2.6s.
function responsive(a) {
  const tablet = on(a, 0.36, 0.58), phone = on(a, 1.25, 0.64);
  const at = (desktop, mid, small) => desktop + (mid - desktop) * tablet + (small - mid) * phone;
  return { tablet, phone, at, x: at(70, 180, 320), w: at(860, 640, 360), viewport: Math.round(at(1100, 820, 390)) };
}
function paperStory(g, box, title, fill) {
  const [x, y, w, h] = box;
  g.rect(x, y, w, h, 24, { fill, lw: 6 });
  g.ell(x + 32, y + 32, 12, 12, { fill: '#ffffff', ink: null, sketch: false });
  g.text(title, x + 58, y + 33, { size: 33, weight: 800, align: 'left' });
  g.rect(x + 25, y + h - 39, w - 64, 13, 6, { fill: '#605b6d', ink: null, sketch: false });
  if (h > 112) g.rect(x + 25, y + h - 65, w - 94, 13, 6, { fill: '#605b6d', ink: null, sketch: false });
}

export const bootstrap = {
  title: 'Bootstrap', color: '#7041bc', sub: ['the classic kit for', 'responsive sites'], repo: 'twbs/bootstrap',
  w: 0.64, h: 0.52, anim: 16, artSpeed: 3,
  draw(g, w, h, a = 0) {
    const r = responsive(a), at = r.at;
    // Device silhouettes are original marks, not copied brand logos.
    g.rect(140, 20, 80, 50, 10, { fill: '#eee4ff', lw: 6 });
    g.line([[180, 70], [180, 84]], { lw: 6 }); g.line([[160, 84], [200, 84]], { lw: 6 });
    g.rect(474, 16, 52, 68, 10, { fill: '#eee4ff', lw: 6 });
    g.rect(800, 20, 40, 64, 10, { fill: '#eee4ff', lw: 6 });
    ['desktop', 'tablet', 'phone'].forEach((s, i) => g.text(s, 180 + i * 320, 110, { size: 28, weight: 700 }));
    g.rect(r.x, 148, r.w, at(612, 612, 632), 30, { fill: '#fffdf8', lw: 7 });
    for (let i = 0; i < 3; i++) g.ell(r.x + 30 + i * 28, 176, 8, 8, { fill: ['#ee917c', '#ffd367', '#73c3a0'][i], ink: null, sketch: false });
    g.text(`${r.viewport}px`, r.x + r.w - 26, 176, { size: 27, font: 'mono', weight: 700, align: 'right', color: '#635175' });
    g.line([[r.x + 8, 202], [r.x + r.w - 8, 202]], { lw: 5 });

    g.sec('viewport');
    g.rect(112, 4, 136, 126, 26, { fill: null, ink: '#8052c3', lw: 7, grain: false });

    g.sec('masthead');
    const hx = at(100, 208, 344), hw = at(800, 584, 312);
    g.rect(hx, 222, hw, 70, 20, { fill: '#eee4ff', lw: 6 });
    g.text('Paper post', hx + 24, 257, { size: at(38, 38, 32), weight: 800, align: 'left', color: '#533184' });
    if (r.phone < 0.5) {
      for (let i = 0; i < 3; i++) g.rect(hx + hw - 190 + i * 56, 251, 36, 12, 6, { fill: '#8569ac', ink: null, sketch: false });
    } else {
      for (let i = 0; i < 3; i++) g.rect(hx + hw - 54, 241 + i * 16, 28, 7, 3, { fill: '#533184', ink: null, sketch: false });
    }

    g.sec('feature');
    // Clear a lower lane before sliding Notes left; only then dock News beside it.
    // On the phone, lower News and shorten both stories before stacking them.
    const drop = ease(r.tablet / 0.35), slide = ease((r.tablet - 0.35) / 0.35), row = ease((r.tablet - 0.7) / 0.3);
    const stackDrop = ease(r.phone / 0.5), stackSlide = ease((r.phone - 0.5) / 0.5);
    const featureAt = (desktop, mid, small) => desktop + (mid - desktop) * slide + (small - mid) * r.phone;
    const fx = featureAt(100, 208, 344), fw = featureAt(510, 584, 312), fh = 302 - 106 * drop - 26 * r.phone, fy = 316;
    g.rect(fx, fy, fw, fh, 24, { fill: '#ffe5cd', lw: 6 });
    const ix = fx + at(22, 22, 18), iy = fy + at(22, 22, 16), iw = featureAt(184, 208, 276);
    // Fold the picture down before the title wraps underneath, so text never
    // travels through the illustration during the phone reflow.
    const ih = 258 - 106 * drop - 82 * stackDrop;
    g.rect(ix, iy, iw, ih, 18, { fill: '#a5b8ed', lw: 5 });
    const radius = Math.min(iw, ih) * 0.34;
    g.shape(starPts(ix + iw / 2, iy + ih / 2, radius, radius * 0.46, 4), { fill: '#ffe17a', lw: 5 });
    const tx = fx + featureAt(236, 258, 322), ty = fy + 74 - 16 * drop;
    if (r.phone < 0.42) {
      g.text('Paper', tx, ty, { size: featureAt(48, 44, 22), weight: 800, align: 'left' });
      g.text('stories', tx, ty + 44, { size: featureAt(48, 44, 22), weight: 800, align: 'left' });
      if (r.phone < 0.2) {
        g.rect(tx, fy + fh - 62, fw - (tx - fx) - 32, 14, 7, { fill: '#bb866d', ink: null, sketch: false });
        g.rect(tx, fy + fh - 36, fw - (tx - fx) - 68, 14, 7, { fill: '#bb866d', ink: null, sketch: false });
      }
    } else g.text('Paper stories', fx + 22, fy + 126, { size: 32, weight: 800, align: 'left' });

    g.sec('notes');
    paperStory(g, [638 - 430 * slide + 136 * stackSlide, 316 + 212 * drop + 12 * row - 26 * stackDrop,
      262 + 16 * slide + 34 * stackSlide, 138 - 42 * stackDrop], 'Notes', '#ffe18a');
    g.sec('news');
    paperStory(g, [638 - 124 * row - 170 * stackSlide, 482 + 200 * drop - 142 * row + 98 * stackDrop,
      262 + 16 * row + 34 * stackSlide, 136 + 2 * row - 42 * stackDrop], 'News', '#b9e7cc');

    g.sec('handles');
    for (const x of [r.x - 12, r.x + r.w - 12]) {
      g.rect(x, 422, 24, 82, 12, { fill: '#ae8cde', lw: 5 });
      g.rect(x + 9, 442, 6, 42, 3, { fill: '#ffffff', ink: null, sketch: false });
    }
    g.sec();
  },
  parts: {
    viewport: { z: 0.018, pivot: [180, 67], motion: (a) => { const r = responsive(a); return { x: 320 * (r.tablet + r.phone) }; } },
    masthead: { z: 0.018, pivot: [500, 257], anim: 16, motion: (a) => ({ r: 0.012 * (jolt(a, 0.94, 22, 8) + jolt(a, 1.89, 22, 8)) }) },
    feature: { z: 0.024, pivot: [500, 456], anim: 16, delay: 0.08, motion: (a) => ({ s: 1 + 0.035 * (jolt(a, 0.94, 22, 8) + jolt(a, 1.89, 22, 8)) }) },
    notes: { z: 0.028, pivot: [500, 574], anim: 16, delay: 0.16, motion: (a) => ({ y: -10 * jolt(a, 0.94, 20, 7), r: 0.024 * jolt(a, 1.89, 22, 8) }) },
    news: { z: 0.032, pivot: [500, 676], anim: 16, delay: 0.24, motion: (a) => ({ y: -12 * jolt(a, 1.89, 20, 7), r: -0.024 * jolt(a, 0.94, 22, 8) }) },
    // zMax: keep the resize handles just behind the feature layer (zd ~0.032), so in the side parade shots the feature card
    // (with 'Paper stories' on it) always draws over a handle instead of the other way round
    handles: { z: 0.038, zMax: 0.026, pivot: [500, 463], anim: 16, motion: (a) => { const r = responsive(a); return { s: 1 + 0.018 * (Math.sin(Math.PI * r.tablet) + Math.sin(Math.PI * r.phone)) }; } },
  },
  front: { w: 0.64, h: 0.085, dz: 0.07, anim: 16,
    draw(g, w, h, a = 0) {
      const r = responsive(a), y = h / 2, centers = [400, 556, 712, 868];
      const active = r.viewport >= 992 ? 0 : r.viewport >= 768 ? 1 : r.viewport >= 576 ? 2 : 3;
      g.rect(8, 8, w - 16, h - 16, 28, { fill: '#463063', lw: 7 });
      g.text('breakpoints', 42, y + 1, { size: 34, color: '#ffffff', weight: 800, align: 'left' });
      g.rect(320, y - 35, 630, 70, 22, { fill: '#e2d3ef', ink: null, sketch: false });
      g.rect(centers[active] - 73, y - 38, 146, 76, 22, { fill: '#b9e7cc', lw: 5 });
      ['lg ≥992', 'md ≥768', 'sm ≥576', 'xs <576'].forEach((s, i) => g.text(s, centers[i], y + 1, { size: 27, font: 'mono', weight: 700, color: i === active ? '#352248' : '#5b466d' }));
    } },
};

const PLAN = [
  ['Tailwind CSS', 'style anything with', 'utility classes', 'tailwindlabs/tailwindcss'],
  ['shadcn/ui', 'copy-paste components', 'that you own', 'shadcn-ui/ui'],
  ['Lucide', 'open icons drawn', 'in one clean stroke', 'lucide-icons/lucide'],
  ['Radix Primitives', 'unstyled, accessible', 'UI building blocks', 'radix-ui/primitives'],
  ['Bootstrap', 'the classic kit for', 'responsive sites', 'twbs/bootstrap'],
  ['Material UI', 'React components in', 'Material Design', 'mui/material-ui'],
  ['Chakra UI', 'accessible React', 'components, themeable', 'chakra-ui/chakra-ui'],
  ['Ant Design', 'an enterprise-grade', 'React UI library', 'ant-design/ant-design'],
  ['daisyUI', 'ready-made component', 'classes for Tailwind', 'saadeghi/daisyui'],
  ['Headless UI', 'fully unstyled,', 'accessible widgets', 'tailwindlabs/headlessui'],
  ['Mantine', '100+ React components', 'and handy hooks', 'mantinedev/mantine'],
  ['Heroicons', 'hand-crafted SVG', 'icons, MIT licensed', 'tailwindlabs/heroicons'],
  ['Open Props', 'ready CSS variables', 'for design tokens', 'argyleink/open-props'],
  ['Panda CSS', 'type-safe styles', 'with zero runtime', 'chakra-ui/panda'],
  ['UnoCSS', 'an instant, on-demand', 'atomic CSS engine', 'unocss/unocss'],
].map(([title, s1, s2, repo]) => ({ title, sub: [s1, s2], repo }));

export const CARDS_UI = { tailwind, shadcn, lucide, radix, bootstrap, mui, chakra, antd, daisyui, headlessui, mantine, heroicons, openprops, pandacss, unocss };
// Slot order is mixed on purpose: the Tailwind family (tailwind, headlessui, daisyui, heroicons) and the Chakra
// family (pandacss, chakra) never sit next to each other, and figure cards alternate with panel cards.
export const THEME_UI = { label: 'Front-end UI & styling', ids: ['tailwind', 'mui', 'lucide', 'pandacss', 'headlessui', 'antd', 'openprops', 'shadcn', 'daisyui', 'mantine', 'radix', 'heroicons', 'chakra', 'unocss', 'bootstrap'], plan: PLAN };
