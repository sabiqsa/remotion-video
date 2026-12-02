// Lapisan 2D "digaruk makin gatal": "srek" di tiap garukan + garis gatal (hook); panel kiri: 🤚 garuk → ⚡ sakit
// kecil → 😌 gatal hilang (p1), 🧠 → 💊 serotonin + meter sakit turun (p2), serotonin → 🔥 saraf gatal → 🔁 (p3);
// tips: 3 kartu (🧊 kompres, 👋 tepuk, 🚫 garuk); komen: tim + VS.

import { ASK_SNAP } from "../brand/short/askers";
import React from "react";
import { pr, wobble } from "../brand/short/anim";
import {
  DracinLayer,
  InfoPanel,
  label,
  PANEL,
  PanelHero,
  PanelLine,
  PanelMeter,
  PopWord,
  Row,
  Scrim,
  Teams,
  useT,
  Vignette,
  WhipCuts,
  YELLOW,
} from "../brand/short/overlay";
import { EASE } from "../lib/motion";
import { BEATS, DRACIN } from "./beats";
import { armScreen } from "./Scene3D";
import { END, S, SCENES } from "./script";

const RED = "#ff5d6c";

/** garis gatal zig-zag di sekitar lengan (hook & p3) */
const ItchMarks: React.FC = () => {
  const t = useT();
  const k = Math.max(t < S("p1") ? pr(t, 0, 0.2) * (1 - pr(t, S("p1") - 0.2, 0.2)) : 0, t >= BEATS.again && t < END("p3") ? pr(t, BEATS.again, 0.2) * (1 - pr(t, END("p3") - 0.2, 0.2)) : 0);
  if (k <= 0) return null;
  const a = armScreen(t);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k }}>
      {([-1, 1] as const).flatMap((side) =>
        [0, 1].map((i) => {
          const x = a.x + side * (190 + i * 40);
          const y = a.y - 40 + i * 60;
          return <path key={`${side}${i}`} d={`M${x} ${y} l${side * 16} 14 l${-side * 16} 14 l${side * 16} 14`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" />;
        }),
      )}
    </svg>
  );
};

const p1View = (t: number) => (
  <>
    <PanelLine t={t} at={S("p1") + 0.2} top={50} icon="🤚" text="garuk" size={40} />
    <PanelLine t={t} at={BEATS.pain} top={190} icon="⚡" text="sakit kecil" size={40} color={YELLOW} />
    <PanelLine t={t} at={BEATS.gone} top={330} icon="😌" text="gatal hilang…" size={40} color="#7ef0c8" />
    <div style={{ position: "absolute", left: 30, top: 470, ...label(28, "#c7c7d9"), opacity: pr(t, BEATS.gone + 0.3, 0.3) }}>(cuma sebentar)</div>
  </>
);

const p2View = (t: number) => (
  <>
    <PanelHero t={t} at={S("p2") + 0.2} icon="🧠" top={40} size={120} />
    <PanelLine t={t} at={BEATS.sero} top={220} icon="💊" text="serotonin" size={42} color={YELLOW} />
    <PanelMeter t={t} at={BEATS.calm} dur={0.6} top={380} from={0.85} to={0.15} color={RED} text="rasa sakit" />
  </>
);

const p3View = (t: number) => (
  <>
    <PanelLine t={t} at={S("p3") + 0.2} top={40} icon="💊" text="serotonin…" size={36} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontSize: 140, transform: `scale(${pr(t, BEATS.ignite, 0.25, EASE.back)}) rotate(${wobble(t, BEATS.ignite, 10, 0.6)}deg)` }}>🔥</div>
    <PanelLine t={t} at={BEATS.ignite + 0.2} top={330} text="saraf gatal ON" size={40} color={RED} left={60} />
    <PanelLine t={t} at={BEATS.again} top={440} icon="🔁" text="gatal lagi!" size={40} color={YELLOW} />
  </>
);

const TipCards: React.FC = () => {
  const t = useT();
  const from = BEATS.ice - 0.1;
  const to = END("tips");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  const card = (at: number, icon: string, text: string) => (
    <div style={{ ...PANEL, padding: "14px 18px", display: "flex", alignItems: "center", gap: 10, transform: `scale(${pr(t, at, 0.25, EASE.back) * out}) rotate(${wobble(t, at, 5, 0.5)}deg)` }}>
      <span style={{ fontSize: 52 }}>{icon}</span>
      <span style={{ ...label(28) }}>{text}</span>
    </div>
  );
  return (
    <Row top={1420} style={{ gap: 14 }}>
      {card(BEATS.ice, "🧊", "kompres")}
      {card(BEATS.pat, "👋", "tepuk")}
      {card(BEATS.dont, "🚫", "garuk")}
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const a = armScreen(t);
  const srek = [0.2, 0.7, 1.2];
  return (
    <>
      <Scrim tint="8,20,12" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      <ItchMarks />
      {srek.map((at, i) => (
        <PopWord key={i} at={at} until={at + 0.4} pos={{ x: a.x + (i % 2 ? 240 : -240), y: a.y - 160 - i * 40 }} text="srek" size={60} color="#ffffff" rot={i % 2 ? 10 : -10} />
      ))}
      <InfoPanel
        from={S("p1") + 0.15}
        to={END("p3")}
        views={[
          { from: S("p1"), render: p1View },
          { from: S("p2"), render: p2View },
          { from: S("p3"), render: p3View },
        ]}
      />
      <TipCards />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim garuk terus 😤", at: BEATS.teamA },
          { label: "tim tahan 🧘", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
