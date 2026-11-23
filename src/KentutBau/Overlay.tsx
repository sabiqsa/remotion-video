// Lapisan 2D "kenapa kentut bisa bau?": sinematik (scrim, vignette, macro, kilat) dan komedi/interaktif
// (awan hijau + "PRET!" di hook, bau dari tanaman layu, panel: tabung gas 99% tawar → bakteri usus bikin
// belerang → 4 makanan, penghitung 1→20 "normal", chip cek dokter, 2 tombol komen). Muncul sekali lalu diam.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { BEATS } from "./beats";
import { faceScreen, macroAt, plantScreen, seatScreen, thumbScreen } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";
import { countTicks } from "./sfx";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const STINK = "#8fd14f";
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

/** kilat putih tipis sekali saat "pret!" */
const Flashes: React.FC = () => {
  const t = useT();
  const a = BEATS.pret;
  const k = t >= a && t < a + 0.25 ? 1 - pr(t, a, 0.25) : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: k * 0.4 }} /> : null;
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

/* ------------------------------ hook: awan pret ------------------------------ */

const PUFFS = [
  { dx: -40, dy: 0, r: 95, d: 0 },
  { dx: 70, dy: -40, r: 80, d: 0.05 },
  { dx: -130, dy: -70, r: 70, d: 0.1 },
  { dx: 20, dy: -130, r: 85, d: 0.14 },
  { dx: 150, dy: 40, r: 60, d: 0.18 },
  { dx: -200, dy: 30, r: 55, d: 0.22 },
];
/** gelombang susulan: puff kecil yang menyembur keluar (ke kamera) lalu pudar */
const BURSTS = [0.45, 0.9, 1.35].flatMap((w, j) =>
  [0, 1, 2, 3].map((i) => ({ w, a: (i / 4) * Math.PI * 2 + j * 0.7, r: 40 + ((i + j) % 3) * 12 })),
);

/** awan hijau mengembang dari sofa (3 gelombang), teks "PRET!" pop lalu bergoyang */
const StinkCloud: React.FC = () => {
  const t = useT();
  const from = BEATS.pret;
  const to = END("hook");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.2, 0.2, EASE.in);
  const c = seatScreen(t);
  const word = pr(t, from + 0.05, 0.18, EASE.back) * out;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.88 * out }}>
        {PUFFS.map((p, i) => {
          const k = pr(t, from + p.d, 0.35, EASE.back);
          // tiap gelombang susulan, awan utama "mengembang" sekali
          const breathe = 1 + [0.45, 0.9, 1.35].reduce((m, w) => m + 0.08 * Math.sin(Math.PI * pr(t, from + w, 0.3, (v) => v)), 0);
          return (
            <circle key={i} cx={c.x + p.dx * (0.6 + 0.4 * k)} cy={c.y + p.dy * (0.6 + 0.4 * k) - 40} r={p.r * k * breathe} fill={STINK} stroke="#4f8a2a" strokeWidth={6} />
          );
        })}
        {BURSTS.map((b, i) => {
          const u = pr(t, from + b.w, 0.7, EASE.out);
          if (u <= 0 || u >= 1) return null;
          const dist = 120 + 260 * u;
          return (
            <circle
              key={`b${i}`}
              cx={c.x + Math.cos(b.a) * dist}
              cy={c.y - 60 + Math.sin(b.a) * dist * 0.7 - 120 * u}
              r={b.r * (0.6 + 1.2 * u)}
              fill={STINK}
              opacity={1 - u}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: Math.min(860, c.x + 190),
          top: c.y - 230,
          transform: `translate(-50%, -50%) rotate(${12 + wobble(t, from + 0.1, 10, 0.7)}deg) scale(${word * (1 + wobble(t, from + 0.1, 0.06, 0.7))})`,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 120,
          color: YELLOW,
          WebkitTextStroke: `9px ${INK}`,
          paintOrder: "stroke",
          textShadow: "0 7px 0 rgba(0,0,0,0.35)",
        }}
      >
        PRET!
      </div>
    </>
  );
};

