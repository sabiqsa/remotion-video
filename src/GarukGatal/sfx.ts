// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "GarukGatal", i * 3 + 5))),
  // hook: srek-srek garukan
  ...[0.15, 0.55, 0.95].map((at): [number, string, number] => [at, "srek", 0.11]),
  [BEATS.more, sk("glitchy-synth-hit"), 0.16],
  // p1
  [BEATS.pain, sk("digital-zap"), 0.16],
  [BEATS.gone, sk("affirmative-decision-chime"), 0.2],
  // p2
  [BEATS.sero, sk("magical-sparkle-shimmer"), 0.2],
  [BEATS.calm, sk("power-down-sweep"), 0.14],
  // p3
  [BEATS.ignite, sk("cinematic-braam"), 0.16],
  [BEATS.again, "srek", 0.13],
  [BEATS.again + 0.35, "srek", 0.12],
  // tips
  [BEATS.ice, sk("glass-ding"), 0.2],
  ...[0, 1].map((i): [number, string, number] => [BEATS.pat + i * 0.3, sk("soft-ui-tap"), 0.26]),
  [BEATS.dont, sk("quick-wrong-buzzer"), 0.07],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
