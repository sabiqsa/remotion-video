// Lapisan 2D "kenapa nyamuk lebih suka gigit kamu?": sinematik (scrim, vignette, macro, kilat, whip) dan
// komedi/interaktif (nyamuk terbang mengerubuti si biru, PLAK! + nyamuk gepeng, teman 😎, panel: jejak CO2 +
// radar antena → bakteri kulit + gelombang asam + magnet → kamera panas mengunci target, checklist 3 cara +
// kabut losion, gelembung sabun, angin kipas meniup nyamuk, 2 tombol komen). Gerak terikat ketukan, lalu berhenti.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { BEATS } from "./beats";
import { armScreen, faceScreen, friendFaceScreen, macroAt } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const GREEN = "#2fd27a";
const CO2 = "#c9d1dc";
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



/** kilat putih tipis saat PLAK! */
const Flashes: React.FC = () => {
  const t = useT();
  const a = BEATS.slap;
  const k = t >= a && t < a + 0.2 ? 1 - pr(t, a, 0.2) : 0;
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


/* ------------------------------ nyamuk ------------------------------ */

/** sprite nyamuk kartun: badan belang, kaki panjang, sayap mengepak saat terbang */
const Mosquito: React.FC<{ x: number; y: number; s?: number; flap: boolean; t: number; flat?: number; rot?: number; opacity?: number }> = ({ x, y, s = 1, flap, t, flat = 0, rot = 0, opacity = 1 }) => {
  const wing = flap ? (Math.floor(t * 40) % 2 ? 0.35 : 1) : 0.8;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + flat * 0.6)}, ${s * (1 - flat * 0.75)})`} opacity={opacity}>
      {[-1, 1].map((d) => (
        <ellipse key={d} cx={d * 14} cy={-16} rx={16} ry={9 * wing} fill="rgba(220,240,255,0.75)" stroke="#ffffff" strokeWidth={2} transform={`rotate(${d * 25} ${d * 14} -16)`} />
      ))}
      {[-1, 1].flatMap((d) => [0, 1, 2].map((i) => <path key={`${d}${i}`} d={`M${d * 4} ${2 + i * 5} q ${d * 18} ${6 + i * 4} ${d * 26} ${18 + i * 6}`} stroke="#2a2a33" strokeWidth={2.5} fill="none" />))}
      <ellipse cx={0} cy={4} rx={7} ry={12} fill="#3a3f4b" />
      <ellipse cx={0} cy={18} rx={5} ry={10} fill="#5a6070" />
      <line x1={-5} y1={14} x2={5} y2={14} stroke="#ffffff" strokeWidth={2} />
      <line x1={-5} y1={20} x2={5} y2={20} stroke="#ffffff" strokeWidth={2} />
      <circle cx={0} cy={-8} r={6} fill="#2a2a33" />
      <circle cx={-2.5} cy={-9} r={2} fill="#ff4d5e" />
      <circle cx={2.5} cy={-9} r={2} fill="#ff4d5e" />
      <line x1={0} y1={-12} x2={0} y2={-26} stroke="#2a2a33" strokeWidth={2} />
    </g>
  );
};

type Bug = { from: [number, number]; off: [number, number]; d: number; arm?: boolean };
/** 5 nyamuk hook: datang dari luar layar, mengitari si biru, lalu hinggap; yang di lengan gepeng saat PLAK! */
const HOOK_BUGS: Bug[] = [
  { from: [-120, 700], off: [0, 0], d: 0, arm: true },
  { from: [1200, 600], off: [-150, -150], d: 0.08 },
  { from: [-150, 1300], off: [120, -230], d: 0.14 },
  { from: [1200, 1350], off: [180, -40], d: 0.2 },
  { from: [500, -100], off: [-60, -320], d: 0.26 },
];

const HookMosquitoes: React.FC = () => {
  const t = useT();
  const from = BEATS.swarm;
  const to = END("hook");
  if (t < from || t > to) return null;
  const arm = armScreen(t);
  const face = faceScreen(t);
  const m = macroAt(t);
  const s = 1.3 + 0.9 * m;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {HOOK_BUGS.map((b, i) => {
        const u = pr(t, from + b.d, 0.75, EASE.inOut);
        const tx = b.arm ? arm.x : face.x + b.off[0] * (1 + m);
        const ty = b.arm ? arm.y : face.y + 120 + b.off[1] * (1 + m);
        // lintasan meliuk saat terbang (hanya selama terbang), lalu melayang kecil di sekitar target
        const ph = (t - from) * 9 + i;
        const flying = u < 1;
        const wig = flying ? Math.sin(ph) * 40 * (1 - u) : 0;
        let x = b.from[0] + (tx - b.from[0]) * u + wig;
        let y = b.from[1] + (ty - b.from[1]) * u + Math.cos(ph * 0.8) * 30 * (1 - u);
        // setelah PLAK!: nyamuk di lengan gepeng, sisanya kabur keluar layar
        const flee = pr(t, BEATS.slap + 0.02, 0.5, EASE.in);
        const flat = b.arm ? pr(t, BEATS.slap, 0.08) : 0;
        if (!b.arm && flee > 0) {
          x += (x < 540 ? -1 : 1) * 900 * flee;
          y -= 500 * flee;
        }
        return <Mosquito key={i} x={x} y={y} s={s} flap={!b.arm || flat === 0} t={t} flat={flat} rot={b.arm ? 0 : wig * 0.3} />;
      })}
    </svg>
  );
};

/** dua nyamuk kembali mengikuti jejak CO2 (p1, "jauh") lalu hinggap di dekat si biru */
const ReturnMosquitoes: React.FC = () => {
  const t = useT();
  const from = BEATS.track - 0.1;
  const to = END("p1");
  if (t < from || t > to) return null;
  const f = faceScreen(t);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {[0, 1].map((i) => {
        const u = pr(t, from + i * 0.12, 0.7, EASE.inOut);
        const x0 = 1180;
        const y0 = 500 + i * 300;
        const tx = f.x + (i ? 140 : -150);
        const ty = f.y + (i ? -160 : 60);
        const ph = (t - from) * 10 + i;
        return <Mosquito key={i} x={x0 + (tx - x0) * u + Math.sin(ph) * 30 * (1 - u)} y={y0 + (ty - y0) * u} s={1.2} flap={u < 1} t={t} />;
      })}
    </svg>
  );
};

/** tips: 3 nyamuk datang lagi, mundur kena kabut losion, lalu tertiup angin kipas */
const TipMosquitoes: React.FC = () => {
  const t = useT();
  const from = S("tips") + 0.1;
  const to = BEATS.t3 + 0.9;
  if (t < from || t > to) return null;
  const f = faceScreen(t);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {[0, 1, 2].map((i) => {
        const u = pr(t, from + i * 0.1, 0.6, EASE.out);
        const back = pr(t, BEATS.t1 + 0.1, 0.4, EASE.out);
        const blow = pr(t, BEATS.t3 + 0.1, 0.7, EASE.in);
        const tx = f.x + [-170, 160, 30][i] + back * [-80, 90, 0][i];
        const ty = f.y + [-120, -60, -260][i] - back * 60;
        const x = 1180 + (tx - 1180) * u + blow * 1300 * (i % 2 ? 1 : 0.9);
        const y = 400 + i * 200 + (ty - 400 - i * 200) * u - blow * 200;
        return <Mosquito key={i} x={x} y={y} s={1.15} flap t={t} rot={blow * 360} opacity={1 - pr(t, BEATS.t3 + 0.6, 0.3)} />;
      })}
    </svg>
  );
};

/** tanda komik: PLAK!, gatel!, 😎 teman, puff CO2 dari mulut, 😱 cium ketiak, 💦 */
const ComicMarks: React.FC = () => {
  const t = useT();
  type Mark = { at: number; to: number; text: string; pos: (t: number) => { x: number; y: number }; dx: number; dy: number; size: number; color?: string };
  const marks: Mark[] = [
    { at: BEATS.slap, to: BEATS.slap + 0.7, text: "PLAK!", pos: armScreen, dx: -40, dy: -150, size: 110 },
    { at: BEATS.scratch, to: END("hook") - 0.15, text: "gatel!", pos: faceScreen, dx: -230, dy: -60, size: 60, color: "#ffffff" },
    { at: BEATS.swarm + 0.5, to: END("hook") - 0.15, text: "😎", pos: friendFaceScreen, dx: 0, dy: -230, size: 90 },
    { at: BEATS.bacteria, to: BEATS.acid + 0.3, text: "😱", pos: faceScreen, dx: 190, dy: -170, size: 90 },
    { at: BEATS.thermal + 0.2, to: END("p3") - 0.15, text: "💦", pos: faceScreen, dx: 170, dy: -200, size: 80 },
    { at: BEATS.t3 + 0.25, to: END("tips") - 0.15, text: "👍", pos: faceScreen, dx: 170, dy: 160, size: 110 },
  ];
  return (
    <>
      {marks.map((m, i) => {
        if (t < m.at || t > m.to) return null;
        const p = m.pos(t);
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

/** hembusan napas: 3 puff CO2 keluar dari mulut ke kanan atas, sekali */
const BreathPuffs: React.FC = () => {
  const t = useT();
  const a = BEATS.breath;
  if (t < a || t > a + 1.4) return null;
  const f = faceScreen(t);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {[0, 1, 2].map((i) => {
        const u = pr(t, a + i * 0.12, 1.0, EASE.out);
        if (u <= 0) return null;
        const x = f.x - 60 - u * (180 + i * 60);
        const y = f.y + 60 - u * (140 + i * 50);
        return (
          <g key={i} opacity={1 - pr(t, a + 0.9, 0.4)}>
            <circle cx={x} cy={y} r={28 + u * 26} fill={CO2} stroke="#ffffff" strokeWidth={4} />
            <text x={x} y={y + 9} textAnchor="middle" fontSize={24} fontWeight={800} fontFamily={FONT} fill={INK}>
              CO₂
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------ panel p1–p3 ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 660 };
const label = (size: number, color = "#ffffff"): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap" });

/** p1: jejak puff CO2 naik dari bawah; nyamuk di atas, antena berkedip + cincin radar, lalu menyusuri jejak */
const Radar: React.FC<{ t: number }> = ({ t }) => {
  const trail = [0, 1, 2, 3, 4].map((i) => pr(t, BEATS.breath - 0.3 + i * 0.1, 0.35, EASE.back));
  const pts: [number, number][] = [
    [90, 560],
    [160, 470],
    [250, 400],
    [300, 300],
    [330, 200],
  ];
  const ping = pr(t, BEATS.radar, 0.8, (v) => v);
  const track = pr(t, BEATS.track, 0.8, EASE.inOut);
  // nyamuk mulai di kanan atas, lalu menyusuri jejak ke bawah
  const idx = track * (pts.length - 1);
  const a = pts[pts.length - 1 - Math.floor(idx)] ?? pts[0];
  const b = pts[Math.max(0, pts.length - 2 - Math.floor(idx))] ?? pts[0];
  const f = idx - Math.floor(idx);
  const mx = track <= 0 ? 360 : a[0] + (b[0] - a[0]) * f;
  const my = track <= 0 ? 110 : a[1] + (b[1] - a[1]) * f - 40;
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        {pts.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${trail[i]})`}>
            <circle r={30 - i * 3} fill={CO2} stroke="#ffffff" strokeWidth={3} />
            <text y={7} textAnchor="middle" fontSize={18} fontWeight={800} fontFamily={FONT} fill={INK}>
              CO₂
            </text>
          </g>
        ))}
        {ping > 0 && ping < 1 && [0, 0.3].map((d) => <circle key={d} cx={mx} cy={my - 25} r={20 + Math.max(0, ping - d) * 120} fill="none" stroke={YELLOW} strokeWidth={5} opacity={Math.max(0, 1 - (ping - d) * 1.3)} />)}
        <Mosquito x={mx} y={my} s={1.6} flap={track > 0 && track < 1} t={t} />
        {ping > 0 && <circle cx={mx} cy={my - 42} r={6} fill={YELLOW} />}
        <text x={40} y={620} fontSize={30} fontWeight={800} fontFamily={FONT} fill="#ffffff">
          😮‍💨 napasmu
        </text>
      </svg>
      <div style={{ position: "absolute", right: 24, top: 150, ...label(30, YELLOW), transform: `scale(${pr(t, BEATS.radar, 0.25, EASE.back)}) rotate(${wobble(t, BEATS.radar, 8, 0.6)}deg)` }}>
        📡 kecium!
      </div>
    </>
  );
};

