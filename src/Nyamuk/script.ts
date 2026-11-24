// Naskah & timeline "kenapa nyamuk lebih suka gigit kamu?" — si biru (rambut comma cokelat, hoodie navy, kacamata kotak)
// duduk di bangku teras malam bersama teman; nyamuk mengerubuti si biru saja. Format pendek: konten ≤30 dtk +
// closing 4 dtk. Diringkas dengan kata-kata sendiri dari:
// - Rockefeller University (De Obaldia dkk., Cell 2022; diulas Scientific American & The Scientist): orang yang
//   paling disukai nyamuk mengeluarkan lebih banyak asam karboksilat dari mikroba kulit — bau kulit paling
//   menentukan; CO2 napas dideteksi lebih dulu dari jauh.
// - Houston Methodist: CO2, panas badan, keringat (mis. habis olahraga) membuat lebih mudah ditemukan.
// - Michigan State (Hoffmann & Miller 2003, PubMed 14596273): angin kipas sangat mengurangi tangkapan nyamuk.
// Klaim golongan darah O & baju gelap sengaja tidak dipakai (bukti lemah).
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
    lines: [{ text: "nyamuk kok *suka kamu?*", at: 0.15, sync: "kenapa", style: "title", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 4.4,
    lines: [
      { text: "nyium *napasmu*", at: 0.15, sync: "pertama", style: "title" },
      { text: "CO₂ kecium dari jauh", at: 2.6, sync: "karbon", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 4.7,
    lines: [
      { text: "*bau kulit* tiap orang beda", at: 0.15, sync: "kedua", style: "title" },
      { text: "ini paling nentuin", at: 3.6, sync: "ini", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 4.3,
    lines: [
      { text: "badan *panas*", at: 0.15, sync: "ketiga", style: "title" },
      { text: "+ keringetan = ketahuan", at: 1.9, sync: "keringetan", style: "body" },
    ],
  },
  {
    id: "tips",
    duration: 5.4,
    lines: [{ text: "biar *aman*", at: 0.15, sync: "biar", style: "title" }],
  },
  {
    id: "komen",
    duration: 4.9,
    lines: [
      { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
      { text: "komen & tag temenmu 👇", at: 3.4, sync: "tulis", style: "note" },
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

export const SOURCE = { name: "rockefeller univ. · houston methodist", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_SHORT_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + nyamuk mengerubuti si biru + teman santai):
 *  npx remotion still Nyamuk "out/Nov-Week-4-2026/6-Kenapa Nyamuk Lebih Suka Gigit Kamu-cover.png" --frame=63 --image-format=png */
export const COVER_AT = 1.05;
