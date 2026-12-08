# Original-only grid around each POP time: one row per page, columns at P+offsets.
import subprocess, sys
from PIL import Image, ImageDraw
POP = [0.60, 2.90, 4.56, 6.29, 8.00, 9.80, 11.45, 13.55, 15.22, 16.87, 18.56, 20.18, 21.84, 23.68, 25.30]
offs = [float(x) for x in (sys.argv[1] if len(sys.argv) > 1 else '-0.3,-0.25,-0.2,-0.15,-0.1,-0.05,0,0.05,0.1').split(',')]
src = sys.argv[2] if len(sys.argv) > 2 else 'ref/original.mp4'
tag = sys.argv[3] if len(sys.argv) > 3 else 'pg'
CW, CH = 160, 200
for part in range(3):
    pages = range(part * 5, part * 5 + 5)
    img = Image.new('RGB', (len(offs) * CW, 5 * CH)); d = ImageDraw.Draw(img)
    for r, i in enumerate(pages):
        for c, o in enumerate(offs):
            t = max(0, POP[i] + o)
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', '-vf', f'scale={CW}:{CH}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
            img.paste(Image.frombytes('RGB', (CW, CH), raw), (c * CW, r * CH))
            d.text((c * CW + 3, r * CH + 2), f'p{i} {o:+.2f}', fill='yellow')
    img.save(f'snaps/{tag}_{part}.jpg', quality=88); print('wrote', f'snaps/{tag}_{part}.jpg')
