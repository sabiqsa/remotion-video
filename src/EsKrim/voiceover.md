# Transkrip voiceover — "kenapa makan es krim bikin kepala nyut?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/es-krim.json`. Tidak ada ejaan khusus TTS di video ini. File ini hanya untuk
> referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/es-krim.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/es-krim/full.wav /tmp/es-krim.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/es-krim.json public/vo/es-krim/full.wav /tmp/es-krim.json
```

Whisper menulis "es krim" sebagai "ice cream" dan "tempel" sebagai "tempe" — ganti kata itu di transcript JSON sebelum match (kalau tidak, klip hook tidak ketemu).

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa makan es krim bikin kepala nyut-nyutan? |
| `p1.wav` | pertama, dingin kena langit-langit mulut, pembuluh darahnya menyempit, lalu melebar tiba-tiba. |
| `p2.wav` | kedua, sinyalnya lewat saraf yang sama dengan dahi, jadi sakitnya kerasa di kepala. |
| `p3.wav` | ketiga, tenang, biasanya hilang dalam beberapa detik dan gak berbahaya. |
| `tips.wav` | biar gak kena, makan pelan-pelan, atau tempel lidah ke langit-langit mulut. |
| `komen.wav` | kamu tim makan pelan, atau tim langsung gigit? tulis di komen. |

## Teks polos

```
kenapa makan es krim bikin kepala nyut-nyutan?
pertama, dingin kena langit-langit mulut, pembuluh darahnya menyempit, lalu melebar tiba-tiba.
kedua, sinyalnya lewat saraf yang sama dengan dahi, jadi sakitnya kerasa di kepala.
ketiga, tenang, biasanya hilang dalam beberapa detik dan gak berbahaya.
biar gak kena, makan pelan-pelan, atau tempel lidah ke langit-langit mulut.
kamu tim makan pelan, atau tim langsung gigit? tulis di komen.
```
