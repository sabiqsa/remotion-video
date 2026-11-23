// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS, HICS } from "./beats";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  [BEATS.slurp, "slurp", 0.45],
  ...HICS.map((t): [number, string, number] => [t, "boing", 0.4]),
  [BEATS.diaphragm, "pop", 0.3],
  [BEATS.spasm, "twitch", 0.4],
  [BEATS.cords, "pop", 0.25],
  [BEATS.close, "click", 0.6],
  [BEATS.fast, "pop", 0.3],
  [BEATS.soda, "pop", 0.3],
  [BEATS.spicy, "pop", 0.3],
  [BEATS.t1, "click", 0.7],
  [BEATS.t2, "click", 0.7],
  [BEATS.days, "ding", 0.3],
  [BEATS.teamA, "click", 0.9],
  [BEATS.teamB, "click", 0.9],
];
