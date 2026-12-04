// Morning studio (?room=studio): pale plaster walls with pinned sketches and a pastel garland, a big
// garden window on the left wall, light oak desk, grey felt board, potted plants and pastel art supplies.
import * as THREE from 'three';
import { woodTexture } from '../env.js';
import { rng, std, shadowAll, cnv, toTex, speckle, box, wob, disc, shell, printedBoard, goboAt, leafGeo, rectGeo, merge, lathe, cup, bookStack, pencilCup, makePencil, PENCIL_COLORS } from './kit.js';

const S = 256, INK = '#3a2c22';
const PAST = ['#f4b9bb', '#b5dfc8', '#bfd0f0', '#fbe29a', '#d6c3ee', '#ffcaa3'];
const DEEP = ['#e07a7a', '#5fae8b', '#6f8fd6', '#e0a83a', '#9a7ad0', '#ef8f5a'];

function doodle(x, r, i, w, h) {   // simple crayon drawings on the pinned sheets
  const col = PAST[(i + 2) % 6], dk = DEEP[(i + 3) % 6], k = i % 4;
  x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = dk;
  if (k === 0) {
    disc(x, 0, -h * 0.1, w * 0.2, col, dk, 4);
    for (let a = 0; a < 8; a++) { const g = a * Math.PI / 4; x.beginPath(); x.moveTo(Math.cos(g) * w * 0.27, -h * 0.1 + Math.sin(g) * w * 0.27); x.lineTo(Math.cos(g) * w * 0.37, -h * 0.1 + Math.sin(g) * w * 0.37); x.stroke(); }
  } else if (k === 1) wob(x, r, [[-w * 0.38, h * 0.3], [-w * 0.1, -h * 0.2], [w * 0.08, h * 0.05], [w * 0.22, -h * 0.12], [w * 0.38, h * 0.3]], col, dk, 4, 2);
  else if (k === 2) {
    for (let l = 0; l < 4; l++) { x.strokeStyle = DEEP[(i + l) % 6]; x.beginPath(); for (let s = 0; s <= 20; s++) { const px = -w * 0.36 + s / 20 * w * 0.72, py = -h * 0.3 + l * h * 0.18 + Math.sin(s * 0.9 + l) * 6; s ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  } else {
    for (let p = 0; p < 5; p++) { const a = p * Math.PI * 0.4; disc(x, Math.cos(a) * w * 0.13, -h * 0.08 + Math.sin(a) * w * 0.13, w * 0.1, col, dk, 3); }
    disc(x, 0, -h * 0.08, w * 0.07, '#fbe29a', dk, 3); x.beginPath(); x.moveTo(0, h * 0.02); x.lineTo(0, h * 0.38); x.stroke();
  }
}
function plasterWall() {
  const [c, x] = cnv(6 * S, 6 * S), r = rng(4), Y = (y) => (6 - y) * S, N = 6 * S;
  x.fillStyle = '#f2ede4'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.5 ? `rgba(255,255,255,${r() * 0.35})` : `rgba(180,165,140,${r() * 0.07})`; x.beginPath(); x.ellipse(r() * N, r() * N, 40 + r() * 160, 15 + r() * 50, r() * 3, 0, 7); x.fill(); }
  speckle(x, r, 0, 0, N, N, 9000, 0.08, 0.2);
  x.fillStyle = '#e2d6c2'; x.fillRect(0, Y(0.12), N, 0.12 * S); x.fillStyle = INK; x.fillRect(0, Y(0.12), N, 2);
  for (let i = 0; i < 7; i++) {
    const w = (0.38 + r() * 0.2) * S, h = (0.48 + r() * 0.22) * S, cx = (0.45 + i * 0.85 + (r() - 0.5) * 0.2) * S, cy = Y(0.95 + (r() - 0.5) * 0.3 + (i % 2) * 0.12);
    x.save(); x.translate(cx, cy); x.rotate((r() - 0.5) * 0.12);
    x.fillStyle = 'rgba(80,60,40,0.12)'; x.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
    box(x, r, -w / 2, -h / 2, w, h, i % 3 ? '#fffdf7' : PAST[i % 6], INK, 2.5); doodle(x, r, i, w, h);
    disc(x, 0, -h / 2 + 14, 9, DEEP[i % 6], INK, 2); x.restore();
  }
  for (let sw = 0; sw < 2; sw++) {   // pastel bunting, two swags per tile
    const X0 = sw * 3 * S, rope = (u) => Y(2.35) + 0.24 * S * 4 * u * (1 - u);
    x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); for (let s = 0; s <= 30; s++) { const u = s / 30; s ? x.lineTo(X0 + u * 3 * S, rope(u)) : x.moveTo(X0, rope(0)); } x.stroke();
    for (let f = 0; f < 9; f++) { const u = (f + 0.5) / 9, X = X0 + u * 3 * S, y0 = rope(u); wob(x, r, [[X - 0.075 * S, y0], [X + 0.075 * S, y0], [X, y0 + 0.19 * S]], PAST[(f + sw * 3) % 6], INK, 2.5, 1.2); }
  }
  return c;
}
function bigWindow() {   // unlit picture: morning sky, clouds, treetops, white frame with six panes
  const W = 1280, H = 960, [c, x] = cnv(W, H), r = rng(6);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#bfe0fa'); g.addColorStop(0.7, '#eef7ff'); g.addColorStop(1, '#f9fbf4'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { const cx = r() * W, cy = 80 + r() * 260; for (let b = 0; b < 5; b++) disc(x, cx + (b - 2) * 45 + r() * 20, cy + r() * 20, 40 + r() * 30, 'rgba(255,255,255,0.85)'); }
  for (let i = 0; i < 46; i++) disc(x, r() * W, H - 40 - r() * 230, 50 + r() * 70, ['#9fd09a', '#86c08a', '#b6dca6', '#79b083'][i % 4], 'rgba(60,100,60,0.35)', 3);
  x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, W, 50); x.fillRect(0, H - 70, W, 70); x.fillRect(0, 0, 50, H); x.fillRect(W - 50, 0, 50, H);
  x.fillRect(W / 3 - 11, 0, 22, H); x.fillRect(2 * W / 3 - 11, 0, 22, H); x.fillRect(0, H * 0.52 - 11, W, 22);
  x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(50, 50, W - 100, H - 120); x.strokeRect(2, 2, W - 4, H - 4);
  speckle(x, r, 0, 0, W, H, 6000, 0.08, 0.15);
  return c;
}
function felt(x, W, H, p) {
  const r = rng(5); x.fillStyle = '#9ea2a7'; x.fillRect(0, 0, W, H); x.lineWidth = 1;
  for (let i = 0; i < 50000; i++) { x.strokeStyle = r() < 0.5 ? `rgba(60,62,70,${r() * 0.25})` : `rgba(235,235,240,${r() * 0.25})`; const px = r() * W, py = r() * H, a = r() * 6.3, l = 2 + r() * 5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  x.setLineDash([12, 9]); x.strokeStyle = '#f5efe2'; x.lineWidth = 3.5; const m = 0.07 * p; x.strokeRect(m, m, W - 2 * m, H - 2 * m); x.setLineDash([]);
}
const potProf = (s) => [[0.0001, 0], [0.075, 0], [0.095, 0.13], [0.105, 0.14], [0.105, 0.165], [0.09, 0.165], [0.085, 0.15], [0.0001, 0.15]].map(([a, b]) => [a * s, b * s]);
function plant(seed, potCol, s = 1, n = 9) {
  const g = new THREE.Group(), r = rng(seed); g.add(lathe(potProf(s), std(potCol, { roughness: 0.7 })));
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.086 * s, 24), std('#5a4434', { roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.152 * s; g.add(soil);
  for (let i = 0; i < n; i++) {
    const L = (0.2 + r() * 0.12) * s, leaf = new THREE.Mesh(leafGeo(L, L * 0.34, 0, 0, 0, 6), std(i % 2 ? '#6aa877' : '#4f9163', { roughness: 0.6, side: THREE.DoubleSide }));
    leaf.rotation.order = 'YXZ'; leaf.rotation.y = i / n * Math.PI * 2 + r() * 0.4; leaf.rotation.x = 0.25 + r() * 0.7; leaf.position.y = 0.15 * s; g.add(leaf);
  }
  return shadowAll(g);
}
function cactus(potCol) {
  const g = new THREE.Group(), gm = std('#5f9e6e', { roughness: 0.6 }); g.add(lathe(potProf(0.62), std(potCol, { roughness: 0.7 })));
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.12, 6, 14), gm); body.position.y = 0.19; g.add(body);
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.05, 4, 10), gm); arm.position.set(0.05, 0.21, 0); arm.rotation.z = -0.5; g.add(arm);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), std('#f4a3b4')); fl.position.y = 0.3; g.add(fl);
  return shadowAll(g);
}
function brushJar(col, seed) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(lathe([[0.0001, 0], [0.055, 0], [0.06, 0.02], [0.06, 0.13], [0.064, 0.14], [0.052, 0.14], [0.052, 0.02], [0.0001, 0.02]], std(col, { roughness: 0.4 })));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * 6.28 + r(), tilt = 0.12 + r() * 0.1, L = 0.26 + r() * 0.06, b = new THREE.Group();
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.0075, L, 10), std(DEEP[(i + seed) % 6], { roughness: 0.5 })); h.position.y = L / 2; b.add(h);
    const fe = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.006, 0.03, 10), std('#c9c9c9', { metalness: 0.7, roughness: 0.3 })); fe.position.y = L + 0.015; b.add(fe);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.0065, 0.035, 10), std('#3a2a20')); tip.position.y = L + 0.047; b.add(tip);
    b.position.set(Math.cos(a) * 0.025, 0.02, Math.sin(a) * 0.025); b.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt); g.add(b);
  }
  return shadowAll(g);
}
function palette() {
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.018, 0.13), std('#f7f4ee', { roughness: 0.35 })); b.position.y = 0.009; g.add(b);
  ['#e8737a', '#f0a35a', '#f2d35c', '#7cc490', '#6fa3dc', '#a184d6', '#f4b9bb', '#5a4636'].forEach((col, i) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.006, 20), std(col, { roughness: 0.8 })); p.position.set(-0.1 + (i % 4) * 0.066, 0.019, i < 4 ? -0.03 : 0.03); g.add(p); });
  return shadowAll(g);
}
function washi(seed) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.014, 10, 28), std(PAST[(seed + i * 2) % 6], { roughness: 0.6 })); t.rotation.x = Math.PI / 2; t.position.set(i * 0.02 - 0.02, 0.0145 + i * 0.029, (i % 2) * 0.015); g.add(t); }
  return shadowAll(g);
}
const windowGeo = (k) => {   // six-pane window frame, every other one with a hanging plant in the corner
  const gs = [rectGeo(2.7, 0.1, 0, 1.1), rectGeo(2.7, 0.1, 0, -1.1), rectGeo(0.1, 2.3, -1.3, 0), rectGeo(0.1, 2.3, 1.3, 0), rectGeo(0.05, 2.2, -0.43, 0), rectGeo(0.05, 2.2, 0.43, 0), rectGeo(2.6, 0.05, 0, 0.1)];
  if (k % 2 === 0) { const r = rng(50 + k); for (let i = 0; i < 9; i++) gs.push(leafGeo(0.2 + r() * 0.1, 0.07, 1.1 - r() * 0.5, 1.05 - r() * 0.2, Math.PI + (r() - 0.5) * 1.6)); }
  return merge(gs);
};

