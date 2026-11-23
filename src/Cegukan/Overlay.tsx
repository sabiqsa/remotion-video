// Lapisan 2D "kenapa bisa cegukan?": sinematik (scrim, vignette, macro, kilat) dan komedi/interaktif
// ("HIK!" pop tiap cegukan, panel tubuh: diafragma kejang → pita suara menutup → 3 pemicu, checklist 2 cara,
// chip cek dokter, 2 tombol komen). Muncul sekali lalu diam.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { BEATS, HICS } from "./beats";
import { faceScreen, macroAt, shockAt } from "./Scene3D";
import { END, sceneById } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const RED = "#ff4d5e";
const GREEN = "#2fd27a";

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
  const k = [BEATS.hic2].reduce((m, a) => Math.max(m, t >= a && t < a + 0.25 ? 1 - pr(t, a, 0.25) : 0), 0);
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




/* ------------------------------ "HIK!" ------------------------------ */

/** teks "HIK!" pop di dekat kepala tiap cegukan, lalu hilang */
const Hics: React.FC = () => {
  const t = useT();
  return (
    <>
      {HICS.map((h, i) => {
        if (t < h || t > h + 0.7) return null;
        const p = faceScreen(h);
        const s = pr(t, h, 0.15, EASE.back) * (1 - pr(t, h + 0.5, 0.2, EASE.in));
        const side = i % 2 ? 1 : -1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: Math.max(150, Math.min(930, p.x + side * 230)),
              top: Math.max(560, p.y - 220),
              transform: `translate(-50%, -50%) rotate(${side * 10}deg) scale(${s})`,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 110,
              color: YELLOW,
              WebkitTextStroke: `8px ${INK}`,
              paintOrder: "stroke",
              textShadow: "0 7px 0 rgba(0,0,0,0.35)",
            }}
          >
            HIK!
          </div>
        );
      })}
    </>
  );
};

/* ------------------------------ panel tubuh ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 660 };

const BodyPanel: React.FC = () => {
  const t = useT();
  const from = BEATS.diaphragm - 0.3;
  const to = END("p3");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  // p1: diafragma tersentak turun sekali saat "kejang"
  const jerk = t >= BEATS.spasm && t < BEATS.spasm + 0.35 ? Math.sin(pr(t, BEATS.spasm, 0.35, (v) => v) * Math.PI) : 0;
  const dy = 34 * jerk;
  // p2: tampilan tenggorokan, pita suara menutup
  const throat = pr(t, BEATS.cords - 0.1, 0.25);
  const close = pr(t, BEATS.close, 0.12, EASE.in);
  const hik = t >= BEATS.hic3 && t < BEATS.hic3 + 0.6 ? pr(t, BEATS.hic3, 0.15, EASE.back) : 0;
  // p3: tiga pemicu
  const trig = [BEATS.fast, BEATS.soda, BEATS.spicy].map((a) => pr(t, a, 0.25, EASE.back));
  const triggers = t >= sceneById("p3").start;
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, transform: `scale(${k})` }}>
      {!triggers && throat < 1 && (
        <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0, opacity: 1 - throat }}>
          {/* dada: dua paru-paru + kubah diafragma */}
          <ellipse cx={150} cy={250} rx={70} ry={130} fill="#ff9aa8" stroke={INK} strokeWidth={6} />
          <ellipse cx={280} cy={250} rx={70} ry={130} fill="#ff9aa8" stroke={INK} strokeWidth={6} />
          <path d={`M60 ${420 + dy} Q215 ${300 + dy * 1.6} 370 ${420 + dy}`} stroke={RED} strokeWidth={16} fill="none" strokeLinecap="round" />
          <text x={140} y={490 + dy} fontSize={34} fontWeight={800} fill="#ffffff" fontFamily={FONT}>
            diafragma
          </text>
          {jerk > 0.1 && (
            <text x={300} y={380 + dy} fontSize={60}>
              ⚡
            </text>
          )}
        </svg>
      )}
      {!triggers && throat > 0 && (
        <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0, opacity: throat }}>
          {/* tenggorokan dari atas: dua pita suara yang menutup */}
          <ellipse cx={215} cy={300} rx={150} ry={190} fill="#c2185b" stroke={INK} strokeWidth={6} />
          <path d={`M215 140 L${215 - 90 * (1 - close)} 450`} stroke="#ffe3e0" strokeWidth={26} strokeLinecap="round" />
          <path d={`M215 140 L${215 + 90 * (1 - close)} 450`} stroke="#ffe3e0" strokeWidth={26} strokeLinecap="round" />
          <text x={120} y={560} fontSize={34} fontWeight={800} fill="#ffffff" fontFamily={FONT}>
            pita suara
          </text>
        </svg>
      )}
      {hik > 0 && !triggers && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 90, color: YELLOW, WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke", transform: `scale(${hik})` }}>
          hik!
        </div>
      )}
      {triggers && (
        <div style={{ position: "absolute", left: 30, right: 30, top: 70, display: "flex", flexDirection: "column", gap: 26 }}>
          {[
            ["🍜", "makan kecepetan"],
            ["🥤", "minum soda"],
            ["🌶️", "makanan pedas"],
          ].map(([e, l], i) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${trig[i]})`, transformOrigin: "0% 50%" }}>
              <div style={{ fontSize: 96 }}>{e}</div>
              <div style={{ ...pillStyle, fontSize: 34, padding: "10px 18px", background: i === 2 ? YELLOW : "#ffffff" }}>{l}</div>
            </div>
          ))}
        </div>
      )}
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

/* --------------------------------- tips --------------------------------- */

const CHECK_TOP = 1120;
const CHECK_ROW = 92;
const CHECKS = [
  { label: "tahan napas sebentar 😤", at: () => BEATS.t1 },
  { label: "minum air dingin pelan-pelan 🥤", at: () => BEATS.t2 },
];
const checkBox = (i: number) => ({ x: 158, y: CHECK_TOP + i * CHECK_ROW + 55 });

const Checklist: React.FC = () => {
  const t = useT();
  const from = BEATS.t1 - 0.4;
  const to = END("tips");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  return (
    <div style={{ position: "absolute", left: 120, top: CHECK_TOP, opacity: out, display: "flex", flexDirection: "column", gap: 16 }}>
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
            <div style={{ ...pillStyle, fontSize: 40, padding: "12px 24px", background: done ? YELLOW : "#ffffff" }}>{c.label}</div>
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
  { label: "tim tahan napas 😤", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim dikagetin 😱", at: () => BEATS.teamB, bg: YELLOW },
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
    {/* hook + p2 */}
    <Hics />
    {/* p1–p3 */}
    <BodyPanel />
    {/* tips */}
    <Checklist />
    <TapCursor
      from={BEATS.t1 - 0.4}
      to={END("tips")}
      taps={[BEATS.t1, BEATS.t2]}
      keys={[
        { t: BEATS.t1 - 0.4, x: checkBox(0).x, y: checkBox(0).y + 40 },
        { t: BEATS.t1, ...checkBox(0) },
        { t: BEATS.t2, ...checkBox(1) },
      ]}
    />
    {[BEATS.t1, BEATS.t2].map((a, i) => (
      <TapRing key={i} at={a} {...checkBox(i)} />
    ))}
    <Chip text="⚠️ lebih dari 2 hari? cek dokter" from={BEATS.days - 0.1} to={END("tips")} top={1420} bg="#ffffff" rot={-2} size={40} />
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