/** tanda komik kecil dekat kepala: "?!" saat menoleh curiga, "sniff~" saat mencium piring, 👍 saat normal */
const ComicMarks: React.FC = () => {
  const t = useT();
  const marks: { at: number; to: number; text: string; dx: number; dy: number; size: number; color?: string; pos?: (t: number) => { x: number; y: number } }[] = [
    { at: BEATS.lookL, to: BEATS.fan, text: "?!", dx: 170, dy: -170, size: 90 },
    { at: BEATS.sniff, to: BEATS.f4, text: "sniff~", dx: -190, dy: -40, size: 52, color: "#ffffff" },
    { at: BEATS.f4, to: END("p3") - 0.15, text: "🤢", dx: 170, dy: -150, size: 100 },
    { at: BEATS.normal, to: BEATS.doctor, text: "👍", dx: 0, dy: -40, size: 120, pos: thumbScreen },
  ];
  return (
    <>
      {marks.map((m, i) => {
        if (t < m.at || t > m.to) return null;
        const p = (m.pos ?? faceScreen)(t);
        const k = pr(t, m.at, 0.2, EASE.back) * (1 - pr(t, m.to - 0.15, 0.15, EASE.in));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: Math.max(120, Math.min(960, p.x + m.dx)),
              top: p.y + m.dy,
              transform: `translate(-50%, -50%) scale(${k}) rotate(${wobble(t, m.at, 12, 0.6)}deg)`,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: m.size,
              color: m.color ?? YELLOW,
              WebkitTextStroke: m.color ? `6px ${INK}` : `7px ${INK}`,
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

/** tiga garis bau bergelombang di atas tanaman, muncul sekali saat layu */
const PlantStink: React.FC = () => {
  const t = useT();
  const from = BEATS.wilt;
  const to = END("hook");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3) * (1 - pr(t, to - 0.2, 0.2, EASE.in));
  const c = plantScreen(t);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k }}>
      {[-45, 0, 45].map((dx, i) => (
        <path
          key={i}
          d={`M${c.x + dx} ${c.y - 40} q 22 -30 0 -60 q -22 -30 0 -60`}
          stroke={STINK}
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={200}
          strokeDashoffset={200 * (1 - pr(t, from + i * 0.06, 0.35))}
        />
      ))}
    </svg>
  );
};

/* ------------------------------ panel p1–p3 ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 660 };
const label = (size: number, color = "#ffffff"): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap" });

/** p1: tabung gas terisi bergelombang + gelembung naik, lalu pita hijau 1% masuk bergoyang */
const GasJar: React.FC<{ t: number }> = ({ t }) => {
  const fill = pr(t, BEATS.jar, 0.8, EASE.inOut);
  const stink = pr(t, BEATS.stink, 0.3, EASE.back);
  const J = { x: 95, y: 70, w: 240, h: 470 };
  const grey = (J.h - 30) * fill;
  const top = J.y + J.h - grey;
  // permukaan bergelombang hanya selama mengisi, lalu rata
  const waveAmp = 14 * Math.sin(Math.PI * fill);
  const ph = (t - BEATS.jar) * 14;
  let surf = `M${J.x} ${J.y + J.h} L${J.x} ${top}`;
  for (let i = 0; i <= 12; i++) {
    const x = J.x + (J.w * i) / 12;
    surf += ` L${x} ${top + Math.sin(ph + i * 0.9) * waveAmp}`;
  }
  surf += ` L${J.x + J.w} ${J.y + J.h} Z`;
  const bandWob = wobble(t, BEATS.stink, 10, 0.7);
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <clipPath id="jarClip">
          <rect x={J.x} y={J.y} width={J.w} height={J.h} rx={26} />
        </clipPath>
        <g clipPath="url(#jarClip)">
          <path d={surf} fill="#aab3c2" />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const u = pr(t, BEATS.jar + i * 0.12, 0.6, (v) => v);
            if (u <= 0 || u >= 1) return null;
            return <circle key={i} cx={J.x + 40 + ((i * 47) % 160)} cy={J.y + J.h - 20 - u * grey} r={8 + (i % 3) * 4} fill="#ffffff" opacity={0.7 * (1 - u)} />;
          })}
          {stink > 0 && <rect x={J.x} y={J.y + 30 - 30 * stink + bandWob} width={J.w} height={30 * stink + 4} rx={12} fill={STINK} />}
        </g>
        <rect x={J.x} y={J.y} width={J.w} height={J.h} rx={26} fill="none" stroke="#ffffff" strokeWidth={8} />
      </svg>
      {["nitrogen", "CO₂", "hidrogen"].map((g, i) => {
        const at = BEATS.jar + 0.3 + i * 0.15;
        const k = pr(t, at, 0.25, EASE.back);
        const squash = 1 + wobble(t, at + 0.15, 0.25, 0.4);
        return (
          <div key={g} style={{ position: "absolute", left: 0, right: 0, top: 260 + i * 70, textAlign: "center", ...label(36, INK), opacity: k > 0 ? 1 : 0, transform: `translateY(${-60 * (1 - k)}px) scale(${k * (2 - squash)}, ${k * squash})` }}>
            {g}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", ...label(40) }}>
        <span style={{ color: "#c9d1dc" }}>99% tawar</span>
        {stink > 0 && <span style={{ color: STINK, display: "inline-block", transform: `scale(${stink}) rotate(${bandWob}deg)` }}> · 1% 🤢</span>}
      </div>
    </>
  );
};

/** p2: usus tergambar → bakteri mengunyah → gelembung belerang keluar & naik → telur retak berasap */
const Gut: React.FC<{ t: number }> = ({ t }) => {
  const gut = pr(t, BEATS.gut, 0.5);
  const bac = [0, 1, 2].map((i) => pr(t, BEATS.bacteria - 0.9 + i * 0.1, 0.25, EASE.back));
  const egg = pr(t, BEATS.egg, 0.3, EASE.back);
  const crack = pr(t, BEATS.egg + 0.3, 0.12);
  const bugs: [number, number][] = [
    [120, 300],
    [215, 380],
    [310, 300],
  ];
  const tops: [number, number][] = [
    [110, 110],
    [220, 85],
    [330, 115],
  ];
  // mengunyah: mulut buka-tutup selama "belerang … usus", lalu berhenti
  const chewing = t > BEATS.sulfur - 0.6 && t < BEATS.egg;
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <path
          d="M80 220 Q80 160 140 160 L290 160 Q350 160 350 220 Q350 280 290 280 L140 280 Q80 280 80 340 Q80 400 140 400 L290 400 Q350 400 350 460"
          stroke="#ff9aa8"
          strokeWidth={46}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={1400}
          strokeDashoffset={1400 * (1 - gut)}
        />
        {bugs.map(([x, y], i) => {
          if (bac[i] <= 0) return null;
          const chew = chewing ? Math.abs(Math.sin((t - BEATS.sulfur) * 12 + i)) : 0;
          return (
            <g key={i} transform={`translate(${x} ${y - chew * 6}) scale(${bac[i] * (1 + chew * 0.08)}, ${bac[i] * (1 - chew * 0.08)})`}>
              <ellipse rx={30} ry={22} fill="#3ecf8e" stroke={INK} strokeWidth={5} />
              <circle cx={-9} cy={-5} r={5} fill={INK} />
              <circle cx={9} cy={-5} r={5} fill={INK} />
              <ellipse cx={0} cy={9} rx={9} ry={2 + chew * 7} fill={INK} />
            </g>
          );
        })}
        {tops.map(([x, y], i) => {
          // gelembung S keluar dari bakteri lalu naik ke atas
          const at = BEATS.sulfur + i * 0.18;
          const u = pr(t, at, 0.55, EASE.out);
          if (u <= 0) return null;
          const [bx, by] = bugs[i];
          const cx = bx + (x - bx) * u;
          const cy = by + (y - by) * u + wobble(t, at + 0.55, 6, 0.5);
          return (
            <g key={`s${i}`} transform={`translate(${cx} ${cy}) scale(${0.4 + 0.6 * u})`}>
              <circle r={32} fill={STINK} stroke="#4f8a2a" strokeWidth={5} />
              <text y={13} textAnchor="middle" fontSize={38} fontWeight={900} fontFamily={FONT} fill={INK}>
                S
              </text>
            </g>
          );
        })}
        {crack > 0 &&
          [-30, 0, 30].map((dx, i) => {
            const u = pr(t, BEATS.egg + 0.35 + i * 0.1, 0.8, (v) => v);
            if (u <= 0 || u >= 1) return null;
            return (
              <path
                key={`st${i}`}
                d={`M${150 + dx} ${560 - u * 70} q 14 -18 0 -36 q -14 -18 0 -36`}
                stroke={STINK}
                strokeWidth={8}
                fill="none"
                strokeLinecap="round"
                opacity={1 - u}
              />
            );
          })}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", ...label(34), opacity: pr(t, BEATS.sulfur, 0.2) }}>
        gas belerang (H₂S)
      </div>
      {egg > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 545, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, transform: `scale(${egg})` }}>
          <span style={{ fontSize: 70, display: "inline-block", transform: `rotate(${wobble(t, BEATS.egg + 0.05, 18, 0.35)}deg)` }}>{crack > 0.5 ? "🥚💥" : "🥚"}</span>
          <span style={{ ...pillStyle, fontSize: 32, padding: "6px 16px", background: STINK, transform: `rotate(${-6 + wobble(t, BEATS.egg + 0.35, 10, 0.6)}deg) scale(${pr(t, BEATS.egg + 0.3, 0.2, EASE.back)})` }}>busuk!</span>
        </div>
      )}
    </>
  );
};

