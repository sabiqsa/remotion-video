// Lapisan 2D "kenapa motong bawang bikin nangis?": sinematik (scrim, vignette, macro, kilat, whip) dan
// komedi/interaktif (uap bawang naik, air mata menyembur ala kartun, panel: sel pecah → gas pedih terbang ke
// mata → mata banjir, checklist 3 cara + embun kulkas, kilau pisau, angin kipas, 2 tombol komen).
// Gerak padat tapi selalu terikat ketukan, lalu berhenti.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { BEATS } from "./beats";
import { faceScreen, macroAt, onionScreen, toScreen } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const FUME = "#b57edc";
const TEAR = "#6ec6ff";
const GREEN = "#2fd27a";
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


/** kilat putih tipis saat air mata menyembur */
const Flashes: React.FC = () => {
  const t = useT();
  const a = BEATS.cry;
  const k = t >= a && t < a + 0.2 ? 1 - pr(t, a, 0.2) : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: k * 0.35 }} /> : null;
};

/* ------------------------------ kursor tap ------------------------------ */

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

/* ------------------------------ hook: uap + air mata ------------------------------ */

/** tiga uap ungu meliuk naik dari bawang ke wajah, sekali */
const OnionFumes: React.FC = () => {
  const t = useT();
  const from = BEATS.gas - 0.1;
  const to = BEATS.cry + 0.5;
  if (t < from || t > to) return null;
  const o = onionScreen(t);
  const f = faceScreen(t);
  const out = 1 - pr(t, to - 0.25, 0.25, EASE.in);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.85 * out }}>
      {[-50, 0, 50].map((dx, i) => {
        const u = pr(t, from + i * 0.08, 0.5, EASE.out);
        const x0 = o.x + dx;
        const y0 = o.y - 20;
        const x1 = f.x + dx * 0.5;
        const y1 = f.y + 60;
        const mx = (x0 + x1) / 2 + (i - 1) * 90;
        const my = (y0 + y1) / 2;
        return (
          <path
            key={i}
            d={`M${x0} ${y0} Q${mx} ${my} ${x1} ${y1}`}
            stroke={FUME}
            strokeWidth={12}
            fill="none"
            strokeLinecap="round"
            strokeDasharray="30 24"
            strokeDashoffset={-u * 160}
            pathLength={undefined}
            opacity={u}
          />
        );
      })}
    </svg>
  );
};

/** tanda komik dekat kepala */
const ComicMarks: React.FC = () => {
  const t = useT();
  const marks: { at: number; to: number; text: string; dx: number; dy: number; size: number; color?: string; at3?: [number, number, number] }[] = [
    { at: BEATS.blink, to: BEATS.cry, text: "!?", dx: 170, dy: -170, size: 90 },
    { at: BEATS.cry + 0.1, to: END("hook") - 0.15, text: "HUAAA 😭", dx: 0, dy: -260, size: 80 },
    { at: BEATS.fume, to: END("p2") - 0.15, text: "pedih!", dx: -200, dy: -60, size: 56, color: "#ffffff" },
    { at: BEATS.zap, to: BEATS.zap + 0.7, text: "⚡", dx: 160, dy: -170, size: 100 },
    { at: BEATS.t3 + 0.2, to: END("tips") - 0.15, text: "👍", dx: 0, dy: 0, size: 120, at3: [0.55, 2.55, 0.9] },
  ];
  return (
    <>
      {marks.map((m, i) => {
        if (t < m.at || t > m.to) return null;
        const p = m.at3 ? toScreen(t, m.at3) : faceScreen(t);
        const k = pr(t, m.at, 0.2, EASE.back) * (1 - pr(t, m.to - 0.15, 0.15, EASE.in));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: Math.max(170, Math.min(900, p.x + m.dx)),
              top: Math.max(560, p.y + m.dy),
              transform: `translate(-50%, -50%) scale(${k}) rotate(${wobble(t, m.at, 12, 0.6)}deg)`,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: m.size,
              color: m.color ?? YELLOW,
              WebkitTextStroke: `7px ${INK}`,
              paintOrder: "stroke",
              whiteSpace: "nowrap",
            }}
          >
            {m.text}
          </div>
        );
      })}
    </>
  );
};

