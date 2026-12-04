import { INK, PENCIL, rng, rectPts, ellPts } from './draw.js';
export * from './draw.js';

export const FONTS = {
  title: "'Rammetto One'", sans: "'Outfit'", mono: "'JetBrains Mono'", serif: "'Instrument Serif'",
};

let GR = null;
const GRAIN_SCALE = 2.6;
function grainTiles() {
  if (GR) return GR;
  const mk = (dark, seed) => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'); const r = rng(seed);
    for (let i = 0; i < (dark ? 2400 : 3600); i++) {
      const s = 0.7 + r() * 1.9;
      x.fillStyle = dark ? `rgba(15,8,25,${0.2 + r() * 0.45})` : `rgba(255,255,255,${0.3 + r() * 0.6})`;
      x.fillRect(r() * 256, r() * 256, s, s);
    }
    x.lineCap = 'round';
    for (let i = 0; i < 300; i++) {
      const px = r() * 256, py = r() * 256, l = 5 + r() * 12, a = -0.95 + r() * 0.3;
      x.lineWidth = 1 + r();
      x.strokeStyle = dark ? `rgba(0,0,0,${0.06 + r() * 0.1})` : `rgba(255,255,255,${0.1 + r() * 0.2})`;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    }
    return c;
  };
  GR = { light: mk(false, 11), dark: mk(true, 7) };
  return GR;
}

// Broad marker-like ink at the final card scale. Cap added width so already-heavy
// handles and wires keep their proportions instead of ballooning with a multiplier.
const inkWidth = (lw = 6) => Math.max(7.5, lw + Math.min(6, lw * 0.65));

export class G {
  constructor(canvas, mode = 'color', seed = 1) {
    this.c = canvas; this.ctx = canvas.getContext('2d'); this.w = canvas.width; this.h = canvas.height;
    this.mode = mode; this.r = rng(seed);
    this.ctx.lineJoin = 'round'; this.ctx.lineCap = 'round';
    this.part = null; this.cur = null;
  }
  sec(name = null) { this.cur = name; }
  get on() { return this.cur === this.part; }
  get sketch() { return this.mode === 'line'; }

