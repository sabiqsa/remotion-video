// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
// Sebagian besar dari SoundKit (CC0) — lihat src/lib/soundkit.ts. Variasi per video lewat pickSk().
import { pickSk, sk, skAt } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { sceneById, SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh transisi berganti-ganti tiap scene
  ...SCENES.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, sk(pickSk("whoosh", "PedasNagih", i * 7 + 3)), 0.16]),
  // hook: kepedesan sejak frame 0, tarik keluar, uap, kipas, suap lagi
  [0, sk("explosive-impact-whoosh"), 0.2],
  [0.02, "huff", 0.3],
  [0.5, sk("whoosh-for-whip-zoom"), 0.16],
  [BEATS.steam, "steam", 0.3],
  [BEATS.fan, sk("fast-cloth-swish"), 0.2],
  [BEATS.again, "slurp", 0.3],
  skAt(BEATS.again + 0.3, "deep-bass-thump", 0.25),
  // p1: alarm PANAS
  [BEATS.chili, sk("cartoon-pop"), 0.22],
  [BEATS.sensor, sk("sci-fi-success-chime"), 0.18],
  ...[0, 0.3, 0.6].map((d): [number, string, number] => [BEATS.alarm + d, sk("error-beep"), 0.16]),
  [BEATS.burn, sk("glitchy-beepy-digital-static"), 0.14],
  [BEATS.real, sk("camera-shutter-snap"), 0.25],
  // p2: endorfin
  [BEATS.pain, "huff", 0.22],
  [BEATS.endo, sk("reverberant-synth-bell"), 0.2],
  [BEATS.endo + 0.1, sk("fairy-dust-shimmer"), 0.22],
  [BEATS.relief, sk("glass-3"), 0.2],
  // p3: roller coaster
  [BEATS.climb, sk("accelerating-cinematic-riser"), 0.1],
  [BEATS.wheee, sk("party-popper-pop-with-air-rush"), 0.22],
  // tips: air ✗, susu ✓, minum
  [BEATS.water, sk("wrong-answer-buzzer"), 0.14],
  [BEATS.milk, sk("glass-ding"), 0.25],
  [BEATS.drink, "slurp", 0.28],
  // komen
  [BEATS.teamA, sk("light-switch-click"), 0.4],
  [BEATS.teamB, sk("soft-ui-tap"), 0.45],
  // mode dracin: kecapi pembuka, dung! dung! DUNG! tiap zoom, gong di stempel; komen: kecapi + kilat VS + gong kecil
  [0, "dracin-guzheng", 0.16],
  ...DRACIN.zoom.map((z, i): [number, string, number] => [z, "dracin-dung", 0.3 + i * 0.08]),
  [DRACIN.stamp.at, "dracin-gong", 0.3],
  [sceneById("komen").start + 0.05, "dracin-guzheng", 0.14],
  [DRACIN.vs, "dracin-zap", 0.22],
  [DRACIN.vs + 0.02, "dracin-gong", 0.18],
];
