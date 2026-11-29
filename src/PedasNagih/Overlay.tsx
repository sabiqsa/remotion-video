// Lapisan 2D "kenapa makanan pedas bikin nagih?": sinematik (scrim, vignette, macro, whip) dan komedi/interaktif:
// "HAAAH! 🔥" + api simetris di kedua sisi mulut sejak frame 0, "LEVEL 5 🔥"; panel alarm (🌶️ → 👅 → 🚨 PANAS! ×3 →
// termometer → stempel "aslinya 36°C"); panel endorfin (😖 → 🧠 "+endorfin" → meter lega); roller coaster mini
// (naik → meluncur, "aman ✓", "wheee!"); air ✗ vs susu ✓; 2 tombol komen. Gerak terikat ketukan, lalu berhenti.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { DracinLook, DracinPetals, DracinStamp, DracinVs } from "../brand/Dracin";
import { BEATS, DRACIN } from "./beats";
import { macroAt, mouthScreen } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const CYAN = "#59c9ff";
/** goyang teredam setelah `at` (satu aksi, berhenti sendiri) */
const wobble = (t: number, at: number, amp = 1, dur = 0.6) => {
  const d = t - at;
  if (d < 0 || d > dur) return 0;
  return amp * Math.sin(d * 28) * (1 - d / dur) ** 2;
};

const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const pillStyle: React.CSSProperties = {
  fontFamily: FONT,
  fontWeight: 800,
  color: INK,
  borderRadius: 999,
  boxShadow: "0 7px 0 rgba(0,0,0,0.3)",
  whiteSpace: "nowrap",
};

/** wadah area aman lebar penuh (kiri 80, kanan 140) pada `top` */
const Row: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", left: 80, right: 140, top, display: "flex", justifyContent: "center", ...style }}>{children}</div>
);

const PANEL: React.CSSProperties = {
  background: "rgba(16,12,34,0.95)",
  border: "3px solid rgba(255,255,255,0.18)",
  borderRadius: 30,
  padding: "22px 26px",
  boxShadow: "0 10px 0 rgba(0,0,0,0.25)",
};
const CORNER = BRAND_TAG_CORNER;

const word = (k: number, size: number, color = YELLOW): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 900,
  fontSize: size,
  color,
  WebkitTextStroke: `8px ${INK}`,
  paintOrder: "stroke",
  whiteSpace: "nowrap",
  transform: `translate(-50%, -50%) scale(${k})`,
});
const label = (size: number, color = "#ffffff"): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap" });

/* ------------------------------ sinematik ------------------------------ */

const Scrim: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: 1100,
      background: "linear-gradient(180deg, rgba(10,6,26,0.65) 0%, rgba(10,6,26,0.45) 55%, rgba(10,6,26,0) 100%)",
    }}
  />
);

const Letterbox: React.FC = () => {
  const t = useT();
  const k = macroAt(t) * 0.75;
  if (k <= 0.001) return null;
  const h = 200 * k;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h, background: "#000" }} />
      <BrandTag style={{ position: "absolute", left: 0, right: 0, bottom: h / 2 - 16, textAlign: "center", opacity: Math.min(1, k * 1.6), color: "rgba(255,255,255,0.8)" }} />
    </>
  );
};

