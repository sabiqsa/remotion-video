// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "KebeletAir", i * 3 + 2))),
  // hook: keran diputar → air mengalir → kaget → gelisah
  [BEATS.tap, sk("toggle-switch"), 0.2],
  [BEATS.tap + 0.05, "rain", 0.1],
  [BEATS.notice, sk("cartoon-pop-up-appearance"), 0.2],
  [BEATS.urge, "boing", 0.18],
  // p1
  [BEATS.link, sk("metallic-grate-hit"), 0.14],
  [BEATS.pee, sk("bright-bell-chime"), 0.16],
  // p2
  [BEATS.signal, sk("digital-zap"), 0.18],
  [BEATS.bladder, sk("cartoon-pop"), 0.18],
  // p3
  [BEATS.full, sk("fast-ascend-riser"), 0.14],
  [BEATS.worse, "boing", 0.18],
  // tips
  [BEATS.hard, sk("two-tone-hint-chime"), 0.16],
  [BEATS.flow, "drip", 0.2],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
