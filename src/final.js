import { G, INK, FONTS } from './g.js';
import { titleCanvas, CARDS } from './cards.js';

const NAMES = CARDS.map((c) => c.title);

// Pieces of the closing sheet. Each piece is drawn on its own canvas and wiped in left-to-right.
// Positions are in page pixels (1280 x 1600 page canvas).
export function finalPieces() {
  const out = [];
  const title = 'repos.';
  out.push({ key: 'titleLine', canvas: titleCanvas('15 ' + title, '#d8262b', false, 205, 960), x: 640, y: 198, center: true, t0: 32.04, t1: 32.42 });
  out.push({ key: 'titleFill', canvas: titleCanvas('15 ' + title, '#d8262b', true, 205, 960), x: 640, y: 198, center: true, t0: 32.36, t1: 33.1 });
  NAMES.forEach((n, i) => {
    const col = i < 8 ? 0 : 1, row = i < 8 ? i : i - 8;
    const c = document.createElement('canvas'); c.width = 620; c.height = 104; const x = c.getContext('2d');
    x.textBaseline = 'middle'; x.textAlign = 'left';
    const num = String(i + 1);
    x.fillStyle = '#4a4540'; x.font = `500 56px ${FONTS.mono}`; x.fillText(num, 6, 52);
    x.fillStyle = INK; let fz = n === 'Blender MCP' ? 76 : 70; x.font = `600 ${fz}px ${FONTS.sans}`;
    const nx = 6 + x.measureText(num).width + 22, nw = x.measureText(n).width;
    if (nw > 610 - nx) { fz *= (610 - nx) / nw; x.font = `600 ${fz}px ${FONTS.sans}`; }
    x.fillText(n, nx, 52);
    const t0 = 32.44 + i * 0.024;
    out.push({ key: 'item' + i, canvas: c, x: col ? 700 : 130 + (row % 2 ? 8 : 0), y: 392 + row * 92 + (col ? 8 : 0), t0, t1: t0 + 0.07 });
  });
  const p = document.createElement('canvas'); p.width = 1050; p.height = 150;
  const g = new G(p, 'color', 77);
  g.rect(10, 12, 1030, 124, 62, { fill: '#fbfaf6', lw: 9, grain: false });
  g.text('All 15 links are in the post', 525, 76, { size: 60, weight: 700, font: 'sans' });
  out.push({ key: 'pill', canvas: p, x: 640, y: 1228, center: true, t0: 32.87, t1: 33.06 });
  return out;
}
