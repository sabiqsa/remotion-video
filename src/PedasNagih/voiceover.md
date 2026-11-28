# Transkrip voiceover — "kenapa makan pedas bikin nagih?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/pedas-nagih.json`. File ini hanya untuk referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/pedas-nagih.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/pedas-nagih/full.wav /tmp/pedas-nagih.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/pedas-nagih.json public/vo/pedas-nagih/full.wav /tmp/pedas-nagih.json
```

Whisper menulis "nagih" sebagai "lagi" (skor hook 80%) dan "nipu lidah. zat kapsaisin" sebagai "nipulidah. Zad kapsa isin"
(skor p1 50%) — posisi tetap cocok; dengarkan pengucapan "nagih" & "kapsaisin".

## Naskah per klip

| File | Teks |
|---|---|
| hook.wav | kenapa makanan pedas bikin nagih? |
| p1.wav | pertama, cabai itu nipu lidah. zat kapsaisin bikin otak ngira mulutmu kebakar. |
| p2.wav | kedua, buat ngelawan rasa sakit, otak ngeluarin endorfin. rasanya lega dan senang. |
| p3.wav | ketiga, otak suka sensasi ini karena tahu sebenarnya aman, kayak naik roller coaster. |
| tips.wav | kalau kepedesan, minum susu, bukan air putih. |
| komen.wav | kamu tim level lima, atau tim gak kuat pedas? tulis di komen. |

## Teks polos

kenapa makanan pedas bikin nagih?
pertama, cabai itu nipu lidah. zat kapsaisin bikin otak ngira mulutmu kebakar.
kedua, buat ngelawan rasa sakit, otak ngeluarin endorfin. rasanya lega dan senang.
ketiga, otak suka sensasi ini karena tahu sebenarnya aman, kayak naik roller coaster.
kalau kepedesan, minum susu, bukan air putih.
kamu tim level lima, atau tim gak kuat pedas? tulis di komen.