const Vignette: React.FC = () => {
  const t = useT();
  const k = 0.3 + 0.25 * macroAt(t);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(ellipse 70% 55% at 50% 52%, rgba(0,0,0,0) 40%, rgba(6,2,16,${Math.min(0.92, k)}) 100%)`,
      }}
    />
  );
};

const FakeDof: React.FC = () => {
  const t = useT();
  const m = macroAt(t);
  if (m <= 0.02) return null;
  const mask = "radial-gradient(circle at 50% 60%, rgba(0,0,0,0) 26%, rgba(0,0,0,1) 58%)";
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backdropFilter: `blur(${10 * m}px)`,
        WebkitBackdropFilter: `blur(${10 * m}px)`,
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
    />
  );
};

/* ------------------------------ kursor tap ------------------------------ */

const HAND = [
  "....##......",
  "...#WW#.....",
  "...#WW#.....",
  "...#WW#.....",
  "...#WW###...",
  "...#WW#WW##.",
  ".###WW#WW#W#",
  "#WW#WWWWWWW#",
  "#WWWWWWWWWW#",
  ".#WWWWWWWWW#",
  "..#WWWWWWW#.",
  "..#WWWWWWW#.",
  "...#WWWWW#..",
  "...#######..",
];

type Key = { t: number; x: number; y: number };
const TapCursor: React.FC<{ keys: Key[]; taps: number[]; from: number; to: number }> = ({ keys, taps, from, to }) => {
  const t = useT();
  if (t < from || t > to) return null;
  let x = keys[0].x;
  let y = keys[0].y;
  for (const k of keys.slice(1)) {
    const p = pr(t, k.t - 0.25, 0.25, EASE.inOut);
    x += (k.x - x) * p;
    y += (k.y - y) * p;
  }
  const enter = pr(t, from, 0.25, EASE.out);
  const exit = pr(t, to - 0.2, 0.2, EASE.in);
  const press = taps.some((a) => t >= a - 0.04 && t < a + 0.1) ? 0.85 : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 14,
        top: y + 220 * (1 - enter) + 300 * exit,
        transform: `scale(${press})`,
        transformOrigin: "30% 5%",
        filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.35))",
      }}
    >
      <svg width={12 * 7} height={14 * 7} style={{ display: "block", shapeRendering: "crispEdges" }}>
        {HAND.flatMap((row, yy) =>
          row.split("").map((c, xx) =>
            c === "#" || c === "W" ? (
              <rect key={`${xx}-${yy}`} x={xx * 7} y={yy * 7} width={7} height={7} fill={c === "#" ? "#111111" : "#ffffff"} />
            ) : null,
          ),
        )}
      </svg>
    </div>
  );
};

const TapRing: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const t = useT();
  if (t < at || t > at + 0.45) return null;
  const u = pr(t, at, 0.45);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 70 * u,
        top: y - 70 * u,
        width: 140 * u,
        height: 140 * u,
        borderRadius: 999,
        border: `6px solid ${YELLOW}`,
        opacity: 1 - u,
      }}
    />
  );
};

/* ------------------------------ hook: HAAAH ------------------------------ */

/** "HAAAH! 🔥" dari mulut sejak frame 0, lalu "LEVEL 5 🔥" saat nekat suap lagi */
const HookWords: React.FC = () => {
  const t = useT();
  if (t > S("p1") + 0.1) return null;
  const m = mouthScreen(t);
  const a = 1 - pr(t, BEATS.steam + 0.3, 0.2, EASE.in);
  return (
    <>
      {a > 0 && (
        <div style={{ position: "absolute", left: Math.max(260, Math.min(820, m.x)), top: Math.min(1450, m.y + 150), ...word(a * (1 + 0.08 * Math.sin(Math.PI * pr(t, 0, 0.3, (v) => v))), 96, "#ff5a3a"), rotate: `${wobble(t, 0, 6, 0.6)}deg` }}>
          HAAAH! 🔥
        </div>
      )}
    </>
  );
};

/** api kecil di kedua sisi mulut (simetris) saat HAAAH */
const Flames: React.FC = () => {
  const t = useT();
  const k = Math.max(1 - pr(t, BEATS.steam + 0.2, 0.25, EASE.in), pr(t, BEATS.again + 0.35, 0.2, EASE.back) * (1 - pr(t, S("p1") - 0.2, 0.15)));
  if (k <= 0 || t > S("p1")) return null;
  const m = mouthScreen(t);
  return (
    <>
      {([-1, 1] as const).map((side) => (
        <div key={side} style={{ position: "absolute", left: m.x + side * 150, top: m.y, fontSize: 90, transform: `translate(-50%, -50%) scale(${k}) rotate(${side * 20}deg)` }}>
          🔥
        </div>
      ))}
    </>
  );
};

/* ------------------------------ panel p1–p3 & tips ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 640 };

/** p1: 🌶️ kapsaisin → 👅 sensor → 🚨 PANAS! ×3 → termometer → stempel "aslinya 36°C" */
const Alarm: React.FC<{ t: number }> = ({ t }) => {
  const chili = pr(t, BEATS.chili, 0.25, EASE.back);
  const sensor = pr(t, BEATS.sensor, 0.25, EASE.back);
  const flashes = [0, 0.3, 0.6].map((d) => t >= BEATS.alarm + d && t < BEATS.alarm + d + 0.15);
  const on = flashes.some(Boolean);
  const alarm = pr(t, BEATS.alarm, 0.2, EASE.back);
  const temp = pr(t, BEATS.alarm, BEATS.burn - BEATS.alarm + 0.3, EASE.out);
  const real = pr(t, BEATS.real, 0.2, EASE.in);
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 40, display: "flex", alignItems: "center", gap: 14, transform: `scale(${chili})`, transformOrigin: "0% 50%" }}>
        <span style={{ fontSize: 70 }}>🌶️</span>
        <span style={{ ...label(30) }}>kapsaisin</span>
      </div>
      <div style={{ position: "absolute", left: 30, top: 150, display: "flex", alignItems: "center", gap: 14, transform: `scale(${sensor})`, transformOrigin: "0% 50%" }}>
        <span style={{ fontSize: 70 }}>👅</span>
        <span style={{ ...label(30) }}>sensor panas nyala</span>
      </div>
      <div style={{ position: "absolute", left: 30, top: 265, padding: "10px 20px", borderRadius: 18, background: on ? "#ff3b30" : "rgba(255,59,48,0.25)", border: "4px solid #ff3b30", ...label(46), transform: `scale(${alarm}) rotate(${wobble(t, BEATS.alarm, 5, 0.9)}deg)`, transformOrigin: "0% 50%" }}>
        🚨 PANAS!
      </div>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <rect x={340} y={60} width={46} height={300} rx={23} fill="rgba(255,255,255,0.15)" stroke="#ffffff" strokeWidth={5} />
        <rect x={350} y={70 + 280 * (1 - (0.3 + 0.7 * temp))} width={26} height={280 * (0.3 + 0.7 * temp)} rx={13} fill="#ff4d2e" />
        <circle cx={363} cy={378} r={38} fill="#ff4d2e" stroke="#ffffff" strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", left: 330, top: 10, fontSize: 52, transform: `scale(${pr(t, BEATS.burn, 0.2, EASE.back)})` }}>🔥</div>
      {real > 0 && (
        <div style={{ position: "absolute", left: 40, top: 450, border: `6px solid ${CYAN}`, borderRadius: 18, padding: "6px 18px", ...label(44, CYAN), background: "rgba(16,12,34,0.95)", transform: `scale(${2 - real}) rotate(-8deg)`, opacity: real }}>
          aslinya 36°C 😅
        </div>
      )}
    </>
  );
};

/** p2: 😖 sakit → 🧠 kirim endorfin ("+endorfin" pop) → meter lega → 😌 */
const Endorfin: React.FC<{ t: number }> = ({ t }) => {
  const pain = pr(t, BEATS.pain, 0.25, EASE.back);
  const brain = pr(t, BEATS.endo - 0.1, 0.25, EASE.back);
  const fill = pr(t, BEATS.endo, 0.9, EASE.out);
  const relief = pr(t, BEATS.relief, 0.25, EASE.back);
  const glow = brain > 0 ? 0.5 + 0.5 * Math.sin(Math.PI * pr(t, BEATS.endo, 0.7, (v) => v)) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 40, display: "flex", alignItems: "center", gap: 14, transform: `scale(${pain}) rotate(${wobble(t, BEATS.pain, 6, 0.5)}deg)`, transformOrigin: "0% 50%" }}>
        <span style={{ fontSize: 76 }}>😖</span>
        <span style={{ ...label(34, "#ff6b6b") }}>sakit!</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 140, textAlign: "center", fontSize: 140, transform: `scale(${brain})` }}>
        <span style={{ display: "inline-block", borderRadius: 999, boxShadow: `0 0 ${70 * glow}px ${26 * glow}px rgba(255,212,0,0.75)` }}>🧠</span>
      </div>
      {[0, 1, 2, 3].map((i) => {
        const k = pr(t, BEATS.endo + i * 0.12, 0.25, EASE.back) * (1 - pr(t, BEATS.endo + 0.9 + i * 0.1, 0.25, EASE.in));
        if (k <= 0) return null;
        const pos = [[24, 150], [270, 140], [20, 300], [270, 300]][i];
        return (
          <div key={i} style={{ position: "absolute", left: pos[0], top: pos[1], ...label(28, YELLOW), transform: `scale(${k})`, background: "rgba(255,212,0,0.15)", borderRadius: 14, padding: "4px 10px" }}>
            +endorfin
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 30, right: 30, top: 380 }}>
        <div style={{ ...label(32) }}>meter lega</div>
        <div style={{ marginTop: 14, height: 46, borderRadius: 23, background: "rgba(255,255,255,0.15)" }}>
          <div style={{ width: `${10 + 88 * fill}%`, height: "100%", borderRadius: 23, background: `linear-gradient(90deg, #ff5a3a, ${YELLOW})` }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", ...label(40, YELLOW), transform: `scale(${relief})` }}>
        ahh… lega 😌
      </div>
    </>
  );
};

