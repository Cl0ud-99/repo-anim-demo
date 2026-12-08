# [original | recreation] pairs at POP[i] + offset for every page.
# usage: python pairgrid.py offset tag [video]
import subprocess, sys
from PIL import Image, ImageDraw
POP = [0.60, 2.90, 4.56, 6.29, 8.00, 9.80, 11.45, 13.55, 15.22, 16.87, 18.56, 20.18, 21.84, 23.68, 25.30]
off = float(sys.argv[1]); tag = sys.argv[2]; vid = sys.argv[3] if len(sys.argv) > 3 else 'out/recreation.mp4'
CW, CH, PER = 200, 250, 4
def grab(src, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', '-vf', f'scale={CW}:{CH}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return Image.frombytes('RGB', (CW, CH), raw)
for part in range(2):
    pages = list(range(part * 8, min(15, part * 8 + 8)))
    rows = (len(pages) + PER - 1) // PER
    img = Image.new('RGB', (PER * 2 * CW, rows * CH)); d = ImageDraw.Draw(img)
    for k, i in enumerate(pages):
        r, c = divmod(k, PER); t = max(0, POP[i] + off)
        img.paste(grab('ref/original.mp4', t), (c * 2 * CW, r * CH)); img.paste(grab(vid, t), (c * 2 * CW + CW, r * CH))
        d.text((c * 2 * CW + 3, r * CH + 2), f'p{i} t={t:.2f}', fill='yellow')
    img.save(f'snaps/{tag}_{part}.jpg', quality=88); print('wrote', f'snaps/{tag}_{part}.jpg')
