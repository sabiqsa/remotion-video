// Naskah & timeline "kenapa bisa déjà vu?" — si biru (side cokelat, hoodie ungu tua, kacamata bulat) duduk,
// menoleh kiri-kanan, lalu membeku: "kayak pernah…". Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Cleary dkk. (2012, Psychological Science): déjà vu muncul saat susunan tempat baru mirip ingatan lama
//   yang tidak teringat sadar (familiarity tanpa recall).
// - O'Connor & Moulin (2016, studi fMRI): area pemeriksa memori di otak depan aktif → otak "mengecek" dan
//   menyadari ada konflik ingatan. Penjelasan pasti masih diteliti → "(masih diteliti)".
// - Paling sering dialami usia 15–25 tahun; lebih sering saat capek/stres. Sering sekali + gejala lain → dokter.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "kok *pernah* ngalamin? 🔁", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    {
      id: "p1",
      point: 1,
      duration: 4.8,
      lines: [
        { text: "mirip *ingatan lama*", at: 0.15, sync: "pertama", style: "title" },
        { text: "tapi gak sadar", at: 2.8, sync: "tapi", style: "body" },
      ],
    },
    {
      id: "p2",
      point: 2,
      duration: 5.2,
      lines: [
        { text: "otak *ngecek*", at: 0.15, sync: "kedua", style: "title" },
        { text: "(masih diteliti)", at: 3.0, sync: "jadi", style: "note" },
      ],
    },
    {
      id: "p3",
      point: 3,
      duration: 5.2,
      lines: [
        { text: "sering di *anak muda*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "apalagi capek & stres", at: 2.6, sync: "apalagi", style: "body" },
      ],
    },
    {
      id: "tips",
      duration: 4.8,
      lines: [
        { text: "ini *normal* kok", at: 0.15, sync: "tenang", style: "title" },
        { text: "sering banget? cek dokter", at: 2.4, sync: "tapi", style: "body" },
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
export const SOURCE = { name: "cleary 2012 · o'connor & moulin 2016", note: "info umum" };

/** Cover: judul + si biru membeku, efek bayangan ganda:
 *  npx remotion still DejaVu "out/Des-Week-1-2026/4-Kenapa Bisa Deja Vu-cover.png" --frame=72 --image-format=png */
export const COVER_AT = 1.2;