/** p3: roller coaster mini — kereta naik pelan lalu meluncur, lencana "aman ✓" */
const COASTER = "M30 470 C 110 470, 140 160, 220 120 C 300 160, 300 470, 400 470";
const Coaster: React.FC<{ t: number }> = ({ t }) => {
  const up = pr(t, BEATS.climb, BEATS.safe - BEATS.climb, EASE.inOut) * 0.5;
  const down = pr(t, BEATS.wheee - 0.15, 0.5, EASE.in) * 0.5;
  const u = up + down;
  const path = React.useMemo(() => {
    if (typeof document === "undefined") return null;
    const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
    el.setAttribute("d", COASTER);
    return el;
  }, []);
  const len = path ? path.getTotalLength() : 1;
  const pt = path ? path.getPointAtLength(len * u) : { x: 30, y: 470 };
  const safe = pr(t, BEATS.safe, 0.25, EASE.back);
  const wheee = pr(t, BEATS.wheee, 0.2, EASE.back);
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <path d={COASTER} stroke="#ffffff" strokeWidth={8} fill="none" strokeLinecap="round" />
        {[80, 150, 220, 290, 360].map((x) => (
          <line key={x} x1={x} y1={560} x2={x} y2={x === 220 ? 125 : 330} stroke="rgba(255,255,255,0.25)" strokeWidth={5} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: pt.x - 34, top: pt.y - 60, fontSize: 60 }}>🛒</div>
      <div style={{ position: "absolute", left: 24, top: 36, padding: "8px 16px", borderRadius: 16, background: "#2fd27a", ...label(36, INK), transform: `scale(${safe})`, transformOrigin: "0% 50%" }}>
        aman ✓
      </div>
      <div style={{ position: "absolute", right: 24, top: 40, ...label(44, YELLOW), transform: `scale(${wheee}) rotate(${wobble(t, BEATS.wheee, 8, 0.6)}deg)`, transformOrigin: "100% 50%" }}>
        wheee!
      </div>
    </>
  );
};