export const studio = {
  label: 'Morning studio', bg: '#eef1f4',
  hemi: ['#ffffff', '#c9b89f', 1.75], sun: ['#fff8ec', 1.6], fill: ['#e6efff', 0.55], exposure: 1.0, lightDir: [-0.6, 1, 0.45],
  build(scene) {
    shell(scene, { desk: woodTexture({ base: '#d8b98e', dark: '150,110,62', light: '252,236,210', lineDark: '165,120,72', lineLight: '255,244,222', seam: 'rgba(130,92,50,0.35)', seed: 8 }), deskRough: 0.55, wall: toTex(plasterWall()), glow: 0.3 });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.4), new THREE.MeshBasicMaterial({ map: toTex(bigWindow()) }));
    win.rotation.y = Math.PI / 2; win.position.set(-2.585, 1.75, -1.3); scene.add(win);
  },
  board: (len, depth) => printedBoard(len, depth, { extraW: 0.4, extraD: 0.4, color: '#8d9197', rough: 1, draw: felt }),
  props(scene) {
    const r = rng(17), put = (o, px, pz, ry = 0) => { o.position.set(px, 0, pz); o.rotation.y = ry; scene.add(o); return o; };
    const sketch = (s) => bookStack([[0.34, 0.25, 0.03, PAST[s % 6]], [0.3, 0.22, 0.035, PAST[(s + 2) % 6]], [0.28, 0.2, 0.028, PAST[(s + 4) % 6]]], s, '#fbf8f0');
    const A = [(s) => plant(s, PAST[s % 6], 0.9 + (s % 3) * 0.1), (s) => brushJar(PAST[(s + 1) % 6], s), sketch, (s) => pencilCup(PAST[(s + 3) % 6], s)];
    const B = [palette, washi, (s) => cup(PAST[(s + 2) % 6], { R: 0.068, H: 0.1, drink: '#6b4a2e' }), (s) => cactus(PAST[(s + 4) % 6])];
    for (let k = -1; k < 9; k++) {
      if (k === 7) continue;
      put(A[(k + 1) % 4](k + 3), k * 2 + 0.35, -1.27 + r() * 0.1, r() * 6);
      put(B[(k + 2) % 4](k + 5), k * 2 + 1.25, -1.05 + r() * 0.1, (r() - 0.5) * 0.7);
    }
    put(plant(9, '#f2b8a0', 1.25, 11), 14.45, -1.32, 0.5); put(palette(), 15.0, -1.0, -0.15); put(cup('#bfd0f0', { R: 0.068, H: 0.1, drink: '#6b4a2e' }), 15.4, -1.25, 2.4);
    for (let k = 0; k < 14; k++) { const p = makePencil(DEEP[k % 6], 0.36, 0.011); p.rotation.set(0, r() * 6, Math.PI / 2); p.position.set(-0.4 + k * 1.15 + r() * 0.3, 0.012, 1.05 + r() * 0.3); scene.add(p); }
    for (let k = 0; k < 4; k++) { const e = shadowAll(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.035), std(PAST[k], { roughness: 0.8 }))); e.position.set(1.6 + k * 4.1, 0.01, 1.2); e.rotation.y = r() * 3; scene.add(e); }
  },
  gobo: (scene, dir) => goboAt(scene, dir, Array.from({ length: 6 }, (_, k) => [k * 3.1 - 0.4, 0.1]), windowGeo, { rot: 0.12, dist: 2.4 }),
};
