// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
// Variasi SoundKit (CC0) sejak 26 Nov 2026 — lihat src/lib/soundkit.ts.
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, CHOPS } from "./beats";
import { SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, sk(pickSk("whoosh", "BawangNangis", i * 5)), 0.16]),
  ...CHOPS.map((t): [number, string, number] => [t + 0.12, "tok", 0.5]),
  [BEATS.gas, "steam", 0.2],
  [BEATS.cry, "sting", 0.3],
  [BEATS.wipe, "srek", 0.25],
  [BEATS.point, sk("cartoon-pop"), 0.25],
  [BEATS.crack, "crunch", 0.35],
  [BEATS.enzyme, sk("bubble-1"), 0.28],
  [BEATS.mix, sk("magic-potion-cork-pop"), 0.25],
  [BEATS.fume, "steam", 0.3],
  [BEATS.fly, sk("airy-sweep"), 0.2],
  [BEATS.eye, "sting", 0.3],
  [BEATS.zap, sk("digital-zap"), 0.28],
  [BEATS.pump, "drip", 0.35],
  [BEATS.flood, "squish", 0.3],
  [BEATS.t1, sk("soft-ui-tap"), 0.45],
  [BEATS.t1 + 0.15, sk("sparkle-shimmer"), 0.22],
  [BEATS.t2, sk("soft-ui-tap"), 0.45],
  [BEATS.t2 + 0.1, "shing", 0.35],
  [BEATS.t3, sk("soft-ui-tap"), 0.45],
  [BEATS.t3 + 0.1, sk("fast-cloth-swish"), 0.25],
  [BEATS.teamA, sk("ui-click"), 0.45],
  [BEATS.teamB, sk("toggle-switch"), 0.45],
];
