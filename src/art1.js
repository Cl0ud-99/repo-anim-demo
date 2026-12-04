import { INK, ellPts, rectPts, starPts, wavePts, arcPts, bandPts, rotPts, blobs } from './g.js';
import { ease, on, hop, squash, jolt } from './mo.js';

// Cards are drawn in frame units (1000 wide, y down). g.sec('name') starts a sticker part: everything drawn
// until the next g.sec() goes onto its own layer with its own white border, depth, shadow and motion (`parts`).
const W = '#fbfaf6';
function sunFace(g, x, y, r) {
  const rays = []; for (let i = 0; i < 14; i++) { const an = (i / 14) * Math.PI * 2;
    rays.push([[x + Math.cos(an - 0.12) * r * 1.02, y + Math.sin(an - 0.12) * r * 1.02], [x + Math.cos(an) * r * 1.75, y + Math.sin(an) * r * 1.75], [x + Math.cos(an + 0.12) * r * 1.02, y + Math.sin(an + 0.12) * r * 1.02]]); }
  for (const t of rays) g.shape(t, { fill: '#f7c62f', lw: 5 });
  g.ell(x, y, r, r, { fill: '#ffd93b', lw: 6 });
  g.ell(x - r * 0.33, y - r * 0.12, r * 0.09, r * 0.13, { fill: INK, lw: 2, grain: false });
  g.ell(x + r * 0.33, y - r * 0.12, r * 0.09, r * 0.13, { fill: INK, lw: 2, grain: false });
  g.line(arcPts(x, y + r * 0.05, r * 0.45, r * 0.38, 0.35, Math.PI - 0.35, 14), { lw: 6 });
  g.ell(x - r * 0.55, y + r * 0.25, r * 0.14, r * 0.09, { fill: '#f59a8a', ink: null });
  g.ell(x + r * 0.55, y + r * 0.25, r * 0.14, r * 0.09, { fill: '#f59a8a', ink: null });
}

