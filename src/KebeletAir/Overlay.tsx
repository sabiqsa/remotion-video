// Lapisan 2D "dengar air bikin kebelet": "currr~" di keran + "!!" (hook); panel kiri: 💧🔊 🔗 🚽 (p1),
// 🧠 → ⚡ → kandung kemih dengan sinyal berjalan sekali (p2), meter kandung kemih terisi → makin kebelet (p3);
// tips: kartu 🚰 trik susah pipis; komen: tim + VS.

import { ASK_SNAP } from "../brand/short/askers";
import React from "react";
import { pr, wobble } from "../brand/short/anim";
import {
  DracinLayer,
  InfoPanel,
  label,
  PANEL,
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
import { faceScreen, faucetScreen } from "./Scene3D";
import { END, S, SCENES } from "./script";

const BLUE = "#5ab8ff";

const p1View = (t: number) => {
  const link = pr(t, BEATS.link, 0.3, EASE.back);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 80, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 96, display: "inline-block", transform: `scale(${pr(t, S("p1") + 0.2, 0.25, EASE.back)})` }}>💧</span>
        <span style={{ fontSize: 70, display: "inline-block", transform: `scale(${link}) rotate(${wobble(t, BEATS.link, 14, 0.6)}deg)` }}>🔗</span>
        <span style={{ fontSize: 96, display: "inline-block", transform: `scale(${pr(t, BEATS.pee - 0.3, 0.25, EASE.back)})` }}>🚽</span>
      </div>
      <PanelLine t={t} at={BEATS.link} top={280} icon="🧠" text="udah dikaitin" size={38} color={YELLOW} />
      <PanelLine t={t} at={BEATS.pee} top={400} text="(dari kebiasaan)" size={30} color="#c7c7d9" left={60} />
    </>
  );
};

const p2View = (t: number) => {
  const u = pr(t, BEATS.signal, BEATS.bladder - BEATS.signal, EASE.inOut);
  return (
    <>
      <div style={{ position: "absolute", left: 40, top: 60, fontSize: 100 }}>🧠</div>
      <div style={{ position: "absolute", left: 300, top: 360, width: 110, height: 130, borderRadius: "45% 45% 50% 50%", background: "#ffd84d", border: "6px solid #e0a526", transform: `scale(${1 + (u >= 1 ? 0.15 * (1 - pr(t, BEATS.bladder, 0.3)) : 0)})` }} />
      <svg width={450} height={600} style={{ position: "absolute", inset: 0 }}>
        <path d="M110 190 C 150 300, 250 300, 330 360" stroke="rgba(255,255,255,0.25)" strokeWidth={8} fill="none" strokeDasharray="12 12" />
        {u > 0 && u < 1 && (
          <text x={110 + 220 * u} y={190 + 170 * u} fontSize={60} textAnchor="middle">
            ⚡
          </text>
        )}
      </svg>
      <PanelLine t={t} at={BEATS.bladder} top={520} text="kandung kemih" size={32} color={YELLOW} left={40} />
    </>
  );
};

const p3View = (t: number) => (
  <>
    <PanelMeter t={t} at={BEATS.full - 0.4} dur={0.8} top={80} from={0.3} to={0.85} color="#ffd84d" text="kandung kemih" />
    <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", fontSize: 130, transform: `scale(${pr(t, BEATS.worse, 0.25, EASE.back)}) rotate(${wobble(t, BEATS.worse, 12, 0.6)}deg)` }}>😣</div>
    <PanelLine t={t} at={BEATS.worse} top={450} text="makin kebelet!" size={42} color="#ff6b8b" left={70} />
  </>
);

const TrickCard: React.FC = () => {
  const t = useT();
  const from = BEATS.hard - 0.1;
  const to = END("tips");
  if (t < from || t > to) return null;
  const k = pr(t, BEATS.hard, 0.25, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  return (
    <Row top={1420} style={{ transform: `scale(${k})` }}>
      <div style={{ ...PANEL, padding: "18px 26px", display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontSize: 60 }}>🚰</span>
        <span style={{ ...label(34) }}>trik buat yang</span>
        <span style={{ ...label(34, YELLOW) }}>susah pipis</span>
      </div>
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  const fc = faucetScreen(t);
  return (
    <>
      <Scrim tint="10,26,30" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      <PopWord at={BEATS.tap + 0.1} until={BEATS.urge + 0.5} pos={{ x: fc.x + 60, y: fc.y - 180 }} text="currr~" size={70} color={BLUE} rot={-8} />
      <PopWord at={BEATS.notice} until={S("p1") - 0.2} pos={{ x: f.x + 250, y: f.y - 220 }} text="!!" size={130} color="#ff6b8b" rot={10} />
      <InfoPanel
        from={S("p1") + 0.15}
        to={END("p3")}
        views={[
          { from: S("p1"), render: p1View },
          { from: S("p2"), render: p2View },
          { from: S("p3"), render: p3View },
        ]}
      />
      <TrickCard />
      <PopWord at={BEATS.hard + 0.35} until={BEATS.flow - 0.1} pos={{ x: f.x + 250, y: f.y - 150 }} text="👍" size={110} emoji burst={YELLOW} />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim langsung kebelet 😣", at: BEATS.teamA },
          { label: "tim kebal 😎", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
