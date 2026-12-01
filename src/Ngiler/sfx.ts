// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "Ngiler", i * 3 + 4))),
  // hook: dengkur halus → tetes → bangun kaget
  [BEATS.drip, "huff", 0.14],
  [BEATS.drip + 0.9, "drip", 0.24],
  [BEATS.wake, sk("cartoon-pop-up-appearance"), 0.24],
  [BEATS.wake + 0.02, sk("muffled-sub-drop"), 0.18],
  // p1
  ...[0, 1, 2].map((i): [number, string, number] => [BEATS.make + i * 0.3, "drip", 0.16]),
  // p2
  [BEATS.relax, sk("power-down-sweep"), 0.14],
  [BEATS.swallow, sk("quick-wrong-buzzer"), 0.12],
  // p3
  [BEATS.tilt, sk("quick-air-whoosh"), 0.14],
  [BEATS.gape, "huff", 0.16],
  [BEATS.out, "drip", 0.24],
  // tips
  [BEATS.back, sk("bright-bell-chime"), 0.18],
  [BEATS.nose, sk("cartoon-pop"), 0.16],
  [BEATS.doctor, sk("bright-notification-chime"), 0.18],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