export const hyperframes = {
  title: 'HyperFrames', color: '#d8262b', sub: ['make and remake any', 'video with Claude'], repo: 'heygen-com/hyperframes',
  w: 0.62, h: 0.42,
  draw(g, w, h, a = 0) {
    g.rect(8, 8, w - 16, h - 16, 44, { fill: '#202a5e', lw: 7 });
    const sx = 42, sy = 42, sw = w - 84, sh = h - 84;
    g.rect(sx, sy, sw, sh, 22, { fill: g.lin(0, sy, 0, sy + sh, [[0, '#57aeea'], [0.45, '#bfe4f6'], [0.75, '#f9e2b0'], [1, '#f6c27e']]), lw: 5 });
    g.sec('cloud'); blobs(g, [[230, 230, 95, 55], [310, 200, 80, 70], [380, 240, 80, 48]], { fill: '#ffffff', lw: 6, grain: false });
    g.sec('sun'); sunFace(g, 560, 210, 82);
    g.sec();
    const back = [...wavePts(sx, sx + sw, 430, 34, 1.3, 0.4), [sx + sw, sy + sh - 20], [sx, sy + sh - 20]];
    g.shape(back, { fill: '#9ad656', lw: 6 });
    const front = [...wavePts(sx, sx + sw, 505, 26, 1.1, 2.2), [sx + sw, sy + sh - 4], [sx + sw - 20, sy + sh], [sx + 20, sy + sh], [sx, sy + sh - 4]];
    g.shape(front, { fill: '#3fae4a', lw: 6 });
    blobs(g, [[150, 470, 36, 32], [205, 480, 30, 28]], { fill: '#58c25a', lw: 5 });
    g.sec('house');
    g.rect(770, 410, 120, 90, 4, { fill: '#fff4e2', lw: 5 });
    g.shape([[750, 415], [830, 345], [910, 415]], { fill: '#e2363a', lw: 5 });
    g.rect(812, 450, 34, 50, 3, { fill: '#8b5a35', lw: 4 });
    g.sec('rec');   // recording light blinks
    g.rect(66, 64, 120, 46, 23, { fill: '#2a2a33', lw: 4, grain: false });
    g.ell(92, 87, 10, 10, { fill: Math.floor(a * 4) % 2 ? '#6a2424' : '#ff3b3b', ink: null });
    g.text('REC', 140, 88, { size: 26, weight: 800, color: '#fff' });
    g.sec();
  },
  parts: {
    cloud: { z: 0.022, pivot: [300, 220], motion: (a) => { const k = on(a); return { x: 34 * Math.sin(a * 1.4) * k, y: 5 * Math.sin(a * 2.8) * k }; } },
    sun: { z: 0.014, pivot: [560, 210], motion: (a) => { const k = on(a); return { r: 0.18 * Math.sin(a * 2.2) * k, y: -12 * Math.sin(a * 3.1) * k, s: 1 + 0.06 * Math.sin(a * 4.4) * k }; } },
    house: { z: 0.02, pivot: [830, 500], motion: (a) => { const k = on(a, 0.35), b = hop(a, 4.6); return { y: -22 * b * k, ...squash(b, k) }; } },
    rec: { z: 0.026, pivot: [126, 87], anim: 4, motion: (a) => ({ s: 1 + 0.06 * Math.sin(a * 6) * on(a) }) },
  },
  front: { w: 0.6, h: 0.075, dz: 0.07, y: 0.0, anim: 20,
    draw(g, w, h, a = 0) {   // plays: pause icon, progress fills, timecode counts up to the end
      const p = Math.min(1, a / 2.6), pw = 210 + 310 * p;
      g.rect(6, 6, w - 12, h - 12, (h - 12) / 2, { fill: '#25232b', lw: 6 });
      if (a > 0.05) { g.rect(46, h / 2 - 22, 13, 44, 3, { fill: '#fff', ink: null }); g.rect(68, h / 2 - 22, 13, 44, 3, { fill: '#fff', ink: null }); }
      else g.shape([[50, h / 2 - 22], [50, h / 2 + 22], [86, h / 2]], { fill: '#fff', ink: null });
      g.rect(120, h / 2 - 6, 520, 12, 6, { fill: '#5b5966', ink: null });
      g.rect(120, h / 2 - 6, pw, 12, 6, { fill: '#ff3b3b', ink: null });
      g.ell(122 + pw, h / 2, 13, 13, { fill: '#fff', ink: null });
      g.text(`0:${String(5 + Math.floor(7 * p)).padStart(2, '0')} / 0:12`, 820, h / 2 + 2, { size: 40, weight: 700, font: 'mono', color: '#fff' });
    } },
};

