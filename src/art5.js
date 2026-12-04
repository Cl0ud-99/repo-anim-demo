import { INK, ellPts, rectPts, starPts, wavePts, arcPts, heartPts, rotPts, blobs } from './g.js';
import { ease, on, hop, squash, jolt } from './mo.js';

const pill = (g, x, y, w, h, fill, label, o = {}) => {
  g.rect(x, y, w, h, h / 2, { fill, lw: 6, grain: false });
  g.text(label, x + w / 2, y + h / 2 + 3, { size: h * 0.55, weight: 800, ...o });
};

export const esrgan = {
  title: 'Real-ESRGAN', color: '#1f2a8a', sub: ['upscales blurry', 'images and video'], repo: 'xinntao/Real-ESRGAN',
  w: 0.58, h: 0.46, anim: 20,
  draw(g, w, h, a = 0) {
    g.rect(20, 80, 820, 620, 26, { fill: '#2a2a5a', lw: 7 });
    g.rect(50, 110, 760, 560, 16, { fill: '#ef7ab8', lw: 5 });
    const face = () => {
      g.shape([[200, 680], [240, 580], [330, 545], [570, 545], [660, 580], [700, 680]], { fill: '#3cc4a8', lw: 6 });
      g.ell(450, 360, 215, 225, { fill: '#2b2f7a', lw: 7 });
      g.rect(360, 450, 180, 120, 10, { fill: '#2b2f7a', lw: 6 });
      g.rect(395, 480, 110, 80, 10, { fill: '#f6d6a0', lw: 5 });
      g.ell(450, 400, 140, 150, { fill: '#f6d6a0', lw: 7 });
      g.shape([[300, 360], [320, 250], [450, 220], [580, 250], [600, 360], [560, 300], [450, 290], [340, 300]], { fill: '#2b2f7a', lw: 6 });
      g.line([[365, 264], [371, 278], [378, 291]], { lw: 3, ink: '#5962a5' });
      g.line([[405, 246], [409, 267], [411, 287]], { lw: 3, ink: '#5962a5' });
      g.line([[485, 246], [481, 267], [479, 287]], { lw: 3, ink: '#5962a5' });
      g.line([[535, 264], [529, 278], [522, 291]], { lw: 3, ink: '#5962a5' });
      for (const ex of [395, 505]) {
        g.ell(ex, 400, 30, 22, { fill: '#fff', lw: 4, grain: false });
        g.ell(ex + 3, 402, 13, 15, { fill: '#5a6fd0', lw: 3, grain: false });
        g.ell(ex + 3, 402, 6, 8, { fill: INK, ink: null, grain: false, sketch: false });
        g.ell(ex - 2, 397, 4, 5, { fill: '#fff', ink: null, grain: false, sketch: false });
      }
      // Brows and upper lids give the small face a clearer expression.
      g.line(arcPts(395, 371, 25, 10, Math.PI * 1.08, Math.PI * 1.92, 12), { lw: 6, ink: '#4b3150' });
      g.line(arcPts(505, 371, 25, 10, Math.PI * 1.08, Math.PI * 1.92, 12), { lw: 6, ink: '#4b3150' });
      for (const ex of [395, 505]) {
        g.line(arcPts(ex, 400, 31, 24, Math.PI, Math.PI * 2, 14), { lw: 4, ink: '#49323d' });
      }
      g.line([[369, 391], [362, 385]], { lw: 3, ink: '#49323d' });
      g.line([[378, 382], [374, 374]], { lw: 3, ink: '#49323d' });
      g.line([[531, 391], [538, 385]], { lw: 3, ink: '#49323d' });
      g.line([[522, 382], [526, 374]], { lw: 3, ink: '#49323d' });
      // A restrained nose mark and a small open smile with visible teeth.
      g.line([[448, 418], [451, 429], [458, 430]], { lw: 3, ink: '#d39b72' });
      g.shape([[420, 462], [435, 468], [450, 470], [465, 468], [480, 462], [476, 478], [464, 487], [450, 490], [436, 487], [424, 478]], { fill: '#b8474a', lw: 4, grain: false });
      g.shape([[431, 468], [450, 471], [469, 468], [465, 476], [450, 478], [435, 476]], { fill: '#fff7e8', ink: null, grain: false, sketch: false });
      g.ell(370, 450, 24, 14, { fill: '#f59a8a', ink: null, grain: false }); g.ell(530, 450, 24, 14, { fill: '#f59a8a', ink: null, grain: false });
      g.ell(302, 440, 16, 16, { fill: '#f7d23a', lw: 4 }); g.ell(598, 440, 16, 16, { fill: '#f7d23a', lw: 4 });
    };
    // before/after slider: sharp (upscaled) left of the handle, blurry original right of it; the handle sweeps (redraw)
    const sp = 50 + 760 * (0.5 + 0.34 * Math.sin(a * 2.2));
    g.clip(rectPts(50, 110, 760, 560, 16), () => {
      g.clip(rectPts(40, 100, sp - 40, 590, 0), face);
      g.clip(rectPts(sp, 100, 830 - sp, 590, 0), () => { if (!g.sketch) g.ctx.filter = 'blur(10px)'; face(); g.ctx.filter = 'none'; });
      g.line([[sp, 112], [sp, 668]], { ink: '#fbfaf6', lw: 9, jit: 0 });
    });
    g.ell(sp, 390, 30, 30, { fill: '#f7d23a', lw: 5 });
    g.line([[sp - 12, 380], [sp - 20, 390], [sp - 12, 400]], { lw: 4 }); g.line([[sp + 12, 380], [sp + 20, 390], [sp + 12, 400]], { lw: 4 });
    g.rect(890, 220, 26, 380, 13, { fill: '#f7d23a', lw: 5 });
    g.sec('tag'); g.rect(845, 250, 116, 70, 14, { fill: '#f7d23a', lw: 5 }); g.text('x4', 903, 287, { size: 42, weight: 800 });
    g.sec('lens');   // the magnifier hovers, its eye follows the slider
    const lx = 860, ly = 120, px = 10 * Math.sin(a * 2.2 - 0.5);
    g.line([[905, 175], [960, 250]], { lw: 30, ink: INK }); g.line([[905, 175], [960, 250]], { lw: 18, ink: '#a8693c' });
    g.ell(lx, ly, 100, 100, { fill: '#fbfaf6', lw: 8, grain: false });
    g.ell(lx, ly, 62, 40, { fill: '#fff', lw: 5, grain: false }); g.ell(lx + px, ly, 32, 32, { fill: '#5a6fd0', lw: 4, grain: false }); g.ell(lx + px, ly, 14, 14, { fill: INK, ink: null, grain: false });
    g.ell(lx + px - 5, ly - 5, 5, 6, { fill: '#fff', ink: null, grain: false, sketch: false });
    g.sec();
  },
  parts: {
    tag: { z: 0.022, pivot: [903, 285], motion: (a) => { const k = on(a); return { s: 1 + 0.1 * Math.max(0, Math.sin(a * 4.4)) * k, r: 0.08 * Math.sin(a * 2.2) * k }; } },
    lens: { z: 0.03, pivot: [930, 210], anim: 15, motion: (a) => { const k = on(a); return { r: 0.14 * Math.sin(a * 1.8) * k, x: -12 * Math.sin(a * 1.8) * k, y: -8 * Math.sin(a * 3.6) * k }; } },
  },
  front: { w: 0.4, h: 0.07, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the arrow nudges from blurry to sharp, "sharp" pulses
      const k = Math.min(1, a * 3), nx = -16 * (0.5 + 0.5 * Math.sin(a * 6)) * k, ps = 1 + 0.06 * Math.max(0, Math.sin(a * 6 - 1.2)) * k;
      g.rect(160 - 150 * ps, h / 2 - (h - 60) / 2 * ps, 300 * ps, (h - 60) * ps, (h - 60) / 2 * ps, { fill: '#c8f04a', lw: 6, grain: false });
      g.text('sharp', 160, h / 2 + 3, { size: (h - 60) * 0.55 * ps, weight: 800 });
      g.shape([[350, h / 2], [420, h / 2 - 40], [420, h / 2 - 15], [500, h / 2 - 15], [500, h / 2 + 15], [420, h / 2 + 15], [420, h / 2 + 40]].map(([x, y]) => [x + nx, y]), { fill: '#f0a33a', lw: 5 });
      g.rect(560, 30, 400, h - 60, (h - 60) / 2, { fill: '#fbfaf6', lw: 5, grain: false, ink: '#9a948c' });
      if (!g.sketch) { g.ctx.save(); g.ctx.filter = 'blur(4px)'; g.text('blurry', 760, h / 2 + 3, { size: (h - 60) * 0.55, weight: 800, color: '#b9b2a8' }); g.ctx.restore(); }
    } },
};

