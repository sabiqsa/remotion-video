// Ketukan animasi (detik absolut). Cold open dijangkarkan ke dialog d1–d3 (DRAMA), sisanya ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { VO_LEAD, wordTime } from "../brand/voiceover";
import { beat, DRAMA, S } from "./script";
import { VO } from "./vo.generated";

/** detik absolut sebuah kata di dialog cold open (fallback relatif awal dialog) */
const dw = (id: "d1" | "d2" | "d3", at: number, word: string, fb: number) => at + VO_LEAD + (wordTime(VO[id], word) ?? fb);

const LEAVE = dw("d1", DRAMA.D1, "tinggalkan", 1.4);

export const BEATS = {
  // cold open: gebrak meja → uang beterbangan → amplop didorong → "tinggalkan" (petir + zoom dung ×3)
  slam: DRAMA.SLAM,
  push: DRAMA.D1 + 0.2,
  leave: LEAVE,
  // biru menangis sesenggukan → disiram air (slow-mo)
  cry: DRAMA.D2 + 0.1,
  refuse: dw("d2", DRAMA.D2, "uangmu", 0.6),
  splash: DRAMA.SPLASH,
  // KRUUUK (lilin padam, lampu berkedip, gelas bergetar) → vertigo biru → tiga potongan nyonya
  growl: DRAMA.GROWL,
  triple: [0, 1, 2].map((i) => DRAMA.TRIPLE + i * 0.3),
  scratch: DRAMA.D3 - 0.3,
  toilet: dw("d3", DRAMA.D3, "toilet", 1.0),
  // kabur slow-mo (debu, kursi terguling) → pintu dibanting → mutiara putus → freeze sepia
  run: DRAMA.RUN,
  door: DRAMA.RUN + 1.0,
  pearls: DRAMA.BREAK,
  freeze: DRAMA.FREEZE,
  // p1: alarm otak → lawan / kabur
  alarm: beat("p1", "darurat", 1.6),
  fight: beat("p1", "lawan", 2.8),
  flee: beat("p1", "kabur", 3.6),
  // p2: darah pindah dari perut ke otot → pencernaan kacau
  blood: beat("p2", "darah", 0.7),
  muscle: beat("p2", "otot", 2.0),
  mess: beat("p2", "kacau", 3.4),
  // p3: saraf otak–usus → usus ikut panik
  nerve: beat("p3", "saraf", 1.8),
  panic: beat("p3", "panik", 3.4),
  gut: beat("p3", "ususmu", 4.0),
  // tips: tarik napas 4 dtk → buang 4 dtk
  inhale: beat("tips", "masuk", 2.4),
  exhale: beat("tips", "keluar", 3.4),
  // komen
  teamA: beat("komen", "mules", 0.6),
  teamB: beat("komen", "keringetan", 1.4),
};

/** slow-mo adegan (waktu scene 3D dilambatkan ±5× di tengah, total durasi tetap): siraman air & kabur */
export const SLOWMO: { center: number; dur: number }[] = [
  { center: BEATS.splash + 0.05, dur: 1.1 },
  { center: BEATS.run + 0.25, dur: 1.2 },
];

export const PUNCHES = [BEATS.alarm, BEATS.muscle, BEATS.panic, BEATS.inhale];
/** getaran kamera fakta (p1–komen); getaran cold open diatur di Scene3D */
export const SHAKES = [
  { at: BEATS.alarm, amp: 0.025 },
  { at: BEATS.panic, amp: 0.03 },
];

export const DRACIN: DracinSpec = {
  // zoom dung ×3 ke wajah nyonya di "tinggalkan anakku"
  zoom: [LEAVE - 0.05, LEAVE + 0.3, LEAVE + 0.65],
  release: DRAMA.D1_END + 0.25,
  stamp: { at: BEATS.freeze, until: S("p1") - 0.12, text: "MULES!!", size: 150, top: 1180 },
  vs: S("komen") + 0.5,
};
