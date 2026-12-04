---
name: remotion-video
description: Standar produksi video/motion graphic Remotion untuk akun @day.one.eight — format vertikal 1080x1920 60fps untuk TikTok/Reels/Shorts, caption gaya viral (huruf kecil, muncul per kata, highlight kuning), karakter 3D default "si biru" kartun kepala besar di atas rig Mannequin (animasi CC0), struktur hook → poin, sumber sebagai watermark kecil, watermark anti re-upload @day.one.eight, voiceover dari TTS pihak ketiga yang dicocokkan per kata (whisper lokal), closing pixel art dengan logo + CTA "@day.one.eight" + suara klik, dan gaya gerak anti-generik (tanpa floating/bobbing ala screensaver). Gunakan skill ini SETIAP kali membuat video, motion graphic, explainer, konten short/TikTok/Reels baru, atau komposisi Remotion baru di proyek ini — termasuk saat user hanya memberi judul + naskah/artikel dan bilang "buatin video", "bikin motion graphic", "jadikan konten tiktok", atau minta revisi besar pada video yang ada.
---

# remotion-video

Panduan membuat video Remotion yang konsisten dengan brand @day.one.eight dan tidak terlihat generik. Hasil akhirnya adalah **source yang siap dirender** — user yang menjalankan render-nya sendiri. Contoh acuan lengkap di proyek ini: `src/KenapaNgantuk/`, `src/MasukAngin/` (set selimut, cap ✕ di hook, kamera punggung, props diskret), dan `src/KopiNgantuk/` (set kafe, gelas berwajah, rating bintang, wardrobe keriting + jaket + kacamata kotak).

## Alur kerja

1. **Review dulu, kerjakan kemudian.** Sebelum menulis kode, baca permintaan, konten sumber, dan kode yang sudah ada. Lalu sampaikan rencana singkat ke user dan tunggu persetujuannya:
   - naskah per scene (teks layar huruf kecil, diringkas dengan kata-kata sendiri, kata kunci ditandai),
   - durasi tiap scene dalam detik + total,
   - ide visual/gerak tiap scene (apa yang terjadi pada ketukan mana),
   - aset yang dibutuhkan dan fallback-nya.
   Pertanyaan yang benar-benar terbuka ditanyakan di tahap ini, bukan di tengah coding. Kalau user minta ide/riset referensi, boleh riset singkat dan sebutkan sumbernya.
2. **Siapkan fondasi** (sekali per proyek). Pastikan file ini ada; kalau belum, salin dari `assets/` skill ini:
   - `src/lib/motion.ts`, `src/brand/WordText.tsx`, `src/brand/SourceWatermark.tsx`, `src/brand/HandleWatermark.tsx`, `src/brand/HandleDecal.tsx`, `src/brand/BrandTag.tsx`, `src/brand/Character3D.tsx` + `src/brand/cartoonBody.ts` + `src/brand/wardrobe.ts`, `src/brand/BrandClosingPixel.tsx` (+ `BrandClosing.tsx`, karena konstanta brand diimpor dari sana)
   - `public/logo.png`, `public/sfx/click.wav`, `public/models/ual/UAL1_Standard.glb`
   - dependency: `npx remotion add @remotion/google-fonts @remotion/media` (dan `@remotion/three` bila pakai 3D)
3. **Bangun komposisi** di `src/<NamaVideo>/` dengan `script.ts` (naskah + timeline dalam detik) terpisah dari komponen visual, supaya teks mudah direvisi.
4. **Sumber sebagai watermark** sepanjang konten, lalu **akhiri dengan `BrandClosingPixel`**. Siapkan juga teks caption untuk upload (lihat Watermark sumber).
5. **Verifikasi tanpa merender video**: `npx tsc --noEmit`, `npx eslint src/<NamaVideo>`, grep anti-floating (di bawah), lalu cek visual lewat Remotion Studio atau still (`npx remotion still <Id> out.jpg --frame=N --scale=0.3`) di setiap scene + closing. Periksa terutama: teks tidak meluber/terpotong, blok highlight tidak terbelah dua baris, elemen tidak menabrak teks. Jangan jalankan `npx remotion render`.
6. **Serah terima**: sebutkan file yang dibuat, ID komposisi, durasi, apa yang belum dicek (mis. suara belum didengar), dan perintah render siap salin:
   ```bash
   npx remotion render <Id> "out/<Bln>-Week-<w>-<tahun>/<n>-<Judul>.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
   ```
   **Folder hasil per minggu upload** (sejak 24 Nov 2026): `out/<Bln>-Week-<w>-<tahun>/` (mis. `out/Nov-Week-4-2026/` untuk 24–30 Nov), berisi `<n>-<Judul upload>.mp4` + `<n>-<Judul upload>-cover.png` dengan **n = nomor urut mulai 1 tiap minggu** sesuai jadwal, lalu judul upload lengkap tanpa emoji/tanda tanya (mis. `1-Kenapa Jari Keriput di Air.mp4`; YouTube memakai nama file sebagai judul awal). Jadwal 11:30 & 19:00 WIB ada di caption, bukan di nama file. Selalu kutip path di perintah render/still karena ada spasi dan **satu `caption.txt` gabungan** untuk seminggu: blok per slot berurut jadwal (`Sel 24 Nov · 11:30 WIB — <n>-<Judul>.mp4 (m:ss)`, lalu Judul, Deskripsi, Sumber, Tag YouTube, Tag TikTok, Tag FB / IG Reels, Komentar pin). `src/<NamaVideo>/caption.md` tetap dibuat per video. **Hashtag default (sejak 29 Nov 2026, sama untuk semua video, tanpa tag topik):** YouTube `#shorts #youtubeshorts #faktaunik #faktamenarik` (taruh di baris terakhir deskripsi, bukan di judul) · TikTok `#fyp #bismillahfyp #faktaunik #faktamenarik` · FB / IG Reels `#reelsfb #faktaunik #faktamenarik`. Video 01–14 lama ada di `out/Nov-Week-3-2026/<NN>-<nama>/`. **Nama folder `out/` sama dengan folder Studio. Di `src/Root.tsx` komposisi juga dikelompokkan per minggu** dengan `<Folder name="<Bln>-Week-<w>-<tahun>">` (mis. `Nov-Week-4-2026`; nama folder Remotion hanya huruf, angka, tanda hubung) — video baru masuk ke folder minggu uploadnya; video 01–14 ada di `Nov-Week-3-2026`. Aset non-konten (`karakter/`, `youtube/`, `voice-*`, `affiliate-produk.txt`) tetap di akar `out/`.
   **Cover wajib** di setiap video (`out/<Bln>-Week-…/<n>-<Judul>-cover.png`, 1080×1920) = **frame asli dari video**, bukan desain terpisah, supaya cover pasti sesuai isi konten. Rancang hook agar judulnya **sama dengan judul upload** (mis. "habis ngopi kok *ngantuk?*") dan ada momen aksi yang menggambarkannya; cover diambil di detik saat judul sudah tampil penuh + aksi paling jelas (mis. kepala jatuh, si angin dicoret "bukan aku!"). Catat detiknya sebagai `export const COVER_AT` (+ perintah still di komentarnya) di `script.ts`. Judul & wajah karakter wajib di **tengah 1080×1440** (grid profil TikTok memotong cover jadi 3:4; rak Shorts juga memotong tengah) — cek dengan `sips -c 1440 1080`. Masukkan momen cover ke rencana review. Perintah (frame = detik × 60; jangan pakai komposisi 1-frame + `<Freeze>` — Sequence di dalamnya terpotong durasi 1 frame sehingga teks hilang):
   ```bash
   npx remotion still <Id> "out/<Bln>-Week-<w>-<tahun>/<n>-<Judul>-cover.png" --frame=<COVER_AT×60> --image-format=png
   ```
   **Cek judul upload sebelum cover dikunci** (skill `yt-package`, profil suara di `.claude/youtube/voice.md`). Tulis beberapa calon judul + teks hook layar, lalu lint sebagai pasangan:
   ```bash
   python3 .claude/skills/yt-package/title.py --title "Kenapa Harga Barang Naik Terus? 😱💸" --thumb "naik terus?"
   ```
   Perhatikan batas 40 karakter (feed mobile) dan saran "no-number". Peringatan "duplicate" boleh diabaikan karena aturan cover kita memang judul = teks hook. Skor `yt-script/hookscore.py` dikalibrasi untuk bahasa Inggris, jadi pakai daftar 21 rumusnya (`yt-script/hooks.json`) sebagai inspirasi hook, bukan skornya sebagai patokan. Untuk cari topik berikutnya, pakai `yt-viral`.

## Spesifikasi format

| Item | Nilai |
|---|---|
| Ukuran | 1080 × 1920 (9:16) |
| FPS | **60** |
| Codec saran | H.264, CRF 18 |
| Safe zone | atas 150px, bawah 380px, kanan 140px, kiri 80px (UI TikTok/Reels menutupi area ini) |
| Durasi | **konten maksimal 30 detik + closing 4 dtk** (total ≤34 dtk; sasaran konten 27–30 dtk) — preferensi channel sejak 23 Nov 2026, menggantikan batas 50 dtk. Narasi Voicebox ±13 karakter/dtk + jeda ±0.3 dtk per scene; bila lewat, pangkas naskah/scene (jangan percepat tempo). Isi dengan poin + komedi, bukan jeda kosong |
| Audio | **−14 LUFS** terintegrasi, true peak **≤ −1.5 dBTP**, AAC 320 kbps (`--audio-bitrate=320k`). Lebih pelan dari itu → TikTok menaikkan volume & menekan puncak → kresek. |

Tulis semua waktu dalam **detik** dan konversi dengan `sec(detik, fps)`. Angka frame mentah yang ditulis untuk 30fps akan jadi dua kali lebih cepat di 60fps.

## Struktur video

Penonton memutuskan lanjut atau tidak di 3 detik pertama, jadi jangan buka dengan logo atau judul panjang.

