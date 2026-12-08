# Build [original | recreation] comparison sheets from the two videos.
# usage: python sheets.py start end step prefix [cellW] [pairsPerRow] [rowsPerSheet] [video]
import sys, subprocess, os
from PIL import Image, ImageDraw

a, b, step, prefix = float(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
CW = int(sys.argv[5]) if len(sys.argv) > 5 else 240
PER = int(sys.argv[6]) if len(sys.argv) > 6 else 6
ROWS = int(sys.argv[7]) if len(sys.argv) > 7 else 2
VID = sys.argv[8] if len(sys.argv) > 8 else 'out/recreation.mp4'
CH = CW * 5 // 4
os.makedirs('snaps/sh', exist_ok=True)
times = []
t = a
while t <= b + 1e-6: times.append(round(t, 3)); t += step

def grab(src, t, dst):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', src, '-frames:v', '1', '-vf', f'scale={CW}:{CH}', dst], check=True)

per_sheet = PER * ROWS
for s in range(0, len(times), per_sheet):
    chunk = times[s:s + per_sheet]
    img = Image.new('RGB', (PER * 2 * CW, ROWS * CH), 'black'); d = ImageDraw.Draw(img)
    for k, t in enumerate(chunk):
        o, r = f'snaps/sh/o_{t}.png', f'snaps/sh/r_{t}.png'
        grab('ref/original.mp4', t, o); grab(VID, t, r)
        row, col = divmod(k, PER)
        x, y = col * 2 * CW, row * CH
        img.paste(Image.open(o), (x, y)); img.paste(Image.open(r), (x + CW, y))
        d.rectangle([x, y, x + 46, y + 16], fill='black'); d.text((x + 3, y + 2), f'{t:.2f}', fill='yellow')
        d.line([x + CW, y, x + CW, y + CH], fill='white', width=1)
    out = f'snaps/{prefix}_{s // per_sheet}.jpg'; img.save(out, quality=88); print('wrote', out, chunk[0], '-', chunk[-1])
