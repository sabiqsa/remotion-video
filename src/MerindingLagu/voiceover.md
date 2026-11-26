# Transkrip voiceover — "kenapa bisa merinding dengar lagu?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/merinding-lagu.json`. File ini hanya untuk referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/merinding-lagu.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/merinding-lagu/full.wav /tmp/merinding-lagu.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/merinding-lagu.json public/vo/merinding-lagu/full.wav /tmp/merinding-lagu.json
```

Whisper menulis "zat rasa" sebagai "saat rasa" (skor p2 81%), "bereaksi" sebagai "beraksi", dan "kuduk" sebagai
"kudup" (skor tips 69% karena "gak"/"nggak" & "lho"/"loh") — posisi tetap cocok; dengarkan pengucapannya.

## Naskah per klip

| File | Teks |
|---|---|
| hook.wav | kenapa dengar lagu bisa bikin merinding? |
| p1.wav | pertama, otakmu kena kejutan. pas lagu tiba-tiba naik, atau ada suara baru masuk. |
| p2.wav | kedua, otak langsung ngeluarin dopamin, zat rasa senang. |
| p3.wav | ketiga, tubuh bereaksi kayak lagi kaget, bulu kuduk pun berdiri. |
| tips.wav | tapi gak semua orang bisa ngerasain ini, lho. |
| komen.wav | kamu tim gampang merinding, atau tim biasa aja? tulis di komen. |

## Teks polos

kenapa dengar lagu bisa bikin merinding?
pertama, otakmu kena kejutan. pas lagu tiba-tiba naik, atau ada suara baru masuk.
kedua, otak langsung ngeluarin dopamin, zat rasa senang.
ketiga, tubuh bereaksi kayak lagi kaget, bulu kuduk pun berdiri.
tapi gak semua orang bisa ngerasain ini, lho.
kamu tim gampang merinding, atau tim biasa aja? tulis di komen.
