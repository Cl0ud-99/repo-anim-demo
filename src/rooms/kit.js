// Shared pieces for the alternative rooms: canvas textures with a hand-inked edge and crayon flecks,
// the room shell (same footprint as the original), printed boards, shadow-only gobos, small props.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../draw.js';
import { makePencil, PENCIL_COLORS } from '../props.js';

export { rng, makePencil, PENCIL_COLORS };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
export const shadowAll = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
export function cnv(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; }
export function toTex(c, repeat = null, aniso = 8) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
// crayon-ish flecks over an area
export function speckle(x, r, bx, by, bw, bh, n, dark = 0.14, light = 0.2, size = 2.2) {
  for (let i = 0; i < n; i++) {
    x.fillStyle = r() < 0.5 ? `rgba(20,12,6,${r() * dark})` : `rgba(255,255,255,${r() * light})`;
    const s = 0.6 + r() * size; x.fillRect(bx + r() * bw, by + r() * bh, s, s);
  }
}
// hand-drawn polygon: edges subdivided and jittered, then filled and inked
export function wob(x, r, pts, fill, ink = '#24160c', lw = 3, jit = 1.4) {
  x.beginPath();
  pts.forEach(([px, py], i) => {
    const [qx, qy] = pts[(i + 1) % pts.length];
    for (let s = 0; s < 4; s++) { const u = s / 4, X = px + (qx - px) * u + (r() - 0.5) * jit * 2, Y = py + (qy - py) * u + (r() - 0.5) * jit * 2; if (i || s) x.lineTo(X, Y); else x.moveTo(X, Y); }
  });
  x.closePath();
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (ink) { x.strokeStyle = ink; x.lineWidth = lw; x.stroke(); }
}
export const box = (x, r, bx, by, bw, bh, fill, ink, lw, jit) => wob(x, r, [[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]], fill, ink, lw, jit);
export function disc(x, cx, cy, rad, fill, ink = null, lw = 3) { x.beginPath(); x.arc(cx, cy, rad, 0, Math.PI * 2); if (fill) { x.fillStyle = fill; x.fill(); } if (ink) { x.strokeStyle = ink; x.lineWidth = lw; x.stroke(); } }

// Desk plane + 4 walls, 6 high, like env.js buildRoom. wall / wallEmissive: textures of one 6 x 6 tile.
export function shell(scene, { desk, deskRough = 0.6, deskRepeat = [10, 12], wall, wallEmissive = null, glow = 0.25, wallRough = 0.95 }) {
  desk.wrapS = desk.wrapT = THREE.RepeatWrapping; desk.repeat.set(...deskRepeat);
  const d = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshStandardMaterial({ map: desk, roughness: deskRough }));
  d.rotation.x = -Math.PI / 2; d.position.set(7, 0, -2); d.receiveShadow = true; scene.add(d);
  const rep = (t, len) => { const c = t.clone(); c.wrapS = THREE.RepeatWrapping; c.repeat.set(len / 6, 1); c.needsUpdate = true; return c; };
  const mat = (len) => {
    const m = new THREE.MeshStandardMaterial({ map: rep(wall, len), roughness: wallRough });
    m.emissiveMap = rep(wallEmissive || wall, len); m.emissive = new THREE.Color('#ffffff'); m.emissiveIntensity = glow;   // walls never go black
    return m;
  };
  const add = (w, rotY, px, pz) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 6), mat(w)); m.rotation.y = rotY; m.position.set(px, 3, pz); scene.add(m); return m; };
  return [add(40, 0, 7, -3.6), add(24, Math.PI / 2, -2.6, -2), add(24, -Math.PI / 2, 19.5, -2), add(40, Math.PI, 7, 5)];
}

// Board under the paper strip: a printed sheet (top face drawn by draw(x, W, H, ppu)), plain coloured edges.
// Canvas top = back of the board (-z), canvas left = -x, as seen from the usual camera.
export function printedBoard(len, depth, { extraW = 0.06, extraD = 0.07, color, draw, ppu = 256, rough = 0.85 }) {
  const W = len + extraW, D = depth + extraD, [c, x] = cnv(Math.round(W * ppu), Math.round(D * ppu));
  draw(x, c.width, c.height, ppu);
  const top = new THREE.MeshStandardMaterial({ map: toTex(c, null, 16), roughness: rough }), edge = std(color, { roughness: rough });
  return new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, D), [edge, edge, top, edge, edge, edge]);
}

