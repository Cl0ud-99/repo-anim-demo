import { INK, ellPts, rectPts, starPts, wavePts, arcPts, rotPts, blobs } from './g.js';
import { ease, on, hop, squash, jolt } from './mo.js';

export const papercraft = {
  title: 'papercraft', color: '#1e6e2c', sub: ['handcrafted pop-up', 'paper scenes from code'], repo: 'xikhar/papercraft',
  w: 0.64, h: 0.46,
  draw(g, w, h) {
    g.rect(150, 20, 820, 560, 8, { fill: '#79c0ea', lw: 7 });
    if (!g.sketch) for (let y = 40; y < 570; y += 26) g.line([[560, y], [560, y + 12]], { ink: '#3c6f96', lw: 4, jit: 0 });
    g.sec('cloud'); blobs(g, [[300, 140, 60, 34], [350, 120, 50, 40], [395, 145, 50, 30]], { fill: '#fff', lw: 5, grain: false });
    g.sec('plane'); g.shape([[440, 150], [560, 120], [600, 105], [585, 125], [520, 150], [470, 165]], { fill: '#fff', lw: 5, grain: false });
    g.sec('sun');
    // One cut-paper sunburst, kept inside the old ray envelope.
    g.shape(starPts(850, 150, 122, 82, 12), { fill: '#edb83c', ink: '#fff9e9', lw: 5, grain: false, jit: 0.25 });
    g.ell(850, 150, 70, 70, { fill: '#ffe16a', lw: 6, grain: false });
    g.shape(arcPts(850, 150, 66, 66, -Math.PI / 2, Math.PI / 2, 18), { fill: '#edbb35', ink: null, grain: false, jit: 0.2, sketch: false });
    g.line([[850, 86], [850, 214]], { ink: '#d2a12d', lw: 3, jit: 0.2 });
    g.sec();
    g.shape([[300, 560], [470, 300], [640, 560]], { fill: '#6f60c8', lw: 6 });
    g.shape([[434, 363], [470, 307], [506, 363], [488, 354], [475, 373], [455, 354]], { fill: '#fff9eb', ink: null, grain: false, jit: 0.25 });
    g.shape([[470, 307], [506, 363], [488, 354], [475, 373]], { fill: '#d8e6f4', ink: null, grain: false, jit: 0.2, sketch: false });
    g.line([[470, 310], [475, 368]], { ink: '#aebed9', lw: 2.5, jit: 0.15 });
    g.shape([[480, 560], [610, 330], [760, 560]], { fill: '#4e74d0', lw: 6 });
    g.shape([[591, 371], [610, 337], [631, 371], [621, 363], [613, 379], [602, 363]], { fill: '#fff9eb', ink: null, grain: false, jit: 0.25 });
    g.shape([[610, 337], [631, 371], [621, 363], [613, 379]], { fill: '#d0e7f2', ink: null, grain: false, jit: 0.2, sketch: false });
    g.line([[610, 340], [612, 373]], { ink: '#a4bfd3', lw: 2.5, jit: 0.15 });
    g.sec('trees');
    for (const [x, s] of [[150, 1], [270, 0.85]]) { g.rect(x - 14, 520, 28, 70, 3, { fill: '#8b5a35', lw: 4 });
      for (let k = 0; k < 3; k++) g.shape([[x - 95 * s + k * 12, 540 - k * 95 * s], [x, 360 - k * 95 * s - 40], [x + 95 * s - k * 12, 540 - k * 95 * s]], { fill: '#3fae4a', lw: 6 }); }
    g.sec('house');
    g.rect(560, 400, 330, 250, 4, { fill: '#e7b47a', lw: 7 });
    g.shape([[530, 410], [720, 270], [920, 410]], { fill: '#e2363a', lw: 7 });
    // An inset side plane and crease leave the existing roof outline intact.
    g.shape([[721, 276], [908, 406], [804, 406]], { fill: '#b82c3a', ink: null, grain: false, jit: 0.25, sketch: false });
    g.line([[720, 276], [804, 405]], { ink: '#842b35', lw: 4, jit: 0.2 });
    g.line([[719, 288], [792, 401]], { ink: '#ff8e74', lw: 2.5, jit: 0.15 });
    g.ell(696, 361, 19, 19, { fill: '#ffe9c3', lw: 4, grain: false, jit: 0.3 });
    g.ell(696, 361, 12, 12, { fill: '#83bfd8', ink: null, grain: false, jit: 0.2, sketch: false });
    g.line([[696, 349], [696, 373]], { ink: '#a5593f', lw: 3, jit: 0.1 });
    g.line([[684, 361], [708, 361]], { ink: '#a5593f', lw: 3, jit: 0.1 });
    g.rect(810, 270, 46, 90, 3, { fill: '#a05a3a', lw: 5 });
    g.rect(680, 520, 80, 130, 4, { fill: '#8b5a35', lw: 5 });
    g.rect(590, 440, 70, 60, 3, { fill: '#ffd93b', lw: 5 }); g.rect(790, 440, 70, 60, 3, { fill: '#ffd93b', lw: 5 });
    g.sec();
  },
  parts: {
    cloud: { z: 0.018, pivot: [350, 140], motion: (a) => { const k = on(a); return { x: 26 * Math.sin(a * 1.2) * k, y: 4 * Math.sin(a * 2.4) * k }; } },
    plane: { z: 0.026, pivot: [520, 140], motion: (a) => { const k = on(a, 0.3); return { x: 46 * Math.sin(a * 1.3) * k, y: -14 * Math.sin(a * 2.6) * k, r: -0.12 * Math.cos(a * 2.6) * k }; } },
    sun: { z: 0.016, pivot: [850, 150], motion: (a) => ({ r: a * 0.8, s: 1 + 0.06 * Math.sin(a * 4) * on(a) }) },
    trees: { z: 0.024, pivot: [210, 590], motion: (a) => ({ r: 0.06 * Math.sin(a * 2.6) * on(a) }) },
    house: { z: 0.028, pivot: [725, 650], motion: (a) => { const k = on(a, 0.35), b = hop(a, 3.4); return { y: -14 * b * k, ...squash(b, k, 0.07) }; } },
  },
  front: { w: 0.7, h: 0.085, dz: 0.06, anim: 15,
    draw(g, w, h, a = 0) {   // grass blades sway, the pull tab gets tugged
      const top = []; for (let i = 0; i <= 50; i++) top.push([10 + i * (w - 20) / 50 + (i % 2 ? 0 : 5 * Math.sin(a * 5 + i * 0.4)), 14 + (i % 2) * 34]);
      g.shape([...top, [w - 10, h - 10], [10, h - 10]], { fill: '#5cc04a', lw: 6 });
      const dx = -36 * (0.5 - 0.5 * Math.cos(a * 4)) * Math.min(1, a * 2);
      g.rect(w - 230 + dx, h / 2 - 8, 200, h / 2, 14, { fill: '#f0a33a', lw: 5 });
      g.text('pull ▶', w - 130 + dx, h / 2 + h / 4 - 6, { size: 40, weight: 800 });
    } },
};

