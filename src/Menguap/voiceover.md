# Transkrip voiceover — "kenapa menguap bisa nular?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/menguap.json`. Tidak ada ejaan khusus TTS di video ini. File ini hanya untuk
> referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/menguap.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/menguap/full.wav /tmp/menguap.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/menguap.json public/vo/menguap/full.wav /tmp/menguap.json
```

Whisper menulis "diteliti" sebagai "ditelit" — ekor klip p3 sudah dicek hening, tapi dengarkan suku kata terakhirnya.

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa menguap bisa nular? |
| `p1.wav` | pertama, waktu lihat orang menguap, otak kita otomatis ikut meniru. |
| `p2.wav` | kedua, makin akrab sama orangnya, makin gampang ketularan. |
| `p3.wav` | ketiga, menguap diduga bantu mendinginkan otak, tapi ini masih diteliti. |
| `tips.wav` | coba tahan, jangan ikut menguap sampai video ini habis. |
| `komen.wav` | kamu ikut menguap gak? tim ketularan, atau tim kebal? tulis di komen. |

## Teks polos

```
kenapa menguap bisa nular?
pertama, waktu lihat orang menguap, otak kita otomatis ikut meniru.
kedua, makin akrab sama orangnya, makin gampang ketularan.
ketiga, menguap diduga bantu mendinginkan otak, tapi ini masih diteliti.
coba tahan, jangan ikut menguap sampai video ini habis.
kamu ikut menguap gak? tim ketularan, atau tim kebal? tulis di komen.
```
