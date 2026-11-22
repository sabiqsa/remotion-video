// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS } from "./beats";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  [BEATS.stand, "whoosh", 0.25],
  [BEATS.wobble, "thud", 0.5],
  [BEATS.ants, "pop", 0.3],
  [BEATS.ants + 0.12, "pop", 0.25],
  [BEATS.ants + 0.24, "pop", 0.25],
  [BEATS.notUs, "sting", 0.4],
  [BEATS.three, "pop", 0.3],
  [BEATS.diagram, "whoosh", 0.2],
  [BEATS.press, "thud", 0.5],
  [BEATS.blood, "drip", 0.35],
  [BEATS.block, "squish", 0.35],
  [BEATS.jam, "buzz", 0.35],
  [BEATS.release, "whoosh", 0.3],
  [BEATS.chaos, "twitch", 0.4],
  [BEATS.needles, "switch", 0.45],
  [BEATS.needles + 0.15, "twitch", 0.35],
  [BEATS.eh, "boing", 0.3],
  [BEATS.normal, "ding", 0.3],
  [BEATS.minutes, "tick", 0.4],
  [BEATS.t1, "click", 0.7],
  [BEATS.t2, "click", 0.7],
  [BEATS.weak, "pop", 0.25],
  [BEATS.numb, "pop", 0.25],
  [BEATS.doc, "ding", 0.3],
  [BEATS.teamA, "click", 0.9],
  [BEATS.teamB, "click", 0.9],
];
