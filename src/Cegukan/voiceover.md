# Transkrip voiceover — "kenapa bisa cegukan?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/cegukan.json`. Ejaan khusus TTS mode `en`: "cegukan" → **"chegukan"**, "pemicunya" →
> **"pemichunya"** (huruf c dibaca k bila ditulis biasa). File ini hanya untuk referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/cegukan.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/cegukan/full.wav /tmp/cegukan.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/cegukan.json public/vo/cegukan/full.wav /tmp/cegukan.json
```

Whisper menulis "2" sebagai angka — ganti jadi "dua" di transcript JSON sebelum match.

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa kita bisa chegukan? |
| `p1.wav` | pertama, otot diafragma di bawah paru-paru tiba-tiba kejang. |
| `p2.wav` | kedua, pita suara langsung menutup, jadi keluar bunyi hik. |
| `p3.wav` | ketiga, pemichunya makan kecepetan, minum soda, atau makanan pedas. |
| `tips.wav` | coba tahan napas sebentar, atau minum air dingin pelan-pelan. lebih dari dua hari, cek dokter. |
| `komen.wav` | kamu tim tahan napas, atau tim dikagetin? tulis di komen. |

## Teks polos

```
kenapa kita bisa chegukan?
pertama, otot diafragma di bawah paru-paru tiba-tiba kejang.
kedua, pita suara langsung menutup, jadi keluar bunyi hik.
ketiga, pemichunya makan kecepetan, minum soda, atau makanan pedas.
coba tahan napas sebentar, atau minum air dingin pelan-pelan. lebih dari dua hari, cek dokter.
kamu tim tahan napas, atau tim dikagetin? tulis di komen.
```
