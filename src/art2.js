import { INK, ellPts, rectPts, starPts, wavePts, arcPts, rotPts, blobs } from './g.js';
import { ease, on, hop, squash, jolt } from './mo.js';

export const unslop = {
  title: 'unslop', color: '#1f7d3c', sub: ['turns AI-looking', 'UI into real design'], repo: 'heydamir/unslop',
  w: 0.58, h: 0.44,
  draw(g, w, h, a = 0) {
    g.rect(20, 160, 360, 470, 24, { fill: '#9b6be0', lw: 6 });
    ['Unlock', 'the future', 'of AI'].forEach((s, i) => g.text(s, 60, 250 + i * 60, { size: 46, weight: 800, color: '#f4ecff', align: 'left' }));
    g.rect(60, 470, 150, 54, 27, { fill: '#fff', lw: 4, grain: false }); g.text('Start', 135, 498, { size: 30, weight: 700 });
    // the red X is stamped onto the AI-looking page after the card stands up
    g.sec('x'); g.line([[50, 205], [300, 560]], { ink: '#e02424', lw: 26 }); g.line([[300, 205], [50, 560]], { ink: '#e02424', lw: 26 });
    g.sec('page');
    g.rect(320, 50, 540, 640, 24, { fill: '#fffdf7', lw: 7, grain: false });
    g.ell(370, 110, 16, 16, { fill: '#e2363a', ink: null }); g.text('soup co.', 400, 112, { size: 36, font: 'serif', weight: 400, align: 'left' });
    g.text('Hot soup,', 360, 230, { size: 96, font: 'serif', weight: 400, align: 'left' });
    g.text('hand-made.', 360, 330, { size: 96, font: 'serif', weight: 400, align: 'left', color: '#d3303a' });
    g.rect(360, 420, 190, 74, 37, { fill: '#f6a43a', lw: 5 }); g.text('Order', 455, 458, { size: 42, weight: 800 });
    g.sec('soup');   // steam curls rise
    g.shape([...arcPts(700, 545, 130, 110, 0, Math.PI, 24)], { fill: '#d8352f', lw: 6 });
    g.rect(565, 535, 270, 22, 8, { fill: '#f3e9da', lw: 5, grain: false });
    [650, 700, 750].forEach((sx, k) => { const pts = []; for (let i = 0; i <= 60; i++) pts.push([sx + Math.sin(i / 6 - a * 7 + k * 1.3) * 12 * (0.5 + i / 80), 500 - i * 2.2]); g.line(pts, { lw: 5, ink: '#9a948c' }); });
    g.sec('real');
    g.shape(starPts(840, 120, 125, 92, 14), { fill: '#f7d23a', lw: 6 });
    g.text('REAL', 840, 124, { size: 52, weight: 800, rot: 0.25 });
    g.sec();
  },
  parts: {
    page: { z: 0.012, pivot: [590, 690], motion: (a) => ({ r: 0.018 * Math.sin(a * 1.6) * on(a), y: 7 * jolt(a, 0.62, 26, 9) }) },
    x: { z: 0.028, pivot: [175, 382], delay: 0.45, motion: (a) => { const t = ease((a - 0.45) / 0.17); return { vis: a > 0.45, s: 1 + 0.8 * (1 - t), r: 0.3 * (1 - t), z: 0.03 * (1 - t) }; } },
    soup: { z: 0.03, pivot: [700, 560], anim: 15, motion: (a) => { const k = on(a); return { y: -7 * Math.sin(a * 3.4) * k, r: 0.04 * Math.sin(a * 1.7) * k }; } },
    real: { z: 0.036, pivot: [840, 120], motion: (a) => { const k = on(a, 0.3); return { r: 0.3 * Math.sin(a * 1.8) * k, s: 1 + 0.08 * Math.sin(a * 5.2) * k }; } },
  },
  front: { w: 0.24, h: 0.07, dz: 0.08, x: -0.12, anim: 20,
    draw(g, w, h, a = 0) {   // the "AI look" switch flips off and the label gets crossed out
      const t = ease((a - 0.3) / 0.25), t2 = ease((a - 0.55) / 0.3);
      g.rect(8, 8, w - 16, h - 16, (h - 16) / 2, { fill: '#fbfaf6', lw: 7, grain: false });
      g.text('AI look', 330, h / 2 + 2, { size: 92, weight: 700, color: t2 > 0.4 ? '#9a948c' : INK });
      if (t2 > 0.02) g.line([[150, h / 2 + 6], [150 + 370 * t2, h / 2 - 4]], { ink: '#e02424', lw: 16, jit: 0.4 });
      g.rect(600, 40, 300, h - 80, (h - 80) / 2, { fill: t > 0.5 ? '#d6d0c6' : '#2a2a33', lw: 6, grain: false });
      g.ell(820 - 140 * t, h / 2, (h - 110) / 2, (h - 110) / 2, { fill: '#fff', ink: t > 0.5 ? INK : null, lw: 4, grain: false });
    } },
};

