#!/usr/bin/env python3
"""Perbaiki timestamp kata di vo.generated.ts memakai transkrip PER KLIP (lebih akurat daripada transkrip file gabungan).

    # 1) transkrip tiap klip yang sudah dipotong
    for id in d1 d2 ...; do node scripts/transcribe.mjs public/vo/<video>/$id.wav <dir>/tr-$id.json --model small --lang id; done
    # 2) tulis ulang kata-kata di vo.generated.ts
    python3 scripts/realign_vo_words.py scripts/voiceover/<video>.json <dir>

Langkah per klip:
- kata naskah dicocokkan ke kata whisper dengan penjajaran (Needleman–Wunsch, skor = kemiripan ejaan), jadi
  "nggak"↔"gak", "lidah"↔"Lida", "lima"↔"5" (angka) tetap bisa dipasangkan atau diinterpolasi;
- kata yang tak berpasangan diinterpolasi rata di antara tetangganya;
- batas kata dirapatkan ke energi audio: awal kata yang jatuh di hening (< −40 dB) digeser ke awal suara berikutnya,
  akhir kata yang menembus hening ≥ 0.08 dtk dipotong di awal hening (mulut menutup saat jeda).
Durasi & file klip tidak diubah.
"""

import array
import difflib
import json
import math
import os
import re
import sys
import wave

HOP = 0.01
SILENT_DB = -40.0


def norm(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


def sim(a: str, b: str) -> float:
    a, b = norm(a), norm(b)
    if not a or not b:
        return 0.0
    return difflib.SequenceMatcher(None, a, b).ratio()


def align(script, heard):
    """penjajaran global; kembalikan dict indeks naskah → indeks whisper"""
    n, m = len(script), len(heard)
    gap = -0.4
    S = [[0.0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        S[i][0] = i * gap
    for j in range(1, m + 1):
        S[0][j] = j * gap
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            s = sim(script[i - 1], heard[j - 1]["word"])
            S[i][j] = max(S[i - 1][j - 1] + (s * 2 - 0.8), S[i - 1][j] + gap, S[i][j - 1] + gap)
    pairs = {}
    i, j = n, m
    while i > 0 and j > 0:
        s = sim(script[i - 1], heard[j - 1]["word"])
        if abs(S[i][j] - (S[i - 1][j - 1] + (s * 2 - 0.8))) < 1e-9:
            if s >= 0.45:
                pairs[i - 1] = j - 1
            i, j = i - 1, j - 1
        elif abs(S[i][j] - (S[i - 1][j] + gap)) < 1e-9:
            i -= 1
        else:
            j -= 1
    return pairs


def envelope(path):
    w = wave.open(path)
    sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
    a = array.array("h", w.readframes(n))
    if ch > 1:
        a = a[::ch]
    h = int(sr * HOP)
    out = []
    for i in range(0, len(a) - h, h):
        s = sum(x * x for x in a[i : i + h]) / h
        out.append(10 * math.log10(s / 32768**2 + 1e-12))
    return out


def silent(env, t):
    i = int(t / HOP)
    return i >= len(env) or i < 0 or env[i] < SILENT_DB


def main():
    cfg_path, tr_dir = sys.argv[1], sys.argv[2]
    cfg = json.load(open(cfg_path))
    module = cfg["module"]
    src = open(module).read()
    for cid, clip in cfg["clips"].items():
        tr_path = os.path.join(tr_dir, f"tr-{cid}.json")
        wav = os.path.join(cfg["out"], f"{cid}.wav")
        if not os.path.exists(tr_path) or not os.path.exists(wav):
            print(f"• {cid}: dilewati (transkrip/klip tidak ada)")
            continue
        m = re.search(r'"%s": \{\s*file: "[^"]+",\s*duration: ([0-9.]+),\s*words: (\[.*?\]),\n' % re.escape(cid), src, re.S)
        if not m:
            print(f"• {cid}: tidak ditemukan di {module}")
            continue
        dur = float(m.group(1))
        script = clip["text"].split()
        heard = json.load(open(tr_path))["words"]
        env = envelope(wav)
        pairs = align(script, heard)
        starts = [None] * len(script)
        ends = [None] * len(script)
        for i, j in pairs.items():
            starts[i], ends[i] = heard[j]["start"], heard[j]["end"]
        # interpolasi kata tak berpasangan
        known = [i for i in range(len(script)) if starts[i] is not None]
        first = env.index(next(v for v in env if v >= SILENT_DB)) * HOP if any(v >= SILENT_DB for v in env) else 0.0
        last_sound = (len(env) - 1 - next(k for k, v in enumerate(reversed(env)) if v >= SILENT_DB)) * HOP if any(v >= SILENT_DB for v in env) else dur
        anchors = [(-1, first)] + [(i, starts[i]) for i in known] + [(len(script), last_sound)]
        for (ia, ta), (ib, tb) in zip(anchors, anchors[1:]):
            gap_n = ib - ia - 1
            if gap_n <= 0:
                continue
            ta2 = ends[ia] if ia >= 0 and ends[ia] is not None else ta
            step = max(0.0, tb - ta2) / (gap_n + 0)
            for k in range(gap_n):
                starts[ia + 1 + k] = ta2 + step * k
        for i in range(len(script)):
            nxt = starts[i + 1] if i + 1 < len(script) else last_sound
            ends[i] = min(ends[i] if ends[i] is not None else nxt, nxt) if ends[i] is not None else nxt
        # rapatkan ke energi
        for i in range(len(script)):
            t = starts[i]
            limit = (starts[i + 1] if i + 1 < len(script) else last_sound) - 0.02
            while silent(env, t) and t < limit:
                t += HOP
            starts[i] = round(min(t, limit), 3)
        for i in range(len(script)):
            nxt = starts[i + 1] if i + 1 < len(script) else last_sound
            e = max(starts[i] + 0.04, min(ends[i], nxt))
            # potong di awal hening ≥ 0.08 dtk
            t = starts[i] + 0.04
            while t < e:
                if all(silent(env, t + k * HOP) for k in range(8)):
                    e = t
                    break
                t += HOP
            ends[i] = round(max(starts[i] + 0.04, e), 3)
        words = [{"word": w, "start": starts[i], "end": ends[i]} for i, w in enumerate(script)]
        new = json.dumps(words, ensure_ascii=False, separators=(",", ":"))
        src = src[: m.start(2)] + new + src[m.end(2) :]
        matched = len(pairs)
        print(f"• {cid}: {matched}/{len(script)} kata berpasangan · " + " ".join(f"{w['word']}@{w['start']:.2f}" for w in words))
    open(module, "w").write(src)
    print(f"✔ {module}")


if __name__ == "__main__":
    main()
