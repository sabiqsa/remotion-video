// "ISTANA TUBUH — Eps. 1: Tabib Dadakan" — special mingguan, drama dracin 1080x1920 60fps (±2 menit).
// Scene 3D (grade sinematik) + overlay dialog, suara per kalimat (di-duck saat efek suara), sfx dracin & komedi,
// watermark sumber + handle, lalu closing cepat (follow / subscribe).

import { Audio } from "@remotion/media";
import React, { useEffect } from "react";
import { AbsoluteFill, prefetch, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandClosingQuick, ClosingCta, closingQuickAudio, DEFAULT_CTA } from "../brand/BrandClosingPixel";
import { HandleWatermark, WatermarkSpot } from "../brand/HandleWatermark";
import { SourceWatermark } from "../brand/SourceWatermark";
import { VO_LEAD } from "../brand/voiceover";
import { sec } from "../lib/motion";
import { Overlay, WHIP } from "./Overlay";
import { Scene3D } from "./Scene3D";
import { hold } from "../brand/short/anim";
import { BABAK, clipOf, CLOSING_SECONDS, CONTENT_SECONDS, LINES, STAGES, T } from "./script";
import { CRASH, hitTime } from "./stage";

const SFX_GAIN = 0.9;
const DUCK = 0.6;
const K = "soundkit";

/** [detik, file di public/sfx tanpa .wav, volume] */
const SFX: [number, string, number][] = [
  [0, "dracin-guzheng", 0.22],
  [0.05, `${K}/hit/cinematic-braam`, 0.22],
  [T("gong"), "dracin-gong", 0.34],
  [T("l04"), "dracin-erhu", 0.3],
  [hitTime("l06") - 0.02, "thunder", 0.5],
  [T("kaget1"), `${K}/whoosh/reverse-reverbed-breath-whoosh`, 0.24],
  [hitTime("l06"), "dracin-dung", 0.32],
  [hitTime("l06") + 0.16, "dracin-dung", 0.36],
  [hitTime("l06") + 0.32, "dracin-dung", 0.4],
  [T("l07") + 0.1, `${K}/whoosh/super-slow-whoosh`, 0.18],
  [T("title"), "dracin-gong", 0.34],
  [T("title") + 0.2, `${K}/sparkle/shimmering-harp-arpeggio`, 0.22],
  [T("l08") - 0.05, "dracin-guzheng", 0.16],
  [T("gas"), `${K}/whoosh/breath-whoosh`, 0.4],
  [T("gas") + 0.05, "blow", 0.28],
  [T("gas2"), `${K}/whoosh/explosive-impact-whoosh`, 0.34],
  [T("gas2") + 0.45, "thud", 0.32],
  [T("gas2") + 0.5, "boing", 0.18],
  [T("l17") - 0.05, "dracin-guzheng", 0.16],
  [hitTime("l19"), "dracin-dung", 0.3],
  [T("steam"), "steam", 0.4],
  [T("steam") + 0.55, "thud", 0.26],
  [T("tss"), `${K}/sting/bah-dum-tss-sting`, 0.34],
  [T("walk"), `${K}/whoosh/fast-cloth-swish`, 0.2],
  ...[0, 0.22, 0.44].flatMap((d): [number, string, number][] => [
    [T("l25") + d, "dracin-dung", 0.28 + d * 0.2],
    [T("l28") + d, "dracin-dung", 0.28 + d * 0.2],
  ]),
  [T("l25"), "thud", 0.36],
  [T("l28"), "thud", 0.4],
  [T("l30") - 0.05, "dracin-guzheng", 0.16],
  [T("rewind"), `${K}/whoosh/record-rewind-whoosh`, 0.36],
  [T("rewind"), `${K}/glitch/vhs-glitch`, 0.2],
  [T("l31b"), `${K}/sparkle/reverse-bell-sweep`, 0.16],
  [T("l35") - 0.2, `${K}/whoosh/quick-air-whoosh`, 0.22],
  [T("l36") - 0.05, `${K}/whoosh/punch-swish`, 0.2],
  [T("l38") - 0.05, `${K}/whoosh/punch-swish`, 0.2],
  [T("l39") - 0.05, `${K}/whoosh/punch-swish`, 0.2],
  [T("l40"), "dracin-zap", 0.24],
  [T("sunset"), "dracin-erhu", 0.32],
  [T("sunset") + 0.1, `${K}/riser/cinematic-strings-riser`, 0.16],
  [T("l41") + 0.9, `${K}/crash/crowd-clapping`, 0.22],
  [T("doze") + 0.2, `${K}/whoosh/reverse-reverbed-breath-whoosh`, 0.14],
  [T("l45"), "twitch", 0.36],
  [T("l45") + 0.7, "thud", 0.42],
  [T("l45") + 0.7, `${K}/hit/deep-bass-thump`, 0.3],
  [T("l46") + 0.1, `${K}/sting/bah-dum-tss-sting`, 0.3],
  [T("l47") - 0.15, `${K}/whoosh/fast-cloth-whoosh`, 0.2],
  [hitTime("l47"), "nging", 0.24],
  [T("bersambung"), "dracin-gong", 0.36],
  [T("bersambung") + 0.05, `${K}/riser/cinematic-sub-drop`, 0.26],
  [T("bersambung") + 1.2, "pop", 0.24],
  // crash zoom ×3: dung tiap hentakan lensa
  ...CRASH.flatMap((id): [number, string, number][] => [0.05, 0.21, 0.37].map((d, i) => [T(id) + d, "dracin-dung", 0.26 + i * 0.05])),
  // kartu babak: gong + kuas
  ...BABAK.flatMap(([id]): [number, string, number][] => [
    [T(id), "dracin-gong", 0.3],
    [T(id) + 0.1, `${K}/whoosh/fast-cloth-swish`, 0.2],
  ]),
  ...WHIP.map((id): [number, string, number] => [T(id) - 0.12, `${K}/whoosh/punch-swish`, 0.16]),
  // slow-mo: tarikan napas melambat
  [T("l45") + 0.15, `${K}/whoosh/super-slow-whoosh`, 0.2],
  [T("gas2") - 0.3, `${K}/whoosh/super-slow-whoosh`, 0.16],
];

