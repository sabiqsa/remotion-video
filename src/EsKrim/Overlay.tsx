// Lapisan 2D "kenapa makan es krim bikin kepala nyut?": sinematik (scrim, vignette, macro, kilat, whip) dan
// komedi/interaktif (retakan es + kepingan salju di kepala, NYUT! berdenyut + kilat di kedua pelipis (simetris),
// panel: penampang mulut + pembuluh menyempit/melebar → saraf "salah alamat" ke dahi → hitung mundur hilang,
// checklist pelan-pelan + lidah, siput, uap hangat, 2 tombol komen). Gerak terikat ketukan, lalu berhenti.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { DracinLook, DracinPetals, DracinStamp, DracinVs } from "../brand/Dracin";
import { BEATS, DRACIN, NYUTS } from "./beats";
import { faceScreen, freezeAt, macroAt } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const GREEN = "#2fd27a";
const ICE = "#bfe9ff";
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
  background: "rgba(14,16,34,0.95)",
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





/** kilat putih tipis saat gigitan besar */
const Flashes: React.FC = () => {
  const t = useT();
  const a = BEATS.freeze;
  const k = t >= a && t < a + 0.2 ? 1 - pr(t, a, 0.2) : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: "#e6f7ff", opacity: k * 0.5 }} /> : null;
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




/* ------------------------------ hook: beku + NYUT ------------------------------ */

/** retakan es menyebar dari kepala (simetris kiri-kanan) + kepingan salju; mencair saat lega */
const FrostHead: React.FC = () => {
  const t = useT();
  const f = freezeAt(t);
  if (f <= 0.01) return null;
  const c = faceScreen(t);
  const m = macroAt(t);
  const s = 1 + m * 0.9;
  const grow = pr(t, BEATS.freeze, 0.35, EASE.out);
  const cracks = [-1, 1].flatMap((side) =>
    [-0.5, 0, 0.55].map((a, i) => {
      const len = (120 + i * 30) * grow * s;
      const ang = (side > 0 ? 0 : Math.PI) + side * a;
      const x0 = c.x + Math.cos(ang) * 190 * s;
      const y0 = c.y - 40 * s + Math.sin(ang) * 150 * s;
      const x1 = x0 + Math.cos(ang) * len;
      const y1 = y0 + Math.sin(ang) * len;
      const mx = (x0 + x1) / 2 + side * 14;
      const my = (y0 + y1) / 2 - 12;
      return <path key={`${side}${i}`} d={`M${x0} ${y0} L${mx} ${my} L${x1} ${y1}`} stroke={ICE} strokeWidth={7} fill="none" strokeLinecap="round" />;
    }),
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: f }}>
      {cracks}
      {[-1, 1].flatMap((side) =>
        [0, 1].map((i) => {
          const k = pr(t, BEATS.freeze + 0.1 + i * 0.12, 0.25, EASE.back);
          const x = c.x + side * (250 + i * 70) * s;
          const y = c.y - (220 - i * 120) * s;
          return (
            <text key={`${side}${i}`} x={x} y={y} textAnchor="middle" fontSize={64 * k} transform={`rotate(${wobble(t, BEATS.freeze + 0.2, 20, 0.8) * side} ${x} ${y})`}>
              ❄️
            </text>
          );
        }),
      )}
    </svg>
  );
};

/** tiap NYUT: cincin merah di kepala + kilat di kedua pelipis (simetris) + teks NYUT! */
const NyutPulses: React.FC = () => {
  const t = useT();
  const c = faceScreen(t);
  const m = macroAt(t);
  const s = 1 + m * 0.9;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {NYUTS.map((a, i) => {
          const u = pr(t, a, 0.45, EASE.out);
          if (u <= 0 || u >= 1) return null;
          return (
            <g key={i} opacity={1 - u}>
              <ellipse cx={c.x} cy={c.y - 60 * s} rx={(200 + u * 140) * s} ry={(170 + u * 120) * s} fill="none" stroke="#ff4d5e" strokeWidth={10} />
              {[-1, 1].map((side) => {
                const x = c.x + side * 240 * s;
                const y = c.y - 140 * s;
                return <path key={side} d={`M${x} ${y - 50} l${-side * 22} 40 l${side * 26} 0 l${-side * 22} 44`} stroke={YELLOW} strokeWidth={9} fill="none" strokeLinejoin="round" />;
              })}
            </g>
          );
        })}
      </svg>
      {NYUTS.map((a, i) => {
        const k = t >= a && t < a + 0.45 ? pr(t, a, 0.12, EASE.back) * (1 - pr(t, a + 0.3, 0.15, EASE.in)) : 0;
        if (k <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c.x,
              top: c.y + 260 * s * 0.6,
              transform: `translate(-50%, -50%) scale(${k * (1 + i * 0.12)}) rotate(${i % 2 ? 6 : -6}deg)`,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 110,
              color: "#ff4d5e",
              WebkitTextStroke: `9px ${INK}`,
              paintOrder: "stroke",
              whiteSpace: "nowrap",
            }}
          >
            NYUT!
          </div>
        );
      })}
    </>
  );
};

