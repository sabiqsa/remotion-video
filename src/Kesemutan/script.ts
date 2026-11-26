// Naskah & timeline "kenapa kesemutan?" — si biru (rambut kuncir, kaos oranye) duduk sila di karpet
// ruang tamu, lalu berdiri dan kakinya "mati". Diringkas dengan kata-kata sendiri dari:
// - Alodokter (sering kesemutan, ini penyebabnya; parestesia): tekanan lama pada bagian tubuh menghambat
//   aliran darah ke saraf → kesemutan sementara, reda sendiri saat tekanan hilang; bila makin parah/disertai
//   gejala lain (lemas dsb.) → periksa ke dokter.
// - Halodoc (kesemutan): saraf yang tertekan kekurangan suplai darah & oksigen sehingga sinyal saraf
//   sensorik terhambat; penyebab kesemutan menetap mis. diabetes, kekurangan vitamin B12, saraf kejepit.
// - Cleveland Clinic (pins and needles) & Cedars-Sinai: saat bergerak, darah kembali dan saraf "menyala"
//   lagi secara tidak teratur → rasa tusuk-tusuk; aman bila sebentar & penyebabnya jelas, periksa bila
//   menetap/berulang, menjalar, atau disertai lemah.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { PIXEL_CLOSING_SHORT_SECONDS } from "../brand/BrandClosingPixel";
import { VO_LEAD, wordTime } from "../brand/voiceover";
import type { Line } from "../brand/WordText";
import { VO } from "./vo.generated";

export const FPS = 60;

export type SceneId = "hook" | "janji" | "p1" | "p2" | "p3" | "twist" | "tips" | "dokter" | "komen";

export type Scene = {
  id: SceneId;
  start: number;
  duration: number;
  lines: Line[];
  /** nomor sebab 1..3 untuk penanda "n/3" */
  point?: number;
};

const scenes: Omit<Scene, "start">[] = [
  {
    id: "hook",
    duration: 4.2,
    lines: [
      // satu caption saja = judul upload (cover diambil dari frame ini)
      { text: "kenapa bisa *kesemutan?*", at: 0.15, sync: "kenapa", style: "title", instant: true },
    ],
  },
  {
    id: "janji",
    duration: 3.7,
    lines: [
      { text: "*bukan* semut beneran", at: 0.15, sync: "bukan", style: "title" },
      { text: "ini 3 sebabnya", at: 2.5, sync: "ini", style: "body" },
    ],
  },
  {
    id: "p1",
    point: 1,
    duration: 4.0,
    lines: [
      { text: "saraf *ketekan*", at: 0.15, sync: "pertama", style: "title" },
      { text: "misalnya karena duduk sila", at: 2.3, sync: "misalnya", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 3.3,
    lines: [
      { text: "darah *macet*", at: 0.15, sync: "kedua", style: "title" },
      { text: "sinyal saraf terhambat", at: 1.2, sync: "terhambat", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 5.3,
    lines: [
      { text: "sinyal *berantakan*", at: 0.15, sync: "ketiga", style: "title" },
      { text: "itu rasa tusuk-tusuk ⚡", at: 3.8, sync: "itu", style: "body" },
    ],
  },
  {
    id: "twist",
    duration: 3.7,
    lines: [
      { text: "tenang, ini *normal*", at: 0.15, sync: "eh", style: "title" },
      { text: "nanti hilang sendiri kok", at: 1.2, sync: "hilang", style: "body" },
    ],
  },
  {
    id: "tips",
    duration: 4.4,
    lines: [{ text: "biar *cepat reda*", at: 0.15, sync: "jadi", style: "title" }],
  },
  {
    id: "dokter",
    duration: 4.3,
    lines: [
      { text: "sering, lemas, mati rasa?", at: 0.15, sync: "sering", style: "body" },
      { text: "*cek ke dokter*", at: 2.8, sync: "cek", style: "title" },
    ],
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

export const SOURCE = { name: "alodokter · cleveland clinic", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_SHORT_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + berdiri oleng + semut di kaki + wajah meringis):
 *  npx remotion still Kesemutan out/Nov-Week-3-2026/14-kesemutan/cover.png --frame=216 --image-format=png */
export const COVER_AT = 3.6;
