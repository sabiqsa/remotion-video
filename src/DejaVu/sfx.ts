// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "DejaVu", i * 3 + 3))),
  // hook: menoleh → membeku (glitch + gema)
  [BEATS.lookL, sk("quick-air-whoosh"), 0.12],
  [BEATS.lookR, sk("quick-air-whoosh"), 0.12],
  [BEATS.freeze, sk("vhs-glitch"), 0.2],
  [BEATS.freeze + 0.02, sk("echoed-pitch-bend-sweep"), 0.16],
  // p1
  [BEATS.place, sk("cartoon-pop-up-appearance"), 0.18],
  [BEATS.similar, sk("two-tone-hint-chime"), 0.2],
  [BEATS.unaware, sk("cartoon-pop"), 0.16],
  // p2
  [BEATS.check, sk("book-page-flip"), 0.22],
  [BEATS.odd, sk("error-beep"), 0.18],
  [BEATS.weird, sk("stuttering-glitch"), 0.14],
  // p3
  ...[0, 1, 2].map((i): [number, string, number] => [BEATS.young - 0.3 + i * 0.12, sk("cute-pop-up-zip"), 0.14]),
  [BEATS.tired, sk("cartoon-pop"), 0.18],
  [BEATS.stress, sk("cartoon-pop-up-appearance"), 0.18],
  // tips
  [BEATS.normal, sk("glockenspiel-chime"), 0.2],
  [BEATS.doctor, sk("bright-notification-chime"), 0.18],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
