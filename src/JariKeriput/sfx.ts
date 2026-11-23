// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS } from "./beats";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  [BEATS.raise, "drip", 0.4],
  [BEATS.shock, "sting", 0.45],
  [BEATS.shock + 0.03, "whoosh", 0.2],
  [BEATS.notWater, "buzz", 0.35],
  [BEATS.nerve, "glint", 0.4],
  [BEATS.vessel, "pop", 0.3],
  [BEATS.narrow, "squish", 0.35],
  [BEATS.wrinkle, "srek", 0.4],
  [BEATS.slip, "drip", 0.35],
  [BEATS.tire, "pop", 0.3],
  [BEATS.normal, "ding", 0.3],
  [BEATS.dry, "pop", 0.25],
  [BEATS.teamA, "click", 0.9],
  [BEATS.teamB, "click", 0.9],
];