export const anidoodle = {
  title: 'anidoodle', color: '#2350c8', sub: ['doodles, loops and', 'art, written as code'], repo: 'alexgreensh/anidoodle',
  w: 0.5, h: 0.46,
  draw(g, w, h, a = 0) {
    g.shape(bandPts(500, 560, 330, 400, Math.PI * 1.0, Math.PI * 1.78, 30), { fill: '#62cbc4', lw: 6 });
    g.shape([[713, 225], [800, 150], [790, 290]], { fill: '#62cbc4', lw: 6 });
    // the monster is its own sticker: it hops (part motion) while its body wobbles and its right arm waves (redraw)
    g.sec('monster');
    const k = Math.min(1, a * 4), sw = 0.035 * Math.sin(a * 7.5) * k, wave = 0.25 + 0.42 * Math.sin(a * 11) * k, blink = (a % 1.7) > 1.6;
    g.rect(372, 730, 46, 100, 20, { fill: '#8a4fd0', lw: 6 }); g.rect(582, 730, 46, 100, 20, { fill: '#8a4fd0', lw: 6 });
    g.ell(390, 850, 75, 34, { fill: '#f39a2b', lw: 6 }); g.ell(612, 850, 75, 34, { fill: '#f39a2b', lw: 6 });
    const c = g.ctx; c.save(); c.translate(500, 800); c.rotate(sw); c.translate(-500, -800);
    g.ell(270, 600, 42, 74, { fill: '#8a4fd0', lw: 6 });
    g.shape(rotPts(ellPts(735, 440, 42, 82, 40), 705, 530, wave), { fill: '#8a4fd0', lw: 6 });
    g.line([[500, 330], [520 + 14 * Math.sin(a * 9) * k, 230]], { lw: 7 });
    g.ell(526 + 14 * Math.sin(a * 9) * k, 215, 30, 30, { fill: '#f7d23a', lw: 6 });
    g.ell(500, 545, 228, 242, { fill: '#8a4fd0', lw: 7 });
    for (const ex of [420, 585]) {
      if (blink) { g.line([[ex - 50, 476], [ex + 50, 476]], { lw: 9 }); continue; }
      g.ell(ex, 470, 62, 68, { fill: '#fff', lw: 6, grain: false }); g.ell(ex + 8, 480, 26, 30, { fill: INK, ink: null, grain: false }); g.ell(ex + 16, 468, 9, 9, { fill: '#fff', ink: null, grain: false }); }
    g.ell(500, 640, 112, 100, { fill: '#3b1530', lw: 6, grain: false });
    g.ell(500, 676, 90, 60, { fill: '#f07aa8', ink: null });
    g.rect(440, 552, 34, 30, 6, { fill: '#fff', lw: 3, grain: false }); g.rect(526, 552, 34, 30, 6, { fill: '#fff', lw: 3, grain: false });
    c.restore();
    g.sec('bubble');
    g.rect(700, 40, 250, 170, 50, { fill: '#f9e04b', lw: 7 });
    g.shape([[740, 195], [700, 270], [800, 205]], { fill: '#f9e04b', lw: 7 });
    g.flat(rectPts(712, 150, 110, 52, 0), '#f9e04b');
    g.text('hi!', 825, 125, { size: 96, weight: 800, font: 'sans' });
    g.sec();
  },
  parts: {
    monster: { z: 0.02, pivot: [500, 885], anim: 20, motion: (a) => { const k = on(a, 0.3), b = hop(a, 4); return { y: -38 * b * k, r: 0.05 * Math.sin(a * 4) * k, ...squash(b, k, 0.12) }; } },
    bubble: { z: 0.03, pivot: [705, 262], delay: 0.35, motion: (a) => { const k = on(a, 0.4); return { r: 0.1 * Math.sin(a * 3.2) * k, s: 1 + 0.07 * Math.sin(a * 6.4) * k }; } },
  },
  front: { w: 0.5, h: 0.07, dz: 0.06, y: 0.0, anim: 15,
    draw(g, w, h, a = 0) {   // grass with flowers that bob and spin
      const top = []; for (let i = 0; i <= 40; i++) top.push([10 + i * (w - 20) / 40, 22 + (i % 2) * 18]);
      g.shape([...top, [w - 10, h - 10], [10, h - 10]], { fill: '#5cc04a', lw: 6 });
      const fl = ['#ff5a5a', '#ffd84a', '#ffffff', '#ff9ad0'], k0 = Math.min(1, a * 3);
      for (let i = 0; i < 9; i++) { const x = 60 + i * 105, y = 60 + (i % 3) * 12 - 9 * Math.max(0, Math.sin(a * 6 - i * 0.7)) * k0, sp = a * (i % 2 ? 2 : -2);
        for (let k = 0; k < 5; k++) { const an = k / 5 * Math.PI * 2 + sp; g.ell(x + Math.cos(an) * 14, y + Math.sin(an) * 14, 11, 11, { fill: fl[i % 4], lw: 3, grain: false }); }
        g.ell(x, y, 9, 9, { fill: '#f39a2b', ink: null }); }
    } },
};

