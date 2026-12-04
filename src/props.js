import * as THREE from 'three';
import { rng } from './draw.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
const WOOD = std('#e8b98a', { roughness: 0.8 });
export const PENCIL_COLORS = ['#e23b2e', '#f08a24', '#2f9e44', '#7b3fb8', '#f2c230', '#2d6fd6', '#e0559a', '#1aa39a'];

function shadowAll(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

// Colored pencil along +Y, tip at the origin. length in world units.
export function makePencil(color, len = 0.42, rad = 0.012) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 6), std(color));
  body.position.y = len / 2 + rad * 3.2; g.add(body);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, rad * 3.2, 6), WOOD);
  cone.rotation.x = Math.PI; cone.position.y = rad * 1.6; g.add(cone);
  const lead = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.38, rad * 1.25, 8), std(color, { roughness: 0.4 }));
  lead.rotation.x = Math.PI; lead.position.y = rad * 0.62; g.add(lead);
  const end = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.98, rad * 0.98, rad * 0.6, 6), std(new THREE.Color(color).multiplyScalar(0.8)));
  end.position.y = len + rad * 3.2; g.add(end);
  return shadowAll(g);
}

// White marker pen (draws the sketch lines), tip at origin, along +Y.
export function makePen(len = 0.4, rad = 0.014) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 20), std('#f4f4f2', { roughness: 0.35 }));
  body.position.y = len / 2 + rad * 2.4; g.add(body);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.02, rad * 0.9, rad * 2.4, 20), std('#2b2b2e'));
  grip.position.y = rad * 1.2; g.add(grip);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.5, rad * 1.4, 12), std('#111'));
  tip.rotation.x = Math.PI; tip.position.y = -rad * 0.3; g.add(tip);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.05, rad * 1.05, rad * 3, 20), std('#2b2b2e'));
  cap.position.y = len + rad * 3.2; g.add(cap);
  return shadowAll(g);
}

export function makeCrayon(color, len = 0.2, rad = 0.016) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 16), std(color, { roughness: 0.7 }));
  body.position.y = len / 2; g.add(body);
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.04, rad * 1.04, len * 0.7, 16), std(new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.15), { roughness: 0.9 }));
  wrap.position.y = len * 0.45; g.add(wrap);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(rad, rad * 2.2, 16), std(color, { roughness: 0.7 }));
  tip.position.y = len + rad * 1.1; g.add(tip);
  return shadowAll(g);
}

export function makeMug(seed = 1) {
  const g = new THREE.Group(); const blue = std('#4fa6e0', { roughness: 0.35 });
  const pts = []; const R = 0.13, H = 0.27;
  for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector2(R * (0.96 + i * 0.004), (i / 10) * H));
  pts.push(new THREE.Vector2(R * 0.9, H)); pts.push(new THREE.Vector2(R * 0.9, 0.02));
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), blue); g.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(R, 40), blue); bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.002; g.add(bottom);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 12, 30, Math.PI * 1.25), blue);
  handle.position.set(R + 0.01, H * 0.52, 0); handle.rotation.z = -Math.PI * 0.62; g.add(handle);
  const r = rng(seed);
  for (let i = 0; i < 6; i++) {
    const p = makePencil(PENCIL_COLORS[(i + seed) % PENCIL_COLORS.length], 0.42 + r() * 0.06, 0.011);
    p.rotation.x = Math.PI; // tip up
    const a = (i / 6) * Math.PI * 2 + r();
    p.position.set(Math.cos(a) * 0.05, 0.47 + r() * 0.04, Math.sin(a) * 0.05);
    p.rotation.z = Math.cos(a) * 0.18; p.rotation.y = r(); p.rotateX(Math.sin(a) * 0.18);
    g.add(p);
  }
  return shadowAll(g);
}

export function makeCrayonBox(seed = 2) {
  const g = new THREE.Group(); const yel = std('#f2c425', { roughness: 0.75 });
  const W = 0.34, D = 0.2, H = 0.2, t = 0.008;
  const wall = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), yel); m.position.set(x, y, z); g.add(m); };
  wall(W, H, t, 0, H / 2, D / 2); wall(W, H, t, 0, H / 2, -D / 2); wall(t, H, D, W / 2, H / 2, 0); wall(t, H, D, -W / 2, H / 2, 0); wall(W, t, D, 0, t / 2, 0);
  const cols = ['#e23b2e', '#f08a24', '#f2c230', '#8bc34a', '#2f9e44', '#1aa39a', '#2d6fd6', '#7b3fb8', '#e0559a', '#8d5a35'];
  const r = rng(seed);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
    const c = makeCrayon(cols[(i + row * 3) % cols.length], 0.2, 0.014);
    c.position.set(-W / 2 + 0.025 + i * (W - 0.05) / 8, 0.04 + r() * 0.02, -D / 4 + row * D / 2.2);
    c.rotation.x = -0.12 + row * 0.2; c.rotation.z = (r() - 0.5) * 0.15; g.add(c);
  }
  return shadowAll(g);
}
