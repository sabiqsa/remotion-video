// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
// Sebagian besar dari SoundKit (CC0) — lihat src/lib/soundkit.ts. Variasi per video lewat pickSk().
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { sceneById, SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh transisi berganti-ganti tiap scene
  ...SCENES.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, sk(pickSk("whoosh", "LaguNempel", i * 3 + 2)), 0.16]),
  // hook: not musik muncul satu per satu mengitari kepala, geleng → rewind (lagu ulang lagi)
  ...BEATS.notes.map((at, i): [number, string, number] => [at, sk(i % 2 ? "cute-pop-up-zip" : "bubble-1"), 0.12]),
  [BEATS.shake, sk("fast-cloth-swish"), 0.2],
  [BEATS.loop, sk("record-rewind-whoosh"), 0.2],
  // p1: lagu diputar → hitungan naik → panah ulang
  [BEATS.play, sk("soft-ui-tap"), 0.3],
  ...[0, 1, 2, 3].map((i): [number, string, number] => [BEATS.count + i * 0.2, sk("retro-menu-click"), 0.14]),
  [BEATS.hafal, sk("bright-bell-chime"), 0.2],
  [BEATS.ulang, sk("vinyl-rewind"), 0.18],
  // p2: lagu berhenti nanggung → bingung → potongan hilang
  [BEATS.cut, sk("power-down-sweep"), 0.16],
  [BEATS.curious, sk("two-tone-hint-chime"), 0.2],
  [BEATS.seek, sk("sci-fi-glitch-blip"), 0.16],
  // p3: tangga nada (glockenspiel) → satu not meloncat
  [BEATS.fast, sk("shimmering-harp-arpeggio"), 0.16],
  [BEATS.simple, sk("glockenspiel-chime"), 0.18],
  [BEATS.odd, sk("cartoon-pop-up-appearance"), 0.24],
  [BEATS.odd + 0.05, sk("sparkle-1"), 0.18],
  // tips: permen masuk → kunyah → gelembung → POP → lagu selesai ✓
  [BEATS.gum, sk("fast-cloth-whoosh"), 0.16],
  [BEATS.chew, "squish", 0.18],
  [BEATS.bubble, sk("low-bubble-pop"), 0.14],
  [BEATS.pop, sk("cartoon-balloon-pop"), 0.26],
  [BEATS.full, sk("success-beep"), 0.2],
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
