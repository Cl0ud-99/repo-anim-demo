# Original soundtrack for the recreation: a light marimba loop plus SFX synced to the timeline.
# Pure numpy, writes out/audio.wav (48 kHz stereo, 16-bit).
import numpy as np, wave, os

SR, DUR = 48000, 35.07
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
POP = [0.60, 2.90, 4.56, 6.29, 8.00, 9.80, 11.45, 13.55, 15.22, 16.87, 18.56, 20.18, 21.84, 23.68, 25.30]

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); R[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))

def tt(d): return np.arange(int(d * SR)) / SR
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)

def bandnoise(d, lo, hi):
    n = int(d * SR); x = rng.standard_normal(n); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)

def marimba(f, d=0.9, bright=1.0):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 5.5)
    s += 0.35 * bright * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 16)
    s += 0.12 * bright * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 40)
    a = np.minimum(1, t / 0.003); return s * a

def bell(f, d=0.8):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 11) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 20)
    return s * np.minimum(1, t / 0.002)

def bass(f, d=0.55):
    t = tt(d); s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    return s * np.exp(-t * 4) * np.minimum(1, t / 0.008)

def kick():
    t = tt(0.22); ph = 2 * np.pi * np.cumsum(45 + 95 * np.exp(-t * 28)) / SR
    return np.sin(ph) * np.exp(-t * 14)

def hat(d=0.05):
    t = tt(d); return bandnoise(d, 6000, 14000) * np.exp(-t * 90)

def snap():
    t = tt(0.12); return bandnoise(0.12, 1200, 5000) * np.exp(-t * 38)

# ---------------- music ----------------
BPM = 100; beat = 60 / BPM
prog = [(48, [60, 64, 67, 72]), (43, [59, 62, 67, 71]), (45, [57, 60, 64, 69]), (41, [57, 60, 65, 69])]  # C G Am F
arp = [0, 1, 2, 3, 2, 1, 2, 3]
t = 0.0; bar = 0
MUSIC_END = 33.0
while t < MUSIC_END:
    root, notes = prog[bar % 4]
    for k in range(8):
        tn = t + k * beat / 2
        if tn >= MUSIC_END: break
        m = notes[arp[k]] + (12 if (bar % 2 and k in (3, 7)) else 0)
        add(marimba(midi(m), 0.8), tn, 0.16 * (1.0 if k % 2 == 0 else 0.8), pan=(-0.35 if k % 2 else 0.35))
        add(hat(), tn + beat / 4, 0.035, pan=0.2)
    for b in range(4):
        tb = t + b * beat
        if tb >= MUSIC_END: break
        if b in (0, 2): add(kick(), tb, 0.22); add(bass(midi(root)), tb, 0.2)
        else: add(snap(), tb, 0.05, pan=-0.1)
    t += 4 * beat; bar += 1

# ---------------- SFX ----------------
def pop_sfx():
    t = tt(0.09); ph = 2 * np.pi * np.cumsum(320 + 900 * (t / 0.09) ** 0.7) / SR
    return np.sin(ph) * np.exp(-t * 38) + 0.25 * bandnoise(0.09, 2000, 8000) * np.exp(-t * 120)

def scribble(d, rate=11, lo=2500, hi=7000):
    t = tt(d); n = bandnoise(d, lo, hi)
    am = 0.55 + 0.45 * np.sin(2 * np.pi * rate * t + 2 * np.sin(2 * np.pi * 1.7 * t))
    env = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.06)
    return n * am * env

def swish(d=0.2):
    t = tt(d); return bandnoise(d, 1500, 9000) * np.sin(np.pi * t / d) ** 2

for i, P in enumerate(POP):
    if i > 0:
        add(scribble(0.40, 13, 1800, 5500), P - 1.02, 0.05, pan=0.15)   # pen line art
        add(scribble(0.26, 9, 2500, 8000), P - 0.60, 0.045, pan=0.15)   # coloured pencil
        add(swish(0.12), P - 0.30, 0.04)                                 # title wipe
    else:
        add(scribble(0.4, 9, 2500, 8000), 0.0, 0.04)
    add(pop_sfx(), P - 0.01, 0.32)

# parade sparkle
for k in range(14):
    f = midi(int(rng.choice([84, 86, 88, 91, 93, 96, 98, 100])))
    add(bell(f, 0.9), 28.85 + k * 0.036 + rng.random() * 0.02, 0.07, pan=float(rng.uniform(-0.6, 0.6)))

# closing sheet: title outline, list ticks, pill, final chord
add(scribble(0.38, 12, 1800, 6000), 32.04, 0.05)
for i in range(15):
    t0 = 32.44 + i * 0.024
    add(bandnoise(0.03, 3000, 9000) * np.exp(-tt(0.03) * 150), t0, 0.06, pan=(-0.2 if i < 8 else 0.2))
add(swish(0.22), 32.87, 0.05)
for m, g in ((60, 0.14), (64, 0.12), (67, 0.12), (72, 0.12), (79, 0.06)):
    add(marimba(midi(m), 2.0, 0.8), 33.06, g)
    add(bell(midi(m + 12), 1.6), 33.08, g * 0.25)

# master: gentle fade in/out, normalise to -1 dBFS
tg = np.arange(N) / SR
fade = np.minimum(1, tg / 0.03) * np.clip((DUR - tg) / 1.2, 0, 1) ** 0.7
L *= fade; R *= fade
peak = max(np.abs(L).max(), np.abs(R).max()); g = 10 ** (-1 / 20) / peak
st = (np.stack([L, R], 1) * g * 32767).astype(np.int16)
os.makedirs('out', exist_ok=True)
with wave.open('out/audio.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print('wrote out/audio.wav', st.shape[0] / SR, 's')
