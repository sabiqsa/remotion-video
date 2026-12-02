// Naskah & timeline "kenapa pegal baru terasa 2 hari setelah olahraga?" (DOMS) — si biru (ponytail pirang, kaos
// olahraga merah) mencoba mengangkat lengan lalu meringis. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - DOMS (delayed onset muscle soreness): nyeri otot yang muncul 12–24 jam & memuncak 24–72 jam setelah latihan
//   baru/berat, terutama gerakan eksentrik (American College of Sports Medicine).
// - Penjelasan umum: kerusakan mikro serabut otot + respons perbaikan/peradangan; detail mekanismenya masih
//   diperdebatkan → "(masih diteliti)".
// - Tips: tetap bergerak ringan; naikkan intensitas bertahap; nyeri hebat/bengkak/urine gelap → dokter.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import type { AskId, AskLine } from "../brand/short/askers";
import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.2, lines: [{ text: "pegalnya *telat* 2 hari 😩", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "q1", duration: 1.8, lines: [] },
    { id: "p1", point: 1, duration: 4.4, lines: [{ text: "otot *robek kecil*", at: 0.15, sync: "pertama", style: "title" }] },
    {
      id: "p2",
      point: 2,
      duration: 5.2,
      lines: [
        { text: "diperbaiki → *bengkak*", at: 0.15, sync: "kedua", style: "title" },
        { text: "(masih diteliti)", at: 3.4, sync: "prosesnya", style: "note" },
      ],
    },
    { id: "q2", duration: 1.9, lines: [] },
    { id: "p3", point: 3, duration: 5.2, lines: [{ text: "puncaknya *H+1–2*", at: 0.15, sync: "ketiga", style: "title" }] },
    { id: "q3", duration: 1.8, lines: [] },
    {
      id: "tips",
      duration: 4.6,
      lines: [
        { text: "tetap *gerak ringan*", at: 0.15, sync: "tipsnya", style: "title" },
        { text: "naikin latihan pelan-pelan", at: 2.4, sync: "naikin", style: "body" },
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
  q1: {"text": "aku juga! padahal olahraganya lusa!", "gesture": "cheeks", "name": "PENDEKAR REBAHAN", "role": "olahraga setahun sekali", "hit": "lusa!"},
  q2: {"text": "kok nunggu dua hari dulu?!", "gesture": "chin", "name": "GURU ANGKAT BESI", "role": "otot baja tiap hari", "hit": "dua"},
  q3: {"text": "terus berhenti olahraga aja?!", "gesture": "plead", "hit": "berhenti"},
};
export const HOOK_LINE = "kenapa pegalnya baru kerasa sekarang?!";

export const SOURCE = { name: "ACSM (DOMS)", note: "info umum" };

/** Cover: judul + si biru meringis gagal angkat lengan, kalender H+2:
 *  npx remotion still PegalOlahraga "out/Des-Week-1-2026/13-Kenapa Pegal Baru Terasa 2 Hari Setelah Olahraga-cover.png" --frame=90 --image-format=png */
export const COVER_AT = 1.5;