export const opendesign = {
  title: 'Open Design', color: '#d81e4a', sub: ['your own AI design', 'studio, open source'], repo: 'nexu-io/open-design',
  w: 0.58, h: 0.46,
  draw(g, w, h, a = 0) {
    g.sec('bar');
    g.rect(140, 14, 760, 110, 55, { fill: '#fbfaf6', lw: 7, grain: false });
    g.shape(starPts(210, 69, 30, 12, 4), { fill: '#9b6be0', lw: 4 });
    g.text('a launch kit for Bloom', 520, 72, { size: 50, weight: 700 });
    g.ell(845, 69, 30, 30, { fill: '#9b6be0', lw: 5 });
    g.sec('poster');   // the flower on the poster and on the phone turn (redraw)
    g.rect(40, 200, 270, 440, 10, { fill: '#f7e04b', lw: 7 });
    for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2 + a * 1.4; g.ell(175 + Math.cos(an) * 55, 350 + Math.sin(an) * 55, 42, 42, { fill: '#f07aa8', lw: 5 }); }
    g.ell(175, 350, 34, 34, { fill: '#f39a2b', lw: 5 });
    g.rect(40, 520, 270, 120, 6, { fill: '#3cc8b4', lw: 6 });
    g.text('Bloom', 175, 565, { size: 52, font: 'serif', weight: 400, color: '#fff' }); g.text('spring', 175, 612, { size: 28, weight: 700, color: '#f7e04b' });
    g.sec();
    g.line([[430, 450], [390, 640]], { lw: 12 }); g.line([[570, 450], [610, 640]], { lw: 12 }); g.line([[500, 450], [500, 620]], { lw: 12 });
    g.sec('chart');   // bars keep re-measuring
    g.rect(340, 200, 320, 270, 12, { fill: '#24306e', lw: 7 });
    g.text('Why Bloom?', 500, 250, { size: 44, weight: 800, color: '#fff' });
    const k3 = Math.min(1, a * 3);
    [['#f07aa8', 80], ['#f7d23a', 150], ['#5cc04a', 110]].forEach(([c, bh], i) => { const hh = bh * (1 + 0.3 * Math.sin(a * 3.4 - i * 1.1) * k3); g.rect(400 + i * 75, 440 - hh, 55, hh, 4, { fill: c, lw: 4 }); });
    g.sec('phone');
    g.rect(710, 170, 210, 440, 34, { fill: '#2a2a33', lw: 7, grain: false });
    g.rect(730, 210, 170, 360, 18, { fill: '#7b4fd1', lw: 4 });
    for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2 - a * 1.8; g.ell(815 + Math.cos(an) * 32, 380 + Math.sin(an) * 32, 24, 24, { fill: '#f7d23a', lw: 4 }); }
    g.ell(815, 380, 20, 20, { fill: '#f39a2b', lw: 4 });
    g.sec();
  },
  parts: {
    bar: { z: 0.018, pivot: [520, 124], motion: (a) => ({ y: -7 * Math.sin(a * 2.2) * on(a) }) },
    poster: { z: 0.02, pivot: [175, 640], anim: 15, motion: (a) => ({ r: -0.045 * Math.sin(a * 1.9) * on(a) }) },
    chart: { z: 0.016, pivot: [500, 470], anim: 20, motion: (a) => ({ r: 0.025 * Math.sin(a * 1.6 + 1) * on(a) }) },
    phone: { z: 0.026, pivot: [815, 610], anim: 15, motion: (a) => { const k = on(a); return { y: -14 * Math.sin(a * 2.5) * k, r: 0.06 * Math.sin(a * 1.25) * k }; } },
  },
  front: { w: 0.3, h: 0.06, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // colour swatches bounce in a wave
      const k = Math.min(1, a * 3);
      g.rect(8, 8, w - 16, h - 16, (h - 16) / 2, { fill: '#fbfaf6', lw: 7, grain: false });
      ['#f7e04b', '#3cc8b4', '#9b6be0', '#2d6fd6', '#f07aa8'].forEach((c, i) => g.ell(90 + i * 130, h / 2 - 16 * Math.max(0, Math.sin(a * 6 - i * 0.8)) * k, 46, 46, { fill: c, lw: 5 }));
      g.rect(760, 50, 170, h - 100, 14, { fill: '#fff', lw: 5, grain: false }); g.text('Aa', 845, h / 2 + 4, { size: 70, font: Math.floor(a * 2) % 2 ? 'sans' : 'serif', weight: 400 });
    } },
};

