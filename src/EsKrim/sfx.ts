// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS, NYUTS } from "./beats";
import { SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s): [number, string, number] => [s.start - 0.05, "whoosh", 0.18]),
  [BEATS.lick, "slurp", 0.3],
  [BEATS.bite, "crunch", 0.45],
  [BEATS.freeze, "glint", 0.3],
  ...NYUTS.map((t): [number, string, number] => [t, "boing", 0.28]),
  [BEATS.cold, "whoosh", 0.22],
  [BEATS.narrow, "squish", 0.3],
  [BEATS.widen, "pop", 0.35],
  [BEATS.signal, "tick", 0.3],
  [BEATS.forehead, "ding", 0.3],
  [BEATS.rub, "srek", 0.25],
  [BEATS.count, "tick", 0.3],
  [BEATS.count + 0.4, "tick", 0.3],
  [BEATS.count + 0.8, "tick", 0.3],
  [BEATS.gone, "ding", 0.35],
  [BEATS.t1, "click", 0.7],
  [BEATS.t2, "click", 0.7],
  [BEATS.t2 + 0.15, "steam", 0.2],
  [BEATS.teamA, "click", 0.9],
  [BEATS.teamB, "click", 0.9],
];
