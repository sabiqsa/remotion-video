// Helper gerak berbasis waktu video (detik) untuk video pendek: semua diskret & berhenti sendiri.
import { interpolate } from "remotion";
import { EASE } from "../../lib/motion";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export type Ease = (x: number) => number;

/** 0→1 dari `start` selama `dur` */
export const pr = (t: number, start: number, dur: number, ease: Ease = EASE.out) =>
  interpolate(t, [start, start + Math.max(0.001, dur)], [0, 1], { ...CLAMP, easing: ease });
/** 0..1: masuk di `a`, keluar di `b` */
export const hold = (t: number, a: number, b: number, inDur = 0.2, outDur = 0.25) => Math.min(pr(t, a, inDur), 1 - pr(t, b, outDur, EASE.in));
/** satu denyut 0 → 1 → 0 */
export const punch = (t: number, at: number, dur = 0.25) => {
  const u = pr(t, at, dur, (v) => v);
  return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI);
};
/** goyang teredam setelah `at` (−amp..amp), berhenti sendiri */
export const wobble = (t: number, at: number, amp = 1, dur = 0.6, freq = 28) => {
  const d = t - at;
  if (d < 0 || d > dur) return 0;
  return amp * Math.sin(d * freq) * (1 - d / dur) ** 2;
};
/** n gerakan bolak-balik (garuk, kunyah, gosok) di antara a..b, lalu diam: −1..1 */
export const strokes = (t: number, a: number, b: number, n = 3) => {
  if (t < a || t > b) return 0;
  return Math.sin(((t - a) / (b - a)) * Math.PI * 2 * n);
};
