// Parallel export: split the frame range into N segments, render each in its own headless Chrome (all on the GPU),
// encode each segment separately, then join them losslessly (stream copy). A crashed segment is retried on its own,
// so one failure no longer throws away the whole render.
// usage: node renderpar.mjs out.mp4 [W] [H] [jobs]     (URL options via env QS, e.g. $env:QS='&theme=design')
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';
import { startServer } from './server.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(process.argv[2] || 'out/video_par.mp4');
const W = process.argv[3] || '1080', H = process.argv[4] || '1350', JOBS = Number(process.argv[5] || 4);
const TOTAL = 2102, TRIES = 3, PORT = Number(process.env.PORT || 5184);
const dir = path.join(path.dirname(out), `.parts_${path.basename(out, '.mp4')}`);
fs.mkdirSync(dir, { recursive: true });

const size = Math.ceil(TOTAL / JOBS);
const segs = Array.from({ length: JOBS }, (_, k) => ({ k, first: k * size, last: Math.min(TOTAL, (k + 1) * size) - 1,
  file: path.join(dir, `seg${k}.mp4`) })).filter((s) => s.first <= s.last);
// frames actually decodable in a file (0 if it is missing or broken, e.g. no moov atom)
function frames(f) {
  try { return Number(execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-select_streams', 'v:0',
    '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f]).toString().trim()) || 0; } catch { return 0; }
}
function run(s) {
  return new Promise((res) => {
    const log = fs.openSync(path.join(dir, `seg${s.k}.log`), 'w');
    const p = spawn(process.execPath, ['render.mjs', s.file, W, H, String(s.first), String(s.last)],
      { cwd: ROOT, env: { ...process.env, REUSE_SERVER: '1', PORT: String(PORT) }, stdio: ['ignore', log, log] });
    p.on('close', (c) => { fs.closeSync(log); res(c); });
  });
}

const server = await startServer(PORT);
const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(0);
console.log(`${segs.length} segments of ~${size} frames, ${W}x${H}${process.env.QS ? ', ' + process.env.QS : ''}`);
try {
  await Promise.all(segs.map(async (s) => {
    const want = s.last - s.first + 1;
    for (let i = 1; i <= TRIES; i++) {
      const c = await run(s), n = frames(s.file);
      if (c === 0 && n === want) { console.log(`seg ${s.k} frames ${s.first}-${s.last} ok (try ${i}, ${secs()}s)`); return; }
      console.log(`seg ${s.k} failed (exit ${c}, ${n}/${want} frames), try ${i}/${TRIES}`);
    }
    throw new Error(`segment ${s.k} failed ${TRIES} times, see ${path.join(dir, `seg${s.k}.log`)}`);
  }));
} finally { server.close(); }

const list = path.join(dir, 'list.txt');
fs.writeFileSync(list, segs.map((s) => `file '${s.file.replace(/\\/g, '/')}'`).join('\n') + '\n');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out]);
const n = frames(out);
if (n !== TOTAL) throw new Error(`joined file has ${n} frames, expected ${TOTAL} (segments kept in ${dir})`);
fs.rmSync(dir, { recursive: true, force: true });
console.log(`wrote ${out} (${n} frames) in ${secs()}s`);