/** p2: kulit + bakteri pop → gelombang "asam" naik → magnet menarik 2 nyamuk */
const Skin: React.FC<{ t: number }> = ({ t }) => {
  const bugs: [number, number, string][] = [
    [100, 470, "#3ecf8e"],
    [210, 500, "#b57edc"],
    [320, 465, "#ffb84d"],
  ];
  const acid = pr(t, BEATS.acid, 0.6);
  const mag = pr(t, BEATS.magnet, 0.3, EASE.back);
  const pull = pr(t, BEATS.magnet + 0.15, 0.5, EASE.in);
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <rect x={30} y={500} width={370} height={130} rx={24} fill="#e8b48f" stroke={INK} strokeWidth={5} />
        <text x={150} y={600} fontSize={30} fontWeight={800} fontFamily={FONT} fill={INK}>
          kulit
        </text>
        {bugs.map(([x, y, c], i) => {
          const k = pr(t, BEATS.bacteria + i * 0.1, 0.25, EASE.back);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${k}) rotate(${wobble(t, BEATS.bacteria + i * 0.1 + 0.2, 10, 0.6)})`}>
              <ellipse rx={26} ry={20} fill={c} stroke={INK} strokeWidth={4} />
              <circle cx={-8} cy={-4} r={4} fill={INK} />
              <circle cx={8} cy={-4} r={4} fill={INK} />
              <path d="M-7 7 Q0 12 7 7" stroke={INK} strokeWidth={3} fill="none" />
            </g>
          );
        })}
        {/* gelombang bau asam naik dari bakteri */}
        {bugs.map(([x, y], i) => {
          const u = Math.max(0, acid - i * 0.1);
          if (u <= 0) return null;
          return (
            <path
              key={`a${i}`}
              d={`M${x} ${y - 30} q 18 -25 0 -50 q -18 -25 0 -50 q 18 -25 0 -50`}
              stroke={bugs[i][2]}
              strokeWidth={8}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={220}
              strokeDashoffset={220 * (1 - Math.min(1, u * 1.4))}
            />
          );
        })}
        {/* magnet di atas menarik nyamuk */}
        <g transform={`translate(215 140) scale(${mag}) rotate(${wobble(t, BEATS.magnet, 10, 0.6)})`}>
          <text x={0} y={30} textAnchor="middle" fontSize={96}>
            🧲
          </text>
        </g>
        {mag > 0 &&
          [0, 1].map((i) => (
            <Mosquito key={i} x={(i ? 400 : 30) + (215 - (i ? 400 : 30)) * pull * 0.75} y={260 - pull * 60} s={1.1} flap t={t} />
          ))}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", ...label(32, YELLOW), opacity: pr(t, BEATS.acid, 0.2) }}>
        bau asam khas kamu
      </div>
    </>
  );
};

/** p3: kamera panas — garis pindai membuka siluet merah (si biru) vs biru (teman), reticle mengunci */
const Thermal: React.FC<{ t: number }> = ({ t }) => {
  const scan = pr(t, BEATS.thermal, 0.6, EASE.inOut);
  const lock = pr(t, BEATS.lock, 0.35, EASE.back);
  const body = (x: number, hot: boolean) => (
    <g>
      <defs>
        <radialGradient id={hot ? "hot" : "cold"} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={hot ? "#fff27a" : "#6ec6ff"} />
          <stop offset="55%" stopColor={hot ? "#ff7a1a" : "#3a5bd9"} />
          <stop offset="100%" stopColor={hot ? "#d7263d" : "#1c2140"} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={250} r={62} fill={`url(#${hot ? "hot" : "cold"})`} />
      <rect x={x - 70} y={320} width={140} height={200} rx={50} fill={`url(#${hot ? "hot" : "cold"})`} />
    </g>
  );
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <clipPath id="scanClip">
          <rect x={0} y={0} width={BP.w} height={BP.h * scan} />
        </clipPath>
        <g clipPath="url(#scanClip)">
          {body(130, true)}
          {body(310, false)}
        </g>
        {scan > 0 && scan < 1 && <rect x={0} y={BP.h * scan - 4} width={BP.w} height={8} fill="#ffffff" opacity={0.8} />}
        {lock > 0 && (
          <g transform={`translate(130 300) scale(${2 - lock}) rotate(${(1 - lock) * 90})`} opacity={lock}>
            <circle r={95} fill="none" stroke="#ff4d5e" strokeWidth={6} />
            {[0, 90, 180, 270].map((a) => (
              <line key={a} x1={0} y1={-110} x2={0} y2={-75} stroke="#ff4d5e" strokeWidth={6} transform={`rotate(${a})`} />
            ))}
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", left: 20, right: 20, top: 545, display: "flex", justifyContent: "space-between", ...label(30) }}>
        <span style={{ color: "#ffb84d" }}>kamu 🔥</span>
        <span style={{ color: "#6ec6ff" }}>teman ❄️</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", ...label(34, "#ff4d5e"), transform: `scale(${lock})` }}>
        🎯 target dikunci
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
  const view = t < S("p2") ? "radar" : t < S("p3") ? "skin" : "thermal";
  const flip = [S("p2"), S("p3")].reduce((m, a) => m + Math.sin(Math.PI * pr(t, a, 0.25, (v) => v)), 0);
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, overflow: "hidden", transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {view === "radar" && <Radar t={t} />}
      {view === "skin" && <Skin t={t} />}
      {view === "thermal" && <Thermal t={t} />}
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
  { label: "pakai losion 🧴", at: () => BEATS.t1 },
  { label: "mandi habis keringetan 🚿", at: () => BEATS.t2 },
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
            <div style={{ ...pillStyle, fontSize: 40, padding: "12px 24px", background: done ? YELLOW : "#ffffff" }}>{c.label}</div>
          </div>
        );
      })}
      <BrandTag style={{ paddingLeft: 96 }} />
    </div>
  );
};


