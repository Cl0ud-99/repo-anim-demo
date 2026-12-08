// Theme 'ui', slots 9-11: Headless UI, Mantine, Heroicons.
// Silhouette cards: the base of each card is a figure (a tailor's dress form, a fold-out pocket knife, a caped
// hero) instead of one big rounded panel. sticker() cuts along whatever is drawn, so the figure's outline becomes
// the card's outline. Rectangles stay for the UI pieces themselves (buttons, menus, chips) and are kept small.
// Same drawing language as ui.js (frame units, 1000 wide, y down). Original drawings, not brand marks.
// artSpeed 2, as in ui2.js: each card's key beat lands by artwork 1.5 s.
import { INK, starPts, arcPts, rectPts } from '../g.js';
import { ease, on, jolt } from '../mo.js';
import { face, icon } from './kit.js';

const pick = (a, times) => times.reduce((n, t) => n + (a >= t ? 1 : 0), 0);
const pops = (a, times, f = 20, d = 6) => times.reduce((n, t) => n + jolt(a, t, f, d), 0);

// ---------- Headless UI: a headless dress form. The Options button starts as bare HTML, the classes land, ----------
// the menu drops open and the arrow keys walk it
const HL = '#6366f1', MUSLIN = '#efe4cf', SEAM = '#b9a98c', STYLE = 0.45, OPEN = 0.8, STEPS = [1.0, 1.25, 1.5], ENTER = 1.85;
const FORM = [[262, 122], [338, 122], [356, 150], [440, 172], [482, 214], [472, 300], [432, 380], [412, 432], [444, 500], [472, 560], [462, 604],
  [300, 624], [138, 604], [128, 560], [156, 500], [188, 432], [168, 380], [128, 300], [118, 214], [160, 172], [244, 150]];