export const remotion = {
  title: 'Remotion', color: '#d8262b', sub: ['make videos', 'with React code'], repo: 'remotion-dev/remotion',
  w: 0.62, h: 0.5, anim: 20,
  draw(g, w, h, a = 0) {
    // clapperboard: the striped stick is its own sticker and claps shut on its hinge; the atom spins
    g.sec('stick');
    g.shape(rotPts(rectPts(110, 40, 290, 70, 6), 110, 110, -0.12), { fill: '#1d1d22', lw: 6 });
    if (!g.sketch) for (let i = 0; i < 5; i++) g.flat(rotPts([[135 + i * 56, 48], [165 + i * 56, 48], [140 + i * 56, 102], [110 + i * 56, 102]], 110, 110, -0.12), '#fff');
    g.sec('clap');
    g.rect(110, 110, 290, 190, 8, { fill: '#1d1d22', lw: 6, grain: false });
    g.text('TAKE 1', 255, 175, { size: 58, weight: 800, color: '#fff' });
    g.text('30 fps', 255, 245, { size: 44, weight: 700, color: '#f7d23a' });
    g.sec('atom');
    g.ell(810, 230, 130, 130, { fill: '#bfe6fb', lw: 7 });
    for (const an of [0, Math.PI / 3, -Math.PI / 3]) g.shape(rotPts(ellPts(810, 230, 110, 40, 40), 810, 230, an), { fill: null, ink: '#2d6fd6', lw: 9 });
    g.ell(810, 230, 22, 22, { fill: '#2d6fd6', ink: null });
    g.sec();
    g.rect(30, 360, w - 60, 280, 10, { fill: '#1d1d22', lw: 6, grain: false });
    // the film strip scrolls left once the card is up
    const sp = a * 150, n = Math.floor(sp / 152), off = sp - n * 152;
    g.clip(rectPts(36, 362, w - 72, 276, 0), () => {
      if (!g.sketch) for (let i = 0; i < 19; i++) { const hx = 52 + i * 55 - (sp % 55); g.flat(rectPts(hx, 374, 28, 22, 5), '#fff'); g.flat(rectPts(hx, 604, 28, 22, 5), '#fff'); }
      const fc = ['#f7e04b', '#7fd0f0', '#f49ac1', '#9be36b', '#f7e04b', '#7fd0f0'], by = [100, 60, 30, 60, 100, 70];
      for (let i = 0; i < 7; i++) { const x = 52 + i * 152 - off, k = (i + n) % 6; g.rect(x, 410, 135, 180, 6, { fill: fc[k], lw: 4 });
        g.ell(x + 67, 450 + by[k], 26, 26, { fill: '#e2363a', lw: 4 }); }
    });
  },
  parts: {
    // board bobs; the stick follows the same bob and opens slowly, then snaps shut (about every 1.1 s)
    clap: { z: 0.018, pivot: [255, 300], motion: (a) => { const k = on(a); return { y: -10 * Math.sin(a * 3) * k, s: 1 + 0.04 * jolt(a % (1 / 0.9), 0.77, 30, 9) * on(a, 0.2, 0.3) }; } },
    stick: { z: 0.028, pivot: [112, 108], motion: (a) => { const k = on(a, 0.2, 0.3), p = (a * 0.9) % 1, o = p < 0.62 ? ease(p / 0.62) : 1 - ease((p - 0.62) / 0.07);
      return { y: -10 * Math.sin(a * 3) * on(a), r: (0.12 - 0.55 * o) * k }; } },
    atom: { z: 0.022, pivot: [810, 230], motion: (a) => ({ r: a * 1.4, s: 1 + 0.05 * Math.sin(a * 5) * on(a) }) },
  },
  front: { w: 0.58, h: 0.085, dz: 0.07, y: 0.0, anim: 30,
    draw(g, w, h, a = 0) {   // playhead runs along the timeline, frame counter ticks
      g.rect(6, 6, w - 12, h - 12, 18, { fill: '#2a2833', lw: 6, grain: false });
      g.shape([[40, h / 2 - 22], [40, h / 2 + 22], [76, h / 2]], { fill: '#fff', ink: null });
      const cs = ['#62cbc4', '#9b6be0', '#f7d23a', '#62cbc4', '#f49ac1', '#f7d23a'], px = 110 + ((a * 260) % 560);
      g.rect(110, h / 2 - 4, 560, 8, 4, { fill: '#6d6a7a', ink: null });
      if (px > 116) g.rect(110, h / 2 - 4, px - 110, 8, 4, { fill: '#fff', ink: null });
      for (let i = 0; i < 6; i++) { const sx = 140 + i * 95, hit = Math.max(0, 1 - Math.abs(px - sx) / 40); g.shape(starPts(sx, h / 2, 16 * (1 + 0.6 * hit), 9 * (1 + 0.6 * hit), 2, 0), { fill: cs[i], ink: null }); }
      g.rect(px - 4, h / 2 - 30, 8, 60, 4, { fill: '#ff3b3b', ink: null });
      g.text(`frame ${String(49 + Math.floor(a * 30)).padStart(3, '0')}`, 840, h / 2 + 2, { size: 44, weight: 700, font: 'mono', color: '#fff' });
    } },
};
