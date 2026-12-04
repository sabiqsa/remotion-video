// Versi "polos" (format lama) sebuah short: adegan penanya q1–q3 dipotong dan grade/letterbox sinematik dimatikan.
// Dipakai untuk uji A/B distribusi Shorts — komposisi asli tetap utuh, versi ini hanya memutar ulang potongannya.

import React from "react";
import { Sequence } from "remotion";
import type { ClosingCta } from "../BrandClosingPixel";
import type { Scene } from "./script";

export const PlainContext = React.createContext(false);

const FPS = 60;
const f = (s: number) => Math.round(s * FPS);

/** rentang (frame) yang dipertahankan: semua kecuali scene penanya */
export const keptRanges = (scenes: Scene[], total: number): [number, number][] => {
  const cuts = scenes.filter((s) => s.id.startsWith("q")).map((s) => [f(s.start), f(s.start + s.duration)] as const);
  const out: [number, number][] = [];
  let a = 0;
  for (const [c0, c1] of cuts) {
    if (c0 > a) out.push([a, c0]);
    a = c1;
  }
  out.push([a, f(total)]);
  return out;
};

export const plainFrames = (scenes: Scene[], total: number) => keptRanges(scenes, total).reduce((m, [a, b]) => m + (b - a), 0);

export const PlainCut: React.FC<{ component: React.FC<{ cta?: ClosingCta }>; scenes: Scene[]; total: number; cta?: ClosingCta }> = ({ component: Comp, scenes, total, cta }) => {
  let at = 0;
  return (
    <PlainContext.Provider value>
      {keptRanges(scenes, total).map(([a, b], i) => {
        const from = at;
        at += b - a;
        return (
          <Sequence key={i} from={from} durationInFrames={b - a} name={`potongan ${i + 1}`}>
            <Sequence from={-a} layout="none">
              <Comp cta={cta} />
            </Sequence>
          </Sequence>
        );
      })}
    </PlainContext.Provider>
  );
};

/** komponen siap pakai untuk <Composition>: props hanya `cta` (fungsi tidak boleh lewat defaultProps karena diserialisasi) */
const cache = new Map<React.FC<{ cta?: ClosingCta }>, React.FC<{ cta?: ClosingCta }>>();
export const plainOf = (Comp: React.FC<{ cta?: ClosingCta }>, scenes: Scene[], total: number) => {
  if (!cache.has(Comp)) {
    const Plain: React.FC<{ cta?: ClosingCta }> = ({ cta }) => <PlainCut component={Comp} scenes={scenes} total={total} cta={cta} />;
    cache.set(Comp, Plain);
  }
  return cache.get(Comp)!;
};
