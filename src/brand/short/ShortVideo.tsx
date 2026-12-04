// Komposisi bersama video pendek @day.one.eight (1080x1920, 60fps): scene 3D dalam pembungkus zoom dracin,
// overlay 2D, penanda n/3, watermark sumber + handle, caption per kata, voiceover per scene (di-duck saat SFX),
// efek suara, lalu closing cepat (follow / subscribe).

import { Audio } from "@remotion/media";
import React, { useEffect } from "react";
import {
  AbsoluteFill,
  Freeze,
  prefetch,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { sec } from "../../lib/motion";
import {
  BrandClosingQuick,
  ClosingCta,
  closingQuickAudio,
} from "../BrandClosingPixel";
import { DracinZoomWrap } from "../Dracin";
import { HandleWatermark, WatermarkSpot } from "../HandleWatermark";
import { PointCounter } from "../PointCounter";
import { SourceWatermark } from "../SourceWatermark";
import { VO_LEAD, VoClip } from "../voiceover";
import { WordText } from "../WordText";
import type { AskKit } from "./askers";
import { CineContext, DracinSpec } from "./overlay";
import { PlainContext } from "./plain";
import type { ShortScript } from "./script";

/** Gain global efek suara (menjaga true peak ≤ −1.5 dBTP). */
const SFX_GAIN = 0.9;
/** Ducking: narasi turun ±4.4 dB selama 0.25 dtk saat efek suara berbunyi. */
const DUCK = 0.6;

const usePrefetchAudio = (files: string[]) => {
  useEffect(() => {
    const handles = files.map((f) => prefetch(staticFile(f)));
    return () => handles.forEach((h) => h.free());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files.join("|")]);
};

/** spot watermark per scene (hook, p1, p2, p3, tips, komen): menghindari wajah & panel kiri */
export const STANDARD_SPOTS: WatermarkSpot[] = [
  { left: 90, top: 1500 },
  { right: 160, top: 1500 },
  { right: 160, top: 1500 },
  { right: 160, top: 1500 },
  { right: 160, top: 1500 },
  { left: 90, top: 900 },
];

/**
 * Slow-motion ber-ramp (format warga bertanya) di sekitar momen stempel hook: waktu scene 3D dipercepat sedikit
 * ke benturan lalu melambat ±0.3× sesudahnya, kemudian menyusul — total durasi tidak berubah, audio tidak ikut.
 */
const SLOWMO_PRE = 0.2;
const SLOWMO_DUR = 1.0;
const SLOWMO_K = 0.7;
const slowmoAt = (t: number, center: number) => {
  const a = center - SLOWMO_PRE;
  const x = (t - a) / SLOWMO_DUR;
  if (x <= 0 || x >= 1) return { t, k: 0 };
  return {
    t:
      a +
      SLOWMO_DUR * (x + (SLOWMO_K * Math.sin(2 * Math.PI * x)) / (2 * Math.PI)),
    k: Math.sin(x * Math.PI),
  };
};

export type ShortVideoProps = {
  cta: ClosingCta;
  script: ShortScript;
  vo: Partial<Record<string, VoClip>>;
  sfx: [number, string, number][];
  source: { name: string; note?: string };
  dracin: DracinSpec;
  faceScreen: (t: number) => { x: number; y: number };
  Scene3D: React.FC<{ width: number; height: number }>;
  Overlay: React.FC;
  background: string;
  spots?: WatermarkSpot[];
  /** zoom dracin tambahan (mis. tiap penanya), masing-masing ke titik wajahnya sendiri */
  extraZooms?: {
    steps: number[];
    release: number;
    origin: (t: number) => { x: number; y: number };
  }[];
  /** format "warga bertanya" (askers.tsx): overlay video disembunyikan di giliran penanya, diganti lapisan penanya */
  ask?: AskKit;
};

/** indeks spot standar per scene; scene penanya: kartu nama A di kiri → watermark kanan, B di kanan → kiri */
const SPOT_INDEX: Partial<Record<string, number>> = {
  hook: 0,
  p1: 1,
  p2: 2,
  p3: 3,
  tips: 4,
  komen: 5,
};
const ASK_SPOTS: Partial<Record<string, WatermarkSpot>> = {
  q1: { right: 160, top: 1000 },
  q2: { left: 90, top: 1000 },
  q3: { right: 160, top: 1000 },
};

export const ShortVideo: React.FC<ShortVideoProps> = ({
  cta,
  script,
  vo,
  sfx,
  source,
  dracin,
  faceScreen,
  Scene3D,
  Overlay,
  background,
  spots: spotsIn = STANDARD_SPOTS,
  extraZooms: zoomsIn = [],
  ask,
}) => {
  const { width, height, fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const { SCENES, CONTENT_SECONDS, CLOSING_SECONDS, sceneById } = script;
  const extraZooms = [...zoomsIn, ...(ask?.zooms ?? [])];
  const allSfx = [...sfx, ...(ask?.sfx ?? [])];
  const spots =
    ask && spotsIn.length === 6
      ? SCENES.map((s) => ASK_SPOTS[s.id] ?? spotsIn[SPOT_INDEX[s.id] ?? 0])
      : spotsIn;
  const inAsk = ask ? ask.ranges.some((r) => t >= r.start && t < r.end) : false;
  const slow = ask && dracin.stamp ? slowmoAt(t, dracin.stamp.at) : { t, k: 0 };
  // grade sinematik di scene 3D (hook, penanya, komen): kontras & saturasi naik; saat slow-mo agak pudar + kontras
  const plain = React.useContext(PlainContext);
  const cineK = !ask || plain
    ? 0
    : t < sceneById("hook").start + sceneById("hook").duration ||
        inAsk ||
        t >= sceneById("komen").start
      ? 1
      : 0;
  const filter =
    cineK || slow.k
      ? `contrast(${1 + 0.1 * cineK + 0.12 * slow.k}) saturate(${1 + 0.12 * cineK - 0.3 * slow.k})`
      : undefined;
  usePrefetchAudio([
    ...new Set(allSfx.map(([, f]) => `sfx/${f}.wav`)),
    ...SCENES.flatMap((s) => (vo[s.id] ? [vo[s.id]!.file] : [])),
    ...closingQuickAudio(cta),
  ]);

  const voDuck = (at: number) => {
    let g = 1;
    for (const [s] of allSfx) {
      const d = at - s;
      if (d > -0.05 && d < 0.3) {
        const k = d < 0 ? (d + 0.05) / 0.05 : d > 0.2 ? 1 - (d - 0.2) / 0.1 : 1;
        g = Math.min(g, 1 - (1 - DUCK) * Math.max(0, Math.min(1, k)));
      }
    }
    return g;
  };

  return (
    <CineContext.Provider value={!!ask && !plain}>
      <AbsoluteFill style={{ background }}>
        <Sequence
          durationInFrames={sec(CONTENT_SECONDS, fps)}
          name="3d + overlay"
          layout="none"
        >
          <div style={{ position: "absolute", inset: 0, filter }}>
            <DracinZoomWrap
              t={t}
              steps={dracin.zoom}
              release={dracin.release}
              origin={(ask?.faceScreen ?? faceScreen)(t)}
            >
              {extraZooms.reduce<React.ReactNode>(
                (inner, z) => (
                  <DracinZoomWrap
                    t={t}
                    steps={z.steps}
                    release={z.release}
                    origin={z.origin(t)}
                  >
                    {inner}
                  </DracinZoomWrap>
                ),
                <Freeze frame={Math.round(slow.t * fps)} active={slow.k > 0}>
                  <Scene3D width={width} height={height} />
                </Freeze>,
              )}
            </DracinZoomWrap>
            {slow.k > 0 && (
              // tepi gelap + garis cahaya tipis saat slow-mo
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.6) 100%)",
                  opacity: slow.k,
                }}
              />
            )}
          </div>
          {!inAsk && <Overlay />}
          {ask && <ask.AskLayer />}
        </Sequence>

        <PointCounter
          scenes={SCENES}
          showFrom={sceneById("p1").start}
          total={3}
        />
        <Sequence
          durationInFrames={sec(CONTENT_SECONDS, fps)}
          name="watermark"
          layout="none"
        >
          <SourceWatermark name={source.name} note={source.note} />
          <HandleWatermark cuts={SCENES.map((s) => s.start)} spots={spots} />
        </Sequence>

        {SCENES.filter((s) => s.lines.length > 0).map((s) => (
          <Sequence
            key={s.id}
            from={sec(s.start, fps)}
            durationInFrames={sec(s.duration, fps)}
            name={s.id}
          >
            <div
              style={{ position: "absolute", left: 80, right: 140, top: 320 }}
            >
              <WordText lines={s.lines} duration={s.duration} />
            </div>
          </Sequence>
        ))}

        {SCENES.map((s) => {
          const clip = vo[s.id];
          if (!clip) return null;
          return (
            <Audio
              key={`vo-${s.id}`}
              name={`vo ${s.id}`}
              from={sec(s.start + VO_LEAD, fps)}
              src={staticFile(clip.file)}
              volume={(f) => voDuck(s.start + VO_LEAD + f / fps)}
            />
          );
        })}

        {allSfx.map(([at, file, volume], i) => (
          <Audio
            key={`sfx-${i}`}
            name={`sfx ${file}`}
            from={sec(Math.max(0, at), fps)}
            src={staticFile(`sfx/${file}.wav`)}
            volume={volume * SFX_GAIN}
          />
        ))}

        <Sequence
          from={sec(CONTENT_SECONDS, fps)}
          durationInFrames={sec(CLOSING_SECONDS, fps)}
          name="closing"
        >
          <BrandClosingQuick cta={cta} />
        </Sequence>
      </AbsoluteFill>
    </CineContext.Provider>
  );
};
