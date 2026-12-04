import { INK, ellPts, rectPts, starPts, wavePts, arcPts, heartPts, rotPts, blobs } from './g.js';
import { ease, on, hop, squash, beat, jolt } from './mo.js';

export const lottie = {
  title: 'Lottie', color: '#d0264f', sub: ['After Effects animations,', 'live on the web'], repo: 'airbnb/lottie-web',
  w: 0.5, h: 0.48, anim: 20,
  draw(g, w, h, a = 0) {
    g.rect(300, 420, 400, 520, 36, { fill: '#fbfaf6', lw: 6, grain: false });
    g.text(`"op": ${Math.min(60, Math.floor(a * 24))}`, 500, 880, { size: 30, font: 'mono', weight: 500, color: '#8a847c' });
    const dots = ['#f39a2b', '#62cbc4', '#f7d23a', '#e2363a', '#9b6be0', '#5cc04a'];
    // the dot arc ripples outward with each heart beat (redraw); hearts are separate stickers (part motion)
    const on3 = Math.min(1, a * 3);
    for (let i = 0; i <= 8; i++) { const an = Math.PI * (1.13 + i * 0.093), wv = Math.max(0, Math.sin(a * 6 - i * 0.7)) * on3, r0 = 312 + 18 * wv, r1 = 352 + 34 * wv;
      const seg = [[500 + Math.cos(an) * r0, 560 + Math.sin(an) * r0], [500 + Math.cos(an) * r1, 560 + Math.sin(an) * r1]];
      g.line(seg, { ink: INK, lw: 34, jit: 0.3 }); if (!g.sketch) g.line(seg, { ink: dots[i % 6], lw: 22, jit: 0.3 }); }
    g.sec('heart');
    g.shape(heartPts(500, 560, 270), { fill: '#e0303f', lw: 8 });
    g.ell(420, 470, 40, 26, { fill: 'rgba(255,255,255,0.55)', ink: null, grain: false });
    g.sec('mini1'); g.shape(heartPts(145, 470, 95), { fill: '#f59a3a', lw: 6 });
    g.sec('mini2'); g.shape(heartPts(850, 330, 85), { fill: '#f07aa8', lw: 6 });
    g.sec();
  },
  parts: {
    heart: { z: 0.022, pivot: [500, 600], motion: (a) => ({ s: 1 + 0.11 * beat(a) * on(a, 0.2, 0.3), r: 0.035 * Math.sin(a * 2) * on(a) }) },
    mini1: { z: 0.03, pivot: [145, 470], motion: (a) => { const k = on(a); return { y: -20 * Math.sin(a * 4.2) * k, r: -0.25 * Math.sin(a * 2.1) * k }; } },
    mini2: { z: 0.03, pivot: [850, 330], motion: (a) => { const k = on(a); return { y: -20 * Math.sin(a * 4.2 + 1.8) * k, r: 0.25 * Math.sin(a * 2.1 + 1) * k }; } },
  },
  front: { w: 0.4, h: 0.075, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // player: pause icon while playing, progress + playhead, frame number
      const p = Math.min(1, a / 2.5);
      g.rect(8, 8, w - 16, h - 16, (h - 16) / 2, { fill: '#3cc8b4', lw: 7 });
      g.ell(80, h / 2, 46, 46, { fill: '#fbfaf6', lw: 5, grain: false });
      if (a > 0.05) { g.rect(64, h / 2 - 20, 11, 40, 3, { fill: INK, ink: null }); g.rect(85, h / 2 - 20, 11, 40, 3, { fill: INK, ink: null }); }
      else g.shape([[66, h / 2 - 22], [66, h / 2 + 22], [100, h / 2]], { fill: INK, ink: null });
      g.rect(160, h / 2 - 12, 620, 24, 12, { fill: '#a6ece0', ink: null });
      g.rect(160, h / 2 - 12, 30 + 590 * p, 24, 12, { fill: '#1f8f80', ink: null });
      g.ell(175 + 590 * p, h / 2, 22, 22, { fill: '#fbfaf6', lw: 4, grain: false });
      g.rect(810, h / 2 - 32, 130, 64, 32, { fill: '#f7d23a', lw: 4, grain: false });
      g.text(String(Math.floor(p * 60)), 875, h / 2 + 3, { size: 40, weight: 800, font: 'mono' });
    } },
};

