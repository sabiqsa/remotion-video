// Naskah & timeline "kenapa jari keriput di air?" — si biru (rambut mangkuk, kaos pink) berendam di bak
// mandi berbusa. Format pendek: konten ≤30 dtk + closing 4 dtk. Diringkas dengan kata-kata sendiri dari:
// - Hello Sehat & Halodoc (penyebab jari keriput setelah berendam): keriput muncul ±5 menit di air, diatur
//   saraf simpatik yang menyempitkan pembuluh darah di bawah kulit — bukan sekadar kulit menyerap air (teori
//   osmosis lama); bila saraf jari rusak, keriput tidak muncul. Keriput padahal kering & menetap → periksa.
// - Scientific American, PBS, Nature (2013): hipotesis "kembangan ban" (Changizi) — alur membuang air agar
//   genggaman di permukaan basah lebih baik; hasil studi beragam, masih diteliti.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { PIXEL_CLOSING_SHORT_SECONDS } from "../brand/BrandClosingPixel";
import { VO_LEAD, wordTime } from "../brand/voiceover";
import type { Line } from "../brand/WordText";
import { VO } from "./vo.generated";

export const FPS = 60;

export type SceneId = "hook" | "p1" | "p2" | "p3" | "tips" | "komen";

export type Scene = {
  id: SceneId;
  start: number;
  duration: number;
  lines: Line[];
  /** nomor fakta 1..3 untuk penanda "n/3" */
  point?: number;
};

const scenes: Omit<Scene, "start">[] = [
  {
    id: "hook",
    duration: 2.9,
    // satu caption saja = judul upload (cover diambil dari frame ini)
    lines: [{ text: "kenapa jari keriput *di air?*", at: 0.15, sync: "kenapa", style: "title", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 4.0,
    lines: [
      { text: "kerjaan *saraf*", at: 0.15, sync: "pertama", style: "title" },
      { text: "bukan karena kulit nyerap air", at: 1.0, sync: "bukan", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 4.6,
    lines: [
      { text: "pembuluh darah *menyempit*", at: 0.15, sync: "kedua", style: "title" },
      { text: "kulit ujung jari jadi berkerut", at: 2.6, sync: "kulitnya", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 6.0,
    lines: [
      { text: "biar *nggak licin*", at: 0.15, sync: "ketiga", style: "title" },
      { text: "kayak kembangan ban 🛞", at: 3.2, sync: "kayak", style: "body" },
      { text: "(masih diteliti)", at: 4.4, sync: "tapi", style: "note" },
    ],
  },
  {
    id: "tips",
    duration: 4.9,
    lines: [
      { text: "*normal* kok", at: 0.15, sync: "ini", style: "title" },
      { text: "keriput pas kering? cek dokter", at: 2.4, sync: "tapi", style: "body" },
    ],
  },
  {
    id: "komen",
    duration: 4.2,
    lines: [
      { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
      { text: "komen & tag temenmu 👇", at: 2.5, sync: "tulis", style: "note" },
    ],
  },
];

/** Waktu (relatif awal scene) saat kata diucapkan, atau fallback bila belum ada suara. */
export const syncAt = (id: string, word: string | undefined, fallback: number, after = 0) => {
  if (!word) return fallback;
  const w = wordTime(VO[id], word, after);
  return w === null ? fallback : Math.max(0, VO_LEAD + w - 0.06);
};

/** jeda setelah suara selesai sebelum scene berganti */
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

export const SOURCE = { name: "hellosehat · scientific american", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_SHORT_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + tangan diangkat + wajah kaget + stempel "KERIPUT?!"):
 *  npx remotion still JariKeriput "out/Nov-Week-4-2026/1-Kenapa Jari Keriput di Air-cover.png" --frame=156 --image-format=png */
export const COVER_AT = 2.6;
