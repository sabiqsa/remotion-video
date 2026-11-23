# Transkrip voiceover — "kenapa lupa mau ngapain pas masuk kamar?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/lupa-pintu.json`. Tidak ada ejaan khusus TTS di video ini. File ini hanya untuk
> referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/lupa-pintu.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/lupa-pintu/full.wav /tmp/lupa-pintu.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/lupa-pintu.json public/vo/lupa-pintu/full.wav /tmp/lupa-pintu.json
```

Whisper menulis "pasrah lupa" sebagai "pas ralupa" (skor komen 73%) — posisi tetap cocok; dengarkan pengucapannya.

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa pas masuk kamar, kita lupa mau ngapain? |
| `p1.wav` | pertama, buat otak, pintu itu tanda ganti episode. |
| `p2.wav` | kedua, rencana tadi ketinggalan di episode sebelumnya, jadi susah diingat. |
| `p3.wav` | ketiga, makanya pas balik ke tempat tadi, tiba-tiba inget lagi. |
| `tips.wav` | biar gak lupa, ucapin tujuanmu sebelum pindah ruangan. |
| `komen.wav` | kamu tim balik lagi, atau tim pasrah lupa? tulis di komen. |

## Teks polos

```
kenapa pas masuk kamar, kita lupa mau ngapain?
pertama, buat otak, pintu itu tanda ganti episode.
kedua, rencana tadi ketinggalan di episode sebelumnya, jadi susah diingat.
ketiga, makanya pas balik ke tempat tadi, tiba-tiba inget lagi.
biar gak lupa, ucapin tujuanmu sebelum pindah ruangan.
kamu tim balik lagi, atau tim pasrah lupa? tulis di komen.
```
