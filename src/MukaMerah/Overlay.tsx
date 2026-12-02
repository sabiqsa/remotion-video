// Lapisan 2D "muka merah pas malu": gelembung "ciee~ 😏" dari samping, rona merah di wajah (radial, naik dari
// bawah) + garis malu "///" (hook); panel kiri: 😳 → 💉 adrenalin + ❤️ berdebar (p1), pembuluh melebar & darah
// mengalir sekali (p2), lapisan kulit tipis + banyak pembuluh → 👀 (p3); tips: kartu 😊 jujur; komen: tim + VS.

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
import { blushAt, faceScreen, heartAt } from "./Scene3D";
import { END, S, SCENES } from "./script";

const PINK = "#ff5d7a";

/** rona merah di wajah (sepanjang video selama blush), sapuan naik dari bawah saat muncul */
const FaceBlush: React.FC = () => {
  const t = useT();
  const b = blushAt(t);
  if (b <= 0.02 || t > END("komen")) return null;
  const f = faceScreen(t);
  const rise = pr(t, BEATS.red - 0.2, 0.6, EASE.out);
  const r = 230;
  return (
    <div
      style={{
        position: "absolute",
        left: f.x - r,
        top: f.y - r * 0.8,
        width: r * 2,
        height: r * 1.7,
        borderRadius: "50%",
        background: `radial-gradient(ellipse at 50% ${100 - rise * 45}%, rgba(255,40,70,${0.55 * b}) 0%, rgba(255,40,70,${0.25 * b}) 45%, rgba(255,40,70,0) 70%)`,
        mixBlendMode: "multiply",
      }}
    />
  );
};

/** garis malu "///" di kedua pipi */
const ShyLines: React.FC = () => {
  const t = useT();
  const k = pr(t, BEATS.shy, 0.2, EASE.back) * (1 - pr(t, S("p1") + 0.2, 0.2));
  if (k <= 0) return null;
  const f = faceScreen(t);
  return (
    <>
      {([-1, 1] as const).map((s) => (
        <div key={s} style={{ position: "absolute", left: f.x + s * 280, top: f.y - 40, transform: `translate(-50%, -50%) scale(${k})`, ...label(64, PINK) }}>
          ///
        </div>
      ))}
    </>
  );
};

/** gelembung "ciee~" dari kanan */
const Tease: React.FC = () => {
  const t = useT();
  if (t > BEATS.shy + 0.5) return null;
  const k = pr(t, BEATS.ciee, 0.25, EASE.back) * (1 - pr(t, BEATS.shy + 0.2, 0.25, EASE.in));
  return (
    <div style={{ position: "absolute", right: 150, top: 640, transform: `scale(${k}) rotate(${6 + wobble(t, BEATS.ciee, 6, 0.6)}deg)`, transformOrigin: "100% 50%", ...PANEL, background: "#ffffff", padding: "14px 26px" }}>
      <span style={{ ...label(52, "#111") }}>ciee~ 😏</span>
    </div>
  );
};

const p1View = (t: number) => (
  <>
    <PanelHero t={t} at={S("p1") + 0.15} icon="😳" top={40} size={110} />
    <PanelLine t={t} at={BEATS.adren} top={210} icon="💉" text="adrenalin" size={42} color={YELLOW} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 370, textAlign: "center", fontSize: 120, transform: `scale(${pr(t, BEATS.adren + 0.3, 0.2, EASE.back) * (1 + heartAt(t) * 0.18)})` }}>❤️</div>
  </>
);

/** p2: pembuluh darah (dua garis) melebar + 6 titik darah mengalir sekali */
const p2View = (t: number) => {
  const w = pr(t, BEATS.widen, 0.5, EASE.out);
  const gap = 30 + 60 * w;
  const flow = pr(t, BEATS.flow, 1.0, (v) => v);
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(32, YELLOW) }}>🩸 pembuluh darah wajah</div>
      <svg width={450} height={300} style={{ position: "absolute", left: 0, top: 110 }}>
        <line x1={30} y1={150 - gap} x2={420} y2={150 - gap} stroke={PINK} strokeWidth={10} strokeLinecap="round" />
        <line x1={30} y1={150 + gap} x2={420} y2={150 + gap} stroke={PINK} strokeWidth={10} strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const u = flow * 1.4 - i * 0.12;
          if (u <= 0 || u >= 1) return null;
          return <circle key={i} cx={30 + u * 390} cy={150 + ((i % 3) - 1) * gap * 0.5} r={14} fill="#e5484d" />;
        })}
      </svg>
      <PanelLine t={t} at={BEATS.widen} top={440} icon="↕️" text="melebar" size={40} color={PINK} />
    </>
  );
};

const p3View = (t: number) => {
  const thin = pr(t, BEATS.thin, 0.3, EASE.back);
  const many = pr(t, BEATS.many, 0.5, EASE.out);
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(32, YELLOW) }}>🔬 kulit pipi</div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 110, height: 26, borderRadius: 8, background: "#f2c09b", transform: `scaleX(${thin})`, transformOrigin: "0% 50%" }} />
      <div style={{ position: "absolute", left: 30, top: 145, ...label(26, "#c7c7d9"), opacity: thin }}>↑ tipis</div>
      <svg width={450} height={200} style={{ position: "absolute", left: 0, top: 200 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${30 + i * 70} 20 q 30 60 0 120 q -20 40 10 60`} stroke={PINK} strokeWidth={8} fill="none" opacity={Math.min(1, many * 6 - i)} strokeLinecap="round" />
        ))}
      </svg>
      <PanelLine t={t} at={BEATS.seen} top={440} icon="👀" text="merahnya kelihatan" size={34} color={YELLOW} />
    </>
  );
};

const HonestCard: React.FC = () => {
  const t = useT();
  const from = BEATS.honest - 0.1;
  const to = END("tips");
  if (t < from || t > to) return null;
  const k = pr(t, BEATS.honest, 0.25, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  return (
    <Row top={1420} style={{ transform: `scale(${k})` }}>
      <div style={{ ...PANEL, padding: "18px 28px", display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontSize: 60 }}>😊</span>
        <span style={{ ...label(36) }}>malah dinilai</span>
        <span style={{ ...label(36, YELLOW) }}>lebih jujur</span>
      </div>
    </Row>
  );
};

export const Overlay: React.FC = () => {
  const t = useT();
  const f = faceScreen(t);
  return (
    <>
      <FaceBlush />
      <Scrim tint="24,10,18" />
      <Vignette />
      <DracinLayer dracin={DRACIN} hookEnd={S("q1")} komen={{ start: S("komen"), end: END("komen") }} />
      <Tease />
      <ShyLines />
      <InfoPanel
        from={S("p1") + 0.15}
        to={END("p3")}
        views={[
          { from: S("p1"), render: p1View },
          { from: S("p2"), render: p2View },
          { from: S("p3"), render: p3View },
        ]}
      />
      <HonestCard />
      <PopWord at={BEATS.honest + 0.1} until={END("tips") - 0.1} pos={{ x: f.x + 250, y: f.y - 150 }} text="👍" size={110} emoji burst={YELLOW} />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim gampang merah 😳", at: BEATS.teamA },
          { label: "tim muka datar 😐", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} snap={ASK_SNAP} />
    </>
  );
};
