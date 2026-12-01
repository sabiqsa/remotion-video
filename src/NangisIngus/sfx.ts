// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "NangisIngus", i * 3 + 3))),
  // hook: isak → meler (sroot)
  [0.1, "huff", 0.16],
  [BEATS.runny, "drip", 0.24],
  [BEATS.runny + 0.25, "slurp", 0.14],
  // p1
  [BEATS.two, sk("two-tone-hint-chime"), 0.18],
  // p2: tetes mengalir dari mata ke hidung
  [BEATS.duct, sk("glassy-reverse-sweep"), 0.14],
  [BEATS.nose, "drip", 0.22],
  // p3
  ...[0, 1, 2].map((i): [number, string, number] => [BEATS.lots + i * 0.15, "drip", 0.14]),
  [BEATS.flow, sk("airy-sweep"), 0.14],
  [BEATS.like, sk("cartoon-pop"), 0.18],
  // tips
  [BEATS.tissue, sk("paper-3"), 0.2],
  [BEATS.wipe, sk("bright-cloth-swish"), 0.2],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
