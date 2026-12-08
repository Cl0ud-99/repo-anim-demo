// Render still frames at given times and stack them next to the reference video frames.
// usage: node snap.mjs out.jpg 0.8 3.4 ...   (env W/H for size)
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { startServer } from './server.mjs';

const [out, ...times] = process.argv.slice(2);
const W = Number(process.env.W || 320), H = Number(process.env.H || 400);
const server = await startServer(Number(process.env.PORT || 5180));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.type(), m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.setViewport({ width: W, height: H });
await page.goto(`http://127.0.0.1:${process.env.PORT || 5180}/play.html?capture&w=${W}&h=${H}${process.env.QS || ''}`);
await page.waitForFunction('window.READY === true', { timeout: 120000 });
fs.mkdirSync('snaps', { recursive: true });
const files = [];
for (const t of times) {
  const data = await page.evaluate((tt) => window.grab(Number(tt), 'image/png'), t);
  const f = `snaps/r_${process.env.TAG || ''}${t}.png`;   // TAG keeps parallel runs apart
  fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64'));
  if (process.env.NOREF) { files.push(f); continue; }
  const rf = `snaps/o_${process.env.TAG || ''}${t}.png`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', 'ref/original.mp4', '-frames:v', '1', '-vf', `scale=${W}:${H}`, rf]);
  files.push(rf, f);
}
await browser.close(); server.close();
// grid: each row = [original | recreation] pairs, 3 pairs per row
if (process.env.NOREF) {   // motion strip: recreation only, each frame cropped (CROP = x,y,w,h fractions), PER per row
  const [cx, cy, cw, ch] = (process.env.CROP || '0,0,1,1').split(',').map(Number), per = Number(process.env.PER || 6);
  const w = Math.round(W * cw / 2) * 2, h = Math.round(H * ch / 2) * 2, x0 = Math.round(W * cx), y0 = Math.round(H * cy);
  const fc = files.map((_, k) => `[${k}:v]crop=${w}:${h}:${x0}:${y0}[v${k}]`).join(';') + ';' + files.map((_, k) => `[v${k}]`).join('') +
    `xstack=inputs=${files.length}:layout=${files.map((_, k) => `${(k % per) * w}_${Math.floor(k / per) * h}`).join('|')}:fill=black`;
  if (files.length === 1) fs.copyFileSync(files[0], out.replace(/\.jpg$/, '.png')); else execFileSync('ffmpeg', ['-v', 'error', '-y', ...files.flatMap((f) => ['-i', f]), '-filter_complex', fc, out]);
  console.log('wrote', out); process.exit(0);
}
const n = times.length, per = Math.min(3, n), rows = Math.ceil(n / per);
const inputs = files.flatMap((f) => ['-i', f]);
const layout = files.map((_, k) => { const p = Math.floor(k / 2), c = (p % per) * 2 + (k % 2), r = Math.floor(p / per); return `${c * W}_${r * H}`; }).join('|');
execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `xstack=inputs=${files.length}:layout=${layout}:fill=black`, out]);
console.log('wrote', out);
