// Lapisan 2D "kenapa kesemutan?": sinematik (scrim, vignette, macro, kilat) dan komedi/interaktif
// (semut kartun di kaki + stempel "BUKAN KAMI!", diagram kaki: beban menekan saraf → darah macet → sinyal
// berantakan, kilat jarum di betis, checklist 2 cara, 2 tombol komen). Muncul sekali lalu diam.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { BEATS } from "./beats";
import { faceScreen, legScreen, macroAt, painAt } from "./Scene3D";
import { END, sceneById } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const GREEN = "#2fd27a";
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
  const k = [BEATS.wobble, BEATS.needles].reduce((m, a) => Math.max(m, t >= a && t < a + 0.25 ? 1 - pr(t, a, 0.25) : 0), 0);
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: k * 0.55 }} /> : null;
};

/** garis konsentrasi manga di sekeliling wajah selama syok */
const SpeedLines: React.FC = () => {
  const t = useT();
  const k = painAt(t) * macroAt(t);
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


/* ---------------------------------- semut ---------------------------------- */

const Ant: React.FC<{ size: number; flip?: boolean }> = ({ size, flip }) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 100 70" style={{ display: "block", transform: flip ? "scaleX(-1)" : undefined }}>
    <g stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none">
      <path d="M38 40 L28 62 M50 42 L50 64 M62 40 L72 62 M38 34 L24 18 M62 34 L76 18" />
      <path d="M80 26 Q88 8 96 6 M84 28 Q96 18 99 20" />
    </g>
    <ellipse cx={22} cy={38} rx={20} ry={15} fill="#e0502e" stroke={INK} strokeWidth={3} />
    <ellipse cx={52} cy={37} rx={13} ry={11} fill="#e0502e" stroke={INK} strokeWidth={3} />
    <circle cx={79} cy={32} r={13} fill="#e0502e" stroke={INK} strokeWidth={3} />
    <circle cx={83} cy={29} r={5} fill="#ffffff" />
    <circle cx={85} cy={29} r={2.4} fill={INK} />
  </svg>
);

const ANTS = [
  { dx: -60, dy: -90, s: 130, d: 0, flip: false },
  { dx: 70, dy: 10, s: 112, d: 0.12, flip: true },
  { dx: -40, dy: 130, s: 120, d: 0.24, flip: false },
];

/** tiga semut pop di betis kiri, ikut posisi kaki di layar, hilang saat p1 */
const Ants: React.FC = () => {
  const t = useT();
  const from = BEATS.ants;
  const to = S("p1") + 0.2;
  if (t < from || t > to) return null;
  const p = legScreen(t);
  const out = 1 - pr(t, to - 0.2, 0.2, EASE.in);
  return (
    <>
      {ANTS.map((a, i) => {
        const k = pr(t, from + a.d, 0.25, EASE.back) * out;
        // satu langkah kecil sekali saat muncul
        const step = 12 * (1 - pr(t, from + a.d, 0.4));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.x + a.dx - a.s / 2 + (a.flip ? step : -step),
              top: p.y + a.dy,
              transform: `scale(${k})`,
              filter: "drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff) drop-shadow(0 4px 0 rgba(0,0,0,0.3))",
            }}
          >
            <Ant size={a.s} flip={a.flip} />
          </div>
        );
      })}
    </>
  );
};

/* ------------------------------ diagram kaki ------------------------------ */

const DG = { left: 70, top: 720, w: 420, h: 640 };
const NERVE_X = 175;
const BLOOD_X = 235;
const PINCH_Y = 230;
const Y0 = 70;
const Y1 = 540;

/** garis vertikal yang menjepit ke `dir` di sekitar PINCH_Y sebesar k */
const pinchPath = (x: number, dir: number, k: number) =>
  `M${x} ${Y0} L${x} ${PINCH_Y - 55} Q${x + dir * 26 * k} ${PINCH_Y} ${x} ${PINCH_Y + 55} L${x} ${Y1}`;

/** garis saraf zig-zag (sinyal berantakan) */
const zigPath = (x: number, k: number) => {
  let d = `M${x} ${Y0}`;
  for (let y = Y0 + 20, i = 0; y <= Y1; y += 20, i++) d += ` L${x + (i % 2 ? 14 : -14) * k} ${y}`;
  return d;
};

