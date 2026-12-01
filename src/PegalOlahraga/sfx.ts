// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "PegalOlahraga", i * 3 + 1))),
  // hook: kalender sobek → angkat → macet (krek)
  [BEATS.cal, sk("cover-paper-tear-1"), 0.18],
  [BEATS.lift, sk("fast-cloth-swish"), 0.16],
  [BEATS.stuck, "crunch", 0.2],
  // p1: 3 angkatan dumbel → robek
  ...[0, 1, 2].map((i): [number, string, number] => [BEATS.curl + i * 0.45, sk("punch-swish"), 0.14]),
  [BEATS.tear, sk("paper-tear-8"), 0.18],
  // p2
  [BEATS.fix, sk("mechanical-keyboard-click"), 0.2],
  [BEATS.swell, sk("cartoon-pop-up-appearance"), 0.2],
  // p3
  [BEATS.peak, sk("fast-ascend-riser"), 0.14],
  [BEATS.sore, sk("bright-cloth-swish"), 0.18],
  // tips
  [BEATS.light, sk("glockenspiel-chime"), 0.18],
  [BEATS.slow, sk("level-up-success-fanfare"), 0.12],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