// Shadow-only occluders (any geometry, in a plane facing the light) placed up the light ray from desk points.
const GOBO = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
export function goboAt(scene, dir, centers, geo, { rot = 0.5, dist = 2.2 } = {}) {
  return centers.map(([cx, cz], k) => {
    const win = new THREE.Group(), m = new THREE.Mesh(typeof geo === 'function' ? geo(k) : geo, GOBO);
    m.castShadow = true; win.add(m);
    const p = new THREE.Vector3(cx, 0, cz).addScaledVector(dir, dist); win.position.copy(p); win.lookAt(p.clone().add(dir)); win.rotateZ(rot);
    scene.add(win); return m;
  });
}
export const rectGeo = (w, h, px, py) => new THREE.PlaneGeometry(w, h).translate(px, py, 0);
export function leafGeo(len, wid, px, py, a, seg = 5) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(wid, len * 0.45, 0, len); s.quadraticCurveTo(-wid, len * 0.45, 0, 0);
  return new THREE.ShapeGeometry(s, seg).rotateZ(a).translate(px, py, 0);
}
export const merge = (geos) => mergeGeometries(geos);

// ---------- props ----------
export function dimCopy(c, k) { const [d, x] = cnv(c.width, c.height); x.drawImage(c, 0, 0); x.fillStyle = `rgba(0,0,0,${1 - k})`; x.fillRect(0, 0, c.width, c.height); return d; }
export function rod(a, b, rad, mat) {
  const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, d.length(), 12), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}
export const lathe = (prof, mat, seg = 36) => (mat.side = THREE.DoubleSide, new THREE.Mesh(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), seg), mat));
// mug/cup: body colour, optional drink surface colour, handle
export function cup(color, { R = 0.075, H = 0.1, drink = null, handle = true, rough = 0.35 } = {}) {
  const g = new THREE.Group(), m = std(color, { roughness: rough, side: THREE.DoubleSide });
  const prof = []; for (let i = 0; i <= 8; i++) prof.push([R * (0.82 + 0.18 * Math.sin(i / 8 * Math.PI / 2)), (i / 8) * H]);
  prof.push([R * 0.9, H], [R * 0.86, 0.012]);
  g.add(lathe([[0.0001, 0], [R * 0.82, 0], ...prof], m));
  if (drink) { const s = new THREE.Mesh(new THREE.CircleGeometry(R * 0.86, 32), drink.isMaterial ? drink : std(drink, { roughness: 0.25 })); s.rotation.x = -Math.PI / 2; s.position.y = H * 0.84; g.add(s); }
  if (handle) { const h = new THREE.Mesh(new THREE.TorusGeometry(H * 0.27, R * 0.13, 10, 24, Math.PI * 1.2), m); h.position.set(R * 1.02, H * 0.5, 0); h.rotation.z = -Math.PI * 0.6; g.add(h); }
  return shadowAll(g);
}
export function saucer(color, R = 0.12) { return shadowAll(lathe([[0.0001, 0], [R * 0.6, 0], [R * 0.75, 0.006], [R, 0.016], [R * 0.96, 0.018], [R * 0.6, 0.008], [0.0001, 0.008]], std(color, { roughness: 0.3 }))); }
// lying books / sketchbooks: [w, d, h, coverColour] from the bottom up, pages cream on three sides
export function bookStack(spec, seed = 1, pages = '#efe6cf') {
  const g = new THREE.Group(), r = rng(seed); let y = 0;
  for (const [w, d, h, col] of spec) {
    const cv = std(col, { roughness: 0.7 }), pg = std(pages, { roughness: 0.9 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [pg, cv, cv, cv, pg, pg]);
    b.position.set((r() - 0.5) * 0.03, y + h / 2, (r() - 0.5) * 0.03); b.rotation.y = (r() - 0.5) * 0.35; g.add(b); y += h;
  }
  return shadowAll(g);
}
// cup holding pencils (tips up)
export function pencilCup(color, seed = 1, n = 5) {
  const g = new THREE.Group(), r = rng(seed); g.add(cup(color, { R: 0.07, H: 0.16, handle: false, rough: 0.5 }));
  for (let i = 0; i < n; i++) {
    const p = makePencil(PENCIL_COLORS[(i * 3 + seed) % 8], 0.34 + r() * 0.05, 0.01), a = (i / n) * Math.PI * 2 + r();
    p.rotation.x = Math.PI; p.position.set(Math.cos(a) * 0.035, 0.36 + r() * 0.04, Math.sin(a) * 0.035); p.rotation.z = Math.cos(a) * 0.16; p.rotateX(Math.sin(a) * 0.16); g.add(p);
  }
  return shadowAll(g);
}
// soft rising steam sprites above cups; returns tick(t)
export function steam(scene, spots, { n = 3, h = 0.22, size = 0.07, op = 0.28 } = {}) {
  const [c, x] = cnv(64, 64), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const tex = toTex(c), list = [];
  spots.forEach((p, k) => { for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); scene.add(m); list.push({ m, p, ph: i / n + k * 0.37 }); } });
  return (t) => { for (const s of list) { const u = (t * 0.45 + s.ph) % 1; s.m.position.set(s.p.x + Math.sin(t * 1.3 + s.ph * 9) * 0.025 * u, s.p.y + u * h, s.p.z); s.m.scale.setScalar(size * (0.6 + u)); s.m.material.opacity = op * Math.sin(Math.PI * u); } };
}
