#!/usr/bin/env python3
"""Musik latar "Istana Tubuh" (drama dracin) — disintesis sendiri, tanpa sampel luar.

    python3 scripts/make_bgm_istana.py   → public/sfx/bgm/istana-{tegang,komedi,swell}.wav

- tegang  (16 dtk, loop): drone D2+A2, detak taiko "dum-dum" tiap 2 ketuk (60 bpm), erhu melodi minor
          pentatonik panjang ber-vibrato. Untuk titah kaisar & klimaks senja.
- komedi  (8 dtk, loop): petikan guzheng lincah D mayor pentatonik (120 bpm, staccato), bas petik,
          ketukan blok kayu. Untuk babak pasien.
- swell   (3.2 dtk): akor senar naik (crescendo) + gulungan taiko → hantaman. Untuk kartu judul & bersambung.

Semua mono 44.1 kHz, puncak dinormalisasi ke −6 dBFS (dicampur pelan di bawah dialog).
"""

import math
import os
import random
import struct
import wave

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx", "bgm")


def table(harm):
    """satu periode gelombang dari daftar amplitudo harmonik"""
    n = 2048
    return [sum(a * math.sin(2 * math.pi * (k + 1) * i / n) for k, a in enumerate(harm)) for i in range(n)]


ERHU = table([1, 0.62, 0.48, 0.3, 0.26, 0.16, 0.12, 0.08])
PLUCK = table([1, 0.5, 0.33, 0.2, 0.12, 0.06])
BASS = table([1, 0.35, 0.12])
STR = table([1, 0.5, 0.33, 0.25, 0.2, 0.16, 0.14, 0.12])


def hz(note):
    """nama nada (mis. 'D4', 'F#3') → Hz"""
    names = {"C": -9, "C#": -8, "D": -7, "D#": -6, "E": -5, "F": -4, "F#": -3, "G": -2, "G#": -1, "A": 0, "A#": 1, "B": 2}
    n, o = note[:-1], int(note[-1])
    return 440.0 * 2 ** ((names[n] + (o - 4) * 12) / 12)


def tone(buf, at, dur, f, tab, amp, attack=0.01, release=0.1, vib=0.0, decay=None, glide=0.0):
    """tambahkan satu nada ke buf (list float) mulai `at` detik"""
    i0 = int(at * SR)
    n = int((dur + release) * SR)
    ph = 0.0
    L = len(tab)
    for i in range(n):
        if i0 + i >= len(buf):
            break
        t = i / SR
        ff = f * (1 + vib * min(1.0, t / 0.4) * math.sin(2 * math.pi * 5.5 * t))
        if glide and t < glide:
            ff *= 2 ** (-(1 - t / glide) * 2 / 12)
        ph = (ph + ff * L / SR) % L
        if decay:
            e = min(1.0, t / attack) * math.exp(-t / decay)
        else:
            e = min(1.0, t / attack) * (1.0 if t < dur else max(0.0, 1 - (t - dur) / release))
        buf[i0 + i] += amp * e * tab[int(ph)]


def drum(buf, at, amp, f0=55, dec=0.22):
    i0 = int(at * SR)
    for i in range(int(0.6 * SR)):
        if i0 + i >= len(buf):
            break
        t = i / SR
        f = f0 + 70 * math.exp(-t / 0.03)
        buf[i0 + i] += amp * math.sin(2 * math.pi * f * t) * math.exp(-t / dec)


def block(buf, at, amp, rnd):
    i0 = int(at * SR)
    for i in range(int(0.06 * SR)):
        if i0 + i >= len(buf):
            break
        t = i / SR
        buf[i0 + i] += amp * (math.sin(2 * math.pi * 1250 * t) * 0.8 + (rnd.random() * 2 - 1) * 0.2) * math.exp(-t / 0.012)


