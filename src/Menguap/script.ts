// Naskah & timeline "kenapa menguap bisa nular?" — si biru (rambut spiky cokelat, hoodie abu) nonton TV malam
// bertiga di sofa bersama teman A (ponytail hitam) & teman B (side pirang); menguap menular berantai. Format
// pendek: konten ≤30 dtk + closing 4 dtk. Diringkas dengan kata-kata sendiri dari:
// - Scientific American (contagious yawning: evidence of empathy?) & National Geographic: melihat/mendengar orang
//   menguap memicu kita ikut menguap; lebih mudah tertular dari keluarga & teman dekat daripada orang asing.
// - Gallup dkk. (review PMC4041699): hipotesis menguap membantu mendinginkan otak — masih diperdebatkan.
// Teori neuron cermin/empati masih diperdebatkan → narasi dibuat umum ("otak otomatis meniru").
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { PIXEL_CLOSING_QUICK_SECONDS } from "../brand/BrandClosingPixel";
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
    lines: [{ text: "kamu bakal *ikut nguap*", at: 0.15, sync: "kenapa", style: "hook", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 4.7,
    lines: [
      { text: "otak *meniru*", at: 0.15, sync: "pertama", style: "title" },
      { text: "lihat orang menguap → ikut", at: 1.2, sync: "waktu", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 4.1,
    lines: [
      { text: "makin *akrab* makin nular", at: 0.15, sync: "kedua", style: "title" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 4.8,
    lines: [
      { text: "biar otak *adem?*", at: 0.15, sync: "ketiga", style: "title" },
      { text: "(masih diteliti)", at: 3.3, sync: "tapi", style: "note" },
    ],
  },
  {
    id: "tips",
    duration: 3.9,
    lines: [{ text: "jangan *menguap* 😏", at: 0.15, sync: "coba", style: "title" }],
  },
  {
    id: "komen",
    duration: 5.0,
    lines: [
      { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
      { text: "komen & tag temenmu 👇", at: 3.6, sync: "tulis", style: "note" },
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

export const SOURCE = { name: "scientific american · national geographic", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_QUICK_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + si biru menguap lebar + rantai "nular"):
 *  npx remotion still Menguap "out/Nov-Week-4-2026/9-Kenapa Menguap Bisa Nular-cover.png" --frame=21 --image-format=png */
export const COVER_AT = 0.35;
