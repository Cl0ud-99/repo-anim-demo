// Night study (?room=night): walnut desk, bookshelf wall, a moonlit window on the left wall,
// a warm desk-lamp pool along the strip, a dark green cutting mat under the pages, steam off the tea.
import * as THREE from 'three';
import { woodTexture } from '../env.js';
import { rng, std, shadowAll, cnv, toTex, speckle, box, disc, shell, printedBoard, goboAt, leafGeo, rectGeo, merge, lathe, rod, cup, bookStack, pencilCup, steam, makePencil, PENCIL_COLORS } from './kit.js';

const S = 256, INK = '#140a05';
const BOOK = ['#7a2e2a', '#2f4a3a', '#2c3a5e', '#b08a3a', '#d6c8a8', '#4f6f73', '#6b3f5a', '#8a5a2e', '#40302a', '#a2463a'];

function shelfWall() {   // one 6 x 6 tile: three 2-unit bays of books above a low cabinet
  const [c, x] = cnv(6 * S, 6 * S), r = rng(7), Y = (y) => (6 - y) * S;
  x.fillStyle = '#272a3d'; x.fillRect(0, 0, 6 * S, 6 * S); speckle(x, r, 0, 0, 6 * S, 6 * S, 12000, 0.3, 0.06);
  x.fillStyle = '#3a2416'; x.fillRect(0, Y(0.5), 6 * S, 0.5 * S);
  for (let b = 0; b < 3; b++) box(x, r, b * 2 * S + 26, Y(0.44), 2 * S - 52, 0.36 * S, '#4a2e1c', INK, 3);
  for (const y0 of [0.55, 1.3, 2.05, 2.8, 3.55, 4.3, 5.05]) {
    for (let b = 0; b < 3; b++) {
      let px = b * 2 + 0.07; const end = b * 2 + 1.93;
      while (px < end) {
        const q = r();
        if (q < 0.07) { px += 0.1 + r() * 0.18; continue; }   // gap
        if (q < 0.13) {   // a short pile of books lying flat
          const w = 0.24 + r() * 0.08; if (px + w > end) break; let yy = y0 + 0.05;
          for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) { const h = 0.035 + r() * 0.03; box(x, r, px * S, Y(yy + h), w * S, h * S, BOOK[Math.floor(r() * BOOK.length)], INK, 2); yy += h; }
          px += w + 0.02; continue;
        }
        const w = 0.045 + r() * 0.07, h = 0.3 + r() * 0.3; if (px + w > end) break;
        box(x, r, px * S, Y(y0 + 0.05 + h), w * S, h * S, BOOK[Math.floor(r() * BOOK.length)], INK, 2.2, 0.8);
        x.fillStyle = r() < 0.5 ? 'rgba(230,200,120,0.55)' : 'rgba(0,0,0,0.25)';
        x.fillRect(px * S + 3, Y(y0 + 0.05 + h * 0.86), w * S - 6, 4); x.fillRect(px * S + 3, Y(y0 + 0.05 + h * 0.18), w * S - 6, 4);
        if (r() < 0.5) { x.fillStyle = 'rgba(240,228,200,0.6)'; x.fillRect(px * S + w * S * 0.25, Y(y0 + 0.05 + h * 0.62), w * S * 0.5, h * S * 0.16); }
        px += w + 0.004;
      }
    }
    x.fillStyle = '#4a2e1c'; x.fillRect(0, Y(y0 + 0.05), 6 * S, 0.05 * S); x.fillStyle = INK; x.fillRect(0, Y(y0 + 0.05), 6 * S, 3); x.fillRect(0, Y(y0), 6 * S, 2);
  }
  for (const ux of [0, 2, 4, 6]) { x.fillStyle = '#4a2e1c'; x.fillRect(ux * S - 9, 0, 18, Y(0.5)); x.fillStyle = INK; x.fillRect(ux * S - 9, 0, 2, Y(0.5)); x.fillRect(ux * S + 7, 0, 2, Y(0.5)); }
  speckle(x, r, 0, 0, 6 * S, 6 * S, 6000, 0.18, 0.1);
  return c;
}

