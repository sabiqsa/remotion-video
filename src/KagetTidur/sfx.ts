// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "KagetTidur", i * 3 + 1))),
  // hook: Z pop pelan → kepala jatuh → sentakan + jatuh
  ...BEATS.z.map((at): [number, string, number] => [at, sk("low-bubble-pop"), 0.1]),
  [BEATS.droop, sk("super-slow-whoosh"), 0.14],
  [BEATS.jolt - 0.05, sk("epic-descending-riser"), 0.16],
  [BEATS.jolt, sk("muffled-sub-drop"), 0.26],
  [BEATS.jolt + 0.02, "thud", 0.22],
  // p1
  [BEATS.relax, sk("power-down-sweep"), 0.16],
  [BEATS.fall, sk("error-notification-tone"), 0.18],
  // p2
  [BEATS.reflex, sk("digital-zap"), 0.18],
  [BEATS.jerk, sk("punch-swish"), 0.22],
  [BEATS.safe, sk("affirmative-decision-chime"), 0.2],
  // p3
  [BEATS.tired, sk("cartoon-pop"), 0.18],
  [BEATS.stress, sk("cartoon-pop-up-appearance"), 0.18],
  [BEATS.coffee, "slurp", 0.24],
  [BEATS.often, sk("fast-ascend-riser"), 0.14],
  // tips
  [BEATS.noCoffee, sk("quick-wrong-buzzer"), 0.14],
  [BEATS.sameTime, "tick", 0.24],
  [BEATS.normal, sk("glockenspiel-chime"), 0.2],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