export const blender = {
  title: 'Blender MCP', color: '#1c6b4f', sub: ['Claude drives', 'Blender, whole scenes'], repo: 'ahujasid/mcp-for-blender',
  w: 0.62, h: 0.48,
  draw(g, w, h, a = 0) {
    g.sec('bubble');
    g.rect(120, 30, 500, 140, 70, { fill: '#6f8fe8', lw: 7 });
    g.shape([[200, 160], [170, 235], [270, 165]], { fill: '#6f8fe8', lw: 7 }); g.flat(rectPts(190, 130, 90, 36, 0), '#6f8fe8');
    g.text('build an island', 370, 102, { size: 54, weight: 700, color: '#fff' });
    g.sec('light');   // the lighthouse beam sweeps round (redraw)
    const bc = Math.cos(a * 2.6) * Math.min(1, a * 3), ab = Math.abs(bc), side = Math.sign(bc) || 1;
    if (ab > 0.12) g.shape([[840, 180], [840 + side * (60 + 100 * ab), 192 - 60 * ab], [840 + side * (60 + 100 * ab), 192 + 60 * ab], [840, 204]], { fill: '#fff3a8', lw: 4, grain: false, sketch: false });
    g.shape([[770, 640], [790, 230], [890, 230], [910, 640]], { fill: '#fbfaf6', lw: 7, grain: false });
    g.clip([[770, 640], [790, 230], [890, 230], [910, 640]], (c) => { if (g.sketch) return; c.fillStyle = '#e2363a'; for (let i = 0; i < 4; i++) c.fillRect(700, 270 + i * 100, 300, 50); });
    g.rect(785, 150, 110, 85, 6, { fill: '#2a2a33', lw: 6, grain: false });
    g.rect(805, 165, 70, 55, 4, { fill: ab > 0.6 ? '#fff7c4' : '#ffd93b', lw: 3 });
    g.shape([[770, 155], [840, 90], [910, 155]], { fill: '#e2363a', lw: 6 });
    g.sec();
    g.shape([...arcPts(470, 640, 360, 150, Math.PI, Math.PI * 2, 30)], { fill: '#e8b77a', lw: 7 });
    g.shape([...arcPts(560, 600, 260, 80, Math.PI * 1.05, Math.PI * 1.95, 24), [800, 640], [330, 640]], { fill: '#4cb050', lw: 6 });
    g.sec('palm');
    g.line([[360, 560], [345, 450], [370, 340]], { lw: 22, ink: INK }); g.line([[360, 560], [345, 450], [370, 340]], { lw: 12, ink: '#8b5a35' });
    for (const an of [-2.6, -1.9, -1.2, -0.5, 0.2]) g.shape(rotPts(ellPts(430, 340, 70, 24, 24), 370, 340, an), { fill: '#3fae4a', lw: 5 });
    g.sec('boat');
    g.shape([[180, 630], [290, 630], [270, 665], [200, 665]], { fill: '#f0a33a', lw: 5 }); g.shape([[235, 625], [235, 560], [285, 620]], { fill: '#fff', lw: 4 });
    g.sec();
  },
  parts: {
    bubble: { z: 0.022, pivot: [200, 235], delay: 0.3, motion: (a) => { const k = on(a, 0.35); return { s: 1 + 0.05 * Math.sin(a * 5) * k, r: 0.04 * Math.sin(a * 2.5) * k }; } },
    light: { z: 0.016, pivot: [840, 640], anim: 15 },
    palm: { z: 0.024, pivot: [360, 560], motion: (a) => ({ r: 0.09 * Math.sin(a * 2.2) * on(a) }) },
    boat: { z: 0.03, pivot: [235, 650], motion: (a) => { const k = on(a); return { x: 10 * Math.sin(a * 1.2) * k, y: 6 * Math.sin(a * 3.4) * k, r: 0.12 * Math.sin(a * 3.4 + 0.6) * k }; } },
  },
  front: { w: 0.66, h: 0.11, dz: 0.06, anim: 15,
    draw(g, w, h, a = 0) {   // the sea rolls
      g.shape([...wavePts(10, w - 10, 40, 14, 6, a * 3), [w - 10, h - 12], [10, h - 12]], { fill: '#3d7fd8', lw: 7 });
      if (!g.sketch) for (let k = 0; k < 2; k++) g.line(wavePts(40, w - 40, 85 + k * 32, 9, 7, k * 1.7 - a * (4 + k)), { ink: '#a9d4f7', lw: 7 });
    } },
};

