// Lapisan 2D "nangis bikin hidung meler": "huhu" isak + "sroot" (hook); panel kiri: 👁️ dua jalan (p1), diagram
// saluran air mata mata → hidung dengan tetes mengalir sekali (p2), 💧💧💧 → 👃 = kayak ingus (p3); tips: kartu
// 🧻 lap pelan; komen: tim + VS.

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

const BLUE = "#7fd4ff";

const p1View = (t: number) => (
  <>
    <PanelHero t={t} at={S("p1") + 0.15} icon="👁️" top={50} size={120} />
    <PanelLine t={t} at={BEATS.two - 0.2} top={250} icon="⬇️" text="ke pipi" size={40} />
    <PanelLine t={t} at={BEATS.two + 0.2} top={380} icon="➡️" text="ke hidung?!" size={40} color={YELLOW} />
  </>
);

/** p2: jalur saluran air mata dari sudut mata ke hidung + satu tetes mengalir */
const p2View = (t: number) => {
  const draw = pr(t, BEATS.duct - 0.2, 0.5, (v) => v);
  const drop = pr(t, BEATS.duct + 0.3, BEATS.nose - BEATS.duct - 0.3, EASE.inOut);
  // titik kurva kuadratik (90,150) → (170,300) → (260,420)
  const q = (u: number) => ({
    x: (1 - u) ** 2 * 90 + 2 * (1 - u) * u * 170 + u * u * 260,
    y: (1 - u) ** 2 * 150 + 2 * (1 - u) * u * 300 + u * u * 420,
  });
  const p = q(drop);
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(30, YELLOW) }}>🔍 saluran air mata</div>
      <div style={{ position: "absolute", left: 40, top: 95, fontSize: 90 }}>👁️</div>
      <div style={{ position: "absolute", left: 215, top: 400, fontSize: 100, transform: `scale(${1 + (drop >= 1 ? 0.15 * (1 - pr(t, BEATS.nose, 0.3)) : 0)})` }}>👃</div>
      <svg width={450} height={600} style={{ position: "absolute", inset: 0 }}>
        <path d="M90 150 Q170 300 260 420" stroke={BLUE} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="420" strokeDashoffset={420 * (1 - draw)} opacity={0.6} />
        {drop > 0 && drop < 1 && <circle cx={p.x} cy={p.y} r={16} fill={BLUE} />}
      </svg>
    </>
  );
};

const p3View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", justifyContent: "center", gap: 10 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ fontSize: 64, display: "inline-block", transform: `scale(${pr(t, BEATS.lots + i * 0.1, 0.2, EASE.back)})` }}>
          💧
        </span>
      ))}
    </div>
    <PanelLine t={t} at={BEATS.flow} top={200} icon="👃" text="ngalir ke hidung" size={36} color={BLUE} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center" }}>
      <span style={{ ...label(50, YELLOW), display: "inline-block", transform: `scale(${pr(t, BEATS.like, 0.2, EASE.back)}) rotate(${wobble(t, BEATS.like, 8, 0.6)}deg)` }}>= kayak ingus!</span>
    </div>
  </>
);

const WipeCard: React.FC = () => {
  const t = useT();
  const from = BEATS.wipe - 0.1;
  const to = END("tips");
  if (t < from || t > to) return null;
  const k = pr(t, BEATS.wipe, 0.25, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  return (
    <Row top={1420} style={{ transform: `scale(${k})` }}>
      <div style={{ ...PANEL, padding: "18px 26px", display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontSize: 60 }}>🧻</span>
        <span style={{ ...label(36) }}>lap pelan aja</span>
      </div>
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  return (
    <>
      <Scrim tint="8,22,20" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      {[0.15, 0.75].map((at, i) => (
        <PopWord key={i} at={at} until={at + 0.55} pos={{ x: f.x + (i ? -240 : 240), y: f.y - 200 - i * 40 }} text="huhu" size={64} color={BLUE} rot={i ? -8 : 8} />
      ))}
      <PopWord at={BEATS.runny + 0.25} until={S("p1") - 0.2} pos={{ x: f.x - 250, y: f.y - 80 }} text="sroot" size={70} color="#c8f0d8" rot={-10} />
      <InfoPanel
        from={S("p1") + 0.15}
        to={END("p3")}
        views={[
          { from: S("p1"), render: p1View },
          { from: S("p2"), render: p2View },
          { from: S("p3"), render: p3View },
        ]}
      />
      <WipeCard />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim gampang nangis 😭", at: BEATS.teamA },
          { label: "tim tahan banting 💪", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
