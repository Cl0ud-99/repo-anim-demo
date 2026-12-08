import * as THREE from 'three';
import { buildRoom, buildGobo, paperTexture } from './env.js';
import { makeMug, makeCrayonBox, makeCrayon, makePencil, makePen, PENCIL_COLORS } from './props.js';
import { CARDS, renderLayer, pageCanvas, titleCanvas, tex, PAGE_PX, TITLE_Y } from './cards.js';
import { finalPieces } from './final.js';
import { pageX, PAGE_W, PAGE_D } from './timeline.js';
import { rng } from './draw.js';

export const PAPER_Y = 0.024, HINGE_Z = 0.02;
export const LIGHT_DIR = new THREE.Vector3(-0.42, 1.0, 0.62).normalize();
const pageToWorld = (i, px, py) => [pageX(i) - PAGE_W / 2 + px / PAGE_PX, -PAGE_D / 2 + py / PAGE_PX];

// ---------- paper depth (?flat turns it off) ----------
export const FLAT = new URLSearchParams(globalThis.location?.search || '').has('flat');
// Card-stock thickness: a few slightly darker copies of a layer stacked just behind it. They share the layer's
// geometry, texture (same alpha cut) and bend, so from the side the cut edge reads as a thick sheet.
function thicken(mesh, tex, n, step) {
  if (FLAT) return;
  for (let k = 1; k <= n; k++) {
    const m = new THREE.Mesh(mesh.geometry, new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide, color: new THREE.Color().setScalar(0.9 - 0.05 * k) }));
    m.position.z = -k * step; m.receiveShadow = true;
    m.morphTargetInfluences = mesh.morphTargetInfluences;   // shared array: bends together with the layer
    mesh.add(m);
  }
}

function flatMesh(canvas, ppu, y, opts = {}) {
  const w = canvas.width / ppu, h = canvas.height / ppu, t = tex(canvas);
  const geo = new THREE.PlaneGeometry(w, h); if (opts.left) geo.translate(w / 2, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.92,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; m.userData.w = w;
  m.userData.wipe = (p) => { p = Math.min(1, Math.max(0, p)); m.visible = p > 0.001; m.scale.x = Math.max(p, 1e-4); t.repeat.x = Math.max(p, 1e-4); };
  return m;
}

// Paper cut-outs are never perfectly flat: a gentle bow (side edges curl toward the viewer), one soft crease
// and a slight backward curl at the top, all fading out toward the glued hinge. Stored as a morph target so the
// card lies flat while it is drawn and bends as it stands up (influence driven from main.js).
function addBend(geo, w, h, r, k) {
  const p = geo.attributes.position, b = p.array.slice();
  const xc = (r() - 0.5) * 0.45 * w, slant = (r() - 0.5) * 0.5, cs = r() < 0.5 ? -1 : 1;
  const bow = (0.018 + r() * 0.014) * k, crease = (0.03 + r() * 0.03) * k * cs, curl = (0.02 + r() * 0.02) * k;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), u = x / (w / 2), v = Math.min(1, Math.max(0, y / h));
    const ramp = Math.min(1, v / 0.35), rs = ramp * ramp * (3 - 2 * ramp);
    const xl = xc + slant * (y - h / 2), d = Math.sqrt((x - xl) ** 2 + (0.012 * w) ** 2);
    b[i * 3 + 2] = rs * (bow * w * (u * u - 1 / 3) + crease * (d - 0.25 * w)) - curl * h * v * v;
  }
  const g2 = geo.clone(); g2.setAttribute('position', new THREE.BufferAttribute(b, 3)); g2.computeVertexNormals();
  geo.morphAttributes.position = [g2.attributes.position]; geo.morphAttributes.normal = [g2.attributes.normal];
}

function layerMesh(L, defH, y, seed = 1, bendK = 1) {
  const padW = (L.worldH - defH) / 2;
  const geo = new THREE.PlaneGeometry(L.worldW, L.worldH, 40, 24).translate(0, L.worldH / 2 - padW, 0);
  addBend(geo, L.worldW, defH, rng(seed), bendK);
  const mat = new THREE.MeshStandardMaterial({ map: L.tex, alphaTest: 0.5, roughness: 0.8, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: L.tex, alphaTest: 0.5 });
  thicken(mesh, L.tex, 4, 0.0012);
  const pivot = new THREE.Group(); pivot.add(mesh); pivot.position.y = y; pivot.rotation.x = -Math.PI / 2;
  const uvToWorld = (u, v, out = new THREE.Vector3()) => mesh.localToWorld(out.set((u - 0.5) * L.worldW, (1 - v) * L.worldH - padW, 0.004));
  return { pivot, mesh, uvToWorld, L };
}

