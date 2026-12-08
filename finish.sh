#!/usr/bin/env bash
# After `node render.mjs out/video_only.mp4 1440 1800`: soundtrack, mux, side-by-side comparison, check sheets.
set -e
cd "$(dirname "$0")"
python audio.py
ffmpeg -v error -y -i out/video_only.mp4 -i out/audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/recreation.mp4
LBL="drawtext=fontfile='C\:/Windows/Fonts/msyh.ttc':x=16:y=12:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.5"
ffmpeg -v error -y -i ref/original.mp4 -i out/recreation.mp4 -filter_complex \
  "[0:v]scale=720:900:flags=lanczos,setsar=1,${LBL}:text='原片'[a];[1:v]scale=720:900:flags=lanczos,setsar=1,${LBL}:text='复刻'[b];[a][b]hstack" \
  -map 1:a -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart out/compare_side_by_side.mp4
python pairgrid.py 0.8 ph
python - <<'EOF'
import subprocess
from PIL import Image, ImageDraw
T = [0.3, 2.0, 3.8, 5.5, 7.4, 9.2, 10.9, 12.9, 14.6, 16.3, 18.0, 19.7, 21.3, 23.1, 24.8, 26.3, 28.2, 29.3, 31.3, 32.6, 34.5]
CW, CH, PER = 160, 200, 7
def grab(src, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', '-vf', f'scale={CW}:{CH}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return Image.frombytes('RGB', (CW, CH), raw)
img = Image.new('RGB', (PER * 2 * CW, 3 * CH)); d = ImageDraw.Draw(img)
for k, t in enumerate(T):
    r, c = divmod(k, PER)
    img.paste(grab('ref/original.mp4', t), (c * 2 * CW, r * CH)); img.paste(grab('out/recreation.mp4', t), (c * 2 * CW + CW, r * CH))
    d.text((c * 2 * CW + 3, r * CH + 2), f'{t:.1f}s', fill='yellow')
img.save('out/contact_sheet.jpg', quality=90)
print('sheets ok')
EOF
ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames -show_entries format=duration -of compact out/recreation.mp4
