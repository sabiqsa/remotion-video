// Naskah & timeline "kenapa telinga tiba-tiba berdenging?" — si biru (curly hitam, jaket mint, topi) duduk santai,
// tiba-tiba "nging" → membeku, telunjuk ke telinga. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Telinga dalam (koklea) berisi sel rambut yang mengubah getaran suara jadi sinyal saraf (NIDCD).
// - Setelah suara keras / kelelahan, sel rambut bisa mengirim sinyal tidak normal; otak menafsirkannya sebagai
//   bunyi berdenging (tinnitus). Denging singkat yang hilang sendiri umumnya tidak berbahaya; mekanisme denging
//   spontan singkat belum sepenuhnya dipahami → "(masih diteliti)".
// - Denging lama, satu sisi, atau disertai gangguan dengar → periksa ke dokter (THT).
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "telinga *nging~* 🔔", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    {
      id: "p1",
      point: 1,
      duration: 4.6,
      lines: [
        { text: "ada *sel rambut* kecil", at: 0.15, sync: "pertama", style: "title" },
        { text: "penangkap suara", at: 2.6, sync: "penangkap", style: "body" },
      ],
    },
    {
      id: "p2",
      point: 2,
      duration: 5.2,
      lines: [
        { text: "sinyalnya *ngawur*", at: 0.15, sync: "kedua", style: "title" },
        { text: "(masih diteliti)", at: 3.4, sync: "sel", style: "note" },
      ],
    },
    { id: "p3", point: 3, duration: 4.4, lines: [{ text: "otak dengar *nging*", at: 0.15, sync: "ketiga", style: "title" }] },
    {
      id: "tips",
      duration: 4.6,
      lines: [
        { text: "sebentar = *normal*", at: 0.15, sync: "kalau", style: "title" },
        { text: "lama? cek dokter", at: 2.4, sync: "tapi", style: "body" },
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
export const SOURCE = { name: "NIDCD · info THT", note: "info umum" };

/** Cover: judul + si biru membeku, telunjuk di telinga, gelombang nging:
 *  npx remotion still TelingaDenging "out/Des-Week-1-2026/12-Kenapa Telinga Tiba-tiba Berdenging-cover.png" --frame=80 --image-format=png */
export const COVER_AT = 1.3;