const TAPE = [[236, 146], [258, 150], [214, 420], [192, 416]];
export const headlessui = {
  title: 'Headless UI', color: HL, sub: ['fully unstyled,', 'accessible widgets'], repo: 'tailwindlabs/headlessui',
  w: 0.58, h: 0.48, artSpeed: 2,
  draw(g, w, h, a = 0) {
    // stand: three feet, pole and collar
    for (const x1 of [170, 300, 430]) { g.line([[300, 744], [x1, 798]], { lw: 8 }); g.ell(x1, 800, 20, 11, { fill: '#5c534a', lw: 4 }); }
    g.rect(288, 596, 24, 152, 10, { fill: '#8a7d6d', lw: 6 });
    g.rect(262, 722, 76, 28, 10, { fill: '#5c534a', lw: 5 });
    // neck post and knob: the form has no head, which is the joke
    g.rect(272, 96, 56, 50, 12, { fill: MUSLIN, lw: 6 });
    g.ell(300, 88, 50, 22, { fill: '#8a7d6d', lw: 6 });
    g.shape(FORM, { fill: MUSLIN, lw: 7 });
    g.line([[300, 152], [300, 612]], { lw: 3, ink: SEAM });
    for (const s of [-1, 1]) g.line([[300 + s * 90, 196], [300 + s * 72, 420], [300 + s * 95, 600]], { lw: 3, ink: SEAM });
    // tape measure hanging from the neck
    for (const s of [-1, 1]) {
      const X = (x) => (s < 0 ? x : 600 - x);
      g.shape(TAPE.map(([x, y]) => [X(x), y]), { fill: '#f6c945', lw: 4 });
      for (let i = 1; i < 10; i++) { const t = i / 10, x = X(247 - 44 * t), y = 148 + 270 * t; g.line([[x - 8, y], [x + 6, y + 1]], { lw: 3 }); }
    }

    g.sec('switch');         // a Switch pinned on the chest flips on
    const sw = on(a, 0.6, 0.2);
    g.rect(240, 268, 120, 60, 30, { fill: sw > 0.5 ? HL : '#d6d3d1', lw: 5 });
    g.ell(270 + 60 * sw, 298, 22, 22, { fill: '#ffffff', lw: 4 });
    g.text('<Switch>', 300, 362, { size: 26, font: 'mono', weight: 700, color: '#6b5f50' });
    g.sec('tag');            // the hang tag swaps 'unstyled' for 'styled' when the classes land
    const st = a >= STYLE;
    g.line([[150, 528], [172, 522]], { lw: 3 });
    g.shape([[10, 500], [124, 500], [152, 530], [124, 560], [10, 560]], { fill: st ? HL : '#ffffff', lw: 5 });
    g.ell(132, 530, 7, 7, { fill: MUSLIN, lw: 3 });
    g.text(st ? 'styled' : 'unstyled', 66, 531, { size: 22, weight: 800, color: st ? '#ffffff' : '#6b5f50' });
    g.sec('btn');            // the Options button: bare HTML until the classes land, then indigo and rounded
    if (st) { g.rect(470, 150, 290, 84, 22, { fill: HL, lw: 6 }); g.text('Options', 592, 193, { size: 38, weight: 800, color: '#ffffff' }); }
    else { g.rect(470, 150, 290, 84, 4, { fill: '#ffffff', lw: 4 }); g.text('Options', 592, 193, { size: 38, weight: 400, font: 'Georgia, serif', color: INK }); }
    g.line([[700, 184], [714, 200], [728, 184]], { lw: 5, ink: st ? '#ffffff' : INK });
    g.line([[492, 170], [464, 198]], { lw: 4, ink: '#868e96' });   // pinned to the form's shoulder
    g.ell(494, 168, 12, 12, { fill: '#e5484d', lw: 4 });
    const sp = on(a, STYLE, 0.35);
    if (sp > 0 && sp < 1) for (let i = 0; i < 6; i++) { const an = 0.3 + i * Math.PI / 3, r = 110 + 30 * sp;
      g.shape(starPts(615 + Math.cos(an) * r * 1.3, 192 + Math.sin(an) * r * 0.6, 6 + 18 * (1 - sp), 3 + 7 * (1 - sp), 4), { fill: '#facc15', ink: null, sketch: false }); }
    g.sec('menu');           // Menu.Items: drops open, the arrow keys walk the active item down, Enter picks it
    const act = pick(a, STEPS);
    g.rect(470, 252, 320, 300, 20, { fill: '#ffffff', lw: 6 });
    ['Edit', 'Duplicate', 'Share', 'Archive'].forEach((s, i) => { const y = 296 + i * 70, hot = i === act;
      if (hot) g.rect(486, y - 29, 288, 58, 14, { fill: HL, ink: null });
      g.text(s, 514, y + 1, { size: 34, weight: 700, align: 'left', color: hot ? '#ffffff' : '#3f3f46' });
      if (hot && a >= ENTER) icon(g, 'check', 738, y, 0.36, '#ffffff', 5);
    });
    g.sec();
  },
  parts: {
    switch: { z: 0.012, pivot: [300, 298], anim: 12, motion: (a) => ({ s: 1 + 0.1 * jolt(a, 0.62, 20, 7) }) },
    tag: { z: 0.016, pivot: [160, 528], anim: 12, delay: 0.12, motion: (a) => ({ r: 0.1 * Math.sin(a * 1.3) * on(a) + 0.2 * jolt(a, STYLE, 14, 5) }) },
    btn: { z: 0.024, pivot: [615, 192], anim: 12, motion: (a) => ({ s: 1 + 0.1 * jolt(a, STYLE, 20, 6), r: 0.02 * Math.sin(a * 0.9) * on(a, 1.2) }) },
    menu: { z: 0.03, pivot: [630, 252], anim: 12, delay: 0.05, motion: (a) => { const k = ease((a - OPEN) / 0.2);
      return { vis: a > OPEN, y: -30 * (1 - k), s: 0.92 + 0.08 * k + 0.03 * jolt(a, ENTER, 20, 6) }; } },
  },
  front: { w: 0.56, h: 0.08, dz: 0.065, anim: 16,
    draw(g, w, h, a = 0) {   // keyboard first: the down key is pressed for each step, then Enter
      const y = h / 2, down = STEPS.some((t) => Math.abs(a - t) < 0.09), ent = Math.abs(a - ENTER) < 0.1;
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#eef2ff', lw: 6 });
      g.text('<Menu.Items>', 46, y + 2, { size: 34, font: 'mono', weight: 700, align: 'left', color: '#4338ca' });
      [['up', 520, 90], ['down', 622, 90], ['Enter', 748, 136], ['Esc', 872, 90]].forEach(([k, x, kw]) => {
        const p = (k === 'down' && down) || (k === 'Enter' && ent), dy = p ? 5 : 0;
        g.rect(x - kw / 2, y - 38 + dy, kw, 76, 14, { fill: p ? '#c7d2fe' : '#ffffff', lw: 5 });
        if (k === 'up' || k === 'down') { const s = k === 'up' ? -1 : 1;
          g.shape([[x - 16, y + dy - 8 * s], [x + 16, y + dy - 8 * s], [x, y + dy + 12 * s]], { fill: INK, ink: null }); }
        else g.text(k, x, y + 2 + dy, { size: 30, weight: 800 });
      });
    } },
};

