// Naskah & timeline "kenapa bisa stres?" — si biru (rambut belah samping, jaket ungu) lembur di meja kerja
// malam hari, lalu dapat chat bos. Diringkas dengan kata-kata sendiri dari:
// - Alodokter (stres; 5 fakta hormon kortisol): saat ada ancaman otak menyalakan alarm, kelenjar adrenal
//   melepas adrenalin (jantung berdebar) & kortisol (gula darah naik → energi); kadar normal lagi setelah
//   ancaman lewat. Pemicu umum: pekerjaan, rumah, hubungan, ekonomi.
// - Harvard Health (understanding the stress response): hipotalamus → adrenalin → poros HPA → kortisol;
//   stres kronis ikut menaikkan tekanan darah & risiko cemas/depresi.
// - Cleveland Clinic (stress): stres sebentar bisa membantu (mis. fokus sebelum ujian); aktivasi terus-menerus
//   menguras tubuh.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { PIXEL_CLOSING_SHORT_SECONDS } from "../brand/BrandClosingPixel";
import { VO_LEAD, wordTime } from "../brand/voiceover";
import type { Line } from "../brand/WordText";
import { VO } from "./vo.generated";

export const FPS = 60;

export type SceneId = "hook" | "janji" | "p1" | "p2" | "p3" | "twist" | "tips" | "bantuan" | "komen";

export type Scene = {
  id: SceneId;
  start: number;
  duration: number;
  lines: Line[];
  /** nomor pemicu 1..3 untuk penanda "n/3" */
  point?: number;
};

const scenes: Omit<Scene, "start">[] = [
  {
    id: "hook",
    duration: 4.4,
    lines: [
      { text: "kenapa bisa *stres?*", at: 0.15, sync: "kenapa", style: "title", instant: true },
      { text: "padahal cuma lihat chat bos 😵", at: 2.0, sync: "padahal", style: "note" },
    ],
  },
  {
    id: "janji",
    duration: 3.9,
    lines: [
      { text: "ternyata *alarm tubuh*", at: 0.15, sync: "ternyata", style: "title" },
      { text: "ini 3 hal yang terjadi", at: 2.2, sync: "ini", style: "body" },
    ],
  },
  {
    id: "p1",
    point: 1,
    duration: 5.1,
    lines: [
      { text: "otak *bunyiin alarm*", at: 0.15, sync: "pertama", style: "title" },
      { text: "masalah dianggap ancaman", at: 2.5, sync: "masalah", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 6.0,
    lines: [
      { text: "*adrenalin* keluar", at: 0.15, sync: "kedua", style: "title" },
      { text: "deg-degan, napas cepat, otot tegang", at: 2.6, sync: "jantung", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 4.9,
    lines: [
      { text: "*kortisol* naik", at: 0.15, sync: "ketiga", style: "title" },
      { text: "gula darah naik buat energi", at: 2.1, sync: "gula", style: "body" },
    ],
  },
  {
    id: "twist",
    duration: 5.6,
    lines: [
      { text: "eh, ada lagi 👀", at: 0.15, sync: "eh", style: "body" },
      { text: "stres *nggak selalu jahat*", at: 0.3, sync: "stres", style: "title" },
    ],
  },
  {
    id: "tips",
    duration: 5.8,
    lines: [{ text: "cara *redain*", at: 0.15, sync: "jadi", style: "title" }],
  },
  {
    id: "bantuan",
    duration: 4.9,
    lines: [
      { text: "berminggu-minggu & ganggu aktivitas?", at: 0.15, sync: "kalau", style: "body" },
      { text: "ngobrol ke *psikolog*", at: 3.3, sync: "ngobrol", style: "title" },
    ],
  },
  {
    id: "komen",
    duration: 5.1,
    lines: [
      { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
      { text: "komen & tag temenmu 👇", at: 3.4, sync: "tulis", style: "note" },
    ],
  },
];

/** Waktu (relatif awal scene) saat kata diucapkan, atau fallback bila belum ada suara. */
export const syncAt = (id: string, word: string | undefined, fallback: number, after = 0) => {
  if (!word) return fallback;
  const w = wordTime(VO[id], word, after);
  return w === null ? fallback : Math.max(0, VO_LEAD + w - 0.06);
};

/** jeda setelah suara selesai sebelum scene berganti (dipersingkat agar total ≤ 50 dtk) */
const TAIL = 0.15;

export const SCENES: Scene[] = (() => {
  let start = 0;
  return scenes.map((s) => {
    const clip = VO[s.id];
    const duration = clip ? VO_LEAD + clip.duration + TAIL : s.duration;
    const lines = s.lines.map((l) => ({ ...l, at: syncAt(s.id, l.sync, l.at) }));
    const out = { ...s, duration, lines, start };
    start += duration;
    return out;
  });
})();

export const SOURCE = { name: "alodokter · harvard health · cleveland clinic", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_SHORT_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + notif bos + wajah syok + stempel "REVISI?!"):
 *  npx remotion still KenapaStres out/Nov-Week-3-2026/13-kenapa-stres/cover.png --frame=234 --image-format=png */
export const COVER_AT = 3.9;
