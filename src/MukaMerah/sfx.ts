// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "MukaMerah", i * 3 + 1))),
  // hook: ciee → merah naik → malu
  [BEATS.ciee, sk("cartoon-wink-sparkle"), 0.2],
  [BEATS.red, sk("fast-ascend-riser"), 0.14],
  [BEATS.shy, sk("popping-squeak"), 0.2],
  // p1: adrenalin → deg-deg-deg
  [BEATS.adren, sk("magical-appearance-poof"), 0.18],
  ...[0, 1, 2].map((i): [number, string, number] => [BEATS.adren + 0.4 + i * 0.4, sk("deep-bass-thump"), 0.22]),
  // p2
  [BEATS.widen, sk("airy-sweep"), 0.16],
  [BEATS.flow, sk("glassy-reverse-sweep"), 0.14],
  // p3
  [BEATS.thin, sk("cartoon-pop"), 0.16],
  [BEATS.many, sk("cute-pop-up-zip"), 0.16],
  [BEATS.seen, sk("sparkle-1"), 0.2],
  // tips
  [BEATS.honest, sk("glockenspiel-chime"), 0.2],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