/* ------------------------------ panel p1–p3 ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 660 };
const label = (size: number, color = "#ffffff"): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap" });

/** p1: kotak-kotak sel bawang → pisau menyabet → sel retak berurutan → enzim kuning tumpah */
const Cells: React.FC<{ t: number }> = ({ t }) => {
  const slash = pr(t, BEATS.slice, 0.25, EASE.inOut);
  const cells: [number, number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) cells.push([60 + c * 80, 90 + r * 95, r * 4 + c]);
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        {cells.map(([x, y, i]) => {
          const pop = pr(t, S("p1") + 0.25 + i * 0.03, 0.25, EASE.back);
          const crack = pr(t, BEATS.crack + (i % 4) * 0.06 + Math.floor(i / 4) * 0.04, 0.2, EASE.out);
          const gap = 10 * crack;
          return (
            <g key={i} transform={`translate(${x + 35} ${y + 42}) scale(${pop})`}>
              <rect x={-35 - gap / 2} y={-42} width={35} height={84} rx={10} fill="#f3e1ee" stroke="#a8577a" strokeWidth={5} />
              <rect x={0 + gap / 2} y={-42} width={35} height={84} rx={10} fill="#f3e1ee" stroke="#a8577a" strokeWidth={5} />
              {crack > 0 && <path d={`M${-gap / 2} -40 l6 16 l-8 14 l8 16 l-6 18`} stroke={INK} strokeWidth={3} fill="none" opacity={crack} />}
            </g>
          );
        })}
        {/* enzim kuning tumpah dari celah, menyebar lalu diam */}
        {cells.map(([x, y, i]) => {
          const u = pr(t, BEATS.enzyme + i * 0.025, 0.4, EASE.out);
          if (u <= 0) return null;
          const a = (i * 2.4) % (Math.PI * 2);
          return <circle key={`e${i}`} cx={x + 35 + Math.cos(a) * 24 * u} cy={y + 42 + Math.sin(a) * 30 * u} r={9 * u} fill={YELLOW} stroke={INK} strokeWidth={3} />;
        })}
        {/* sabetan pisau */}
        {slash > 0 && slash < 1 && <line x1={20} y1={80 + 0} x2={20 + 400 * slash} y2={80 + 420 * slash} stroke="#ffffff" strokeWidth={14} strokeLinecap="round" opacity={1 - slash * 0.5} />}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", ...label(34), opacity: pr(t, S("p1") + 0.4, 0.2) }}>
        sel bawang
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 552, textAlign: "center", ...label(34, YELLOW), transform: `scale(${pr(t, BEATS.enzyme, 0.25, EASE.back)})` }}>
        ● enzim keluar
      </div>
    </>
  );
};

