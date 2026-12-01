// Naskah & timeline "kenapa pas mau tidur kaget kayak jatuh?" (hypnic jerk) — si biru (ponytail hitam, piyama
// biru muda) duduk di tepi kasur, terkantuk-kantuk lalu tersentak. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Sleep Foundation & Cleveland Clinic (hypnic jerks): kedutan otot mendadak saat transisi bangun → tidur,
//   dialami ±60–70% orang; lebih sering saat capek, stres, kafein/stimulan, jadwal tidur tidak teratur.
// - Teori "otak mengira jatuh" (otot rileks mendadak ditafsirkan sebagai jatuh) belum pasti → "(masih diteliti)".
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "mau tidur *kaget* 😳", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    {
      id: "p1",
      point: 1,
      duration: 5.0,
      lines: [
        { text: "otot *rileks* mendadak", at: 0.15, sync: "pertama", style: "title" },
        { text: "(masih diteliti)", at: 2.6, sync: "otak", style: "note" },
      ],
    },
    { id: "p2", point: 2, duration: 4.5, lines: [{ text: "otak *nyentak* badan", at: 0.15, sync: "kedua", style: "title" }] },
    {
      id: "p3",
      point: 3,
      duration: 5.0,
      lines: [
        { text: "capek, stres, *kafein*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "makin sering kejadian", at: 3.0, sync: "sering", style: "body" },
      ],
    },
    {
      id: "tips",
      duration: 4.5,
      lines: [
        { text: "kurangi *kopi sore*", at: 0.15, sync: "tipsnya", style: "title" },
        { text: "ini normal kok 👍", at: 3.0, sync: "normal", style: "body" },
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
export const SOURCE = { name: "sleep foundation · cleveland clinic", note: "info umum" };

/** Cover: judul penuh + si biru tersentak di kasur:
 *  npx remotion still KagetTidur "out/Des-Week-1-2026/1-Kenapa Kaget Kayak Jatuh Pas Mau Tidur-cover.png" --frame=115 --image-format=png */
export const COVER_AT = 1.9;
