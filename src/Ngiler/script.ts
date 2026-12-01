// Naskah & timeline "kenapa bisa ngiler pas tidur?" — si biru (bowl cokelat, kaos abu) tertidur duduk di kasur,
// kepala miring & mulut mangap, air liur menetes. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Kelenjar ludah tetap memproduksi air liur saat tidur (lebih sedikit), sementara refleks menelan berkurang.
// - Saat tidur nyenyak otot wajah & mulut rileks; posisi miring/tengkurap dan bernapas lewat mulut (hidung
//   tersumbat) membuat air liur keluar (Sleep Foundation, "drooling while sleeping").
// - Ngiler berlebihan / mendadak / disertai gejala lain → periksa ke dokter.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "tidur malah *ngiler* 🤤", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "p1", point: 1, duration: 4.0, lines: [{ text: "air liur *tetap dibuat*", at: 0.15, sync: "pertama", style: "title" }] },
    {
      id: "p2",
      point: 2,
      duration: 4.8,
      lines: [
        { text: "otot mulut *rileks*", at: 0.15, sync: "kedua", style: "title" },
        { text: "jarang nelan", at: 2.8, sync: "jarang", style: "body" },
      ],
    },
    { id: "p3", point: 3, duration: 4.6, lines: [{ text: "*miring* atau *mangap*", at: 0.15, sync: "ketiga", style: "title" }] },
    {
      id: "tips",
      duration: 5.0,
      lines: [
        { text: "coba *telentang* 🛌", at: 0.15, sync: "tipsnya", style: "title" },
        { text: "hidung mampet? cek dokter", at: 2.6, sync: "kalau", style: "body" },
      ],
    },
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
export const SOURCE = { name: "sleep foundation", note: "info umum" };

/** Cover: judul + si biru tertidur ngiler:
 *  npx remotion still Ngiler "out/Des-Week-1-2026/9-Kenapa Bisa Ngiler Pas Tidur-cover.png" --frame=70 --image-format=png */
export const COVER_AT = 1.15;