/** p2: enzim + belerang → molekul gas ungu bergoyang → terbang meliuk ke ikon mata → mata menyipit pedih */
const Fumes: React.FC<{ t: number }> = ({ t }) => {
  const mix = pr(t, BEATS.mix, 0.4, EASE.inOut);
  const fume = pr(t, BEATS.fume, 0.3, EASE.back);
  const fly = pr(t, BEATS.fly, 0.8, EASE.inOut);
  const sting = pr(t, BEATS.eye, 0.2);
  const eye = { x: 215, y: 120 };
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        {/* ikon mata di atas; menyipit saat gas sampai */}
        <ellipse cx={eye.x} cy={eye.y} rx={110} ry={55 * (1 - 0.65 * sting)} fill="#ffffff" stroke={INK} strokeWidth={6} />
        <circle cx={eye.x} cy={eye.y} r={30 * (1 - 0.5 * sting)} fill="#3b2a1f" />
        {sting > 0 && <ellipse cx={eye.x} cy={eye.y} rx={118} ry={62} fill="none" stroke="#ff4d5e" strokeWidth={6} opacity={sting * (1 - pr(t, BEATS.eye + 0.4, 0.4))} />}
        {/* enzim (kuning) bergerak menabrak belerang (hijau) */}
        {fume < 1 && (
          <>
            <circle cx={100 + 115 * mix} cy={470} r={26} fill={YELLOW} stroke={INK} strokeWidth={4} opacity={1 - fume} />
            <circle cx={330 - 115 * mix} cy={470} r={26} fill="#8fd14f" stroke={INK} strokeWidth={4} opacity={1 - fume} />
          </>
        )}
        {/* molekul gas: 5 bulatan ungu, bergoyang lalu terbang ke mata */}
        {[0, 1, 2, 3, 4].map((i) => {
          const k = pr(t, BEATS.fume + i * 0.05, 0.25, EASE.back);
          if (k <= 0) return null;
          const x0 = 215 + (i - 2) * 55;
          const y0 = 470 + ((i % 2) * 2 - 1) * 25;
          const u = Math.max(0, Math.min(1, fly * 1.3 - i * 0.07));
          const x = x0 + (eye.x - x0) * u + Math.sin(u * Math.PI) * (i - 2) * 50;
          const y = y0 + (eye.y + 40 - y0) * u;
          const jiggle = fly <= 0 ? wobble(t, BEATS.fume + i * 0.05 + 0.2, 6, 0.8) : 0;
          return (
            <g key={i} transform={`translate(${x + jiggle} ${y}) scale(${k * (1 - 0.6 * u)})`}>
              <circle r={24} fill={FUME} stroke={INK} strokeWidth={4} />
              <circle cx={-7} cy={-4} r={4} fill={INK} />
              <circle cx={7} cy={-4} r={4} fill={INK} />
              <path d="M-7 8 L0 4 L7 8" stroke={INK} strokeWidth={3} fill="none" />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 545, textAlign: "center", ...label(34), opacity: pr(t, BEATS.fume, 0.2) }}>
        gas <span style={{ color: FUME }}>propanetial</span>
      </div>
    </>
  );
};

/** p3: mata besar — saraf tersetrum, kelenjar memompa, air naik sampai banjir */
const EyeFlood: React.FC<{ t: number }> = ({ t }) => {
  const zap = t >= BEATS.zap && t < BEATS.zap + 0.6;
  const pump = [0, 0.3, 0.6].reduce((m, d) => m + Math.sin(Math.PI * pr(t, BEATS.pump + d, 0.25, (v) => v)), 0);
  const level = pr(t, BEATS.flood - 0.4, 0.9, EASE.inOut);
  const top = 600 - 300 * level;
  const ph = (t - BEATS.flood) * 10;
  let surf = `M0 ${BP.h} L0 ${top}`;
  for (let i = 0; i <= 10; i++) surf += ` L${(BP.w * i) / 10} ${top + Math.sin(ph + i) * 10 * Math.sin(Math.PI * level)}`;
  surf += ` L${BP.w} ${BP.h} Z`;
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <clipPath id="eyeClip">
          <rect x={0} y={0} width={BP.w} height={BP.h} rx={30} />
        </clipPath>
        <ellipse cx={215} cy={300} rx={170} ry={95} fill="#ffffff" stroke={INK} strokeWidth={7} />
        <circle cx={215} cy={300} r={52} fill="#5b8f3a" stroke={INK} strokeWidth={5} />
        <circle cx={215} cy={300} r={24} fill={INK} />
        {/* kelenjar air mata (kiri atas) memompa */}
        <ellipse cx={80} cy={170} rx={45 * (1 + pump * 0.18)} ry={32 * (1 + pump * 0.18)} fill={TEAR} stroke={INK} strokeWidth={5} />
        <text x={40} y={130} fontSize={26} fontWeight={800} fontFamily={FONT} fill="#ffffff">
          kelenjar
        </text>
        {/* saraf: garis kuning dari mata ke kelenjar, kilat saat kaget */}
        <path d="M150 260 L120 215 L95 205" stroke={zap ? YELLOW : "rgba(255,255,255,0.4)"} strokeWidth={zap ? 10 : 5} fill="none" strokeLinecap="round" />
        {zap && <path d="M300 200 l-20 30 l18 0 l-20 34" stroke={YELLOW} strokeWidth={8} fill="none" />}
        <g clipPath="url(#eyeClip)">{level > 0 && <path d={surf} fill={TEAR} opacity={0.75} />}</g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", ...label(38), transform: `scale(${pr(t, BEATS.flood, 0.25, EASE.back)}) rotate(${wobble(t, BEATS.flood, 8, 0.6)}deg)` }}>
        dibilas! 💦
      </div>
    </>
  );
};

const InfoPanel: React.FC = () => {
  const t = useT();
  const from = S("p1") + 0.15;
  const to = END("p3");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const view = t < S("p2") ? "cells" : t < S("p3") ? "fumes" : "eye";
  // panel "menggeser" isi tiap pergantian poin (squash kecil)
  const flip = [S("p2"), S("p3")].reduce((m, a) => m + Math.sin(Math.PI * pr(t, a, 0.25, (v) => v)), 0);
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {view === "cells" && <Cells t={t} />}
      {view === "fumes" && <Fumes t={t} />}
      {view === "eye" && <EyeFlood t={t} />}
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
  );
};

/* --------------------------------- tips --------------------------------- */

const CHECK_TOP = 1100;
const CHECK_ROW = 92;
const CHECKS = [
  { label: "dinginkan dulu 🧊", at: () => BEATS.t1 },
  { label: "pisau tajam 🔪", at: () => BEATS.t2 },
  { label: "nyalakan kipas 🌀", at: () => BEATS.t3 },
];
const checkBox = (i: number) => ({ x: 158, y: CHECK_TOP + i * CHECK_ROW + 55 });

