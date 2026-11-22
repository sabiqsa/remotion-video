# Transkrip voiceover — "kenapa kesemutan?"

> Narasi video ini dibuat lewat **Voicebox** (profil "day.one.eight narator", bahasa `en`, seed 42)
> dari `scripts/voiceover/kesemutan.json`. "B12" ditulis **"be dua belas"** (sudah tidak dipakai di naskah final).
> File ini hanya untuk referensi / bila ingin merekam ulang.
>
> **Penting:** bila memakai tool TTS lain, tempel **hanya teks narasinya** (blok "Teks polos" di bawah) —
> jangan seluruh file ini.

## Generate ulang (lokal)

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/kesemutan.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/kesemutan/full.wav /tmp/kesemutan.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/kesemutan.json public/vo/kesemutan/full.wav /tmp/kesemutan.json
```

Whisper menulis "saraf" sebagai "sarap" dan "dokter" sebagai "doktor" — dengarkan bagian itu di Studio.

## Naskah per klip

| File | Teks |
|---|---|
| `hook.wav` | kenapa kaki bisa kesemutan? padahal cuma duduk sila sebentar. |
| `janji.wav` | tenang, bukan semut beneran. ini tiga sebabnya. |
| `p1.wav` | pertama, saraf ketekan, misalnya karena duduk sila. |
| `p2.wav` | kedua, darah ke saraf terhambat, sinyalnya macet. |
| `p3.wav` | ketiga, pas dilepas, saraf kirim sinyal berantakan. itu rasa tusuk-tusuk. |
| `twist.wav` | eh, ini normal, dan hilang sendiri dalam beberapa menit. |
| `tips.wav` | jadi ganti posisi tiap sebentar, dan gerakin kaki pelan-pelan. |
| `dokter.wav` | tapi kalau sering sampai lemas atau mati rasa, cek ke dokter ya. |
| `komen.wav` | kamu paling sering kesemutan di kaki, atau di tangan? tulis di komen. |

## Teks polos

```
kenapa kaki bisa kesemutan? padahal cuma duduk sila sebentar.
tenang, bukan semut beneran. ini tiga sebabnya.
pertama, saraf ketekan, misalnya karena duduk sila.
kedua, darah ke saraf terhambat, sinyalnya macet.
ketiga, pas dilepas, saraf kirim sinyal berantakan. itu rasa tusuk-tusuk.
eh, ini normal, dan hilang sendiri dalam beberapa menit.
jadi ganti posisi tiap sebentar, dan gerakin kaki pelan-pelan.
tapi kalau sering sampai lemas atau mati rasa, cek ke dokter ya.
kamu paling sering kesemutan di kaki, atau di tangan? tulis di komen.
```
