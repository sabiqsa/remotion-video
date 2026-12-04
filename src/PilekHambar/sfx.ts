// Efek suara: [detik, file, volume]. Sebagian besar SoundKit (CC0) — lihat src/lib/soundkit.ts.
// Musik piano drama (public/sfx/bgm/drama-piano.wav) & dialog d1–d3 diputar di Overlay.
import { standardSfx } from "../brand/short/sets";
import { pickSk, sk } from "../lib/soundkit";
import { BEATS, DRACIN } from "./beats";
import { DRAMA, S, SCENES } from "./script";

export const SFX: [number, string, number][] = [
  // paket dracin tanpa kecapi pembuka (cold open sudah pakai piano)
  ...standardSfx(SCENES, DRACIN, S("komen"), (i) => sk(pickSk("whoosh", "PilekHambar", i * 3 + 1))).filter(
    ([at, f]) => !(at === 0 && f === "dracin-guzheng"),
  ),
  // cold open: uap sop → disodorkan → diseruput
  [0.15, "steam", 0.18],
  [BEATS.serve + 0.1, "srek", 0.2],
  [BEATS.sip - 0.05, "slurp", 0.35],
  // "HAMBAR!": sendok dibanting + petir
  [BEATS.slam, "plak", 0.4],
  [BEATS.slam + 0.01, "thud", 0.35],
  [BEATS.slam + 0.02, sk("glass-ding"), 0.16],
  [BEATS.slam + 0.05, "thunder", 0.4],
  // garam dituang (slow-mo) → biru menangis
  [BEATS.salt - 0.3, sk("punch-swish"), 0.2],
  [BEATS.salt + 0.05, "srek", 0.25],
  [BEATS.salt + 0.35, "srek", 0.2],
  [BEATS.salt + 0.65, "srek", 0.16],
  [BEATS.salt + 1.0, "tok", 0.2],
  // cicip lagi → "ha... ha..." → HATCHIII! (sop muncrat, tisu beterbangan)
  [BEATS.taste2 + 0.3, "slurp", 0.25],
  [BEATS.ha[0], "huff", 0.3],
  [BEATS.ha[1], "huff", 0.38],
  [BEATS.sneeze - 0.02, "sneeze", 0.7],
  [BEATS.sneeze + 0.05, "splash", 0.35],
  [BEATS.sneeze + 0.15, "plak", 0.18],
  [BEATS.sneeze + 0.2, sk("bright-cloth-swish"), 0.2],
  [BEATS.sneeze + 0.6, "drip", 0.2],
  [BEATS.scratch, sk("vinyl-scratch"), 0.32],
  [BEATS.freeze, "shing", 0.28],
  // "ibu NGGAK pilek!" gebrak meja → freeze
  [BEATS.deny, "plak", 0.35],
  [BEATS.deny + 0.01, "thud", 0.3],
  ...[0, 1, 2].map((i): [number, string, number] => [DRAMA.D4_END - 0.6 + i * 0.25, "dracin-dung", 0.3 + i * 0.05]),
  // babak 2: permen → jepit hidung → kunyah → ??? → fakta → JDERR
  [BEATS.candy, "glint", 0.22],
  [BEATS.pinch, "squish", 0.2],
  [BEATS.eat, "pop", 0.2],
  [BEATS.eat + 0.4, "crunch", 0.25],
  [BEATS.eat + 0.9, "crunch", 0.2],
  [BEATS.paper - 0.05, "boing", 0.22],
  [BEATS.nose, sk("cartoon-pop"), 0.2],
  ...BEATS.tastes.map((at, i): [number, string, number] => [at, "pop", 0.16 + i * 0.02]),
  [BEATS.rest, "ding", 0.2],
  [BEATS.cliff - 0.3, sk("punch-swish"), 0.2],
  [BEATS.cliff, "thunder", 0.45],
  [BEATS.cliff + 0.01, "thud", 0.3],
  [BEATS.freeze2, "dracin-gong", 0.35],
  // babak 3: sop jahe → aroma ketutup → srooot → seruput → ENAK → haru → scratch → lemas
  [BEATS.serve2 + 0.15, "srek", 0.2],
  [BEATS.serve2 + 0.4, "steam", 0.22],
  [BEATS.aroma, "whoosh", 0.16],
  [BEATS.block, "squish", 0.3],
  [BEATS.block + 0.05, sk("glitchy-impact"), 0.16],
  [BEATS.sniff + 0.05, "slurp", 0.35],
  [BEATS.sniff + 0.3, "pop", 0.2],
  [BEATS.sip2, "slurp", 0.3],
  [BEATS.enak, "glint", 0.3],
  [BEATS.enak + 0.05, sk("affirmative-decision-chime"), 0.2],
  [BEATS.whisper - 0.05, sk("vinyl-scratch"), 0.3],
  [BEATS.slump, "boing", 0.18],
  // komen
  [BEATS.teamA, sk("soft-ui-button-click"), 0.45],
  [BEATS.teamB, sk("crisp-block-click"), 0.45],
];
