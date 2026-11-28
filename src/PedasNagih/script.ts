// Naskah & timeline "kenapa makanan pedas bikin nagih?" — si biru (rambut comma hitam, kaos merah cabai) makan
// seblak di warung malam. Hook v2: frame 0 close-up wajah merah berkeringat "HAAAH". Format pendek: konten ≤30 dtk.
// Diringkas dengan kata-kata sendiri dari:
// - Caterina, Julius dkk. 1997 (Nature) — reseptor TRPV1 (Nobel 2021): kapsaisin menyalakan sensor panas/nyeri
//   walau suhu tidak naik.
// - Rozin & Schiller 1980; Rozin dkk. 2013 (UPenn, "benign masochism"): menikmati sensasi sakit yang diketahui aman.
// - Endorfin dilepas sebagai respons nyeri (penjelasan umum; perannya pada "nagih" pedas masih diteliti).
// - Kapsaisin larut di lemak; protein susu (kasein) membantu meredakan, air putih kurang membantu.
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
    // hook v2: klaim besar sejak frame 0 (judul upload diawali frasa ini)
    lines: [{ text: "sakit tapi *nagih* 🌶️", at: 0.15, sync: "kenapa", style: "hook", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 5.2,
    lines: [
      { text: "lidah *ketipu*", at: 0.15, sync: "pertama", style: "title" },
      { text: "otak kira mulut kebakar", at: 1.9, sync: "zat", style: "body" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 4.8,
    lines: [
      { text: "*endorfin* keluar", at: 0.15, sync: "kedua", style: "title" },
      { text: "(masih diteliti)", at: 2.6, sync: "rasanya", style: "note" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 4.8,
    lines: [
      { text: "sensasi *aman* 🎢", at: 0.15, sync: "ketiga", style: "title" },
      { text: "kayak naik roller coaster", at: 2.9, sync: "kayak", style: "body" },
    ],
  },
  {
    id: "tips",
    duration: 3.4,
    lines: [
      { text: "minum *susu* 🥛", at: 0.15, sync: "kalau", style: "title" },
      { text: "bukan air putih", at: 1.8, sync: "bukan", style: "body" },
    ],
  },
  {
    id: "komen",
    duration: 4.3,
    lines: [
      { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
      { text: "komen & tag temenmu 👇", at: 3.0, sync: "tulis", style: "note" },
    ],
  },
];

/** durasi minimum per scene (hook butuh waktu untuk aksi + cover) */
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

export const SOURCE = { name: "nature 1997 (nobel 2021) · UPenn", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_QUICK_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (close-up wajah merah berkeringat + judul):
 *  npx remotion still PedasNagih "out/Nov-Week-4-2026/12-Kenapa Makan Pedas Bikin Nagih-cover.png" --frame=21 --image-format=png */
export const COVER_AT = 0.35;
