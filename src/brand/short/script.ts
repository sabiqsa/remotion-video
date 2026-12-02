// Kerangka naskah video pendek (hook → 3 poin → tips → komen) yang dipakai bersama sejak Des 2026.
// Durasi tiap scene mengikuti voiceover (vo.generated.ts); baris teks muncul saat kata `sync` diucapkan.

import { PIXEL_CLOSING_QUICK_SECONDS } from "../BrandClosingPixel";
import { VO_LEAD, VoClip, wordTime } from "../voiceover";
import type { Line } from "../WordText";

export const FPS = 60;
/** scene standar + scene penanya gaya dracin (q1–q3: tokoh lain menyela dengan pertanyaan) */
export type SceneId = "hook" | "q1" | "q2" | "q3" | "p1" | "p2" | "p3" | "tips" | "komen";
export type Scene = { id: SceneId; start: number; duration: number; lines: Line[]; point?: number };
export type SceneDef = Omit<Scene, "start">;
type VoMap = Partial<Record<string, VoClip>>;

/** jeda setelah suara selesai sebelum scene berganti */
const TAIL = 0.15;

export const buildScript = (defs: SceneDef[], VO: VoMap, min: Partial<Record<SceneId, number>> = { hook: 3.0 }) => {
  /** Waktu (relatif awal scene) saat kata diucapkan, atau fallback bila belum ada suara. */
  const syncAt = (id: string, word: string | undefined, fallback: number, after = 0) => {
    if (!word) return fallback;
    const w = wordTime(VO[id], word, after);
    return w === null ? fallback : Math.max(0, VO_LEAD + w - 0.06);
  };
  let acc = 0;
  const SCENES: Scene[] = defs.map((s) => {
    const clip = VO[s.id];
    const duration = Math.max(min[s.id] ?? 0, clip ? VO_LEAD + clip.duration + TAIL : s.duration);
    const lines = s.lines.map((l) => ({ ...l, at: syncAt(s.id, l.sync, l.at) }));
    const out = { ...s, duration, lines, start: acc };
    acc += duration;
    return out;
  });
  const sceneById = (id: SceneId): Scene => SCENES.find((s) => s.id === id)!;
  /** detik absolut sebuah kata di narasi scene (atau fallback relatif scene). */
  const beat = (id: SceneId, word: string | undefined, fallback: number, after = 0) => sceneById(id).start + syncAt(id, word, fallback, after);
  const END = (id: SceneId) => sceneById(id).start + sceneById(id).duration;
  const S = (id: SceneId) => sceneById(id).start;
  const CONTENT_SECONDS = SCENES.reduce((a, s) => a + s.duration, 0);
  const CLOSING_SECONDS = PIXEL_CLOSING_QUICK_SECONDS;
  return { SCENES, sceneById, beat, END, S, CONTENT_SECONDS, CLOSING_SECONDS, TOTAL_SECONDS: CONTENT_SECONDS + CLOSING_SECONDS };
};

export type ShortScript = ReturnType<typeof buildScript>;
