// Lapisan 2D "telinga berdenging": gelombang "nging" memancar dari telinga (garis lengkung tipis, sekali) +
// kata "NGIIING" (hook & p3); panel kiri: 🐚 koklea + sel rambut muncul berurutan (p1), 😩/🔊 → sel bengkok +
// sinyal zig-zag ngawur (p2), 🧠 → "nging~" (p3); tips: kartu ⏱️ normal & ⏳ dokter; komen: tim + VS.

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
import { earScreen, faceScreen } from "./Scene3D";
import { END, S, SCENES } from "./script";

const MINT = "#7ef0c8";

/** 3 lengkung gelombang memancar ke kiri dari telinga (sekali per kejadian) */
const RingWaves: React.FC<{ at: number }> = ({ at }) => {
  const t = useT();
  const e = earScreen(t);
  return (
    <>
      {[0, 0.15, 0.3].map((d, i) => {
        const u = pr(t, at + d, 0.8, EASE.out);
        if (u <= 0 || u >= 1) return null;
        const r = 60 + 260 * u;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: e.x - r, top: e.y - r, width: r * 2, height: r * 2, borderRadius: 999, border: `7px solid ${MINT}`, borderRightColor: "transparent", borderTopColor: "transparent", transform: "rotate(45deg)", opacity: 0.9 * (1 - u) }}
          />
        );
      })}
    </>
  );
};

const p1View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(32, YELLOW) }}>🐚 telinga dalam</div>
    <svg width={450} height={300} style={{ position: "absolute", left: 0, top: 110 }}>
      <line x1={40} y1={240} x2={410} y2={240} stroke="#f2c09b" strokeWidth={18} strokeLinecap="round" />
      {Array.from({ length: 9 }).map((_, i) => {
        const k = pr(t, BEATS.cells + i * 0.06, 0.2, EASE.back);
        const sway = t >= BEATS.catch ? wobble(t, BEATS.catch + i * 0.03, 12, 0.7, 20) : 0;
        return <line key={i} x1={60 + i * 42} y1={232} x2={60 + i * 42 + sway} y2={232 - 110 * k} stroke={MINT} strokeWidth={8} strokeLinecap="round" />;
      })}
    </svg>
    <PanelLine t={t} at={BEATS.catch} top={430} icon="🎵" text="penangkap suara" size={36} color={MINT} />
  </>
);

const p2View = (t: number) => {
  const bent = pr(t, BEATS.loud, 0.3, EASE.out);
  const wild = pr(t, BEATS.wild, 0.5, (v) => v);
  const pts = Array.from({ length: 14 }, (_, i) => `${40 + i * 28},${120 + ((i * 53) % 7 - 3) * 16}`);
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, display: "flex", gap: 22 }}>
        <span style={{ fontSize: 70, display: "inline-block", transform: `scale(${pr(t, BEATS.tired, 0.25, EASE.back)})` }}>😩</span>
        <span style={{ fontSize: 70, display: "inline-block", transform: `scale(${pr(t, BEATS.loud, 0.25, EASE.back)}) rotate(${wobble(t, BEATS.loud, 12, 0.6)}deg)` }}>🔊</span>
      </div>
      <svg width={450} height={420} style={{ position: "absolute", left: 0, top: 130 }}>
        <line x1={40} y1={130} x2={410} y2={130} stroke="#f2c09b" strokeWidth={16} strokeLinecap="round" />
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={i} x1={60 + i * 42} y1={124} x2={60 + i * 42 + 50 * bent * (i % 2 ? 1 : -0.7)} y2={124 - 100 + 30 * bent} stroke={MINT} strokeWidth={8} strokeLinecap="round" />
        ))}
        {wild > 0 && <polyline points={pts.slice(0, Math.max(2, Math.round(14 * wild))).join(" ")} transform="translate(0 150)" fill="none" stroke="#ff6b8b" strokeWidth={7} strokeLinejoin="round" />}
      </svg>
      <PanelLine t={t} at={BEATS.wild} top={500} icon="⚡" text="sinyal ngawur" size={36} color="#ff6b8b" />
    </>
  );
};

const p3View = (t: number) => (
  <>
    <PanelHero t={t} at={BEATS.brain} icon="🧠" top={60} size={130} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center" }}>
      <span style={{ ...label(66, MINT), display: "inline-block", transform: `scale(${pr(t, BEATS.nging, 0.2, EASE.back)}) rotate(${wobble(t, BEATS.nging, 6, 0.8, 50)}deg)` }}>nging~</span>
    </div>
  </>
);

const TipCards: React.FC = () => {
  const t = useT();
  const from = BEATS.normal - 0.1;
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
      {card(BEATS.normal, "⏱️", "sebentar ✓")}
      {card(BEATS.doctor, "⏳", "lama → dokter")}
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  const e = earScreen(t);
  return (
    <>
      <Scrim tint="8,14,22" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      <RingWaves at={BEATS.ring} />
      <RingWaves at={BEATS.nging} />
      <PopWord at={BEATS.ring} until={S("p1") - 0.2} pos={{ x: e.x - 60, y: e.y - 240 }} text="NGIIING" size={84} color={MINT} rot={-8 + wobble(t, BEATS.ring, 4, 1.5, 60)} />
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
      <PopWord at={BEATS.normal} until={BEATS.doctor - 0.2} pos={{ x: f.x + 250, y: f.y - 150 }} text="👍" size={110} emoji burst={YELLOW} />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim sering denging 🔔", at: BEATS.teamA },
          { label: "tim jarang 😌", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
