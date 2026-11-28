// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
// Variasi SoundKit (CC0) sejak 26 Nov 2026 — lihat src/lib/soundkit.ts.
import { pickSk, sk } from "../lib/soundkit";
import { BEATS } from "./beats";
import { SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // tarik keluar dari close-up pembuka
  [0.5, sk("whoosh-for-whip-zoom"), 0.16],
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, sk(pickSk("whoosh", "Nyamuk", i * 5)), 0.16]),
  [BEATS.swarm, "nging", 0.12],
  [BEATS.slap, "plak", 0.6],
  [BEATS.scratch, "srek", 0.3],
  [BEATS.scratch + 0.25, "srek", 0.3],
  [BEATS.breath, "blow", 0.3],
  [BEATS.radar, sk("sci-fi-glitch-blip"), 0.22],
  [BEATS.track, "nging", 0.15],
  [BEATS.sniff, "huff", 0.35],
  [BEATS.bacteria, sk("low-bubble-pop"), 0.25],
  [BEATS.acid, sk("popping-squeak"), 0.22],
  [BEATS.magnet, sk("cartoon-pop-up-appearance"), 0.26],
  [BEATS.thermal, sk("light-switch-click"), 0.35],
  [BEATS.lock, sk("two-tone-hint-chime"), 0.25],
  [BEATS.wipe, "srek", 0.25],
  [BEATS.t1, sk("mouse-button-click"), 0.45],
  [BEATS.t1 + 0.1, "steam", 0.3],
  [BEATS.t2, sk("mouse-button-click"), 0.45],
  [BEATS.t2 + 0.1, "drip", 0.3],
  [BEATS.t3, sk("mouse-button-click"), 0.45],
  [BEATS.t3 + 0.1, sk("quick-air-whoosh"), 0.25],
  [BEATS.teamA, sk("digital-click"), 0.45],
  [BEATS.teamB, sk("menu-selection-click"), 0.45],
];
