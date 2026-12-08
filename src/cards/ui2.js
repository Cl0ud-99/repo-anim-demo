// Theme 'ui', slots 5-8: Material UI, Chakra UI, Ant Design, daisyUI.
// Silhouette cards, like ui3.js: each base is a figure (an origami crane, a desk lamp, a worker ant, a daisy) instead
// of one big rounded panel; sticker() cuts along the figure. UI pieces stay as small rectangles on it.
// Same drawing language as ui.js (frame units, 1000 wide, y down). Original drawings, not brand marks.
// artSpeed 2: each card's key beat lands by artwork 1.5 s (about 0.75 s after the pop).
// The earlier rectangle-based versions are kept in snaps/ui2.batch1-rect.js.
import { INK, ellPts, starPts, arcPts, rotPts } from '../g.js';
import { ease, on, hop, squash, jolt } from '../mo.js';
import { face, pointer, icon, bar } from './kit.js';

const pick = (a, times) => times.reduce((n, t) => n + (a >= t ? 1 : 0), 0);
const tap = (a, t) => on(a, t - 0.06, 0.06) * (1 - on(a, t + 0.06, 0.1));   // a quick press centred on t
const pop = (a, t) => Math.max(0.01, ease((a - t) / 0.18)) * (1 + 0.1 * jolt(a, t + 0.18, 20, 6));

// ---------- Material UI: an origami crane folded from Material paper. Tap the floating button: the ink ripple ----------
// spreads, a snackbar drops in and the crane ducks its head
const MUI = '#1e63d6', MID = '#4f8ff0', PAPER = '#cfe0ff', FOLD = '#163f8f', PINK = '#e8467c', TAP = 0.85;
export const mui = {
  title: 'Material UI', color: MUI, sub: ['React components in', 'Material Design'], repo: 'mui/material-ui',
  w: 0.62, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    g.shape([[400, 450], [230, 130], [520, 420]], { fill: '#9cc2ff', lw: 6 });   // far wing
    g.shape([[590, 460], [870, 240], [650, 490]], { fill: MID, lw: 6 });          // tail
    g.shape([[330, 470], [480, 400], [650, 470], [480, 580]], { fill: MUI, lw: 7 });
    g.line([[480, 404], [480, 466]], { lw: 3, ink: FOLD });
    g.line([[342, 470], [430, 470]], { lw: 3, ink: FOLD }); g.line([[530, 470], [638, 470]], { lw: 3, ink: FOLD });
    face(g, 480, 515, 38);

    g.sec('neck');           // neck and head: one long fold ending in the beak
    g.shape([[360, 480], [130, 250], [180, 250], [410, 455]], { fill: MID, lw: 6 });
    g.shape([[130, 250], [180, 250], [100, 315]], { fill: MID, lw: 6 });
    g.ell(156, 262, 7, 7, { fill: INK, ink: null, grain: false });
    g.sec('wing');           // near wing, flaps slowly
    g.shape([[470, 445], [700, 110], [610, 470]], { fill: PAPER, lw: 6 });
    g.line([[540, 452], [690, 140]], { lw: 3, ink: '#7ea6e6' });
    g.sec('snack');          // the snackbar that answers the tap
    g.rect(290, 30, 440, 76, 16, { fill: '#323a48', lw: 5 });
    g.text('Message archived', 318, 68, { size: 30, weight: 600, align: 'left', color: '#ffffff' });
    g.text('UNDO', 704, 68, { size: 30, weight: 800, align: 'right', color: '#ff9cc0' });
    g.sec('fab');            // floating action button with its ink ripple
    const rp = on(a, TAP, 0.45);
    if (rp > 0 && rp < 1) g.ell(850, 530, 70 + 60 * rp, 70 + 60 * rp, { fill: '#ffd0e0', ink: null, sketch: false });
    g.ell(850, 530, 70, 70, { fill: PINK, lw: 7 });
    icon(g, 'plus', 850, 530, 0.8, '#ffffff', 10);
    g.sec('cursor'); pointer(g, 876, 556, 1.1);
    g.sec();
  },
  parts: {
    neck: { z: 0.012, pivot: [385, 470], delay: 0.1, motion: (a) => ({ r: 0.05 * Math.sin(a * 1.3) * on(a) - 0.08 * jolt(a, TAP + 0.1, 16, 6) }) },
    wing: { z: 0.02, pivot: [540, 455], motion: (a) => ({ r: -0.07 * Math.sin(a * 2.4) * on(a) }) },
    snack: { z: 0.03, pivot: [510, 68], motion: (a) => { const k = on(a, TAP + 0.1, 0.3);
      return { vis: a > TAP + 0.05, y: -70 * (1 - k) + 6 * jolt(a, TAP + 0.4, 18, 6) }; } },
    fab: { z: 0.028, pivot: [850, 530], anim: 12, delay: 0.1, motion: (a) => ({ s: 1 - 0.12 * tap(a, TAP) + 0.08 * jolt(a, TAP + 0.1, 18, 6), y: -6 * Math.sin(a * 1.1) * on(a, 1.4) }) },
    cursor: { z: 0.036, pivot: [876, 556], delay: 0.25, motion: (a) => { const k = on(a, 0.2, 0.5), pr = tap(a, TAP);
      return { x: 70 * (1 - k) + 10 * Math.sin(a * 0.8) * on(a, 1.4), y: 70 * (1 - k) - 10 * pr, s: 1 - 0.1 * pr }; } },
  },
  front: { w: 0.6, h: 0.08, dz: 0.07, anim: 16,
    draw(g, w, h, a = 0) {   // tabs: the indicator slides on to the next tab twice
      g.rect(6, 6, w - 12, h - 12, 26, { fill: MUI, lw: 6 });
      const p = on(a, 0.45, 0.3) + on(a, 1.15, 0.3), cur = Math.round(p);
      ['INBOX', 'STARRED', 'SENT'].forEach((s, i) => g.text(s, 200 + i * 300, h / 2 - 6, { size: 34, weight: 800, spacing: 2, color: i === cur ? '#ffffff' : '#b9cdf5' }));
      g.rect(105 + 300 * p, h - 38, 190, 14, 7, { fill: '#ffd54f', ink: null });
    } },
};

