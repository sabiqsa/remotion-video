// Naskah & timeline "kenapa dengar lagu bisa bikin merinding?" — si biru (rambut side pirang, hoodie hitam,
// headphone) duduk di bean bag kamar malam; lagu "drop" → merinding. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Salimpoor dkk. 2011 (Nature Neuroscience): dopamin dilepas saat puncak emosi musik (dan saat menantinya).
// - Sloboda 1991 / Huron 2006: merinding (frisson) sering dipicu bagian tak terduga — lagu naik tiba-tiba,
//   modulasi, suara/instrumen baru masuk.
// - Sachs dkk. 2016 (Social Cognitive and Affective Neuroscience): yang gampang merinding punya lebih banyak
//   jalur antara area pendengaran & emosi; tidak semua orang mengalaminya → "(masih diteliti)".
// Bulu kuduk berdiri = refleks otot kecil di pangkal rambut (saraf simpatik), sama seperti saat kaget/dingin.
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
    lines: [{ text: "lagu bikin *merinding* 🥶", at: 0.15, sync: "kenapa", style: "hook", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 5.0,
    lines: [
      { text: "otak kena *kejutan*", at: 0.15, sync: "pertama", style: "title" },
      { text: "lagu naik, suara baru masuk", at: 1.9, sync: "pas", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 4.3,
    lines: [
      { text: "banjir *dopamin*", at: 0.15, sync: "kedua", style: "title" },
      { text: "zat rasa senang", at: 2.4, sync: "zat", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 5.0,
    lines: [{ text: "bulu kuduk *berdiri*", at: 0.15, sync: "ketiga", style: "title" }],
  },
  {
    id: "tips",
    duration: 3.8,
    lines: [
      { text: "gak *semua* orang", at: 0.15, sync: "tapi", style: "title" },
      { text: "(masih diteliti)", at: 1.6, sync: "ngerasain", style: "note" },
    ],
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

/** durasi minimum per scene (hook butuh waktu untuk drop + cover) */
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

export const SOURCE = { name: "nature neuroscience 2011 · SCAN 2016", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_QUICK_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + si biru tersentak merinding, cincin suara):
 *  npx remotion still MerindingLagu "out/Nov-Week-4-2026/11-Kenapa Bisa Merinding Dengar Lagu-cover.png" --frame=21 --image-format=png */
export const COVER_AT = 0.35;
