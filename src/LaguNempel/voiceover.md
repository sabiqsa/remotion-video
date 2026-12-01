# Transkrip voiceover — "kenapa lagu bisa nempel di kepala?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/lagu-nempel.json`. File ini hanya untuk referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/lagu-nempel.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/lagu-nempel/full.wav /tmp/lagu-nempel.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/lagu-nempel.json public/vo/lagu-nempel/full.wav /tmp/lagu-nempel.json
```

Skor cocok: hook 100%, p1 99%, p2 98%, p3 100%, tips 95%, komen 100%.

## Naskah per klip

| File | Teks |
|---|---|
| hook.wav | kenapa lagu bisa nempel di kepala terus? |
| p1.wav | pertama, lagu yang sering kamu dengar bikin otak hafal, terus muter ulang sendiri. |
| p2.wav | kedua, kalau cuma dengar sepotong, otak penasaran nyari lanjutannya. |
| p3.wav | ketiga, lagu yang nempel biasanya cepat, nadanya simpel, tapi ada satu bagian yang beda. |
| tips.wav | tipsnya, kunyah permen karet, atau dengerin lagunya sampai habis. |
| komen.wav | kamu tim lagu tiktok, atau tim lagu jadul? tulis di komen. |

## Teks polos

kenapa lagu bisa nempel di kepala terus?
pertama, lagu yang sering kamu dengar bikin otak hafal, terus muter ulang sendiri.
kedua, kalau cuma dengar sepotong, otak penasaran nyari lanjutannya.
ketiga, lagu yang nempel biasanya cepat, nadanya simpel, tapi ada satu bagian yang beda.
tipsnya, kunyah permen karet, atau dengerin lagunya sampai habis.
kamu tim lagu tiktok, atau tim lagu jadul? tulis di komen.
