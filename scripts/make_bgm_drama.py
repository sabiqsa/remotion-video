#!/usr/bin/env python3
"""Musik "Drama Bocil" — piano melodrama ala sinetron/drakor, disintesis sendiri (tanpa sampel luar).

    python3 scripts/make_bgm_drama.py   → public/sfx/bgm/drama-piano.wav

Piano 72 bpm, A minor: arpeggio tangan kiri Am–F–C–G + melodi sendu tangan kanan, senar lembut di bawahnya.
13.3 dtk (4 bar), mono 44.1 kHz, puncak −6 dBFS. Dipakai di cold open, berhenti mendadak di punchline.
"""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from make_bgm_istana import SR, STR, hz, table, tone, write  # noqa: E402

PIANO = table([1, 0.45, 0.22, 0.12, 0.07, 0.04, 0.02])


def piano():
    beat = 60 / 72
    bars = [("A2", ["A3", "C4", "E4"]), ("F2", ["F3", "A3", "C4"]), ("C3", ["G3", "C4", "E4"]), ("G2", ["G3", "B3", "D4"])]
    dur = beat * 4 * len(bars)
    buf = [0.0] * int((dur + 1.5) * SR)
    for b, (root, ch) in enumerate(bars):
        t0 = b * beat * 4
        tone(buf, t0, 0.1, hz(root), PIANO, 0.3, attack=0.004, decay=1.6)
        # arpeggio naik-turun per setengah ketuk
        for i, n in enumerate([ch[0], ch[1], ch[2], ch[1]] * 2):
            tone(buf, t0 + i * beat / 2, 0.1, hz(n), PIANO, 0.13, attack=0.004, decay=0.9)
        # senar lembut menahan akor
        for n in ch:
            tone(buf, t0, beat * 4 - 0.1, hz(n) / 2, STR, 0.035, attack=0.6, release=0.4)
    # melodi sendu (oktaf 5), nada panjang
    mel = [("E5", 0, 1.5), ("D5", 1.5, 0.5), ("C5", 2, 2), ("C5", 4, 1), ("A4", 5, 1), ("C5", 6, 2),
           ("G5", 8, 1.5), ("E5", 9.5, 0.5), ("D5", 10, 2), ("B4", 12, 1), ("D5", 13, 1), ("E5", 14, 2)]
    for n, at, d in mel:
        tone(buf, at * beat, 0.1, hz(n), PIANO, 0.2, attack=0.004, decay=0.9 + d * 0.5)
    write("drama-piano.wav", buf, loop_fade=0.0)


if __name__ == "__main__":
    piano()
