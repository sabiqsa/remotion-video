#!/usr/bin/env python3
"""Musik latar "Kenapa Pas Pilek Makanan Hambar?" (microdrama) — PAS DURASI per babak, tanpa loop.

    python3 scripts/make_bgm_pilek.py   → public/sfx/bgm/pilek-{hook,tegang,komedi,cliff,haru,outro}.wav

Tiap bagian disintesis sepanjang babaknya, dengan tempo dihitung supaya ketukan besar jatuh tepat di
ketukan cerita (bentakan "HAMBAR!", gebrak "NGGAK", freeze, "rasanya?!", "ENAK!") dan frasa selesai
pas di akhir babak (tidak terpotong di tengah frasa seperti musik loop).

Waktu T dibaca langsung dari timeline src/PilekHambar (scripts/pilek_timeline.ts), jadi cukup jalankan ulang
script ini setiap naskah/VO berubah.
Pemakaian di Overlay.tsx: <Bgm src=... a={awal} b={akhir}> dengan awal = T[...] yang sama dengan di sini.
"""

import json
import os
import random
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from make_bgm_istana import BASS, ERHU, PLUCK, SR, STR, block, drum, hz, table, tone, write  # noqa: E402

PIANO = table([1, 0.45, 0.22, 0.12, 0.07, 0.04, 0.02])
BELL = table([1, 0, 0.4, 0, 0.25, 0, 0.12])

def load_timeline():
    """timeline (detik absolut) langsung dari src/PilekHambar (script.ts + beats.ts) lewat esbuild → node"""
    root = os.path.join(os.path.dirname(__file__), "..")
    out = os.path.join(root, "node_modules", ".cache", "pilek-timeline.mjs")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    ext = [f"--external:{x}" for x in ("remotion", "@remotion/*", "react", "react-dom", "three", "@react-three/*")]
    subprocess.run(["npx", "esbuild", "scripts/pilek_timeline.ts", "--bundle", "--platform=node", "--format=esm",
                    f"--outfile={out}", "--log-level=error", *ext], cwd=root, check=True)
    try:
        return json.loads(subprocess.run(["node", out], cwd=root, check=True, capture_output=True, text=True).stdout)
    finally:
        os.remove(out)


T = load_timeline()
# awal tiap bagian (harus sama dengan `a` di Overlay.tsx)
A = {
    "hook": 0.0,
    "tegang": T["D4"] - 0.1,
    "komedi": T["p1"] + 0.1,
    "cliff": T["D9"] - 0.05,
    "haru": T["p3"] + 0.1,
    "outro": T["slump"] + 0.2,
}
B = {
    "hook": T["scratch"],
    "tegang": T["p1"],
    "komedi": T["D9"] - 0.05,
    "cliff": T["p3"],
    "haru": T["whisper"] - 0.05,
    "outro": T["komenEnd"],
}


def buf_for(name, tail=0.3):
    return [0.0] * int((B[name] - A[name] + tail) * SR)


def chord(buf, at, notes, dur, amp, tab=STR, attack=0.4, release=0.5, decay=None):
    for n in notes:
        tone(buf, at, dur, hz(n), tab, amp, attack=attack, release=release, decay=decay)


def hook():
    """0 → scratch. Tegang menunggu (detak senar E–F) → STAB di "HAMBAR!" → piano sendu (biru menangis)."""
    buf = buf_for("hook")
    slam = T["slam"] - A["hook"]
    # drone A minor rendah, naik pelan sampai bentakan
    chord(buf, 0, ["A2", "E3"], slam - 0.05, 0.12, attack=1.6, release=0.05)
    # detak suspense: E4/F4 bergantian tiap 0.5 dtk, makin keras menjelang bentakan
    t = 1.0
    i = 0
    while t < slam - 0.2:
        k = (t - 1.0) / (slam - 1.2)
        tone(buf, t, 0.08, hz("E4" if i % 2 == 0 else "F4"), PLUCK, 0.08 + 0.12 * k, attack=0.003, decay=0.14)
        t += 0.5
        i += 1
    # STAB tepat di "HAMBAR!"
    drum(buf, slam, 1.0, f0=44, dec=0.55)
    chord(buf, slam, ["A1", "A2", "E3", "A3", "C4"], 0.1, 0.16, attack=0.005, decay=1.4)
    # piano sendu: 2 bar Am | F→G, pas sampai scratch
    start = slam + 0.35
    beat = (T["scratch"] - A["hook"] - start) / 8
    for b, (root, ch) in enumerate([("A2", ["A3", "C4", "E4"]), ("F2", ["F3", "A3", "C4"])]):
        t0 = start + b * beat * 4
        tone(buf, t0, 0.1, hz(root), PIANO, 0.3, attack=0.004, decay=1.6)
        for j, n in enumerate([ch[0], ch[1], ch[2], ch[1]] * 2):
            tone(buf, t0 + j * beat / 2, 0.1, hz(n), PIANO, 0.12, attack=0.004, decay=0.8)
        chord(buf, t0, [n[:-1] + str(int(n[-1]) - 1) for n in ch], beat * 4 - 0.1, 0.035, attack=0.5, release=0.3)
    for n, at, d in [("E5", 0, 1.5), ("D5", 1.5, 0.5), ("C5", 2, 2), ("C5", 4, 1), ("A4", 5, 1), ("B4", 6, 2)]:
        tone(buf, start + at * beat, 0.1, hz(n), PIANO, 0.2, attack=0.004, decay=0.8 + d * 0.5)
    write("pilek-hook.wav", buf)


