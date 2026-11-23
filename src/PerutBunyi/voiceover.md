# Transkrip voiceover — "kenapa perut bunyi pas lapar?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/perut-bunyi.json`. Tidak ada ejaan khusus TTS di video ini. File ini hanya untuk
> referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/perut-bunyi.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/perut-bunyi/full.wav /tmp/perut-bunyi.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/perut-bunyi.json public/vo/perut-bunyi/full.wav /tmp/perut-bunyi.json
```

Whisper menulis "gelombang" sebagai "ke lombang" (skor p2 79%) — posisi tetap cocok; dengarkan apakah TTS mengucapkan "gelombang" dengan jelas.

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa perut bunyi pas lagi lapar? |
| `p1.wav` | pertama, otot perut dan usus terus meremas, dorong udara dan cairan, jadi bunyi. |
| `p2.wav` | kedua, pas kosong, usus jalanin gelombang bersih-bersih tiap satu sampai dua jam. |
| `p3.wav` | ketiga, gak ada makanan yang meredam, jadi suaranya makin nyaring. |
| `tips.wav` | ini normal kok. biar reda, ngemil sedikit atau minum air. |
| `komen.wav` | kamu tim pura-pura batuk, atau tim cuek aja? tulis di komen. |

## Teks polos

```
kenapa perut bunyi pas lagi lapar?
pertama, otot perut dan usus terus meremas, dorong udara dan cairan, jadi bunyi.
kedua, pas kosong, usus jalanin gelombang bersih-bersih tiap satu sampai dua jam.
ketiga, gak ada makanan yang meredam, jadi suaranya makin nyaring.
ini normal kok. biar reda, ngemil sedikit atau minum air.
kamu tim pura-pura batuk, atau tim cuek aja? tulis di komen.
```