function moonWindow() {   // unlit picture: night sky, crescent moon, rooftops, walnut frame, curtains
  const W = 1040, H = 840, [c, x] = cnv(W, H), r = rng(9);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1230'); g.addColorStop(0.75, '#26386c'); g.addColorStop(1, '#3a4c80'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,246,215,${0.25 + r() * 0.75})`; const s = 1.5 + r() * 2.5; x.fillRect(r() * W, r() * H * 0.7, s, s); }
  const mg = x.createRadialGradient(690, 250, 30, 690, 250, 230); mg.addColorStop(0, 'rgba(210,225,255,0.5)'); mg.addColorStop(1, 'rgba(210,225,255,0)'); x.fillStyle = mg; x.fillRect(0, 0, W, H);
  const [mc, mx] = cnv(240, 240); disc(mx, 120, 120, 80, '#fff1c8'); mx.globalCompositeOperation = 'destination-out'; disc(mx, 158, 96, 72, '#000'); x.drawImage(mc, 570, 130);
  x.fillStyle = '#0a0e20'; x.beginPath(); x.moveTo(0, H);
  for (let px = 0; px < W;) { const w = 90 + r() * 120, h = 90 + r() * 120; x.lineTo(px, H - h); x.lineTo(px + w * 0.5, H - h - 40 - r() * 30); x.lineTo(px + w, H - h); px += w; }
  x.lineTo(W, H); x.closePath(); x.fill();
  x.fillStyle = '#ffc874'; for (let i = 0; i < 16; i++) x.fillRect(r() * W, H - 34 - r() * 50, 14, 18);
  x.strokeStyle = '#4a2e1c'; x.lineWidth = 44; x.strokeRect(22, 22, W - 44, H - 44);
  x.fillStyle = '#4a2e1c'; x.fillRect(W / 2 - 11, 0, 22, H); x.fillRect(0, H * 0.45 - 11, W, 22);
  x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(44, 44, W - 88, H - 88); x.strokeRect(2, 2, W - 4, H - 4);
  for (const [cx, d] of [[0, 1], [W, -1]]) {
    x.fillStyle = '#34446e'; x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx + d * 170, 0); x.quadraticCurveTo(cx + d * 120, H * 0.5, cx + d * 190, H); x.lineTo(cx, H); x.closePath(); x.fill();
    x.strokeStyle = INK; x.lineWidth = 3; x.stroke();
    x.strokeStyle = 'rgba(10,14,30,0.5)'; for (let f = 1; f < 5; f++) { x.beginPath(); x.moveTo(cx + d * f * 34, 0); x.quadraticCurveTo(cx + d * f * 26, H * 0.5, cx + d * f * 38, H); x.stroke(); }
  }
  speckle(x, r, 0, 0, W, H, 5000, 0.2, 0.08);
  return c;
}

function lampPool(scene) {   // darken the desk away from the strip so the lamp light reads as a pool
  const [c, x] = cnv(800, 480), P = (vx, vz) => [(vx + 13) * 20, (vz + 14) * 20];
  x.fillStyle = '#fff'; x.fillRect(0, 0, 800, 480); x.filter = 'blur(30px)'; x.fillStyle = '#000';
  const [x0, z0] = P(-1.6, -2.2), [x1, z1] = P(16.6, 1.8); x.beginPath(); x.roundRect(x0, z0, x1 - x0, z1 - z0, 24); x.fill();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ color: '#04050b', alphaMap: new THREE.CanvasTexture(c), transparent: true, opacity: 0.62, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(7, 0.003, -2); scene.add(m);
}

