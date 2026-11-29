// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
// Variasi SoundKit (CC0) sejak 26 Nov 2026 — lihat src/lib/soundkit.ts.
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN, YAWNS } from "./beats";
import { sceneById, SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // tarik keluar dari close-up pembuka
  [0.5, sk("whoosh-for-whip-zoom"), 0.16],
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, sk(pickSk("whoosh", "Menguap", i * 5)), 0.16]),
  ...YAWNS.map((t, i): [number, string, number] => [t, "huff", 0.25 + i * 0.03]),
  ...YAWNS.slice(1).map((t): [number, string, number] => [t - 0.12, "boing", 0.18]),
  [BEATS.see, sk("crisp-mouth-pop"), 0.25],
  [BEATS.brain, sk("achievement-sparkle"), 0.22],
  [BEATS.copy, sk("lip-pop"), 0.28],
  [BEATS.stranger, sk("incorrect-buzzer"), 0.14],
  [BEATS.friend, sk("warm-piano-bell"), 0.25],
  [BEATS.cool, sk("breath-whoosh"), 0.22],
  [BEATS.drop, "drip", 0.3],
  [BEATS.miniYawn, "huff", 0.18],
  [BEATS.hold, "squish", 0.25],
  [BEATS.fail, "huff", 0.3],
  [BEATS.fail + 0.15, sk("fail-party-horn-wah-wah"), 0.18],
  [BEATS.teamA, sk("mouse-click"), 0.4],
  [BEATS.teamB, sk("toggle-1"), 0.4],
  // mode dracin: kecapi pembuka, dung! dung! DUNG! tiap zoom, gong di stempel; komen: kecapi + kilat VS + gong kecil
  [0, "dracin-guzheng", 0.16],
  ...DRACIN.zoom.map((z, i): [number, string, number] => [z, "dracin-dung", 0.3 + i * 0.08]),
  [DRACIN.stamp.at, "dracin-gong", 0.3],
  [sceneById("komen").start + 0.05, "dracin-guzheng", 0.14],
  [DRACIN.vs, "dracin-zap", 0.22],
  [DRACIN.vs + 0.02, "dracin-gong", 0.18],
];
