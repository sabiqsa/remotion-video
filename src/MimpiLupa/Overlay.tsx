// Lapisan 2D "mimpi cepat lupa": gelembung mimpi (🦄🏰🍕) di atas kepala → PECAH jadi serpihan saat bangun →
// "???" (hook); panel kiri: 🧠 + meter zat pengingat rendah (p1), 📝 kosong ✗ + 🗄️🔒 (p2), kartu mimpi ditimpa
// 📱⏰🍞 (p3); tips: kartu ✍️ tulis langsung + 📱❌; komen: tim + VS.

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

const LILAC = "#c9b6ff";

/** gelembung mimpi: muncul di frame 0, pecah jadi 10 serpihan saat bangun */
const DreamBubble: React.FC = () => {
  const t = useT();
  if (t > BEATS.wake + 0.6) return null;
  const f = faceScreen(t);
  const cx = Math.min(780, f.x + 160);
  const cy = Math.max(700, f.y - 330);
  if (t < BEATS.wake) {
    const k = pr(t, BEATS.dream, 0.3, EASE.back);
    return (
      <>
        {[0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", left: f.x + 70 + i * 40 - (14 - i * 4), top: f.y - 150 - i * 60, width: 28 - i * 8 + 10, height: 28 - i * 8 + 10, borderRadius: 999, background: "#ffffff", transform: `scale(${k})` }} />
        ))}
        <div style={{ position: "absolute", left: cx - 210, top: cy - 120, width: 420, height: 240, borderRadius: 120, background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${k})`, boxShadow: "0 10px 0 rgba(0,0,0,0.2)" }}>
          {["🦄", "🏰", "🍕"].map((e, i) => (
            <span key={i} style={{ fontSize: 92, display: "inline-block", transform: `scale(${pr(t, BEATS.dream + 0.15 + i * 0.15, 0.2, EASE.back)})` }}>
              {e}
            </span>
          ))}
        </div>
      </>
    );
  }
  const u = pr(t, BEATS.wake, 0.6, EASE.out);
  return (
    <>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx + Math.cos(a) * (60 + 320 * u) - 26,
              top: cy + Math.sin(a) * (40 + 240 * u) - 26,
              width: 52,
              height: 52,
              borderRadius: 14,
              background: i % 3 ? "#ffffff" : LILAC,
              opacity: 1 - u,
              transform: `rotate(${i * 40 + 200 * u}deg)`,
            }}
          />
        );
      })}
    </>
  );
};

const p1View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(32, YELLOW) }}>🌙 pas mimpi…</div>
    <PanelHero t={t} at={S("p1") + 0.2} icon="🧠" top={90} size={120} />
    <PanelMeter t={t} at={BEATS.low - 0.4} dur={0.7} top={290} from={0.75} to={0.1} color={LILAC} text="zat pengingat" />
    <PanelLine t={t} at={BEATS.low} top={430} icon="📉" text="lagi rendah" size={40} color={YELLOW} />
  </>
);

const p2View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center", fontSize: 130, transform: `scale(${pr(t, S("p2") + 0.15, 0.25, EASE.back)})` }}>
      📝
      <span style={{ position: "absolute", left: "52%", top: 20, fontSize: 90, transform: `scale(${pr(t, BEATS.note, 0.2, EASE.back)})`, display: "inline-block" }}>❌</span>
    </div>
    <PanelLine t={t} at={BEATS.note} top={250} text="gak dicatat" size={40} color="#ff6b8b" left={110} />
    <PanelLine t={t} at={BEATS.archive} top={380} icon="🗄️" text="jangka panjang 🔒" size={32} />
  </>
);

/** p3: kartu "mimpi" lalu tiga kartu lain menimpa dari atas */
const p3View = (t: number) => {
  const cards = [
    { icon: "📱", at: BEATS.think },
    { icon: "⏰", at: BEATS.think + 0.25 },
    { icon: "🍞", at: BEATS.think + 0.5 },
  ];
  return (
    <>
      <div style={{ position: "absolute", left: 95, top: 90, width: 260, height: 200, borderRadius: 24, background: LILAC, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90, transform: `scale(${pr(t, S("p3") + 0.15, 0.25, EASE.back)})` }}>🦄</div>
      {cards.map((c, i) => {
        const k = pr(t, c.at, 0.25, EASE.out);
        if (k <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 95 + (i - 1) * 26,
              top: 90 - 260 * (1 - k) + i * 14,
              width: 260,
              height: 200,
              borderRadius: 24,
              background: ["#5ab8ff", "#ffd84d", "#ff8f6b"][i],
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 90,
              transform: `rotate(${(i - 1) * 6}deg)`,
              boxShadow: "0 8px 0 rgba(0,0,0,0.25)",
            }}
          >
            {c.icon}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center" }}>
        <span style={{ ...label(56, YELLOW), display: "inline-block", transform: `scale(${pr(t, BEATS.cover, 0.2, EASE.back)}) rotate(${wobble(t, BEATS.cover, 8, 0.6)}deg)` }}>ketimpa!</span>
      </div>
    </>
  );
};

const TipCards: React.FC = () => {
  const t = useT();
  const from = BEATS.write - 0.1;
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
      {card(BEATS.write, "✍️", "tulis langsung")}
      {card(BEATS.before, "📱", "HP nanti dulu")}
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  return (
    <>
      <Scrim tint="8,10,28" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      <DreamBubble />
      <PopWord at={BEATS.forget} until={S("p1") - 0.2} pos={{ x: f.x - 250, y: f.y - 200 }} text="???" size={110} color={LILAC} rot={-10} />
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
          { label: "tim ingat mimpi 🦄", at: BEATS.teamA },
          { label: "tim langsung lupa 🤷", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
