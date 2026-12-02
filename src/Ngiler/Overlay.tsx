// Lapisan 2D "ngiler pas tidur": "Zzz" lalu "!?" saat bangun (hook); panel kiri: 🏭 pabrik air liur + tetes 💧
// berurutan "tetap jalan" (p1), meter otot mulut rileks + "glek: jarang" (p2), ↘️ miring + 😮 mangap → 💧 keluar
// (p3); tips: kartu 🛌 telentang & 👃→🩺; komen: tim + VS.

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

const BLUE = "#8fd3ff";

const p1View = (t: number) => (
  <>
    <PanelHero t={t} at={S("p1") + 0.15} icon="🏭" top={40} size={110} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 210, display: "flex", justifyContent: "center", gap: 20 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ fontSize: 70, display: "inline-block", transform: `translateY(${-30 * (1 - pr(t, BEATS.make + i * 0.3, 0.3, EASE.out))}px) scale(${pr(t, BEATS.make + i * 0.3, 0.2, EASE.back)})` }}>
          💧
        </span>
      ))}
    </div>
    <PanelLine t={t} at={BEATS.make + 0.2} top={340} icon="😴" text="tidur pun jalan terus" size={30} color={BLUE} />
  </>
);

const p2View = (t: number) => (
  <>
    <PanelHero t={t} at={S("p2") + 0.15} icon="👄" top={40} size={110} />
    <PanelMeter t={t} at={BEATS.relax} dur={0.6} top={220} from={0.9} to={0.15} color={BLUE} text="otot mulut (tegang → rileks)" />
    <PanelLine t={t} at={BEATS.swallow} top={380} icon="😮‍💨" text="glek… jarang" size={38} color={YELLOW} />
  </>
);

const p3View = (t: number) => (
  <>
    <PanelLine t={t} at={BEATS.tilt} top={50} icon="↘️" text="miring" size={42} />
    <PanelLine t={t} at={BEATS.gape} top={190} icon="😮" text="mangap" size={42} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", fontSize: 130, transform: `scale(${pr(t, BEATS.out, 0.25, EASE.back)}) rotate(${wobble(t, BEATS.out, 10, 0.5)}deg)` }}>🤤</div>
  </>
);

const TipCards: React.FC = () => {
  const t = useT();
  const from = BEATS.back - 0.1;
  const to = END("tips");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  const card = (at: number, icon: string, text: string) => (
    <div style={{ ...PANEL, padding: "16px 22px", display: "flex", alignItems: "center", gap: 12, transform: `scale(${pr(t, at, 0.25, EASE.back) * out}) rotate(${wobble(t, at, 5, 0.5)}deg)` }}>
      <span style={{ fontSize: 56 }}>{icon}</span>
      <span style={{ ...label(30) }}>{text}</span>
    </div>
  );
  return (
    <Row top={1420} style={{ gap: 18 }}>
      {card(BEATS.back, "🛌", "telentang")}
      {card(BEATS.nose, "👃", "mampet → dokter")}
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  return (
    <>
      <Scrim tint="6,8,24" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      {[0.1, 0.4, 0.7].map((at, i) => (
        <PopWord key={i} at={at} until={BEATS.wake - 0.05} pos={{ x: f.x - 150 - i * 60, y: f.y - 200 - i * 70 }} text="z" size={60 + i * 16} color="#ffffff" rot={-10} />
      ))}
      <PopWord at={BEATS.wake} until={S("p1") - 0.2} pos={{ x: f.x + 250, y: f.y - 220 }} text="!?" size={130} color="#ff6b8b" rot={10} />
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
      <PopWord at={BEATS.back + 0.35} until={BEATS.nose - 0.1} pos={{ x: f.x + 250, y: f.y - 150 }} text="👍" size={110} emoji burst={YELLOW} />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim sering ngiler 🤤", at: BEATS.teamA },
          { label: "tim gak pernah 😇", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
