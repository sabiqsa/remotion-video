// Naskah & timeline "kenapa lagu bisa nempel di kepala?" — si biru (rambut keriting cokelat, kaos ungu,
// headphone) duduk di bean bag kamar malam; lagu terus terulang di kepala. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Liikkanen 2012 (Psychomusicology): lagu yang sering & baru saja didengar paling sering jadi "earworm".
// - Jakubowski dkk. 2016 (Psychology of Aesthetics, Creativity, and the Arts): lagu earworm cenderung bertempo
//   cepat, kontur nadanya umum/simpel, tapi punya interval yang tidak biasa.
// - Beaman dkk. 2015 (Quarterly Journal of Experimental Psychology): mengunyah permen karet mengurangi earworm.
// - Efek "lagu nanggung" (Zeigarnik) sering dikaitkan tapi buktinya belum kuat → "(masih diteliti)".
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
    lines: [{ text: "lagu *nempel* terus 🔁", at: 0.15, sync: "kenapa", style: "hook", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 5.2,
    lines: [
      { text: "otak suka *ngulang*", at: 0.15, sync: "pertama", style: "title" },
      { text: "makin sering didengar", at: 1.9, sync: "lagu", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 4.2,
    lines: [
      { text: "lagunya *nanggung*", at: 0.15, sync: "kedua", style: "title" },
      { text: "(masih diteliti)", at: 2.2, sync: "penasaran", style: "note" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 5.7,
    lines: [
      { text: "nadanya *simpel*", at: 0.15, sync: "ketiga", style: "title" },
      { text: "tapi ada bagian unik", at: 4.0, sync: "tapi", style: "body" },
    ],
  },
  {
    id: "tips",
    duration: 4.2,
    lines: [
      { text: "*kunyah* permen karet", at: 0.15, sync: "tipsnya", style: "title" },
      { text: "atau dengar sampai habis", at: 2.5, sync: "atau", style: "body" },
    ],
  },
  {
    id: "komen",
    duration: 4.0,
    lines: [
      { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
      { text: "komen & tag temenmu 👇", at: 2.8, sync: "tulis", style: "note" },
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

export const SOURCE = { name: "jakubowski 2016 · beaman 2015", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_QUICK_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (judul penuh + si biru menutup telinga, not mengitari kepala):
 *  npx remotion still LaguNempel "out/Nov-Week-4-2026/14-Kenapa Lagu Bisa Nempel di Kepala-cover.png" --frame=30 --image-format=png */
export const COVER_AT = 0.5;
