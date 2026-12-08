// Theme 'motion', slots 6-8: AutoAnimate, Rive, Theatre.js.
// Silhouette cards, as in design2.js: each base is a figure (a toy train, a robot, a clapperboard) instead of one big
// rounded panel, and sticker() cuts along it. Same drawing language as motion.js (frame units, 1000 wide, y down).
// Original drawings, not brand marks. artSpeed 2: each card's key beat lands by artwork 1.5 s. Content that must read
// stays above y ~560, where the front strip starts to cover the card.
import { INK, heartPts } from '../g.js';
import { ease, on, jolt } from '../mo.js';
import { face, pointer, typeRuns, bar, dashLine } from './kit.js';

const popIn = (a, t) => ({ vis: a > t, s: Math.max(0.01, ease((a - t) / 0.18)) * (1 + 0.1 * jolt(a, t + 0.18, 20, 6)) });
const lerp2 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
function track(keys, a) {   // eased path through [time, point] keys
  if (a <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) { const [t0, p] = keys[i], [t1, q] = keys[i + 1]; if (a <= t1) return lerp2(p, q, ease((a - t0) / (t1 - t0))); }
  return keys[keys.length - 1][1];
}

// ---------- AutoAnimate: the list is a toy train. Car C is inserted (D rolls aside, C drops onto the track), ----------
// then car B is removed (it lifts away) and the rest close the gap. The front strip shows the array behind it.
const AA = '#ff6b4a', TY = 520, CW = 150, SLOT = (i) => 300 + i * 170;
const INS = [0.3, 0.3], DROP = [0.42, 0.35], DEL = [1.0, 0.25], CLOSE = [1.15, 0.3];
const shiftR = (a) => ease((a - INS[0]) / INS[1]), dropK = (a) => ease((a - DROP[0]) / DROP[1]);
const gone = (a) => ease((a - DEL[0]) / DEL[1]), closeK = (a) => ease((a - CLOSE[0]) / CLOSE[1]);
const CARS = { A: '#5cc8ff', B: '#ffd23f', C: '#6be3a1', D: '#c792ea' };
function wagon(g, x, label) {
  g.line([[x - 22, TY - 62], [x + 2, TY - 62]], { lw: 6 });   // hitch
  g.rect(x, TY - 152, CW, 112, 18, { fill: CARS[label], lw: 6 });
  g.rect(x + 20, TY - 136, CW - 40, 54, 12, { fill: '#ffffff', lw: 4, grain: false });
  g.text(label, x + CW / 2, TY - 108, { size: 44, weight: 800 });
  for (const wx of [x + 36, x + CW - 36]) { g.ell(wx, TY - 30, 24, 24, { fill: '#4b5563', lw: 5 }); g.ell(wx, TY - 30, 7, 7, { fill: '#c0c4cc', ink: null, grain: false }); }
}
export const autoanimate = {
  title: 'AutoAnimate', color: AA, sub: ['one line of code adds', 'motion to your lists'], repo: 'formkit/auto-animate',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    // track
    g.rect(30, TY - 4, 950, 18, 9, { fill: '#8a5a34', lw: 6 });
    for (let x = 70; x < 980; x += 90) g.rect(x, TY + 12, 40, 26, 6, { fill: '#a8723f', lw: 4 });
    // the engine is the character
    g.shape([[60, 472], [26, 512], [96, 512]], { fill: '#e5484d', lw: 5 });
    g.rect(62, 368, 160, 120, 44, { fill: AA, lw: 7 });
    g.rect(184, 290, 112, 198, 18, { fill: '#d94f36', lw: 7 });
    g.rect(172, 272, 136, 30, 12, { fill: '#3b302a', lw: 5 });
    g.rect(204, 316, 72, 62, 12, { fill: '#e6f7ff', lw: 5 });
    g.rect(86, 300, 46, 76, 10, { fill: '#3b302a', lw: 6 });
    g.rect(74, 286, 70, 24, 10, { fill: '#3b302a', lw: 5 });
    face(g, 128, 430, 44);
    g.ell(240, 486, 32, 32, { fill: '#4b5563', lw: 6 }); g.ell(240, 486, 9, 9, { fill: '#c0c4cc', ink: null, grain: false });
    g.ell(110, 494, 24, 24, { fill: '#4b5563', lw: 5 }); g.ell(110, 494, 7, 7, { fill: '#c0c4cc', ink: null, grain: false });

    g.sec('smoke');
    for (const [x, y, r] of [[112, 244, 22], [150, 194, 30], [204, 136, 38]]) g.ell(x, y, r, r * 0.86, { fill: '#f1ece4', lw: 5 });
    g.sec('carA'); wagon(g, SLOT(0), 'A');
    g.sec('carB'); wagon(g, SLOT(1), 'B');
    g.sec('carC'); wagon(g, SLOT(2), 'C');
    g.sec('carD'); wagon(g, SLOT(2), 'D');
    g.sec();
  },
  parts: {
    smoke: { z: 0.014, pivot: [112, 266], motion: (a) => ({ y: -10 * Math.sin(a * 1.8) * on(a), x: 6 * Math.sin(a * 1.1) * on(a), s: 1 + 0.05 * Math.sin(a * 2.4) }) },
    carA: { z: 0.018, pivot: [SLOT(0) + CW / 2, TY], motion: (a) => ({ sy: 1 - 0.04 * jolt(a, INS[0], 18, 6) - 0.04 * jolt(a, CLOSE[0] + CLOSE[1], 18, 6) }) },
    carD: { z: 0.022, pivot: [SLOT(2) + CW / 2, TY], motion: (a) => ({ x: 170 * shiftR(a) - 170 * closeK(a) }) },
    carC: { z: 0.026, pivot: [SLOT(2) + CW / 2, TY], motion: (a) => { const k = dropK(a);
      return { vis: a > DROP[0], y: -260 * (1 - k), x: -170 * closeK(a), sy: 1 - 0.1 * jolt(a, DROP[0] + DROP[1], 18, 6) }; } },
    carB: { z: 0.032, pivot: [SLOT(1) + CW / 2, TY - 96], motion: (a) => { const k = gone(a);
      return { vis: k < 0.97, y: -150 * k, s: Math.max(0.03, 1 - k), r: 0.35 * k }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the array behind the train, one step at a time
      const y = h / 2, st = a < DROP[0] ? 0 : a < DEL[0] ? 1 : 2, o = { size: 32 };
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#2b2230', lw: 6 });
      g.rect(30, y - 32, 320, 64, 32, { fill: AA, lw: 5, grain: false });
      g.text('useAutoAnimate()', 190, y + 2, { size: 28, font: 'mono', weight: 700, color: '#ffffff' });
      const items = [['A', 'B', 'D'], ['A', 'B', 'C', 'D'], ['A', 'C', 'D']][st];
      let x = typeRuns(g, [['list = [', '#ffd7a8']], 99, 390, y, o);
      items.forEach((s, i) => {
        g.rect(x - 2, y - 26, 23, 52, 8, { fill: CARS[s], ink: null, grain: false });
        x = typeRuns(g, [[s, '#2b2230']], 99, x, y, o);
        if (i < items.length - 1) x = typeRuns(g, [[',', '#bfb3a6']], 99, x, y, o);
      });
      typeRuns(g, [[']', '#ffd7a8']], 99, x, y, o);
      g.text(['+ C', '+ C', '- B'][st], 960, y + 2, { size: 32, font: 'mono', weight: 800, color: st === 2 ? '#ff8a8a' : '#6be3a1', align: 'right' });
    } },
};

