# Transkrip voiceover — "kenapa nyamuk lebih suka gigit kamu?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/nyamuk.json`. Tidak ada ejaan khusus TTS di video ini. File ini hanya untuk
> referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/nyamuk.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/nyamuk/full.wav /tmp/nyamuk.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/nyamuk.json public/vo/nyamuk/full.wav /tmp/nyamuk.json
```

Whisper menulis "losion" sebagai "lotion" dan menambah halusinasi di ekor ("terima kasih kerana menonton") — klip komen sudah dicek, tetap bersih.

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa nyamuk lebih suka gigit kamu? |
| `p1.wav` | pertama, nyamuk nyium napas kita, karbon dioksida, dari jauh. |
| `p2.wav` | kedua, bau kulit dari bakteri tiap orang beda, dan ini paling nentuin. |
| `p3.wav` | ketiga, badan yang panas dan keringetan lebih gampang ketahuan. |
| `tips.wav` | biar aman, pakai losion anti nyamuk, mandi habis keringetan, dan nyalakan kipas. |
| `komen.wav` | kamu tim magnet nyamuk, atau tim gak pernah digigit? tulis di komen. |

## Teks polos

```
kenapa nyamuk lebih suka gigit kamu?
pertama, nyamuk nyium napas kita, karbon dioksida, dari jauh.
kedua, bau kulit dari bakteri tiap orang beda, dan ini paling nentuin.
ketiga, badan yang panas dan keringetan lebih gampang ketahuan.
biar aman, pakai losion anti nyamuk, mandi habis keringetan, dan nyalakan kipas.
kamu tim magnet nyamuk, atau tim gak pernah digigit? tulis di komen.
```
