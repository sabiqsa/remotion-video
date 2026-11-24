// Naskah & timeline "kenapa makan es krim bikin kepala nyut?" — si biru (rambut curly merah, kaos biru es,
// topi) duduk di bangku taman siang memegang cone es krim, menggigit besar lalu "brain freeze". Format pendek:
// konten ≤30 dtk + closing 4 dtk. Diringkas dengan kata-kata sendiri dari:
// - Johns Hopkins (how to ease brain freeze): otot kecil di pembuluh langit-langit mengencang lalu mengendur
//   tiba-tiba; sakitnya terasa lebih tinggi di kepala; biasanya hilang sendiri sangat cepat.
// - Houston Methodist (what's happening during a brain freeze): tidak berbahaya; makan pelan, tempel lidah ke
//   langit-langit untuk menghangatkan.
// - Healthline (sphenopalatine ganglioneuralgia): sakit "dialihkan" (referred pain) ke dahi lewat saraf trigeminal.
// Mekanisme pembuluh darah = teori terkuat, belum 100% pasti (ditandai di layar).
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
    lines: [{ text: "es krim bikin *kepala nyut?*", at: 0.15, sync: "kenapa", style: "title", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 6.4,
    lines: [
      { text: "langit-langit *kaget*", at: 0.15, sync: "pertama", style: "title" },
      { text: "pembuluh menyempit → melebar", at: 3.2, sync: "pembuluh", style: "body" },
      { text: "(teori terkuat)", at: 3.6, sync: "darahnya", style: "note" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 5.3,
    lines: [
      { text: "saraf *salah alamat*", at: 0.15, sync: "kedua", style: "title" },
      { text: "sakitnya kerasa di dahi", at: 3.5, sync: "jadi", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 4.5,
    lines: [
      { text: "cepat *hilang*", at: 0.15, sync: "ketiga", style: "title" },
      { text: "beberapa detik & gak bahaya", at: 1.2, sync: "biasanya", style: "body" },
    ],
  },
  {
    id: "tips",
    duration: 4.5,
    lines: [{ text: "biar *gak kena*", at: 0.15, sync: "biar", style: "title" }],
  },
  {
    id: "komen",
    duration: 4.5,
    lines: [
      { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
      { text: "komen & tag temenmu 👇", at: 3.0, sync: "tulis", style: "note" },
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

export const SOURCE = { name: "johns hopkins · houston methodist", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_SHORT_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + kepala membeku retak es + NYUT!):
 *  npx remotion still EsKrim "out/Nov-Week-4-2026/8-Kenapa Makan Es Krim Bikin Kepala Nyut-cover.png" --frame=144 --image-format=png */
export const COVER_AT = 2.4;