function deskLamp(scene, bx, bz) {
  const g = new THREE.Group(), en = std('#2f5a46', { roughness: 0.35, metalness: 0.15 }), st = std('#c2b8a3', { roughness: 0.3, metalness: 0.6 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.115, 0.03, 32), en); base.position.y = 0.015; g.add(base);
  const P0 = new THREE.Vector3(0, 0.03, 0), P1 = new THREE.Vector3(0.03, 0.44, 0.08), P2 = new THREE.Vector3(0.1, 0.54, 0.42);
  g.add(rod(P0, P1, 0.012, st), rod(P1, P2, 0.012, st));
  const j = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), en); j.position.copy(P1); g.add(j);
  const prof = [[0.1, -0.07], [0.095, -0.055], [0.062, 0.02], [0.036, 0.055], [0.022, 0.07]];
  const head = new THREE.Group(); head.position.copy(P2); head.rotation.x = -0.6;
  head.add(lathe(prof, std('#2f5a46', { roughness: 0.35 }), 32));
  const inner = lathe(prof.map(([a, b]) => [a * 0.95, b]), new THREE.MeshBasicMaterial({ color: '#f3cf92' }), 32); head.add(inner);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff4d2' })); bulb.position.y = -0.02; head.add(bulb);
  g.add(head); shadowAll(g); bulb.castShadow = inner.castShadow = false;
  g.position.set(bx, 0, bz); scene.add(g);
  const spot = new THREE.SpotLight('#ffb35a', 0.5, 0, 0.8, 0.75, 2);
  spot.position.set(bx + 0.1, 0.5, bz + 0.45); spot.target.position.set(bx + 0.2, 0, bz + 0.95); scene.add(spot, spot.target);
}
function inkBottle() {
  const g = new THREE.Group();
  g.add(lathe([[0.0001, 0], [0.045, 0], [0.05, 0.008], [0.05, 0.055], [0.035, 0.07], [0.02, 0.078], [0.02, 0.085], [0.0001, 0.085]], std('#1d2a52', { roughness: 0.12, metalness: 0.1 })));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.03, 20), std('#111111')); cap.position.y = 0.095; g.add(cap);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.0505, 0.0505, 0.026, 32, 1, true), std('#e9dcc0', { roughness: 0.9 })); lab.position.y = 0.03; g.add(lab);
  return shadowAll(g);
}
function notebook(col) {
  const g = new THREE.Group(), cv = std(col, { roughness: 0.75 }), pg = std('#efe6cf', { roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.014, 0.21), [pg, cv, cv, cv, pg, pg]); b.position.y = 0.007; g.add(b);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.016, 0.215), std('#1a1410')); band.position.set(0.11, 0.008, 0); g.add(band);
  return shadowAll(g);
}
function cutMat(x, W, H, p) {   // self-healing mat: fine grid, ruler ticks along both long edges, 45-degree guides
  const r = rng(3); x.fillStyle = '#1e5944'; x.fillRect(0, 0, W, H); speckle(x, r, 0, 0, W, H, 30000, 0.2, 0.06, 1.6);
  for (let u = 0; u * 0.1 * p < W; u++) { x.fillStyle = u % 10 === 0 ? 'rgba(210,240,215,0.55)' : u % 5 === 0 ? 'rgba(200,235,210,0.4)' : 'rgba(190,230,200,0.2)'; x.fillRect(u * 0.1 * p, 0, u % 5 ? 1.5 : 3, H); }
  for (let v = 0; v * 0.1 * p < H; v++) { x.fillStyle = v % 5 === 0 ? 'rgba(200,235,210,0.4)' : 'rgba(190,230,200,0.2)'; x.fillRect(0, v * 0.1 * p, W, v % 5 ? 1.5 : 3); }
  x.strokeStyle = 'rgba(200,235,210,0.16)'; x.lineWidth = 2; for (let k = -2; k < W / H + 2; k++) { x.beginPath(); x.moveTo(k * H, 0); x.lineTo(k * H + H, H); x.stroke(); }
  x.fillStyle = 'rgba(235,245,225,0.85)';
  for (let u = 0; u * 0.05 * p < W; u++) { const L = (u % 10 === 0 ? 0.08 : u % 2 === 0 ? 0.05 : 0.03) * p; x.fillRect(u * 0.05 * p, 0, 2, L); x.fillRect(u * 0.05 * p, H - L, 2, L); }
}
const plantGeo = (k) => {   // houseplant silhouette for the lamp shadows
  const r = rng(30 + k), gs = [rectGeo(0.03, 1.0, 0.02, -0.55)];
  for (let i = 0; i < 8; i++) gs.push(leafGeo(0.3 + r() * 0.18, 0.1 + r() * 0.04, (r() - 0.5) * 0.1, -0.15 - r() * 0.55, -1.4 + i * 0.4 + (r() - 0.5) * 0.25));
  return merge(gs);
};