function node(g, x, y, w, h, head, col, label) {
  g.rect(x, y, w, h, 14, { fill: '#fbfaf6', lw: 6, grain: false });
  g.shape(rectPts(x, y, w, 60, 14).map(([px, py]) => [px, Math.min(py, y + 60)]), { fill: col, lw: 6 });
  g.text(label, x + 18, y + 32, { size: 38, weight: 800, color: '#fff', align: 'left', stroke: INK, slw: 4 });
}
// generation progress shared by the sampler, the image node and the run bar (starts part-way so nothing resets)
const gen = (a) => 0.35 + 0.65 * Math.min(1, a / 2.0);
export const comfyui = {
  title: 'ComfyUI', color: '#2c1a7a', sub: ['node graphs that make', 'AI images and video'], repo: 'Comfy-Org/ComfyUI',
  w: 0.6, h: 0.44, anim: 20,
  draw(g, w, h, a = 0) {
    g.rect(20, 20, 960, 640, 24, { fill: '#1d2550', lw: 7 });
    if (!g.sketch) for (let i = 0; i < 40; i++) g.flat(ellPts(40 + (i * 233) % 920, 40 + (i * 137) % 600, 2.5, 2.5, 6), 'rgba(255,255,255,0.35)');
    // data flows along the dashed wires (redraw); the nodes are separate stickers
    const wire = (pts, col) => { if (g.sketch) return g.line(pts, { lw: 4 }); g.ctx.save(); g.ctx.setLineDash([14, 18]); g.ctx.lineDashOffset = -a * 90; g.line(pts, { ink: col, lw: 9, jit: 0 }); g.ctx.restore(); };
    wire([[280, 200], [330, 220], [330, 380], [370, 420]], '#f7d23a');
    wire([[280, 130], [420, 70], [560, 90], [690, 210]], '#62cbc4');
    wire([[600, 430], [640, 400], [680, 380]], '#62cbc4');
    g.sec('prompt');
    node(g, 50, 90, 240, 250, 'Prompt', '#9b6be0', 'Prompt');
    g.text('sunset,', 80, 200, { size: 40, weight: 700, align: 'left' }); g.text('a lake', 80, 250, { size: 40, weight: 700, align: 'left' });
    g.sec('sampler');
    const p = gen(a), st = Math.round(p * 20);
    node(g, 370, 340, 240, 260, 'Sampler', '#62cbc4', 'Sampler');
    g.ell(490, 480, 70, 70, { fill: '#3a3f5c', lw: 6 }); g.line(arcPts(490, 480, 50, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p * 0.98, 24), { ink: '#9be36b', lw: 12 });
    g.text(`${st}/20 steps`, 490, 570, { size: 30, weight: 700 });
    g.sec('image');   // the picture renders top-down as the sampler runs, then "done"
    node(g, 680, 150, 270, 420, 'Image', '#f39a2b', 'Image');
    const ry = 230 + 230 * p;
    g.clip(rectPts(690, 220, 250, ry - 220, 0), () => {
      g.rect(700, 230, 230, 230, 8, { fill: g.lin(0, 230, 0, 460, [[0, '#f39a2b'], [1, '#f7d23a']]), lw: 5 });
      g.ell(815, 330, 40, 40, { fill: '#fff6c8', lw: 4 });
      g.shape([[700, 460], [770, 350], [830, 420], [880, 360], [930, 460]], { fill: '#7b4fd1', lw: 5 });
    });
    if (p < 1) { g.rect(700, ry, 230, 460 - ry, 0, { fill: '#3a3f5c', ink: null, sketch: false }); g.line([[700, ry], [930, ry]], { ink: '#9be36b', lw: 6, jit: 0 }); }
    if (p >= 1) { g.rect(740, 490, 150, 54, 27, { fill: '#5cc04a', lw: 5 }); g.text('done', 815, 518, { size: 36, weight: 800 }); }
    else { g.rect(740, 490, 150, 54, 27, { fill: '#e9e3d6', lw: 5 }); g.text(`${Math.round(p * 100)}%`, 815, 518, { size: 36, weight: 800 }); }
    g.sec();
  },
  parts: {
    prompt: { z: 0.018, pivot: [170, 340], motion: (a) => { const k = on(a); return { y: -9 * Math.sin(a * 2.4) * k, r: 0.025 * Math.sin(a * 1.7) * k }; } },
    sampler: { z: 0.024, pivot: [490, 600], anim: 20, motion: (a) => ({ y: -9 * Math.sin(a * 2.4 + 1.2) * on(a), s: 1 + 0.02 * Math.sin(a * 14) * (a < 2 ? on(a) : 0) }) },
    image: { z: 0.02, pivot: [815, 570], anim: 20, motion: (a) => ({ y: -9 * Math.sin(a * 2.4 + 2.4) * on(a), s: 1 + 0.12 * jolt(a, 2.0, 20, 5) }) },
  },
  front: { w: 0.28, h: 0.065, dz: 0.07, x: -0.13, anim: 20,
    draw(g, w, h, a = 0) {   // Run button + queue progress in step with the sampler
      const p = gen(a), push = a > 0 && a < 0.25;
      g.rect(8, 8, w - 16, h - 16, (h - 16) / 2, { fill: '#fbfaf6', lw: 7, grain: false });
      g.rect(40, 40, 380, h - 80, (h - 80) / 2, { fill: push ? '#3f9a30' : '#5cc04a', lw: 5 });
      g.text('Run', 230, h / 2 + 3, { size: 76, weight: 800, color: '#fff' });
      g.rect(470, h / 2 - 20, 480, 40, 20, { fill: '#e9e3d6', lw: 4, grain: false }); g.rect(470, h / 2 - 20, 40 + 440 * p, 40, 20, { fill: p >= 1 ? '#5cc04a' : '#f39a2b', ink: null });
    } },
};

