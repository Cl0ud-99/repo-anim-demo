import * as THREE from 'three';
import { G, sticker, INK, FONTS } from './g.js';
import { LIB, lineupIds } from './lineup.js';

// the 15 cards in slot order (lineup.js: edit LINEUP, or ?cards= / ?swap= in the URL)
export const CARDS = lineupIds().map((id) => LIB[id]);

const PX = 2200;   // canvas px per world unit (about 1:1 with the screen in the close holds)
const PAD = 30;    // frame-unit margin for the sticker border

function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; }


// Draw one layer (main art or front strip) in both modes. Returns canvases + world size.
export function renderLayer(def, seed, part = null) {
  const fw = 1000, fh = 1000 * def.h / def.w, s = (def.w * PX) / 1000;
  const FW = Math.round((fw + 2 * PAD) * s), FH = Math.round((fh + 2 * PAD) * s);
  // a = seconds since the card stood up (animated layers redraw their colour canvas with it);
  // box = [x, y, w, h] crop in full-layer px (a sticker part only keeps the area it covers)
  const mk = (mode, a = 0, box = null) => {
    const c = document.createElement('canvas');
    c.width = box ? box[2] : FW; c.height = box ? box[3] : FH;
    const g = new G(c, mode, seed); g.w = g.h = 4000; g.part = part;
    if (box) g.ctx.translate(-box[0], -box[1]);
    g.ctx.scale(s, s); g.ctx.translate(PAD, PAD); def.draw(g, fw, fh, a);
    return c;
  };
  const anim = (part ? def.parts[part].anim : def.anim) || 0;
  let box = null;
  if (part) {   // bounding box over the part's redraw animation, plus room for the sticker border
    let x0 = FW, y0 = FH, x1 = -1, y1 = -1;
    for (const a of anim ? [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.6] : [0]) {
      const d = mk('color', a).getContext('2d').getImageData(0, 0, FW, FH).data;
      for (let y = 0; y < FH; y += 2) for (let x = 0; x < FW; x += 2) if (d[(y * FW + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 8; }
    const m = Math.ceil(16 * s) + 6; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(FW, x1 + m); y1 = Math.min(FH, y1 + m);
    box = [x0, y0, x1 - x0, y1 - y0];
  }
  const color = sticker(mk('color', 0, box), 13 * s);
  const line = mk('line', 0, box);
  const comp = document.createElement('canvas'); comp.width = color.width; comp.height = color.height;
  const L = { color, line, comp, tex: tex(comp), worldW: def.w * (fw + 2 * PAD) / fw, worldH: def.h * (fh + 2 * PAD) / fh, anim, aKey: 0, box, full: [FW, FH] };
  if (anim) L.redraw = (a) => { L.color = sticker(mk('color', a, box), 13 * s); };
  return L;
}

// Composite sketch + colour with two diagonal wipes; returns pencil tip position (u,v) on the layer.
export function composite(L, draw, color, time) {
  // wipes run across the full layer; a cropped part layer shifts them by its crop offset
  const c = L.comp, x = c.getContext('2d'), [W, H] = L.full, [ox, oy] = L.box || [0, 0];
  x.clearRect(0, 0, c.width, c.height);
  const wipe = (p) => { const xt = -0.35 * W + p * 1.7 * W - ox; x.beginPath(); x.moveTo(-10 - ox, -10 - oy); x.lineTo(xt, -10 - oy); x.lineTo(xt - 0.35 * W, H + 10 - oy); x.lineTo(-10 - ox, H + 10 - oy); x.closePath(); };
  if (draw > 0 && color < 1) { x.save(); wipe(draw); x.clip(); x.drawImage(L.line, 0, 0); x.restore(); }
  if (color > 0) { x.save(); wipe(color); x.clip(); x.drawImage(L.color, 0, 0); x.restore(); }
  L.tex.needsUpdate = true;
  const p = color > 0 && color < 1 ? color : draw;
  const v = 0.5 + 0.38 * Math.sin(time * 38);
  const u = (-0.35 + p * 1.7) - 0.35 * v;
  return [Math.min(0.98, Math.max(0.02, u)), v];
}
export function finishLayer(L) { const x = L.comp.getContext('2d'); x.clearRect(0, 0, L.comp.width, L.comp.height); x.drawImage(L.color, 0, 0); L.tex.needsUpdate = true; }
export function blankLayer(L) { L.comp.getContext('2d').clearRect(0, 0, L.comp.width, L.comp.height); L.tex.needsUpdate = true; }

// ---------- printed page ----------
export const PAGE_PX = 1280;
function fitFont(ctx, str, font, size, maxW) { ctx.font = `${size}px ${font}`; const m = ctx.measureText(str).width; return m > maxW ? size * maxW / m : size; }
function darker(hex, k = 0.45) { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }

// Title as its own canvas (outline state is printed on the page; filled state wipes in on top).
export function titleCanvas(str, color, filled, size = 132, maxW = 1060) {
  const c = document.createElement('canvas'); const x = c.getContext('2d');
  const fs = fitFont(x, str, FONTS.title, size, maxW);
  x.font = `${fs}px ${FONTS.title}`; const w = Math.ceil(x.measureText(str).width) + 40, h = Math.ceil(fs * 1.5);
  c.width = w; c.height = h; const g = new G(c, 'color', 5);
  const ctx = g.ctx; ctx.font = `${fs}px ${FONTS.title}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (!filled) { ctx.lineWidth = 7; ctx.strokeStyle = '#6a645e'; ctx.strokeText(str, 20, h / 2); ctx.fillStyle = '#fbfaf5'; ctx.fillText(str, 20, h / 2); return c; }
  ctx.lineWidth = 12; ctx.strokeStyle = darker(color); ctx.strokeText(str, 20, h / 2);
  ctx.fillStyle = color; ctx.fillText(str, 20, h / 2);
  const m = document.createElement('canvas'); m.width = w; m.height = h; const mx = m.getContext('2d');
  mx.drawImage(c, 0, 0); mx.globalCompositeOperation = 'source-atop';
  const tmp = new G(m, 'color', 9); tmp.grain([[0, 0], [w, 0], [w, h], [0, h]], 0.9);
  return m;
}

export function pageCanvas(card, idx, foot) {
  const W = PAGE_PX, H = Math.round(PAGE_PX * 1.25);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = new G(c, 'color', 30 + idx); const x = g.ctx;
  x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, W, H);
  x.strokeStyle = '#4a4f86'; x.lineWidth = 4; x.globalAlpha = 0.8; x.beginPath(); x.moveTo(W - 34, 40); x.lineTo(W - 30, H - 50); x.stroke(); x.globalAlpha = 1;
  if (!card) return c;
  for (const f of foot) g.line(f, { lw: 4, ink: '#3a3530', jit: 0.8 });
  const t = titleCanvas(card.title, card.color, false); x.drawImage(t, W / 2 - t.width / 2, TITLE_Y - t.height / 2);
  x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle';
  card.sub.forEach((s, i) => { x.font = `600 54px ${FONTS.sans}`; x.fillText(s, W / 2, TITLE_Y + 115 + i * 62); });
  x.fillStyle = '#7d776f'; x.font = `500 44px ${FONTS.mono}`; x.fillText(card.repo, W / 2, TITLE_Y + 120 + card.sub.length * 62 + 22);
  return c;
}
export const TITLE_Y = 1010;
export { tex };
