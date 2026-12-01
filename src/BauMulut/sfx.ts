// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "BauMulut", i * 3 + 2))),
  // hook: menguap → hah → BAU
  [BEATS.yawn, "huff", 0.2],
  [BEATS.cup + 0.2, sk("breath-whoosh"), 0.18],
  [BEATS.stink, sk("horn-fail-wah-wah-low"), 0.18],
  [BEATS.stink + 0.02, "pret", 0.1],
  // p1
  [BEATS.drop, sk("power-down-sweep"), 0.16],
  [BEATS.dry, sk("cartoon-pop"), 0.16],
  // p2: bakteri pop berurutan → pesta → gas
  ...[0, 1, 2, 3].map((i): [number, string, number] => [BEATS.bact + i * 0.12, sk("cute-pop-up-zip"), 0.14]),
  [BEATS.party, sk("party-popper-pop-with-air-rush"), 0.18],
  [BEATS.gas, "steam", 0.2],
  // p3
  [BEATS.gape, "huff", 0.18],
  [BEATS.drier, sk("power-down-sweep"), 0.12],
  // tips
  [BEATS.brush, "srek", 0.2],
  [BEATS.tongue, "srek", 0.18],
  [BEATS.drink, "slurp", 0.24],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
