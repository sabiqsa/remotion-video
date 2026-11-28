// Naskah & timeline "kenapa lihat matahari bikin bersin?" — si biru (rambut bowl pirang, kemeja putih-biru) keluar
// dari pintu rumah ke teras yang terang, silau, lalu HACHOO. Hook v2: frame 0 close-up wajah "ha—" mau bersin.
// Format pendek: konten ≤30 dtk; kalimat rapat, tips callback ke hook ("hachoo"), komen pilihan A/B.
// Diringkas dengan kata-kata sendiri dari:
// - Scientific American, "Looking at the Sun Can Trigger a Sneeze": refleks bersin fotik (ACHOO syndrome); teori
//   utama: sinyal saraf optik "bocor" ke saraf trigeminal (hidung) — belum terbukti.
// - Live Science, "Why does the sun make people sneeze?": diturunkan autosomal dominan (peluang ±50% bila satu
//   orang tua punya); studi 1995: 33% pasien, studi 2019 (Tiongkok): ±25%.
// - PBS NewsHour: perkiraan 10–35% populasi; studi besar masih kurang.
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
    lines: [{ text: "silau = *hachoo!* 🤧", at: 0.15, sync: "kenapa", style: "hook", instant: true }],
  },
  {
    id: "p1",
    point: 1,
    duration: 5.3,
    lines: [
      { text: "saraf *dempetan*", at: 0.15, sync: "pertama", style: "title" },
      { text: "otak kira silau = gatal", at: 3.2, sync: "otak", style: "body" },
      { text: "(masih teori)", at: 4.2, sync: "gatal", style: "note" },
    ],
  },
  {
    id: "p2",
    point: 2,
    duration: 4.7,
    lines: [
      { text: "*turunan* 🧬", at: 0.15, sync: "kedua", style: "title" },
      { text: "peluang 50% dari ortu", at: 2.0, sync: "kalau", style: "body" },
    ],
  },
  {
    id: "p3",
    point: 3,
    duration: 4.4,
    lines: [
      { text: "kamu *gak sendiri*", at: 0.15, sync: "ketiga", style: "title" },
      { text: "(perkiraan 10–35% orang)", at: 1.8, sync: "kira-kira", style: "note" },
    ],
  },
  {
    id: "tips",
    duration: 4.5,
    lines: [
      { text: "biar gak *hachoo* 😎", at: 0.15, sync: "biar", style: "title" },
      { text: "apalagi pas nyetir ⚠️", at: 2.8, sync: "apalagi", style: "body" },
    ],
  },
  {
    id: "komen",
    duration: 3.9,
    lines: [
      { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
      { text: "komen & tag temenmu 👇", at: 2.4, sync: "komen", style: "note" },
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

export const SOURCE = { name: "scientific american · live science", note: "info umum" };

export const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;

/** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
export const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) =>
  sceneById(id).start + syncAt(id, word, fallback, after);

export const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;

export const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
export const CLOSING_SECONDS = PIXEL_CLOSING_QUICK_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Detik frame hook untuk cover (close-up wajah "ha—" mau bersin + judul):
 *  npx remotion still BersinMatahari "out/Nov-Week-4-2026/13-Kenapa Lihat Matahari Bikin Bersin-cover.png" --frame=21 --image-format=png */
export const COVER_AT = 0.35;