// ---------- Mantine: a pocket knife of components. Four tools fold out one after another (a slider, a switch, ----------
// colour swatches, a hook for the hooks), then a notification slides in
const MT = '#228be6', STEEL = '#e9ecef', OPENS = [0.15, 0.3, 0.45, 0.6], NOTE = 1.0, D = Math.PI / 180;
const RL = [265, 526], RR = [735, 526];   // rivets sit high enough that the front strip does not cover the handle
const RS = -1;  // main.js: a part's r is clockwise on screen; a tool drawn open at an goes shut by turning back toward the handle
// open angle in degrees (frame sense, as drawn) -> folded shut before t, swings open with a small overshoot
const fold = (a, t, deg) => ({ r: RS * (deg * D * (1 - on(a, t, 0.3)) - Math.sign(deg) * 0.08 * jolt(a, t + 0.3, 16, 6)) });
// a tool drawn open at angle an (radians, frame coords, y down) around its rivet; fn draws its face in tool coords
function tool(g, [cx, cy], an, len, fn, blade = true) {
  const co = Math.cos(an), si = Math.sin(an);
  const T = (x, y) => [cx + x * co - y * si, cy + x * si + y * co], P = (pts) => pts.map(([x, y]) => T(x, y));
  if (blade) g.shape(P([[-40, -34], [len - 56, -34], [len, 0], [len - 56, 34], [-40, 34]]), { fill: STEEL, lw: 6 });
  fn(T, P);
  g.ell(cx, cy, 20, 20, { fill: '#adb5bd', lw: 5 });
}
export const mantine = {
  title: 'Mantine', color: MT, sub: ['100+ React components', 'and handy hooks'], repo: 'mantinedev/mantine',
  w: 0.62, h: 0.46, artSpeed: 2,
  draw(g, w, h, a = 0) {
    // the knife handle is a character
    g.rect(180, 456, 640, 140, 70, { fill: MT, lw: 7 });
    g.rect(230, 476, 540, 16, 8, { fill: '#74c0fc', ink: null, sketch: false });
    face(g, 500, 530, 54);
    g.text('100+', 365, 536, { size: 40, weight: 800, color: '#ffffff' });
    g.text('hooks', 635, 536, { size: 36, weight: 800, color: '#ffffff' });
    for (const [x, y] of [RL, RR]) g.ell(x, y, 22, 22, { fill: '#1971c2', lw: 5 });

    g.sec('t1');             // Slider: the thumb glides once the blade is out
    tool(g, RL, -125 * D, 420, (T, P) => { const pos = 150 + 170 * on(a, 0.5, 0.4) * (0.6 + 0.4 * Math.sin(a * 1.6));
      g.line(P([[130, 0], [340, 0]]), { lw: 10, ink: '#ced4da' });
      g.line(P([[130, 0], [pos, 0]]), { lw: 10, ink: MT });
      g.ell(...T(pos, 0), 20, 20, { fill: '#ffffff', lw: 5 }); });
    g.sec('t2');             // Switch: flips on
    tool(g, RL, -95 * D, 420, (T, P) => { const sw = on(a, 0.9, 0.2);
      g.shape(P(rectPts(240, -27, 120, 54, 27)), { fill: sw > 0.5 ? MT : '#ced4da', lw: 5 });
      g.ell(...T(267 + 66 * sw, 0), 21, 21, { fill: '#ffffff', lw: 4 }); });
    g.sec('t3');             // ColorSwatch: the selection ring hops along
    tool(g, RR, -85 * D, 420, (T) => { const sel = pick(a, [1.0, 1.3, 1.6]) % 4;
      ['#fa5252', '#fab005', '#40c057', '#7950f2'].forEach((c, i) => g.ell(...T(140 + i * 62, 0), 22, 22, { fill: c, lw: 4 }));
      g.ell(...T(140 + sel * 62, 0), 31, 31, { fill: null, ink: INK, lw: 5, grain: false }); });
    g.sec('t4');             // a real hook, for the hooks
    tool(g, RR, -55 * D, 0, (T, P) => {
      g.shape(P([[-40, -24], [270, -24], [270, 24], [-40, 24]]), { fill: STEEL, lw: 6 });
      const hk = P(arcPts(270, 62, 62, 62, -Math.PI / 2, Math.PI * 0.85, 22));
      g.line(hk, { lw: 22, ink: INK }); g.line(hk, { lw: 14, ink: STEEL });
      g.shape(P([[200, 96], [212, 62], [230, 90]]), { fill: STEEL, lw: 5 });
      g.text('useHover()', ...T(120, 2), { size: 28, font: 'mono', weight: 700, rot: -55 * D, color: '#495057' });
    }, false);
    g.sec('note');           // a notification slides in once all four tools are out
    g.rect(330, 56, 340, 112, 20, { fill: '#ffffff', lw: 6 });
    g.rect(348, 74, 12, 76, 6, { fill: MT, ink: null });
    g.ell(404, 112, 26, 26, { fill: MT, lw: 4 }); icon(g, 'check', 404, 112, 0.34, '#ffffff', 4);
    g.text('Saved', 446, 96, { size: 34, weight: 800, align: 'left' });
    g.text('all tools ready', 446, 136, { size: 24, weight: 600, align: 'left', color: '#868e96' });
    g.sec();
  },
  parts: {
    t1: { z: 0.014, pivot: RL, anim: 12, motion: (a) => fold(a, OPENS[0], -125) },
    t2: { z: 0.018, pivot: RL, anim: 12, motion: (a) => fold(a, OPENS[1], -95) },
    t3: { z: 0.022, pivot: RR, anim: 12, motion: (a) => fold(a, OPENS[2], 95) },
    t4: { z: 0.026, pivot: RR, motion: (a) => fold(a, OPENS[3], 125) },
    note: { z: 0.03, pivot: [500, 56], motion: (a) => { const k = ease((a - NOTE) / 0.2);
      return { vis: a > NOTE, y: -40 * (1 - k) + 4 * Math.sin(a * 1.2) * on(a, NOTE + 0.4) }; } },
  },
  front: { w: 0.6, h: 0.08, dz: 0.07, anim: 16,
    draw(g, w, h, a = 0) {   // the hooks row: the highlight steps along as each hook is used
      const y = h / 2, cur = pick(a, [0.7, 1.2, 1.7]) % 3; let x = 176;
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#e7f5ff', lw: 6 });
      g.text('hooks', 46, y + 2, { size: 34, weight: 800, align: 'left', color: '#1864ab' });
      ['useToggle()', 'useHover()', 'useDisclosure()'].forEach((s, i) => { const wd = s.length * 18 + 36, sel = i === cur;
        g.rect(x, y - 30, wd, 60, 30, { fill: sel ? MT : '#ffffff', lw: 4 });
        g.text(s, x + wd / 2, y + 2, { size: 30, font: 'mono', weight: 700, color: sel ? '#ffffff' : '#1864ab' }); x += wd + 16; });
    } },
};

