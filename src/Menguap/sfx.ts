// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS, YAWNS } from "./beats";
import { SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s): [number, string, number] => [s.start - 0.05, "whoosh", 0.18]),
  ...YAWNS.map((t, i): [number, string, number] => [t, "huff", 0.25 + i * 0.03]),
  ...YAWNS.slice(1).map((t): [number, string, number] => [t - 0.12, "boing", 0.18]),
  [BEATS.see, "pop", 0.25],
  [BEATS.brain, "glint", 0.3],
  [BEATS.copy, "pop", 0.3],
  [BEATS.stranger, "tick", 0.3],
  [BEATS.friend, "ding", 0.3],
  [BEATS.cool, "whoosh", 0.22],
  [BEATS.drop, "drip", 0.3],
  [BEATS.miniYawn, "huff", 0.18],
  [BEATS.hold, "squish", 0.25],
  [BEATS.fail, "huff", 0.3],
  [BEATS.fail + 0.15, "boing", 0.25],
  [BEATS.teamA, "click", 0.45],
  [BEATS.teamB, "click", 0.5],
];