export const hallmark = {
  title: 'Hallmark', color: '#1c1414', sub: ['real design, no AI look'], repo: 'Nutlope/hallmark',
  w: 0.56, h: 0.5,
  draw(g, w, h, a = 0) {
    g.rect(20, 150, 250, 430, 24, { fill: '#8b5fe0', lw: 7 });
    ['Supercharge', 'your', 'workflow'].forEach((s, i) => g.text(s, 45, 230 + i * 48, { size: 36, weight: 800, color: '#f4ecff', align: 'left' }));
    g.rect(45, 420, 150, 50, 25, { fill: '#c9b2f5', lw: 4, grain: false });
    g.sec('page');   // a cursor glides in and clicks "Read more" (redraw)
    g.rect(200, 30, 720, 790, 24, { fill: '#fbfaf6', lw: 8, grain: false });
    g.line([[200, 110], [920, 110]], { lw: 5 });
    for (let i = 0; i < 3; i++) g.ell(240 + i * 34, 70, 11, 11, { fill: '#fbfaf6', lw: 4, grain: false });
    g.text('Fieldnote', 360, 72, { size: 42, font: 'serif', weight: 400, align: 'left' });
    g.line([[700, 72], [770, 72]], { lw: 5, ink: '#b9b2a8' }); g.line([[800, 72], [880, 72]], { lw: 5, ink: '#b9b2a8' });
    g.text('Made slowly,', 250, 220, { size: 104, font: 'serif', weight: 400, align: 'left' });
    g.text('made well.', 250, 340, { size: 104, font: 'serif', weight: 400, align: 'left', color: '#d9433a' });
    g.line(wavePts(255, 640, 395, 9, 6, -a * 5), { ink: '#f0a33a', lw: 12 });
    for (let i = 0; i < 4; i++) g.line([[255, 460 + i * 40], [255 + [520, 470, 500, 300][i], 460 + i * 40]], { ink: '#b9b2a8', lw: 8 });
    const m = ease((a - 0.4) / 0.7), hover = a > 1.05, press = a > 1.15 && a < 1.32, cx = 640 - 260 * m, cy = 790 - 92 * m;
    const bs = press ? 0.93 : 1;
    g.rect(365 - 115 * bs, 690 - 40 * bs, 230 * bs, 80 * bs, 40 * bs, { fill: hover ? '#f0a33a' : '#fbfaf6', lw: 7, grain: false }); g.text('Read more', 365, 692, { size: 42 * bs, weight: 700 });
    if (a > 0.3) g.shape([[cx, cy], [cx, cy + 62], [cx + 16, cy + 48], [cx + 30, cy + 76], [cx + 42, cy + 70], [cx + 28, cy + 43], [cx + 48, cy + 42]], { fill: '#fff', lw: 6, grain: false, sketch: false });
    g.sec('seal');
    const seal = []; for (let i = 0; i < 48; i++) { const an = i / 48 * Math.PI * 2; const r = 120 + (i % 2 ? 10 : -6); seal.push([800 + Math.cos(an) * r, 640 + Math.sin(an) * r]); }
    g.shape(seal, { fill: '#c8202a', lw: 7 }); g.ell(800, 640, 80, 80, { fill: '#a8141f', lw: 4 });
    g.text('H', 800, 648, { size: 110, font: 'serif', weight: 400, color: '#f29a9a' });
    g.sec('leaf');
    g.line([[960, 600], [930, 470], [950, 330]], { lw: 8, ink: '#3e8a3a' });
    for (const [x, y, an] of [[905, 520, -0.6], [975, 470, 0.6], [915, 410, -0.7], [985, 360, 0.7], [945, 300, 0]]) g.shape(rotPts(ellPts(x, y, 42, 20, 20), x, y, an), { fill: '#5cb04a', lw: 5 });
    g.sec();
  },
  parts: {
    page: { z: 0.012, pivot: [560, 820], anim: 20, motion: (a) => ({ r: 0.012 * Math.sin(a * 1.4) * on(a) }) },
    seal: { z: 0.03, pivot: [800, 640], delay: 0.3, motion: (a) => { const k = on(a, 0.3); return { r: 0.3 * Math.sin(a * 1.5) * k, s: 1 + 0.05 * Math.sin(a * 4) * k + 0.1 * jolt(a, 1.2, 24, 7) }; } },
    leaf: { z: 0.024, pivot: [960, 600], motion: (a) => ({ r: 0.08 * Math.sin(a * 2.3) * on(a) }) },
  },
  front: { w: 0.24, h: 0.06, dz: 0.08, x: -0.14, anim: 20,
    draw(g, w, h, a = 0) {   // the specimen flips between typefaces
      const f = Math.floor(a * 2.2) % 3;
      g.rect(8, 8, w - 16, h - 16, (h - 16) / 2, { fill: '#fbfaf6', lw: 7, grain: false });
      g.text('Aa', 170, h / 2 + 4, { size: 120, font: ['serif', 'sans', 'mono'][f], weight: f === 1 ? 800 : 400 });
      g.text('real type', 560, h / 2 + 4, { size: 110, font: 'serif', italic: true, weight: 400, color: '#d9433a' });
    } },
};

export const ALL = null;
