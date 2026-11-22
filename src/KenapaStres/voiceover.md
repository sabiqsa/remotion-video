# Transkrip voiceover — "kenapa bisa stres?"

> Narasi video ini dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42)
> dari `scripts/voiceover/kenapa-stres.json`. Ejaan khusus TTS mode `en`: "cepat" ditulis **"chepat"**.
> File ini hanya untuk referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos" di bawah) —
> jangan seluruh file ini.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/kenapa-stres.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/kenapa-stres/full.wav /tmp/kenapa-stres.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/kenapa-stres.json public/vo/kenapa-stres/full.wav /tmp/kenapa-stres.json
```

Whisper menulis "3" sebagai angka — ganti jadi "tiga" di transcript JSON sebelum match.

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa sih kita bisa stres? padahal cuma lihat chat dari bos. |
| `janji.wav` | ternyata itu alarm tubuh. ini tiga hal yang terjadi. |
| `p1.wav` | pertama, otak bunyiin alarm. masalah dianggap ancaman, kayak ketemu macan. |
| `p2.wav` | kedua, adrenalin keluar. jantung deg-degan, napas chepat, otot tegang. |
| `p3.wav` | ketiga, kortisol naik. gula darah naik buat energi, badan siap tempur. |
| `twist.wav` | eh, stres nggak selalu jahat. stres sebentar bikin fokus. yang bahaya kalau terus-terusan. |
| `tips.wav` | jadi tarik napas pelan, tidur cukup, gerak badan, dan cerita ke orang yang kamu percaya. |
| `bantuan.wav` | kalau berminggu-minggu sampai ganggu aktivitas, ngobrol ke psikolog ya. |
| `komen.wav` | kamu paling sering stres karena kerjaan, atau karena duit? tulis di komen. |

## Teks polos

```
kenapa sih kita bisa stres? padahal cuma lihat chat dari bos.
ternyata itu alarm tubuh. ini tiga hal yang terjadi.
pertama, otak bunyiin alarm. masalah dianggap ancaman, kayak ketemu macan.
kedua, adrenalin keluar. jantung deg-degan, napas chepat, otot tegang.
ketiga, kortisol naik. gula darah naik buat energi, badan siap tempur.
eh, stres nggak selalu jahat. stres sebentar bikin fokus. yang bahaya kalau terus-terusan.
jadi tarik napas pelan, tidur cukup, gerak badan, dan cerita ke orang yang kamu percaya.
kalau berminggu-minggu sampai ganggu aktivitas, ngobrol ke psikolog ya.
kamu paling sering stres karena kerjaan, atau karena duit? tulis di komen.
```
