// Lapisan 2D "bangun tidur mulut bau": "hoaam" → "hah~" → 🤢 (hook); panel kiri: meter air liur turun + 🏜️
// (p1), 🦠 pop berurutan → 🎉 pesta → 💨 gas bau (p2), 😮💤 mangap → makin kering (p3); tips: kartu 🪥 & 💧;
// komen: tim + VS.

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
import { faceScreen } from "./Scene3D";
import { END, S, SCENES } from "./script";

const GREEN = "#9be06b";

const p1View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(34, YELLOW) }}>💧 air liur</div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 100, display: "flex", justifyContent: "space-between", ...label(28, "#c7c7d9") }}>
      <span>☀️ siang</span>
      <span style={{ opacity: pr(t, BEATS.drop, 0.2) }}>🌙 tidur</span>
    </div>
    <PanelMeter t={t} at={BEATS.drop} dur={0.7} top={160} from={0.92} to={0.15} color="#5ab8ff" />
    <PanelHero t={t} at={BEATS.dry} icon="🏜️" top={260} size={130} />
    <PanelLine t={t} at={BEATS.dry + 0.15} top={460} text="mulut kering" size={40} color={YELLOW} left={90} />
  </>
);

const p2View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, right: 30, top: 50, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18 }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} style={{ fontSize: 80, display: "inline-block", transform: `scale(${pr(t, BEATS.bact + i * 0.1, 0.2, EASE.back)}) rotate(${wobble(t, BEATS.party, 18, 0.6) * (i % 2 ? 1 : -1)}deg)` }}>
          🦠
        </span>
      ))}
    </div>
    <PanelLine t={t} at={BEATS.party} top={300} icon="🎉" text="pesta!" size={42} color={YELLOW} />
    <PanelLine t={t} at={BEATS.gas} top={430} icon="💨" text="gas bau" size={42} color={GREEN} />
  </>
);

const p3View = (t: number) => (
  <>
    <PanelHero t={t} at={BEATS.gape} icon="😮" top={60} size={150} />
    <div style={{ position: "absolute", left: 300, top: 70, fontSize: 70, transform: `scale(${pr(t, BEATS.gape + 0.15, 0.25, EASE.back)})` }}>💤</div>
    <PanelLine t={t} at={BEATS.drier} top={300} icon="🏜️" text="makin kering" size={40} color={YELLOW} />
  </>
);

const TipCards: React.FC = () => {
  const t = useT();
  const from = BEATS.brush - 0.1;
  const to = END("tips");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  const card = (at: number, icon: string, text: string) => (
    <div style={{ ...PANEL, padding: "16px 22px", display: "flex", alignItems: "center", gap: 12, transform: `scale(${pr(t, at, 0.25, EASE.back) * out}) rotate(${wobble(t, at, 5, 0.5)}deg)` }}>
      <span style={{ fontSize: 58 }}>{icon}</span>
      <span style={{ ...label(32) }}>{text}</span>
    </div>
  );
  return (
    <Row top={1420} style={{ gap: 20 }}>
      {card(BEATS.brush, "🪥", "gigi + lidah")}
      {card(BEATS.drink, "💧", "minum air")}
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  return (
    <>
      <Scrim tint="20,30,50" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      <PopWord at={BEATS.yawn + 0.1} until={BEATS.cup} pos={{ x: f.x + 240, y: f.y - 220 }} text="hoaam~" size={70} color="#ffffff" rot={8} />
      <PopWord at={BEATS.cup + 0.2} until={BEATS.stink} pos={{ x: f.x - 240, y: f.y - 120 }} text="hah~" size={70} color="#ffffff" rot={-8} />
      <PopWord at={BEATS.stink} until={S("p1") - 0.2} pos={{ x: f.x + 250, y: f.y - 220 }} text="🤢" size={130} emoji burst={GREEN} />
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
          { label: "tim langsung sikat gigi 🪥", at: BEATS.teamA },
          { label: "tim sarapan dulu 🍞", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