/** kabut losion: partikel putih menyembur sekali ke arah si biru */
const SprayMist: React.FC = () => {
  const t = useT();
  const a = BEATS.t1 + 0.05;
  if (t < a || t > a + 1.0) return null;
  const f = faceScreen(t);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 22 }).map((_, i) => {
        const u = pr(t, a + (i % 6) * 0.03, 0.7, EASE.out);
        const ang = -0.5 + (i / 22) * 1.0;
        const x = f.x - 260 + Math.cos(ang) * 420 * u;
        const y = f.y + 120 + Math.sin(ang) * 260 * u;
        return <circle key={i} cx={x} cy={y} r={8 + (i % 4) * 4} fill="#ffffff" opacity={0.75 * (1 - u)} />;
      })}
    </svg>
  );
};

/** gelembung sabun naik sekali saat "mandi" */
const Bubbles: React.FC = () => {
  const t = useT();
  const a = BEATS.t2;
  if (t < a || t > a + 1.3) return null;
  const f = faceScreen(t);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 10 }).map((_, i) => {
        const u = pr(t, a + i * 0.06, 0.9, EASE.out);
        const x = f.x - 200 + ((i * 83) % 400);
        const y = f.y + 300 - u * 420;
        const pop = pr(t, a + i * 0.06 + 0.8, 0.12);
        return <circle key={i} cx={x} cy={y} r={(18 + (i % 3) * 10) * (1 + pop * 0.5)} fill="rgba(180,230,255,0.25)" stroke="#ffffff" strokeWidth={3} opacity={u > 0 ? 1 - pop : 0} />;
      })}
    </svg>
  );
};

/** angin kipas: garis lengkung melintas sekali dari kiri ke kanan (kipas di kiri) */
const Wind: React.FC = () => {
  const t = useT();
  const a = BEATS.t3 + 0.1;
  if (t < a || t > a + 0.9) return null;
  const u = pr(t, a, 0.9, (v) => v);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.sin(Math.PI * u) }}>
      {[0, 1, 2, 3].map((i) => {
        const y = 760 + i * 90;
        const x = -340 + u * 1500 + i * 60;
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
  { label: "tim magnet nyamuk 🧲", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim gak pernah digigit 😎", at: () => BEATS.teamB, bg: YELLOW },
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
    <HookMosquitoes />
    {/* p1–p3 */}
    <BreathPuffs />
    <ReturnMosquitoes />
    <InfoPanel />
    {/* tips */}
    <TipMosquitoes />
    <SprayMist />
    <Bubbles />
    <Wind />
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
