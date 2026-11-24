// Naskah & timeline "kenapa kentut bisa bau?" — si biru (rambut side merah bata, jaket merah, topi) duduk di
// sofa ruang tengah, lalu kentut. Format pendek: konten ≤30 dtk + closing 4 dtk. Diringkas dengan kata-kata
// sendiri dari:
// - Mayo Clinic (gas and gas pains): buang gas sampai ±20 kali sehari masih normal; periksa bila disertai
//   nyeri perut berat/terus-menerus, perubahan BAB, dll.
// - Alodokter (kentut bau): gas kentut sebagian besar tak berbau (nitrogen, CO2, hidrogen, metana); bau berasal
//   dari sedikit senyawa belerang (hidrogen sulfida) hasil bakteri usus; makanan kaya belerang (telur, daging,
//   brokoli/kol, bawang) membuatnya lebih bau.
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
    lines: [{ text: "kenapa kentut *bau?*", at: 0.15, sync: "kenapa", style: "title", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 4.1,
    lines: [
      { text: "*99%* gak bau", at: 0.15, sync: "pertama", style: "title" },
      { text: "gasnya kebanyakan tawar", at: 0.9, sync: "hampir", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 5.0,
    lines: [
      { text: "biang baunya *belerang*", at: 0.15, sync: "kedua", style: "title" },
      { text: "mirip telur busuk 🥚", at: 3.6, sync: "mirip", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 4.5,
    lines: [{ text: "makin bau *kalau…*", at: 0.15, sync: "ketiga", style: "title" }],
  },
  {
    id: "tips",
    duration: 6.2,
    lines: [{ text: "*20x sehari* normal", at: 0.15, sync: "kentut", style: "title" }],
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

export const SOURCE = { name: "mayo clinic · alodokter", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_SHORT_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + awan "pret" + kipas-kipas + tanaman layu):
 *  npx remotion still KentutBau "out/Nov-Week-4-2026/4-Kenapa Kentut Bisa Bau-cover.png" --frame=90 --image-format=png */
export const COVER_AT = 1.5;