let tickSteam = null;
export const night = {
  label: 'Night study', bg: '#151827',
  hemi: ['#6f86c8', '#1c130c', 0.75], sun: ['#ffcf96', 1.55], fill: ['#8ea8ff', 0.3], exposure: 1.0, lightDir: [-0.3, 1, 0.78],
  build(scene) {
    shell(scene, { desk: woodTexture({ base: '#3e2416', dark: '22,11,5', light: '110,68,40', lineDark: '18,8,3', lineLight: '130,85,52', seed: 5 }), deskRough: 0.45, wall: toTex(shelfWall()), glow: 0.2 });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.1), new THREE.MeshBasicMaterial({ map: toTex(moonWindow()) }));
    win.rotation.y = Math.PI / 2; win.position.set(-2.585, 1.75, -1.5); scene.add(win);
    lampPool(scene);
  },
  board: (len, depth) => printedBoard(len, depth, { extraW: 0.4, extraD: 0.4, color: '#174536', rough: 0.7, draw: cutMat }),
  props(scene) {
    const r = rng(11), cups = [], put = (o, px, pz, ry = 0) => { o.position.set(px, 0, pz); o.rotation.y = ry; scene.add(o); return o; };
    const books = (s) => bookStack([['#7a2e2a', 0.36, 0.26], ['#2c3a5e', 0.33, 0.24], ['#b08a3a', 0.3, 0.22]].slice(s % 2).map(([col, w, d], i) => [w, d, 0.045 + ((s + i) % 3) * 0.012, col]), s);
    const tea = (s) => { const c = cup(['#d9cbb0', '#7a8fa8', '#c98b6b'][s % 3], { R: 0.068, H: 0.1, drink: '#6a3e1c' }); cups.push(c); return c; };
    const A = [books, (s) => pencilCup('#2c3a5e', s), tea], B = [inkBottle, (s) => notebook(BOOK[s % BOOK.length])];
    for (let k = -1; k < 9; k++) {
      if (k === 7) continue;
      put(A[(k + 1) % 3](k + 3), k * 2 + 0.35, -1.25 + r() * 0.12, r() * 6);
      put(B[(k + 1) % 2](k + 5), k * 2 + 1.25, -1.05 + r() * 0.1, (r() - 0.5) * 0.7);
    }
    deskLamp(scene, 13.9, -1.62);   // hero corner for the 30-32 s desk shots: lamp, big mug of tea, ink, books
    put(tea(1), 14.5, -1.22, 2.2).scale.setScalar(1.5); put(inkBottle(), 14.95, -1.0).scale.setScalar(1.3); put(books(4), 15.32, -1.3, 0.3);
    for (let k = 0; k < 14; k++) { const p = makePencil(PENCIL_COLORS[(k + 2) % 8], 0.36, 0.011); p.rotation.set(0, r() * 6, Math.PI / 2); p.position.set(-0.4 + k * 1.15 + r() * 0.3, 0.012, 1.05 + r() * 0.3); scene.add(p); }
    tickSteam = steam(scene, cups.map((c) => new THREE.Vector3(c.position.x, 0.12 * c.scale.y, c.position.z)), { op: 0.22 });
  },
  gobo: (scene, dir) => goboAt(scene, dir, [[1.4, -1.15], [6.6, -1.2], [10.4, -1.15]], plantGeo, { rot: 0.25, dist: 1.5 }),
  tick: (t) => tickSteam?.(t),
};
