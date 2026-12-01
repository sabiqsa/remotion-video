// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "Kepentok", i * 3 + 2))),
  // hook: DUK! kayu → lompat-lompat
  [BEATS.hit, "tok", 0.3],
  [BEATS.hit + 0.01, sk("metal-hammer-hit-1"), 0.2],
  ...BEATS.hops.map((at): [number, string, number] => [at + 0.32, "thud", 0.14]),
  // p1
  [BEATS.nerve, sk("digital-zap"), 0.18],
  [BEATS.thin, sk("cartoon-pop"), 0.18],
  // p2
  [BEATS.swing, sk("punch-swish"), 0.22],
  [BEATS.force, sk("glitchy-impact"), 0.22],
  // p3
  [BEATS.sharp, sk("glitchy-synth-hit"), 0.2],
  ...[0, 1, 2].map((i): [number, string, number] => [BEATS.throb + i * 0.35, sk("deep-bass-thump"), 0.2]),
  // tips
  [BEATS.rub, sk("bright-cloth-swish"), 0.2],
  [BEATS.calm, sk("affirmative-decision-chime"), 0.2],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
