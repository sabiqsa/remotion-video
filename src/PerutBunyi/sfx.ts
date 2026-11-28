// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
// Variasi SoundKit (CC0) sejak 26 Nov 2026 — lihat src/lib/soundkit.ts.
import { pickSk, sk, skAt } from "../lib/soundkit";
import { BEATS } from "./beats";
import { SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // tarik keluar dari close-up pembuka
  [0.5, sk("whoosh-for-whip-zoom"), 0.16],
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, sk(pickSk("whoosh", "PerutBunyi", i * 5)), 0.16]),
  [BEATS.growl, "growl", 0.5],
  [BEATS.turn, sk("swipe-ui-transition"), 0.2],
  [BEATS.freeze + 0.3, sk("vinyl-scratch"), 0.2],
  [BEATS.pat, "thud", 0.25],
  [BEATS.squeeze, "squish", 0.3],
  [BEATS.push, sk("short-pop"), 0.25],
  [BEATS.blub, "drip", 0.35],
  [BEATS.sweep, "srek", 0.3],
  [BEATS.clock, "tick", 0.35],
  [BEATS.watch, sk("crisp-block-click"), 0.3],
  [BEATS.full, "growl", 0.12],
  [BEATS.empty, "growl", 0.4],
  skAt(BEATS.stamp, "metal-hammer-hit-1", 0.22),
  [BEATS.stamp + 0.05, sk("success-beep"), 0.22],
  [BEATS.snack, sk("soft-ui-button-click"), 0.45],
  [BEATS.snack + 0.2, "crunch", 0.35],
  [BEATS.drink, sk("soft-ui-button-click"), 0.45],
  [BEATS.drink + 0.2, "slurp", 0.3],
  [BEATS.teamA, sk("standard-mouse-click"), 0.45],
  [BEATS.teamB, sk("sharp-mouse-click"), 0.45],
];