// ---------- Chakra UI: a desk lamp over a profile form. Pull the chain: the lamp goes out, the sun gives way to ----------
// the moon and the form turns dark; then Save toasts
const TEAL = '#2c9c8c', DEEP = '#285e61', PULL = 0.42, DARK_AT = 0.6, SAVED = 1.15;
function sun(g, x, y, r) {
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4;
    g.line([[x + Math.cos(an) * r * 1.3, y + Math.sin(an) * r * 1.3], [x + Math.cos(an) * r * 1.75, y + Math.sin(an) * r * 1.75]], { lw: 6, ink: '#d69e2e' }); }
  g.ell(x, y, r, r, { fill: '#fbd38d', lw: 5 });
}
function moon(g, x, y, r) {
  g.shape([...arcPts(x, y, r, r, Math.PI * 0.35, Math.PI * 1.65, 22), ...arcPts(x + r * 0.45, y - r * 0.1, r * 0.8, r * 0.8, Math.PI * 1.45, Math.PI * 0.55, 16)], { fill: '#e2e8f0', lw: 5 });
}
export const chakra = {
  title: 'Chakra UI', color: TEAL, sub: ['accessible React', 'components, themeable'], repo: 'chakra-ui/chakra-ui',
  w: 0.58, h: 0.48, anim: 12, artSpeed: 2,
  draw(g, w, h, a = 0) {
    const dk = a >= DARK_AT, fg = dk ? '#f7fafc' : '#1a202c', mute = dk ? '#a0aec0' : '#718096';
    // the lamp: weighted base, two arm segments and a joint
    g.ell(190, 655, 130, 38, { fill: DEEP, lw: 7 });
    g.rect(152, 600, 76, 56, 14, { fill: TEAL, lw: 6 });
    bar(g, [190, 612], [262, 360], 26, { fill: TEAL, lw: 6 });
    bar(g, [262, 360], [518, 148], 26, { fill: TEAL, lw: 6 });
    g.ell(262, 360, 24, 24, { fill: DEEP, lw: 5 });
    // the form it lights
    g.rect(380, 390, 540, 290, 28, { fill: dk ? '#1a202c' : '#ffffff', lw: 7 });
    g.text('Profile', 412, 432, { size: 40, weight: 800, align: 'left', color: fg });
    g.text('Name', 414, 476, { size: 26, weight: 600, align: 'left', color: mute });
    g.rect(410, 496, 320, 64, 16, { fill: dk ? '#2d3748' : '#f7fafc', lw: 5 });
    g.text('Sam Lee', 434, 529, { size: 32, weight: 600, align: 'left', color: fg });
    g.rect(410, 590, 170, 68, 20, { fill: TEAL, lw: 6 });
    g.text('Save', 495, 625, { size: 36, weight: 800, color: '#ffffff' });

    g.sec('head');           // shade and bulb: lit (with rays) until the chain is pulled
    if (!dk) for (let i = 0; i < 5; i++) { const an = Math.PI * (0.25 + i * 0.125);
      g.line([[520 + Math.cos(an) * 70, 290 + Math.sin(an) * 70], [520 + Math.cos(an) * 104, 290 + Math.sin(an) * 104]], { lw: 6, ink: '#ecc94b' }); }
    g.ell(520, 285, 42, 34, { fill: dk ? '#718096' : '#fefcbf', lw: 5 });
    g.shape([[478, 140], [560, 140], [640, 275], [400, 275]], { fill: TEAL, lw: 7 });
    g.ell(518, 140, 28, 15, { fill: DEEP, lw: 5 });
    g.sec('chain');
    g.line([[612, 272], [612, 342]], { lw: 3 });
    g.ell(612, 352, 12, 12, { fill: '#d69e2e', lw: 4 });
    g.sec('sun'); sun(g, 850, 150, 40);
    g.sec('sky');            // night: the moon and a few stars
    moon(g, 850, 150, 50);
    for (const [x, y, r] of [[760, 80, 18], [930, 250, 14], [745, 235, 12]]) g.shape(starPts(x, y, r, r * 0.45, 4), { fill: '#faf089', lw: 4 });
    g.sec('avatar');
    g.ell(830, 480, 58, 58, { fill: dk ? '#4fd1c5' : '#b2f5ea', lw: 6 });
    face(g, 830, 486, 48);
    g.sec('toast');
    g.rect(640, 594, 252, 72, 22, { fill: '#38a169', lw: 6 });
    g.ell(688, 630, 22, 22, { fill: '#ffffff', ink: null });
    g.line([[676, 630], [685, 640], [700, 621]], { lw: 5, ink: '#276749' });
    g.text('Saved!', 722, 631, { size: 36, weight: 800, align: 'left', color: '#ffffff' });
    g.sec('cursor'); pointer(g, 616, 362, 1.05);
    g.sec();
  },
  parts: {
    head: { z: 0.016, pivot: [518, 140], anim: 12, motion: (a) => ({ r: 0.04 * Math.sin(a * 1.1) * on(a) + 0.05 * jolt(a, PULL, 18, 6) }) },
    chain: { z: 0.02, pivot: [612, 272], motion: (a) => ({ y: 22 * tap(a, PULL), r: 0.05 * Math.sin(a * 2) * on(a) }) },
    sun: { z: 0.024, pivot: [850, 150], motion: (a) => ({ vis: a < DARK_AT, r: 0.3 * a }) },
    sky: { z: 0.024, pivot: [850, 150], delay: 0.05, motion: (a) => ({ vis: a >= DARK_AT, s: pop(a, DARK_AT), r: 0.04 * Math.sin(a * 1.2) }) },
    avatar: { z: 0.022, pivot: [830, 538], anim: 12, motion: (a) => { const k = on(a), b = hop(a, 1.6); return { y: -12 * b * k, ...squash(b, k, 0.08) }; } },
    toast: { z: 0.034, pivot: [766, 630], motion: (a) => ({ vis: a > SAVED, s: pop(a, SAVED) }) },
    cursor: { z: 0.038, pivot: [616, 362], delay: 0.25, motion: (a) => {   // pull the chain, then travel down to Save
      const k = on(a, 0.05, 0.3), mv = on(a, 0.7, 0.35), pr = tap(a, 1.1);
      return { x: 110 * (1 - k) - 121 * mv, y: 80 * (1 - k) + 22 * tap(a, PULL) + 263 * mv - 8 * pr, s: 1 - 0.1 * pr }; } },
  },
  front: { w: 0.56, h: 0.08, dz: 0.065, anim: 16,
    draw(g, w, h, a = 0) {   // useColorMode(): the pill flips to dark, plus the brand colour scale
      const dk = a >= DARK_AT, y = h / 2;
      g.rect(6, 6, w - 12, h - 12, 30, { fill: dk ? '#1a202c' : '#e6fffa', lw: 6 });
      g.text('useColorMode()', 46, y + 2, { size: 34, font: 'mono', weight: 700, align: 'left', color: dk ? '#81e6d9' : '#234e52' });
      ['light', 'dark'].forEach((s, i) => { const sel = (i === 1) === dk;
        g.rect(410 + i * 150, y - 30, 136, 60, 30, { fill: sel ? TEAL : (dk ? '#2d3748' : '#ffffff'), ink: null });
        g.text(s, 478 + i * 150, y + 2, { size: 30, weight: 800, color: sel ? '#ffffff' : (dk ? '#a0aec0' : '#4a5568') }); });
      ['#b2f5ea', '#81e6d9', '#4fd1c5', '#38b2ac', '#2c7a7b'].forEach((c, i) => g.rect(735 + i * 46, y - 20, 38, 40, 10, { fill: c, ink: null }));
    } },
};

