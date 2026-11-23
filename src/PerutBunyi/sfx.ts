// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS } from "./beats";
import { SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s): [number, string, number] => [s.start - 0.05, "whoosh", 0.18]),
  [BEATS.growl, "growl", 0.5],
  [BEATS.turn, "tick", 0.3],
  [BEATS.freeze + 0.3, "sting", 0.2],
  [BEATS.pat, "thud", 0.25],
  [BEATS.squeeze, "squish", 0.3],
  [BEATS.push, "pop", 0.25],
  [BEATS.blub, "drip", 0.35],
  [BEATS.sweep, "srek", 0.3],
  [BEATS.clock, "tick", 0.35],
  [BEATS.watch, "tick", 0.3],
  [BEATS.full, "growl", 0.12],
  [BEATS.empty, "growl", 0.4],
  [BEATS.stamp, "thud", 0.4],
  [BEATS.stamp + 0.05, "ding", 0.3],
  [BEATS.snack, "click", 0.7],
  [BEATS.snack + 0.2, "crunch", 0.35],
  [BEATS.drink, "click", 0.7],
  [BEATS.drink + 0.2, "slurp", 0.3],
  [BEATS.teamA, "click", 0.9],
  [BEATS.teamB, "click", 0.9],
];
