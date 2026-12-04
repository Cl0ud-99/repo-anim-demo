// Hand-drawn canvas helpers. Every card is drawn twice: mode 'color' (final crayon art)
// and mode 'line' (pencil sketch shown before coloring).
export const INK = '#2a2420';
export const PENCIL = '#6d6863';

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Shared grain tiles (speckles) used to give fills a colored-pencil / glitter texture.
let GRAIN = null;
function grain() {
  if (GRAIN) return GRAIN;
  const mk = (dark) => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'); const r = rng(dark ? 7 : 11);
    for (let i = 0; i < 2600; i++) {
      const s = 0.6 + r() * 1.8;
      x.fillStyle = dark ? `rgba(20,10,30,${0.25 + r() * 0.5})` : `rgba(255,255,255,${0.35 + r() * 0.6})`;
      x.fillRect(r() * 256, r() * 256, s, s);
    }
    // short pencil strokes
    x.lineWidth = 1.1; x.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const px = r() * 256, py = r() * 256, l = 4 + r() * 10, a = -0.9 + r() * 0.25;
      x.strokeStyle = dark ? `rgba(0,0,0,${0.08 + r() * 0.12})` : `rgba(255,255,255,${0.12 + r() * 0.2})`;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    }
    return c;
  };
  GRAIN = { light: mk(false), dark: mk(true) };
  return GRAIN;
}

// ---- point builders (all in pixels) ----
export function rectPts(x, y, w, h, r = 0) {
  r = Math.min(r, w / 2, h / 2);
  if (r <= 0) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const pts = []; const seg = 6;
  const corner = (cx, cy, a0) => { for (let i = 0; i <= seg; i++) { const a = a0 + (i / seg) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
  corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
  return pts;
}
export function ellPts(cx, cy, rx, ry, n = 40, a0 = 0) {
  const pts = []; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return pts;
}
export function starPts(cx, cy, r1, r2, n, a0 = -Math.PI / 2) {
  const pts = []; for (let i = 0; i < n * 2; i++) { const a = a0 + (i / (n * 2)) * Math.PI * 2; const r = i % 2 ? r2 : r1; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return pts;
}
export function heartPts(cx, cy, s, n = 60) {
  const pts = []; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([cx + x * s / 16, cy - y * s / 16]); } return pts;
}
// sample a cubic bezier path given as [[x0,y0],[c1],[c2],[x1,y1], [c1],[c2],[x2,y2] ...]
export function bez(pts, steps = 16) {
  const out = [pts[0]];
  for (let i = 0; i + 3 < pts.length; i += 3) {
    const [p0, p1, p2, p3] = [pts[i], pts[i + 1], pts[i + 2], pts[i + 3]];
    for (let s = 1; s <= steps; s++) { const t = s / steps, u = 1 - t;
      out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); }
  }
  return out;
}
export function wavePts(x0, x1, y, amp, waves, phase = 0, n = 60) {
  const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y + Math.sin(phase + t * waves * Math.PI * 2) * amp]); } return pts;
}

// split long edges so the quadratic smoothing only softens corners a little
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

function tracePath(ctx, pts, closed, jitter, r) {
  ctx.beginPath();
  const s1 = r() * 10, s2 = r() * 10, s3 = r() * 10, s4 = r() * 10;
  const q = densify(pts, closed).map((p, i) => [
    p[0] + jitter * (Math.sin(i * 0.61 + s1) * 0.6 + Math.sin(i * 0.19 + s2) * 0.4),
    p[1] + jitter * (Math.sin(i * 0.53 + s3) * 0.6 + Math.sin(i * 0.23 + s4) * 0.4)]);
  if (q.length < 3) { ctx.moveTo(q[0][0], q[0][1]); for (const p of q.slice(1)) ctx.lineTo(p[0], p[1]); if (closed) ctx.closePath(); return; }
  if (closed) {
    const m0 = [(q[q.length - 1][0] + q[0][0]) / 2, (q[q.length - 1][1] + q[0][1]) / 2];
    ctx.moveTo(m0[0], m0[1]);
    for (let i = 0; i < q.length; i++) { const p = q[i], n = q[(i + 1) % q.length]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2); }
    ctx.closePath();
  } else {
    ctx.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < q.length - 1; i++) { const p = q[i], n = q[i + 1]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2); }
    ctx.lineTo(q[q.length - 1][0], q[q.length - 1][1]);
  }
}
