"""Efek suara gaya drama China (dracin), disintesis sendiri tanpa dependency → public/sfx/dracin-*.wav

Jalankan ulang:  python3 scripts/make_sfx_dracin.py

- dracin-dung     : pukulan taiko berat untuk tiap "zoom dramatis" (dung!)
- dracin-gong     : gong besar (parsial tak harmonis, gaung panjang) untuk momen puncak
- dracin-guzheng  : petikan kecapi turun-naik (skala pentatonik) untuk pembuka / VS
- dracin-zap      : kilat pendek (desis + retak) untuk VS
- dracin-erhu     : sapuan erhu dramatis (senar digesek, luncur naik + vibrato melebar) di atas dengung
                    senar rendah + gulungan taiko pelan — musik pembuka tiap giliran penanya
Format sama dengan make_sfx_comedy.py: mono 44.1 kHz, puncak −6 dBFS, ≥0.5 dtk.
"""

import math
import random
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))
from make_sfx_comedy import SR, write, env  # noqa: E402


def dung():
    n = int(SR * 0.9)
    rnd = random.Random(7)
    out = []
    for i in range(n):
        t = i / SR
        f = 58 + 60 * math.exp(-t / 0.05)  # nada turun cepat (kulit taiko)
        body = math.sin(2 * math.pi * f * t) * env(t, 0.002, 0.28)
        slap = (rnd.random() * 2 - 1) * env(t, 0.001, 0.018) * 0.6
        out.append(body + slap)
    return out


def gong():
    n = int(SR * 3.2)
    parts = [(98, 1.0, 2.6), (147.3, 0.55, 2.0), (211.7, 0.45, 1.6), (263.1, 0.35, 1.2), (348.9, 0.25, 0.9), (431.2, 0.18, 0.7)]
    rnd = random.Random(3)
    out = []
    for i in range(n):
        t = i / SR
        # "bloom": parsial atas naik sedikit sesudah pukulan (khas gong)
        s = 0.0
        for k, (f, a, d) in enumerate(parts):
            bloom = 1 - math.exp(-t / (0.05 + 0.03 * k))
            s += a * math.sin(2 * math.pi * f * t * (1 + 0.004 * math.exp(-t / 0.4))) * env(t, 0.004, d) * (0.5 + 0.5 * bloom)
        s += (rnd.random() * 2 - 1) * env(t, 0.001, 0.03) * 0.4
        out.append(s)
    return out


def pluck(freq, dur, seed):
    """Karplus-Strong: senar dipetik."""
    rnd = random.Random(seed)
    p = max(2, int(SR / freq))
    buf = [rnd.random() * 2 - 1 for _ in range(p)]
    out = []
    for i in range(int(SR * dur)):
        a = buf[i % p]
        b = buf[(i + 1) % p]
        buf[i % p] = 0.4985 * (a + b)
        out.append(a)
    return out


def guzheng():
    # glissando turun lalu satu petikan panjang (pentatonik D: D E F# A B)
    notes = [1174.7, 987.8, 880.0, 740.0, 659.3, 587.3, 493.9, 440.0]
    step = int(SR * 0.045)
    total = step * len(notes) + int(SR * 1.6)
    out = [0.0] * total
    for k, f in enumerate(notes):
        tone = pluck(f, 1.2, 10 + k)
        for i, x in enumerate(tone):
            out[k * step + i] += x * (0.55 if k < len(notes) - 1 else 1.0)
    last = pluck(293.7, 1.6, 99)
    for i, x in enumerate(last):
        out[step * len(notes) + i] += x * 0.9
    return out


def zap():
    n = int(SR * 0.6)
    rnd = random.Random(11)
    out = []
    for i in range(n):
        t = i / SR
        crack = (rnd.random() * 2 - 1) * env(t, 0.001, 0.06)
        buzz = math.sin(2 * math.pi * (900 - 700 * t) * t) * env(t, 0.003, 0.12) * 0.5
        out.append(crack + buzz)
    return out


def erhu():
    """Senar gesek ala erhu: luncur A3→D4, tahan dengan vibrato yang melebar, cengkok naik ke E4 lalu turun ke D4."""
    dur = 2.6
    n = int(SR * dur)
    rnd = random.Random(21)
    # kontur nada (detik, Hz) — diinterpolasi log
    pts = [(0.0, 220.0), (0.28, 293.7), (1.05, 293.7), (1.25, 329.6), (1.55, 329.6), (1.8, 293.7), (dur, 293.7)]

    def pitch(t):
        for (t0, f0), (t1, f1) in zip(pts, pts[1:]):
            if t <= t1:
                u = (t - t0) / max(1e-6, t1 - t0)
                u = u * u * (3 - 2 * u)
                return f0 * (f1 / f0) ** u
        return pts[-1][1]

    out = []
    ph = 0.0
    drone_ph = 0.0
    bow = 0.0
    for i in range(n):
        t = i / SR
        vib_depth = 0.004 + 0.016 * min(1.0, max(0.0, (t - 0.35) / 0.9))
        f = pitch(t) * (1 + vib_depth * math.sin(2 * math.pi * 5.6 * t))
        ph += 2 * math.pi * f / SR
        # bunyi gesek: harmonik ber-amplitudo 1/k, harmonik ganjil sedikit ditonjolkan (sengau)
        tone = sum((1.0 / k) * (1.25 if k % 2 else 0.8) * math.sin(k * ph) for k in range(1, 9))
        amp = min(1.0, t / 0.12) * (0.85 + 0.15 * math.sin(2 * math.pi * 0.9 * t)) * (1 - max(0.0, (t - 1.9) / (dur - 1.9)) ** 1.5)
        bow += 0.08 * ((rnd.random() * 2 - 1) - bow)
        voice = (tone * 0.32 + bow * 0.35) * amp
        # dengung senar rendah (D2 + A2) mengembang lalu memudar
        drone_ph += 2 * math.pi * 73.4 / SR
        drone = (math.sin(drone_ph) + 0.6 * math.sin(1.5 * drone_ph) + 0.3 * math.sin(2 * drone_ph)) * min(1.0, t / 0.6) * math.exp(-max(0.0, t - 1.2) / 0.8) * 0.28
        # gulungan taiko pelan (4 pukulan makin keras)
        drum = 0.0
        for j, at in enumerate((0.0, 0.16, 0.3, 0.42)):
            dt = t - at
            if 0 <= dt < 0.5:
                drum += (0.3 + 0.18 * j) * math.sin(2 * math.pi * (52 + 40 * math.exp(-dt / 0.04)) * dt) * env(dt, 0.002, 0.16)
        out.append(voice + drone + drum * 0.8)
    return out


if __name__ == "__main__":
    write("dracin-erhu.wav", erhu())
    write("dracin-dung.wav", dung())
    write("dracin-gong.wav", gong())
    write("dracin-guzheng.wav", guzheng())
    write("dracin-zap.wav", zap())
    print("✔ public/sfx/dracin-{dung,gong,guzheng,zap}.wav")
