// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS } from "./beats";
import { SCENES } from "./script";

/** langkah kaki: tiap 0.33 dtk selama berjalan */
const steps = (from: number, to: number) => {
  const out: number[] = [];
  for (let t = from + 0.1; t < to; t += 0.33) out.push(t);
  return out;
};

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s): [number, string, number] => [s.start - 0.05, "whoosh", 0.18]),
  ...[...steps(BEATS.walk1, BEATS.stop1), ...steps(BEATS.walk2, BEATS.stop2), ...steps(BEATS.walk3, BEATS.stop3)].map((t): [number, string, number] => [t, "tick", 0.14]),
  [BEATS.door1 + 0.08, "pop", 0.35],
  [BEATS.huh, "boing", 0.25],
  [BEATS.scratch, "srek", 0.22],
  [BEATS.ep1, "switch", 0.25],
  [BEATS.cut, "click", 0.4],
  [BEATS.ep2, "switch", 0.25],
  [BEATS.lock, "click", 0.35],
  [BEATS.empty, "tick", 0.25],
  [BEATS.tap, "thud", 0.2],
  [BEATS.bulb, "ding", 0.35],
  [BEATS.say, "pop", 0.25],
  [BEATS.door3 + 0.08, "ding", 0.25],
  [BEATS.teamA, "click", 0.45],
  [BEATS.teamB, "click", 0.5],
];