export const threejs = {
  title: 'Three.js', color: '#2a1870', sub: ['real 3D in any browser'], repo: 'mrdoob/three.js',
  w: 0.46, h: 0.5, anim: 10,
  draw(g, w, h, a = 0) {
    g.line([[440, 820], [400, 900], [470, 960], [560, 930], [600, 860], [560, 820]], { lw: 5, ink: '#57514c' });
    g.line([[470, 830], [520, 900], [430, 950]], { lw: 5, ink: '#57514c' });
    g.ell(500, 430, 400, 400, { fill: '#1e2a6e', lw: 8 });
    // stars twinkle (redraw); the knot is its own sticker and spins (part motion)
    if (!g.sketch) [[230, 220, 14], [760, 260, 10], [700, 700, 12], [300, 650, 9], [520, 120, 11], [170, 470, 8], [830, 520, 9]].forEach(([x, y, r], k) => {
      const tw = 0.5 + 0.7 * Math.abs(Math.sin(a * 3.2 + k * 1.7)); g.shape(starPts(x, y, r * 2 * tw, r * 0.6 * tw, 4), { fill: '#fff', ink: null }); });
    g.sec('knot');
    const knot = (t) => { const x = 95 * (Math.sin(t) + 2 * Math.sin(2 * t)), y = 95 * (Math.cos(t) - 2 * Math.cos(2 * t)); return [500 + x, 440 + y]; };
    const cols = ['#f39a2b', '#f07aa8', '#f7c843'];
    for (let s = 0; s < 3; s++) {
      const pts = []; for (let i = 0; i <= 40; i++) pts.push(knot((s + i / 40) * Math.PI * 2 / 3 + 0.4));
      if (g.sketch) { g.line(pts, { lw: 8 }); continue; }
      if (!g.on) continue;
      g.ctx.save(); g.ctx.strokeStyle = INK; g.ctx.lineWidth = 118; g.path(pts, false, 0); g.ctx.stroke();
      g.ctx.strokeStyle = cols[s]; g.ctx.lineWidth = 102; g.path(pts, false, 0); g.ctx.stroke();
      g.ctx.strokeStyle = 'rgba(255,255,255,0.35)'; g.ctx.lineWidth = 20; g.path(pts.map(([x, y]) => [x - 18, y - 18]), false, 0); g.ctx.stroke(); g.ctx.restore();
    }
    g.sec();
  },
  parts: {
    knot: { z: 0.026, pivot: [500, 440], motion: (a) => { const k = on(a, 0.2); return { r: a * 1.1, y: -14 * Math.sin(a * 2.6) * k, s: 1 + 0.04 * Math.sin(a * 3.3) * k }; } },
  },
  front: { w: 0.5, h: 0.09, dz: 0.09, anim: 15,
    draw(g, w, h, a = 0) {   // the WebGL floor grid scrolls toward the viewer
      const q = [[120, 14], [w - 120, 14], [w - 10, h - 14], [10, h - 14]];
      g.shape(q, { fill: '#7cc7f0', lw: 7 });
      if (!g.sketch) { for (let i = 1; i < 12; i++) { const t = i / 12; g.line([[120 + (w - 240) * t, 14], [10 + (w - 20) * t, h - 14]], { ink: '#2d6fd6', lw: 3, jit: 0.3 }); }
        const fr = (a * 1.1) % 1;
        for (let j = 0; j < 3; j++) { const t = ((j + fr) / 3) ** 1.25; if (t < 0.05 || t > 0.96) continue; g.line([[120 - 110 * t, 14 + (h - 28) * t], [w - 120 + 110 * t, 14 + (h - 28) * t]], { ink: '#2d6fd6', lw: 3, jit: 0.3 }); } }
      g.rect(390, h / 2 - 40, 220, 80, 20, { fill: '#1f1f26', lw: 5, grain: false });
      g.text('WebGL', 500, h / 2 + 2, { size: 54, weight: 800, color: Math.floor(a * 3) % 2 ? '#ffe87a' : '#f7d23a' });
    } },
};