| Bagian | Durasi | Isi |
|---|---|---|
| Hook | 0–3 dtk | Pertanyaan/klaim yang relate ("habis makan langsung *ngantuk?*") = judul upload + aksi visual tegas (mis. kepala jatuh + getar kamera sekali). Satu caption saja |
| Janji isi | ≤1.5 dtk (boleh digabung ke hook) | "ini *3 sebabnya*" — penanda poin mulai muncul |
| Poin | **maks 3 poin**, ±4 dtk per poin | Penanda "n/3" di atas, judul poin + 1 kalimat pendek isi |
| Penutup isi | ~3 dtk | Tips/kesimpulan + ajakan aman ("kalau sering, *cek ke dokter*"), digabung dalam satu scene |
| Ajakan komen | ~3 dtk | "kamu tim X atau tim Y?" (opsional bila waktu habis — pindahkan ke komentar pin) |
| Closing | 4 dtk | `BrandClosingPixel` |

Anggaran konten 30 dtk: hook 3 + janji 1.5 + 3 poin × 4.5 + penutup 3.5 + komen 3.5 + jeda ≈ 30, lalu closing 4 (total ≤34). Twist/daftar cepat hanya bila masih muat. Ganti sesuatu di layar tiap 3–5 detik (poin baru, pose kamera baru, prop baru) supaya perhatian ter-reset.

## Gaya teks: caption viral

Komponen: `WordText` (`src/brand/WordText.tsx`), diletakkan di `left: 80, right: 140, top: 320`. Isi `lines` di `script.ts`:

```ts
{ text: "langsung *ngantuk?*", at: 0.4, style: "title" }
```

- **Huruf kecil**, Helvetica (`"Helvetica Neue", Helvetica, Arial, sans-serif`), rata tengah di area aman, di atas karakter/visual.
- **Putih**; satu **frasa kunci per scene** diapit `*bintang*` → blok kuning `#FFD400` menyapu dari kiri di belakang kata, teks berubah gelap, lalu satu punch.
- Gaya baris: `title` 112px/800, `body` 54px/600, `note` 42px italic abu-abu, `tip` chip outline kuning 44px.
- Kata muncul **satu per satu** (stagger 0.05 dtk, slide naik + pop kecil). Blok teks keluar cepat ke atas 0.15 dtk di akhir scene, lalu hard cut.
- Panjang: judul maks ~16 karakter per baris di 112px; frasa kunci tidak boleh lebih lebar dari ~800px karena tidak akan dipatah (`nowrap`). Kalau terlalu panjang, pendekkan kalimatnya (mis. "masalah kesehatan" → "*gangguan* kesehatan"), jangan mengecilkan font.
- Isi maksimal ~2 baris body per scene agar sempat terbaca; beri hold ≥1.2 dtk setelah kata terakhir muncul.

Elemen pendukung yang terbukti bekerja (`src/brand/PointCounter.tsx` generik: `<PointCounter scenes={SCENES} showFrom={sceneById("promise").start} />`; contoh lain di `src/KenapaNgantuk/Overlay.tsx`):
- **Penanda poin**: pill gelap di `top ≈ 170` berisi "n/5" (angka bergeser naik saat berganti) + 5 blok progres.
- **Ticker daftar**: nama item putih + tag kuning + titik progres.

## Interaktif & komedi (pola dari `src/MasukAngin/`)

Konten edukasi lebih ditonton sampai habis & dikomentari bila ada momen interaktif dan lucu — tapi bagian kesehatan/keselamatan tetap serius.

- **Hook pakai pola "kenapa …?"** + keluhan relate yang lucu ("padahal jendela udah ditutup").
- **Tokoh pendamping** untuk komedi (mis. "si angin": awan kecil berwajah 3D yang terus "dituduh"): masuk mengendap (gerak `stepped`), dicap ✕, membela diri lewat balon teks ("bukan aku!", "tuh kan, bukan aku"), ditiup bersin, tutup hidung saat sendawa, tos di akhir. Mood awan: `smile`, `open`, `closed`, `sweat`.
- **Balon teks komik** (`Bubble` di `Overlay.tsx`): putih, border gelap, ekor, pop `EASE.back`, 1–1.5 dtk. Taruh tepat di atas tokoh yang bicara; cek dengan still. Bila tokohnya objek 3D yang berpindah/kamera berganti pose, **proyeksikan** posisinya ke layar (lihat `cupScreen()` di `src/KopiNgantuk/Scene3D.tsx`: `PerspectiveCamera` dengan fov & aspek kanvas yang sama → `Vector3.project`) lalu taruh ekor balon di titik ±0.95 di atas objek, memanjang ke kiri — supaya balon tidak menutupi wajah karakter.
- **Tokoh benda berwajah** (pola `src/KopiNgantuk/`): gelas "si americano" dengan mata/mulut sederhana + mood per ketukan (`smile`, `open`, `closed`, `sweat`, `angry`), lompat kecil (`hop`) saat bereaksi, menghilang di bagian serius lalu kembali. Format **"review jujur"** (rating bintang 1/5 di hook → rating ulang 4/5 di akhir) bekerja sebagai hook + payoff.
- **Kuis tebak-tebakan**: pertanyaan di narasi → kartu A/B → scene tanpa narasi berisi hitung mundur 3-2-1 (+ `tick`) → jawaban dibuka (+ `ding`), opsi salah dicoret & redup, opsi benar kuning + ✓. Kartu hilang ±1.8 dtk setelah jawaban agar tidak menabrak teks.
- **Ajakan komen** sebelum closing: "kamu tim X atau tim Y?" + dua tombol pil + "tulis di komen 👇"; siapkan juga **komentar yang di-pin** di `caption.md`.
- **Pergantian nada**: candaan berhenti saat info serius ("nah, yang ini serius") — tokoh komedi menghilang, wajah si biru khawatir, ikon peringatan muncul.
- **Efek suara komedi** dari `scripts/make_sfx_comedy.py` (tanpa dependency): `whoosh`, `thud`, `boing`, `burp` (pop lucu), `srek`, `tick`, `ding`, `pop`, `slurp` ("sruput" sedotan), `rain`, `thunder`, `drip`, `coin`, `buzz`, `twitch`, `glint`, `rocket`, `crunch`, `squish`, `blow` (tiup "fuuuh"), `sneeze` ("ha-CHI!"), `steam` (desis uap), `growl` (perut keroncongan "krucuk~"), `huff` (dengus kesal "hmph!"), `sting` (hentakan syok "DUN!" sub-bass, untuk momen kaget dramatis), `kaching` (mesin kasir, harga naik) — puncak −6 dBFS, volume 0.35–0.9, dipasang di ketukan lewat daftar `SFX` di `src/<Video>/sfx.ts` (file tanpa React, supaya bisa di-bundle esbuild untuk verifikasi terukur). `whoosh` (noise rendah) mudah menjumlah dengan narasi jadi puncak tinggi; bila true peak lewat, turunkan volumenya atau ganti `boing`.
- **Suara saklar lampu**: `public/sfx/switch.wav` diambil dari pustaka SFX Remotion (`https://remotion.media/switch.wav`, daftar lengkap di skill `remotion-best-practices` → `remotion-markup/sfx.md`), dipadding ke 0.6 dtk, puncak ±−8 dBFS. Simpan SFX remote ke `public/sfx/` (jangan URL langsung) supaya render tidak butuh internet. Taruh `name` + `from` langsung di `<Audio>` (tanpa bungkus `<Sequence>`), contoh `src/HpGelap/index.tsx`.
- Semua ketukan dikumpulkan di satu objek `BEATS` di `src/<Video>/beats.ts` (detik absolut, dari `beat(scene, kataNarasi, fallback, after?)`) yang dipakai bersama oleh scene 3D, overlay, dan SFX — jadi ikut bergeser otomatis saat voiceover masuk. Kata pemicu dicocokkan dengan **awalan**: "b" juga cocok dengan "berapa", jadi pakai argumen `after` (mis. cari "B" setelah waktu "A") untuk kata pendek.
- **Jangkar ketukan ke kata yang tepat**, bukan ke awal scene: efek yang menggambarkan kata harus jatuh *di* kata itu (bersin setelah "flu", retak saat "turun", ding saat "B", kerok saat "kerokan", duduk saat "duduk"). Setelah VO masuk, cetak tabel "ketukan → kata yang sedang diucapkan" dari `meta.json` dan perbaiki yang meleset.
- **Efek suara harus terdengar di atas narasi**: bunyi pendek/tipis (pop) tenggelam. Pakai `pop` versi "bloop" (dua nada + badan rendah), volume efek 0.7–1.0 × `SFX_GAIN`, dan **ducking** narasi (`voDuck`: −4 dB selama 0.25 dtk di setiap efek, lewat `volume={(f) => …}` pada `<Audio>` narasi).
- **Preview Studio**: `prefetch()` semua file audio (efek + VO) di komponen komposisi supaya bunyi pertama tidak telat/terlewat. Waktu di hasil render sendiri presisi.
- **Verifikasi terukur** (tanpa render video): `npx remotion render <Id> /tmp/a.wav --codec=wav`, lalu cross-correlation tiap file efek & awal klip VO terhadap audio render (target: geser ≤ ±10 ms, korelasi ≥ 0.5; korelasi < 0.3 = bunyi tertutup), plus ukur LUFS/true peak (target −14 LUFS, ≤ −1.5 dBTP; turunkan `SFX_GAIN` bila puncak lewat).

- **Dolly zoom (vertigo) untuk momen syok** (`src/Inflasi/Scene3D.tsx`): `Pose` punya `fov`; macro wajah mulai jauh + lensa sempit (snap zoom), lalu kamera maju sambil FOV melebar dengan `fov = 2·atan(dRef·tan(FOV/2)/d)` sehingga wajah tetap seukuran dan latar "tertarik". Proyeksi overlay (`toScreen`) wajib memakai FOV pose yang sama. Elemen 2D di hook jangan dikunci ke posisi layar benda yang ikut membesar saat macro (bisa menutup mata) — taruh di posisi tetap di luar wajah.

## Gerak anti-generik

> **Aturan utama (permintaan user, 23 Nov 2026):** setiap video wajib **3D interaktif dan tidak kaku**. Si biru berakting di set 3D sepanjang video, kamera dan panel ikut hidup, dan selalu ada aksi baru tiap ±0.5–1 dtk. Detailnya ada di bagian **Kepadatan gerak** di bawah; acuannya `src/KentutBau/`. Prinsip anti-generik di bawah tetap berlaku: geraknya padat tapi selalu ada alasannya, bukan melayang.