const FOODS: [string, string, () => number][] = [
  ["🥚", "telur", () => BEATS.f1],
  ["🍖", "daging", () => BEATS.f2],
  ["🥦", "brokoli", () => BEATS.f3],
  ["🧅", "bawang", () => BEATS.f4],
];

const Foods: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 34, right: 30, top: 55, display: "flex", flexDirection: "column", gap: 22 }}>
    {FOODS.map(([e, l, at], i) => (
      <div
        key={l}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          opacity: t >= at() - 0.25 ? 1 : 0,
          transform: `translateX(${-420 * (1 - pr(t, at() - 0.25, 0.3, EASE.back))}px) rotate(${wobble(t, at() + 0.05, 6, 0.5)}deg)`,
        }}
      >
        <div style={{ fontSize: 84, display: "inline-block", transform: `rotate(${-360 * (1 - pr(t, at() - 0.25, 0.35))}deg)` }}>{e}</div>
        <div style={{ ...pillStyle, fontSize: 36, padding: "10px 20px", background: i === 3 ? YELLOW : "#ffffff", transform: `scale(${1 + wobble(t, at(), 0.15, 0.4)})` }}>{l}</div>
      </div>
    ))}
  </div>
);

const InfoPanel: React.FC = () => {
  const t = useT();
  const from = BEATS.jar - 0.3;
  const to = END("p3");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const view = t < S("p2") ? "jar" : t < S("p3") ? "gut" : "foods";
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, transform: `scale(${k})` }}>
      {view === "jar" && <GasJar t={t} />}
      {view === "gut" && <Gut t={t} />}
      {view === "foods" && <Foods t={t} />}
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
      <div style={{ ...pillStyle, fontSize: size, padding: "14px 32px", background: bg, transform: `scale(${s}) rotate(${rot + wobble(t, from + 0.2, 6, 0.7)}deg)` }}>{text}</div>
    </Row>
  );
};

