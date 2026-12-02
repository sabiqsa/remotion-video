// Lapisan 2D "kaget kayak jatuh pas mau tidur": Z kantuk pop satu-satu lalu pecah saat tersentak + garis jatuh
// + "!!"; panel kiri: otot tegang → rileks + "jatuh!?" (p1), 🧠 → ⚡ → 🦵 SENTAK → aman (p2), 3 pemicu + meter
// (p3); tips: 2 kartu (kopi sore ❌, jam tidur sama) + 👍; komen: tim + VS. Gerak terikat ketukan.
// Penanya (q1 Mei, q2 Joko): grade dracin + balon dialog per kata + kartu nama merah-emas.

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
  word,
  YELLOW,
} from "../brand/short/overlay";
import { EASE } from "../lib/motion";
import { ASK_SNAP } from "../brand/short/askers";
import { BEATS, DRACIN } from "./beats";
import { faceScreen } from "./Scene3D";
import { END, S, SCENES } from "./script";

const BLUE = "#8fb0ff";

/* ------------------------------ hook ------------------------------ */

/** Z kantuk pop satu-satu di atas kepala, lalu terlempar saat tersentak */
const Zzz: React.FC = () => {
  const t = useT();
  if (t > BEATS.jolt + 0.5) return null;
  const f = faceScreen(t);
  const blast = pr(t, BEATS.jolt, 0.4, EASE.out);
  return (
    <>
      {BEATS.z.map((at, i) => {
        const k = pr(t, at, 0.2, EASE.back) * (1 - blast);
        if (k <= 0) return null;
        const x = f.x + 120 + i * 70 + blast * (i - 1) * 260;
        const y = f.y - 200 - i * 80 - blast * 200;
        return <div key={i} style={{ left: x, top: y, ...word(k, 70 + i * 16, "#ffffff"), rotate: `${-10 + wobble(t, at, 8, 0.5)}deg` }}>Z</div>;
      })}
    </>
  );
};

/** garis kecepatan vertikal (sensasi jatuh) sesaat setelah tersentak */
const FallLines: React.FC = () => {
  const t = useT();
  const u = pr(t, BEATS.jolt - 0.1, 0.5, (v) => v);
  if (u <= 0 || u >= 1) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.sin(u * Math.PI) * 0.6 }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const x = 60 + i * 88 + ((i * 29) % 30);
        const len = 260 + ((i * 53) % 3) * 120;
        const y = -len + u * (1920 + len) * (0.8 + (i % 3) * 0.15);
        return <rect key={i} x={x} y={y} width={i % 3 ? 6 : 10} height={len} rx={3} fill="#ffffff" />;
      })}
    </svg>
  );
};

/* ------------------------------ panel ------------------------------ */

const p1View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW) }}>😴 setengah sadar…</div>
    <PanelHero t={t} at={S("p1") + 0.2} icon={t < BEATS.relax ? "💪" : "🫠"} top={100} size={140} />
    <PanelMeter t={t} at={BEATS.relax} dur={0.6} top={300} from={0.95} to={0.12} color={BLUE} text="otot tegang → rileks" />
    <PanelLine t={t} at={BEATS.fall} top={470} icon="🧠" text="jatuh!? ⬇️" size={42} color="#ff6b8b" />
  </>
);

const p2View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW) }}>⚡ refleks</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
      {[
        { icon: "🧠", at: BEATS.reflex - 0.2 },
        { icon: "⚡", at: BEATS.reflex },
        { icon: "🦵", at: BEATS.jerk },
      ].map((s, i) => (
        <span key={i} style={{ fontSize: 110, display: "inline-block", transform: `scale(${pr(t, s.at, 0.25, EASE.back)}) rotate(${wobble(t, s.at, 10, 0.5)}deg)` }}>
          {s.icon}
        </span>
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center" }}>
      <span style={{ ...label(70, YELLOW), display: "inline-block", transform: `scale(${pr(t, BEATS.jerk, 0.2, EASE.back)}) rotate(-6deg)` }}>SENTAK!</span>
    </div>
    <PanelLine t={t} at={BEATS.safe} top={480} icon="✅" text="gak jatuh beneran" size={34} color="#7ef0c8" />
  </>
);

const p3View = (t: number) => (
  <>
    <PanelLine t={t} at={BEATS.tired} top={40} icon="😩" text="capek" size={42} />
    <PanelLine t={t} at={BEATS.stress} top={160} icon="😰" text="stres" size={42} />
    <PanelLine t={t} at={BEATS.coffee} top={280} icon="☕" text="kafein" size={42} />
    <PanelMeter t={t} at={BEATS.often} dur={0.7} top={430} from={0.2} to={0.95} color="#ff6b8b" text="makin sering kaget 📈" />
  </>
);

/* ------------------------------ tips ------------------------------ */

const TipCards: React.FC = () => {
  const t = useT();
  const from = BEATS.noCoffee - 0.1;
  const to = END("tips");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  const card = (at: number, icon: string, text: string, strike?: boolean) => (
    <div style={{ ...PANEL, padding: "18px 24px", display: "flex", alignItems: "center", gap: 14, transform: `scale(${pr(t, at, 0.25, EASE.back) * out}) rotate(${wobble(t, at, 5, 0.5)}deg)` }}>
      <span style={{ fontSize: 64, position: "relative" }}>
        {icon}
        {strike && <span style={{ position: "absolute", left: -6, top: -10, fontSize: 80 }}>❌</span>}
      </span>
      <span style={{ ...label(34) }}>{text}</span>
    </div>
  );
  return (
    <Row top={1420} style={{ gap: 24 }}>
      {card(BEATS.noCoffee, "☕", "kopi sore", true)}
      {card(BEATS.sameTime, "🕙", "jam tidur sama")}
    </Row>
  );
};

/* ------------------------------ rangkai ------------------------------ */

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  return (
    <>
      <Scrim tint="6,8,24" />
      <Vignette />
      <DracinLayer
        dracin={DRACIN}
        hookEnd={S("q1")}
        komen={{ start: S("komen"), end: END("komen") }}
      />
      <Flash at={BEATS.jolt} color="#ffffff" amount={0.45} />
      <FallLines />
      <Zzz />
      <PopWord at={BEATS.jolt + 0.05} until={S("q1") - 0.2} pos={{ x: f.x + 250, y: f.y - 230 }} text="!!" size={150} color="#ff5d73" rot={10} />
      <InfoPanel
        from={S("p1") + 0.15}
        to={END("p2")}
        views={[
          { from: S("p1"), render: p1View },
          { from: S("p2"), render: p2View },
        ]}
      />
      <InfoPanel from={S("p3") + 0.15} to={END("p3")} views={[{ from: S("p3"), render: p3View }]} />
      <PopWord at={BEATS.jerk} until={BEATS.jerk + 0.7} pos={{ x: f.x + 220, y: f.y - 200 }} text="⚡" size={120} emoji />
      <TipCards />
      <PopWord at={BEATS.normal} until={END("tips") - 0.1} pos={{ x: f.x + 260, y: f.y - 120 }} text="👍" size={120} emoji burst={YELLOW} />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim sering kaget 😳", at: BEATS.teamA },
          { label: "tim gak pernah 😴", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