Yang membuat motion graphic terasa "template" adalah gerak yang tidak punya alasan: benda melayang naik-turun, berputar terus, kamera mengorbit tanpa henti. Gerak yang bagus **bercerita pada ketukan**: sesuatu terjadi, mendarat, lalu aksi berikutnya menyusul.

Prinsip:
- **Masuk → aksi → keluar.** Setiap elemen punya momen masuk yang jelas dan tidak melayang tanpa alasan. Selama tampil, ia boleh (dan sebaiknya) bereaksi pada ketukan berikutnya: goyang teredam, isi bergerak, ditekan, berubah. Jangan dibiarkan membeku lebih dari ±1 dtk. Gunakan `prog()`/`envelope()` dari `motion.ts`, atau helper `keyed()` (nilai berpindah antar target pada detik tertentu) seperti di `src/KenapaNgantuk/Scene3D.tsx`.
- **Tidak ada idle loop berbasis waktu.** Hindari `Math.sin(frame / x)` / `Math.cos(frame ...)` dan rotasi `frame * k` terus-menerus. Kalau objek perlu "hidup", beri aksi diskret: punch, satu kali goyang lalu berhenti, ganti pose, jatuh lalu memantul sekali.
- **Kamera bergerak karena ada alasan.** Satu pose dasar per scene, masuk dengan whip 0.35 dtk saat scene baru mulai, lalu dorongan kecil di tiap kata kunci (lihat Kepadatan gerak). Tanpa orbit terus-menerus. Getaran kamera hanya untuk benturan (kepala jatuh, benda mendarat) — pola teredam 0.3 dtk.
- **Karakter beraksi pada ketukan**: menyuap sekali, kepala jatuh ke meja, mendongak/menguap sekali, tersentak bangun, melambai dua kali. Klip idle karakter (`Sitting_Idle_Loop`, `Idle_Loop`) boleh berjalan terus karena itu gerak tubuh alami, bukan dekorasi — yang dilarang adalah props/kamera/background yang melayang.
- **Props** pop masuk (`EASE.back`) + satu putaran masuk, lalu diam; mengecil cepat di akhir scene.
- **Easing tegas.** Masuk `EASE.out`, keluar `EASE.in`, hindari linear; overshoot hanya untuk aksen.
- **Ritme**: stagger 0.05–0.12 dtk; jeda baca ≥1.2 dtk.
- **Staccato** (`stepped()`) untuk gaya pixel/sprite.

| Pola generik | Ganti dengan |
|---|---|
| Objek melayang naik-turun (`sin`) | Pop masuk lalu diam; punch saat disebut |
| Kamera orbit pelan terus-menerus | Pose kamera per scene, pindah di awal scene |
| Partikel/ikon berputar terus | Satu putaran ber-easing saat masuk, lalu berhenti |
| Partikel mengalir terus | Mengalir **sekali** (stagger), lalu hasilnya diam (mis. perut menyala) |
| Fade-in lambat semua elemen | Muncul per kata + highlight + stagger berirama |
| Background "bernapas" | Background statis |
| Karakter mengangguk berulang | Aksi diskret per ketukan |

### Retensi Shorts (dari analytics, 24 Nov 2026)

Data "upil asin": 63,7% penonton bertahan (36,3% swipe), rata-rata ditonton 0:26 dari 48,8 dtk, like ±1,8%, dan penayangan berhenti naik setelah ±3 jam. Karena itu setiap video wajib:
- **Frame 0 tidak boleh kosong.** Judul hook diberi `instant: true` (`WordText`), sehingga tampil penuh bersama blok kuning sejak frame pertama. Aksi hook (PRET!, KRUUUK!, potong, dan sejenisnya) mulai ≤0.15 dtk, jangan di detik ke-1.
- **Penutup cepat (sejak 28 Nov 2026, video 9 minggu 4 dst.):** `CLOSING_SECONDS = PIXEL_CLOSING_QUICK_SECONDS` (1.5 dtk) + `<BrandClosingQuick cta={cta} />`. Lihat bagian Closing.
- **Ajakan share:** catatan di scene komen ditulis "komen & tag temenmu 👇".
- Durasi total tetap ±30 dtk.
- **Berlaku untuk semua video, termasuk yang lama.** Sejak 24 Nov 2026, source video week 3 (01–14) dan week 4 sudah memakai hook instan, penutup 2.9 dtk, dan ajakan tag. Untuk hook dua baris (mis. "makanan panas, / langsung *ditiup?*"), baris `body` dan `title`-nya **sama-sama** `instant`. Baris `note` pembalik ("padahal …") tetap muncul saat diucapkan.
- **Catatan evaluasi:** durasi video week 3 masih 40–75 dtk (dibuat sebelum aturan 30 dtk). Kalau nanti dipotong ulang, mulailah dari video dengan retensi terburuk di YouTube Studio. Video yang sudah diupload **jangan di-reupload** dengan file yang sama atau mirip (risiko konten duplikat); buat versi 2 dengan hook dan potongan baru.
- Setelah retensi per detik muncul di YouTube Studio (±2 hari), cari detik penonton kabur lalu perbaiki pola di sana.

### Kepadatan gerak (wajib sejak video "kentut bau", 23 Nov 2026)

User menilai video yang hanya "masuk → diam lama" terasa **kaku**. "Diam" artinya elemen tidak melayang tanpa alasan, **bukan** layar membeku. Targetnya: **selalu ada aksi baru tiap ±0.5–1 dtk**, masing-masing terikat ke kata narasi atau ketukan. Contoh lengkap ada di `src/KentutBau/`.

- **Karakter berakting sepanjang scene**, tidak cuma satu aksi. Contohnya menoleh curiga kiri-kanan, kipas-kipas 2×, menunjuk panel, condong lalu mundur jijik, jempol, angguk sekali, menunjuk tombol lalu melambai. Ganti klip `Sitting_Idle_Loop` ↔ `Sitting_Talking_Loop` antar scene. Badan "mendarat" (punch kecil) di tiap pergantian scene.
- **Kamera**: whip (menyentak dari samping lalu mendarat, arah bergantian) di tiap scene baru + dorongan kecil (`PUNCHES`) di kata kunci, selain macro di hook.
- **Transisi**: kilasan garis kecepatan tipis (`WhipCuts`) + SFX `whoosh` pelan di tiap pergantian scene.
- **Panel hidup**: isi bergerak selama dijelaskan (cairan terisi bergelombang + gelembung naik, makhluk mengunyah, partikel keluar dari sumbernya lalu naik, angka penghitung bergaya slot), lalu berhenti. Item daftar terbang masuk dari samping + berputar + memantul, bukan cuma scale.
- **Secondary motion**: `wobble()` (goyang teredam ±0.6 dtk, berhenti sendiri) untuk teks komik, chip, tombol yang ditekan, label yang mendarat (squash).
- **Efek yang menempel di wajah** (air mata, keringat menetes, ingus, dll.) dibuat **3D** dan diposisikan lewat `Character3D onPosed` (posisi dunia kedua mata, tiap frame). Jangan menebak posisi mata dari `toScreen(FACE)`, karena kepala menunduk/menoleh lalu hasilnya meleset dan tidak simetris. Contohnya `TearSide` di `src/BawangNangis/Scene3D.tsx`.
- **Tanda komik dekat kepala** (`?!`, `sniff~`, 🤢, 👍) mengikuti posisi wajah/tangan lewat `toScreen`.
- **Hadiah visual** di momen lega: konfeti sekali jatuh (gravitasi) lalu habis.
- **SFX untuk tiap aksi** (whoosh, tick, huff, crunch, boing). Volume kecil 0.18–0.35 supaya narasi tetap dominan.
- `Math.sin` boleh **hanya di dalam jendela aksi yang terbatas** (kipas 0.64 dtk, kunyah selama kalimatnya, wobble teredam), tidak pernah sepanjang video. Grep anti-floating tetap harus bersih dari `sin(frame…)`.

Cek mandiri sebelum serah terima (hasil harus kosong, atau setiap baris punya alasan cerita):
```bash
grep -nE "Math\.(sin|cos)\(\s*frame|frame\s*\*\s*0?\.[0-9]+\)" -r src/<NamaVideo>
```

## Voiceover

**Jalur utama: Voicebox (aplikasi lokal milik user, Qwen3-TTS voice clone, API `http://127.0.0.1:17493`).** Profil **"day.one.eight narator"** berisi sampel 15.5 dtk narasi video KenapaNgantuk (transkrip persis) sehingga suara konsisten antar video. Pakai bahasa **`en`** (kata santai seperti "udah" tetap; `ms` membakukan kata; tidak ada `id`).

```bash
node scripts/voicebox_voiceover.mjs scripts/voiceover/<video>.json --lang en --seed 42
node scripts/transcribe.mjs public/vo/<video>/full.wav /tmp/<video>.json --model small --lang id
node scripts/match_voiceover.mjs scripts/voiceover/<video>.json public/vo/<video>/full.wav /tmp/<video>.json
```

Script pertama generate tiap klip (async → poll `/history/{id}` → `export-audio`), simpan di `public/vo/<video>/raw/`, beri peringatan bila durasi jauh di atas perkiraan (±13 karakter/dtk = tanda ocehan), lalu menggabungkan semua klip + jeda 1 dtk jadi `full.wav`. Pelajaran: **sampel profil yang pendek/transkripnya tidak cocok membuat Qwen "melanjutkan" sampel** (ocehan "kaba kaba kabar…" di awal, atau mengulang "apakah…") — jangan pakai profil lama "Indonesia". Setiap generate tercatat di riwayat Voicebox user. Bila Voicebox tidak jalan (`curl 127.0.0.1:17493/health` gagal), minta user membuka aplikasinya. **Kata terakhir terpotong:** Qwen3-TTS sering berhenti terlalu cepat sehingga suku kata terakhir putus mendadak (terdengar "kepotong"; terjadi di 5/13 klip KopiNgantuk dan 3/11 MasukAngin). Ciri pastinya: suara jatuh ke hening digital (< −85 dB) **≤ 50 ms** setelah bunyi terakhir (> −40 dB), sedangkan generate yang selesai normal masih menyisakan suara ruang ±60–330 ms (jangan cuma mengukur 60 ms terakhir — file yang terpotong sering ditutup hening digital sehingga lolos). Script menambahkan pad `" .."` di akhir teks (heningnya dibuang matcher), memeriksa tiap klip mentah dengan ciri itu, dan mencoba ulang hingga 6× dengan seed+1 serta pad bergantian (`" .."`, `" ..."`, `" .. ."`); `--no-pad` mematikan pad. Klip lama yang terpotong → generate ulang dengan `--only <id>` lalu transkripsi + match ulang.

