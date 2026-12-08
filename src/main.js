import * as THREE from 'three';
import { loadFonts } from './fonts.js';
import { buildScene, LIGHT_DIR, PAPER_Y } from './scene.js';
import { composite, finishLayer, blankLayer } from './cards.js';
import { DURATION, FPS, POP, phases, toolPhases, cameraAt, applyCamera, absPose, waveAt } from './timeline.js';
import { makeDOF } from './post.js';
import { makeSparkles } from './sparkles.js';
import { ROOMS } from './rooms.js';
import { ROOM_ID, THEME_ID } from './lineup.js';
import './cards/depth.js';   // per-card layer depth (sets pd.zd / front.dz before the scene is built)

const q = new URLSearchParams(location.search);
const W = Number(q.get('w') || 540), H = Number(q.get('h') || 675), CAPTURE = q.has('capture');
// layer gaps: cards with a depth tier (cards/depth.js) use their own per-card distance pd.zd; any other part stands
// DEPTH times its own z off the card (?depth=1 for the old spacing)
const DEPTH = Number(q.get('depth') || 1.5);

await loadFonts();
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const ROOM = ROOMS[ROOM_ID]; if (!ROOM) throw new Error(`unknown room "${ROOM_ID}" (known: ${Object.keys(ROOMS).join(', ')})`);
const LDIR = ROOM.lightDir ? new THREE.Vector3(...ROOM.lightDir).normalize() : LIGHT_DIR;
scene.background = new THREE.Color(ROOM.bg);
const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 60);

scene.add(new THREE.HemisphereLight(...ROOM.hemi));
const sun = new THREE.DirectionalLight(...ROOM.sun);
const fill = new THREE.DirectionalLight(...ROOM.fill); fill.position.copy(LDIR); scene.add(fill);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 0.5, far: 24 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012; sun.shadow.radius = 9;
scene.add(sun, sun.target);

const S = buildScene(scene, ROOM, LDIR);
const dof = makeDOF(renderer, W, H); dof.uniforms.exposure.value = ROOM.exposure ?? 1;
const sparkles = makeSparkles(scene);
const tmp = new THREE.Vector3();
let lastBlur = 1;
const A_MAX = 2.6;

function placeTool(tool, tip, f, t, lean = 1) {
  tool.visible = f > 0.001; if (!tool.visible) return;
  const e = f * f * (3 - 2 * f);
  tool.position.set(tip.x + (1 - e) * 0.12, tip.y + (1 - e) * 0.6, tip.z - (1 - e) * 0.3);
  tool.rotation.set(0.42 + Math.sin(t * 9) * 0.03, 0.3, -0.38 * lean);
}