/** tips: 💧 air putih ✗ vs 🥛 susu ✓ */
const Drinks: React.FC<{ t: number }> = ({ t }) => {
  const w = pr(t, BEATS.water - 0.1, 0.25, EASE.back);
  const x = pr(t, BEATS.water, 0.2, EASE.back);
  const m = pr(t, BEATS.milk - 0.1, 0.25, EASE.back);
  const ok = pr(t, BEATS.milk, 0.2, EASE.back);
  const card = (k: number, top: number, emoji: string, text: string, mark: string, mk: number, color: string, at: number) => (
    <div style={{ position: "absolute", left: 30, right: 30, top, height: 220, borderRadius: 24, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 20, padding: "0 24px", transform: `scale(${k}) rotate(${wobble(t, at, 4, 0.5)}deg)` }}>
      <span style={{ fontSize: 100 }}>{emoji}</span>
      <span style={{ ...label(36) }}>{text}</span>
      <span style={{ position: "absolute", right: 20, top: 40, fontSize: 110, fontWeight: 900, fontFamily: FONT, color, transform: `scale(${mk})` }}>{mark}</span>
    </div>
  );
  return (
    <>
      {card(w, 60, "💧", "air putih", "✗", x, "#ff3b30", BEATS.water)}
      {card(m, 330, "🥛", "susu", "✓", ok, "#2fd27a", BEATS.milk)}
    </>
  );
};

const InfoPanel: React.FC = () => {
  const t = useT();
  const from = S("p1") + 0.15;
  const to = END("tips");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const view = t < S("p2") ? "alarm" : t < S("p3") ? "endo" : t < S("tips") ? "coaster" : "drinks";
  const flip = [S("p2"), S("p3"), S("tips")].reduce((m, a) => m + Math.sin(Math.PI * pr(t, a, 0.25, (v) => v)), 0);
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, overflow: "hidden", transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {view === "alarm" && <Alarm t={t} />}
      {view === "endo" && <Endorfin t={t} />}
      {view === "coaster" && <Coaster t={t} />}
      {view === "drinks" && <Drinks t={t} />}
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
  );
};

