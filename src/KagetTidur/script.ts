// Naskah & timeline "kenapa pas tidur mimpi jatuh terus kaget kebangun?" (hypnic jerk) — hook: "kenapa kalau mimpi jatuh, serasa jatuh beneran?" — format "warga bertanya" gaya
// dracin: si biru (ponytail hitam, piyama biru muda) di tepi kasur tersentak lalu bertanya; MEI (penghuni kamar
// sebelah) menyela "aku juga!", JOKO menyela sebelum poin 3; narator menjawab. Konten ±30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Sleep Foundation & Cleveland Clinic (hypnic jerks): kedutan otot mendadak saat transisi bangun → tidur,
//   dialami ±60–70% orang; lebih sering saat capek, stres, kafein/stimulan, jadwal tidur tidak teratur.
// - Teori "otak mengira jatuh" (otot rileks mendadak ditafsirkan sebagai jatuh) belum pasti → "(masih diteliti)".
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import type { AskId, AskLine } from "../brand/short/askers";
import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "mimpi *jatuh* 😳", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "q1", duration: 1.8, lines: [] },
    {
      id: "p1",
      point: 1,
      duration: 5.0,
      lines: [
        { text: "otak *setengah* sadar", at: 0.15, sync: "pertama", style: "title" },
        { text: "otot rileks → dikira jatuh", at: 3.6, sync: "otot", style: "body" },
        { text: "(masih diteliti)", at: 5.6, sync: "beneran", style: "note" },
      ],
    },
    { id: "p2", point: 2, duration: 4.5, lines: [{ text: "otak *nyentak* badan", at: 0.15, sync: "kedua", style: "title" }] },
    { id: "q2", duration: 1.9, lines: [] },
    {
      id: "p3",
      point: 3,
      duration: 5.0,
      lines: [
        { text: "capek, stres, *kafein*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "makin sering kejadian", at: 3.0, sync: "sering", style: "body" },
      ],
    },
    { id: "q3", duration: 1.8, lines: [] },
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
/** format "warga bertanya" gaya dracin: A menyela di q1 & q3, B di q2 (gelar dracin + topik) */
export const ASK_LINES: Record<AskId, AskLine> = {
  q1: { text: "hah?! aku juga sering!", gesture: "cheeks", name: "NONA KAGET", role: "korban sentakan tengah malam", hit: "sering!" },
  q2: { text: "kok kalian makin sering sih?!", gesture: "point", name: "TUAN MUDA BEGADANG", role: "tidur kayak batu, gak pernah kaget", hit: "sering" },
  q3: { text: "terus biar gak kaget gimana?!", gesture: "plead", hit: "gimana?!" },
};
export const HOOK_LINE = "kenapa kalau mimpi jatuh, serasa jatuh beneran?!";

export const SOURCE = { name: "sleep foundation · cleveland clinic", note: "info umum" };

/** Cover: judul penuh + si biru tersentak di kasur:
 *  npx remotion still KagetTidur "out/Des-Week-1-2026/1-Kenapa Mimpi Jatuh Bikin Kaget Kebangun-cover.png" --frame=175 --image-format=png */
export const COVER_AT = 2.92;
