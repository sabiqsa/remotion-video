// Naskah & timeline "kenapa bangun tidur mulut bau?" — si biru (ponytail cokelat, piyama pink) baru bangun,
// duduk di tepi kasur pagi hari, mencium napasnya sendiri. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Produksi air liur turun drastis saat tidur → mulut kering (Cleveland Clinic / ADA "morning breath").
// - Bakteri di mulut (terutama di lidah) mengurai sisa makanan & sel → senyawa sulfur volatil (bau).
// - Tidur mangap / mendengkur membuat mulut makin kering.
// - Tips: sikat gigi + lidah sebelum tidur, minum air setelah bangun; bau menetap → dokter gigi.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "bangun tidur *mulut bau* 🤢", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    {
      id: "p1",
      point: 1,
      duration: 4.8,
      lines: [
        { text: "air liur *berkurang*", at: 0.15, sync: "pertama", style: "title" },
        { text: "mulut jadi kering", at: 2.6, sync: "mulut", style: "body" },
      ],
    },
    { id: "p2", point: 2, duration: 4.6, lines: [{ text: "bakteri *pesta* 🦠", at: 0.15, sync: "kedua", style: "title" }] },
    { id: "p3", point: 3, duration: 4.4, lines: [{ text: "tidur *mangap* 😮", at: 0.15, sync: "ketiga", style: "title" }] },
    {
      id: "tips",
      duration: 5.0,
      lines: [
        { text: "*sikat gigi & lidah*", at: 0.15, sync: "tipsnya", style: "title" },
        { text: "bangun? minum air 💧", at: 2.8, sync: "terus", style: "body" },
      ],
    },
    {
      id: "komen",
      duration: 4.2,
      lines: [
        { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
        { text: "komen & tag temenmu 👇", at: 3.0, sync: "tulis", style: "note" },
      ],
    },
  ],
  VO,
);

export const { SCENES, sceneById, beat, END, S, CONTENT_SECONDS, TOTAL_SECONDS } = SCRIPT;
export const SOURCE = { name: "cleveland clinic · ADA (morning breath)", note: "info umum" };

/** Cover: judul + si biru mencium napasnya, awan hijau:
 *  npx remotion still BauMulut "out/Des-Week-1-2026/7-Kenapa Bangun Tidur Mulut Bau-cover.png" --frame=90 --image-format=png */
export const COVER_AT = 1.5;
