// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "Gelitik", i * 3 + 4))),
  // hook: bulu menyapu 3× → krik (datar)
  ...[0, 1, 2].map((i): [number, string, number] => [BEATS.tickle + 0.2 + i * 0.5, sk("bright-cloth-swish"), 0.12]),
  [BEATS.flat, sk("horn-fail-wah-wah-low"), 0.16],
  // p1
  [BEATS.know, sk("bright-bell-chime"), 0.2],
  [BEATS.move, sk("cartoon-pop"), 0.18],
  // p2
  [BEATS.guess, sk("magical-appearance-poof"), 0.2],
  [BEATS.damp, sk("power-down-sweep"), 0.16],
  // p3
  [BEATS.surprise, sk("cartoon-pop-up-appearance"), 0.22],
  [BEATS.predicted, sk("quick-wrong-buzzer"), 0.16],
  [BEATS.shrug, sk("bah-dum-tss-sting"), 0.14],
  // tips
  [BEATS.friend, sk("swipe-ui-transition"), 0.18],
  [BEATS.laugh, sk("party-popper-pop-with-air-rush"), 0.18],
  [BEATS.laugh + 0.05, "boing", 0.18],
  [BEATS.self, sk("horn-fail-wah-wah-low"), 0.14],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