def write(name, buf, peak_db=-6.0, loop_fade=0.0):
    if loop_fade:
        # sambungan loop mulus: ekor dicampur ke kepala
        n = int(loop_fade * SR)
        for i in range(n):
            k = i / n
            buf[i] = buf[i] * k + buf[len(buf) - n + i] * (1 - k)
        del buf[len(buf) - n :]
    pk = max(1e-9, max(abs(x) for x in buf))
    g = 10 ** (peak_db / 20) / pk
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name)
    with wave.open(path, "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, x * g)) * 32767)) for x in buf))
    print(f"✔ {path} ({len(buf) / SR:.1f} dtk)")


def tegang():
    dur = 16.0
    buf = [0.0] * int((dur + 1.0) * SR)
    # drone D2 + A2, napas pelan
    tone(buf, 0, dur + 0.9, hz("D2"), STR, 0.22, attack=1.5, release=0.1)
    tone(buf, 0, dur + 0.9, hz("A2"), STR, 0.14, attack=2.0, release=0.1)
    # taiko dum-dum tiap 2 detik
    for b in range(9):
        drum(buf, b * 2.0, 0.5)
        drum(buf, b * 2.0 + 0.32, 0.32)
    # erhu: melodi D minor pentatonik, nada panjang
    mel = [("A4", 0.5, 1.8), ("C5", 2.4, 0.8), ("A4", 3.2, 0.6), ("G4", 3.8, 2.0), ("F4", 6.2, 1.0), ("G4", 7.2, 0.6), ("A4", 7.8, 2.2),
           ("D5", 10.4, 1.4), ("C5", 11.8, 0.6), ("A4", 12.4, 0.8), ("G4", 13.2, 0.6), ("A4", 13.8, 2.0)]
    for n, at, d in mel:
        tone(buf, at, d, hz(n), ERHU, 0.2, attack=0.12, release=0.35, vib=0.012, glide=0.12)
    write("istana-tegang.wav", buf, loop_fade=1.0)


def komedi():
    dur = 8.0
    rnd = random.Random(7)
    buf = [0.0] * int((dur + 0.3) * SR)
    beat = 0.5  # 120 bpm
    # bas petik: D A B A | G A D A
    bass = ["D2", "A2", "B2", "A2", "G2", "A2", "D2", "A2"] * 2
    for i, n in enumerate(bass):
        tone(buf, i * beat, 0.2, hz(n), BASS, 0.32, attack=0.004, decay=0.18)
    # melodi guzheng D mayor pentatonik, staccato + loncatan lucu
    mel = ["D5", None, "F#5", "E5", "D5", "A4", None, "B4",
           "A4", "B4", "D5", None, "E5", "F#5", "A5", None,
           "F#5", None, "E5", "D5", "B4", "A4", "B4", None,
           "D5", "E5", "D5", "B4", "A4", None, "D5", None]
    for i, n in enumerate(mel):
        if n:
            tone(buf, i * beat / 2, 0.12, hz(n), PLUCK, 0.24, attack=0.003, decay=0.16)
            tone(buf, i * beat / 2 + 0.008, 0.12, hz(n) * 2, PLUCK, 0.05, attack=0.003, decay=0.08)
    # blok kayu di ketuk 2 & 4
    for i in range(16):
        if i % 2 == 1:
            block(buf, i * beat, 0.22, rnd)
    write("istana-komedi.wav", buf, loop_fade=0.3)


def swell():
    dur = 3.2
    buf = [0.0] * int((dur + 1.4) * SR)
    # akor senar D minor naik pelan (crescendo)
    for n, a in (("D3", 0.2), ("A3", 0.16), ("D4", 0.14), ("F4", 0.12), ("A4", 0.1)):
        i0 = 0
        f = hz(n)
        L = len(STR)
        ph = 0.0
        for i in range(int(dur * SR)):
            t = i / SR
            ph = (ph + f * (1 + 0.004 * math.sin(2 * math.pi * 5 * t)) * L / SR) % L
            buf[i0 + i] += a * (t / dur) ** 2 * STR[int(ph)]
    # gulungan taiko makin rapat ke hantaman
    t = 1.6
    gap = 0.22
    while t < dur - 0.05:
        drum(buf, t, 0.25 + 0.35 * (t - 1.6) / (dur - 1.6), f0=70, dec=0.12)
        t += gap
        gap = max(0.05, gap * 0.8)
    drum(buf, dur, 0.9, f0=48, dec=0.5)
    for n in ("D2", "D3", "A3"):
        tone(buf, dur, 0.1, hz(n), STR, 0.25, attack=0.005, decay=0.8)
    write("istana-swell.wav", buf)


if __name__ == "__main__":
    tegang()
    komedi()
    swell()
