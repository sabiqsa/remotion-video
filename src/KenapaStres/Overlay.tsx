// Lapisan 2D: sinematik (letterbox & fokus palsu saat macro, vignette, kilat syok) dan komedi/interaktif
// (notif chat bos, sirene alarm, gelembung pikiran chat → macan, chip gejala adrenalin, bar energi kortisol,
// panel stres sebentar vs terus-terusan, checklist 4 cara redain, 2 tombol komen). Muncul sekali lalu diam.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { BEATS } from "./beats";
import { faceScreen, headScreen, macroAt, shockAt } from "./Scene3D";
import { END, sceneById } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const GREEN = "#2fd27a";
const RED = "#ff4d5e";
const BLUE = "#6cc4ff";
const PURPLE = "#b49bff";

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
  const k = [BEATS.boss, BEATS.tiger].reduce((m, a) => Math.max(m, t >= a && t < a + 0.25 ? 1 - pr(t, a, 0.25) : 0), 0);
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

/* ---------------------------------- hook ---------------------------------- */

/** notif chat bos turun dari atas, bergetar sekali saat "bos" */
const BossNotif: React.FC = () => {
  const t = useT();
  const from = BEATS.notif - 0.05;
  const to = END("hook");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.35, EASE.back);
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  const dt = t - BEATS.boss;
  const shake = dt >= 0 && dt < 0.3 ? 14 * (1 - dt / 0.3) * [1, -0.8, 0.6, -0.4, 0.2][Math.floor(dt / 0.06)] : 0;
  return (
    <div style={{ position: "absolute", left: 110, right: 170, top: 690 - 160 * (1 - k), opacity: out, transform: `translateX(${shake}px)` }}>
      <div style={{ background: "rgba(255,255,255,0.96)", borderRadius: 30, padding: "20px 26px", boxShadow: "0 10px 0 rgba(0,0,0,0.25)", fontFamily: FONT, display: "flex", gap: 20, alignItems: "center" }}>
        <div style={{ width: 76, height: 76, borderRadius: 20, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44 }}>💬</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#6b6f7b", fontSize: 26, fontWeight: 700 }}>
            <span>pesan baru</span>
            <span>23:47</span>
          </div>
          <div style={{ color: INK, fontSize: 38, fontWeight: 800, marginTop: 2 }}>Bos 👔</div>
          <div style={{ color: INK, fontSize: 36, fontWeight: 500 }}>ada revisi ya 🙂</div>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------- janji / p1 ---------------------------------- */

/** sirene 🚨 di atas kepala: pop sekali + goyang sekali, lalu diam */
const Siren: React.FC<{ at: number; to: number }> = ({ at, to }) => {
  const t = useT();
  if (t < at || t > to) return null;
  const s = pr(t, at, 0.25, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const wob = t < at + 0.5 ? Math.sin(pr(t, at, 0.5, (v) => v) * Math.PI * 3) * 14 * (1 - pr(t, at, 0.5)) : 0;
  const h = headScreen(at);
  const glow = 1 - pr(t, at, 0.6);
  return (
    <div style={{ position: "absolute", left: h.x, top: Math.max(600, h.y - 30), transform: `translate(-50%, -50%) scale(${s}) rotate(${wob}deg)` }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 260, height: 260, transform: "translate(-50%, -50%)", borderRadius: 999, background: `radial-gradient(circle, rgba(255,77,94,${0.55 * glow}) 0%, rgba(255,77,94,0) 70%)` }} />
      <div style={{ fontSize: 130, position: "relative" }}>🚨</div>
    </div>
  );
};

/** gelembung pikiran: chat bos → (ancaman) → macan 🐯 */
const ThoughtBubble: React.FC = () => {
  const t = useT();
  const from = BEATS.threat - 0.15;
  const to = END("p1");
  if (t < from || t > to) return null;
  const s = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const swap = t >= BEATS.tiger;
  const pop = swap ? 1 + 0.25 * (1 - pr(t, BEATS.tiger, 0.25)) : 1;
  const h = headScreen(from);
  const x = Math.min(800, h.x + 240);
  const y = Math.max(720, h.y + 40);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, fontFamily: FONT }}>
      <div style={{ position: "absolute", left: -120, top: 150, width: 34, height: 34, borderRadius: 999, background: "#ffffff", border: `4px solid ${INK}` }} />
      <div style={{ position: "absolute", left: -80, top: 105, width: 50, height: 50, borderRadius: 999, background: "#ffffff", border: `4px solid ${INK}` }} />
      <div style={{ width: 300, height: 220, borderRadius: 120, background: "#ffffff", border: `5px solid ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${pop})` }}>
        <div style={{ fontSize: swap ? 130 : 84, lineHeight: 1 }}>{swap ? "🐯" : "💬"}</div>
        <div style={{ color: INK, fontWeight: 800, fontSize: 34, marginTop: 6 }}>{swap ? "macan!" : "revisi"}</div>
      </div>
    </div>
  );
};

