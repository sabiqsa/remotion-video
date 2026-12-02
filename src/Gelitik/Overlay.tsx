// Lapisan 2D "gak bisa gelitikin diri sendiri": "kitik" kecil di tiap sapuan bulu lalu "😐" (hook); panel kiri:
// ✋ → 🧠 "udah tahu duluan" (p1), 🔮 otak kecil nebak + meter geli turun (p2), kejutan ✓ vs ketebak ✗ + 🤷
// (p3); tips: "HAHA" beruntun saat teman menggelitik, lalu "😐" lagi; komen: tim + VS.

import { ASK_SNAP } from "../brand/short/askers";
import React from "react";
import {
  DracinLayer,
  InfoPanel,
  label,
  PanelHero,
  PanelLine,
  PanelMeter,
  PopWord,
  Scrim,
  Teams,
  useT,
  Vignette,
  WhipCuts,
  YELLOW,
} from "../brand/short/overlay";
import { BEATS, DRACIN } from "./beats";
import { faceScreen } from "./Scene3D";
import { END, S, SCENES } from "./script";

const PINK = "#ff8fc8";

const p1View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW) }}>✋ tanganmu gerak…</div>
    <PanelHero t={t} at={S("p1") + 0.2} icon="✋" top={100} size={130} />
    <PanelLine t={t} at={BEATS.know} top={300} icon="🧠" text="udah tahu duluan!" size={36} color={YELLOW} />
    <PanelLine t={t} at={BEATS.move} top={430} icon="📋" text="salinan gerakan" size={34} />
  </>
);

const p2View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW) }}>🧠 otak kecil</div>
    <PanelHero t={t} at={BEATS.guess} icon="🔮" top={100} size={130} />
    <PanelLine t={t} at={BEATS.guess + 0.2} top={280} text="“pasti di pipi…”" size={34} color="#c9b6ff" />
    <PanelMeter t={t} at={BEATS.damp} dur={0.6} top={380} from={0.92} to={0.12} color={PINK} text="rasa geli" />
    <PanelLine t={t} at={BEATS.damp + 0.3} top={520} icon="🔇" text="diredam" size={36} />
  </>
);

const p3View = (t: number) => (
  <>
    <PanelLine t={t} at={BEATS.surprise} top={50} icon="🎁" text="kejutan → geli ✓" size={34} color="#7ef0c8" />
    <PanelLine t={t} at={BEATS.predicted} top={200} icon="🎯" text="ketebak → gak ✗" size={34} color="#ff6b8b" />
    <PanelHero t={t} at={BEATS.shrug} icon="🤷" top={350} size={150} />
  </>
);

/** "HA" beruntun dari kepala saat ngakak (3 pop berurutan, posisi tetap) */
const Haha: React.FC = () => {
  const t = useT();
  if (t < BEATS.laugh - 0.1 || t > BEATS.self) return null;
  const f = faceScreen(t);
  return (
    <>
      {[0, 1, 2].map((i) => {
        const at = BEATS.laugh + i * 0.25;
        return (
          <PopWord
            key={i}
            at={at}
            until={BEATS.self - 0.15}
            pos={{ x: f.x - 260 + i * 60, y: f.y - 240 - i * 110 }}
            text={i === 2 ? "HAHAHA!" : "HA"}
            size={i === 2 ? 110 : 80}
            color={i === 2 ? YELLOW : "#ffffff"}
            rot={-12 + i * 6}
          />
        );
      })}
    </>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  const kitik = [0.35, 0.85, 1.35];
  return (
    <>
      <Scrim tint="10,24,22" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      {/* hook: "kitik" kecil di tiap sapuan, lalu muka datar */}
      {kitik.map((at, i) => (
        <PopWord key={i} at={at} until={at + 0.45} pos={{ x: f.x - 230 - i * 20, y: f.y - 60 - i * 70 }} text="kitik" size={58} color={PINK} rot={-14} />
      ))}
      <PopWord at={BEATS.flat} until={S("p1") - 0.2} pos={{ x: f.x + 250, y: f.y - 200 }} text="😐" size={130} emoji />
      <InfoPanel
        from={S("p1") + 0.15}
        to={END("p3")}
        views={[
          { from: S("p1"), render: p1View },
          { from: S("p2"), render: p2View },
          { from: S("p3"), render: p3View },
        ]}
      />
      <Haha />
      <PopWord at={BEATS.self + 0.25} until={END("tips") - 0.1} pos={{ x: f.x + 250, y: f.y - 200 }} text="😐" size={120} emoji />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim gelian 🤣", at: BEATS.teamA },
          { label: "tim kebal geli 😐", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
