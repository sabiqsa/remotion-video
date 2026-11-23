# Transkrip voiceover — "kenapa kentut bisa bau?"

> Narasi dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42) dari
> `scripts/voiceover/kentut-bau.json`. Tidak ada ejaan khusus TTS di video ini. File ini hanya untuk
> referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos") — jangan seluruh file.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/kentut-bau.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/kentut-bau/full.wav /tmp/kentut.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/kentut-bau.json public/vo/kentut-bau/full.wav /tmp/kentut.json
```

Whisper menulis "20" sebagai angka (kata "dua puluh" diinterpolasi saat match, aman).

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa kentut bisa bau banget? |
| `p1.wav` | pertama, hampir semua gas kentut sebenarnya gak bau. |
| `p2.wav` | kedua, baunya dari sedikit gas belerang buatan bakteri usus, mirip telur busuk. |
| `p3.wav` | ketiga, makin bau habis makan telur, daging, brokoli, atau bawang. |
| `tips.wav` | kentut sampai dua puluh kali sehari itu normal. tapi kalau bau banget dan perut sakit, cek dokter. |
| `komen.wav` | kamu tim ngaku, atau tim nuduh orang lain? tulis di komen. |

## Teks polos

```
kenapa kentut bisa bau banget?
pertama, hampir semua gas kentut sebenarnya gak bau.
kedua, baunya dari sedikit gas belerang buatan bakteri usus, mirip telur busuk.
ketiga, makin bau habis makan telur, daging, brokoli, atau bawang.
kentut sampai dua puluh kali sehari itu normal. tapi kalau bau banget dan perut sakit, cek dokter.
kamu tim ngaku, atau tim nuduh orang lain? tulis di komen.
```