/* ---------------------------------- p2 ---------------------------------- */

const SYMPTOMS = [
  { label: "❤️ deg-degan", at: () => BEATS.heart, bg: "#ff8a95" },
  { label: "🌬️ napas cepat", at: () => BEATS.breath, bg: BLUE },
  { label: "💪 otot tegang", at: () => BEATS.muscle, bg: YELLOW },
];

/** tiga chip gejala muncul sinkron kata, lalu diam */
const Symptoms: React.FC = () => {
  const t = useT();
  const from = BEATS.heart - 0.05;
  const to = END("p2");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  return (
    <Row top={1300} style={{ flexDirection: "column", alignItems: "center", gap: 18, opacity: out }}>
      {SYMPTOMS.map((sy, i) => {
        const k = pr(t, sy.at(), 0.3, EASE.back);
        return k > 0.01 ? (
          <div key={i} style={{ ...pillStyle, fontSize: 46, padding: "14px 34px", background: sy.bg, border: `5px solid ${INK}`, transform: `scale(${k}) rotate(${i % 2 ? 2 : -2}deg)` }}>
            {sy.label}
          </div>
        ) : null;
      })}
    </Row>
  );
};

/* ---------------------------------- p3 ---------------------------------- */

/** bar energi: gula darah naik → energi terisi */
const EnergyBar: React.FC = () => {
  const t = useT();
  const from = BEATS.sugar - 0.1;
  const to = END("p3");
  if (t < from || t > to) return null;
  const s = pr(t, from, 0.35, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const v = 0.2 + 0.75 * pr(t, BEATS.sugar + 0.2, 0.9, EASE.inOut);
  return (
    <div style={{ ...PANEL, position: "absolute", left: 80, right: 140, top: 1340, transform: `scale(${s})`, transformOrigin: "50% 0%", fontFamily: FONT, padding: "18px 26px 34px" }}>
      <div style={{ color: "#ffffff", fontWeight: 800, fontSize: 36 }}>🍬 gula darah → ⚡ energi</div>
      <div style={{ marginTop: 14, height: 44, borderRadius: 22, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
        <div style={{ width: `${v * 100}%`, height: "100%", background: v > 0.8 ? YELLOW : PURPLE, borderRadius: 22 }} />
      </div>
      <BrandTag style={CORNER} />
    </div>
  );
};

/* --------------------------------- twist --------------------------------- */

/** panel dua sisi: stres sebentar (fokus) vs terus-terusan (bahaya) */
const StressCompare: React.FC = () => {
  const t = useT();
  const from = BEATS.good - 0.1;
  const to = END("twist");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  const card = (title: string, body: string, bg: string, at: number, rot: number) => {
    const k = pr(t, at, 0.3, EASE.back);
    return (
      <div style={{ flex: 1, background: bg, border: `5px solid ${INK}`, borderRadius: 28, padding: "18px 16px 22px", textAlign: "center", transform: `scale(${k}) rotate(${rot}deg)`, boxShadow: "0 8px 0 rgba(0,0,0,0.3)" }}>
        <div style={{ color: INK, fontWeight: 900, fontSize: 38 }}>{title}</div>
        <div style={{ color: INK, fontWeight: 700, fontSize: 32, marginTop: 8, lineHeight: 1.2 }}>{body}</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 80, right: 140, top: 1280, display: "flex", gap: 22, opacity: out, fontFamily: FONT }}>
      {card("sebentar ⏱️", "bikin fokus 🎯", GREEN, BEATS.good, -2)}
      {card("terus-terusan 🔁", "susah tidur, gampang sakit 😵", "#ff8a95", BEATS.bad, 2)}
    </div>
  );
};

/* --------------------------------- tips --------------------------------- */

const CHECK_TOP = 1120;
const CHECK_ROW = 92;
const CHECKS = [
  { label: "tarik napas pelan 🌬️", at: () => BEATS.t1 },
  { label: "tidur cukup 😴", at: () => BEATS.t2 },
  { label: "gerak badan 🏃", at: () => BEATS.t3 },
  { label: "cerita ke orang 🗣️", at: () => BEATS.t4 },
];
const checkBox = (i: number) => ({ x: 188, y: CHECK_TOP + i * CHECK_ROW + 55 });

const Checklist: React.FC = () => {
  const t = useT();
  const from = BEATS.t1 - 0.4;
  const to = END("tips");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  return (
    <div style={{ position: "absolute", left: 150, top: CHECK_TOP, opacity: out, display: "flex", flexDirection: "column", gap: 16 }}>
      {CHECKS.map((c, i) => {
        const k = pr(t, from + i * 0.08, 0.3, EASE.back);
        const done = t >= c.at();
        const pop = done ? 1 + 0.2 * (1 - pr(t, c.at(), 0.25)) : 1;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, transform: `scale(${k})`, transformOrigin: "0% 50%" }}>
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: 18,
                border: `5px solid ${INK}`,
                background: done ? GREEN : "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 50,
                fontWeight: 900,
                color: "#ffffff",
                transform: `scale(${pop})`,
                boxShadow: "0 6px 0 rgba(0,0,0,0.3)",
                fontFamily: FONT,
              }}
            >
              {done ? "✓" : ""}
            </div>
            <div style={{ ...pillStyle, fontSize: 42, padding: "12px 26px", background: done ? YELLOW : "#ffffff" }}>{c.label}</div>
          </div>
        );
      })}
      <BrandTag style={{ paddingLeft: 96 }} />
    </div>
  );
};

