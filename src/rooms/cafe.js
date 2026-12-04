// Sunny cafe (?room=cafe): brick walls with a green dado and string lights, a garden doorway on the left
// wall, chalkboards, terrazzo table, red gingham runner, coffee and pastries, gently swaying leaf shadows.
import * as THREE from 'three';
import { rng, std, shadowAll, cnv, toTex, speckle, box, disc, shell, dimCopy, printedBoard, goboAt, leafGeo, rectGeo, merge, lathe, rod, cup, saucer, steam } from './kit.js';

const S = 256, INK = '#4a2418';
const BR = ['#b5533c', '#a84a35', '#c0603f', '#9c4430', '#b8614a', '#c77455', '#a3503f'];

function brickWall() {   // 6 x 6 tile: 70 brick courses, green dado, two swags of string lights. Returns [map, glow]
  const [c, x] = cnv(6 * S, 6 * S), r = rng(12), Y = (y) => (6 - y) * S, N = 6 * S, bh = 6 / 70, bw = 0.25;
  x.fillStyle = '#d9ccb6'; x.fillRect(0, 0, N, N);
  for (let row = 0; row < 70; row++) {
    const off = (row % 2) * bw / 2;
    for (let col = -1; col < 24; col++) {
      const cc = (col + 24) % 24, bx = (col * bw + off) * S, by = row * bh * S;
      const fill = (row * 7 + cc * 13) % 17 === 0 ? '#d9a27f' : BR[(row * 5 + cc * 3 + ((row * cc) % 4)) % BR.length];
      box(x, r, bx + 2.5, by + 2.5, bw * S - 5, bh * S - 5, fill, 'rgba(70,30,20,0.55)', 1.6, 1);
    }
  }
  speckle(x, r, 0, 0, N, N, 30000, 0.2, 0.12, 2.4);
  x.fillStyle = '#2f6b55'; x.fillRect(0, Y(0.6), N, 0.6 * S);
  x.fillStyle = 'rgba(15,40,30,0.55)'; for (let u = 0; u < 40; u++) x.fillRect(u * 0.15 * S, Y(0.6), 3, 0.6 * S);
  x.fillStyle = '#efe3c8'; x.fillRect(0, Y(0.64), N, 0.05 * S); x.fillStyle = INK; x.fillRect(0, Y(0.64), N, 2); x.fillRect(0, Y(0.59), N, 2);
  speckle(x, r, 0, Y(0.64), N, 0.64 * S, 6000, 0.15, 0.1);
  const bulbs = [];
  for (let sw = 0; sw < 2; sw++) {
    const X0 = sw * 3 * S, wire = (u) => Y(1.98) + 0.3 * S * 4 * u * (1 - u);
    x.strokeStyle = '#2a2420'; x.lineWidth = 3; x.beginPath(); for (let s = 0; s <= 30; s++) { const u = s / 30; s ? x.lineTo(X0 + u * 3 * S, wire(u)) : x.moveTo(X0, wire(0)); } x.stroke();
    for (let b = 0; b < 8; b++) { const u = (b + 0.5) / 8, bx = X0 + u * 3 * S, by = wire(u) + 0.05 * S; bulbs.push([bx, by]); x.fillStyle = '#2a2420'; x.fillRect(bx - 5, by - 0.05 * S, 10, 0.03 * S); disc(x, bx, by, 0.032 * S, '#ffd98a', INK, 2); }
  }
  const glow = dimCopy(c, 0.22), gx = glow.getContext('2d');
  for (const [bx, by] of bulbs) { const g = gx.createRadialGradient(bx, by, 2, bx, by, 0.14 * S); g.addColorStop(0, 'rgba(255,214,140,0.9)'); g.addColorStop(1, 'rgba(255,214,140,0)'); gx.fillStyle = g; gx.fillRect(bx - 0.14 * S, by - 0.14 * S, 0.28 * S, 0.28 * S); disc(gx, bx, by, 0.03 * S, '#fff2c8'); }
  return [c, glow];
}
function chalkboard(seed) {   // lit board on the back wall: chalk doodles of a cup and a croissant, scribbled lines
  const W = 640, H = 450, [c, x] = cnv(W, H), r = rng(seed);
  x.fillStyle = '#8a5a34'; x.fillRect(0, 0, W, H); x.fillStyle = '#2d3a34'; x.fillRect(22, 22, W - 44, H - 44); speckle(x, r, 22, 22, W - 44, H - 44, 9000, 0.1, 0.12, 2);
  x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(22, 22, W - 44, H - 44); x.strokeRect(2, 2, W - 4, H - 4);
  x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 6; const chalk = ['rgba(245,240,230,0.85)', 'rgba(250,225,140,0.85)', 'rgba(245,170,180,0.85)'];
  x.strokeStyle = chalk[0]; x.beginPath(); x.moveTo(90, 190); x.lineTo(100, 300); x.quadraticCurveTo(140, 330, 180, 300); x.lineTo(190, 190); x.closePath(); x.stroke();
  x.beginPath(); x.arc(200, 245, 24, -1.3, 1.3); x.stroke();
  x.strokeStyle = chalk[1]; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(115 + k * 25, 170); x.bezierCurveTo(100 + k * 25, 145, 135 + k * 25, 130, 118 + k * 25, 100); x.stroke(); }
  x.strokeStyle = chalk[2]; x.beginPath(); x.arc(470, 330, 70, Math.PI * 1.05, Math.PI * 1.95); x.arc(470, 320, 38, Math.PI * 1.95, Math.PI * 1.05, true); x.closePath(); x.stroke();
  for (let l = 0; l < 3; l++) { x.strokeStyle = chalk[l % 2]; x.lineWidth = 4; x.beginPath(); for (let s = 0; s <= 26; s++) { const px = 300 + s * 10, py = 90 + l * 46 + Math.sin(s * 1.7 + l) * 7 + (r() - 0.5) * 4; s ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  return c;
}
function gardenDoor() {   // unlit arched doorway onto a sunny garden; outside the arch stays transparent
  const W = 960, H = 1040, [c, x] = cnv(W, H), r = rng(14), arch = (pad) => { x.beginPath(); x.moveTo(pad, H); x.lineTo(pad, W / 2); x.arc(W / 2, W / 2, W / 2 - pad, Math.PI, 0); x.lineTo(W - pad, H); x.closePath(); };
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fd3f2'); g.addColorStop(0.55, '#e6f5fb'); g.addColorStop(1, '#f6f2d8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  disc(x, 690, 230, 70, 'rgba(255,248,210,0.9)');
  for (let i = 0; i < 40; i++) disc(x, r() * W, 520 + r() * 180, 60 + r() * 50, ['#7dbb6e', '#94c97c', '#6aa860'][i % 3], 'rgba(40,80,40,0.35)', 3);
  x.fillStyle = '#e4d3b0'; x.beginPath(); x.moveTo(W * 0.38, H); x.lineTo(W * 0.47, 700); x.lineTo(W * 0.53, 700); x.lineTo(W * 0.62, H); x.fill();
  for (let i = 0; i < 120; i++) disc(x, r() * W, 720 + r() * 300, 5 + r() * 6, ['#f4a3b4', '#fbe29a', '#ffffff', '#f6b38a', '#c9a7e8'][i % 5]);
  x.lineWidth = 60; x.strokeStyle = '#f1e7d3'; arch(30); x.stroke(); x.lineWidth = 4; x.strokeStyle = INK; arch(2); x.stroke(); arch(60); x.stroke();
  speckle(x, r, 0, 0, W, H, 6000, 0.1, 0.12);
  x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; arch(0); x.fill();
  return c;
}
function terrazzo() {
  const N = 1024, [c, x] = cnv(N, N), r = rng(21), CH = ['#cf8a6c', '#a9bda5', '#e2c27a', '#8a837d', '#e9b3a8', '#ffffff', '#c3cfdc'];
  x.fillStyle = '#efe5d6'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 4200; i++) {
    const cx = r() * N, cy = r() * N, s = 1.2 + r() * (r() < 0.08 ? 6 : 2.4), n = 3 + Math.floor(r() * 4), a0 = r() * 6.3, col = CH[Math.floor(r() * CH.length)];
    const pts = Array.from({ length: n }, (_, k) => { const a = a0 + k / n * 6.283, rr = s * (0.6 + r() * 0.5); return [Math.cos(a) * rr, Math.sin(a) * rr]; });
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) {   // wrap so the tile repeats
      if (cx + dx < -24 || cx + dx > N + 24 || cy + dy < -24 || cy + dy > N + 24) continue;
      x.fillStyle = col; x.beginPath(); pts.forEach(([px, py], k) => (k ? x.lineTo(cx + dx + px, cy + dy + py) : x.moveTo(cx + dx + px, cy + dy + py))); x.closePath(); x.fill();
    }
  }
  speckle(x, r, 0, 0, N, N, 20000, 0.08, 0.15, 1.5);
  return toTex(c);
}
function gingham(x, W, H, p) {
  const s = 0.1 * p; x.fillStyle = '#faf4ea'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(196,48,52,0.5)';
  for (let u = 0; u * s < W; u += 2) x.fillRect(u * s, 0, s, H);
  for (let v = 0; v * s < H; v += 2) x.fillRect(0, v * s, W, s);
  speckle(x, rng(8), 0, 0, W, H, 40000, 0.15, 0.2, 1.4);
  x.strokeStyle = 'rgba(120,20,25,0.7)'; x.lineWidth = 3; x.setLineDash([10, 7]); const m = 0.05 * p; x.strokeRect(m, m, W - 2 * m, H - 2 * m); x.setLineDash([]);
}
let latteMat = null;
function latte(cups) {
  if (!latteMat) {
    const [c, x] = cnv(256, 256); x.fillStyle = '#9c5f31'; x.fillRect(0, 0, 256, 256); disc(x, 128, 128, 104, '#b5743f'); x.fillStyle = '#f4e4c8';
    x.beginPath(); x.moveTo(128, 190); x.bezierCurveTo(40, 130, 70, 60, 128, 100); x.bezierCurveTo(186, 60, 216, 130, 128, 190); x.fill();
    latteMat = new THREE.MeshStandardMaterial({ map: toTex(c), roughness: 0.3 });
  }
  const g = new THREE.Group(), cu = cup('#f6f1e8', { R: 0.058, H: 0.07, drink: latteMat }); cu.position.y = 0.016; g.add(saucer('#f6f1e8', 0.105), cu); cups.push(g); return g;
}
function croissant() {
  const g = new THREE.Group(), m = std('#d8923a', { roughness: 0.55 }), dk = std('#b8702a', { roughness: 0.55 });
  for (let i = -3; i <= 3; i++) { const a = i * 0.32, s = 1 - Math.abs(i) * 0.17, e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), i % 2 ? m : dk); e.scale.set(0.9 * s, 0.75 * s, 1.15 * s); e.position.set(Math.sin(a) * 0.075, 0.022 * s, -Math.cos(a) * 0.075 + 0.045); e.rotation.y = -a; g.add(e); }
  return shadowAll(g);
}
function cakeSlice() {
  const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.absarc(0, 0, 0.12, -0.33, 0.33, false); sh.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false, curveSegments: 12 }); geo.rotateX(-Math.PI / 2);
  g.add(new THREE.Mesh(geo, std('#f3dfb8', { roughness: 0.8 })));
  const top = new THREE.Mesh(geo.clone().scale(1, 0.18, 1), std('#ef9fae', { roughness: 0.6 })); top.position.y = 0.07; g.add(top);
  const berry = new THREE.Mesh(new THREE.SphereGeometry(0.02, 14, 10), std('#d83a3a', { roughness: 0.4 })); berry.position.set(0.075, 0.1, 0); berry.scale.y = 1.2; g.add(berry);
  return shadowAll(g);
}
const onPlate = (food, dx = 0) => { const g = new THREE.Group(); g.add(saucer('#ffffff', 0.13)); food.position.set(dx, 0.014, 0); g.add(food); return g; };
function vase(seed) {
  const g = new THREE.Group(), r = rng(seed), stem = std('#5e8a4c');
  g.add(lathe([[0.0001, 0], [0.04, 0], [0.055, 0.05], [0.045, 0.11], [0.025, 0.15], [0.03, 0.17], [0.0001, 0.17]], std('#9bb59a', { roughness: 0.4 })));
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + r(), top = new THREE.Vector3(Math.cos(a) * 0.07, 0.33 + r() * 0.08, Math.sin(a) * 0.07), fc = std(['#f4a3b4', '#fbe29a', '#ffffff', '#f6b38a'][i], { roughness: 0.6 });
    g.add(rod(new THREE.Vector3(0, 0.14, 0), top, 0.004, stem));
    for (let p = 0; p < 5; p++) { const pe = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), fc); pe.scale.set(1, 0.5, 1); pe.position.copy(top).add(new THREE.Vector3(Math.cos(p * 1.2566) * 0.017, 0, Math.sin(p * 1.2566) * 0.017)); g.add(pe); }
    const ctr = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), std('#e0a43a')); ctr.position.copy(top); ctr.position.y += 0.005; g.add(ctr);
  }
  return shadowAll(g);
}
function teapot() {
  const g = new THREE.Group(), m = std('#e8a598', { roughness: 0.35 });
  g.add(lathe([[0.0001, 0], [0.06, 0], [0.09, 0.04], [0.095, 0.075], [0.08, 0.11], [0.05, 0.125], [0.0001, 0.125]], m));
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 8), m); lid.position.y = 0.135; g.add(lid);
  g.add(rod(new THREE.Vector3(0.07, 0.05, 0), new THREE.Vector3(0.14, 0.12, 0), 0.012, m));
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.009, 8, 20, Math.PI), m); h.position.set(-0.092, 0.07, 0); h.rotation.z = Math.PI / 2; g.add(h);
  return shadowAll(g);
}
function lemons() {
  const g = new THREE.Group(), m = std('#f2cf3a', { roughness: 0.5 });
  [[0, 0, 0.3], [0.08, 0.03, -0.6]].forEach(([px, pz, ry]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.035, 20, 14), m); l.scale.set(1.25, 0.9, 0.9); l.position.set(px, 0.031, pz); l.rotation.y = ry; g.add(l); });
  return shadowAll(g);
}
const leafy = (k) => {   // dappled foliage: twigs with sprigs of leaves
  const r = rng(70 + k), gs = [];
  for (let i = 0; i < 3; i++) gs.push(rectGeo(1.6 + r(), 0.025, (r() - 0.5) * 0.6, 0.6 - i * 0.6 + r() * 0.2).rotateZ((r() - 0.5) * 0.5));
  for (let sp = 0; sp < 6; sp++) { const sx = (r() - 0.5) * 2.2, sy = (r() - 0.5) * 1.8; for (let i = 0; i < 10; i++) gs.push(leafGeo(0.18 + r() * 0.14, 0.07 + r() * 0.03, sx + (r() - 0.5) * 0.45, sy + (r() - 0.5) * 0.4, r() * 6.28)); }
  return merge(gs);
};

