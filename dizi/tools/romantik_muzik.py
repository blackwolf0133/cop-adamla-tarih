"""Romantik, yavaş bir piyano + yaylı + arp parçası (FluidR3 GM soundfont), video bölümlerine oturur.
  python3 romantik_muzik.py <çıktı.wav> [süre]
75 BPM, bir ölçü 3.2 sn: 0 giriş (Bm) · 3.2 G · 6.4 D (çello girer) · 9.6 A (yaylılar yükselir) · 12.8 D gün doğumu (arp + tam yaylı)
· 16 Bm/G · 19.2 Em7/A7 · 22.4 D kapanış (çınlar)."""
import subprocess
import sys

import numpy as np
import fluidsynth

SR = 48000
SF = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
out = sys.argv[1]
SURE = float(sys.argv[2]) if len(sys.argv) > 2 else 27.0
BPM = 75
B = 60 / BPM
BAR = 4 * B
# akorlar (kök MIDI, aralıklar); yarım ölçülük akor için liste
CH = {"Bm": (47, (0, 3, 7)), "G": (43, (0, 4, 7)), "D": (50, (0, 4, 7)), "A": (45, (0, 4, 7)),
      "Em7": (40, (0, 3, 7, 10)), "A7": (45, (0, 4, 7, 10))}
PROG = [["Bm"], ["G"], ["D"], ["A"], ["D"], ["Bm", "G"], ["Em7", "A7"], ["D"]]
MEL = [  # (ölçü, vuruş, süre, nota)
    (0, 0, 1.5, 78), (0, 1.5, .5, 76), (0, 2, 1, 74), (0, 3, 1, 73),
    (1, 0, 2, 71), (1, 2, 1, 74), (1, 3, 1, 79),
    (2, 0, 2.5, 78), (2, 2.5, .5, 76), (2, 3, 1, 74),
    (3, 0, 1.5, 76), (3, 1.5, .5, 78), (3, 2, 2, 81),
    (4, 0, 3, 81), (4, 3, .5, 79), (4, 3.5, .5, 78),
    (5, 0, 1.5, 78), (5, 1.5, .5, 76), (5, 2, 2, 74),
    (6, 0, 1, 79), (6, 1, 1, 78), (6, 2, 1, 76), (6, 3, 1, 73),
    (7, 0, 4, 74),
]
rg = np.random.default_rng(3)
ev = []          # (zaman, tür, kanal, a, b)
on = lambda t, ch, n, v, d: (ev.append((max(0, t), "on", ch, n, int(v))), ev.append((max(0, t) + d, "off", ch, n, 0)))
cc = lambda t, ch, c, v: ev.append((max(0, t), "cc", ch, c, int(v)))
PIA, STR, CEL, HARP, VLN = 0, 1, 2, 3, 4
for b, akorlar in enumerate(PROG):
    t0 = b * BAR
    son = b == len(PROG) - 1
    dyn = [.62, .66, .72, .8, .95, .8, .78, .7][b]
    for k, ad in enumerate(akorlar):
        kok, iv = CH[ad]
        ta = t0 + k * BAR / len(akorlar)
        bl = BAR / len(akorlar)
        # piyano sol el: kırık akor sekizlikler (kök - beşli - onlu - beşli ...)
        desen = [0, 2, 1 + 12, 2, 0 + 12, 2, 1 + 12, 2]
        pcs = [kok - 12, kok - 12 + iv[2], kok - 12 + iv[1] + 12]
        nst = int(round(bl / (B / 2)))
        for i in range(nst if not son else 4):
            n = kok - 12 if i % 4 == 0 else (kok - 12 + iv[2] if i % 2 else kok + iv[1])
            if son:
                n = [kok - 12, kok - 12 + 7, kok + 4, kok + 7][i]
            v = (54 if i % 4 == 0 else 40) * dyn + rg.uniform(-3, 3)
            on(ta + i * B / 2 + rg.uniform(0, .012), PIA, n, v, B * 1.6 if not son else 5.0)
        # yaylı akor (2. ölçüden), çello kök (3. ölçüden)
        if b >= 1:
            for d in iv[:3]:
                on(ta - .05, STR, kok + 12 + d, 70, bl + (3.5 if son else .05))
        if b >= 2:
            on(ta - .05, CEL, kok - 12, 74, bl + (3.5 if son else .05))
    # yaylı ifade (crescendo / decrescendo) — CC11
    for j in range(9):
        u = j / 8
        if b == 1:
            v = 30 + 25 * u
        elif b == 2:
            v = 55 + 10 * u
        elif b == 3:
            v = 65 + 45 * u                    # gün doğumuna doğru kabarır
        elif b == 4:
            v = 115 - 10 * u
        elif b in (5, 6):
            v = 95 - 10 * u if b == 5 else 85 + 10 * np.sin(u * np.pi)
        else:
            v = 90 - 50 * u
        cc(t0 + u * BAR, STR, 11, v)
        cc(t0 + u * BAR, CEL, 11, min(127, v + 5))