const Checklist: React.FC = () => {
  const t = useT();
  const from = S("tips") + 0.6;
  const to = END("tips");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  return (
    <div style={{ position: "absolute", left: 120, top: CHECK_TOP, opacity: out, display: "flex", flexDirection: "column", gap: 16 }}>
      {CHECKS.map((c, i) => {
        const k = pr(t, from + i * 0.08, 0.3, EASE.back);
        const done = t >= c.at();
        const pop = done ? 1 + 0.25 * (1 - pr(t, c.at(), 0.25)) : 1;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, transform: `translateX(${-300 * (1 - k)}px) rotate(${wobble(t, c.at(), 4, 0.5)}deg)` }}>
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
            <div style={{ ...pillStyle, fontSize: 40, padding: "12px 24px", background: done ? (i === 0 ? "#cfeeff" : YELLOW) : "#ffffff" }}>{c.label}</div>
          </div>
        );
      })}
      <BrandTag style={{ paddingLeft: 96 }} />
    </div>
  );
};

/** embun beku menyebar di tepi layar saat "dinginkan", lalu memudar */
const Frost: React.FC = () => {
  const t = useT();
  const a = BEATS.t1;
  if (t < a || t > a + 1.4) return null;
  const k = pr(t, a, 0.3) * (1 - pr(t, a + 0.9, 0.5, EASE.in));
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        boxShadow: `inset 0 0 ${180 * k}px ${60 * k}px rgba(200,235,255,0.85)`,
      }}
    />
  );
};

/** kilau pisau "shing!" (bintang 4 sudut di bilah) */
const KnifeShine: React.FC = () => {
  const t = useT();
  const a = BEATS.t2 + 0.05;
  if (t < a || t > a + 0.7) return null;
  const p = toScreen(t, [-0.35, 1.6, 1.05]);
  const k = Math.sin(Math.PI * pr(t, a, 0.6, (v) => v));
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path
          d={`M${p.x} ${p.y - 90 * k} L${p.x + 14 * k} ${p.y - 14 * k} L${p.x + 90 * k} ${p.y} L${p.x + 14 * k} ${p.y + 14 * k} L${p.x} ${p.y + 90 * k} L${p.x - 14 * k} ${p.y + 14 * k} L${p.x - 90 * k} ${p.y} L${p.x - 14 * k} ${p.y - 14 * k} Z`}
          fill="#ffffff"
          transform={`rotate(${pr(t, a, 0.6) * 90} ${p.x} ${p.y})`}
        />
      </svg>
      <div style={{ position: "absolute", left: p.x + 40, top: p.y - 130, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#ffffff", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke", transform: `scale(${pr(t, a, 0.15, EASE.back)}) rotate(-8deg)`, opacity: k > 0.05 ? 1 : 0 }}>
        shing!
      </div>
    </>
  );
};

/** angin kipas: garis lengkung melintas sekali dari kanan ke kiri */
const Wind: React.FC = () => {
  const t = useT();
  const a = BEATS.t3 + 0.1;
  if (t < a || t > a + 0.9) return null;
  const u = pr(t, a, 0.9, (v) => v);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.sin(Math.PI * u) }}>
      {[0, 1, 2, 3].map((i) => {
        const y = 1250 + i * 70;
        const x = 1100 - u * 1400 - i * 60;
        return <path key={i} d={`M${x} ${y} q 80 -30 160 0 q 80 30 160 0`} stroke="#ffffff" strokeWidth={8} fill="none" strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** transisi whip: kilasan garis kecepatan tipis di tiap pergantian scene */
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
  { label: "tim kacamata renang 🥽", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim pasrah nangis 😭", at: () => BEATS.teamB, bg: YELLOW },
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
            style={{ ...pillStyle, borderRadius: 26, fontSize: 44, padding: "18px 36px", background: tm.bg, border: `5px solid ${INK}`, transform: `scale(${k * pop}) rotate(${wobble(t, tm.at(), 5, 0.5)}deg)` }}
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
    <Scrim />
    <Vignette />
    {/* hook */}
    <OnionFumes />
    <ComicMarks />
    {/* p1–p3 */}
    <InfoPanel />
    {/* tips */}
    <Frost />
    <Checklist />
    <TapCursor
      from={BEATS.t1 - 0.4}
      to={END("tips")}
      taps={[BEATS.t1, BEATS.t2, BEATS.t3]}
      keys={[
        { t: BEATS.t1 - 0.4, x: checkBox(0).x, y: checkBox(0).y + 40 },
        { t: BEATS.t1, ...checkBox(0) },
        { t: BEATS.t2, ...checkBox(1) },
        { t: BEATS.t3, ...checkBox(2) },
      ]}
    />
    {[BEATS.t1, BEATS.t2, BEATS.t3].map((a, i) => (
      <TapRing key={i} at={a} {...checkBox(i)} />
    ))}
    <KnifeShine />
    <Wind />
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
    <Flashes />
    <Letterbox />
  </>
);
