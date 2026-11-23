// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS, CHOPS } from "./beats";
import { SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s): [number, string, number] => [s.start - 0.05, "whoosh", 0.18]),
  ...CHOPS.map((t): [number, string, number] => [t + 0.12, "tok", 0.5]),
  [BEATS.gas, "steam", 0.2],
  [BEATS.cry, "sting", 0.3],
  [BEATS.wipe, "srek", 0.25],
  [BEATS.point, "pop", 0.25],
  [BEATS.crack, "crunch", 0.35],
  [BEATS.enzyme, "pop", 0.3],
  [BEATS.mix, "pop", 0.25],
  [BEATS.fume, "steam", 0.3],
  [BEATS.fly, "whoosh", 0.22],
  [BEATS.eye, "sting", 0.3],
  [BEATS.zap, "twitch", 0.4],
  [BEATS.pump, "drip", 0.35],
  [BEATS.flood, "squish", 0.3],
  [BEATS.t1, "click", 0.7],
  [BEATS.t1 + 0.15, "glint", 0.25],
  [BEATS.t2, "click", 0.7],
  [BEATS.t2 + 0.1, "shing", 0.35],
  [BEATS.t3, "click", 0.7],
  [BEATS.t3 + 0.1, "whoosh", 0.3],
  [BEATS.teamA, "click", 0.9],
  [BEATS.teamB, "click", 0.9],
];
