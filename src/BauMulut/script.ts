// Naskah & timeline "kenapa bangun tidur mulut bau?" — si biru (ponytail cokelat, piyama pink) baru bangun,
// duduk di tepi kasur pagi hari, mencium napasnya sendiri. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Produksi air liur turun drastis saat tidur → mulut kering (Cleveland Clinic / ADA "morning breath").
// - Bakteri di mulut (terutama di lidah) mengurai sisa makanan & sel → senyawa sulfur volatil (bau).
// - Tidur mangap / mendengkur membuat mulut makin kering.
// - Tips: sikat gigi + lidah sebelum tidur, minum air setelah bangun; bau menetap → dokter gigi.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import type { AskId, AskLine } from "../brand/short/askers";
import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "bangun tidur *mulut bau* 🤢", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "q1", duration: 1.8, lines: [] },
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
    { id: "q2", duration: 1.9, lines: [] },
    { id: "p3", point: 3, duration: 4.4, lines: [{ text: "tidur *mangap* 😮", at: 0.15, sync: "ketiga", style: "title" }] },
    { id: "q3", duration: 1.8, lines: [] },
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
/** format "warga bertanya" gaya dracin: A menyela di q1 & q3, B di q2 (gelar dracin + topik) */
export const ASK_LINES: Record<AskId, AskLine> = {
  q1: {"text": "aku juga! bau naga!", "gesture": "cheeks", "name": "SELIR NAPAS NAGA", "role": "pagi-pagi menyemburkan api", "hit": "naga!"},
  q2: {"text": "kalau tidur mangap gimana?!", "gesture": "chin", "name": "TUAN MUDA MANGAP", "role": "tidur mulut terbuka lebar", "hit": "mangap"},
  q3: {"text": "terus biar wangi gimana?!", "gesture": "plead", "hit": "wangi"},
};
export const HOOK_LINE = "kenapa bangun tidur mulutku bau?!";

export const SOURCE = { name: "cleveland clinic · ADA (morning breath)", note: "info umum" };

/** Cover: judul + si biru mencium napasnya, awan hijau:
 *  npx remotion still BauMulut "out/Des-Week-1-2026/7-Kenapa Bangun Tidur Mulut Bau-cover.png" --frame=90 --image-format=png */
export const COVER_AT = 1.5;
