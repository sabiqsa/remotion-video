// Lapisan 2D "kuku di papan tulis": "KRIIIT" bergetar di papan + garis merinding di kedua sisi si biru (hook);
// panel kiri: kurva frekuensi + pita 2–4 kHz "paling peka" (p1), 👂 → 📢 diperkeras (p2), 🧠 amigdala ON + 🚨
// (p3); tips: 3 kartu (🙉 tutup, 🏃 jauhin, 🚫 jangan dicoba); komen: tim + VS.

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
import { boardScreen, faceScreen } from "./Scene3D";
import { END, S, SCENES } from "./script";

const RED = "#ff5d6c";

/** garis merinding zig-zag di kedua sisi kepala si biru (hook) */
const Shivers: React.FC = () => {
  const t = useT();
  if (t < 0.4 || t > S("p1")) return null;
  const k = pr(t, 0.4, 0.2, EASE.back) * (1 - pr(t, S("p1") - 0.2, 0.2));
  const f = faceScreen(t);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k }}>
      {([-1, 1] as const).flatMap((side) =>
        [0, 1, 2].map((i) => {
          const x = f.x + side * (200 + i * 34);
          const y = f.y - 60 + i * 50;
          return <path key={`${side}${i}`} d={`M${x} ${y} l${side * 14} 14 l${-side * 14} 14 l${side * 14} 14`} stroke="#ffffff" strokeWidth={7} fill="none" strokeLinecap="round" />;
        }),
      )}
    </svg>
  );
};

const p1View = (t: number) => {
  const draw = pr(t, BEATS.freq - 0.3, 0.6, (v) => v);
  const band = pr(t, BEATS.peka - 0.2, 0.3, EASE.back);
  const pts = Array.from({ length: 30 }, (_, i) => {
    const u = i / 29;
    // kepekaan telinga: puncak di tengah-kanan (≈ 2–4 kHz)
    const y = 330 - 210 * Math.exp(-((u - 0.62) ** 2) / 0.03);
    return `${30 + u * 390},${y}`;
  });
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(32, YELLOW) }}>👂 kepekaan telinga</div>
      <svg width={450} height={420} style={{ position: "absolute", left: 0, top: 40 }}>
        <rect x={30 + 0.52 * 390} y={90} width={0.2 * 390} height={260} rx={12} fill="rgba(255,212,0,0.25)" opacity={band} />
        <polyline points={pts.slice(0, Math.max(2, Math.round(30 * draw))).join(" ")} fill="none" stroke="#8fd3ff" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={30} y1={350} x2={420} y2={350} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: 230, top: 400, ...label(30, YELLOW), transform: `scale(${band})` }}>2–4 kHz</div>
      <PanelLine t={t} at={BEATS.peka} top={480} icon="🎯" text="paling peka!" size={36} color={YELLOW} />
    </>
  );
};

const p2View = (t: number) => (
  <>
    <PanelHero t={t} at={BEATS.canal} icon="👂" top={50} size={130} />
    <PanelLine t={t} at={BEATS.canal + 0.2} top={240} text="lubang telinga = corong" size={30} color="#c7c7d9" />
    <PanelLine t={t} at={BEATS.loud} top={320} icon="📢" text="makin keras" size={40} color={RED} />
    <PanelMeter t={t} at={BEATS.loud} dur={0.5} top={480} from={0.35} to={0.97} color={RED} text="volume" />
  </>
);

const p3View = (t: number) => {
  const on = pr(t, BEATS.emo, 0.25, EASE.back);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center", fontSize: 130 }}>
        <span style={{ display: "inline-block", borderRadius: 999, boxShadow: `0 0 ${60 * on}px ${24 * on}px rgba(255,80,90,0.7)`, transform: `scale(${0.8 + 0.2 * on})` }}>🧠</span>
      </div>
      <PanelLine t={t} at={BEATS.emo} top={240} text="pusat emosi ON" size={38} color={RED} left={50} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontSize: 130, transform: `scale(${pr(t, BEATS.danger, 0.25, EASE.back)}) rotate(${wobble(t, BEATS.danger, 12, 0.6)}deg)` }}>🚨</div>
    </>
  );
};

const TipCards: React.FC = () => {
  const t = useT();
  const from = BEATS.cover - 0.1;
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
      {card(BEATS.cover, "🙉", "tutup")}
      {card(BEATS.away, "🏃", "jauhin")}
      {card(BEATS.dont, "🚫", "jangan coba")}
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const b = boardScreen(t);
  return (
    <>
      <Scrim tint="10,14,24" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      {[BEATS.scratch1, BEATS.scratch2].map((at, i) => (
        <PopWord key={i} at={at + 0.1} until={at + 0.95} pos={{ x: b.x + 40 + i * 30, y: b.y - 200 - i * 40 }} text="KRIIIT" size={84} color={RED} rot={-8 + wobble(t, at + 0.1, 6, 0.8, 60)} />
      ))}
      <Shivers />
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
          { label: "tim ngilu banget 😖", at: BEATS.teamA },
          { label: "tim biasa aja 😐", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
