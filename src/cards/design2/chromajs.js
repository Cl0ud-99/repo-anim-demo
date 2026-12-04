import { INK } from '../../g.js';
import { ease, on, jolt } from '../../mo.js';

// chroma.js: colour as a scale you can sample. The ramp is drawn swatch by swatch, a handle slides along it,
// and the swatch under the handle shows up as a big chip with its hex and OKLCH values.
const RAMP = ['#ffe066', '#ffc145', '#fb9a2e', '#f0701e', '#d9480f', '#c22f4b', '#8f2d7e', '#5a339e', '#27348f'];
const N = RAMP.length, X0 = 85, STEP = 94, SW = 78, RY = 420, RH = 180, SETTLE = 6;
const swatchX = (i) => X0 + i * STEP;
const HANDLE = [swatchX(0) + SW / 2, RY + RH / 2];
// the handle slides from the yellow end to one swatch and settles; the swatch under it is the picked colour
const slide = (a) => ease((a - 0.4) / 1.1);
const pick = (a) => Math.min(N - 1, Math.round(slide(a) * SETTLE));
// swatches appear one by one, the last one is complete at a = 1.5
const revealAt = (i) => 0.2 + i * 0.1425;

// OKLCH readout of the picked colour (sRGB -> linear -> OKLab -> OKLCH)
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
function oklch(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = lin(((n >> 16) & 255) / 255), gr = lin(((n >> 8) & 255) / 255), b = lin((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * gr + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * gr + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * gr + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const H = (Math.round(Math.atan2(B, A) * 180 / Math.PI) + 360) % 360;
  return `oklch(${L.toFixed(2)} ${Math.hypot(A, B).toFixed(2)} ${H})`;
}
const READ = RAMP.map((c) => oklch(c));

export const card = {
  title: 'chroma.js', color: '#d9480f', sub: ['colour scales and', 'conversions'], repo: 'gka/chroma.js',
  w: 0.62, h: 0.47, anim: 20, artSpeed: 2,
  draw(g, w, h, a = 0) {
    const t = g.sketch ? 2.6 : Math.min(2.6, a), p = pick(t);
    g.rect(16, 16, w - 32, h - 32, 40, { fill: '#d9480f', lw: 7 });
    g.rect(40, 40, w - 80, h - 80, 26, { fill: '#fffdf5', lw: 6 });
    g.text('chroma.scale(t)', X0, 82, { size: 28, font: 'mono', color: '#8b5a3c', align: 'left' });
    g.text(`t = ${(p / (N - 1)).toFixed(2)}`, X0 + (N - 1) * STEP + SW, 82, { size: 28, font: 'mono', color: '#8b5a3c', align: 'right' });
    // the ramp: the ink outlines are always there, the crayon fills arrive one swatch at a time
    for (let i = 0; i < N; i++) {
      const k = ease((t - revealAt(i)) / 0.16);
      if (k > 0.01) g.rect(swatchX(i) + SW / 2 * (1 - k), RY + RH / 2 * (1 - k), SW * k, RH * k, 12 * k, { fill: RAMP[i], ink: null, sketch: false, jit: 0.6 });
    }
    for (let i = 0; i < N; i++) g.rect(swatchX(i), RY, SW, RH, 12, { fill: null, lw: 4, jit: 0.8 });
    g.text(RAMP[0].toUpperCase(), X0, 646, { size: 27, font: 'mono', color: '#8b5a3c', align: 'left' });
    g.text(RAMP[N - 1].toUpperCase(), X0 + (N - 1) * STEP + SW, 646, { size: 27, font: 'mono', color: '#8b5a3c', align: 'right' });
    g.text(READ[p], 468, 300, { size: 32, font: 'mono', color: '#3a322c', align: 'left' });
    g.sec('chip');   // the picked colour
    g.rect(189, 142, 240, 240, 28, { fill: RAMP[p], lw: 7 });
    g.sec('hex');    // its hex, as a tag
    g.rect(465, 170, 262, 88, 44, { fill: INK, lw: 6, grain: false });
    g.text(RAMP[p].toUpperCase(), 596, 216, { size: 46, font: 'mono', weight: 800, color: '#ffffff' });
    g.sec('tick');   // white on the picked colour: the contrast check
    g.ell(418, 150, 34, 34, { fill: RAMP[p], lw: 6 });
    g.line([[400, 151], [413, 165], [437, 137]], { ink: '#ffffff', lw: 7, grain: false });
    g.sec('handle'); // the scale handle, drawn where it rests before it slides
    g.ell(HANDLE[0], HANDLE[1], 34, 34, { fill: '#ffffff', lw: 7 });
    g.ell(HANDLE[0], HANDLE[1], 19, 19, { fill: RAMP[p], ink: null, jit: 0.6 });
    g.sec();
  },
  parts: {
    handle: { z: 0.03, pivot: HANDLE, delay: 0.05, anim: 20, motion: (a) => { const k = on(a, 1.5, 0.5);
      return { x: slide(a) * SETTLE * STEP, y: -5 * Math.sin(a * 2.6) * k, s: 1 + 0.1 * jolt(a, 1.5, 22, 6) }; } },
    chip: { z: 0.022, pivot: [309, 262], delay: 0.12, anim: 20, motion: (a) => { const k = on(a, 0.3);
      return { y: -7 * Math.sin(a * 2.1) * k, s: 1 + 0.06 * jolt(a, 1.5, 20, 6) }; } },
    hex: { z: 0.026, pivot: [596, 214], delay: 0.2, anim: 20, motion: (a) => { const k = on(a, 0.35);
      return { r: 0.035 * Math.sin(a * 2.4 + 1) * k, y: -5 * Math.sin(a * 3.1) * k, s: 1 + 0.07 * jolt(a, 1.56, 22, 6) }; } },
    // the tick pops in once the handle has landed on its colour
    tick: { z: 0.034, pivot: [418, 150], delay: 0.28, anim: 20, motion: (a) => { const k = on(a, 1.6, 0.4);
      return { vis: a >= 1.5, y: -7 * Math.sin(a * 2.1) * on(a, 0.3), s: 0.25 + 0.75 * ease((a - 1.5) / 0.16) + 0.2 * jolt(a, 1.5, 22, 6), r: 0.12 * Math.sin(a * 3) * k }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the conversion chips, the highlight steps along and settles on oklch
      const t = Math.min(2.6, a), y = h / 2, act = Math.min(3, Math.floor(Math.max(0, t - 0.3) * 2.8));
      g.rect(6, 6, w - 12, h - 12, 35, { fill: '#2e2930', lw: 6 });
      g.rect(70, y - 46, 110, 92, 22, { fill: RAMP[pick(t)], lw: 5 });
      let x = 228;
      for (const [i, s] of ['hex', 'rgb', 'hsl', 'oklch'].entries()) {
        const cw = s.length * 21.6 + 66, sel = i === act;
        g.rect(x, y - 36, cw, 72, 22, sel ? { fill: '#fff2c7', lw: 5, grain: false } : { fill: '#423c48', ink: null, grain: false });
        g.text(s, x + cw / 2, y + 2, { size: 36, font: 'mono', weight: 700, color: sel ? INK : '#d6cfdc' });
        x += cw + 34;
      }
    } },
};
