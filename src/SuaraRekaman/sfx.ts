// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS } from "./beats";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  [BEATS.raise, "click", 0.6],
  [BEATS.cringe, "sting", 0.45],
  [BEATS.cringe + 0.03, "whoosh", 0.2],
  [BEATS.air, "whoosh", 0.25],
  [BEATS.bone, "thud", 0.35],
  [BEATS.mic, "pop", 0.3],
  [BEATS.airOnly, "glint", 0.3],
  [BEATS.thin, "squish", 0.3],
  [BEATS.brain, "boing", 0.3],
  [BEATS.confront, "ding", 0.3],
  [BEATS.others, "pop", 0.25],
  [BEATS.teamA, "click", 0.9],
  [BEATS.teamB, "click", 0.9],
];