// ---------- Rive: a robot runs on a state machine. The pointer hovers it (idle -> hover, it leans and looks), ----------
// then clicks (-> press: it hops, heart eyes, hearts pop). The chest screen shows the active state.
const RV = '#d94f8a', BODY = '#a7c4e8', HEADC = '#cfe0f5', SCREEN = '#1f2433', GLOW = '#7cf5d2';
const STATES = ['idle', 'hover', 'press'], HOV = 0.45, CLK = 0.9;
const rstate = (a) => (a < HOV ? 0 : a < CLK ? 1 : 2);
const R_TIP = [640, 236];
const R_KEYS = [[0, [900, 640]], [HOV, R_TIP], [CLK - 0.06, R_TIP], [CLK, [634, 248]], [CLK + 0.14, R_TIP]];
const NODES = [[420, 436], [580, 436], [500, 512]];
function stateNode(g, [x, y], label, act) {
  g.rect(x - 46, y - 20, 92, 40, 20, { fill: act ? RV : '#3a4158', lw: 4, grain: false });
  g.text(label, x, y + 1, { size: 22, font: 'mono', weight: 800, color: '#ffffff' });
}
export const rive = {
  title: 'Rive', color: RV, sub: ['interactive animation', 'with state machines'], repo: 'rive-app/rive-wasm',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    for (const x of [400, 540]) { g.rect(x, 620, 60, 130, 20, { fill: '#7f9cc4', lw: 6 }); g.ell(x + 30, 752, 52, 22, { fill: '#4b5d7a', lw: 5 }); }
    bar(g, [318, 420], [222, 548], 52, { fill: BODY, lw: 6 }); g.ell(216, 556, 36, 36, { fill: '#7f9cc4', lw: 6 });
    bar(g, [682, 420], [778, 548], 52, { fill: BODY, lw: 6 }); g.ell(784, 556, 36, 36, { fill: '#7f9cc4', lw: 6 });
    g.rect(470, 318, 60, 56, 12, { fill: '#7f9cc4', lw: 6 });
    g.rect(300, 360, 400, 290, 60, { fill: BODY, lw: 7 });
    g.rect(336, 392, 328, 158, 24, { fill: SCREEN, lw: 5 });

    g.sec('graph');          // the state machine on the chest: the active state lights up
    const s = rstate(a);
    g.line([[468, 436], [528, 436]], { ink: '#8f9bb8', lw: 4 }); g.shape([[528, 426], [546, 436], [528, 446]], { fill: '#8f9bb8', ink: null, grain: false });
    g.line([[566, 458], [532, 488]], { ink: '#8f9bb8', lw: 4 }); g.shape([[526, 478], [520, 498], [540, 492]], { fill: '#8f9bb8', ink: null, grain: false });
    dashLine(g, [[466, 488], [436, 460]], { ink: '#5b6684', lw: 3 }, 8, 8);
    STATES.forEach((n, i) => stateNode(g, NODES[i], n, i === s));
    g.sec('head');           // antenna, head and visor face: changes with the state
    g.line([[500, 96], [500, 54]], { lw: 7 });
    g.ell(500, 44, 20, 20, { fill: s === 2 ? '#ff6b9d' : s === 1 ? '#ffd23f' : GLOW, lw: 5 });
    for (const x of [318, 682]) g.rect(x - 18, 176, 36, 76, 14, { fill: '#7f9cc4', lw: 5 });
    g.ell(500, 214, 176, 120, { fill: HEADC, lw: 7 });
    g.rect(372, 150, 256, 130, 52, { fill: SCREEN, lw: 6 });
    if (s === 2) for (const x of [452, 548]) g.shape(heartPts(x, 206, 32), { fill: '#ff6b9d', lw: 4, grain: false });
    else {
      const blink = a > 0.22 && a < 0.3, dx = s === 1 ? 12 : 0, r = s === 1 ? 1.2 : 1;
      for (const x of [452, 548]) {
        if (blink) g.line([[x - 18, 204], [x + 18, 204]], { ink: GLOW, lw: 7 });
        else { g.ell(x + dx, 202, 20 * r, 26 * r, { fill: GLOW, ink: null, grain: false }); g.ell(x + dx + 6, 194, 6, 6, { fill: '#ffffff', ink: null, grain: false }); }
      }
    }
    if (s === 0) g.line([[480, 252], [520, 252]], { ink: GLOW, lw: 6 });
    else if (s === 1) g.ell(512, 254, 11, 13, { fill: GLOW, ink: null, grain: false });
    else g.line([[466, 244], [482, 260], [518, 260], [534, 244]], { ink: GLOW, lw: 6 });
    g.sec('hearts');
    for (const [x, y, r] of [[300, 110, 30], [700, 84, 24], [250, 240, 22]]) g.shape(heartPts(x, y, r), { fill: '#ff6b9d', lw: 5 });
    g.sec('hand');
    pointer(g, R_TIP[0], R_TIP[1], 1.3);
    g.sec();
  },
  parts: {
    graph: { z: 0.016, pivot: [500, 470], anim: 20, motion: (a) => ({ s: 1 + 0.04 * (jolt(a, HOV, 18, 6) + jolt(a, CLK, 18, 6)) }) },
    head: { z: 0.024, pivot: [500, 334], anim: 20, motion: (a) => {
      const j = Math.min(1, Math.max(0, (a - CLK) / 0.36)), lean = 0.08 * on(a, HOV, 0.25) * (1 - on(a, CLK, 0.2));
      return { y: -48 * Math.sin(Math.PI * j), r: lean + 0.04 * jolt(a, CLK + 0.36, 16, 6), sy: 1 - 0.06 * jolt(a, CLK + 0.36, 18, 6) }; } },
    hearts: { z: 0.032, pivot: [480, 170], motion: (a) => ({ ...popIn(a, CLK + 0.08), y: -14 * Math.sin(a * 1.7) * on(a, CLK + 0.3) }) },
    hand: { z: 0.042, pivot: R_TIP, motion: (a) => { const p = track(R_KEYS, a); return { x: p[0] - R_TIP[0], y: p[1] - R_TIP[1] }; } },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the state machine's inputs: the hover bool flips, the click trigger fires
      const y = h / 2, s = rstate(a), hv = a >= HOV, fire = a >= CLK && a < CLK + 0.3;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#1b1b22', lw: 6 });
      g.text('isHover', 40, y, { size: 30, font: 'mono', weight: 700, color: '#ffffff', align: 'left' });
      g.rect(196, y - 24, 84, 48, 24, { fill: hv ? RV : '#4a4a58', lw: 4, grain: false });
      g.ell(hv ? 256 : 220, y, 17, 17, { fill: '#ffffff', ink: null, grain: false });
      g.text('click', 330, y, { size: 30, font: 'mono', weight: 700, color: '#ffffff', align: 'left' });
      g.ell(450, y, 22, 22, { fill: fire ? '#ffd23f' : '#4a4a58', lw: 4, grain: false });
      g.rect(560, y - 32, 400, 64, 18, { fill: '#2c2c3a', ink: null, grain: false });
      g.text(`state: ${STATES[s]}`, 760, y + 2, { size: 32, font: 'mono', weight: 800, color: GLOW });
    } },
};