const TILE = [
  ['#5ec7c2', 'dot'], ['#f7e04b', 'flower'], ['#f49ac1', 'ball'], ['#4b3c9e', 'rings'], ['#5ec7c2', 'wave'],
  ['#fbfaf6', 'bubbles'], ['#2a2a33', 'grid'], ['#9b6be0', 'sun'], ['#f5f1e6', 'Aa'], ['#f39a2b', 'star'],
  ['#1d1d22', 'flames'], ['#9be36b', 'blob'], ['#f39a2b', 'check'], ['#7fd0f0', 'wave2'], ['#111111', 'RGB'],
];
function tileIcon(g, x, y, s, kind) {
  const c = [x + s / 2, y + s / 2];
  if (kind === 'dot') g.ell(c[0], c[1], s * 0.2, s * 0.2, { fill: '#e2363a', lw: 4 });
  if (kind === 'flower') { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; g.ell(c[0] + Math.cos(a) * s * 0.18, c[1] + Math.sin(a) * s * 0.18, s * 0.12, s * 0.12, { fill: '#9b6be0', lw: 3 }); } g.ell(c[0], c[1], s * 0.1, s * 0.1, { fill: '#f39a2b', lw: 3 }); }
  if (kind === 'ball') g.ell(c[0], c[1], s * 0.28, s * 0.28, { fill: '#e2363a', lw: 4 });
  if (kind === 'rings') for (let k = 3; k > 0; k--) g.ell(c[0], c[1], s * 0.12 * k, s * 0.12 * k, { fill: ['#f7d23a', '#e0559a', '#7cc7f0'][k - 1], lw: 3 });
  if (kind === 'wave' || kind === 'wave2') { g.line(wavePts(x + 10, x + s - 10, c[1] - 12, 14, 1.5), { ink: kind === 'wave' ? '#f7d23a' : '#fff', lw: 9 }); g.line(wavePts(x + 10, x + s - 10, c[1] + 18, 12, 1.5, 1), { ink: '#2d6fd6', lw: 7 }); }
  if (kind === 'bubbles') for (const [dx, dy, r] of [[-0.2, -0.15, 0.14], [0.18, 0.1, 0.18], [-0.12, 0.22, 0.1]]) g.ell(c[0] + dx * s, c[1] + dy * s, r * s, r * s, { fill: '#f49ac1', lw: 3 });
  if (kind === 'grid') { const cs = ['#e2363a', '#f7d23a', '#5cc04a', '#2d6fd6', '#9b6be0']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.flat(rectPts(x + 14 + i * (s - 28) / 4, y + 14 + j * (s - 28) / 4, (s - 28) / 4 - 4, (s - 28) / 4 - 4, 0), cs[(i + j * 2) % 5]); }
  if (kind === 'sun') g.ell(c[0], c[1], s * 0.24, s * 0.24, { fill: '#f7d23a', lw: 4 });
  if (kind === 'Aa') g.text('Aa', c[0], c[1] + 4, { size: s * 0.5, font: 'serif', weight: 400 });
  if (kind === 'star') g.shape(starPts(c[0], c[1], s * 0.36, s * 0.15, 4), { fill: '#f7d23a', lw: 4 });
  if (kind === 'flames') { const cs = ['#e2363a', '#f39a2b', '#f7d23a', '#5cc04a', '#2d6fd6']; for (let i = 0; i < 5; i++) g.line([[x + 22 * s / 158 + i * 25 * s / 158, y + s - 18], [x + 16 * s / 158 + i * 25 * s / 158, y + 40 + (i % 2) * 20]], { ink: cs[i], lw: 9 }); }
  if (kind === 'blob') g.shape(ellPts(c[0], c[1], s * 0.3, s * 0.24, 7), { fill: '#62cbc4', lw: 4 });
  if (kind === 'check' && !g.sketch) g.clip(rectPts(x, y, s, s, 0), (cx) => { cx.fillStyle = '#f7d23a'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) cx.fillRect(x + i * s / 5, y + j * s / 5, s / 5, s / 5); });
  if (kind === 'RGB') g.text('RGB', c[0], c[1] + 3, { size: s * 0.34, weight: 800, color: '#fff' });
}

export const mgstyles = {
  title: 'mg-styles-15', color: '#d8262b', sub: ['15 motion styles,', 'each from one prompt'], repo: 'Vincentwei1021/mg-styles-15',
  w: 0.56, h: 0.5, anim: 20,
  draw(g, w, h, a = 0) {
    g.sec('bar');   // the prompt is retyped after the card stands up, cursor blinks
    const str = '> one prompt, 15 styles', n = a < 0.2 ? str.length : Math.min(str.length, 2 + Math.floor((a - 0.2) * 20));
    g.rect(130, 14, 780, 110, 55, { fill: '#1f1f26', lw: 6, grain: false });
    g.text(str.slice(0, n), 180, 72, { size: 44, font: 'mono', weight: 500, color: '#fff', align: 'left' });
    if (!g.sketch && (n < str.length || Math.floor(a * 3) % 2 === 0)) g.flat(rectPts(184 + n * 26.4, 50, 20, 44, 3), '#f7d23a');
    g.ell(850, 70, 24, 24, { fill: n < str.length ? '#5cc04a' : '#f39a2b', lw: 4 });
    g.sec();
    const s = 158, gap = 22, x0 = (w - (5 * s + 4 * gap)) / 2;
    // tiles keep swapping styles (staggered per tile), each swap pops the tile in from smaller
    TILE.forEach((_, i) => { const r = Math.floor(i / 5), c = i % 5; const x = x0 + c * (s + gap) + r * 18, y = 160 + r * (s + gap);
      const q = a * 2.5 + ((i * 7) % 10) / 10, f = q - Math.floor(q), sc = a > 0 ? 0.8 + 0.2 * ease(f / 0.3) : 1, ss = s * sc, o = (s - ss) / 2;
      const [bg, kind] = TILE[(i + 4 * Math.floor(q)) % 15];
      g.rect(x + o, y + o, ss, ss, 16 * sc, { fill: bg, lw: 6 }); tileIcon(g, x + o, y + o, ss, kind); });
  },
  parts: {
    bar: { z: 0.02, pivot: [520, 124], anim: 20, motion: (a) => ({ y: -7 * Math.sin(a * 2.4) * on(a) }) },
  },
};
