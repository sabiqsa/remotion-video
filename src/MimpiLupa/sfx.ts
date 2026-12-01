// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "MimpiLupa", i * 3 + 5))),
  // hook: mimpi berkilau → pecah → bingung
  [BEATS.dream, sk("fairy-dust-shimmer"), 0.16],
  [BEATS.wake, sk("cartoon-balloon-pop"), 0.26],
  [BEATS.wake + 0.05, sk("glassy-reverse-sweep"), 0.14],
  [BEATS.forget, sk("two-tone-hint-chime"), 0.16],
  // p1
  [BEATS.low, sk("power-down-sweep"), 0.16],
  // p2
  [BEATS.note, sk("book-page-flip"), 0.2],
  [BEATS.archive, sk("quick-wrong-buzzer"), 0.14],
  // p3: kartu-kartu menimpa
  ...[0, 1, 2].map((i): [number, string, number] => [BEATS.think + i * 0.25, sk("cartoon-pop"), 0.16]),
  [BEATS.cover, sk("paper-3"), 0.2],
  // tips
  [BEATS.write, "srek", 0.18],
  [BEATS.write + 0.5, "srek", 0.16],
  [BEATS.before, sk("bright-bell-chime"), 0.18],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