// ---------- Theatre.js: a clapperboard. The clapper snaps shut ("Action!"), then the playhead sweeps the ----------
// keyframe tracks and the actor in the viewport hops along exactly as keyed; each key lights as it is passed
const TH = '#d9480f', CLAP = 0.25, PLAY = [0.45, 1.05], TL = [270, 850];
const ph = (a) => ease((a - PLAY[0]) / PLAY[1]);
// the actor is the star of the viewport: big enough to read at thumbnail size, hopping inside its frame
const AX = (p) => 200 + 600 * p, AY = (p) => 404 - 60 * Math.abs(Math.sin(Math.PI * 2 * p));
const KEYS = [[488, [0, 1]], [538, [0, 0.25, 0.5, 0.75, 1]]];
const ACT_PATH = Array.from({ length: 41 }, (_, i) => [AX(i / 40), AY(i / 40)]);
export const theatrejs = {
  title: 'Theatre.js', color: TH, sub: ['a motion design', 'editor for the web'], repo: 'theatre-js/theatre',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.rect(100, 230, 800, 440, 26, { fill: '#2b2d3a', lw: 7 });
    g.rect(100, 230, 800, 50, 14, { fill: '#ffffff', lw: 6 });
    for (let x = 150; x < 880; x += 110) g.shape([[x, 236], [x + 55, 236], [x + 35, 274], [x - 20, 274]], { fill: INK, ink: null, grain: false });
    g.ell(120, 232, 16, 16, { fill: '#9aa5b1', lw: 5 });
    // viewport
    g.rect(140, 296, 720, 160, 16, { fill: '#f5efe2', lw: 5 });
    g.line([[160, 449], [840, 449]], { ink: '#c9bfa8', lw: 3 });
    dashLine(g, ACT_PATH, { ink: '#d8cdb4', lw: 3 }, 10, 12);
    // tracks
    for (const [y] of KEYS) g.line([[TL[0], y], [TL[1], y]], { ink: '#4a4e63', lw: 4 });
    g.text('x', 200, 488, { size: 28, font: 'mono', weight: 700, color: '#c9c9d9' });
    g.text('y', 200, 536, { size: 28, font: 'mono', weight: 700, color: '#c9c9d9' });

    g.sec('keys');           // keyframes light up as the playhead passes them
    const p = ph(a);
    for (const [y, ks] of KEYS) for (const k of ks) { const x = TL[0] + (TL[1] - TL[0]) * k, lit = a >= PLAY[0] && p >= k - 1e-3;
      g.shape([[x, y - 15], [x + 15, y], [x, y + 15], [x - 15, y]], { fill: lit ? '#ffd23f' : '#6b7089', lw: 4, grain: false }); }
    g.sec('playhead');
    g.line([[TL[0], 470], [TL[0], 556]], { ink: '#ff5d73', lw: 5 });
    g.shape([[TL[0] - 15, 458], [TL[0] + 15, 458], [TL[0] + 15, 470], [TL[0], 482], [TL[0] - 15, 470]], { fill: '#ff5d73', lw: 4, grain: false });
    g.sec('actor');
    g.ell(AX(0), AY(0), 40, 40, { fill: '#5cc8ff', lw: 6 });
    face(g, AX(0), AY(0) + 4, 34);
    g.sec('stick');          // the clapper, drawn shut; it starts open and snaps down
    g.rect(100, 172, 800, 58, 12, { fill: '#ffffff', lw: 6 });
    for (let x = 170; x < 860; x += 110) g.shape([[x, 178], [x + 55, 178], [x + 35, 224], [x - 20, 224]], { fill: INK, ink: null, grain: false });
    g.sec('bubble');
    g.shape([[650, 136], [620, 176], [690, 140]], { fill: '#ffffff', lw: 5 });
    g.rect(620, 44, 270, 98, 32, { fill: '#ffffff', lw: 6 });
    g.text('Action!', 755, 95, { size: 46, weight: 800, color: TH });
    g.sec();
  },
  parts: {
    keys: { z: 0.016, pivot: [560, 512], anim: 20, motion: () => ({}) },
    playhead: { z: 0.022, pivot: [TL[0], 512], motion: (a) => ({ x: (TL[1] - TL[0]) * ph(a) }) },
    actor: { z: 0.026, pivot: [AX(0), AY(0) + 40], motion: (a) => { const p = ph(a), land = [0.5, 1].reduce((n, k) => n + jolt(a, PLAY[0] + PLAY[1] * k, 18, 7), 0);
      return { x: AX(p) - AX(0), y: AY(p) - AY(0), r: 0.25 * Math.sin(Math.PI * 4 * p), sy: 1 - 0.1 * land }; } },
    stick: { z: 0.03, pivot: [110, 230], motion: (a) => ({ r: -0.42 * (1 - ease((a - CLAP + 0.08) / 0.08)) + 0.03 * jolt(a, CLAP, 22, 7) }) },
    bubble: { z: 0.036, pivot: [640, 170], motion: (a) => ({ ...popIn(a, CLAP), r: 0.03 * Math.sin(a * 1.3) * on(a, CLAP + 0.3) }) },
  },
  front: { w: 0.6, h: 0.085, dz: 0.07, anim: 20,
    draw(g, w, h, a = 0) {   // the sequence clock and its progress; pause shows while it plays
      const y = h / 2, p = ph(a), playing = a >= PLAY[0] && p < 1;
      g.rect(6, 6, w - 12, h - 12, 32, { fill: '#1e1f29', lw: 6 });
      g.text('sequence.play()', 40, y, { size: 30, font: 'mono', weight: 700, color: '#ffd7a8', align: 'left' });
      g.rect(366, y - 30, 196, 60, 16, { fill: '#2f3242', ink: null, grain: false });
      g.text(`00:${(p * 2).toFixed(2).padStart(5, '0')}`, 464, y + 2, { size: 32, font: 'mono', weight: 800, color: '#ffffff' });
      g.rect(596, y - 12, 270, 24, 12, { fill: '#3a3d50', ink: null, grain: false });
      if (p > 0.08) g.rect(596, y - 12, 270 * p, 24, 12, { fill: '#ff5d73', ink: null, grain: false });
      if (playing) for (const x of [912, 936]) g.rect(x, y - 22, 14, 44, 5, { fill: '#ffd23f', ink: null, grain: false });
      else g.shape([[910, y - 24], [910, y + 24], [950, y]], { fill: '#ffd23f', lw: 4, grain: false });
    } },
};