/* ------------------------------ musik latar ------------------------------ */

/** [mulai, selesai, file, volume dasar] — diam di antara potongan = jeda hening sebelum punchline */
const BGM: [number, number, string, number][] = [
  [0, T("gong"), "komedi", 0.4],
  [T("gong"), T("kaget1"), "tegang", 0.26],
  [T("title") - 3.2, T("title") + 1.4, "swell", 0.55],
  [T("babak1") + 0.6, T("gas2"), "komedi", 0.4],
  [T("babak2") + 0.6, T("l20"), "komedi", 0.4],
  [T("l21"), T("tss"), "komedi", 0.4],
  [T("babak3") + 0.6, T("l25"), "komedi", 0.4],
  [T("l26"), T("l28"), "komedi", 0.4],
  [T("l29"), T("babak4"), "komedi", 0.4],
  [T("babak4") + 0.6, T("rewind"), "tegang", 0.22],
  [T("l33"), T("sunset"), "komedi", 0.4],
  [T("sunset"), T("doze"), "tegang", 0.26],
  [T("l47"), T("l48"), "tegang", 0.32],
  [T("bersambung") - 3.2, T("bersambung") + 2.6, "swell", 0.55],
];
const BGM_FADE = 0.25;
/** musik turun saat ada yang bicara */
const talkGain = (t: number) =>
  1 -
  0.45 *
    LINES.reduce((m, l) => {
      const c = clipOf(l);
      return c ? Math.max(m, hold(t, l.start + VO_LEAD, l.start + VO_LEAD + c.duration, 0.12, 0.3)) : m;
    }, 0);

/** whoosh bambu di tiap ganti panggung */
const CUTS = STAGES.map(([id]) => T(id));
const STAGE_SFX: [number, string, number][] = CUTS.slice(1).map((c) => [c - 0.1, `${K}/whoosh/bamboo-swoosh-3`, 0.14]);
const ALL_SFX = [...SFX, ...STAGE_SFX];

