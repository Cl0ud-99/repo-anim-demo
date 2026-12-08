// Render the whole animation frame by frame in headless Chrome and encode it with ffmpeg.
// usage: node render.mjs out.mp4 [W] [H] [firstFrame] [lastFrame]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { startServer } from './server.mjs';

const out = process.argv[2] || 'out/video_only.mp4';
const W = Number(process.argv[3] || 1080), H = Number(process.argv[4] || 1350);
const FPS = 60, TOTAL = 2102;
const first = Number(process.argv[5] || 0), last = Math.min(TOTAL - 1, Number(process.argv[6] ?? TOTAL - 1));
fs.mkdirSync(path.dirname(out), { recursive: true });

// Reuse the app's preview server for exports without consuming a second server slot.
const server = process.env.REUSE_SERVER === '1' ? null : await startServer(Number(process.env.PORT || 5182));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox'], protocolTimeout: 600000 });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.setViewport({ width: W, height: H });
await page.goto(`http://127.0.0.1:${process.env.PORT || 5182}/play.html?capture&w=${W}&h=${H}${process.env.QS || ''}`);
await page.waitForFunction('window.READY === true', { timeout: 180000 });

const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', out],
  { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
const write = (buf) => new Promise((res) => (ff.stdin.write(buf) ? res() : ff.stdin.once('drain', res)));

const t0 = Date.now();
for (let i = first; i <= last; i++) {
  const data = await page.evaluate((t) => window.grab(t, 'image/jpeg', 0.95), i / FPS);
  await write(Buffer.from(data.slice(data.indexOf(',') + 1), 'base64'));
  if (i % 100 === 0 || i === last) {
    const el = (Date.now() - t0) / 1000, n = i - first + 1;
    console.log(`frame ${i}/${last}  ${(el / n * 1000).toFixed(0)} ms/frame  eta ${((last - i) * el / n).toFixed(0)}s`);
  }
}
ff.stdin.end();
await done;
await browser.close(); server?.close();
console.log('wrote', out);
