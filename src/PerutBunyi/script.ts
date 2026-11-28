// Naskah & timeline "kenapa perut bunyi pas lapar?" — si biru (rambut bowl hitam, dasi kupu-kupu) rapat kantor
// yang hening bersama rekan kerja (ponytail pirang, kemeja putih); perutnya berbunyi KRUUUK. Format pendek:
// konten ≤30 dtk + closing 4 dtk. Diringkas dengan kata-kata sendiri dari:
// - Scientific American & Live Science: bunyi (borborygmi) berasal dari kontraksi otot lambung & usus halus yang
//   mendorong udara + cairan; saat kosong tidak ada isi yang meredam, jadi lebih nyaring.
// - Colorado State (migrating motor complex): di antara waktu makan, usus menjalankan gelombang "bersih-bersih"
//   berkala (±1–2 jam sekali) dan berhenti saat kita makan.
// Klaim hormon (ghrelin/motilin) sengaja tidak dipakai (sumber belum seragam).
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
    lines: [{ text: "perut *teriak* pas rapat 😳", at: 0.15, sync: "kenapa", style: "hook", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 5.4,
    lines: [
      { text: "perut *meremas*", at: 0.15, sync: "pertama", style: "title" },
      { text: "dorong udara & cairan", at: 3.0, sync: "dorong", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 5.5,
    lines: [
      { text: "lagi *bersih-bersih*", at: 0.15, sync: "kedua", style: "title" },
      { text: "tiap 1–2 jam ⏰", at: 3.8, sync: "tiap", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 4.4,
    lines: [
      { text: "kosong = *lebih nyaring*", at: 0.15, sync: "ketiga", style: "title" },
      { text: "gak ada yang meredam", at: 0.9, sync: "gak", style: "body" },
    ],
  },
  {
    id: "tips",
    duration: 4.3,
    lines: [{ text: "*normal* kok", at: 0.15, sync: "ini", style: "title" }],
  },
  {
    id: "komen",
    duration: 4.5,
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

export const SOURCE = { name: "scientific american · live science", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_SHORT_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + gelombang KRUUUK + rekan kerja menoleh):
 *  npx remotion still PerutBunyi "out/Nov-Week-4-2026/7-Kenapa Perut Bunyi Pas Lapar-cover.png" --frame=21 --image-format=png */
export const COVER_AT = 0.35;