def tegang():
    """"ibu NGGAK pilek!" → taiko tiap ketuk → HANTAMAN di freeze, erhu tinggi menggantung sampai p1."""
    buf = buf_for("tegang")
    deny = T["deny"] - A["tegang"]
    frz = T["freeze"] - A["tegang"]
    end = B["tegang"] - A["tegang"]
    chord(buf, 0, ["D2", "A2"], end, 0.16, attack=0.3, release=0.2)
    drum(buf, deny, 1.0, f0=48, dec=0.45)
    tone(buf, deny, 0.5, hz("D5"), ERHU, 0.18, attack=0.02, release=0.4, glide=0.1)
    beat = (frz - deny) / 4
    for k in range(1, 4):
        drum(buf, deny + k * beat, 0.45 + 0.1 * k)
        drum(buf, deny + k * beat + 0.28, 0.25)
    for n, at, d in [("A4", 0.5, 1.0), ("C5", 1.5, 0.6), ("A4", 2.1, 0.6), ("G4", 2.7, 0.7)]:
        tone(buf, deny + at * beat / 1.0 * 0.9, d, hz(n), ERHU, 0.16, attack=0.1, release=0.25, vib=0.012, glide=0.1)
    drum(buf, frz, 1.0, f0=42, dec=0.7)
    chord(buf, frz, ["D2", "A2", "D3"], 0.1, 0.2, attack=0.005, decay=1.5)
    tone(buf, frz + 0.05, end - frz - 0.2, hz("A5"), ERHU, 0.14, attack=0.15, release=0.15, vib=0.015)
    write("pilek-tegang.wav", buf)


def komedi():
    """ujian lidah (p1–p2): guzheng lincah, tempo dipas supaya 10 bar selesai tepat sebelum d9."""
    rnd = random.Random(7)
    buf = buf_for("komedi")
    length = B["komedi"] - A["komedi"]
    bars = 10
    beat = length / (bars * 4)
    bass = ["D2", "A2", "B2", "A2", "G2", "A2", "D2", "A2"]
    mel = ["D5", None, "F#5", "E5", "D5", "A4", None, "B4",
           "A4", "B4", "D5", None, "E5", "F#5", "A5", None,
           "F#5", None, "E5", "D5", "B4", "A4", "B4", None,
           "D5", "E5", "D5", "B4", "A4", None, "D5", None]
    for b in range(bars):
        t0 = b * beat * 4
        last = b == bars - 1
        for i in range(4):
            n = bass[(b % 2) * 4 + i]
            if last and i > 0:
                break
            tone(buf, t0 + i * beat, 0.2, hz(n), BASS, 0.32, attack=0.004, decay=0.18)
            if i % 2 == 1:
                block(buf, t0 + i * beat, 0.22, rnd)
        for i in range(8):
            n = mel[(b % 4) * 8 + i]
            if last:
                # penutup: D5–A4 lalu diam (menunggu pertanyaan mertua)
                n = {0: "D5", 1: "A4"}.get(i)
            if n:
                tone(buf, t0 + i * beat / 2, 0.12, hz(n), PLUCK, 0.24, attack=0.003, decay=0.16)
                tone(buf, t0 + i * beat / 2 + 0.008, 0.12, hz(n) * 2, PLUCK, 0.05, attack=0.003, decay=0.08)
    write("pilek-komedi.wav", buf)


def cliff():
    """"terus... kenapa sop kamu tetap nggak ada rasanya?!": detak jantung makin rapat → HANTAMAN di "rasanya"."""
    buf = buf_for("cliff")
    hit = T["cliff"] - A["cliff"]
    end = B["cliff"] - A["cliff"]
    chord(buf, 0, ["D2", "G#2"], hit - 0.02, 0.14, attack=0.8, release=0.02)
    tone(buf, 0.2, hit - 0.25, hz("D4"), STR, 0.05, attack=hit - 0.3, release=0.02, vib=0.02)
    t, gap = 0.25, 0.7
    while t < hit - 0.12:
        drum(buf, t, 0.35 + 0.3 * t / hit, f0=60, dec=0.12)
        drum(buf, t + 0.16, 0.2, f0=60, dec=0.1)
        t += gap
        gap = max(0.3, gap * 0.85)
    drum(buf, hit, 1.0, f0=40, dec=0.8)
    chord(buf, hit, ["D2", "G#2", "D3", "F3"], 0.1, 0.18, attack=0.005, decay=1.8)
    tone(buf, hit + 0.1, end - hit - 0.3, hz("D2"), STR, 0.1, attack=0.3, release=0.2)
    write("pilek-cliff.wav", buf)


