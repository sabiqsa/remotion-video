// Lapisan 2D "kenapa suaramu aneh di rekaman?": sinematik (scrim, vignette, macro, kilat) dan komedi/interaktif
// (stempel "INI SUARAKU?!", panel kepala: gelombang udara + getaran tulang → mic hanya menangkap udara, bar
// "berat → tipis" → otak "?!" + label voice confrontation, chip "yang orang lain dengar", 2 tombol komen).
// Muncul sekali lalu diam.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { BEATS } from "./beats";
import { faceScreen, handScreen, macroAt, shockAt } from "./Scene3D";
import { END, sceneById } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const RED = "#ff4d5e";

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
  background: "rgba(14,16,34,0.8)",
  border: "3px solid rgba(255,255,255,0.18)",
  borderRadius: 30,
  padding: "22px 26px",
  boxShadow: "0 10px 0 rgba(0,0,0,0.25)",
};
const CORNER = BRAND_TAG_CORNER;

/* ------------------------------ sinematik ------------------------------ */

/** Scrim gelap halus di sepertiga atas: teks putih tetap terbaca saat lampu kamar nyala. */
const Scrim: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: 1100,
      background: "linear-gradient(180deg, rgba(8,10,24,0.65) 0%, rgba(8,10,24,0.45) 55%, rgba(8,10,24,0) 100%)",
    }}
  />
);

/** Bar hitam atas-bawah selama macro. */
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