// ---------- Heroicons: a caped hero wears the icon on the chest; it cycles outline -> solid -> mini -> micro ----------
const HERO = '#e11d48', SUIT = '#2563eb', CAPE = '#f43f5e', GOLD = '#facc15', SKIN = '#ffd7b5', SW_H = [0.5, 0.95, 1.4], MIT = 1.1;
const STYLES = [['home', 0.72, null], ['heart', 0.72, CAPE], ['star', 0.58, SUIT], ['check', 0.44, null]];
const FANS = [['search', 742, 300, 0], ['mail', 846, 470, 1.7], ['user', 742, 640, 3.4]];
const ARM = [[342, 310], [262, 420], [250, 462], [336, 578], [364, 548], [298, 456], [352, 380]];
export const heroicons = {
  title: 'Heroicons', color: HERO, sub: ['hand-crafted SVG', 'icons, MIT licensed'], repo: 'tailwindlabs/heroicons',
  w: 0.56, h: 0.5, anim: 12, artSpeed: 2,
  draw(g, w, h, a = 0) {
    // cape: the hem ripples and the trailing edge sways (the main layer redraws at 12 fps)
    const hem = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10;
      hem.push([672 - 500 * t + 14 * Math.sin(a * 2.6) * (1 - t), 812 + 20 * Math.sin(t * 7 + a * 4.5) * (0.3 + 0.7 * (1 - t))]); }
    g.shape([[340, 300], [500, 300], [600, 470], ...hem, [250, 470]], { fill: CAPE, lw: 7 });
    for (const x of [352, 426]) g.rect(x, 600, 62, 220, 24, { fill: SUIT, lw: 6 });
    for (const x of [338, 412]) g.rect(x, 788, 90, 72, 22, { fill: GOLD, lw: 6 });
    g.shape([[336, 296], [504, 296], [528, 420], [496, 618], [344, 618], [312, 420]], { fill: SUIT, lw: 7 });
    g.rect(338, 560, 164, 38, 12, { fill: GOLD, lw: 5 });
    g.rect(404, 562, 32, 34, 6, { fill: '#eab308', lw: 4 });
    for (const s of [0, 1]) { const M = ([x, y]) => [s ? 840 - x : x, y];
      g.shape(ARM.map(M), { fill: SUIT, lw: 6 }); g.ell(...M([348, 566]), 28, 28, { fill: GOLD, lw: 5 }); }
    g.rect(396, 262, 48, 44, 10, { fill: SKIN, lw: 5 });
    g.ell(420, 206, 78, 80, { fill: SKIN, lw: 7 });
    g.shape([...arcPts(420, 204, 82, 84, Math.PI * 1.02, Math.PI * 1.98, 18), [482, 168], [456, 156], [432, 174], [406, 154], [380, 170], [356, 190]], { fill: '#2a2420', lw: 5 });
    g.rect(356, 182, 128, 42, 21, { fill: SUIT, lw: 5 });
    face(g, 420, 212, 70);

    g.sec('emblem');         // the chest icon changes style at each beat (matches the chips on the front strip)
    const [k, s, fill] = STYLES[Math.min(3, pick(a, SW_H))];
    g.shape([[356, 350], [484, 350], [492, 410], [420, 488], [348, 410]], { fill: GOLD, lw: 6 });
    icon(g, k, 420, 408, s, SUIT, 6, fill);
    FANS.forEach(([kind, x, y], i) => { g.sec(`fan${i}`); g.ell(x, y, 58, 58, { fill: '#ffffff', lw: 6 }); icon(g, kind, x, y, 0.62, SUIT, 5); });
    g.sec('mit');            // speech bubble: MIT licensed
    g.shape([[588, 150], [522, 184], [612, 162]], { fill: '#ffffff', lw: 5 });
    g.ell(660, 112, 108, 58, { fill: '#ffffff', lw: 6 });
    g.text('MIT', 636, 114, { size: 46, weight: 800, color: HERO });
    icon(g, 'check', 712, 112, 0.4, '#16a34a', 6);
    g.sec();
  },
  parts: {
    emblem: { z: 0.018, pivot: [420, 420], anim: 12, motion: (a) => ({ s: 1 + 0.16 * pops(a, SW_H) }) },
    ...Object.fromEntries(FANS.map(([, x, y, ph], i) => [`fan${i}`, { z: 0.024 + 0.003 * i, pivot: [x, y], delay: 0.12 + 0.06 * i,
      motion: (a) => { const k = on(a); return { y: -12 * Math.sin(a * 1.3 + ph) * k, r: 0.06 * Math.sin(a * 0.9 + ph) * k }; } }])),
    mit: { z: 0.032, pivot: [560, 170], motion: (a) => { const k = ease((a - MIT) / 0.18);
      return { vis: a > MIT, s: Math.max(0.01, k) * (1 + 0.1 * jolt(a, MIT + 0.18, 20, 6)) }; } },
  },
  front: { w: 0.56, h: 0.08, dz: 0.065, anim: 12,
    draw(g, w, h, a = 0) {   // the four variants; the chip in use lights up in step with the chest icon
      const y = h / 2, st = Math.min(3, pick(a, SW_H));
      g.rect(6, 6, w - 12, h - 12, 30, { fill: '#fff1f2', lw: 6 });
      [['24', 'outline'], ['24', 'solid'], ['20', 'mini'], ['16', 'micro']].forEach(([n, s], i) => { const x = 40 + i * 235, sel = i === st;
        g.rect(x, y - 34, 220, 68, 34, { fill: sel ? HERO : '#ffffff', lw: 5 });
        g.text(`${n} ${s}`, x + 110, y + 2, { size: 30, weight: 800, color: sel ? '#ffffff' : '#9f1239' }); });
    } },
};
