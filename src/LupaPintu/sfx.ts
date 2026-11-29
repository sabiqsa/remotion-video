// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
// Variasi SoundKit (CC0) sejak 26 Nov 2026 — lihat src/lib/soundkit.ts.
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { sceneById, SCENES } from "./script";

/** langkah kaki: tiap 0.33 dtk selama berjalan */
const steps = (from: number, to: number) => {
  const out: number[] = [];
  for (let t = from + 0.1; t < to; t += 0.33) out.push(t);
  return out;
};

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // tarik keluar dari close-up pembuka
  [0.5, sk("whoosh-for-whip-zoom"), 0.16],
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, sk(pickSk("whoosh", "LupaPintu", i * 5)), 0.16]),
  ...[...steps(BEATS.walk1, BEATS.stop1), ...steps(BEATS.walk2, BEATS.stop2), ...steps(BEATS.walk3, BEATS.stop3)].map((t): [number, string, number] => [t, "tick", 0.14]),
  [BEATS.door1 + 0.08, sk("plop-2"), 0.3],
  [BEATS.huh, "boing", 0.25],
  [BEATS.scratch, "srek", 0.22],
  [BEATS.ep1, sk("radio-static-transition"), 0.16],
  [BEATS.cut, sk("camera-shutter-snap"), 0.3],
  [BEATS.ep2, sk("glitch-transition-fx"), 0.16],
  [BEATS.lock, sk("light-switch-click-off"), 0.3],
  [BEATS.empty, sk("error-notification-tone"), 0.15],
  [BEATS.tap, "thud", 0.2],
  [BEATS.bulb, sk("bright-notification-chime"), 0.25],
  [BEATS.say, sk("vocal-bubble-pop"), 0.25],
  [BEATS.door3 + 0.08, sk("affirmative-decision-chime"), 0.22],
  [BEATS.teamA, sk("mouse-release"), 0.4],
  [BEATS.teamB, sk("mouse-click-crisp"), 0.4],
  // mode dracin: kecapi pembuka, dung! dung! DUNG! tiap zoom, gong di stempel; komen: kecapi + kilat VS + gong kecil
  [0, "dracin-guzheng", 0.16],
  ...DRACIN.zoom.map((z, i): [number, string, number] => [z, "dracin-dung", 0.3 + i * 0.08]),
  [DRACIN.stamp.at, "dracin-gong", 0.3],
  [sceneById("komen").start + 0.05, "dracin-guzheng", 0.14],
  [DRACIN.vs, "dracin-zap", 0.22],
  [DRACIN.vs + 0.02, "dracin-gong", 0.18],
];
