// Naskah & timeline "kenapa gak bisa gelitikin diri sendiri?" — si biru (spiky pirang, kaos hijau) menggelitik
// hidungnya sendiri pakai bulu → datar; temannya menggelitik → ngakak. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Blakemore, Wolpert & Frith (1998, Nature Neuroscience; 2000, NeuroReport): otak (terutama serebelum / otak
//   kecil) memprediksi akibat sentuhan dari gerakan sendiri, sehingga sensasinya diredam.
// - Geli terkait unsur tak terduga; sentuhan yang bisa ditebak terasa jauh kurang geli.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import type { AskId, AskLine } from "../brand/short/askers";
import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "gelitik sendiri *gak geli* 😐", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "q1", duration: 1.8, lines: [] },
    { id: "p1", point: 1, duration: 4.5, lines: [{ text: "otak *tahu duluan*", at: 0.15, sync: "pertama", style: "title" }] },
    {
      id: "p2",
      point: 2,
      duration: 4.8,
      lines: [
        { text: "otak kecil *nebak*", at: 0.15, sync: "kedua", style: "title" },
        { text: "rasanya diredam", at: 2.8, sync: "jadi", style: "body" },
      ],
    },
    { id: "q2", duration: 1.9, lines: [] },
    {
      id: "p3",
      point: 3,
      duration: 5.0,
      lines: [
        { text: "geli butuh *kejutan*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "ketebak = gak geli", at: 2.8, sync: "kalau", style: "body" },
      ],
    },
    { id: "q3", duration: 1.8, lines: [] },
    { id: "tips", duration: 4.8, lines: [{ text: "orang lain = *ngakak* 🤣", at: 0.15, sync: "makanya", style: "title" }] },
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
  q1: {"text": "sini, aku yang gelitikin!", "gesture": "point", "name": "PENDEKAR GELI", "role": "ahli gelitik dari utara", "hit": "gelitikin!"},
  q2: {"text": "terus kenapa jadi gak geli?!", "gesture": "chin", "name": "TABIB KEBAL", "role": "tak mempan digelitik", "hit": "geli?!"},
  q3: {"text": "berarti harus orang lain dong?!", "gesture": "plead", "hit": "orang"},
};
export const HOOK_LINE = "kenapa aku gak bisa gelitikin diri sendiri?!";

export const SOURCE = { name: "blakemore dkk. 1998 · 2000", note: "info umum" };

/** Cover: judul + si biru menggelitik hidung sendiri, muka datar:
 *  npx remotion still Gelitik "out/Des-Week-1-2026/2-Kenapa Gak Bisa Gelitikin Diri Sendiri-cover.png" --frame=60 --image-format=png */
export const COVER_AT = 1.0;
