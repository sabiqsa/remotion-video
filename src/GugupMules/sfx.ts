// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
// Musik piano drama (public/sfx/bgm/drama-piano.wav) & dialog d1–d3 diputar di Overlay.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk, skAt } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  // paket dracin tanpa kecapi pembuka (cold open sudah pakai piano)
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "DramaBocilMules", i * 3 + 1))).filter(
    ([at, f]) => !(at === 0 && f === "dracin-guzheng"),
  ),
  // cold open: gebrak meja → uang beterbangan → amplop meluncur → petir di "tinggalkan"
  [BEATS.slam, "plak", 0.4],
  [BEATS.slam + 0.01, "thud", 0.35],
  [BEATS.slam + 0.05, sk("money-bag-jingle"), 0.22],
  [BEATS.slam + 0.1, "srek", 0.18],
  [BEATS.push, sk("bright-cloth-swish"), 0.2],
  [BEATS.leave + 0.03, "thunder", 0.4],
  // siram: ayun → BYURR (slow-mo) → tetes
  [BEATS.splash - 0.3, sk("punch-swish"), 0.22],
  [BEATS.splash, "splash", 0.5],
  [BEATS.splash + 0.02, "plak", 0.2],
  [BEATS.splash + 0.5, "drip", 0.2],
  // KRUUUK: lilin padam, lampu berkedip, gelas bergetar → tiga potongan nyonya (dung ×3)
  [BEATS.growl, "growl", 0.6],
  [BEATS.growl + 0.02, sk("deep-bass-thump"), 0.2],
  [BEATS.growl + 0.04, "blow", 0.22],
  [BEATS.growl + 0.05, "switch", 0.16],
  [BEATS.growl + 0.2, "switch", 0.14],
  [BEATS.growl + 0.08, sk("glass-ding"), 0.12],
  ...BEATS.triple.map((at, i): [number, string, number] => [at, "dracin-dung", 0.32 + i * 0.06]),
  [BEATS.scratch, sk("vinyl-scratch"), 0.32],
  // kabur slow-mo → kursi terguling → pintu dibanting → mutiara berhamburan → freeze
  [BEATS.run, "boing", 0.22],
  [BEATS.run + 0.06, sk("big-whoosh-swipe"), 0.25],
  [BEATS.run + 0.1, "thud", 0.2],
  [BEATS.door, "thud", 0.45],
  [BEATS.door + 0.02, "tok", 0.3],
  [BEATS.pearls, "pop", 0.25],
  ...[0.25, 0.32, 0.4, 0.47, 0.55, 0.66].map((d, i): [number, string, number] => [BEATS.pearls + d, "tick", 0.16 - i * 0.015]),
  [BEATS.freeze, "shing", 0.28],
  // p1: alarm otak → lawan / kabur
  [BEATS.alarm, "buzz", 0.18],
  [BEATS.fight, sk("punch-swish"), 0.2],
  [BEATS.flee, "whoosh", 0.18],
  // p2: darah pindah → perut kacau
  [BEATS.blood, sk("digital-zap"), 0.16],
  [BEATS.muscle, sk("glitchy-impact"), 0.2],
  [BEATS.mess, "growl", 0.35],
  // p3: saraf menyala → panik
  [BEATS.nerve, "nging", 0.16],
  [BEATS.panic, sk("cartoon-pop"), 0.2],
  [BEATS.gut, "squish", 0.2],
  // tips: tarik → buang napas
  skAt(BEATS.inhale + 0.4, "reverse-reverbed-breath-whoosh", 0.18),
  skAt(BEATS.exhale + 0.3, "breath-whoosh", 0.18),
  [BEATS.exhale + 0.9, sk("affirmative-decision-chime"), 0.18],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
