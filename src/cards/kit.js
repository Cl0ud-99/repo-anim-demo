import { INK, arcPts, ellPts, rectPts, starPts, heartPts } from '../g.js';

// Shared bits for the theme cards (same drawing language as art1-5: frame units, 1000 wide, y down).

// Original fallback sequence from slot 3 onward. Five-card demos use FILL.slice(2) for slots 5..14.
export const FILL = ['unslop', 'threejs', 'excalidraw', 'lottie', 'blender', 'mgstyles', 'papercraft', 'comfyui', 'rembg', 'esrgan', 'opendesign', 'hallmark'];

// cartoon face: eyes with a highlight, pink cheeks, smile (or an 'o' mouth)
export function face(g, x, y, r, o = {}) {
  for (const s of [-1, 1]) {
    const ex = x + s * r * 0.36, ey = y - r * 0.12;
    if (o.blink) g.line([[ex - r * 0.12, ey], [ex + r * 0.12, ey]], { lw: Math.max(4, r * 0.08) });
    else { g.ell(ex, ey, r * 0.1, r * 0.14, { fill: INK, lw: 2, grain: false }); g.ell(ex + r * 0.03, ey - r * 0.05, r * 0.035, r * 0.035, { fill: '#ffffff', ink: null, grain: false }); }
    g.ell(x + s * r * 0.6, y + r * 0.2, r * 0.14, r * 0.09, { fill: '#f59a8a', ink: null });
  }
  if (o.mouth === 'o') g.ell(x, y + r * 0.24, r * 0.12, r * 0.15, { fill: '#3b1530', lw: 3, grain: false });
  else g.line(arcPts(x, y + r * 0.05, r * 0.34, r * 0.3, 0.4, Math.PI - 0.4, 12), { lw: Math.max(4, r * 0.09) });
}

// mouse pointer with its tip at (x, y)
export function pointer(g, x, y, s = 1, fill = '#ffffff') {
  const P = [[0, 0], [0, 64], [16, 50], [28, 76], [41, 70], [29, 45], [50, 45]];
  g.shape(P.map(([px, py]) => [x + px * s, y + py * s]), { fill, lw: 5, grain: false });
}

// monospace typing: runs [[text, colour], ...] shown up to n characters, one glyph per cell so a cursor
// can sit right after the last one; returns that x
export function typeRuns(g, runs, n, x, y, o = {}) {
  const cw = (o.size || 40) * 0.6;
  for (const [s, color] of runs) for (const ch of s) {
    if (n-- <= 0) return x;
    if (ch !== ' ') g.text(ch, x + cw / 2, y, { weight: 700, ...o, color, font: 'mono' });
    x += cw;
  }
  return x;
}

// stroke-only line icons in a 100-unit box centred on (x, y), scaled by s
export function icon(g, kind, x, y, s = 1, ink = INK, lw = 11, fill = null) {
  const P = (pts) => pts.map(([px, py]) => [x + px * s, y + py * s]), o = { fill: null, ink, lw, grain: false, jit: 0.6 };
  if (kind === 'home') { g.line(P([[-42, 2], [0, -36], [42, 2]]), o); g.line(P([[-30, -8], [-30, 38], [30, 38], [30, -8]]), o); g.line(P([[-9, 38], [-9, 14], [9, 14], [9, 38]]), o); }
  else if (kind === 'search') { g.shape(P(ellPts(-8, -8, 27, 27, 28)), o); g.line(P([[13, 13], [38, 38]]), o); }
  else if (kind === 'mail') { g.shape(P(rectPts(-42, -30, 84, 60, 8)), o); g.line(P([[-40, -26], [0, 6], [40, -26]]), o); }
  else if (kind === 'user') { g.shape(P(ellPts(0, -16, 19, 19, 24)), o); g.line(P(arcPts(0, 40, 36, 32, Math.PI, Math.PI * 2, 16)), o); }
  else if (kind === 'check') g.line(P([[-34, 2], [-10, 26], [36, -24]]), o);
  else if (kind === 'plus') { g.line(P([[0, -34], [0, 34]]), o); g.line(P([[-34, 0], [34, 0]]), o); }
  else if (kind === 'heart') g.shape(heartPts(x, y + 4 * s, 42 * s), { ...o, fill });
  else if (kind === 'star') g.shape(starPts(x, y + 4 * s, 44 * s, 20 * s, 5), { ...o, fill });
}

// quadratic bezier as points
export const quad = (S, C, E, n = 30) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [u * u * S[0] + 2 * u * t * C[0] + t * t * E[0], u * u * S[1] + 2 * u * t * C[1] + t * t * E[1]];
});