/** titik yang mengalir ke bawah sepanjang garis: posisi y untuk waktu alir `u` detik */
const flowY = (i: number, u: number, speed: number, gap = 58) => Y0 + ((i * gap + u * speed) % (Y1 - Y0));

const LegDiagram: React.FC = () => {
  const t = useT();
  const from = BEATS.diagram;
  const to = END("p3");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const hide = 1 - Math.min(1, macroAt(t) * 1.5);
  // beban masuk dari kanan saat "ketekan", diangkat saat "dilepas"
  const press = pr(t, BEATS.press - 0.1, 0.18, EASE.in) * (1 - pr(t, BEATS.release, 0.3, EASE.inOut));
  const thud = Math.max(0, 1 - pr(t, BEATS.press + 0.08, 0.25)) * (t >= BEATS.press + 0.08 ? 1 : 0);
  const chaos = pr(t, BEATS.chaos - 0.05, 0.12);
  // darah: mengalir sejak "darah", berhenti di jepitan saat "terhambat", deras lagi setelah "dilepas"
  const flowing = t >= BEATS.blood;
  const blocked = t >= BEATS.block && t < BEATS.release;
  const bloodOn = pr(t, BEATS.blood, 0.2);
  const tFlow = blocked ? BEATS.block : t;
  const uBlood = Math.max(0, tFlow - BEATS.blood) + Math.max(0, t - BEATS.release) * 1.2;
  const belowFade = blocked ? 1 - pr(t, BEATS.block, 0.5) : 1;
  // sinyal saraf (kuning): jalan sejak diagram muncul, macet saat "macet"
  const jam = t >= BEATS.jam && t < BEATS.release;
  const uNerve = Math.max(0, (jam ? BEATS.jam : t) - from);
  const jamX = pr(t, BEATS.jam, 0.25, EASE.back) * (1 - pr(t, BEATS.release, 0.2));
  // kilat jarum di diagram: kedip 6 langkah/detik selama chaos (bagian dari cerita, berhenti di akhir scene)
  const flick = Math.floor(t * 8) % 3;
  return (
    <div
      style={{
        position: "absolute",
        left: DG.left,
        top: DG.top,
        width: DG.w,
        height: DG.h,
        ...PANEL,
        padding: 0,
        transform: `scale(${k})`,
        transformOrigin: "50% 50%",
        opacity: hide,
      }}
    >
      <svg width={DG.w} height={DG.h} style={{ position: "absolute", inset: 0 }}>
        {/* kaki: paha + betis + telapak */}
        <path
          d={`M${NERVE_X - 50} ${Y0 - 30} L${BLOOD_X + 50} ${Y0 - 30} L${BLOOD_X + 40} ${Y1} L${BLOOD_X + 110} ${Y1 + 10} Q${BLOOD_X + 120} ${Y1 + 50} ${BLOOD_X + 80} ${Y1 + 52} L${NERVE_X - 40} ${Y1 + 52} L${NERVE_X - 50} ${Y0 - 30} Z`}
          fill="#f2c09b"
          stroke={INK}
          strokeWidth={5}
        />
        {/* pembuluh darah & saraf */}
        <path d={pinchPath(BLOOD_X, -1, press)} stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.85} />
        {chaos > 0 ? (
          <path d={zigPath(NERVE_X, chaos)} stroke={YELLOW} strokeWidth={10} fill="none" strokeLinejoin="round" />
        ) : (
          <path d={pinchPath(NERVE_X, 1, press)} stroke={YELLOW} strokeWidth={10} fill="none" strokeLinecap="round" />
        )}
        {/* sel darah */}
        {flowing &&
          Array.from({ length: 8 }).map((_, i) => {
            let y = flowY(i, uBlood, 260);
            const below = y > PINCH_Y;
            if (blocked && !below) y = Math.min(y, PINCH_Y - 40 - (i % 3) * 16);
            const op = bloodOn * (blocked && below ? belowFade : 1);
            return <circle key={i} cx={BLOOD_X + (blocked && !below ? ((i % 2) - 0.5) * 12 : 0)} cy={y} r={11} fill="#c8102e" stroke="#ffffff" strokeWidth={3} opacity={op} />;
          })}
        {/* sinyal saraf */}
        {chaos <= 0 &&
          Array.from({ length: 5 }).map((_, i) => {
            const y = flowY(i, uNerve, 220, 94);
            const op = jam && y > PINCH_Y ? 1 - pr(t, BEATS.jam, 0.3) : 1;
            return <circle key={`n${i}`} cx={NERVE_X} cy={y} r={9} fill="#fff6c2" stroke={INK} strokeWidth={2} opacity={op} />;
          })}
        {/* sinyal berantakan: kilat di sepanjang saraf */}
        {chaos > 0 &&
          [120, 210, 300, 390, 470].map((y, i) =>
            (i + flick) % 3 === 0 ? (
              <text key={y} x={NERVE_X + (i % 2 ? 24 : -66)} y={y} fontSize={44}>
                ⚡
              </text>
            ) : null,
          )}
        {/* tanda macet */}
        {jamX > 0 && (
          <g transform={`translate(${NERVE_X - 75} ${PINCH_Y + 70}) scale(${jamX})`}>
            <circle r={30} fill={RED} stroke={INK} strokeWidth={4} />
            <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
      </svg>
      {/* beban "duduk lama" menekan dari kanan */}
      <div
        style={{
          position: "absolute",
          left: BLOOD_X + 30 + 260 * (1 - press),
          top: PINCH_Y - 70 + thud * 8,
          width: 150,
          height: 140,
          borderRadius: 22,
          background: "#4b4f63",
          border: `5px solid ${INK}`,
          color: "#ffffff",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 34,
          lineHeight: 1.05,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          opacity: press > 0.01 ? 1 : 0,
          boxShadow: "0 6px 0 rgba(0,0,0,0.3)",
        }}
      >
        ditekan
        <br />
        lama
      </div>
      {/* legenda */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 18,
          display: "flex",
          justifyContent: "center",
          gap: 26,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 30,
          color: "#ffffff",
        }}
      >
        <span>
          <span style={{ color: YELLOW }}>●</span> saraf
        </span>
        <span>
          <span style={{ color: RED }}>●</span> darah
        </span>
      </div>
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
  );
};

