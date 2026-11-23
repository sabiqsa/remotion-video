# Transkrip voiceover — "kenapa motong bawang bikin nangis?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/bawang-nangis.json`. Tidak ada ejaan khusus TTS di video ini. File ini hanya untuk
> referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/bawang-nangis.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/bawang-nangis/full.wav /tmp/bawang.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/bawang-nangis.json public/vo/bawang-nangis/full.wav /tmp/bawang.json
```

Whisper menulis "gak" sebagai "nggak" dan "pasrah" sebagai "pasra" — posisi tetap cocok, aman.

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa motong bawang bikin kita nangis? |
| `p1.wav` | pertama, waktu dipotong, sel bawang pecah dan enzimnya keluar. |
| `p2.wav` | kedua, enzim itu bikin gas pedih, lalu terbang ke mata. |
| `p3.wav` | ketiga, saraf mata kaget, jadi air mata keluar buat membilas. |
| `tips.wav` | biar gak nangis, dinginkan bawangnya dulu di kulkas, pakai pisau tajam, dan nyalakan kipas. |
| `komen.wav` | kamu tim pakai kacamata renang, atau tim pasrah nangis? tulis di komen. |

## Teks polos

```
kenapa motong bawang bikin kita nangis?
pertama, waktu dipotong, sel bawang pecah dan enzimnya keluar.
kedua, enzim itu bikin gas pedih, lalu terbang ke mata.
ketiga, saraf mata kaget, jadi air mata keluar buat membilas.
biar gak nangis, dinginkan bawangnya dulu di kulkas, pakai pisau tajam, dan nyalakan kipas.
kamu tim pakai kacamata renang, atau tim pasrah nangis? tulis di komen.
```