/* --------------------------------- tips --------------------------------- */

/** penghitung 💨 ×1 → ×20 bergaya slot (angka meluncur naik + puff kecil), lalu "✓ normal" + konfeti */
const Counter: React.FC = () => {
  const t = useT();
  const from = BEATS.count - 0.3;
  const to = END("tips");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const ticks = countTicks();
  const n = 1 + ticks.filter((a) => t >= a).length;
  const last = ticks.filter((a) => t >= a).pop() ?? from;
  const slide = 1 - pr(t, last, 0.1);
  const ok = pr(t, BEATS.normal, 0.3, EASE.back);
  const land = n === 20 ? 1 + 0.18 * (1 - pr(t, ticks[ticks.length - 1], 0.3)) : 1;
  return (
    <div style={{ position: "absolute", left: 90, top: 760, width: 440, ...PANEL, transform: `scale(${k}) rotate(${wobble(t, BEATS.normal, 3, 0.5)}deg)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ ...label(46, "#c9d1dc") }}>per hari</div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 120, display: "inline-block", transform: `scale(${1 + 0.15 * slide})` }}>💨</span>
        <div style={{ height: 170, overflow: "hidden", display: "flex", alignItems: "center" }}>
          <div style={{ ...label(150), transform: `translateY(${slide * 60}px) scale(${land})`, opacity: 1 - slide * 0.6, fontVariantNumeric: "tabular-nums" }}>×{n}</div>
        </div>
      </div>
      <div style={{ ...pillStyle, fontSize: 44, padding: "10px 28px", background: GREEN, color: "#ffffff", transform: `scale(${ok})` }}>✓ normal</div>
      <BrandTag />
    </div>
  );
};

const CONFETTI = Array.from({ length: 26 }).map((_, i) => ({
  a: -Math.PI / 2 + ((i / 26) - 0.5) * 2.6,
  v: 520 + ((i * 97) % 5) * 90,
  c: [YELLOW, GREEN, "#ff7eb6", "#6ec6ff", "#ffffff"][i % 5],
  r: (i * 53) % 360,
}));

/** konfeti meledak sekali dari panel saat "normal", jatuh, lalu habis */
const Confetti: React.FC = () => {
  const t = useT();
  const d = t - BEATS.normal;
  if (d < 0 || d > 1.3) return null;
  const o = { x: 310, y: 1000 };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {CONFETTI.map((c, i) => {
        const x = o.x + Math.cos(c.a) * c.v * d;
        const y = o.y + Math.sin(c.a) * c.v * d + 900 * d * d;
        return (
          <rect key={i} x={x - 9} y={y - 5} width={18} height={10} rx={2} fill={c.c} opacity={1 - pr(t, BEATS.normal + 0.9, 0.4)} transform={`rotate(${c.r + d * 720} ${x} ${y})`} />
        );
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
  { label: "tim ngaku 🙋", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim nuduh orang lain 😏", at: () => BEATS.teamB, bg: YELLOW },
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
    <StinkCloud />
    <PlantStink />
    <ComicMarks />
    {/* p1–p3 */}
    <InfoPanel />
    {/* tips */}
    <Counter />
    <Confetti />
    <Chip text="⚠️ bau banget + perut sakit? cek dokter" from={BEATS.doctor - 0.1} to={END("tips")} top={1420} bg="#ffffff" rot={-2} size={38} />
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
