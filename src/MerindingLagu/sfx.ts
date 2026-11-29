// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
// Sebagian besar dari SoundKit (CC0) — lihat src/lib/soundkit.ts. Variasi per video lewat pickSk().
import { pickSk, sk, skAt } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { sceneById, SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh transisi berganti-ganti tiap scene
  ...SCENES.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, sk(pickSk("whoosh", "MerindingLagu", i * 5)), 0.16]),
  // hook: lagu drop
  skAt(BEATS.drop, "cinematic-braam", 0.28),
  [BEATS.drop + 0.02, sk("whoosh-for-whip-zoom"), 0.2],
  [BEATS.shiver, sk("glitchy-synth-hit"), 0.16],
  [BEATS.wow, sk("sparkle-1"), 0.22],
  // p1: lagu naik → kejutan → suara baru masuk
  [BEATS.rise, sk("fast-ascend-riser"), 0.14],
  [BEATS.surprise, sk("cartoon-pop-up-appearance"), 0.26],
  skAt(BEATS.newVoice, "glitchy-impact", 0.22),
  // p2: otak menyala → dopamin → meleleh
  [BEATS.brain, sk("bright-bell-chime"), 0.2],
  [BEATS.dopa, sk("magical-sparkle-shimmer"), 0.24],
  [BEATS.melt, sk("glockenspiel-chime"), 0.2],
  // p3: bintil merinding muncul berurutan
  [BEATS.arms, sk("fast-cloth-swish"), 0.22],
  [BEATS.kaget, sk("quick-air-whoosh"), 0.2],
  ...[0, 1, 2, 3, 4].map((i): [number, string, number] => [BEATS.bumps + i * 0.12, sk(i % 2 ? "bubble-1" : "cartoon-pop"), 0.18]),
  [BEATS.stand, sk("crystal-shimmer"), 0.22],
  // tips: teman datar → menguap
  [BEATS.friend, sk("swipe-ui-transition"), 0.2],
  [BEATS.meh, sk("quick-wrong-buzzer"), 0.16],
  [BEATS.friendYawn, "huff", 0.24],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
  // mode dracin: kecapi pembuka, dung! dung! DUNG! tiap zoom, gong di stempel; komen: kecapi + kilat VS + gong kecil
  [0, "dracin-guzheng", 0.16],
  ...DRACIN.zoom.map((z, i): [number, string, number] => [z, "dracin-dung", 0.3 + i * 0.08]),
  [DRACIN.stamp.at, "dracin-gong", 0.3],
  [sceneById("komen").start + 0.05, "dracin-guzheng", 0.14],
  [DRACIN.vs, "dracin-zap", 0.22],
  [DRACIN.vs + 0.02, "dracin-gong", 0.18],
];
