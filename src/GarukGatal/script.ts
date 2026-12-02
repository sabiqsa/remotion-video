// Naskah & timeline "kenapa gatal makin digaruk makin gatal?" — si biru (comma hitam, kaos oranye) menggaruk
// lengan kirinya. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Garukan = nyeri ringan yang sementara menekan sinyal gatal.
// - Zhao dkk. (2014, Neuron, pada tikus): untuk meredam nyeri garukan, otak melepas serotonin; serotonin itu
//   ikut mengaktifkan neuron gatal di sumsum tulang belakang → siklus gatal-garuk → "(diteliti pada tikus)".
// - Tips umum dermatologi: kompres dingin, tepuk ringan, jangan digaruk; gatal berat/lama → dokter.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import type { AskId, AskLine } from "../brand/short/askers";
import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "digaruk *makin gatal* 😣", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "q1", duration: 1.8, lines: [] },
    {
      id: "p1",
      point: 1,
      duration: 4.8,
      lines: [
        { text: "garuk = *sakit kecil*", at: 0.15, sync: "pertama", style: "title" },
        { text: "gatalnya sempat hilang", at: 2.4, sync: "jadi", style: "body" },
      ],
    },
    { id: "p2", point: 2, duration: 4.2, lines: [{ text: "otak keluarin *serotonin*", at: 0.15, sync: "kedua", style: "title" }] },
    { id: "q2", duration: 1.9, lines: [] },
    {
      id: "p3",
      point: 3,
      duration: 5.0,
      lines: [
        { text: "saraf gatal *nyala*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "(diteliti pada tikus)", at: 2.6, sync: "jadilah", style: "note" },
      ],
    },
    { id: "q3", duration: 1.8, lines: [] },
    {
      id: "tips",
      duration: 4.6,
      lines: [
        { text: "*kompres dingin* 🧊", at: 0.15, sync: "tipsnya", style: "title" },
        { text: "atau tepuk pelan", at: 2.2, sync: "atau", style: "body" },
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
  q1: {"text": "iya! gak bisa berhenti!", "gesture": "point", "name": "PENDEKAR GARUK", "role": "kuku tak pernah istirahat", "hit": "berhenti!"},
  q2: {"text": "loh, serotonin kok bikin gatal?!", "gesture": "chin", "name": "TUAN MUDA SABAR", "role": "tahan gatal 7 turunan", "hit": "serotonin"},
  q3: {"text": "terus aku harus gimana?!", "gesture": "plead", "hit": "gimana?!"},
};
export const HOOK_LINE = "kenapa makin digaruk, makin gatal?!";

export const SOURCE = { name: "zhao dkk. 2014 (neuron)", note: "info umum" };

/** Cover: judul + si biru menggaruk lengan, bekas merah:
 *  npx remotion still GarukGatal "out/Des-Week-1-2026/5-Kenapa Digaruk Malah Makin Gatal-cover.png" --frame=70 --image-format=png */
export const COVER_AT = 1.15;
