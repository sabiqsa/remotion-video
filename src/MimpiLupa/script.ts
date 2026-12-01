// Naskah & timeline "kenapa mimpi cepat banget lupa?" — si biru (side merah bata, piyama navy) bermimpi (gelembung
// mimpi 🦄🏰), bangun, mimpinya pecah & hilang. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Saat tidur REM, kadar noradrenalin (zat yang membantu menyimpan ingatan) sangat rendah (Hobson; ringkasan
//   Scientific American "why we forget our dreams").
// - Isi mimpi jarang dipindah ke ingatan jangka panjang (hipokampus belum "merekam" penuh saat tidur).
// - Begitu bangun, perhatian beralih → jejak mimpi tertimpa; menulis jurnal mimpi segera membantu mengingat.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "mimpi *cepat lupa* 💭", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "p1", point: 1, duration: 4.6, lines: [{ text: "zat ingatan *rendah*", at: 0.15, sync: "pertama", style: "title" }] },
    { id: "p2", point: 2, duration: 4.6, lines: [{ text: "gak sempat *dicatat* 📝", at: 0.15, sync: "kedua", style: "title" }] },
    {
      id: "p3",
      point: 3,
      duration: 5.2,
      lines: [
        { text: "langsung *ketimpa*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "pas mikir hal lain", at: 2.4, sync: "mikir", style: "body" },
      ],
    },
    { id: "tips", duration: 5.0, lines: [{ text: "bangun? *langsung tulis* ✍️", at: 0.15, sync: "tipsnya", style: "title" }] },
    {
      id: "komen",
      duration: 4.0,
      lines: [
        { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
        { text: "komen & tag temenmu 👇", at: 2.8, sync: "tulis", style: "note" },
      ],
    },
  ],
  VO,
);

export const { SCENES, sceneById, beat, END, S, CONTENT_SECONDS, TOTAL_SECONDS } = SCRIPT;
export const SOURCE = { name: "scientific american · info tidur REM", note: "info umum" };

/** Cover: judul + gelembung mimpi pecah di atas kepala:
 *  npx remotion still MimpiLupa "out/Des-Week-1-2026/10-Kenapa Mimpi Cepat Banget Lupa-cover.png" --frame=60 --image-format=png */
export const COVER_AT = 1.0;