export function buildScene(scene, room, lightDir = LIGHT_DIR) {
  room.build(scene);
  // blue board + paper strip (15 pages + closing sheet)
  const N = 16, len = N * PAGE_W;
  const board = room.board(len, PAGE_D);
  board.position.set(pageX(0) - PAGE_W / 2 + len / 2 + 0.02, 0.01, 0.02); board.receiveShadow = board.castShadow = true; scene.add(board);
  const paper = new THREE.Mesh(new THREE.BoxGeometry(len, 0.004, PAGE_D), new THREE.MeshStandardMaterial({ map: paperTexture(), roughness: 0.95 }));
  paper.material.map.repeat.set(16 * 2, 2.5);
  paper.position.set(pageX(0) - PAGE_W / 2 + len / 2, 0.022, 0); paper.receiveShadow = true; scene.add(paper);

  const pages = CARDS.map((card, i) => {
    const main = renderLayer(card, 100 + i), front = card.front ? renderLayer(card.front, 200 + i) : null;
    const foot = [];
    const hy = (HINGE_Z + PAGE_D / 2) * PAGE_PX, cx = PAGE_PX / 2;
    foot.push([[cx - card.w * PAGE_PX * 0.45, hy + 6], [cx + card.w * PAGE_PX * 0.45, hy + 6]]);
    if (card.front) { const f = card.front, fx = cx + (f.x || 0) * PAGE_PX, fw = f.w * PAGE_PX * 0.5, fz = hy + (f.dz) * PAGE_PX;
      foot.push([[fx - fw, hy + 6], [fx - fw, fz + 8], [fx + fw, fz + 8], [fx + fw, hy + 6]]); }
    const pc = flatMesh(pageCanvas(card, i, foot), PAGE_PX, PAPER_Y + 0.0006);
    pc.position.x = pageX(i); scene.add(pc);
    const tf = titleCanvas(card.title, card.color, true);
    const tm = flatMesh(tf, PAGE_PX, PAPER_Y + 0.0012, { left: true });
    const [tx, tz] = pageToWorld(i, PAGE_PX / 2 - tf.width / 2, TITLE_Y); tm.position.x = tx; tm.position.z = tz; scene.add(tm);
    const M = layerMesh(main, card.h, PAPER_Y + 0.002, 300 + i, 1); M.pivot.position.set(pageX(i), PAPER_Y + 0.002, HINGE_Z); scene.add(M.pivot);
    const parts = Object.entries(card.parts || {}).map(([name, pd], k) => {
      const L = renderLayer(card, 100 + i, name);
      // small plane over the part's crop box, in the card mesh's frame, bent exactly like the card
      const [bx, by, bw, bh] = L.box, [FW, FH] = L.full, q = main.worldW / FW, padW = (main.worldH - card.h) / 2;
      const geo = new THREE.PlaneGeometry(bw * q, bh * q, Math.max(2, Math.round(40 * bw / FW)), Math.max(2, Math.round(24 * bh / FH)))
        .translate(-main.worldW / 2 + (bx + bw / 2) * q, main.worldH - padW - (by + bh / 2) * q, 0);
      addBend(geo, main.worldW, card.h, rng(300 + i), 1);
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: L.tex, alphaTest: 0.5, roughness: 0.8, side: THREE.DoubleSide }));
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: L.tex, alphaTest: 0.5 });
      thicken(mesh, L.tex, 3, 0.001);
      const kk = card.w / 1000, [fx, fy] = pd.pivot || [500, 500], px = (fx - 500) * kk, py = card.h - fy * kk;
      const grp = new THREE.Group(); grp.position.set(px, py, pd.z ?? 0.018); mesh.position.set(-px, -py, 0); grp.add(mesh); M.pivot.add(grp);
      return { name, pd, L, mesh, grp, px, py, kk, delay: pd.delay ?? 0.08 + k * 0.07 };
    });
    let F = null;
    if (front) { F = layerMesh(front, card.front.h, PAPER_Y + 0.003, 400 + i, 0.6); F.pivot.position.set(pageX(i) + (card.front.x || 0), PAPER_Y + 0.003, HINGE_Z + card.front.dz); scene.add(F.pivot); }
    const pencil = makePencil(card.color === '#1c1414' ? '#3a3a3a' : card.color, 0.36, 0.011); pencil.visible = false; scene.add(pencil);
    return { card, M, F, parts, title: tm, titleW: tf.width / PAGE_PX, titleZ: tz, pencil, state: '' };
  });

  // closing sheet
  const fi = 15; const fp = flatMesh(pageCanvas(null, fi, []), PAGE_PX, PAPER_Y + 0.0006); fp.position.x = pageX(fi); scene.add(fp);
  const finals = finalPieces().map((p) => {
    const m = flatMesh(p.canvas, PAGE_PX, PAPER_Y + 0.0012 + (p.key === 'titleFill' ? 0.0004 : 0), { left: true });
    const px = p.center ? p.x - p.canvas.width / 2 : p.x; const [wx, wz] = pageToWorld(fi, px, p.y);
    m.position.x = wx; m.position.z = wz; scene.add(m); m.userData.wipe(0); return { ...p, m };
  });

  room.props(scene);
  const pen = makePen(); pen.visible = false; scene.add(pen);

  room.gobo(scene, lightDir);
  return { pages, finals, pen };
}
