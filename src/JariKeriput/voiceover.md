# Transkrip voiceover — "kenapa jari keriput di air?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/jari-keriput.json`. Ejaan khusus TTS mode `en`: "berendam" ditulis **"brendam"**
> (kalau ditulis biasa terbaca "brand yang"). File ini hanya untuk referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/jari-keriput.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/jari-keriput/full.wav /tmp/jari-keriput.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/jari-keriput.json public/vo/jari-keriput/full.wav /tmp/jari-keriput.json
```

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa jari keriput kalau kelamaan di air? |
| `p1.wav` | pertama, bukan karena nyerap air, tapi kerjaan saraf. |
| `p2.wav` | kedua, pembuluh darah di ujung jari menyempit, kulitnya jadi berkerut. |
| `p3.wav` | ketiga, diduga biar jari nggak licin, kayak kembangan ban. tapi masih diteliti. |
| `tips.wav` | ini normal, nanti hilang sendiri. tapi kalau keriput padahal kering, cek dokter. |
| `komen.wav` | kamu tim brendam lama, atau tim mandi kilat? tulis di komen. |

## Teks polos

```
kenapa jari keriput kalau kelamaan di air?
pertama, bukan karena nyerap air, tapi kerjaan saraf.
kedua, pembuluh darah di ujung jari menyempit, kulitnya jadi berkerut.
ketiga, diduga biar jari nggak licin, kayak kembangan ban. tapi masih diteliti.
ini normal, nanti hilang sendiri. tapi kalau keriput padahal kering, cek dokter.
kamu tim brendam lama, atau tim mandi kilat? tulis di komen.
```
