// Naskah & timeline "kenapa bisa cegukan?" — si biru (rambut keriting hitam, kemeja kuning) makan mi buru-buru
// di meja makan lalu cegukan. Format pendek: konten ≤30 dtk + closing 4 dtk. Diringkas dengan kata-kata
// sendiri dari:
// - Alodokter (cegukan; cara menghilangkan cegukan): diafragma kejang tiba-tiba; pemicu umum makan terlalu
//   cepat/banyak, makanan pedas/panas, minuman bersoda; menahan napas / minum air dingin perlahan.
// - Mayo Clinic & MSD Manuals: kejang diafragma diikuti pita suara (glotis) menutup cepat → bunyi "hik";
//   periksa bila lebih dari 48 jam (2 hari) atau mengganggu makan/tidur/napas.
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
    lines: [{ text: "kenapa bisa *cegukan?*", at: 0.15, sync: "kenapa", style: "title", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 4.1,
    lines: [
      { text: "diafragma *kejang*", at: 0.15, sync: "pertama", style: "title" },
      { text: "otot di bawah paru-paru", at: 0.9, sync: "otot", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 3.6,
    lines: [
      { text: "pita suara *nutup*", at: 0.15, sync: "kedua", style: "title" },
      { text: "keluar bunyi \"hik!\"", at: 2.6, sync: "jadi", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 4.5,
    lines: [{ text: "ini *pemicunya*", at: 0.15, sync: "ketiga", style: "title" }],
  },
  {
    id: "tips",
    duration: 6.2,
    lines: [{ text: "biar *cepat reda*", at: 0.15, sync: "coba", style: "title" }],
  },
  {
    id: "komen",
    duration: 4.4,
    lines: [
      { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
      { text: "komen & tag temenmu 👇", at: 2.9, sync: "tulis", style: "note" },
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

export const SOURCE = { name: "alodokter · mayo clinic", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_SHORT_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + badan tersentak "HIK!" + mi di meja):
 *  npx remotion still Cegukan "out/Nov-Week-4-2026/3-Kenapa Bisa Cegukan-cover.png" --frame=141 --image-format=png */
export const COVER_AT = 2.35;