/** Vignette tipis, sedikit lebih pekat saat macro. */
const Vignette: React.FC = () => {
  const t = useT();
  const k = 0.25 + 0.25 * macroAt(t);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(ellipse 70% 55% at 50% 52%, rgba(0,0,0,0) 40%, rgba(2,4,14,${Math.min(0.92, k)}) 100%)`,
      }}
    />
  );
};

/** Fokus palsu: tepi layar diblur saat kamera macro. */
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

/** kilat putih sekali saat syok (bersama sting) */
const Flashes: React.FC = () => {
  const t = useT();
  const k = [BEATS.cringe].reduce((m, a) => Math.max(m, t >= a && t < a + 0.25 ? 1 - pr(t, a, 0.25) : 0), 0);
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: k * 0.55 }} /> : null;
};

/** garis konsentrasi manga di sekeliling wajah selama syok */
const SpeedLines: React.FC = () => {
  const t = useT();
  const k = shockAt(t) * macroAt(t);
  if (k <= 0.05) return null;
  const c = faceScreen(t);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k * 0.5 }}>
      {Array.from({ length: 36 }).map((_, i) => {
        const a = (i / 36) * Math.PI * 2 + (i % 2) * 0.05;
        const r0 = 470 + ((i * 53) % 5) * 30;
        const r1 = 1500;
        return (
          <line
            key={i}
            x1={c.x + Math.cos(a) * r0}
            y1={c.y + Math.sin(a) * r0}
            x2={c.x + Math.cos(a) * r1}
            y2={c.y + Math.sin(a) * r1}
            stroke="#ffffff"
            strokeWidth={i % 3 === 0 ? 10 : 5}
          />
        );
      })}
    </svg>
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
/** Kursor tangan pixel: berpindah antar titik (0.25 dtk, EASE.inOut), menekan saat `taps`. */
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

/** cincin tap memancar sekali */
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

/* ------------------------------ stempel komik ------------------------------ */

const Stamp: React.FC<{ text: string; at: number; dur?: number; anchor: (t: number) => { x: number; y: number }; dx?: number; dy?: number; size?: number; color?: string; rot?: number }> = ({
  text,
  at,
  dur = 0.6,
  anchor,
  dx = 0,
  dy = 0,
  size = 90,
  color = YELLOW,
  rot = -10,
}) => {
  const t = useT();
  if (t < at || t > at + dur) return null;
  const s = pr(t, at, 0.16, EASE.back) * (1 - pr(t, at + dur - 0.14, 0.14, EASE.in));
  const p = anchor(at);
  const x = Math.max(200, Math.min(880, p.x + dx));
  const y = Math.max(560, Math.min(1450, p.y + dy));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        color,
        WebkitTextStroke: `${Math.round(size / 14)}px ${INK}`,
        paintOrder: "stroke",
        textShadow: "0 7px 0 rgba(0,0,0,0.35)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};



/* ------------------------------ panel kepala ------------------------------ */

const HP = { left: 70, top: 700, w: 430, h: 660 };
const BLUE = "#4fb8ff";
const HEAD = { x: 200, y: 300, r: 130 };
const MOUTH = { x: HEAD.x + 118, y: HEAD.y + 62 };
const EAR = { x: HEAD.x - 10, y: HEAD.y + 10 };

/** gelombang udara: busur dari mulut melingkar ke telinga (di luar kepala) */
const airPath = `M${MOUTH.x + 10} ${MOUTH.y} C${MOUTH.x + 90} ${MOUTH.y + 120}, ${EAR.x - 40} ${HEAD.y + 250}, ${EAR.x - 70} ${EAR.y + 20} S${EAR.x - 20} ${EAR.y - 10}, ${EAR.x} ${EAR.y}`;
/** jalur tulang: lurus di dalam tengkorak dari mulut ke telinga */
const bonePath = `M${MOUTH.x - 8} ${MOUTH.y - 6} Q${HEAD.x + 40} ${HEAD.y + 70} ${EAR.x + 14} ${EAR.y + 4}`;

const HeadPanel: React.FC = () => {
  const t = useT();
  const from = BEATS.air - 0.6;
  const to = END("p3");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const air = pr(t, BEATS.air, 0.5, EASE.inOut);
  const bone = pr(t, BEATS.bone, 0.5, EASE.inOut);
  const mic = pr(t, BEATS.mic, 0.3, EASE.back);
  // p2: jalur tulang meredup, bar "berat" menipis
  const dim = pr(t, BEATS.airOnly, 0.4);
  const thin = pr(t, BEATS.thin - 0.1, 0.4, EASE.inOut);
  // p3: kepala diganti otak bingung
  const brain = pr(t, BEATS.brain, 0.3, EASE.back);
  const confront = pr(t, BEATS.confront, 0.3, EASE.back);
  const bars = [0.55, 0.9, 1, 0.75, 0.5].map((h, i) => (i < 2 ? h * (1 - 0.65 * thin) : h * (0.6 + 0.4 * (1 - thin))));
  return (
    <div style={{ position: "absolute", left: HP.left, top: HP.top, width: HP.w, height: HP.h, ...PANEL, padding: 0, transform: `scale(${k})` }}>
      <svg width={HP.w} height={HP.h} style={{ position: "absolute", inset: 0 }}>
        {/* kepala dari samping (menghadap kanan) */}
        <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r} fill="#f2c09b" stroke={INK} strokeWidth={6} />
        <ellipse cx={EAR.x} cy={EAR.y} rx={24} ry={34} fill="#e8a98a" stroke={INK} strokeWidth={5} />
        <circle cx={HEAD.x + 70} cy={HEAD.y - 30} r={10} fill={INK} />
        <path d={`M${MOUTH.x - 22} ${MOUTH.y} Q${MOUTH.x - 6} ${MOUTH.y + 14} ${MOUTH.x + 6} ${MOUTH.y - 2}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* jalur udara (biru) & tulang (kuning) tergambar satu kali */}
        <path d={airPath} stroke={BLUE} strokeWidth={10} fill="none" strokeDasharray="18 12" pathLength={1} strokeDashoffset={0} opacity={air} />
        <path d={bonePath} stroke={YELLOW} strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bone} opacity={1 - 0.75 * dim} />
        {dim > 0.3 && (
          <g transform={`translate(${HEAD.x + 40} ${HEAD.y + 70}) scale(${dim})`}>
            <circle r={24} fill={RED} stroke={INK} strokeWidth={4} />
            <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          </g>
        )}
        {/* otak bingung muncul di atas kepala saat p3 */}
        {brain > 0 && (
          <g transform={`translate(${HEAD.x} ${HEAD.y - 40}) scale(${brain})`}>
            <text x={-44} y={20} fontSize={90}>
              🧠
            </text>
            <text x={40} y={-30} fontSize={64} fontWeight={900} fill={YELLOW} stroke={INK} strokeWidth={3} fontFamily={FONT}>
              ?!
            </text>
          </g>
        )}
        {/* bar suara: berat (kiri) → tipis */}
        {air > 0 &&
          bars.map((h, i) => (
            <rect key={i} x={60 + i * 34} y={560 - 110 * h} width={24} height={110 * h} rx={6} fill={i < 2 ? "#ff9f43" : BLUE} stroke={INK} strokeWidth={3} opacity={air} />
          ))}
      </svg>
      {/* mikrofon di depan mulut */}
      {mic > 0 && (
        <div style={{ position: "absolute", left: MOUTH.x + 40, top: MOUTH.y + 40, fontSize: 70, transform: `scale(${mic})` }}>🎙️</div>
      )}
      <div style={{ position: "absolute", left: 250, top: 488, fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#ffffff", lineHeight: 1.1 }}>
        {thin > 0.5 ? "tipis" : "berat"}
      </div>
      {confront > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", transform: `scale(${confront})` }}>
          <div style={{ ...pillStyle, fontSize: 30, padding: "8px 18px", background: YELLOW }}>voice confrontation</div>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, display: "flex", justifyContent: "center", gap: 22, fontFamily: FONT, fontWeight: 800, fontSize: 28, color: "#ffffff" }}>
        <span>
          <span style={{ color: BLUE }}>●</span> udara
        </span>
        <span>
          <span style={{ color: YELLOW }}>●</span> tulang
        </span>
      </div>
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
  );
};