Alternatif: user membuat suara sendiri di tool TTS pihak ketiga dari transkrip `voiceover.md` (lalu langkah 3–7 di bawah), atau ElevenLabs API via `make_voiceover.mjs` bila ada API key.

1. **Naskah narasi** di `scripts/voiceover/<video>.json` (`out`, `module`, `clips` per scene). Narasi closing tidak perlu — sudah bawaan `BrandClosingPixel`. Kalimat lebih mengalir dari teks layar, angka ditulis dengan huruf, handle dieja "day one eight". Masukkan ke rencana review. **Huruf "c" Indonesia**: Voicebox mode `en` membacanya "k" ("pemicu" → "pemiku", "cari" → "kari"). Setelah generate, cek transkrip whisper untuk kata ber-c; bila salah, tulis "ch" di naskah narasi ("pemichunya", "chari") lalu generate ulang klip itu saja (`--only`). Kata yang sudah terbaca benar (mis. "cemas", "camilan") biarkan. **Huruf "e" pepet**: TTS bisa membaca "e" pepet jadi "eu" (mis. "beli" → "beuli"). Perbaiki hanya kata yang dikeluhkan user: buang "e"-nya ("beli" → "bli"). Jangan tulis "eu" ("beuli" malah terbaca "boli"). Bila ragu, buat 3–4 varian ejaan ke `out/voice-test/` (config dengan `"out": "out/voice-test/<kata>"`) dan biarkan user memilih lewat telinga; whisper tidak bisa membedakan pepet vs "eu".
2. **Transkrip untuk user**: `src/<Video>/voiceover.md` — tabel nama file + teks per klip, pengaturan (bahasa Indonesia, santai, tempo normal–cepat, tanpa musik), dan blok **teks polos**. Tulis jelas di atas: *tempel hanya teks narasi, jangan seluruh file* (pernah terjadi seluruh md ikut terbaca → audio 4 menit).
3. **User mengirim audio**: per klip (`<id>.wav/mp3/m4a` di `public/vo/<video>/`) atau satu file panjang.
4. **Transkripsi lokal** (whisper.cpp 1.5.5 + model `small`, tanpa cmake, ±560 MB di `whisper.cpp/` yang di-.gitignore; minta izin sebelum pemasangan pertama):
   ```bash
   node scripts/transcribe.mjs <audio> <transcript.json> --model small --lang id
   ```
5. **Cocokkan & potong**:
   ```bash
   node scripts/match_voiceover.mjs scripts/voiceover/<video>.json <audio> <transcript.json>
   ```
   Smith-Waterman per kata menemukan tiap klip (kemunculan **terakhir** dipakai bila teks terbaca dua kali), memotong `public/vo/<video>/<id>.wav`, dan menulis `vo.generated.ts` (durasi + timestamp tiap kata naskah; kata yang tak cocok, mis. angka "7" vs "tujuh", diinterpolasi). Laporkan skor cocok per klip; skor rendah karena ejaan (mis. "day 1/8") tetap aman bila posisinya benar. **Jalur Voicebox:** bila semua klip mentah ada di `public/vo/<video>/raw/` dan `full.wav` = klip berurutan + jeda 1 dtk, script memakai **posisi klip yang pasti** dari file mentah (log: "posisi klip diambil pasti dari raw/") dan memetakan ulang timestamp whisper secara linear ke rentang suara sebenarnya — whisper.cpp terbukti melenceng 1–2 dtk lebih awal di bagian akhir audio ±90 dtk sehingga klip akhir tertukar/terpotong. Untuk audio pihak ketiga (tanpa `raw/`): batas potong **tidak** memakai timestamp akhir kata whisper (sering terlalu cepat → klip terpotong / kemasukan awal kata berikutnya), melainkan tengah jeda hening sungguhan (< −40 dB) di sekitarnya, plus fade 10 ms masuk / 30 ms keluar. Setelah memotong, ukur energi 60 ms di awal/akhir tiap klip (harus < −40 dB) dan pastikan bagian yang dibuang di antara klip hening. Script juga otomatis **me-master** suara (bagian narasi saja): de-esser split-band (deteksi 4.5–9 kHz, ambang −44 dBFS, rasio 3, maks −12 dB) + low-pass 9 kHz + kompresor 2:1 (RMS 10 ms, ambang −26 dBFS) + normalisasi ke **−17 LUFS mono** (= **−14 LUFS** di video stereo, karena BS.1770 menjumlahkan 2 kanal) + limiter look-ahead 5 ms dengan plafon **−2.0 dBFS** (≈ ≤ −1.5 dBTP). `--raw` untuk mematikan. Setelah memotong, salin juga `closing.wav` ke `public/sfx/closing-vo.wav` bila suara closing ikut diperbarui. Bila user mendengar kresek: tanya detik/kalimatnya, petakan ke kata lewat `meta.json`, lalu ukur — jangan menebak.
5b. **Artikulasi wajib jelas (cek SETIAP video, sebelum serah terima).** User mengeluh "artikulasinya kurang jelas" di PilekHambar; penyebabnya bisa diukur, jadi jangan tunggu dikeluhkan:
   - **Transkrip per klip**, bukan hanya `full.wav`: `node scripts/transcribe.mjs public/vo/<video>/<id>.wav <dir>/tr-<id>.json --model small --lang id` untuk semua klip, lalu bandingkan teks whisper dengan naskah. Kata yang meleset (mis. "pilek" → "pilih", "keasinan" → "ke isinan", "sop" → "sok") = kandidat kurang jelas → perbaiki sebelum lanjut. Abaikan selisih yang hanya ejaan/angka ("gak"/"nggak", "5"/"lima", "sambal"/"sambel"); klip satu kata ("enak!") sering kosong di whisper, cek transkrip klip mentahnya.
   - **Pitch tokoh**: geser nada (`pitch`) menaikkan formant → suara cempreng & kabur. Maksimal **±1.15** (naik) / **0.9** (turun); 1.18–1.28 terbukti kabur.
   - **Ejaan khusus lewat `say`** di config klip (`{ "text": "...", "say": "...", "pitch": 1.15 }`): `say` hanya dikirim ke TTS, `text` tetap dipakai matcher, `vo.generated.ts`, dan subtitle — jadi anchor `dw(id, "pilek")` tidak rusak. Yang terbukti membantu: "pilék" (e taling), "sup" (bukan "sop" di akhir frasa), "ke-asinan", "enaaak!" (kata seru pendek dipanjangkan). Yang memperburuk: menggandakan vokal di tengah kata ("lidaah" → "lidah A").
   - **Kata kunci jangan di akhir kalimat pendek**: Qwen3 menelan suku kata terakhir ("ibu lagi pilek." selalu terdengar "pilih" di 13 variasi ejaan/seed). Tambah frasa sesudahnya ("ibu lagi pilek, hidungnya mampet.") — ini mengubah naskah, jadi sesuaikan subtitle.
   - **Coba varian di folder uji**, bukan menimpa klip asli: config sementara dengan `"out": "<scratchpad>/try"` berisi beberapa `say` + `--seed` berbeda, transkrip semuanya, salin klip mentah terbaik ke `public/vo/<video>/raw/<id>.wav`. Untuk klip lama yang hanya perlu turun nada, geser dari klip **mentah** (cadangkan `raw/` dulu; ambil sample rate dari file yang sama) — semua file `raw/` harus satu sample rate sebelum `full.wav` digabung ulang.
   - Setelah klip final: `match_voiceover.mjs` lalu **rapikan timestamp kata dari transkrip per klip** (`python3 scripts/realign_vo_words.py scripts/voiceover/<video>.json <dir-transkrip>`; timestamp dari `full.wav` bisa meleset ±0.6 dtk sehingga gerak/subtitle tidak pas kata). Lalu bangkitkan ulang musik yang dipas ke timeline dan cek still.
   - Serah terima: tabel per klip "naskah vs terdengar", sebutkan yang diubah, dan tetap minta user mendengar.

6. **Sinkron otomatis** (`src/brand/voiceover.ts`): durasi scene = `max(dasar, VO_LEAD 0.15 + durasi suara + VO_TAIL 0.45)`. Dengan klip Voicebox itu menghasilkan jeda hening ±0.9 dtk di **setiap** pergantian scene — terasa "ngelag", apalagi di scene pendek. Untuk video baru pakai durasi = `VO_LEAD + durasi suara + 0.2` (abaikan durasi dasar bila ada suara; lihat `src/KopiNgantuk/script.ts`) → jeda ±0.65 dtk, lalu pastikan tiap scene masih punya hold ≥1.2 dtk setelah baris terakhir; baris teks dengan `sync: "<kata>"` muncul saat kata itu diucapkan; audio per scene `<Sequence from={sec(start + VO_LEAD)} layout="none"><Audio src={staticFile(clip.file)} /></Sequence>`; closing VO +0.25 dtk. Ketukan animasi relatif ke awal scene sehingga ikut memanjang.
7. Cek dengan still (teks belum muncul sebelum kata diucapkan, muncul sesudahnya) + track `vo …` di timeline Studio. Kualitas suara tetap harus didengar user. Target total di atas 60 dtk; bila jauh melebihi ~80 dtk, tawarkan memangkas naskah atau mempercepat tempo di tool TTS, dan bila kurang dari 60 dtk, tambah poin/momen interaktif.

## Suara

