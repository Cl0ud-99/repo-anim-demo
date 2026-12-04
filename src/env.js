import * as THREE from 'three';
import { rng } from './draw.js';

function canvasTex(c, repeat, aniso = 8) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

// o: base colour, dark/light band rgb, lineDark/lineLight grain rgb, seam colour, seed
export function woodTexture(o = {}) {
  const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); const r = rng(o.seed ?? 3);
  const DK = o.dark || '40,20,8', LT = o.light || '150,95,55', LD = o.lineDark || '35,16,6', LL = o.lineLight || '170,110,65';
  x.fillStyle = o.base || '#6e4226'; x.fillRect(0, 0, W, H);
  // broad tone bands
  for (let i = 0; i < 26; i++) {
    const y = r() * H, h = 20 + r() * 90;
    x.fillStyle = r() < 0.5 ? `rgba(${DK},${0.08 + r() * 0.16})` : `rgba(${LT},${0.06 + r() * 0.12})`;
    x.beginPath(); x.moveTo(0, y);
    for (let s = 0; s <= 32; s++) x.lineTo(s * W / 32, y + Math.sin(s * 0.7 + i) * 6 + (r() - 0.5) * 3);
    for (let s = 32; s >= 0; s--) x.lineTo(s * W / 32, y + h + Math.sin(s * 0.5 + i * 2) * 8);
    x.closePath(); x.fill();
  }
  // fine grain lines (wrap vertically so the tile repeats)
  for (let i = 0; i < 420; i++) {
    const y0 = r() * H, amp = 2 + r() * 6, ph = r() * 6, freq = 1 + Math.floor(r() * 3);
    x.strokeStyle = r() < 0.65 ? `rgba(${LD},${0.12 + r() * 0.25})` : `rgba(${LL},${0.10 + r() * 0.2})`;
    x.lineWidth = 0.8 + r() * 2.2; x.beginPath();
    for (let s = 0; s <= 64; s++) { const px = s * W / 64; const py = y0 + Math.sin(ph + (s / 64) * Math.PI * 2 * freq) * amp; s ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
  }
  // plank seams
  for (const y of [0, 512]) { x.fillStyle = o.seam || 'rgba(25,12,5,0.55)'; x.fillRect(0, y, W, 3); }
  return canvasTex(c, [4, 4]);
}

// Shoji wall tile: dark wooden lattice with hand-inked edges over warm paper. Covers 3 x 6 world units.
export function shojiTexture() {
  const W = 1024, H = 2048, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); const r = rng(5);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e9c98f'); g.addColorStop(0.6, '#e6c287'); g.addColorStop(1, '#d9b277');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,240,210,${r() * 0.12})`; x.fillRect(r() * W, r() * H, 1 + r() * 40, 1 + r() * 2); }
  const wood = '#5b3016', inkC = '#24140a';
  const bar = (bx, by, bw, bh) => {
    x.fillStyle = wood; x.fillRect(bx, by, bw, bh);
    x.fillStyle = 'rgba(255,190,120,0.12)'; x.fillRect(bx, by, bw * 0.35, bh);
    x.strokeStyle = inkC; x.lineWidth = 3; x.strokeRect(bx, by, bw, bh);
  };
  const baseH = 110;              // grey-blue skirting at the bottom
  const beamY = H * 0.26;         // heavy transom beam
  // vertical posts at the tile edges
  const cols = 3, colW = W / cols;
  for (let i = 1; i < cols; i++) bar(i * colW - 6, 0, 12, H);
  // lower panel lattice
  const rowsLow = 6, lowTop = beamY + 40, lowH = (H - baseH - lowTop) / rowsLow;
  for (let j = 1; j < rowsLow; j++) bar(0, lowTop + j * lowH - 6, W, 12);
  // upper transom lattice
  for (let j = 1; j < 3; j++) bar(0, j * (beamY / 3) - 5, W, 10);
  bar(0, beamY, W, 40);
  bar(0, 0, 22, H); bar(W - 22, 0, 22, H);
  x.fillStyle = '#7d8a90'; x.fillRect(0, H - baseH, W, baseH);
  x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, H - baseH, W, 6);
  return canvasTex(c, null);
}

export function paperTexture() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'); const r = rng(9);
  x.fillStyle = '#f3f0e7'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 5000; i++) { x.fillStyle = r() < 0.5 ? `rgba(120,110,95,${r() * 0.06})` : `rgba(255,255,255,${r() * 0.2})`; x.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 2); }
  return canvasTex(c, [6, 6]);
}

export function buildRoom(scene) {
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(40, 24),
    new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.62, metalness: 0 }));
  desk.rotation.x = -Math.PI / 2; desk.position.set(7, 0, -2); desk.receiveShadow = true; scene.add(desk);
  desk.material.map.repeat.set(10, 12);

  const shoji = shojiTexture();
  const wallMat = (len) => { const t = shoji.clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 4.5, 1); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, emissive: new THREE.Color('#e6c288'), emissiveIntensity: 0.25, emissiveMap: t }); };
  const H = 6;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, H), wallMat(40)); back.position.set(7, H / 2, -3.6); scene.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(24, H), wallMat(24)); left.rotation.y = Math.PI / 2; left.position.set(-2.6, H / 2, -2); scene.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(24, H), wallMat(24)); right.rotation.y = -Math.PI / 2; right.position.set(19.5, H / 2, -2); scene.add(right);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(40, H), wallMat(40)); front.rotation.y = Math.PI; front.position.set(7, H / 2, 5); scene.add(front);
  return { desk, walls: [back, left, right, front] };
}

// Invisible window lattice that only casts shadows (soft diagonal window light on the desk).
// frame(add): the bars of one window, add(w, h, x, y) in the window plane; rot tilts the window in that plane
export function buildGobo(scene, lightDir, centers, frame = null, rot = 0.55, dist = 2.2) {
  const mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const group = new THREE.Group();
  for (const [cx, cz] of centers) {
    const win = new THREE.Group();
    const add = (w, h, px, py) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), mat); m.position.set(px, py, 0); m.castShadow = true; win.add(m); };
    if (frame) frame(add);
    else { const Wn = 2.0, Hn = 2.4; for (let i = 0; i < 2; i++) add(0.16, Hn, -0.45 + i * 0.9, 0); add(Wn, 0.12, 0, 0.35); }
    // place the window plane facing the light, 2.2 units up the light ray from the desk point
    const p = new THREE.Vector3(cx, 0, cz).addScaledVector(lightDir, dist);
    win.position.copy(p); win.lookAt(p.clone().add(lightDir)); win.rotateZ(rot);
    group.add(win);
  }
  scene.add(group);
  return group;
}
