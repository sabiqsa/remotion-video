// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
// Catatan: "nging" dibuat pelan & pendek (nging.wav, volume rendah) supaya tidak menyakitkan di earphone.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "TelingaDenging", i * 3 + 6))),
  // hook
  [BEATS.ring, "nging", 0.1],
  [BEATS.freeze, sk("glitchy-synth-hit"), 0.14],
  // p1
  [BEATS.cells - 0.3, sk("crystal-shimmer"), 0.16],
  ...[0, 1, 2].map((i): [number, string, number] => [BEATS.cells + i * 0.12, sk("cute-pop-up-zip"), 0.12]),
  // p2
  [BEATS.tired, sk("cartoon-pop"), 0.16],
  [BEATS.loud, sk("distant-bass-boom"), 0.2],
  [BEATS.wild, sk("stuttering-digital-glitch"), 0.16],
  // p3
  [BEATS.brain, sk("bright-bell-chime"), 0.16],
  [BEATS.nging, "nging", 0.08],
  // tips
  [BEATS.normal, sk("glockenspiel-chime"), 0.2],
  [BEATS.doctor, sk("bright-notification-chime"), 0.18],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
