// Ketukan animasi (detik absolut), dijangkarkan ke dialog d1–d14 (DRAMA) dan kata-katanya lewat `dw()`.
import type { DracinSpec } from "../brand/short/overlay";
import { dw, DRAMA, S } from "./script";

export const BEATS = {
  // babak 1: sop disajikan → dicicipi pelan → zoom dung ×3 → "HAMBAR!" (banting sendok + petir)
  serve: DRAMA.SERVE,
  taste: DRAMA.TASTE,
  sip: DRAMA.SIP,
  slam: dw("d1", DRAMA.D1, "hambar", 1.0),
  // biru menuang SEMUA garam (slow-mo) sambil menangis air terjun
  salt: DRAMA.SALT,
  cry: DRAMA.D2 + 0.1,
  // cicip kedua (datar) → "ha… ha…" → HATCHIII! (sop muncrat, tisu beterbangan)
  taste2: DRAMA.TASTE2,
  ha: [DRAMA.WINDUP, DRAMA.WINDUP + 0.45],
  sneeze: DRAMA.SNEEZE,
  scratch: DRAMA.SCRATCH,
  pilek: dw("d3", DRAMA.D3, "pilek", 0.6),
  // "ibu NGGAK pilek!" (gebrak meja) → freeze
  deny: dw("d4", DRAMA.D4, "nggak", 0.3),
  tajam: dw("d4", DRAMA.D4, "tajam", 1.8),
  freeze: DRAMA.FREEZE,
  // babak 2: permen disodorkan → hidung dijepit → dikunyah → "kok... kayak makan kertas?"
  offer: dw("d5", DRAMA.D5, "terus", 2.1) - 0.1,
  candy: dw("d5", DRAMA.D5, "permen", 2.8),
  pinch: dw("d5", DRAMA.D5, "tutup", 1.3),
  eat: DRAMA.EAT,
  paper: dw("d6", DRAMA.D6, "kertas", 1.0),
  nose: dw("d7", DRAMA.D7, "hidung", 2.0),
  tongue: dw("d7", DRAMA.D7, "lidah", 3.2),
  five: dw("d8", DRAMA.D8, "lima", 1.4),
  tastes: ["manis", "asin", "asam", "pahit", "gurih"].map((w, i) => dw("d8", DRAMA.D8, w, 2.6 + i * 0.5)),
  rest: dw("d8", DRAMA.D8, "sisanya", 5.6),
  // cliffhanger 2: mertua menggebrak di "rasanya" → petir → freeze
  cliff: dw("d9", DRAMA.D9, "rasanya", 2.0),
  freeze2: DRAMA.FREEZE2,
  // babak 3: aroma → ketutup ingus; sop jahe disodorkan tepat di "bikinin"
  serve2: dw("d11", DRAMA.D11, "bikinin", 0.8) - 0.15,
  aroma: dw("d10", DRAMA.D10, "aroma", 0.2),
  throat: dw("d10", DRAMA.D10, "tenggorokan", 2.6),
  block: dw("d10", DRAMA.D10, "ingus", 5.0),
  ginger: dw("d11", DRAMA.D11, "jahe", 1.4),
  warm: dw("d11", DRAMA.D11, "hangat", 2.0),
  sniff: DRAMA.SNIFF,
  sip2: DRAMA.SIP2,
  enak: DRAMA.D12 + 0.15,
  hug: DRAMA.HUG,
  whisper: DRAMA.D13,
  salty: dw("d13", DRAMA.D13, "keasinan", 1.2),
  slump: DRAMA.SLUMP,
  // komen
  teamA: dw("d14", DRAMA.D14, "sambel", 1.9),
  teamB: dw("d14", DRAMA.D14, "kecap", 3.4),
};

/** slow-mo adegan (waktu scene 3D dilambatkan ±5× di tengah, total durasi tetap): garam dituang & bersin */
export const SLOWMO: { center: number; dur: number }[] = [
  { center: BEATS.salt + 0.45, dur: 1.2 },
  { center: BEATS.sneeze + 0.2, dur: 1.1 },
];
/** gambar membeku (cliffhanger): [mulai, selesai) */
export const FREEZES: [number, number][] = [
  [BEATS.freeze, S("p1")],
  [BEATS.freeze2, S("p3")],
];

export const DRACIN: DracinSpec = {
  // zoom dung ×3 ke wajah mertua setelah cicip pertama (jeda tegang sebelum bentakan)
  zoom: [DRAMA.SIP + 0.15, DRAMA.SIP + 0.45, DRAMA.SIP + 0.75],
  release: DRAMA.D1_END + 0.2,
  stamp: { at: BEATS.freeze, until: S("p1") - 0.12, text: "NGEYEL!!", size: 150, top: 1180 },
  vs: BEATS.teamA + 0.15,
};