export function update(t) {
  const cp = window.CAM_OVERRIDE ? { ...cameraAt(t), ...window.CAM_OVERRIDE } : cameraAt(t); const target = applyCamera(camera, cp);
  // focus distance = camera to look-at point
  const focus = cp.fd; lastBlur = cp.blur;
  sun.position.copy(target).addScaledVector(LDIR, 10); sun.target.position.copy(target); sun.target.updateMatrixWorld();

  S.pen.visible = false;
  S.pages.forEach((pg, i) => {
    const ph = phases(i, t), tp = toolPhases(i, t);
    // Animated cards: step at L.anim fps on their artwork clock, frozen after A_MAX artwork seconds.
    const layers = [pg.M.L, ...(pg.F ? [pg.F.L] : []), ...pg.parts.map((p) => p.L)];
    // Per-card artwork pacing lets a compact demo finish its drawing within the existing camera hold.
    // The paper pop, tool timing and camera keep their original clock.
    const artSpeed = pg.card.artSpeed ?? 1;
    // the redraw steps at L.anim fps of real time (the artwork clock runs artSpeed x faster), so a fast card does not
    // redraw and re-upload its textures every frame; frozen once the artwork clock reaches A_MAX
    const ak = (L) => (L.anim ? Math.min(Math.ceil(A_MAX / artSpeed * L.anim), Math.floor(Math.max(0, t - POP[i]) * L.anim)) : 0);
    const artAt = (k, L) => Math.min(A_MAX, k / L.anim * artSpeed);
    const done = ph.pop > 0 || ph.color >= 1;
    const key = done ? 'done' + layers.map(ak).join('|') : ph.draw <= 0 ? 'blank' : `${ph.draw.toFixed(3)}|${ph.color.toFixed(3)}`;
    if (!done) for (const L of layers) if (L.anim && L.aKey !== 0) { L.redraw(0); L.aKey = 0; }
    let uv = null;
    if (key !== pg.state || (!done && key !== 'blank')) {
      if (done) for (const L of layers) { if (L.anim) { const k = ak(L); if (L.aKey !== k) { L.redraw(artAt(k, L)); L.aKey = k; } } finishLayer(L); }
      else if (key === 'blank') for (const L of layers) blankLayer(L);
      else { uv = composite(pg.M.L, ph.draw, ph.color, t); pg.F && composite(pg.F.L, ph.draw, ph.color, t); for (const p of pg.parts) composite(p.L, ph.draw, ph.color, t); }
      pg.state = key;
    }
    const back = (x) => { const s = 1.9; x = Math.min(1, Math.max(0, x)); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
    const sway = ph.pop >= 1 ? Math.sin(t * 2.2 + i) * 0.012 : 0;
    const wv = waveAt(i, t), wf = waveAt(i, t - 0.035).f;
    pg.M.pivot.rotation.x = -Math.PI / 2 + (Math.PI / 2 - 0.1) * back(ph.pop) * wv.f + sway;
    if (pg.F) pg.F.pivot.rotation.x = -Math.PI / 2 + (Math.PI / 2 - 0.05) * back(ph.popF) * wf + sway * 0.5;
    const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    pg.M.mesh.morphTargetInfluences[0] = sm(ph.pop); if (pg.F) pg.F.mesh.morphTargetInfluences[0] = sm(ph.popF);
    // sticker parts: lie close to the card while it is drawn, spring out (staggered) once it stands, then run
    // their own motion (frame units, y down; r = clockwise radians about the part pivot)
    const aPop = t - POP[i];
    for (const p of pg.parts) {
      const m = p.pd.motion ? p.pd.motion(Math.max(0, aPop) * artSpeed) : {};
      let e0 = Math.min(1, Math.max(0, (aPop - p.delay) / 0.3)), kick = 0;
      // parade wave: layers sink into the card as it folds down, then spring out again (flying a little further)
      if (wv.sink > 0) { if (wv.rise < 0) e0 = Math.min(e0, 1 - wv.sink); else { e0 = Math.min(1, Math.max(0, (wv.rise - 0.6 * p.delay) / 0.3)); kick = 0.045 * Math.sin(Math.PI * e0); } }
      const e = back(e0), bump = 1 + 0.1 * Math.sin(Math.PI * e0);
      // floor keeps a part's own thickness copies in front of the card face while it lies close
      let pz = Math.max(0.0055, (p.pd.zd ?? (p.pd.z ?? 0.018) * DEPTH) * (0.35 + 0.65 * e)) + (m.z || 0) + kick;
      // zMax also caps the wave kick: a late part springing back out must not fly in front of the layer it sits behind
      if (p.pd.zMax) pz = Math.min(pz, p.pd.zMax + (m.z || 0));
      p.grp.position.set(p.px + (m.x || 0) * p.kk, p.py - (m.y || 0) * p.kk, pz);
      p.grp.rotation.z = -(m.r || 0);
      const s = (m.s ?? 1) * bump; p.grp.scale.set(s * (m.sx ?? 1), s * (m.sy ?? 1), 1);
      p.grp.visible = m.vis !== false;
      p.mesh.morphTargetInfluences[0] = sm(ph.pop);
    }
    pg.M.pivot.updateMatrixWorld(true);
    pg.title.userData.wipe(ph.title);

    // tools
    const pv = ph.color > 0 && ph.color < 1 ? ph.color : ph.color >= 1 ? 1 : 0;
    if (tp.pencil > 0) {
      let tip;
      if (ph.color >= 1 && i > 0) { // colouring the printed title
        tip = tmp.set(pg.title.position.x + ph.title * pg.titleW, PAPER_Y + 0.002, pg.titleZ + Math.sin(t * 40) * 0.02);
      } else {
        const v = 0.5 + 0.38 * Math.sin(t * 38), u = Math.min(0.98, Math.max(0.02, -0.35 + pv * 1.7 - 0.35 * v));
        tip = pg.M.uvToWorld(u, v, tmp);
      }
      placeTool(pg.pencil, tip, tp.pencil, t);
    } else pg.pencil.visible = false;
    if (tp.pen > 0) {
      const pd = ph.draw, v = 0.5 + 0.38 * Math.sin(t * 30), u = Math.min(0.98, Math.max(0.02, -0.35 + pd * 1.7 - 0.35 * v));
      placeTool(S.pen, pg.M.uvToWorld(u, v, new THREE.Vector3()), tp.pen, t, -1);
    }
  });
  for (const f of S.finals) f.m.userData.wipe((t - f.t0) / (f.t1 - f.t0));
  sparkles.update(t, camera);
  ROOM.tick?.(t);
  return focus;
}

export function render(t) {
  const focus = update(t);
  dof.uniforms.K.value = 0.035 * lastBlur; dof.render(scene, camera, focus);
}

window.renderAt = (t) => { render(t); };
// frame grab with motion blur during the fold-down wave (the original smears the falling cards):
// average MB_N renders spread over half a frame (180-degree shutter) around t
const MB = [27.75, 29.45], MB_N = 8, acc = document.createElement('canvas');
window.grab = (t, type = 'image/png', qual) => {
  const src = renderer.domElement;
  if (t < MB[0] || t > MB[1] || q.has('nomb')) { render(t); return src.toDataURL(type, qual); }
  acc.width = src.width; acc.height = src.height; const c = acc.getContext('2d');
  for (let k = 0; k < MB_N; k++) { render(t + (k / (MB_N - 1) - 0.5) * 0.5 / FPS); c.globalAlpha = 1 / (k + 1); c.drawImage(src, 0, 0); }
  return acc.toDataURL(type, qual);
};
window.APP = { DURATION, FPS, W, H, POP, theme: THEME_ID, room: ROOM_ID, cards: S.pages.map((p) => p.card.title) }; window.absPose = absPose;
if (!CAPTURE) {
  const ui = document.getElementById('ui');
  const requestedTime = Number(q.get('t') || 0);
  const initialTime = Number.isFinite(requestedTime) ? Math.min(DURATION, Math.max(0, requestedTime)) : 0;
  let playing = !q.has('t'), t0 = performance.now() / 1000 - initialTime, cur = initialTime;
  ui.innerHTML = `<input id="scrub" type="range" min="0" max="${DURATION}" step="0.01" value="${cur}"> <span id="tl">${cur.toFixed(2)}</span> <button id="play">${playing ? 'pause' : 'play'}</button>`;
  const scrub = document.getElementById('scrub');
  scrub.oninput = () => { cur = Number(scrub.value); t0 = performance.now() / 1000 - cur; };
  document.getElementById('play').onclick = (e) => { playing = !playing; e.target.textContent = playing ? 'pause' : 'play'; t0 = performance.now() / 1000 - cur; };
  const loop = () => {
    if (playing) { cur = (performance.now() / 1000 - t0) % DURATION; scrub.value = cur; }
    document.getElementById('tl').textContent = cur.toFixed(2);
    render(cur); requestAnimationFrame(loop);
  };
  loop();
}
window.READY = true;
