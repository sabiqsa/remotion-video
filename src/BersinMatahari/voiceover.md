# Transkrip voiceover — "kenapa lihat matahari bikin bersin?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/bersin-matahari.json`. File ini hanya untuk referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/bersin-matahari.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/bersin-matahari/full.wav /tmp/bersin-matahari.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/bersin-matahari.json public/vo/bersin-matahari/full.wav /tmp/bersin-matahari.json
```

Whisper menulis "hachoo" sebagai "haco"/"hacoh" dan "silau" sebagai "si lau" — klip komen sempat ditolak (skor 0.49).
Transkrip whisper dibetulkan dulu (haco→hachoo, si lau→silau) sebelum dicocokkan; skor akhir komen 83%, tips 81%.
Dengarkan pengucapan "hachoo" (tips & komen) dan "matahari" (hook, skor 62% karena terbaca "mata hari").

## Naskah per klip

| File | Teks |
|---|---|
| hook.wav | kenapa lihat matahari bikin bersin? |
| p1.wav | pertama, saraf mata dan hidung dempetan. otak salah kira silau itu gatal. |
| p2.wav | kedua, ini turunan. kalau orang tuamu begini, peluangmu separuh. |
| p3.wav | ketiga, kamu gak sendiri. kira-kira satu dari empat orang ngalamin. |
| tips.wav | biar gak hachoo lagi, pakai kacamata hitam, apalagi pas nyetir. |
| komen.wav | kamu tim hachoo, atau tim kebal silau? komen di bawah. |

## Teks polos

kenapa lihat matahari bikin bersin?
pertama, saraf mata dan hidung dempetan. otak salah kira silau itu gatal.
kedua, ini turunan. kalau orang tuamu begini, peluangmu separuh.
ketiga, kamu gak sendiri. kira-kira satu dari empat orang ngalamin.
biar gak hachoo lagi, pakai kacamata hitam, apalagi pas nyetir.
kamu tim hachoo, atau tim kebal silau? komen di bawah.
