// Naskah & timeline "kenapa suaramu aneh di rekaman?" — si biru (rambut spiky pirang, hoodie mint, kacamata
// bulat) di meja kamar memutar voice note sendiri. Format pendek: konten ≤30 dtk + closing 4 dtk.
// Diringkas dengan kata-kata sendiri dari:
// - Scientific American & Live Science: saat bicara kita mendengar suara lewat udara + konduksi tulang
//   tengkorak (memperkuat nada rendah → terdengar lebih berat); rekaman hanya menangkap jalur udara →
//   terdengar lebih tipis/tinggi; itulah suara yang didengar orang lain. Rasa tidak nyaman = "voice
//   confrontation", berkurang bila sering mendengar.
// - Hello Sehat & detikINET: penjelasan yang sama dalam bahasa Indonesia.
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
    duration: 3.0,
    // satu caption saja = judul upload (cover diambil dari frame ini)
    lines: [{ text: "kenapa suaramu aneh *di rekaman?*", at: 0.15, sync: "kenapa", style: "title", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 4.8,
    lines: [
      { text: "lewat *udara + tulang*", at: 0.15, sync: "pertama", style: "title" },
      { text: "pas ngomong, suaramu sampai ke telinga 2 jalur", at: 1.0, sync: "waktu", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 4.7,
    lines: [
      { text: "mic cuma *nangkep udara*", at: 0.15, sync: "kedua", style: "title" },
      { text: "jadi suaramu terdengar lebih tipis", at: 2.8, sync: "jadi", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 5.0,
    lines: [
      { text: "otak *nggak terbiasa*", at: 0.15, sync: "ketiga", style: "title" },
      { text: "namanya voice confrontation", at: 2.7, sync: "namanya", style: "body" },
    ],
  },
  {
    id: "tips",
    duration: 3.5,
    lines: [
      { text: "itu suara *aslimu*", at: 0.15, sync: "dan", style: "title" },
      { text: "yang didengar orang lain", at: 1.6, sync: "itu", style: "body" },
    ],
  },
  {
    id: "komen",
    duration: 4.6,
    lines: [
      { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
      { text: "komen & tag temenmu 👇", at: 3.2, sync: "tulis", style: "note" },
    ],
  },
];

/** durasi minimum per scene (hook butuh waktu untuk stempel + cover) */
const MIN: Partial<Record<SceneId, number>> = { hook: 3.0 };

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
    const duration = Math.max(MIN[s.id] ?? 0, clip ? VO_LEAD + clip.duration + TAIL : s.duration);
    const lines = s.lines.map((l) => ({ ...l, at: syncAt(s.id, l.sync, l.at) }));
    const out = { ...s, duration, lines, start };
    start += duration;
    return out;
  });
})();

export const SOURCE = { name: "scientific american · hellosehat", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_SHORT_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + HP diangkat + wajah malu + stempel "INI SUARAKU?!"):
 *  npx remotion still SuaraRekaman "out/Nov-Week-4-2026/2-Kenapa Suaramu Aneh di Rekaman-cover.png" --frame=162 --image-format=png */
export const COVER_AT = 2.7;