export const rembg = {
  title: 'rembg', color: '#d3202a', sub: ['cuts out any', 'subject in one line'], repo: 'danielgatis/rembg',
  w: 0.56, h: 0.44, anim: 20,
  draw(g, w, h, a = 0) {
    g.rect(20, 20, 960, 720, 26, { fill: '#fbfaf6', lw: 7, grain: false });
    // photo.jpg (cat + room) first; ~0.2-0.55 s after the card stands up the room is wiped away, leaving cut.png:
    // the cat on a transparency checkerboard with a small thumbnail of the original photo in the corner
    const e0 = Math.min(1, Math.max(0, (a - 0.2) / 0.35)), e = e0 * e0 * (3 - 2 * e0), ex = 40 + 920 * e;
    if (!g.sketch) g.clip(rectPts(40, 40, 920, 680, 16), (c) => { c.fillStyle = 'rgba(0,0,0,0.10)'; for (let i = 0; i < 23; i++) for (let j = 0; j < 17; j++) if ((i + j) % 2) c.fillRect(40 + i * 40, 40 + j * 40, 40, 40); });
    if (ex < 958) g.clip(rectPts(40, 40, 920, 680, 16), () => g.clip(rectPts(ex, 30, 980 - ex, 700, 0), () => {
      g.rect(40, 40, 920, 680, 0, { fill: '#f1d6a2', ink: null, sketch: false });
      g.rect(40, 590, 920, 130, 0, { fill: '#c98b5a', ink: null, sketch: false });
      g.rect(90, 110, 200, 170, 6, { fill: '#9fd4f0', lw: 5 }); g.line([[190, 110], [190, 280]], { lw: 4 }); g.line([[90, 195], [290, 195]], { lw: 4 });
      g.rect(110, 450, 90, 140, 6, { fill: '#5cc04a', lw: 5 });
      g.rect(700, 90, 230, 460, 6, { fill: '#8b5a35', lw: 5 });
      for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) g.flat(rectPts(712 + k * 36, 102 + r * 112, 28, 96, 0), ['#e2363a', '#2d6fd6', '#5cc04a', '#f7d23a', '#9b6be0', '#f39a2b'][(k + r * 2) % 6]);
      if (!g.sketch) for (let k = 0; k < 9; k++) g.flat([[300 + k * 44, 60], [344 + k * 44, 60], [322 + k * 44, 100]], ['#e2363a', '#f7d23a', '#2d6fd6'][k % 3]);
    }));
    if (g.on && !g.sketch && ex > 40 && ex < 958) { const c = g.ctx; c.save(); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 10; c.beginPath(); c.moveTo(ex, 40); c.lineTo(ex, 720); c.stroke(); c.restore(); }
    if (ex > 40) g.clip(rectPts(40, 30, ex - 40, 700, 0), () => {
      g.rect(640, 60, 310, 220, 10, { fill: '#e8c49a', lw: 6 });
      g.rect(840, 80, 90, 180, 4, { fill: '#8b5a35', lw: 4 });
      for (let i = 0; i < 3; i++) g.flat(rectPts(850, 95 + i * 55, 70, 40, 0), ['#e2363a', '#2d6fd6', '#5cc04a'][i]);
      g.rect(665, 80, 120, 100, 4, { fill: '#9fd4f0', lw: 4 });
      g.ell(745, 230, 40, 34, { fill: '#f39a2b', lw: 4 }); g.ell(745, 195, 30, 26, { fill: '#f39a2b', lw: 4 });
      g.rect(50, 50, 190, 64, 32, { fill: '#5cc04a', lw: 5 }); g.text('cut.png', 145, 83, { size: 36, weight: 800, font: 'mono', color: '#fff' });
    });
    if (e < 0.5) { g.rect(50, 640, 220, 60, 30, { fill: '#2a2a33', lw: 5, grain: false }); g.text('photo.jpg', 160, 671, { size: 34, weight: 800, font: 'mono', color: '#fff' }); }
    // sparkles pulse once the cut is done
    [[160, 380], [800, 380], [650, 140], [880, 620]].forEach(([x, y], k) => { const tw = 1 + 0.45 * Math.max(0, Math.sin(a * 5 - k * 1.3)) * e; if (k < 3 || e > 0.9) g.shape(starPts(x, y, 28 * tw, 8 * tw, 4), { fill: '#fbfaf6', lw: 4, grain: false }); });
    // the cut-out cat is its own sticker and hops about once it is free
    g.sec('cat');
    g.ell(330, 630, 60, 50, { fill: '#f39a2b', lw: 6 });
    g.ell(480, 560, 170, 180, { fill: '#f39a2b', lw: 7 });
    g.ell(480, 590, 100, 140, { fill: '#fff', lw: 5, grain: false });
    g.ell(400, 720, 55, 30, { fill: '#fff', lw: 5, grain: false }); g.ell(560, 720, 55, 30, { fill: '#fff', lw: 5, grain: false });
    g.shape([[340, 250], [300, 90], [430, 190]], { fill: '#f39a2b', lw: 7 }); g.shape([[620, 250], [660, 90], [530, 190]], { fill: '#f39a2b', lw: 7 });
    g.shape([[345, 220], [320, 130], [400, 190]], { fill: '#f7b8c8', ink: null });  g.shape([[615, 220], [640, 130], [560, 190]], { fill: '#f7b8c8', ink: null });
    g.ell(480, 290, 165, 135, { fill: '#f39a2b', lw: 7 });
    g.shape([[480, 190], [420, 310], [410, 380], [550, 380], [540, 310]], { fill: '#fff', ink: null, grain: false });
    g.ell(420, 285, 18, 22, { fill: INK, ink: null }); g.ell(540, 285, 18, 22, { fill: INK, ink: null });
    g.ell(480, 340, 30, 20, { fill: INK, ink: null });
    g.ell(480, 395, 26, 30, { fill: '#f07aa8', lw: 4 });
    g.rect(380, 420, 200, 28, 14, { fill: '#e2363a', lw: 5 }); g.ell(480, 460, 22, 22, { fill: '#f7d23a', lw: 4 });
    g.ell(700, 520, 34, 34, { fill: '#fff', lw: 5, grain: false });
    g.sec();
  },
  parts: {
    cat: { z: 0.03, pivot: [480, 752], motion: (a) => { const k = on(a, 0.7, 0.35), b = hop(a - 0.7, 3.6); return { y: -30 * b * k, r: 0.05 * Math.sin((a - 0.7) * 3.6) * k, ...squash(b, k, 0.11) }; } },
  },
  front: { w: 0.2, h: 0.065, dz: 0.07, x: 0.14, anim: 15,
    draw(g, w, h, a = 0) {   // the check badge pops when the cut finishes
      const pz = 1 + 0.3 * Math.abs(jolt(a, 0.55, 14, 4));
      g.rect(8, 8, w - 16, h - 16, (h - 16) / 2, { fill: '#2a2a33', lw: 7, grain: false });
      g.text('rembg', 380, h / 2 + 4, { size: 120, weight: 700, font: 'mono', color: '#fff' });
      g.ell(820, h / 2, 90 * pz, 90 * pz, { fill: '#5cc04a', lw: 6 });
      g.line([[770, h / 2], [810, h / 2 + 40], [880, h / 2 - 40]].map(([x, y]) => [820 + (x - 820) * pz, h / 2 + (y - h / 2) * pz]), { ink: '#fff', lw: 22 });
    } },
};