/* --------------------------------- komen --------------------------------- */

const TEAM_TOP = 1240;
const TEAMS = [
  { label: "kerjaan / tugas 📚", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "duit 💸", at: () => BEATS.teamB, bg: YELLOW },
];
const teamPos = (i: number) => ({ x: 760, y: TEAM_TOP + i * 120 + 70 });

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
    <BossNotif />
    <Stamp text="REVISI?! 😱" at={BEATS.boss} dur={0.95} anchor={() => ({ x: 540, y: 980 })} size={104} color={YELLOW} rot={-7} />
    {/* janji */}
    <Siren at={BEATS.alarm} to={END("janji")} />
    {/* p1 */}
    <Siren at={BEATS.siren} to={BEATS.threat - 0.1} />
    <ThoughtBubble />
    <Stamp text="BAHAYA?!" at={BEATS.tiger + 0.05} dur={0.8} anchor={() => ({ x: 540, y: 1420 })} size={96} color={RED} rot={-6} />
    {/* p2 */}
    <Symptoms />
    {/* p3 */}
    <EnergyBar />
    <Stamp text="SIAP TEMPUR 💪" at={BEATS.ready} dur={1.0} anchor={headScreen} dx={0} dy={-10} size={80} color={YELLOW} rot={-5} />
    {/* twist */}
    <StressCompare />
    {/* tips */}
    <Checklist />
    <TapCursor
      from={BEATS.t1 - 0.4}
      to={END("tips")}
      taps={[BEATS.t1, BEATS.t2, BEATS.t3, BEATS.t4]}
      keys={[
        { t: BEATS.t1 - 0.4, x: checkBox(0).x, y: checkBox(0).y + 40 },
        { t: BEATS.t1, ...checkBox(0) },
        { t: BEATS.t2, ...checkBox(1) },
        { t: BEATS.t3, ...checkBox(2) },
        { t: BEATS.t4, ...checkBox(3) },
      ]}
    />
    {[BEATS.t1, BEATS.t2, BEATS.t3, BEATS.t4].map((a, i) => (
      <TapRing key={i} at={a} {...checkBox(i)} />
    ))}
    {/* bantuan */}
    <Chip text="🧠 ngobrol ke psikolog itu normal" from={BEATS.psi - 0.1} to={END("bantuan")} top={1380} bg="#ffffff" rot={-2} size={42} />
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