# melodi: piyano (sağ el), gün doğumunda kemanlar da çalar (bir oktav yüksek değil, aynı ses: sıcak)
for b, bt, d, n in MEL:
    t = b * BAR + bt * B + rg.uniform(0, .015)
    vel = [70, 72, 76, 82, 92, 80, 78, 74][b]
    on(t, PIA, n, vel, d * B * .98 + (2.5 if b == 7 else 0))
    if b in (3, 4, 5, 6):
        on(t + .02, VLN, n, 78, d * B * 1.0 + (0 if b < 6 else .05))
# gün doğumu: arp glissandosu (D majör, aşağıdan yukarı) ve kapanışta yumuşak arp
for i, n in enumerate([62, 66, 69, 74, 78, 81, 86, 90, 93]):
    on(4 * BAR - .55 + i * .06, HARP, n, 70 - i * 2, 3.0)
for i, n in enumerate([62, 66, 69, 74, 78, 81]):
    on(7 * BAR + .4 + i * .11, HARP, n, 58, 4.0)
cc(0, VLN, 11, 90)

fs = fluidsynth.Synth(samplerate=float(SR), gain=0.45)
sf = fs.sfload(SF)
for ch, prog in ((PIA, 0), (STR, 49), (CEL, 42), (HARP, 46), (VLN, 40)):
    fs.program_select(ch, sf, 0, prog)
    fs.cc(ch, 91, 0); fs.cc(ch, 93, 0)
fs.cc(PIA, 7, 112); fs.cc(STR, 7, 88); fs.cc(CEL, 7, 82); fs.cc(HARP, 7, 92); fs.cc(VLN, 7, 72)
fs.cc(PIA, 10, 60); fs.cc(STR, 10, 70); fs.cc(CEL, 10, 50); fs.cc(HARP, 10, 84); fs.cc(VLN, 10, 54)
ev.sort(key=lambda e: (e[0], 0 if e[1] == "off" else 1))
N = int((SURE + 1) * SR)
buf = np.zeros((N, 2), np.float32)
pos = 0
for t, typ, ch, a, b_ in ev + [(SURE + 1, "end", 0, 0, 0)]:
    i = min(N, int(t * SR))
    if i > pos:
        buf[pos:i] = fs.get_samples(i - pos).reshape(-1, 2).astype(np.float32) / 32768.0
        pos = i
    if typ == "on":
        fs.noteon(ch, a, b_)
    elif typ == "off":
        fs.noteoff(ch, a)
    elif typ == "cc":
        fs.cc(ch, a, b_)
fs.delete()
x = buf.T.astype(np.float64)
# yankı: uzun, yumuşak salon (üstel sönümlü gürültü, tizi hızlı söner)
L = int(2.8 * SR)
tt = np.arange(L) / SR
ir = np.stack([np.random.default_rng(s).standard_normal(L) for s in (1, 2)]) * np.exp(-tt / .62)
from numpy.fft import rfft, irfft
def lowpass(sig, fc):
    X = rfft(sig, axis=-1); f = np.fft.rfftfreq(sig.shape[-1], 1 / SR); X *= 1 / np.sqrt(1 + (f / fc) ** 4); return irfft(X, sig.shape[-1], axis=-1)
ir = lowpass(ir, 3500); ir[:, :int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR)); ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
n = x.shape[1] + L
wet = np.stack([irfft(rfft(x[c], n) * rfft(ir[c], n), n)[:x.shape[1]] for c in range(2)])
y = x * .78 + wet * .42
y = lowpass(y, 9000)
y = y[:, :int(SURE * SR)]
f = int(1.2 * SR); y[:, -f:] *= np.linspace(1, 0, f) ** 1.5
y[:, :int(.05 * SR)] *= np.linspace(0, 1, int(.05 * SR))
y /= np.abs(y).max() / .7
tmp = out + ".raw.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", tmp], input=y.T.astype(np.float32).tobytes(), check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), out], check=True)
import os; os.remove(tmp)
print("ok", out)