/** tanda komik: aaa~, 😌, 👍, uap hangat dari mulut */
const ComicMarks: React.FC = () => {
  const t = useT();
  type Mark = { at: number; to: number; text: string; dx: number; dy: number; size: number; color?: string };
  const marks: Mark[] = [
    { at: BEATS.aaa, to: BEATS.narrow - 0.1, text: "aaa~", dx: -220, dy: 40, size: 60, color: "#ffffff" },
    { at: BEATS.gone + 0.1, to: END("p3") - 0.15, text: "😌", dx: 190, dy: -180, size: 90 },
    { at: BEATS.t2 + 0.45, to: END("tips") - 0.15, text: "👍", dx: 190, dy: 150, size: 110 },
  ];
  return (
    <>
      {marks.map((m, i) => {
        if (t < m.at || t > m.to) return null;
        const p = faceScreen(t);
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

/** uap hangat naik dari mulut saat "lidah ke langit-langit" */
const WarmSteam: React.FC = () => {
  const t = useT();
  const a = BEATS.t2 + 0.1;
  if (t < a || t > a + 1.1) return null;
  const c = faceScreen(t);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {[-1, 0, 1].map((d, i) => {
        const u = pr(t, a + i * 0.08, 0.9, EASE.out);
        return (
          <path
            key={i}
            d={`M${c.x + d * 40} ${c.y + 60 - u * 120} q 16 -22 0 -44 q -16 -22 0 -44`}
            stroke="#ffb36b"
            strokeWidth={8}
            fill="none"
            strokeLinecap="round"
            opacity={Math.sin(Math.PI * u)}
          />
        );
      })}
    </svg>
  );
};

/** siput merayap pelan melintas di bawah saat "pelan-pelan" */
const Snail: React.FC = () => {
  const t = useT();
  const a = BEATS.t1 - 0.2;
  const to = END("tips");
  if (t < a || t > to) return null;
  const u = pr(t, a, to - a, (v) => v);
  return <div style={{ position: "absolute", left: 980 - u * 420, top: 1430, fontSize: 90, opacity: 1 - pr(t, to - 0.2, 0.2) }}>🐌</div>;
};

/* ------------------------------ panel p1–p3 ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 660 };
const label = (size: number, color = "#ffffff"): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap" });

/** profil kepala samping (menghadap kiri) dipakai p1 & p2 */
const HeadProfile: React.FC = () => (
  <path
    d="M330 90 Q400 120 400 230 Q400 330 340 380 L340 470 L240 470 L240 420 Q170 420 150 400 L120 400 Q100 395 105 375 L95 360 Q85 350 100 340 L90 320 Q80 300 110 290 Q100 230 150 160 Q210 80 330 90 Z"
    fill="#f0c7a0"
    stroke={INK}
    strokeWidth={5}
  />
);

/** p1: es krim masuk mulut → gelombang dingin → pembuluh di langit-langit menyempit (biru) lalu melebar (merah) */
const Palate: React.FC<{ t: number }> = ({ t }) => {
  const cold = pr(t, BEATS.cold, 0.5);
  const narrow = pr(t, BEATS.narrow, 0.3, EASE.inOut);
  const widen = pr(t, BEATS.widen, 0.3, EASE.back);
  const w = 16 - narrow * 10 + widen * 18 + wobble(t, BEATS.widen + 0.3, 3, 0.8);
  const col = widen > 0.3 ? "#ff4d5e" : narrow > 0.3 ? "#6ec6ff" : "#ff8a8a";
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <HeadProfile />
        {/* rongga mulut + langit-langit */}
        <path d="M120 360 Q200 330 300 345" stroke="#c2185b" strokeWidth={8} fill="none" />
        <path d="M130 352 Q205 322 290 336" stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" />
        {/* es krim di mulut + gelombang dingin naik */}
        <circle cx={150} cy={378} r={20} fill="#ff9ec7" stroke={INK} strokeWidth={3} />
        {cold > 0 &&
          [0, 1, 2].map((i) => {
            const u = Math.max(0, Math.min(1, cold * 1.4 - i * 0.2));
            return <path key={i} d={`M${150 + i * 40} ${375 - u * 30} q 15 -12 30 0`} stroke={ICE} strokeWidth={6} fill="none" opacity={1 - u * 0.3} />;
          })}
      </svg>
      <div style={{ position: "absolute", left: 20, top: 500, ...label(30) }}>langit-langit mulut</div>
      <div style={{ position: "absolute", left: 20, top: 550, ...label(34, col), transform: `scale(${Math.max(narrow, 0.001)})`, transformOrigin: "0% 50%" }}>
        {widen > 0.3 ? "melebar! 🔴" : "menyempit 🔵"}
      </div>
    </>
  );
};

/** p2: sinyal berjalan dari langit-langit menyusuri saraf ke dahi → dahi berkedip + cap "salah alamat" */
const Nerve: React.FC<{ t: number }> = ({ t }) => {
  const u = pr(t, BEATS.signal, 1.6, EASE.inOut);
  const hit = pr(t, BEATS.forehead, 0.25, EASE.back);
  const stamp = pr(t, BEATS.forehead + 0.35, 0.2, EASE.in);
  // jalur saraf: langit-langit (210,340) → belakang hidung → dahi (150,170)
  const P0 = [210, 340];
  const P1 = [270, 260];
  const P2 = [150, 175];
  const q = (a: number, b: number, c: number, k: number) => (1 - k) * (1 - k) * a + 2 * (1 - k) * k * b + k * k * c;
  const dx = q(P0[0], P1[0], P2[0], u);
  const dy = q(P0[1], P1[1], P2[1], u);
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <HeadProfile />
        <path d={`M${P0[0]} ${P0[1]} Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`} stroke={YELLOW} strokeWidth={6} strokeDasharray="12 10" fill="none" />
        {u > 0 && u < 1 && <circle cx={dx} cy={dy} r={14} fill="#ffffff" stroke={YELLOW} strokeWidth={5} />}
        {hit > 0 && (
          <g transform={`translate(150 175) scale(${hit})`}>
            <circle r={40 + wobble(t, BEATS.forehead, 6, 0.6)} fill="#ff4d5e" opacity={0.75} />
            <text y={14} textAnchor="middle" fontSize={40}>
              📍
            </text>
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", left: 20, top: 500, ...label(32, YELLOW), opacity: pr(t, BEATS.signal, 0.2) }}>saraf yang sama</div>
      {stamp > 0 && (
        <div style={{ position: "absolute", left: 60, top: 548, border: "5px solid #ff4d5e", borderRadius: 14, padding: "4px 14px", ...label(34, "#ff4d5e"), transform: `scale(${2 - stamp}) rotate(-8deg)`, opacity: stamp, background: "rgba(255,255,255,0.92)" }}>
          salah alamat 📮
        </div>
      )}
    </>
  );
};

/** p3: hitung mundur 3 → 2 → 1 → ✓ hilang */
const Countdown: React.FC<{ t: number }> = ({ t }) => {
  const steps = [BEATS.count, BEATS.count + 0.4, BEATS.count + 0.8, BEATS.gone];
  const idx = steps.filter((a) => t >= a).length;
  const last = steps[Math.max(0, idx - 1)];
  const pop = idx > 0 ? pr(t, last, 0.2, EASE.back) : 0;
  const ring = idx > 0 ? Math.min(1, (t - BEATS.count) / (BEATS.gone - BEATS.count)) : 0;
  const text = idx === 0 ? "" : idx < 4 ? String(4 - idx) : "✓";
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <circle cx={215} cy={290} r={150} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={22} />
        <circle cx={215} cy={290} r={150} fill="none" stroke={idx === 4 ? GREEN : ICE} strokeWidth={22} strokeDasharray={2 * Math.PI * 150} strokeDashoffset={2 * Math.PI * 150 * (1 - ring)} transform="rotate(-90 215 290)" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", ...label(170, idx === 4 ? GREEN : "#ffffff"), transform: `scale(${pop})` }}>{text}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", ...label(38, GREEN), transform: `scale(${pr(t, BEATS.gone + 0.1, 0.25, EASE.back)})` }}>
        hilang, gak bahaya ✓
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
  const view = t < S("p2") ? "palate" : t < S("p3") ? "nerve" : "count";
  const flip = [S("p2"), S("p3")].reduce((m, a) => m + Math.sin(Math.PI * pr(t, a, 0.25, (v) => v)), 0);
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, overflow: "hidden", transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {view === "palate" && <Palate t={t} />}
      {view === "nerve" && <Nerve t={t} />}
      {view === "count" && <Countdown t={t} />}
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
  );
};

/* --------------------------------- tips --------------------------------- */

const CHECK_TOP = 1120;
const CHECK_ROW = 92;
const CHECKS = [
  { label: "makan pelan-pelan 🐢", at: () => BEATS.t1 },
  { label: "lidah ke langit-langit 👅", at: () => BEATS.t2 },
];
const checkBox = (i: number) => ({ x: 158, y: CHECK_TOP + i * CHECK_ROW + 55 });

const Checklist: React.FC = () => {
  const t = useT();
  const from = BEATS.t1 - 0.6;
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
            <div style={{ ...pillStyle, fontSize: 40, padding: "12px 24px", background: done ? YELLOW : "#ffffff" }}>{c.label}</div>
          </div>
        );
      })}
      <BrandTag style={{ paddingLeft: 96 }} />
    </div>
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
  { label: "tim makan pelan 🍦", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim langsung gigit 😬", at: () => BEATS.teamB, bg: YELLOW },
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
            style={{ ...pillStyle, borderRadius: 26, fontSize: 44, padding: "18px 36px", background: tm.bg, border: `5px solid ${INK}`, transform: `scale(${k * pop}) rotate(${wobble(t, tm.at(), 5, 0.5)}deg)` }}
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
    <FrostHead />
    <NyutPulses />
    {/* p1–p3 */}
    <InfoPanel />
    {/* tips */}
    <Snail />
    <WarmSteam />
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
    <ComicMarks />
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