- Pakai `import { Audio } from "@remotion/media"`, **bukan** `Audio`/`Html5Audio` dari `remotion` — yang lama tidak terdaftar di timeline Studio sehingga tidak terdengar.
- Bungkus dengan `<Sequence from={frame} layout="none">` tepat di frame saat visualnya terjadi (perhatikan kuantisasi bila animasi `stepped`).
- Efek suara pendek perlu durasi file ≥0.5 dtk (dipadding hening) agar sempat diputar di preview. `assets/scripts/make_sfx.py` membangkitkan `click.wav` tanpa dependency; salin ke `scripts/` lalu `python3 scripts/make_sfx.py`.
- **Cek puncak setelah render** (`ebur128=peak=true`). Kalau melewati −1.5 dBFS, cari detiknya dengan `astats` per 0.1 dtk. Biasanya penyebabnya SFX yang jatuh tepat di kata narasi, misalnya klik tombol komen di kata "ketularan" atau dengung nyamuk di hook. Turunkan volume SFX itu ke 0.12–0.5, lalu render ulang.
- Suara belum bisa diverifikasi tanpa didengar — sebutkan itu saat serah terima dan minta user mengecek di Studio.

### Hook frame 0 v2 (sejak 26 Nov 2026)

Data video cegukan: 53% swipe di detik pertama, tapi yang bertahan menonton ±97% durasi. Jadi yang perlu diperbaiki adalah frame 0, bukan isinya. Mulai video 6 week 4, semua hook wajib:
- **Teks layar = klaim/tantangan yang bikin penasaran, bukan "kenapa …?"** Gaya `style: "hook"` (128px/900, `instant: true`), maksimal ±3–4 kata, frasa kunci ±10 karakter. Contoh: "nyamuk *ngincar kamu*", "perut *teriak* pas rapat 😳", "kamu bakal *ikut nguap*". Narasi boleh tetap bertanya "kenapa …?".
- **Kamera mulai close-up wajah** (`hookClose(FACE)` di `cameraAt`), lalu ditarik keluar 0.5–0.9 dtk + whoosh `whoosh-for-whip-zoom` di 0.5 dtk.
- **Ekspresi sudah ekstrem di frame 0** (`hookFace()` atau ketukan aksi dimundurkan ke sebelum 0, mis. `drop: H - 0.12`), plus suara sejak frame 0. SFX berwaktu negatif di-clamp `Math.max(0, at)`.
- **Judul upload diawali frasa hook**, lalu kata kunci pencarian (mis. "Nyamuk Ngincar Kamu? Ini Kenapa Nyamuk Suka Gigit 🦟"). Cover = frame close-up `COVER_AT = 0.35` (frame 21).

### Mode dracin (parodi drama China, sejak 29 Nov 2026, video 9 minggu 4 dst.)

`src/brand/Dracin.tsx` + `public/sfx/dracin-{dung,gong,guzheng,zap}.wav` (disintesis `scripts/make_sfx_dracin.py`, bebas hak cipta). Dipakai di **hook dan scene komen saja**, poin tetap edukatif.
- `beats.ts`: `DRACIN = { zoom: [3 detik], release, stamp: { at, until, text, size }, vs: komen.start + 0.5 }`.
- `index.tsx`: bungkus Scene3D dengan `<DracinZoomWrap t steps release origin={faceScreen(t)}>` (zoom 3× dung! dung! DUNG!).
- `Overlay.tsx`: `DracinLayer` = `DracinLook` (bar hitam + grade emas, instan sejak frame 0) di hook & komen, `DracinPetals` sekali, `DracinStamp` teks kuas merah-emas (font Shojumaru) di puncak hook, dan `DracinVs` di antara dua tombol tim A/B.
- `sfx.ts`: guzheng di 0 & awal komen, dung tiap zoom, gong di stempel, zap + gong kecil di VS.
- Jangan dobel teks puncak hook: hapus teks lama yang sama dengan stempel. Watermark scene komen pindah ke `{ left: 90, top: 900 }` supaya tidak menutupi tombol.

### Pustaka SFX: SoundKit (225 efek, CC0)

Sejak 26 Nov 2026 tersedia **225 efek suara SoundKit** (soundza.com, CC0, tanpa atribusi) di `public/sfx/soundkit/<kategori>/<nama>.wav`, dengan katalog bertipe di `src/lib/soundkit.ts`. Level sudah disamakan dengan SFX lama (puncak −6 dBFS, mono, ≥0.5 dtk), jadi volume `0.15–0.5` di `sfx.ts` tetap berlaku.

Kategori: `whoosh` (37), `riser` (29), `chime` (21), `click` (19), `pop` (18), `glitch` (17), `crash` (16), `error` (15), `sting` (14), `sparkle` (14), `camera` (12), `hit` (9), `typing` (4). Daftar nama + deskripsi singkat ada di `SOUNDKIT`.

```ts
import { pickSk, sk, skAt } from "../lib/soundkit";
skAt(BEATS.reveal, "cinematic-braam", 0.3)          // titik hit (syncMs) jatuh tepat di ketukan
[BEATS.pop, sk("cartoon-pop"), 0.3]                  // mulai tepat di ketukan
skAt(t, pickSk("whoosh", "NamaVideo", i), 0.18)      // variasi deterministik per video
```

Aturan **variasi** (permintaan user, 26 Nov 2026: "biar lebih variatif"):
- Tiap video baru wajib memakai **minimal 6 suara SoundKit berbeda**, dicampur dengan SFX lama yang cocok (pret, growl, sneeze, dll.).
- Whoosh transisi antar scene jangan satu file yang sama terus. Pakai `pickSk("whoosh", "<IdVideo>", i)` per transisi, atau pilih 2–3 whoosh yang berbeda.
- Pilih sesuai momen: pop/sparkle untuk teks/ikon muncul, `hit`/`crash` untuk benturan, `error` untuk "salah"/mitos, `chime` untuk tips/jawaban benar, `riser` sebelum reveal, `glitch` untuk topik HP/otak/teknologi, `camera` untuk foto/kertas.
- Jangan pakai suara yang sama persis untuk momen utama (hook, reveal) dua video berturut-turut.
- Riser/braam panjang: kecilkan volume (≤0.25) dan cek peak setelah render (≤ −1.5 dBFS).

## Watermark sumber

Kredit sumber ditampilkan sebagai **watermark kecil yang diam sepanjang konten** — bukan kartu full-screen (terlihat jelek dan memotong alur):

```tsx
<Sequence durationInFrames={sec(contentSeconds, fps)} name="watermark sumber" layout="none">
  <SourceWatermark name="alodokter.com" note="info umum" />
</Sequence>
```

- Posisi default `top: 262` (tepat di bawah penanda n/5), 26px, putih 45%, rata tengah. Teks konten mulai di `top: 320`.
- Hilang saat closing.
- **Di layar maksimal 2 sumber utama** (mis. `alodokter.com · halodoc.com`); daftar lengkap ditaruh di **deskripsi**. Buat `src/<NamaVideo>/caption.md` (isi sama dengan `caption.txt`) berisi **satu deskripsi** untuk semua platform: `Deskripsi:` lalu 4 baris. Formatnya mengikuti skill `yt-seo` (24 Nov 2026) dan **tidak boleh mengulang narasi poin per poin**:
  1. **Baris 1 = kata kunci pencarian:** pertanyaan judul dengan kata yang benar-benar diketik orang, plus sinonimnya (mis. "bunyi atau keroncongan", "sakit kepala (brain freeze)", "doorway effect"). Pakai gaya "Ternyata…/Padahal…" dari `voice.md`, lalu 1–2 emoji.
  2. **Baris 2 = penggoda isi:** buat penasaran tanpa membocorkan jawaban ("Ternyata … Plus: …"), sebutkan tips atau bonus kalau ada. Jangan tulis "si biru" (penonton baru tidak kenal), dan jangan mengarang angka.
  3. **Baris 3:** pertanyaan tim A/B lalu "Tulis di komen ya 👇".
  4. **Baris 4:** "Info umum, bukan pengganti saran dokter." (khusus topik kesehatan), lalu "Follow @day.one.eight buat fakta kecil lainnya!".

  Lakukan **query test** sebelum serah terima: tulis 3 kueri yang seharusnya dimenangkan video ini, lalu pastikan kata-katanya ada di judul atau 2 baris pertama. Setelah itu daftar tautan artikel yang benar-benar dipakai. Hanya hashtag yang dibedakan (TikTok/Reels/FB vs YouTube Shorts). Jangan mengarang judul artikel — pakai judul/slug dari halaman yang dibuka.
- Untuk topik kesehatan/keuangan/hukum, tandai klaim yang belum pasti di scene-nya.
- `SourceCard` (kartu terpisah) masih tersedia di `assets/` bila user memintanya.

## Produk affiliate (wajib tiap video)

Setiap video disertai rekomendasi produk untuk affiliate (TikTok Shop keranjang kuning, Shopee Affiliate, link bio/deskripsi YouTube). Tambahkan bagian video baru di **akhir `out/affiliate-produk.txt`** (satu file untuk semua video, format sama: `NN – judul`, "Nyambung ke:", produk bernomor dengan ★ untuk pilihan utama, "Cari:", alasan, judul keranjang, kalimat, catatan). Masukkan juga ke rencana review.

- **3–5 produk yang benar-benar relate** dengan isi video, urut dari paling nyambung: produk yang jadi solusi/tips di video ("tidur cukup" → penutup mata tidur), lalu prop yang tampil di scene (laptop → stand laptop). Tulis alasan relate + scene/detik-nya.
- Per produk: **kategori generik** (bukan merek), **kata kunci pencarian** siap salin untuk TikTok Shop/Shopee, dan **kriteria pilih** (rating ≥ 4.8, terjual ribuan, toko Mall/Star; izin **BPOM** untuk makanan, minuman, kosmetik, suplemen; SNI untuk elektronik bila ada).
- **Jangan mengarang** merek, harga, komisi, atau link — user memilih produk sendiri di dashboard affiliate.
- **Etika & aturan platform**: tanpa klaim menyembuhkan/mengobati ("bantu suasana rileks", bukan "obat stres"); untuk topik kesehatan jangan rekomendasikan obat (tetes mata, semprot hidung), suplemen/teh berklaim, produk investasi/pinjaman — pilih produk gaya hidup; alat rumah tangga umum (termometer) dan minyak gosok ber-BPOM boleh tanpa klaim. Topik sensitif (kesehatan mental, anak, keuangan) cukup 2–3 produk yang aman. Bila tidak ada produk yang wajar, tulis "tidak disarankan pasang produk" — jangan dipaksakan.
- **Copy jualan halus**, bukan hard-sell, dan **narasi/visual video tidak diubah** kecuali user minta:
  - judul produk keranjang kuning (≤ 30 karakter, nyambung ke video),
  - 1 kalimat untuk komentar/caption TikTok ("yang mau tidur lebih nyenyak, aku taruh di keranjang kuning ya"),
  - baris deskripsi YouTube dengan pengungkapan: "link affiliate — aku dapat komisi kecil tanpa biaya tambahan buat kamu".