let tickSteam = null, leaves = null;
export const cafe = {
  label: 'Sunny cafe', bg: '#f3d9b0',
  hemi: ['#fff6e6', '#a86e48', 1.4], sun: ['#fff0d2', 1.6], fill: ['#ffe9c8', 0.35], exposure: 1.0, lightDir: [0.15, 1, 0.55],
  build(scene) {
    const [wall, glow] = brickWall();
    shell(scene, { desk: terrazzo(), deskRepeat: [10, 6], deskRough: 0.4, wall: toTex(wall), wallEmissive: toTex(glow), glow: 1 });
    for (const [bx, seed] of [[3.0, 1], [11.6, 2]]) {
      const cb = toTex(chalkboard(seed)), b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.92), new THREE.MeshStandardMaterial({ map: cb, emissiveMap: cb, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.25, roughness: 0.9 }));
      b.position.set(bx, 1.15, -3.585); scene.add(b);
    }
    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), new THREE.MeshBasicMaterial({ map: toTex(gardenDoor()), transparent: true, alphaTest: 0.5 }));
    door.rotation.y = Math.PI / 2; door.position.set(-2.585, 1.3, -1.6); scene.add(door);
  },
  board: (len, depth) => printedBoard(len, depth, { extraW: 0.4, extraD: 0.4, color: '#c43a3a', rough: 0.95, draw: gingham }),
  props(scene) {
    const r = rng(23), cups = [], put = (o, px, pz, ry = 0) => { o.position.set(px, 0, pz); o.rotation.y = ry; scene.add(o); return o; };
    const A = [teapot, vase, () => latte(cups), () => onPlate(cakeSlice(), -0.05)], B = [lemons, () => onPlate(croissant()), () => latte(cups), () => onPlate(cakeSlice(), -0.05)];
    for (let k = -1; k < 9; k++) {
      if (k === 7) continue;
      put(A[(k + 1) % 4](k + 3), k * 2 + 0.35, -1.27 + r() * 0.1, r() * 6);
      put(B[(k + 3) % 4](k + 5), k * 2 + 1.25, -1.05 + r() * 0.08, (r() - 0.5) * 0.7);
    }
    // hero corner for the 30-32 s desk shots, a little larger than the row behind the strip
    put(teapot(), 14.1, -1.38, 2.6).scale.setScalar(1.4); put(latte(cups), 14.55, -1.12, 2.0).scale.setScalar(1.6); put(onPlate(croissant()), 14.98, -1.08, 0.4).scale.setScalar(1.4); put(vase(9), 15.35, -1.4).scale.setScalar(1.2);
    for (let k = 0; k < 16; k++) {
      const x0 = -0.4 + k * 1.0 + r() * 0.3, z0 = 1.05 + r() * 0.3;
      const o = k % 2 ? new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), std('#fbf8f2', { roughness: 0.95 })) : new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 10), std(['#f4a3b4', '#ffffff', '#c9b28a'][k % 3], { roughness: 0.8 }));
      if (k % 2) o.rotation.y = r() * 3; else o.rotation.set(0, r() * 6, Math.PI / 2);
      o.position.set(x0, k % 2 ? 0.015 : 0.008, z0); scene.add(shadowAll(o));
    }
    tickSteam = steam(scene, cups.map((c) => new THREE.Vector3(c.position.x, 0.1 * c.scale.y, c.position.z)), { op: 0.3 });
  },
  gobo(scene, dir) { leaves = goboAt(scene, dir, Array.from({ length: 8 }, (_, k) => [k * 2.3 - 0.6, -0.15]), leafy, { rot: 0.3, dist: 1.9 }); },
  tick(t) { tickSteam?.(t); leaves?.forEach((m, k) => { m.rotation.z = Math.sin(t * 0.9 + k * 1.7) * 0.035; m.position.x = Math.sin(t * 0.6 + k) * 0.03; }); },
};