def haru():
    """sop penebusan (p3–tips): piano hangat C mayor, 4 bar pas sampai "ENAK!" → akor penuh + kilau, tahan sampai bisikan."""
    buf = buf_for("haru")
    enak = T["enak"] - A["haru"]
    end = B["haru"] - A["haru"]
    beat = enak / 16
    prog = [("C3", ["C4", "E4", "G4"]), ("A2", ["A3", "C4", "E4"]), ("F2", ["F3", "A3", "C4"]), ("G2", ["G3", "B3", "D4"])]
    for b, (root, ch) in enumerate(prog):
        t0 = b * beat * 4
        k = b / 3  # makin penuh menjelang "ENAK!"
        tone(buf, t0, 0.1, hz(root), PIANO, 0.26, attack=0.004, decay=1.8)
        for j, n in enumerate([ch[0], ch[1], ch[2], ch[1]] * 2):
            tone(buf, t0 + j * beat / 2, 0.1, hz(n), PIANO, 0.1 + 0.03 * k, attack=0.004, decay=0.9)
        if b >= 2:  # senar masuk saat sop jahe disajikan, crescendo ke "ENAK!"
            chord(buf, t0, [n[:-1] + str(int(n[-1]) - 1) for n in ch] + [ch[0]], beat * 4 - 0.05, 0.03 + 0.03 * (b - 2),
                  attack=beat * 3, release=0.1)
    for n, at, d in [("E5", 0, 2), ("G5", 2, 1), ("E5", 3, 1), ("C5", 4, 2), ("E5", 6, 2),
                     ("A5", 8, 1.5), ("G5", 9.5, 0.5), ("F5", 10, 2), ("D5", 12, 1), ("F5", 13, 1), ("G5", 14, 2)]:
        tone(buf, at * beat, 0.1, hz(n), PIANO, 0.17, attack=0.004, decay=0.9 + d * 0.4)
    # "ENAK!": akor C penuh + kilau lonceng, ditahan sampai bisikan
    drum(buf, enak, 0.5, f0=55, dec=0.4)
    chord(buf, enak, ["C2", "C3", "G3", "C4", "E4", "G4"], end - enak, 0.07, attack=0.02, release=0.1)
    tone(buf, enak, 0.1, hz("C3"), PIANO, 0.3, attack=0.004, decay=2.0)
    for j, n in enumerate(["C6", "E6", "G6", "C7"]):
        tone(buf, enak + 0.05 + j * 0.08, 0.1, hz(n), BELL, 0.08, attack=0.002, decay=0.7)
    write("pilek-haru.wav", buf)


def outro():
    """komen: guzheng ceria 3 bar, ditutup akor "ta-da" yang habis tepat di akhir konten."""
    rnd = random.Random(3)
    buf = buf_for("outro")
    length = B["outro"] - A["outro"]
    beat = length / 12
    mel = ["A4", "B4", "D5", None, "E5", "D5", "B4", None, "D5", "E5", "F#5", None, "E5", "F#5", "A5", None]
    for b in range(2):
        t0 = b * beat * 4
        for i, n in enumerate(["D2", "A2", "G2", "A2"]):
            tone(buf, t0 + i * beat, 0.2, hz(n), BASS, 0.3, attack=0.004, decay=0.18)
            if i % 2 == 1:
                block(buf, t0 + i * beat, 0.2, rnd)
        for i in range(8):
            n = mel[b * 8 + i]
            if n:
                tone(buf, t0 + i * beat / 2, 0.12, hz(n), PLUCK, 0.22, attack=0.003, decay=0.16)
    t0 = 8 * beat
    tone(buf, t0, 0.2, hz("D2"), BASS, 0.34, attack=0.004, decay=0.5)
    for n in ("D4", "F#4", "A4", "D5"):
        tone(buf, t0, 0.1, hz(n), PLUCK, 0.16, attack=0.003, decay=0.9)
    drum(buf, t0, 0.35, f0=70, dec=0.2)
    write("pilek-outro.wav", buf)


if __name__ == "__main__":
    for k in A:
        print(f"• {k}: {A[k]:.2f} → {B[k]:.2f} ({B[k] - A[k]:.2f} dtk)")
    hook()
    tegang()
    komedi()
    cliff()
    haru()
    outro()
