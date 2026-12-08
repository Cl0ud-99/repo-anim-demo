// Try candidate camera poses at a single time and stack them after the reference frame.
// usage: node camtry.mjs out.jpg T '[[pos,look,roll,fov,fd,blur], ...]'
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { startServer } from './server.mjs';

const [out, T, json] = process.argv.slice(2);
const cands = JSON.parse(json);
const W = Number(process.env.W || 320), H = Number(process.env.H || 400);
const server = await startServer(Number(process.env.PORT || 5181));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.setViewport({ width: W, height: H });
await page.goto(`http://127.0.0.1:${process.env.PORT || 5181}/play.html?capture&w=${W}&h=${H}${process.env.QS || ''}`);
await page.waitForFunction('window.READY === true', { timeout: 120000 });
fs.mkdirSync('snaps', { recursive: true });
const rf = `snaps/ct_o.png`;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(T), '-i', 'ref/original.mp4', '-frames:v', '1', '-vf', `scale=${W}:${H}`, rf]);
const files = [rf];
for (let k = 0; k < cands.length; k++) {
  const data = await page.evaluate((tt, c) => {
    window.CAM_OVERRIDE = window.absPose(...c); window.renderAt(Number(tt)); window.CAM_OVERRIDE = null;
    return document.querySelector('canvas').toDataURL('image/png');
  }, T, cands[k]);
  const f = `snaps/ct_${k}.png`; fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64')); files.push(f);
}
await browser.close(); server.close();
const per = Math.min(4, files.length);
const layout = files.map((_, k) => `${(k % per) * W}_${Math.floor(k / per) * H}`).join('|');
execFileSync('ffmpeg', ['-v', 'error', '-y', ...files.flatMap((f) => ['-i', f]), '-filter_complex', `xstack=inputs=${files.length}:layout=${layout}:fill=black`, out]);
console.log('wrote', out);
