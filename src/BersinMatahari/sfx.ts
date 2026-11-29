// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
// Sebagian besar dari SoundKit (CC0) — lihat src/lib/soundkit.ts. Variasi per video lewat pickSk().
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { sceneById, SCENES } from "./script";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh transisi berganti-ganti tiap scene
  ...SCENES.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, sk(pickSk("whoosh", "BersinMatahari", i * 7 + 5)), 0.16]),
  // hook: tarik napas "ha—" sejak frame 0, tarik keluar, HACHOO, gosok hidung, lihat matahari lagi
  [0, sk("reverse-reverbed-breath-whoosh"), 0.22],
  [0.5, sk("whoosh-for-whip-zoom"), 0.16],
  // mode dracin: kecapi pembuka, dung! dung! DUNG! tiap zoom, gong saat HACHOO
  [0, "dracin-guzheng", 0.16],
  ...DRACIN.zoom.map((z, i): [number, string, number] => [z, "dracin-dung", 0.3 + i * 0.08]),
  [BEATS.achoo, "dracin-gong", 0.3],
  [BEATS.achoo, "sneeze", 0.4],
  [BEATS.achoo + 0.03, sk("muffled-sub-drop"), 0.22],
  [BEATS.rub, sk("bright-cloth-swish"), 0.2],
  [BEATS.look, sk("crystal-shimmer"), 0.2],
  [BEATS.ha2, sk("breath-whoosh"), 0.18],
  // p1: sinar masuk mata → sinyal bocor → otak bingung → bersin kecil
  [BEATS.light, "glint", 0.25],
  [BEATS.leak, sk("digital-zap"), 0.16],
  [BEATS.brain, sk("two-tone-hint-chime"), 0.2],
  [BEATS.itch + 0.2, "sneeze", 0.22],
  // p2: DNA → ortu → koin → 50%
  [BEATS.dna, sk("magical-appearance-poof"), 0.2],
  [BEATS.parent, sk("cartoon-pop-up-appearance"), 0.2],
  [BEATS.coin, "coin", 0.25],
  [BEATS.land, sk("affirmative-decision-chime"), 0.2],
  // p3: 4 orang pop berurutan → satu menyala → bersin
  ...[0, 1, 2, 3].map((i): [number, string, number] => [BEATS.crowd + i * 0.12, sk("cute-pop-up-zip"), 0.14]),
  [BEATS.four, sk("glockenspiel-chime"), 0.2],
  [BEATS.sneeze3, "sneeze", 0.22],
  // tips: ambil kacamata → pakai (kilau) → matahari berkilat, aman → peringatan nyetir
  [BEATS.grab, sk("fast-cloth-whoosh"), 0.18],
  [BEATS.wear, sk("cartoon-wink-sparkle"), 0.22],
  [BEATS.flash, sk("camera-shutter-flash"), 0.2],
  [BEATS.car, sk("error-notification-tone"), 0.13],
  // komen: konfrontasi dracin — kecapi, kilat VS + gong kecil
  [sceneById("komen").start + 0.05, "dracin-guzheng", 0.14],
  [DRACIN.vs, "dracin-zap", 0.22],
  [DRACIN.vs + 0.02, "dracin-gong", 0.18],
  // komen
  [BEATS.teamA, sk("mouse-click-crisp"), 0.4],
  [BEATS.teamB, sk("toggle-switch"), 0.4],
];
