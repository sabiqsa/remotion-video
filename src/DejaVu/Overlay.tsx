// Lapisan 2D "kenapa bisa déjà vu?": pita glitch + gema cincin saat membeku, gelembung "pernah…?" (hook);
// panel kiri: 🏠 ≈ 🖼️ + 🙈 (p1), 🧠🔍 folder ingatan dicek → ⚠️ janggal (p2), grafik umur + capek/stres (p3);
// tips: kartu ✅ normal & 🩺 dokter; komen: tim + VS.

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

const VIOLET = "#c9a6ff";

/** pita glitch horizontal (merah/biru bergeser) sesaat setelah membeku */
const Glitch: React.FC = () => {
  const t = useT();
  const u = pr(t, BEATS.freeze, 0.5, (v) => v);
  if (u <= 0 || u >= 1) return null;
  const step = Math.floor(u * 8);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - u }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const y = 500 + ((i * 263 + step * 97) % 1100);
        const off = (((i + step) % 3) - 1) * 40;
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: 18 + (i % 3) * 14, background: i % 2 ? "rgba(255,40,90,0.35)" : "rgba(60,200,255,0.35)", transform: `translateX(${off}px)` }} />
        );
      })}
    </div>
  );
};

/** cincin gema dari kepala (3 berurutan, sekali) */
const EchoRings: React.FC = () => {
  const t = useT();
  if (t > S("p1")) return null;
  const f = faceScreen(t);
  return (
    <>
      {[0, 0.15, 0.3].map((d, i) => {
        const u = pr(t, BEATS.freeze + d, 0.8, EASE.out);
        if (u <= 0 || u >= 1) return null;
        const r = 160 + 420 * u;
        return <div key={i} style={{ position: "absolute", left: f.x - r, top: f.y - r, width: r * 2, height: r * 2, borderRadius: 999, border: `8px dashed ${VIOLET}`, opacity: 0.8 * (1 - u) }} />;
      })}
    </>
  );
};

const p1View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 60, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
      <span style={{ fontSize: 110, transform: `scale(${pr(t, BEATS.place, 0.25, EASE.back)})`, display: "inline-block" }}>🏠</span>
      <span style={{ ...label(80, YELLOW), transform: `scale(${pr(t, BEATS.similar, 0.25, EASE.back)})`, display: "inline-block" }}>≈</span>
      <span style={{ fontSize: 110, transform: `scale(${pr(t, BEATS.similar, 0.25, EASE.back)})`, display: "inline-block", filter: "blur(2px)", opacity: 0.8 }}>🖼️</span>
    </div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 230, display: "flex", justifyContent: "space-between", ...label(28, "#c7c7d9") }}>
      <span style={{ opacity: pr(t, BEATS.place, 0.2) }}>tempat baru</span>
      <span style={{ opacity: pr(t, BEATS.similar, 0.2) }}>ingatan lama</span>
    </div>
    <PanelLine t={t} at={BEATS.unaware} top={380} icon="🙈" text="gak sadar" size={44} color={VIOLET} />
  </>
);

const p2View = (t: number) => (
  <>
    <PanelHero t={t} at={BEATS.check - 0.2} icon="🧠🔍" top={40} size={100} />
    {["ingatan A", "ingatan B", "ingatan C"].map((name, i) => {
      const at = BEATS.check + 0.2 + i * 0.35;
      return <PanelLine key={i} t={t} at={at} top={220 + i * 80} icon="📁" text={`${name} ${t > at + 0.2 ? "✗" : "…"}`} size={28} />;
    })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 480, textAlign: "center" }}>
      <span style={{ ...label(56, "#ff6b8b"), display: "inline-block", transform: `scale(${pr(t, BEATS.odd, 0.2, EASE.back)}) rotate(${wobble(t, BEATS.odd, 8, 0.6)}deg)` }}>⚠️ janggal!</span>
    </div>
  </>
);

const p3View = (t: number) => {
  const bars = [
    { label: "15–25", h: 1 },
    { label: "40", h: 0.55 },
    { label: "60+", h: 0.3 },
  ];
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(32, YELLOW) }}>seberapa sering 🔁</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 100, height: 260, display: "flex", alignItems: "flex-end", justifyContent: "space-around" }}>
        {bars.map((b, i) => {
          const g = pr(t, BEATS.young - 0.3 + i * 0.12, 0.35, EASE.back);
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div style={{ width: 80, height: 220 * b.h * g, borderRadius: 12, background: i === 0 ? YELLOW : VIOLET }} />
              <span style={{ ...label(26) }}>{b.label}</span>
            </div>
          );
        })}
      </div>
      <PanelLine t={t} at={BEATS.tired} top={420} icon="😩" text="capek" size={36} />
      <PanelLine t={t} at={BEATS.stress} top={520} icon="😰" text="stres" size={36} />
    </>
  );
};

const TipCards: React.FC = () => {
  const t = useT();
  const from = BEATS.normal - 0.1;
  const to = END("tips");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  const card = (at: number, icon: string, text: string) => (
    <div style={{ ...PANEL, padding: "18px 24px", display: "flex", alignItems: "center", gap: 14, transform: `scale(${pr(t, at, 0.25, EASE.back) * out}) rotate(${wobble(t, at, 5, 0.5)}deg)` }}>
      <span style={{ fontSize: 60 }}>{icon}</span>
      <span style={{ ...label(32) }}>{text}</span>
    </div>
  );
  return (
    <Row top={1420} style={{ gap: 22 }}>
      {card(BEATS.normal, "✅", "normal")}
      {card(BEATS.doctor, "🏥", "sering banget → dokter")}
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  return (
    <>
      <Scrim tint="16,8,28" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      <Glitch />
      <EchoRings />
      <PopWord at={BEATS.ever} until={S("p1") - 0.2} pos={{ x: f.x + 230, y: f.y - 260 }} text="pernah…?" size={70} color={VIOLET} rot={6} />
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
      <PopWord at={BEATS.normal} until={BEATS.doctor - 0.2} pos={{ x: f.x + 250, y: f.y - 140 }} text="👍" size={110} emoji burst={YELLOW} />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim sering déjà vu 🔁", at: BEATS.teamA },
          { label: "tim jarang 🤔", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