/** garis jarum memancar sekali dari betis saat "tusuk-tusuk" */
const NeedleBurst: React.FC = () => {
  const t = useT();
  const a = BEATS.needles;
  if (t < a || t > a + 0.6) return null;
  const u = pr(t, a, 0.6);
  const p = legScreen(a);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - pr(t, a + 0.35, 0.25) }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const ang = (i / 12) * Math.PI * 2;
        const r0 = 40 + 80 * u;
        const r1 = r0 + 70;
        return (
          <line
            key={i}
            x1={p.x + Math.cos(ang) * r0}
            y1={p.y + Math.sin(ang) * r0}
            x2={p.x + Math.cos(ang) * r1}
            y2={p.y + Math.sin(ang) * r1}
            stroke={i % 2 ? "#ffffff" : YELLOW}
            strokeWidth={9}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

/* --------------------------------- tips --------------------------------- */

const CHECK_TOP = 1120;
const CHECK_ROW = 92;
const CHECKS = [
  { label: "ganti posisi tiap sebentar 🔄", at: () => BEATS.t1 },
  { label: "gerakin kaki pelan-pelan 🦶", at: () => BEATS.t2 },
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
  { label: "tim kaki 🦶", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim tangan ✋", at: () => BEATS.teamB, bg: YELLOW },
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
    {/* hook + janji */}
    <Ants />
    <Stamp text="BUKAN KAMI! 🐜" at={BEATS.notUs} dur={1.2} anchor={legScreen} dx={-40} dy={-170} size={84} color={YELLOW} rot={-7} />
    {/* p1–p3 */}
    <LegDiagram />
    <NeedleBurst />
    <Stamp text="ZZZT! ⚡" at={BEATS.needles + 0.05} dur={0.8} anchor={faceScreen} dx={-250} dy={260} size={92} color={YELLOW} rot={-8} />
    {/* twist */}
    <Chip text="⏰ cuma beberapa menit" from={BEATS.minutes - 0.1} to={END("twist")} top={1400} bg="#ffffff" rot={-2} size={42} />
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
    {/* dokter */}
    <Chip text="⚠️ jangan dibiarkan ya" from={BEATS.doc - 0.1} to={END("dokter")} top={1400} bg="#ffffff" rot={-2} size={42} />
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
