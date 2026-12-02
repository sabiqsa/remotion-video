// Naskah & timeline "kenapa suara kuku di papan tulis bikin ngilu?" — teman menggores papan tulis, si biru
// (curly pirang, kemeja putih + dasi kupu-kupu) menutup telinga & merinding. Konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Halpern dkk. (1986) & Reuter & Oehler (2011, Acoustical Society of America): bagian paling mengganggu ada di
//   rentang ±2–4 kHz, rentang yang paling peka bagi telinga manusia; bentuk saluran telinga memperkuatnya.
// - Kumar dkk. (2012, Journal of Neuroscience): suara tidak menyenangkan membuat amigdala (pusat emosi) sangat
//   aktif bersama korteks pendengaran.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import type { AskId, AskLine } from "../brand/short/askers";
import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "kuku di papan *ngilu* 😖", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "q1", duration: 1.8, lines: [] },
    {
      id: "p1",
      point: 1,
      duration: 4.8,
      lines: [
        { text: "nada *paling peka*", at: 0.15, sync: "pertama", style: "title" },
        { text: "buat telinga kita", at: 2.6, sync: "frekuensi", style: "body" },
      ],
    },
    { id: "p2", point: 2, duration: 4.2, lines: [{ text: "telinga bikin *makin keras*", at: 0.15, sync: "kedua", style: "title" }] },
    { id: "q2", duration: 1.9, lines: [] },
    {
      id: "p3",
      point: 3,
      duration: 5.0,
      lines: [
        { text: "otak emosi *nyala*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "kayak tanda bahaya 🚨", at: 2.6, sync: "kayak", style: "body" },
      ],
    },
    { id: "q3", duration: 1.8, lines: [] },
    {
      id: "tips",
      duration: 4.4,
      lines: [
        { text: "*tutup telinga* 🙉", at: 0.15, sync: "tipsnya", style: "title" },
        { text: "jangan dicoba ya", at: 2.6, sync: "jangan", style: "body" },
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
/** format "warga bertanya" gaya dracin: A menyela di q1 & q3, B di q2 (gelar dracin + topik) */
export const ASK_LINES: Record<AskId, AskLine> = {
  q1: {"text": "stop! gigiku ikut ngilu!", "gesture": "cheeks", "name": "NONA NGILU", "role": "telinga paling peka se-kelas", "hit": "ngilu!"},
  q2: {"text": "kok rasanya kayak tanda bahaya?!", "gesture": "chin", "name": "GURU KAPUR", "role": "penguasa papan tulis", "hit": "bahaya?!"},
  q3: {"text": "terus kalau kedengaran gimana?!", "gesture": "plead", "hit": "gimana?!"},
};
export const HOOK_LINE = "kenapa suara kuku di papan bikin ngilu?!";

export const SOURCE = { name: "reuter & oehler 2011 · kumar 2012", note: "info umum" };

/** Cover: judul + teman menggores papan, si biru menutup telinga:
 *  npx remotion still KukuPapan "out/Des-Week-1-2026/6-Kenapa Suara Kuku di Papan Tulis Bikin Ngilu-cover.png" --frame=70 --image-format=png */
export const COVER_AT = 1.15;
