"""Bangkitkan public/sfx/splash.wav: cipratan air "byur" (tanpa dependency).
Derau putih ber-envelope cepat + low-pass satu kutub + tetesan kecil acak sesudahnya. Deterministik (seed tetap)."""
import math, random, struct, wave

SR = 48000
random.seed(118)
n = int(SR * 0.9)
out = [0.0] * n
# semburan utama
lp = 0.0
for i in range(int(SR * 0.55)):
    t = i / SR
    env = min(1.0, t / 0.008) * math.exp(-t * 7.5)
    a = 0.35 + 0.4 * math.exp(-t * 12)  # makin lama makin redup/gelap
    lp += a * (random.uniform(-1, 1) - lp)
    out[i] += lp * env * 0.9
# tetesan: sinus pendek dengan nada turun
for k in range(14):
    at = 0.12 + random.random() * 0.6
    f0 = random.uniform(900, 2200)
    for j in range(int(SR * 0.04)):
        t = j / SR
        idx = int(at * SR) + j
        if idx < n:
            out[idx] += math.sin(2 * math.pi * f0 * (1 - 3 * t) * t) * math.exp(-t * 90) * 0.25
peak = max(abs(x) for x in out)
with wave.open("public/sfx/splash.wav", "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h", int(x / peak * 0.85 * 32767)) for x in out))
print("✔ public/sfx/splash.wav")
