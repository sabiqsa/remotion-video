// Naskah & timeline "kenapa dengar suara air bikin kebelet pipis?" — si biru (spiky cokelat, hoodie toska) duduk
// santai; keran di wastafel kiri dinyalakan → langsung gelisah kebelet. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Pengondisian (asosiasi): sejak kecil suara air sering terdengar bersamaan dengan buang air kecil, sehingga
//   otak mengaitkannya (Cleveland Clinic / ringkasan urologi tentang "latchkey" & sound-triggered urgency).
// - Isyarat itu bisa memicu sinyal ke kandung kemih; makin penuh kandung kemih, makin terasa.
// - Suara air mengalir kadang dipakai untuk membantu orang yang sulit memulai buang air kecil.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import type { AskId, AskLine } from "../brand/short/askers";
import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "suara air = *kebelet* 🚽", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "q1", duration: 1.8, lines: [] },
    { id: "p1", point: 1, duration: 4.4, lines: [{ text: "otak *ngaitin* 🔗", at: 0.15, sync: "pertama", style: "title" }] },
    {
      id: "p2",
      point: 2,
      duration: 5.2,
      lines: [
        { text: "suara air *kirim sinyal*", at: 0.15, sync: "kedua", style: "title" },
        { text: "ke kandung kemih", at: 2.8, sync: "kandung", style: "body" },
      ],
    },
    { id: "q2", duration: 1.9, lines: [] },
    { id: "p3", point: 3, duration: 4.8, lines: [{ text: "agak penuh = *makin kebelet*", at: 0.15, sync: "ketiga", style: "title" }] },
    { id: "q3", duration: 1.8, lines: [] },
    { id: "tips", duration: 4.6, lines: [{ text: "trik buat yang *susah pipis*", at: 0.15, sync: "makanya", style: "title" }] },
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
  q1: {"text": "aku juga! jangan nyalain keran!", "gesture": "point", "name": "NONA KEBELET", "role": "selalu dekat toilet", "hit": "keran!"},
  q2: {"text": "kok makin lama makin kebelet?!", "gesture": "chin", "name": "TUAN MUDA TAHAN", "role": "menahan sampai akhir", "hit": "kebelet?!"},
  q3: {"text": "terus ada gunanya gak?!", "gesture": "plead", "hit": "gunanya"},
};
export const HOOK_LINE = "kenapa dengar air, aku langsung kebelet?!";

export const SOURCE = { name: "cleveland clinic · info urologi", note: "info umum" };

/** Cover: judul + keran mengalir, si biru gelisah kebelet:
 *  npx remotion still KebeletAir "out/Des-Week-1-2026/14-Kenapa Dengar Air Bikin Kebelet Pipis-cover.png" --frame=80 --image-format=png */
export const COVER_AT = 1.3;