const WhipCuts: React.FC = () => {
  const t = useT();
  const s = SCENES.slice(1).find((sc) => t >= sc.start - 0.08 && t < sc.start + 0.2);
  if (!s) return null;
  const u = pr(t, s.start - 0.08, 0.28, (v) => v);
  const dir = SCENES.indexOf(s) % 2 ? 1 : -1;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.sin(u * Math.PI) * 0.55 }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const y = 560 + i * 90 + ((i * 37) % 40);
        const len = 300 + ((i * 71) % 4) * 120;
        const x = dir > 0 ? -len + u * (1080 + len * 2) : 1080 + len - u * (1080 + len * 2);
        return <rect key={i} x={x} y={y} width={len} height={i % 3 ? 6 : 12} rx={4} fill="#ffffff" />;
      })}
    </svg>
  );
};

/* --------------------------------- komen --------------------------------- */

const TEAM_TOP = 1240;
const TEAMS = [
  { label: "tim level 5 🔥", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim gak kuat pedas 😵", at: () => BEATS.teamB, bg: YELLOW },
];
const teamPos = (i: number) => ({ x: 720, y: TEAM_TOP + i * 120 + 70 });

const Teams: React.FC = () => {
  const t = useT();
  const from = S("komen") + 0.25;
  const to = END("komen");
  if (t < from) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  return (
    <Row top={TEAM_TOP} style={{ flexDirection: "column", alignItems: "center", gap: 22, opacity: out }}>
      {TEAMS.flatMap((tm, i) => {
        const k = pr(t, from + i * 0.1, 0.3, EASE.back);
        const hit = t >= tm.at();
        const pop = hit ? 1 + 0.12 * (1 - pr(t, tm.at(), 0.3)) : 1;
        const pill = (
          <div
            key={i}
            style={{ ...pillStyle, borderRadius: 26, fontSize: 42, padding: "18px 34px", background: tm.bg, border: `5px solid ${INK}`, transform: `scale(${k * pop}) rotate(${wobble(t, tm.at(), 5, 0.5)}deg)` }}
          >
            {tm.label} {hit ? "+1" : ""}
          </div>
        );
        return i === 0 ? [pill, <DracinVs key="vs" t={t} at={DRACIN.vs} size={84} />] : [pill];
      })}
      <BrandTag />
    </Row>
  );
};

/* ------------------------------ rangkai ------------------------------ */

const DracinLayer: React.FC = () => {
  const t = useT();
  return (
    <>
      {/* mode dracin: hook (instan sejak frame 0) & konfrontasi komen */}
      <DracinLook t={t} from={0} to={S("p1") - 0.15} />
      <DracinLook t={t} from={S("komen")} to={END("komen") - 0.15} />
      <DracinPetals t={t} from={0} />
      <DracinPetals t={t} from={S("komen") + 0.1} count={10} />
      <DracinStamp t={t} at={DRACIN.stamp.at} until={DRACIN.stamp.until} text={DRACIN.stamp.text} size={DRACIN.stamp.size} top={1300} />
    </>
  );
};

export const Overlay: React.FC = () => (
  <>
    <FakeDof />
    <Scrim />
    <Vignette />
    <DracinLayer />
    {/* hook */}
    <Flames />
    <HookWords />
    {/* p1–tips */}
    <InfoPanel />
    {/* komen */}
    <Teams />
    <TapCursor
      from={BEATS.teamA - 0.45}
      to={END("komen")}
      taps={[BEATS.teamA, BEATS.teamB]}
      keys={[
        { t: BEATS.teamA - 0.45, ...teamPos(0), y: teamPos(0).y + 60 },
        { t: BEATS.teamA, ...teamPos(0) },
        { t: BEATS.teamB, ...teamPos(1) },
      ]}
    />
    {[BEATS.teamA, BEATS.teamB].map((a, i) => (
      <TapRing key={`tr${i}`} at={a} {...teamPos(i)} />
    ))}
    <WhipCuts />
    <Letterbox />
  </>
);
