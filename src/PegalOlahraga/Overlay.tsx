// Lapisan 2D "pegal baru terasa 2 hari": kartu kalender "Senin 💪 → Rabu 😩 H+2" + "krek" (hook); panel kiri:
// serabut otot dengan robekan kecil ✂️ (p1), 🔧 perbaikan + meter bengkak (p2), grafik pegal H0–H3 dengan
// puncak H+1–2 (p3); tips: kartu 🚶 gerak ringan & 📈 naik pelan; komen: tim + VS.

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

const RED = "#ff5d6c";

/** kartu kalender: Senin (olahraga) → dibalik ke Rabu (pegal) */
const Calendar: React.FC = () => {
  const t = useT();
  if (t > S("p1")) return null;
  const k = pr(t, BEATS.cal, 0.25, EASE.back) * (1 - pr(t, S("p1") - 0.2, 0.2, EASE.in));
  const flip = pr(t, BEATS.stuck - 0.35, 0.3, EASE.inOut);
  const back = flip > 0.5;
  return (
    <div style={{ position: "absolute", right: 150, top: 640, transform: `scale(${k}) rotateY(${back ? (1 - flip) * 180 : flip * 180}deg) rotate(6deg)`, ...PANEL, background: "#ffffff", padding: 0, width: 220, overflow: "hidden" }}>
      <div style={{ background: RED, ...label(30), textAlign: "center", padding: "6px 0" }}>{back ? "rabu (H+2)" : "senin"}</div>
      <div style={{ textAlign: "center", fontSize: 90, padding: "8px 0" }}>{back ? "😩" : "💪"}</div>
    </div>
  );
};

const p1View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(32, YELLOW) }}>💪 serabut otot</div>
    <svg width={450} height={300} style={{ position: "absolute", left: 0, top: 100 }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const tear = i % 2 === 1 ? pr(t, BEATS.tear + i * 0.08, 0.25, EASE.back) : 0;
        const y = 40 + i * 50;
        return (
          <g key={i}>
            <line x1={40} y1={y} x2={200 - tear * 12} y2={y} stroke="#ff8f8f" strokeWidth={22} strokeLinecap="round" />
            <line x1={230 + tear * 12} y1={y} x2={410} y2={y} stroke="#ff8f8f" strokeWidth={22} strokeLinecap="round" />
            {tear === 0 && <line x1={195} y1={y} x2={235} y2={y} stroke="#ff8f8f" strokeWidth={22} />}
          </g>
        );
      })}
    </svg>
    <PanelLine t={t} at={BEATS.tear} top={420} icon="✂️" text="robekan kecil" size={38} color={RED} />
  </>
);

const p2View = (t: number) => (
  <>
    <PanelHero t={t} at={BEATS.fix} icon="🔧" top={50} size={120} />
    <PanelLine t={t} at={BEATS.fix + 0.2} top={240} text="tubuh memperbaiki" size={34} color="#7ef0c8" left={60} />
    <PanelMeter t={t} at={BEATS.swell} dur={0.6} top={360} from={0.1} to={0.7} color={RED} text="bengkak kecil 🎈" />
  </>
);

/** p3: kurva pegal per hari, puncak di H+1–2 */
const p3View = (t: number) => {
  const draw = pr(t, S("p3") + 0.2, BEATS.peak - S("p3"), (v) => v);
  const vals = [0.1, 0.55, 0.95, 0.85, 0.35];
  const pts = vals.map((v, i) => `${50 + i * 90},${330 - v * 230}`);
  const shown = pts.slice(0, Math.max(2, Math.round(vals.length * draw)));
  const peak = pr(t, BEATS.peak, 0.25, EASE.back);
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(32, YELLOW) }}>😩 rasa pegal</div>
      <svg width={450} height={420} style={{ position: "absolute", left: 0, top: 40 }}>
        <rect x={140} y={70} width={170} height={270} rx={14} fill="rgba(255,93,108,0.18)" opacity={peak} />
        <polyline points={shown.join(" ")} fill="none" stroke={RED} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        {["H0", "H1", "H2", "H3", "H4"].map((d, i) => (
          <text key={d} x={50 + i * 90} y={380} fill="#c7c7d9" fontSize={26} fontWeight={800} textAnchor="middle" fontFamily="Helvetica">
            {d}
          </text>
        ))}
      </svg>
      <div style={{ position: "absolute", left: 160, top: 70, ...label(32, RED), transform: `scale(${peak})` }}>puncak!</div>
      <PanelLine t={t} at={BEATS.sore} top={470} icon="💆" text="baru pegal" size={36} color={YELLOW} />
    </>
  );
};

const TipCards: React.FC = () => {
  const t = useT();
  const from = BEATS.light - 0.1;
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
      {card(BEATS.light, "🚶", "gerak ringan")}
      {card(BEATS.slow, "📈", "naik pelan")}
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  return (
    <>
      <Scrim tint="24,12,10" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      <Calendar />
      <PopWord at={BEATS.stuck} until={S("p1") - 0.2} pos={{ x: f.x - 260, y: f.y - 60 }} text="krek" size={70} color="#ffffff" rot={-10} />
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
          { label: "tim rajin olahraga 💪", at: BEATS.teamA },
          { label: "tim rebahan 🛋️", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