  path(pts, closed = true, jit = 1.2) {
    // reuse the smoothing tracer from draw.js via a tiny local copy (keeps draw.js private)
    tracePathG(this.ctx, pts, closed, jit, this.r);
  }
  grain(pts, k = 1) {
    const ctx = this.ctx, t = grainTiles();
    // pattern scaled up so the crayon speckle is as coarse as in the original (white flecks a few px wide)
    const M = new DOMMatrix().scale(GRAIN_SCALE), pd = ctx.createPattern(t.dark, 'repeat'), pl = ctx.createPattern(t.light, 'repeat');
    pd.setTransform(M); pl.setTransform(M);
    ctx.save(); this.path(pts, true, 0); ctx.clip();
    ctx.globalAlpha = 0.55 * k; ctx.fillStyle = pd; ctx.fillRect(0, 0, this.w, this.h);
    ctx.globalAlpha = 0.85 * k; ctx.fillStyle = pl; ctx.fillRect(0, 0, this.w, this.h);
    ctx.restore();
  }
  // filled + inked shape. o: {fill, ink, lw, grain, jit, closed, sketch:false to hide in line mode}
  shape(pts, o = {}) {
    if (!this.on) return;
    const ctx = this.ctx; const closed = o.closed !== false; const jit = o.jit ?? 1.2;
    if (this.sketch) {
      if (o.sketch === false) return;
      ctx.save(); ctx.strokeStyle = PENCIL; ctx.globalAlpha = 0.9; ctx.lineWidth = inkWidth(o.lw) * 0.85;
      this.path(pts, closed, jit * 1.6); ctx.stroke(); ctx.restore(); return;
    }
    ctx.save();
    if (o.fill && closed) { ctx.fillStyle = o.fill; this.path(pts, true, jit); ctx.fill(); if (o.grain !== false) this.grain(pts, o.grainK ?? 1); }
    if (o.ink !== null) { ctx.strokeStyle = o.ink || INK; ctx.lineWidth = inkWidth(o.lw); this.path(pts, closed, jit); ctx.stroke(); }
    ctx.restore();
  }
  line(pts, o = {}) { this.shape(pts, { ...o, closed: false }); }
  rect(x, y, w, h, r, o) { this.shape(rectPts(x, y, w, h, r), o); }
  ell(cx, cy, rx, ry, o) { this.shape(ellPts(cx, cy, rx, ry, Math.max(24, Math.round((rx + ry) / 4))), o); }
  // flat fill without outline or grain (for small details)
  flat(pts, color, closed = true) {
    if (this.sketch || !this.on) return; const ctx = this.ctx; ctx.save(); ctx.fillStyle = color; this.path(pts, closed, 0.6); ctx.fill(); ctx.restore();
  }
  text(str, x, y, o = {}) {
    if (!this.on) return;
    const ctx = this.ctx; ctx.save();
    const fam = FONTS[o.font || 'sans'] || o.font;
    ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 700} ${o.size || 40}px ${fam}`;
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.baseline || 'middle';
    ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
    if (o.spacing) ctx.letterSpacing = `${o.spacing}px`;
    if (this.sketch) {
      if (o.sketch !== false) { ctx.strokeStyle = PENCIL; ctx.lineWidth = Math.max(2.4, (o.size || 40) / 20); ctx.globalAlpha = 0.85; ctx.strokeText(str, 0, 0); }
    } else {
      if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = inkWidth(o.slw); ctx.strokeText(str, 0, 0); }
      ctx.fillStyle = o.color || INK; ctx.fillText(str, 0, 0);
    }
    ctx.restore();
  }
  // run fn with clipping to a shape; in line mode the callback must skip raw fills itself
  clip(pts, fn) { if (!this.on) return; const ctx = this.ctx; ctx.save(); this.path(pts, true, 0); ctx.clip(); fn(ctx); ctx.restore(); }
  lin(x0, y0, x1, y1, stops) { const g = this.ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
}

function densify(pts, closed, maxLen = 10) {
  const out = []; const n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const k = Math.max(1, Math.ceil(d / maxLen));
    for (let s = 0; s < k; s++) out.push([a[0] + (b[0] - a[0]) * s / k, a[1] + (b[1] - a[1]) * s / k]);
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function tracePathG(ctx, pts, closed, jitter, r) {
  ctx.beginPath();
  const s1 = r() * 10, s2 = r() * 10, s3 = r() * 10, s4 = r() * 10;
  const q = densify(pts, closed).map((p, i) => [
    p[0] + jitter * (Math.sin(i * 0.61 + s1) * 0.6 + Math.sin(i * 0.19 + s2) * 0.4),
    p[1] + jitter * (Math.sin(i * 0.53 + s3) * 0.6 + Math.sin(i * 0.23 + s4) * 0.4)]);
  if (closed) {
    const L = q[q.length - 1]; ctx.moveTo((L[0] + q[0][0]) / 2, (L[1] + q[0][1]) / 2);
    for (let i = 0; i < q.length; i++) { const p = q[i], n = q[(i + 1) % q.length]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2); }
    ctx.closePath();
  } else {
    ctx.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < q.length - 1; i++) { const p = q[i], n = q[i + 1]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2); }
    ctx.lineTo(q[q.length - 1][0], q[q.length - 1][1]);
  }
}

export function rotPts(pts, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
}
export function arcPts(cx, cy, rx, ry, a0, a1, n = 30) {
  const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p;
}
// closed band between two arcs (thick curved arrow bodies etc.)
export function bandPts(cx, cy, r1, r2, a0, a1, n = 30) {
  return [...arcPts(cx, cy, r2, r2, a0, a1, n), ...arcPts(cx, cy, r1, r1, a1, a0, n)];
}
// draw several overlapping blobs as one outlined silhouette (clouds, bushes)
export function blobs(g, list, o) {
  for (const [x, y, rx, ry] of list) g.ell(x, y, rx, ry, { ...o });
  if (!g.sketch) for (const [x, y, rx, ry] of list) g.ell(x, y, rx - inkWidth(o.lw) * 0.45, ry - inkWidth(o.lw) * 0.45, { fill: o.fill, ink: null, grain: o.grain });
}

// White sticker border with a faint cut edge around everything drawn on `src`.
export function sticker(src, r = 12) {
  const out = document.createElement('canvas'); out.width = src.width; out.height = src.height;
  const o = out.getContext('2d');
  const ring = (rad, color) => {
    const t = document.createElement('canvas'); t.width = src.width; t.height = src.height; const x = t.getContext('2d');
    const n = 28; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; x.drawImage(src, Math.cos(a) * rad, Math.sin(a) * rad); }
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, t.width, t.height);
    return t;
  };
  o.drawImage(ring(r + 2.5, 'rgba(120,112,104,0.9)'), 0, 0);
  o.drawImage(ring(r, '#fbfaf6'), 0, 0);
  o.drawImage(src, 0, 0);
  return out;
}