- Komentar pin tetap ajakan komen (interaksi); baris produk jadi komentar kedua atau di caption.

## Watermark anti re-upload (wajib, standar sejak video 06)

Setiap video wajib punya **empat lapis** watermark **@day.one.eight** supaya sulit diunduh lalu di-upload ulang tanpa jejak, dan tetap terbaca di latar terang maupun gelap. Contoh lengkap: `src/HoaksViral/`.

1. **`HandleWatermark`**: ikon logo + handle (Helvetica 30px semibold) di atas **pill gelap transparan** (default `pill`, opacity 0.75). Label ini **melompat** ke titik aman berikutnya setiap pergantian scene, lalu diam (bukan melayang). Tampil sepanjang konten, tidak di closing.
   ```tsx
   <Sequence durationInFrames={sec(contentSeconds, fps)} layout="none">
     <SourceWatermark name="alodokter.com" />
     <HandleWatermark cuts={SCENES.map((s) => s.start)} spots={[
       { left: 90, top: 1180 }, { right: 160, top: 1500 }, { right: 160, top: 1180 }, { left: 90, top: 1500 },
     ]} />
   </Sequence>
   ```
   - Pakai **minimal 4 titik** yang menyebar kiri/kanan dan tengah/bawah. Default (`DEFAULT_WATERMARK_SPOTS`) juga berisi 4 titik.
   - Titik harus di luar area teks (`top` 320–±620), di luar panel interaktif (±620–1100), dan di luar UI TikTok (kanan 140, bawah 380).
   - Cek dengan still di **setiap scene** bahwa label tidak menabrak panel, balon teks, atau wajah.
2. **`HandleDecal` di scene 3D (minimal 3 stiker)**: stiker kuning @day.one.eight yang ikut perspektif kamera, sehingga tidak bisa di-crop tanpa memotong isi.
   - **Wajib**: **panel depan meja** (atau benda utama di bawah karakter), karena hampir selalu masuk frame:
     ```tsx
     <mesh position={[0, TABLE_TOP - 0.2, DESK_Z + 0.44]}><boxGeometry args={[2.2, 0.26, 0.04]} />…</mesh>
     <HandleDecal position={[0.45, TABLE_TOP - 0.2, DESK_Z + 0.465]} width={0.62} />
     ```
   - Plus minimal dua lagi di set: poster atau papan tulis di dinding (cukup besar, `width ≥ 0.7`, dan pastikan masuk frame), punggung laptop, sampul buku, dada robot, atau baju di jemuran.
   - Untuk video tanpa 3D, taruh handle di elemen utama (kartu, ilustrasi) sebagai pengganti.
3. **`BrandTag` di panel interaktif**: teks kecil "@day.one.eight" (24px, putih 70%) yang menempel di pojok kanan-bawah setiap panel grafik/data, di bawah emosi-meter atau kedut-meter, di bawah checklist, dan di bawah tombol komen. Komponen: `src/brand/BrandTag.tsx` (`BrandTag` + `BRAND_TAG_CORNER`; salinan di `assets/BrandTag.tsx`).
   - **Jangan** menempelkan handle pada konten negatif (kartu hoaks, contoh pesan penipuan, dsb.), supaya brand tidak terkesan ikut menyebarkannya.
4. **Kredit di letterbox**: saat kamera macro dengan letterbox, tampilkan `BrandTag` di tengah bar hitam bawah (ala kredit film), dengan opacity mengikuti tinggi bar.

## Karakter default: "si biru" (kartun di atas rig Mannequin)

Tokoh default semua video adalah karakter kartun kepala besar — kaos biru `#2f7cf6`, kerah putih, celana gelap, sepatu putih, rambut cokelat tua, pipi merah — yang ditempel ke **kerangka Mannequin** dari Quaternius Universal Animation Library (CC0). Mesh Mannequin disembunyikan; tiap bagian kartun di-`attach` ke tulangnya pada rest pose (`cartoonBody.ts`), jadi ikut semua animasi rig dan tetap punya **ekspresi wajah**.

```tsx
import { BoneOverride, Character3D } from "../brand/Character3D";

<Character3D
  look="cartoon"                      // default
  face={{ eyeOpen, yawn, smile, sleepy }}  // 0..1, atur per ketukan
  t={frame / fps}
  clips={[
    { clip: "Sitting_Idle_Loop", at: 0 },
    { clip: "Sitting_Talking_Loop", at: 31, fade: 0.3 },
  ]}
  bones={bones}
  scale={1.75}
/>
```

- **Wajah** (`face`, semua 0..1, ubah per ketukan dengan `keyed()`/`prog()`/`hold()` — wajah harus ikut cerita, jangan datar):
  - mata `eyeOpen` (kedip di daftar waktu tetap), alis `sleepy` (turun), `sad` (ujung dalam naik, khawatir), `surprise` (naik)
  - mulut `smile`, `frown` (cemberut), `open` (mulut "O": kaget/"waduh"/"ah—"), `yawn` (menguap), `pain` (meringis: gigi terlihat + mata dipicingkan)
  - warna `pale` (kulit & **bibir pucat** saat sakit), `blush` (merona malu/senang), `sweat` (tetes keringat)
  - `twitchL` (kelopak **kiri** menyempit + alis kiri turun = kedutan; mainkan per ketukan: sempit 0.03 dtk → buka 0.09 dtk, rentetan 3× berjarak 0.11 dtk = sama dengan sfx `twitch`), `bags` (kantung mata gelap, kurang tidur), `buck` (dua gigi depan besar ala kelinci — menggigit/nyengir lucu, contoh di `src/GigitKuku/`), `puff` (meniup "fuuuh": pipi menggembung + bibir monyong bulat, menggantikan mulut lain; contoh `src/NiupMakanan/` — sendok ditaruh ±0.17 di bawah & 0.3 di depan mulut supaya bibir monyong tetap terlihat saat macro), `angry` (marah/kesal: alis menukik ke dalam, wajah memerah, tanda urat 💢 merah di dahi kanan muncul >0.3; padukan dengan `frown` ±0.9, uap kepala sekali per ledakan, dan sfx `huff`; contoh `src/LaparMarah/`), `shock` (syok berat: bola mata membesar 1.3×, pupil mengecil, rahang jatuh lonjong, alis melonjak; padukan dengan `surprise` 1, `sweat` 0.8, `pale` ±0.35, sfx `sting`, kilat putih 0.22 dtk + garis konsentrasi manga di sekitar wajah. Pakai rambut yang tidak menutupi dahi/mata (mis. `spiky`) — `comma` menutupi mata kanan saat macro. Contoh `src/Inflasi/`), `pupil` (skala pupil, 1 = normal: >1 melebar di gelap, <1 mengecil kena cahaya terang; dikalikan efek `shock`, dibatasi 0.3–2.2; paling terlihat saat macro mata. Contoh `src/HpGelap/`: 1.25 saat lampu mati, 1.7 di "melebar", 0.55 saat layar menyala terang)
  - Resep: sakit = `pale .55 + sad .55 + frown .35`; kaget = `open .85 + surprise 1 + sweat .8`; malu = `smile .35 + blush 1 + sweat .6`; kesakitan = `pain 1 + sweat 1`; khawatir = `sad .9 + frown .7 + pale .7`; senang = `smile 1 + blush .6`.
  - Lihat semua di still `FaceSheet` (folder Brand) sebelum memilih nilai.
- **Kamera macro** (contoh `src/MataKedutan/`): kanvas 3D penuh 1080×1920 dengan `camera.setViewOffset(1080, 2520, 0, 0, 1080, 1920)` + fov 66.6 → pose kamera gaya lama (kanvas mulai `top: 600`) tetap berlaku. Zoom ke mata: dorong 0.3 dtk `EASE.inOut` ke ±0.24 di depan mata, tahan, tarik keluar 0.45–0.6 dtk; tambah letterbox + vignette + blur tepi (`backdrop-filter` bermasker radial) selama macro. Mata kartun berdiameter ±0.06 pada `scale 1.75`; ukur posisinya dari still (triangulasi dua sudut + ukuran di layar), dan beri geser per zoom bila pose kepala sedang berubah (tersentak/condong).
- **Warna** bisa diganti lewat `colors={{ shirt, pants, skin, hair, shoes, collar }}` (mis. variasi tokoh kedua), tapi default tetap si biru.
- **Gaya wajib berganti tiap video** (permintaan user): jangan kaos biru + rambut spiky terus. Pilih kombinasi rambut + outfit + warna `colors.shirt` (+ aksesori bila cocok tema) yang **berbeda dari 2–3 video terakhir** (cek `const WARDROBE` di `src/*/Scene3D.tsx`), sebutkan di rencana review, dan cek still close-up wajah: rambut `comma` bisa menutupi mata saat macro.
- **Kostum lengkap per video**: kombinasikan `hair` + `outfit` + warna (`colors.shirt`, `colors.pants`, `colors.hair`, `colors.shoes`) + `accessories` yang nyambung ke topik (mis. headphones untuk musik, sunglasses untuk matahari, chef_hat untuk dapur). Kombinasi utuhnya tidak boleh sama dengan video mana pun di minggu yang sama; rencanakan rotasi kostum untuk seminggu sekaligus (tabel di `out/<Bln>-Week-…/karakter.txt`).
- **Wardrobe** (`wardrobe={{ hair, outfit, accessories }}`, semua dibangun dari kode di `wardrobe.ts` + `cartoonBody.ts`, boleh diganti per scene/tokoh). Lihat still `WardrobeSheet` (folder Brand) atau `assets/wardrobe-katalog.jpg` sebelum memilih:
  - `hair`: `bowl` (default), `comma` (comma hair), `spiky`, `curly`, `side`, `ponytail`, `bald`; warnanya ikut `colors.hair`. **Jangan pakai `bald`** (permintaan user, 23 Nov 2026). Gilir 6 gaya berambut, dan gaya rambut tidak boleh sama dengan video sebelumnya.
  - `outfit`: `tee` (default), `hoodie` (tudung, tali, saku kanguru, rib), `shirt` (kemeja putih lengan panjang), `jacket`, `doctor` (jas dokter + scrub), `bowtie` (baju mustard + kerah putih + dasi kupu-kupu merah), `dino` (piyama dino hijau: perut krem, duri oranye di punggung, ekor; pasangkan `colors={{ pants: "#5cc56b", shoes: "#ff9f1a" }}` agar celana ikut hijau), `chef` (baju koki putih: dua baris kancing + saputangan leher merah, tanpa kerah; contoh `src/NiupMakanan/`). Warna bawaan di `OUTFIT_COLORS`; `colors.shirt` menimpanya.
  - `accessories`: `glasses_round`, `glasses_square`, `sunglasses`, `cap`, `mask`, `headphones`, `stethoscope` (pasangkan dengan `outfit: "doctor"`), `dino_hood` (tudung dino bermata + duri; pasangkan dengan `outfit: "dino"`), `chef_hat` (topi koki gembung; pasangkan dengan `outfit: "chef"`).
  - Contoh: `wardrobe={{ hair: "comma", outfit: "hoodie", accessories: ["glasses_round"] }}`. Item baru dibuat dengan bentuk dasar three.js (bukan model unduhan) supaya gayanya tetap sama; cek tiap item baru dengan still close-up karena kepala besar menutupi area leher/dada atas — detail dada taruh ≥0.07 di bawah `neck_01` dan sedikit di depan permukaan badan.