const SPOTS: WatermarkSpot[] = [
  { right: 160, top: 1560 },
  { left: 90, top: 1560 },
  { right: 160, top: 1560 },
  { left: 90, top: 1560 },
  { right: 160, top: 1560 },
  { left: 90, top: 1560 },
  { right: 160, top: 1560 },
  { left: 90, top: 1560 },
  { right: 160, top: 1560 },
];

const voDuck = (at: number) => {
  let g = 1;
  for (const [s, , v] of ALL_SFX) {
    if (v < 0.25) continue;
    const d = at - s;
    if (d > -0.05 && d < 0.3) {
      const k = d < 0 ? (d + 0.05) / 0.05 : d > 0.2 ? 1 - (d - 0.2) / 0.1 : 1;
      g = Math.min(g, 1 - (1 - DUCK) * Math.max(0, Math.min(1, k)));
    }
  }
  return g;
};

export const IstanaTubuh: React.FC<{ cta?: ClosingCta }> = ({ cta = DEFAULT_CTA }) => {
  const { width, height, fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  useEffect(() => {
    const files = [...new Set([...ALL_SFX.map(([, f]) => `sfx/${f}.wav`), ...BGM.map(([, , f]) => `sfx/bgm/istana-${f}.wav`), ...LINES.flatMap((l) => (clipOf(l) ? [clipOf(l)!.file] : [])), ...closingQuickAudio(cta)])];
    const h = files.map((f) => prefetch(staticFile(f)));
    return () => h.forEach((x) => x.free());
  }, [cta]);
  return (
    <AbsoluteFill style={{ background: "#1a0808" }}>
      <Sequence durationInFrames={sec(CONTENT_SECONDS, fps)} name="3d + overlay" layout="none">
        <div style={{ position: "absolute", inset: 0, filter: "contrast(1.1) saturate(1.12)" }}>
          <Scene3D width={width} height={height} t={t} />
        </div>
        <Overlay />
      </Sequence>
      <Sequence durationInFrames={sec(T("bersambung"), fps)} name="watermark" layout="none">
        <SourceWatermark name="short day.one.eight minggu ini" note="info umum" top={170} />
        <HandleWatermark cuts={CUTS} spots={SPOTS} />
      </Sequence>

      {LINES.map((l) => {
        const c = clipOf(l);
        if (!c) return null;
        return <Audio key={`vo-${l.id}`} name={`vo ${l.id} ${l.who}`} from={sec(l.start + VO_LEAD, fps)} src={staticFile(c.file)} volume={(f) => voDuck(l.start + VO_LEAD + f / fps)} />;
      })}
      {BGM.map(([a, b, file, v], i) => (
        <Sequence key={`bgm-${i}`} from={sec(Math.max(0, a), fps)} durationInFrames={sec(b - Math.max(0, a), fps)} name={`musik ${file}`} layout="none">
          <Audio
            src={staticFile(`sfx/bgm/istana-${file}.wav`)}
            loop={file !== "swell"}
            volume={(f) => {
              const at = Math.max(0, a) + f / fps;
              const out = file === "swell" ? 0.8 : BGM_FADE;
              return v * hold(at, a, b - out, a <= 0 ? 0.01 : BGM_FADE, out) * talkGain(at);
            }}
          />
        </Sequence>
      ))}
      {ALL_SFX.map(([at, file, volume], i) => (
        <Audio key={`sfx-${i}`} name={`sfx ${file}`} from={sec(Math.max(0, at), fps)} src={staticFile(`sfx/${file}.wav`)} volume={volume * SFX_GAIN} />
      ))}

      <Sequence from={sec(CONTENT_SECONDS, fps)} durationInFrames={sec(CLOSING_SECONDS, fps)} name="closing">
        <BrandClosingQuick cta={cta} />
      </Sequence>
    </AbsoluteFill>
  );
};