/** chip kecil yang pop masuk lalu diam */
const Chip: React.FC<{ text: string; from: number; to: number; top: number; bg?: string; rot?: number; size?: number }> = ({ text, from, to, top, bg = YELLOW, rot = -3, size = 46 }) => {
  const t = useT();
  if (t < from || t > to) return null;
  const s = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  return (
    <Row top={top}>
      <div style={{ ...pillStyle, fontSize: size, padding: "14px 32px", background: bg, transform: `scale(${s}) rotate(${rot}deg)` }}>{text}</div>
    </Row>
  );
};

/* --------------------------------- komen --------------------------------- */

const TEAM_TOP = 1240;
const TEAMS = [
  { label: "tim pede 😎", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim langsung skip 🙈", at: () => BEATS.teamB, bg: YELLOW },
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
      {TEAMS.map((tm, i) => {
        const k = pr(t, from + i * 0.1, 0.3, EASE.back);
        const hit = t >= tm.at();
        const pop = hit ? 1 + 0.12 * (1 - pr(t, tm.at(), 0.3)) : 1;
        return (
          <div
            key={i}
            style={{ ...pillStyle, borderRadius: 26, fontSize: 44, padding: "18px 36px", background: tm.bg, border: `5px solid ${INK}`, transform: `scale(${k * pop})` }}
          >
            {tm.label} {hit ? "+1" : ""}
          </div>
        );
      })}
      <BrandTag />
    </Row>
  );
};

/* ------------------------------ rangkai ------------------------------ */

export const Overlay: React.FC = () => (
  <>
    <FakeDof />
    <SpeedLines />
    <Scrim />
    <Vignette />
    {/* hook */}
    <Stamp text="INI SUARAKU?! 😳" at={BEATS.cringe} dur={END("hook") - BEATS.cringe + 0.05} anchor={handScreen} dx={60} dy={-260} size={92} color={YELLOW} rot={-8} />
    {/* p1–p3 */}
    <HeadPanel />
    {/* tips */}
    <Chip text="👂 yang orang lain dengar = rekaman" from={BEATS.others - 0.1} to={END("tips")} top={1400} bg="#ffffff" rot={-2} size={40} />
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
    <Flashes />
    <Letterbox />
  </>
);
