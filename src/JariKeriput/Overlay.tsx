// Lapisan 2D "kenapa jari keriput di air?": sinematik (scrim, vignette, macro, kilat) dan komedi/interaktif
// (stempel "KERIPUT?!" & "BUKAN NYERAP AIR", panel ujung jari: sinyal saraf → pembuluh menyempit → kulit
// berkerut → alur membuang air seperti kembangan ban, chip cek dokter, 2 tombol komen). Muncul sekali lalu diam.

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
  const k = [BEATS.shock].reduce((m, a) => Math.max(m, t >= a && t < a + 0.25 ? 1 - pr(t, a, 0.25) : 0), 0);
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



/* ------------------------------ panel ujung jari ------------------------------ */

const FP = { left: 70, top: 700, w: 430, h: 660 };
const BLUE = "#4fb8ff";
/** ujung jari (koordinat SVG panel) */
const TIP = { x: 215, y: 400, w: 210, h: 330 };

/** garis kerut melengkung di ujung jari; k = 0..1 seberapa jauh garis tergambar */
const Wrinkles: React.FC<{ k: number }> = ({ k }) => (
  <g>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const y = TIP.y - 110 + i * 42;
      const d = `M${TIP.x - 78} ${y} Q${TIP.x - 40} ${y - 16} ${TIP.x} ${y} T${TIP.x + 78} ${y}`;
      return (
        <path
          key={i}
          d={d}
          stroke="#b97a5a"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - Math.max(0, Math.min(1, k * 1.4 - i * 0.08))}
        />
      );
    })}
  </g>
);

const FingerPanel: React.FC = () => {
  const t = useT();
  const from = BEATS.nerve - 0.3;
  const to = END("p3");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  // p1: sinyal saraf otak → jari (titik mengalir sekali, lalu garis tetap menyala)
  const sig = pr(t, BEATS.nerve, 0.7, EASE.inOut);
  // p2: pembuluh muncul → menyempit → kulit berkerut
  const vessel = pr(t, BEATS.vessel, 0.3);
  const narrow = pr(t, BEATS.narrow, 0.4, EASE.inOut);
  const wrinkle = pr(t, BEATS.wrinkle - 0.1, 0.6);
  // p3: tetes air mengalir lewat alur + ikon ban
  const drops = pr(t, BEATS.slip, 0.9, EASE.inOut);
  const tire = pr(t, BEATS.tire, 0.3, EASE.back);
  const vw = 16 - 10 * narrow;
  return (
    <div style={{ position: "absolute", left: FP.left, top: FP.top, width: FP.w, height: FP.h, ...PANEL, padding: 0, transform: `scale(${k})` }}>
      <svg width={FP.w} height={FP.h} style={{ position: "absolute", inset: 0 }}>
        {/* otak kecil di atas, jalur saraf ke ujung jari */}
        <text x={TIP.x - 34} y={92} fontSize={64}>
          🧠
        </text>
        <path d={`M${TIP.x} 112 L${TIP.x} ${TIP.y - 175}`} stroke={YELLOW} strokeWidth={8} strokeDasharray="14 12" opacity={0.35 + 0.65 * sig} />
        {sig > 0 && sig < 1 && <circle cx={TIP.x} cy={112 + (TIP.y - 175 - 112) * sig} r={13} fill="#fff6c2" stroke={INK} strokeWidth={3} />}
        {/* ujung jari */}
        <rect x={TIP.x - TIP.w / 2} y={TIP.y - TIP.h / 2} width={TIP.w} height={TIP.h + 60} rx={TIP.w / 2} fill="#f2c09b" stroke={INK} strokeWidth={6} />
        <rect x={TIP.x - 62} y={TIP.y - TIP.h / 2 + 18} width={124} height={92} rx={40} fill="#ffe3e0" stroke={INK} strokeWidth={4} opacity={0.9} />
        {/* pembuluh darah di bawah kulit */}
        {vessel > 0 &&
          [-50, 0, 50].map((dx) => (
            <path
              key={dx}
              d={`M${TIP.x + dx} ${TIP.y + 170} L${TIP.x + dx} ${TIP.y - 20} Q${TIP.x + dx} ${TIP.y - 80} ${TIP.x + dx * 0.6} ${TIP.y - 110}`}
              stroke={RED}
              strokeWidth={vw}
              fill="none"
              strokeLinecap="round"
              opacity={vessel * 0.8}
            />
          ))}
        <Wrinkles k={wrinkle} />
        {/* tetes air turun lewat alur kerut */}
        {drops > 0 &&
          [-60, 10, 70].map((dx, i) => {
            const u = Math.max(0, Math.min(1, drops * 1.3 - i * 0.15));
            return <ellipse key={dx} cx={TIP.x + dx} cy={TIP.y - 120 + 260 * u} rx={13} ry={17} fill={BLUE} stroke={INK} strokeWidth={3} opacity={u > 0 ? 1 - u * 0.4 : 0} />;
          })}
      </svg>
      {/* ikon ban berkembangan di pojok kanan bawah */}
      {tire > 0 && (
        <div style={{ position: "absolute", right: 14, bottom: 60, transform: `scale(${tire}) rotate(${-25 * (1 - tire)}deg)` }}>
          <svg width={130} height={130} viewBox="0 0 130 130">
            <circle cx={65} cy={65} r={58} fill="#2b2b33" stroke={INK} strokeWidth={4} />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <rect key={i} x={61} y={8} width={8} height={16} fill="#5a5a66" transform={`rotate(${(a * 180) / Math.PI} 65 65)`} />;
            })}
            <circle cx={65} cy={65} r={26} fill="#c9ced6" stroke={INK} strokeWidth={4} />
          </svg>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#ffffff" }}>
        ujung jari
      </div>
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
  );
};

/* --------------------------------- komen --------------------------------- */

const TEAM_TOP = 1240;
const TEAMS = [
  { label: "tim berendam 🛁", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim mandi kilat ⚡", at: () => BEATS.teamB, bg: YELLOW },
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
    <Stamp text="KERIPUT?! 😱" at={BEATS.shock} dur={END("hook") - BEATS.shock + 0.05} anchor={handScreen} dx={40} dy={-250} size={100} color={YELLOW} rot={-8} />
    {/* p1–p3 */}
    <Stamp text="BUKAN NYERAP AIR ❌" at={BEATS.notWater} dur={1.6} anchor={() => ({ x: 540, y: 1430 })} size={70} color="#ffffff" rot={-5} />
    <FingerPanel />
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
