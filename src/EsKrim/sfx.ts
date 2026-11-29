// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
// Variasi SoundKit (CC0) sejak 26 Nov 2026 — lihat src/lib/soundkit.ts.
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN, NYUTS } from "./beats";
import { sceneById, SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // tarik keluar dari close-up pembuka
  [0.5, sk("whoosh-for-whip-zoom"), 0.16],
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, sk(pickSk("whoosh", "EsKrim", i * 5)), 0.16]),
  [BEATS.lick, "slurp", 0.3],
  [BEATS.bite, "crunch", 0.45],
  [BEATS.freeze, sk("glassy-shimmer"), 0.25],
  ...NYUTS.map((t): [number, string, number] => [t, "boing", 0.28]),
  [BEATS.cold, sk("white-noise-sweep"), 0.18],
  [BEATS.narrow, "squish", 0.3],
  [BEATS.widen, sk("cartoon-balloon-pop"), 0.28],
  [BEATS.signal, sk("digital-glitch-hit"), 0.2],
  [BEATS.forehead, sk("ui-chime"), 0.25],
  [BEATS.rub, "srek", 0.25],
  [BEATS.count, "tick", 0.3],
  [BEATS.count + 0.4, "tick", 0.3],
  [BEATS.count + 0.8, "tick", 0.3],
  [BEATS.gone, sk("glockenspiel-success-chime"), 0.25],
  [BEATS.t1, sk("soft-mouse-click"), 0.45],
  [BEATS.t2, sk("soft-mouse-click"), 0.45],
  [BEATS.t2 + 0.15, "steam", 0.2],
  [BEATS.teamA, sk("waterdrop-ui-click"), 0.45],
  [BEATS.teamB, sk("short-ui-click"), 0.45],
  // mode dracin: kecapi pembuka, dung! dung! DUNG! tiap zoom, gong di stempel; komen: kecapi + kilat VS + gong kecil
  [0, "dracin-guzheng", 0.16],
  ...DRACIN.zoom.map((z, i): [number, string, number] => [z, "dracin-dung", 0.3 + i * 0.08]),
  [DRACIN.stamp.at, "dracin-gong", 0.3],
  [sceneById("komen").start + 0.05, "dracin-guzheng", 0.14],
  [DRACIN.vs, "dracin-zap", 0.22],
  [DRACIN.vs + 0.02, "dracin-gong", 0.18],
];
