// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS } from "./beats";
import { SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s): [number, string, number] => [s.start - 0.05, "whoosh", 0.18]),
  [BEATS.swarm, "nging", 0.12],
  [BEATS.slap, "plak", 0.6],
  [BEATS.scratch, "srek", 0.3],
  [BEATS.scratch + 0.25, "srek", 0.3],
  [BEATS.breath, "blow", 0.3],
  [BEATS.radar, "glint", 0.25],
  [BEATS.track, "nging", 0.15],
  [BEATS.sniff, "huff", 0.35],
  [BEATS.bacteria, "pop", 0.25],
  [BEATS.acid, "pop", 0.25],
  [BEATS.magnet, "boing", 0.3],
  [BEATS.thermal, "switch", 0.35],
  [BEATS.lock, "ding", 0.3],
  [BEATS.wipe, "srek", 0.25],
  [BEATS.t1, "click", 0.7],
  [BEATS.t1 + 0.1, "steam", 0.3],
  [BEATS.t2, "click", 0.7],
  [BEATS.t2 + 0.1, "drip", 0.3],
  [BEATS.t3, "click", 0.7],
  [BEATS.t3 + 0.1, "whoosh", 0.3],
  [BEATS.teamA, "click", 0.9],
  [BEATS.teamB, "click", 0.9],
];
