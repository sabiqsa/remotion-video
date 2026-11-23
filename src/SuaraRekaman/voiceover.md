# Transkrip voiceover — "kenapa suaramu aneh di rekaman?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/suara-rekaman.json`. File ini hanya untuk referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/suara-rekaman.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/suara-rekaman/full.wav /tmp/suara-rekaman.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/suara-rekaman.json public/vo/suara-rekaman/full.wav /tmp/suara-rekaman.json
```

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa suaramu aneh di rekaman? |
| `p1.wav` | pertama, waktu ngomong, kamu dengar suara lewat udara dan tulang kepala. |
| `p2.wav` | kedua, mikrofon cuma nangkep yang lewat udara, jadi suaramu lebih tipis. |
| `p3.wav` | ketiga, otak kaget karena nggak terbiasa. namanya voice confrontation. |
| `tips.wav` | dan tenang, suara di rekaman itu yang orang lain dengar. |
| `komen.wav` | kamu tim pede dengar suara sendiri, atau tim langsung skip? tulis di komen. |

## Teks polos

```
kenapa suaramu aneh di rekaman?
pertama, waktu ngomong, kamu dengar suara lewat udara dan tulang kepala.
kedua, mikrofon cuma nangkep yang lewat udara, jadi suaramu lebih tipis.
ketiga, otak kaget karena nggak terbiasa. namanya voice confrontation.
dan tenang, suara di rekaman itu yang orang lain dengar.
kamu tim pede dengar suara sendiri, atau tim langsung skip? tulis di komen.
```