// ---------- Ant Design: a worker ant carries the data table on its back. Click the Tasks header and the rows ----------
// re-sort; a progress balloon tied to its antenna fills to 74 %
const ANT = '#c92a4e', ANT2 = '#a61e3f', SORT = 0.55;
const ROWS = [['Ada', 12, '#52c41a', 'done'], ['Ben', 31, '#1677ff', 'open'], ['Cy', 7, '#faad14', 'todo'], ['Dee', 24, '#eb2f96', 'open']];
const RANK = [2, 0, 3, 1];   // row positions once sorted by tasks, descending: Ben, Dee, Ada, Cy
const TAG = { done: '#d9f7be', open: '#d6e4ff', todo: '#fff1b8' };
export const antd = {
  title: 'Ant Design', color: ANT, sub: ['an enterprise-grade', 'React UI library'], repo: 'ant-design/ant-design',
  w: 0.64, h: 0.5, artSpeed: 2,
  draw(g, w, h, a = 0) {
    for (const [x0, x1, x2] of [[200, 150, 110], [300, 300, 280], [440, 470, 520]]) {
      g.line([[x0, 520], [x1, 600], [x2, 646]], { lw: 7 }); g.ell(x2, 650, 18, 9, { fill: ANT2, lw: 4 }); }
    g.ell(250, 470, 170, 115, { fill: ANT, lw: 7 });   // abdomen
    g.ell(470, 482, 72, 58, { fill: ANT, lw: 7 });     // thorax
    // the tray of data it carries
    g.rect(60, 60, 500, 320, 24, { fill: '#ffffff', lw: 7 });
    g.rect(78, 78, 464, 58, 14, { fill: '#f0f2f5', lw: 5 });
    g.text('Name', 100, 108, { size: 28, weight: 800, align: 'left' });
    g.text('Tasks', 200, 108, { size: 28, weight: 800, align: 'left' });
    g.text('Status', 430, 108, { size: 28, weight: 800, align: 'left' });

    g.sec('rows');           // the rows slide into descending order once Tasks is clicked
    const p = on(a, SORT, 0.5);
    ROWS.forEach(([n, t, c, st], i) => {
      const y = 168 + 54 * (i + (RANK[i] - i) * p);
      g.rect(78, y - 23, 464, 46, 10, { fill: '#ffffff', lw: 4 });
      g.text(n, 100, y + 1, { size: 26, weight: 700, align: 'left' });
      g.rect(200, y - 9, t * 5, 18, 9, { fill: c, ink: null });
      g.text(String(t), 370, y + 1, { size: 26, font: 'mono', weight: 700, align: 'left' });
      g.rect(430, y - 17, 96, 34, 17, { fill: TAG[st], lw: 4 });
      g.text(st, 478, y + 1, { size: 20, weight: 700 });
    });
    g.sec('sorter');
    const down = a >= SORT;
    g.shape([[300, 102], [312, 88], [324, 102]], { fill: '#bfbfbf', ink: null });
    g.shape([[300, 114], [312, 128], [324, 114]], { fill: down ? ANT : '#bfbfbf', ink: null });
    g.sec('head');           // head, antennae and mandibles
    for (const s of [-1, 1]) g.line([[650 + s * 30, 365], [650 + s * 50, 290], [650 + s * 85, 270]], { lw: 6 });
    g.ell(650, 450, 95, 90, { fill: ANT, lw: 7 });
    face(g, 650, 460, 78);
    g.shape([[600, 528], [586, 566], [626, 544]], { fill: ANT2, lw: 4 });
    g.shape([[700, 528], [714, 566], [674, 544]], { fill: ANT2, lw: 4 });
    g.sec('stat');           // a progress balloon tied to the right antenna
    const q = on(a, 0.2, 1.1);
    g.line([[735, 270], [770, 300], [820, 268], [845, 250]], { lw: 3 });
    g.ell(860, 165, 88, 88, { fill: '#fff0f6', lw: 6 });
    g.ell(860, 165, 54, 54, { fill: null, ink: '#ffd6e7', lw: 14, grain: false });
    if (q > 0.01) g.line(arcPts(860, 165, 54, 54, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.74 * q, Math.max(4, Math.round(40 * q))), { lw: 14, ink: ANT });
    g.text(`${Math.round(74 * q)}%`, 860, 167, { size: 34, weight: 800 });
    g.sec('cursor'); pointer(g, 312, 118, 1.05);
    g.sec();
  },
  parts: {
    rows: { z: 0.016, pivot: [310, 250], anim: 16, motion: (a) => ({ y: -4 * jolt(a, SORT + 0.5, 18, 6) }) },
    sorter: { z: 0.024, pivot: [312, 108], anim: 16, motion: (a) => ({ s: 1 + 0.25 * jolt(a, SORT, 22, 7) }) },
    head: { z: 0.014, pivot: [600, 500], delay: 0.1, motion: (a) => { const k = on(a); return { y: -6 * hop(a, 2.4) * k, r: 0.04 * Math.sin(a * 1.5) * k }; } },
    stat: { z: 0.026, pivot: [735, 270], anim: 16, delay: 0.2, motion: (a) => ({ r: 0.06 * Math.sin(a * 1.1) * on(a), s: 1 + 0.06 * jolt(a, 1.3, 18, 6) }) },
    cursor: { z: 0.036, pivot: [312, 118], delay: 0.25, motion: (a) => { const k = on(a, 0.05, 0.3), pr = tap(a, SORT - 0.06);
      return { x: 140 * (1 - k) + 10 * Math.sin(a * 0.9) * on(a, 1.2), y: 120 * (1 - k) - 8 * pr, s: 1 - 0.1 * pr }; } },
  },
  front: { w: 0.6, h: 0.08, dz: 0.07, anim: 16,
    draw(g, w, h, a = 0) {   // pagination: the current page steps 1 -> 2 -> 3
      g.rect(6, 6, w - 12, h - 12, 26, { fill: '#ffffff', lw: 6 });
      const y = h / 2, cur = pick(a, [0.7, 1.3]);
      g.text('48 items', 46, y + 2, { size: 32, weight: 700, align: 'left', color: '#595959' });
      ['<', '1', '2', '3', '4', '>'].forEach((s, i) => { const x = 360 + i * 98, sel = i === cur + 1;
        g.rect(x - 36, y - 36, 72, 72, 14, { fill: sel ? ANT : '#ffffff', lw: 5 });
        g.text(s, x, y + 2, { size: 34, weight: 800, color: sel ? '#ffffff' : '#262626' }); });
    } },
};

