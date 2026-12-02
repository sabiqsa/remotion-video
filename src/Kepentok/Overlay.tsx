// Lapisan 2D "kelingking kaki kepentok": "DUK!" + percikan di sudut meja, 💢 di kepala saat melompat (hook);
// panel kiri: 🦶 penuh saraf + bantalan tipis (p1), 💨 ngayun → 💥 tenaga besar (p2), ⚡ tajam → 〰️ nyut (p3);
// tips: kartu gosok → teredam 😌; komen: tim + VS.

import { ASK_SNAP } from "../brand/short/askers";
import React from "react";
import { pr, wobble } from "../brand/short/anim";
import {
  DracinLayer,
  Flash,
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
import { headScreen, toeScreen } from "./Scene3D";
import { END, S, SCENES } from "./script";

const RED = "#ff4d5e";

const p1View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW) }}>🦶 ujung jari kaki</div>
    <PanelHero t={t} at={S("p1") + 0.2} icon="🦶" top={100} size={130} />
    <PanelLine t={t} at={BEATS.nerve} top={300} icon="⚡" text="penuh saraf" size={38} color={YELLOW} />
    <PanelMeter t={t} at={BEATS.thin} dur={0.5} top={430} from={0.6} to={0.12} color="#ffb3c1" text="bantalan pelindung" />
  </>
);

const p2View = (t: number) => (
  <>
    <PanelLine t={t} at={BEATS.swing} top={60} icon="💨" text="kaki ngayun cepat" size={34} />
    <PanelHero t={t} at={BEATS.force} icon="💥" top={210} size={150} />
    <PanelMeter t={t} at={BEATS.force} dur={0.5} top={440} from={0.2} to={0.97} color={RED} text="tenaga benturan" />
  </>
);

const p3View = (t: number) => {
  const pulse = [0, 1, 2].reduce((m, i) => Math.max(m, 1 - pr(t, BEATS.throb + i * 0.35, 0.3)), 0);
  return (
    <>
      <PanelLine t={t} at={BEATS.sharp} top={60} icon="⚡" text="1. tajam" size={44} color={YELLOW} />
      <PanelLine t={t} at={BEATS.throb} top={220} icon="〰️" text="2. nyut-nyutan" size={40} color={RED} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 400,
          textAlign: "center",
          fontSize: 120,
          transform: `scale(${pr(t, BEATS.throb, 0.25, EASE.back) * (1 + (t >= BEATS.throb ? pulse * 0.15 : 0))})`,
        }}
      >
        🦶
      </div>
    </>
  );
};

const RubCard: React.FC = () => {
  const t = useT();
  const from = BEATS.rub;
  const to = END("tips");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.25, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const calm = pr(t, BEATS.calm, 0.25, EASE.back);
  return (
    <Row top={660} style={{ transform: `scale(${k})` }}>
      <div style={{ ...PANEL, display: "flex", alignItems: "center", gap: 18, padding: "18px 28px" }}>
        <span style={{ fontSize: 64, display: "inline-block", transform: `rotate(${wobble(t, from, 14, 1.2, 18)}deg)` }}>✋</span>
        <span style={{ ...label(36) }}>gosok →</span>
        <span style={{ ...label(36, "#7ef0c8"), transform: `scale(${calm})`, display: "inline-block" }}>sakit teredam 😌</span>
      </div>
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const toe = toeScreen(t);
  const head = headScreen(t);
  return (
    <>
      <Scrim tint="24,12,10" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      <Flash at={BEATS.hit} color="#ffffff" amount={0.4} dur={0.25} />
      <PopWord at={BEATS.hit} until={BEATS.hit + 0.9} pos={{ x: toe.x - 60, y: toe.y - 120 }} text="DUK!" size={120} color={YELLOW} burst={RED} />
      {BEATS.hops.map((at, i) => (
        <PopWord key={i} at={at + 0.1} until={S("p1") - 0.2} pos={{ x: head.x + (i % 2 ? -250 : 250), y: head.y - 120 - i * 60 }} text="💢" size={90 - i * 10} emoji />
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
      <RubCard />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim teriak 😫", at: BEATS.teamA },
          { label: "tim nahan diam-diam 🤐", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