- **Klip** (43 tersedia di `UAL1_Standard.glb`): `Idle_Loop`, `Idle_Talking_Loop`, `Sitting_Enter`, `Sitting_Idle_Loop`, `Sitting_Talking_Loop`, `Sitting_Exit`, `Walk_Loop`, `Walk_Formal_Loop`, `Jog_Fwd_Loop`, `Sprint_Loop`, `Interact`, `PickUp_Table`, `Hit_Head`, `Dance_Loop`, `Jump_*`, `Crouch_*`, `Push_Loop`, `Roll`, `Driving_Loop`, `Fixing_Kneeling`, dll. Waktu klip dihitung dari detik video (deterministik). Ganti klip dengan segmen baru + `fade`.
- **Tangan ke wajah WAJIB pakai IK `reach` (sejak 29 Nov 2026)**, jangan menebak sudut `upperarm/lowerarm` — tebakan sudut selalu mendarat di dagu karena kepala chibi besar. `reach={{ r: { to: "nose", w }, l: { to: "eyeL", w, nudge, out } }}` (`src/brand/reachIK.ts`): titik `nose | mouth | chin | eyes | eyeR | eyeL | forehead | cheekR | cheekL | earR | earL` (R = sisi kanan karakter = kiri layar) atau titik dunia `[x,y,z]`; `nudge` geser dalam satuan desain kepala [kanan-layar, atas, depan]; `out` jarak telapak di depan wajah (default 0.16; benda di tangan seperti gelas/kipas 0.3–0.45). IK jalan setelah klip + `bones`, jadi FK tetap untuk tunjuk/lambai. Properti di tangan ditempel lewat `onPosed` (`hands.r`, `face("mouth")` untuk `lookAt`). Kamera dari atas membuat titik di depan wajah tampak lebih rendah → naikkan `nudge[1]`. Cek dengan still close-up. Kepala/badan ikut sedikit ke arah tangan (follow-through). Contoh: `src/BersinMatahari` (gosok hidung, pasang kacamata 2 tangan), `src/PedasNagih` (kipas, sendok, gelas), `src/Menguap` (tutup mulut), `src/LupaPintu` (garuk/ketuk kepala).
- **Pose override** (`bones`, radian, ditambahkan di atas klip). Arah yang sudah diuji:
  - `spine_01/02/03`, `neck_01`, `Head` — **X+ = membungkuk/menunduk**, X− = mendongak.
  - `upperarm_r/l` — **X+ = tangan naik ke depan/wajah** (menyuap); `upperarm_l` **Z+ = lengan kiri terangkat ke samping**.
  - `lowerarm_l` — **X− = lengan bawah lurus**; Z kecil ± = ayunan melambai. Karena kepala besar, melambai pakai `upperarm_l Z≈1.75` + `lowerarm_l X≈−1.05` agar tangan tidak menabrak kepala.
- **Skala & set**: kerangka tingginya 1.83 m. Di set meja KenapaNgantuk dipakai `scale={1.75}`, dudukan kursi y≈0.84, permukaan meja y=1.2. Cek dengan still dari depan + samping.
- `Character3D` menahan render (`delayRender`) sampai model dimuat dan pose pertama digambar, lalu memanggil `advance()` — wajib karena `ThreeCanvas` hanya menggambar saat frame berganti.
- Alternatif (`look="model"`): Mannequin polos (`tint`), Superhero pria/wanita + rambut. Semua bisa dibandingkan di komposisi `CharacterLineup`.

## Closing: `BrandClosingPixel` (standar)

**Standar sejak 28 Nov 2026: `BrandClosingQuick`, 1.5 detik (`PIXEL_CLOSING_QUICK_SECONDS`).** Tanpa logo terbentuk/ketikan nama: logo + pill @day.one.eight langsung tampil, dua tombol (like + follow/subscribe) diketuk pas katanya diucapkan, selesai. Alasan: penonton swipe di outro → % ditonton turun.

- **Dua versi per video**: TikTok/IG/FB = "like dan follow ya!" (default), YouTube = "like dan subscribe ya!". Komponen video menerima prop `cta` (`ClosingCta`), Root memberi `defaultProps={{ cta: DEFAULT_CTA }}`, index meneruskan `<BrandClosingQuick cta={cta} />` dan prefetch `closingQuickAudio(cta)`. Render YouTube dengan `--props='{"cta":"subscribe"}'` ke file `<n>-<Judul>-yt.mp4`; versi follow ke `<n>-<Judul>.mp4`. Contoh: `src/BersinMatahari/`.
- Suara: `public/vo/closing-quick/{follow,subscribe}.wav` (voicebox `scripts/voiceover/closing-quick.json` seed 42). Bila dibuat ulang, ukur awal kata lewat jeda hening dan sesuaikan `taps` di `QUICK`.
- Ajakan komen tetap di scene komen (tim A/B), bukan di closing.

Versi lama (video ≤8 minggu 4): **2.9 detik** (`PIXEL_CLOSING_SHORT_SECONDS`), rata tengah, gaya pixel art: semua gerak dikuantisasi 12 langkah/detik, font **Pixelify Sans** huruf kecil (via `@remotion/google-fonts`). CTA sejak 26 Nov 2026: **like, komen & subscribe** (bukan lagi "follow").

| Detik | Yang terjadi |
|---|---|
| 0.0–0.25 | Logo bulan (`public/logo.png`) terbentuk dari blok 4×4 → 8×8 → 16×16 → 32×32 |
| 0.25–0.7 | "day. one. eight" diketik 3 huruf per langkah + kursor blok |
| 0.5–0.6 | Garis 13 blok, label "jangan lupa like, komen & subscribe", pill kuning **@day.one.eight** |
| 0.62–0.72 | Tiga tombol pixel pop: ♥ like · 💬 komen · 🔔 subscribe |
| 0.83 / 1.33 / 1.92 | Kursor tangan mengetuk tiap tombol **tepat saat katanya diucapkan** → tombol kuning + klik + 8 kotak memancar ("liked", hati merah; "✓ subscribed") |
| 2.1–2.9 | Tangan keluar, semua diam |

```tsx
import { BrandClosingPixel, PIXEL_CLOSING_SHORT_SECONDS } from "../brand/BrandClosingPixel";
<Sequence from={sec(contentSeconds, fps)} durationInFrames={sec(PIXEL_CLOSING_SHORT_SECONDS, fps)} name="closing">
  <BrandClosingPixel />
</Sequence>
```

- **Suara bawaan**: "like, komen, subscribe ya!" (`public/sfx/closing-vo.wav`, 2.18 dtk, mulai 0.6 dtk, selesai 2.78 dtk; dibuat lewat voicebox `scripts/voiceover/closing.json` seed 42 lalu dimaster `match_voiceover.mjs`) + 3 klik. Jadi closing sudah bersuara di mana pun dipakai — **jangan** tambahkan narasi closing lagi di video. Kalau suaranya dibuat ulang, sesuaikan `TAPS` di komponen dengan waktu kata yang baru. Suara lama "follow …" disimpan di `public/sfx/closing-vo-follow.wav`.
- Jangan panjangkan closing lebih dari 2.9 dtk (penonton swipe di logo); kalau CTA berubah, pendekkan kalimatnya, bukan durasinya.
- Prop: `ctaLabel` (default "jangan lupa like, komen & subscribe"), `sound={false}` tanpa klik, `voice={false}` tanpa suara ajakan (atau `voice="path/di/public.wav"` untuk suara lain), `logoSrc` untuk logo lain. Handle selalu `@day.one.eight`.
- Durasi komposisi = konten + closing.
- `BrandClosing` (versi halus, Helvetica, 4 dtk) tetap tersedia sebagai alternatif bila user memintanya.

## Aset channel YouTube (still)

Komponen di `src/brand/ChannelArt.tsx`, folder Studio **YouTube**. Export dengan `npx remotion still <Id> out/youtube/<nama>.png --image-format=png`.