export const excalidraw = {
  title: 'Excalidraw', color: '#3436a8', sub: ['hand-drawn diagrams', 'and wireframes'], repo: 'excalidraw/excalidraw',
  w: 0.58, h: 0.4,
  draw(g, w, h) {
    g.sec('sketch');
    g.ell(500, 140, 175, 92, { fill: '#f3a6d0', lw: 7 });
    g.text('Sketch', 500, 142, { size: 64, weight: 800 });
    g.sec();
    g.line([[340, 170], [250, 230], [215, 330]], { lw: 6 }); g.shape([[195, 315], [215, 350], [238, 318]], { fill: INK, lw: 4 });
    g.line([[660, 170], [760, 220], [790, 340]], { lw: 6 }); g.shape([[768, 325], [792, 362], [812, 322]], { fill: INK, lw: 4 });
    g.ell(330, 175, 20, 20, { fill: '#e2453c', lw: 5 }); g.ell(670, 175, 20, 20, { fill: '#f0a33a', lw: 5 });
    g.text('sketch', 500, 262, { size: 28, weight: 500, color: '#8a847c' });
    g.sec('idea');
    g.rect(60, 370, 330, 170, 10, { fill: '#bfe3f7', lw: 7 });
    if (!g.sketch) g.clip(rectPts(60, 370, 330, 170, 10), (c) => { c.strokeStyle = 'rgba(45,111,214,0.35)'; c.lineWidth = 4; for (let i = -10; i < 20; i++) { c.beginPath(); c.moveTo(60 + i * 30, 370); c.lineTo(60 + i * 30 + 170, 540); c.stroke(); } });
    g.text('Idea', 225, 457, { size: 66, weight: 800 });
    g.sec('ship');
    g.rect(610, 390, 330, 170, 10, { fill: '#d6f27a', lw: 7 });
    g.text('Ship!', 775, 477, { size: 66, weight: 800 });
    g.sec();
  },
  parts: {
    sketch: { z: 0.022, pivot: [500, 140], motion: (a) => { const k = on(a); return { y: -10 * Math.sin(a * 2.6) * k, r: 0.05 * Math.sin(a * 2) * k }; } },
    idea: { z: 0.018, pivot: [225, 540], motion: (a) => ({ r: 0.07 * Math.sin(a * 2.4 + 1) * on(a) }) },
    ship: { z: 0.024, pivot: [775, 560], delay: 0.3, motion: (a) => { const k = on(a, 0.4), b = hop(a, 3.8); return { y: -26 * b * k, r: 0.05 * Math.sin(a * 1.9) * k, ...squash(b, k, 0.09) }; } },
  },
};
