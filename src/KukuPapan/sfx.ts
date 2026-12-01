// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
// Catatan: suara gores TIDAK memakai bunyi kuku asli (menyiksa penonton); diganti gesekan logam + glitch pendek.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "KukuPapan", i * 3 + 6))),
  // hook: goresan (dilunakkan) → merinding
  [BEATS.scratch1, sk("cymbal-scrape"), 0.12],
  [BEATS.scratch2, sk("cymbal-scrape"), 0.12],
  [BEATS.cringe, sk("glitchy-synth-hit"), 0.18],
  // p1
  [BEATS.freq, sk("filtered-sweep-in-c"), 0.14],
  [BEATS.peka, sk("bright-bell-chime"), 0.18],
  // p2
  [BEATS.canal, sk("cartoon-pop"), 0.18],
  [BEATS.loud, sk("fast-ascend-riser"), 0.14],
  // p3
  [BEATS.emo, sk("digital-zap"), 0.18],
  [BEATS.danger, sk("error-notification-tone"), 0.18],
  // tips
  [BEATS.cover, sk("fast-cloth-whoosh"), 0.18],
  [BEATS.away, sk("quick-air-whoosh"), 0.16],
  [BEATS.dont, sk("quick-wrong-buzzer"), 0.14],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