| Id | Ukuran | Aturan |
|---|---|---|
| `ChannelBanner` | 2560×1440 (maks 6 MB) | Teks, logo, dan wajah si biru wajib di area aman tengah **1546×423**; dekorasi pixel boleh di luar (hanya tampil di TV/desktop). Prop `showGuides` menampilkan garis area aman untuk dicek. Tubuh karakter dipudarkan di bawah (mask) agar tidak terpotong garis keras. |
| `ProfilePicture` | 800×800 | Wajah si biru tersenyum di tengah — aman untuk crop lingkaran. |
| `ChannelWatermark` | 150×150 PNG transparan | Logo bulan, untuk YouTube Studio → Branding. |

Tagline default: `CHANNEL_TAGLINE` = "biar makin paham hal-hal kecil di sekitar kita". Banner utama = `variant: "clean"` (bg biru awal + grain, logo + wordmark kuning, si biru mengintip kanan, ajakan subscribe/follow sebagai teks biasa — hindari tombol palsu, kilau, emoji). Kepala si biru (kerangka skala 1) ada di y≈1.6 — pakai itu untuk membidik kamera close-up.

## 3D (opsional)

Karakter/objek 3D via `@remotion/three` + react-three-fiber; set `Config.setChromiumOpenGlRenderer("angle")` di `remotion.config.ts`. Canvas 3D ditaruh di bawah area teks (mis. `top: 600`) dan disembunyikan saat closing. Atur framing dengan still dulu: kepala tidak terpotong, props tidak menabrak teks, meja/kaki boleh masuk area bawah.

## Aset di skill ini

| Aset | Salin ke | Isi |
|---|---|---|
| `assets/motion.ts` | `src/lib/motion.ts` | `EASE`, `sec`, `prog`, `envelope`, `punch`, `stepped`, `holdTo` |
| `assets/WordText.tsx` | `src/brand/WordText.tsx` | Caption per kata + highlight `*kunci*`, tipe `Line` |
| `assets/SourceWatermark.tsx` | `src/brand/SourceWatermark.tsx` | Watermark sumber (standar) |
| `assets/PointCounter.tsx` | `src/brand/PointCounter.tsx` | Penanda "n/5" generik |
| `assets/HandleWatermark.tsx` | `src/brand/HandleWatermark.tsx` | Watermark handle yang pindah tiap scene |
| `assets/HandleDecal.tsx` | `src/brand/HandleDecal.tsx` | Stiker handle di scene 3D |
| `assets/Character3D.tsx` | `src/brand/Character3D.tsx` | Karakter ber-rig + klip + pose override + wajah |
| `assets/cartoonBody.ts` | `src/brand/cartoonBody.ts` | Tubuh kartun "si biru" + ekspresi wajah lengkap |
| `assets/FaceSheet.tsx` | `src/brand/FaceSheet.tsx` | Still referensi 8 ekspresi |
| `assets/wardrobe.ts` | `src/brand/wardrobe.ts` | Rambut, aksesori kepala, warna outfit (tipe `Wardrobe`) |
| `assets/WardrobeSheet.tsx` | `src/brand/WardrobeSheet.tsx` | Still katalog wardrobe 2400×1800 (daftarkan di Root, folder Brand) |
| `assets/wardrobe-katalog.jpg` | — | Gambar referensi katalog wardrobe |
| `assets/scripts/make_sfx_comedy.py` | `scripts/make_sfx_comedy.py` | Generator efek suara komedi (`python3 scripts/make_sfx_comedy.py growl huff` → hanya file itu) |
| `assets/ChannelArt.tsx` | `src/brand/ChannelArt.tsx` | Banner, foto profil, watermark channel YouTube |
| `assets/models/UAL1_Standard.glb` | `public/models/ual/UAL1_Standard.glb` | Mannequin + 43 animasi (CC0, Quaternius), sertakan `LICENSE.txt` |
| `assets/SourceCard.tsx` | `src/brand/SourceCard.tsx` | Kartu sumber terpisah (alternatif) |
| `assets/BrandClosingPixel.tsx` | `src/brand/BrandClosingPixel.tsx` | Closing standar |
| `assets/BrandClosing.tsx` | `src/brand/BrandClosing.tsx` | Closing halus + konstanta brand (dibutuhkan closing pixel) |
| `assets/RevealText.tsx` | `src/brand/RevealText.tsx` | Teks reveal bermasker (gaya lama, opsional) |
| `assets/logo.png` | `public/logo.png` | Logo bulan, PNG transparan 512×512 |
| `assets/sfx/click.wav` | `public/sfx/click.wav` | Klik 8-bit 0.5 dtk |
| `assets/sfx/closing-vo.wav` | `public/sfx/closing-vo.wav` | Suara ajakan closing "follow day one eight…" |
| `assets/scripts/make_sfx.py` | `scripts/make_sfx.py` | Generator `click.wav` |
| `assets/scripts/voicebox_voiceover.mjs` | `scripts/voicebox_voiceover.mjs` | Generate narasi per klip via Voicebox lokal → `full.wav` (klip boleh `{ text, say?, voice?, pitch? }`) |
| `assets/scripts/realign_vo_words.py` | `scripts/realign_vo_words.py` | Timestamp kata `vo.generated.ts` dari transkrip per klip + energi audio (sinkron gerak/subtitle presisi) |
| `assets/scripts/transcribe.mjs` | `scripts/transcribe.mjs` | Transkripsi lokal whisper.cpp (timestamp kata) |
| `assets/scripts/match_voiceover.mjs` | `scripts/match_voiceover.mjs` | Cocokkan audio ke naskah, potong per scene, tulis `vo.generated.ts` |
| `assets/scripts/make_voiceover.mjs` | `scripts/make_voiceover.mjs` | (Opsional) generator ElevenLabs API |
| `assets/voiceover.ts` | `src/brand/voiceover.ts` | Tipe & helper sinkron voiceover |
| `assets/env.example` | `.env.example` | Contoh variabel ElevenLabs |

## Konten dari artikel

Ringkas dengan kata-kata sendiri menjadi kalimat pendek huruf kecil yang enak dibaca di layar — jangan menyalin paragraf. Pertahankan nuansa penting dari sumber (mis. "teori ini masih diteliti", "konsultasi ke dokter bila berat") supaya info tetap jujur.

### Kit video pendek bersama (sejak Des 2026)

Video baru cukup menulis bagian khasnya; kerangka lain dipakai bersama dari `src/brand/short/`:
- `script.ts` → `buildScript(scenes, VO)` (durasi ikut voiceover, `beat()`, `S()`, `END()`).
- `camera.tsx` → `makeCameraRig({ scenes, shakes, punches, poses?, face?, closeUp?, lift?, closeDist? })` → `Camera`, `faceScreen`, `toScreen`.
- `overlay.tsx` → `InfoPanel` (panel kiri berganti isi per poin), `PanelLine/PanelHero/PanelMeter`, `PopWord`, `Flash`, `DracinLayer`, `Teams` (2 tombol + VS + kursor), `WhipCuts`, `Scrim`, `Vignette`.
- `sets.tsx` → `SetRoom` (kasur / bean bag / bangku + poster & stiker handle), `SetLights`, `PALETTES`, `standardSfx()` (whoosh + paket dracin).
- `ShortVideo.tsx` → komposisi lengkap (zoom dracin, watermark, caption per kata, VO + ducking, SFX, closing cepat). `index.tsx` video cukup merender `<ShortVideo …/>`.
- IK `reach` kini bisa menarget tulang karakter itu sendiri: `{ to: { bone: "ball_r", offset: [x, y, z] }, w }` (menggosok jari kaki, menggaruk lengan, menekan lutut); `onPosed` memberi `bone(name)` untuk menempelkan prop/efek ke tulang mana pun.
- Contoh: `src/KagetTidur`, `src/Kepentok` (berdiri + tulang kaki), `src/NangisIngus` (air mata simetris di mata).
- Daftar komposisi mingguan lewat array (mis. `src/desWeek1.ts`) yang dipetakan di Root; skrip render mingguan di `scripts/render-<minggu>.sh`.


#### Format "warga bertanya" gaya dracin (sejak 1 Des 2026)
- Urutan scene: hook (si biru bertanya, suara sendiri pitch 1.06) → q1 (penanya A: "aku juga!") → p1 → p2 → q2 (penanya B menyela, mengantar ke poin 3) → p3 → q3 (A: "terus gimana?!", mengantar ke tips) → tips → komen (A vs B angkat tangan sesuai tim).
- Kit `src/brand/short/askers.tsx`: `ASK_LINES` (gelar dracin + topik, mis. NONA KAGET; gestur `cheeks|point|chin|plead`) di script.ts; `ASK_SPEC` (posisi A kiri x −2.05 / B kanan x 2.05, baju beda dari si biru) + `makeCameraRig(askRig(...))` + `makeAsk(...)` di Scene3D; `<ASK.Askers t={t} />` di canvas; `ask={ASK}` di ShortVideo (overlay video disembunyikan saat giliran penanya, diganti grade dracin + balon karaoke + kartu nama; cut tegas + kilat; dung ×3).
- Lapisan sinematik (otomatis lewat kit bila `ask` dipasang): **reaksi tiga sudut** di giliran pertama A & B (q1, q2: cut 3/4 rendah sisi luar → 3/4 tinggi sisi dalam → ekstrem close-up mata, 0.2 dtk per sudut, reaksi kaget diulang + dung + kilat; `TRIPLE`/`TRIPLE_AT` di askers.tsx, `cuts` di camera rig); **slow-mo ber-ramp** 1 dtk di sekitar stempel hook (`<Freeze>` pada scene 3D, audio tidak ikut, durasi tetap); grade teal-oranye + letterbox yang menutup pelan (`DracinLook cine`, `CineContext`); sapuan cahaya emas + kelopak saat tokoh diperkenalkan (setelah tiga sudut selesai, jangan menutupi close-up); kartu nama dikuaskan + segel merah huruf awal; sapuan erhu `dracin-erhu.wav` (scripts/make_sfx_dracin.py) di awal tiap giliran.
- Suara penanya = profil narator digeser nada kecil (A 1.13, B 0.9) lewat `{ text, pitch }` di json VO. Geser besar (>1.15 / <0.9) bikin pelafalan kabur (lihat "Artikulasi wajib jelas"); profil Voicebox "Indonesia" rusak (ngoceh "apa kabar"). Cek tiap klip dengan transcribe.mjs.