// ---------- daisyUI: a daisy. Pick a theme and the petals and the component chips on the leaves restyle ----------
// cupcake -> retro -> synthwave; the flower turns a step at each switch
const THEMES = [
  { name: 'cupcake', bg: '#faf7f5', card: '#ffffff', pri: '#65c3c8', sec: '#ef9fbc', acc: '#eeaf3a', ink: '#291334' },
  { name: 'retro', bg: '#ece3ca', card: '#f6efda', pri: '#ef9995', sec: '#a4cbb4', acc: '#dc8850', ink: '#282425' },
  { name: 'synthwave', bg: '#1a103d', card: '#2d1b69', pri: '#e779c1', sec: '#58c7f3', acc: '#f3cc30', ink: '#f9f7fd' },
];
const SWITCH = [0.6, 1.25], DK = '#1f1630';
const themeAt = (a) => THEMES[pick(a, SWITCH)];
export const daisyui = {
  title: 'daisyUI', color: '#d48a00', sub: ['ready-made component', 'classes for Tailwind'], repo: 'saadeghi/daisyui',
  w: 0.6, h: 0.46, anim: 12, artSpeed: 2,
  draw(g, w, h, a = 0) {
    const T = themeAt(a);
    bar(g, [560, 360], [570, 700], 30, { fill: '#4caf50', lw: 6 });   // stem
    g.shape(rotPts(ellPts(390, 560, 160, 58, 36), 390, 560, 0.35), { fill: '#69c46b', lw: 6 });
    g.shape(rotPts(ellPts(740, 520, 160, 58, 36), 740, 520, -0.35), { fill: '#69c46b', lw: 6 });
    g.line([[250, 510], [540, 612]], { lw: 3, ink: '#3d8b40' }); g.line([[590, 572], [890, 466]], { lw: 3, ink: '#3d8b40' });
    // component chips sitting on the leaves
    g.rect(290, 528, 190, 64, 22, { fill: T.pri, lw: 6 }); g.text('Button', 385, 561, { size: 32, weight: 800, color: DK });
    g.rect(650, 492, 112, 50, 25, { fill: T.acc, lw: 5 }); g.text('NEW', 706, 518, { size: 26, weight: 800, color: DK });
    g.rect(774, 470, 100, 50, 25, { fill: T.pri, lw: 5 }); g.ell(848, 495, 18, 18, { fill: '#ffffff', lw: 4 });

    g.sec('daisy');          // the flower head: petals take the theme colours and turn a step at each switch
    const turn = 0.5 * (on(a, SWITCH[0], 0.3) + on(a, SWITCH[1], 0.3));
    for (let i = 0; i < 12; i++) { const an = turn + i * Math.PI / 6, px = 560 + Math.cos(an) * 140, py = 250 + Math.sin(an) * 140;
      g.shape(rotPts(ellPts(px, py, 40, 80, 24), px, py, an - Math.PI / 2), { fill: [T.pri, T.sec, T.acc][i % 3], lw: 5 }); }
    g.ell(560, 250, 66, 66, { fill: '#ffd43b', lw: 6 });
    face(g, 560, 256, 56);
    g.sec('picker');         // the theme dropdown
    g.rect(30, 40, 320, 82, 22, { fill: T.card, lw: 6 });
    g.text(`theme: ${T.name}`, 52, 81, { size: 24, font: 'mono', weight: 700, align: 'left', color: T.ink });
    g.line([[296, 72], [310, 88], [324, 72]], { lw: 5, ink: T.ink });
    g.sec('cursor'); pointer(g, 318, 84, 1.05);
    g.sec();
  },
  parts: {
    daisy: { z: 0.02, pivot: [560, 250], anim: 12, delay: 0.1, motion: (a) => { const k = on(a), b = hop(a, 1.8);
      return { y: -10 * b * k, r: 0.08 * Math.sin(a * 0.9) * k }; } },
    picker: { z: 0.026, pivot: [190, 81], anim: 12, motion: (a) => ({ s: 1 + 0.06 * (jolt(a, SWITCH[0], 20, 7) + jolt(a, SWITCH[1], 20, 7)) }) },
    cursor: { z: 0.036, pivot: [318, 84], delay: 0.25, motion: (a) => { const k = on(a, 0.05, 0.3), pr = tap(a, SWITCH[0] - 0.06) + tap(a, SWITCH[1] - 0.06);
      return { x: 130 * (1 - k) + 8 * Math.sin(a * 0.9) * on(a, 1.4), y: 110 * (1 - k) - 8 * pr, s: 1 - 0.1 * pr }; } },
  },
  front: { w: 0.58, h: 0.08, dz: 0.07, anim: 12,
    draw(g, w, h, a = 0) {   // the component classes, coloured by the current theme
      const T = themeAt(a), y = h / 2; let x = 40;
      g.rect(6, 6, w - 12, h - 12, 30, { fill: T.bg, lw: 6 });
      ['btn', 'badge', 'card', 'toggle', 'rating'].forEach((s, i) => { const wd = s.length * 19 + 40;
        g.rect(x, y - 30, wd, 60, 30, { fill: [T.pri, T.sec, T.acc][i % 3], ink: null });
        g.text(s, x + wd / 2, y + 2, { size: 32, font: 'mono', weight: 700, color: DK }); x += wd + 16; });
      g.text(T.name, 960, y + 2, { size: 32, weight: 800, align: 'right', color: T.ink });
    } },
};
