// Lapisan 2D "kenapa perut bunyi pas lapar?": sinematik (scrim, vignette, macro, kilat, whip) dan
// komedi/interaktif (gelembung "…" rapat hening, KRUUUK! + cincin suara dari perut, rekan 👀, *uhuk*, panel:
// gelombang remasan usus + gelembung udara → sapu bersih-bersih + jam → perut penuh vs kosong + bar volume,
// stempel "normal", checklist ngemil & minum, 2 tombol komen). Gerak terikat ketukan, lalu berhenti.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { BEATS } from "./beats";
import { bellyScreen, faceScreen, friendFaceScreen, macroAt } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const GREEN = "#2fd27a";
const GUT = "#ff9aa8";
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




/** kilat putih tipis saat KRUUUK */
const Flashes: React.FC = () => {
  const t = useT();
  const a = BEATS.growl;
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



/* ------------------------------ hook: KRUUUK ------------------------------ */

/** cincin suara memancar dari perut (3 gelombang) + teks KRUUUK! bergoyang */
const Growl: React.FC<{ at: number; to: number; big?: boolean }> = ({ at, to, big = true }) => {
  const t = useT();
  if (t < at || t > to) return null;
  const c = bellyScreen(t);
  const m = macroAt(t);
  const out = 1 - pr(t, to - 0.2, 0.2, EASE.in);
  const word = pr(t, at + 0.05, 0.18, EASE.back) * out;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 0.18, 0.36].map((d, i) => {
          const u = pr(t, at + d, 0.7, EASE.out);
          if (u <= 0 || u >= 1) return null;
          const r = (60 + 300 * u) * (1 + m * 0.6);
          return <ellipse key={i} cx={c.x} cy={c.y} rx={r} ry={r * 0.55} fill="none" stroke={YELLOW} strokeWidth={10 * (1 - u) + 2} opacity={(1 - u) * out} />;
        })}
      </svg>
      {big && (
        <div
          style={{
            position: "absolute",
            left: Math.min(800, Math.max(280, c.x + 40)),
            top: c.y + 40,
            transform: `translate(-50%, -50%) rotate(${-8 + wobble(t, at + 0.1, 9, 0.8)}deg) scale(${word * (1 + wobble(t, at + 0.1, 0.06, 0.8))})`,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 120,
            color: YELLOW,
            WebkitTextStroke: `9px ${INK}`,
            paintOrder: "stroke",
            textShadow: "0 7px 0 rgba(0,0,0,0.35)",
            whiteSpace: "nowrap",
          }}
        >
          KRUUUK!
        </div>
      )}
    </>
  );
};

/** tanda komik: "…" rapat hening, 👀 rekan, *uhuk*, 😌 lega */
const ComicMarks: React.FC = () => {
  const t = useT();
  type Mark = { at: number; to: number; text: string; pos: (t: number) => { x: number; y: number }; dx: number; dy: number; size: number; color?: string };
  const H = S("hook");
  const marks: Mark[] = [
    { at: H + 0.15, to: BEATS.growl - 0.05, text: "…", pos: faceScreen, dx: 0, dy: -250, size: 110, color: "#ffffff" },
    { at: BEATS.turn + 0.1, to: END("hook") - 0.15, text: "👀", pos: friendFaceScreen, dx: 0, dy: -240, size: 90 },
    { at: END("hook") - 0.7, to: END("hook") - 0.15, text: "*uhuk*", pos: faceScreen, dx: -230, dy: 40, size: 58, color: "#ffffff" },
    { at: BEATS.drink + 0.4, to: END("tips") - 0.15, text: "😌", pos: faceScreen, dx: 180, dy: -180, size: 90 },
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

/* ------------------------------ panel p1–p3 ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 660 };
const label = (size: number, color = "#ffffff"): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap" });

/** titik-titik jalur usus berkelok (untuk gelombang, gelembung, sapu) */
const GUT_PTS: [number, number][] = (() => {
  const pts: [number, number][] = [];
  const rows = [150, 260, 370, 480];
  rows.forEach((y, r) => {
    for (let i = 0; i <= 12; i++) {
      const x = r % 2 ? 350 - (i / 12) * 270 : 80 + (i / 12) * 270;
      pts.push([x, y]);
    }
  });
  return pts;
})();
const gutPath = GUT_PTS.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
const along = (u: number) => {
  const f = Math.max(0, Math.min(0.999, u)) * (GUT_PTS.length - 1);
  const i = Math.floor(f);
  const a = GUT_PTS[i];
  const b = GUT_PTS[i + 1];
  const k = f - i;
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k };
};

/** usus: lingkaran-lingkaran di sepanjang jalur; menyempit di posisi gelombang remasan */
const GutTube: React.FC<{ wave: number }> = ({ wave }) => (
  <>
    <path d={gutPath} stroke={GUT} strokeWidth={50} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {wave > 0 && wave < 1 &&
      [0, 0.03, 0.06].map((d) => {
        const p = along(wave - d);
        return <circle key={d} cx={p.x} cy={p.y} r={30} fill="none" stroke="#c2185b" strokeWidth={10} />;
      })}
  </>
);

/** p1: gelombang remasan berjalan + gelembung udara/cairan terdorong di depannya, lalu "blub!" */
const Squeeze: React.FC<{ t: number }> = ({ t }) => {
  const draw = pr(t, S("p1") + 0.2, 0.5);
  const wave = pr(t, BEATS.squeeze, 1.8, EASE.inOut);
  const blub = pr(t, BEATS.blub, 0.25, EASE.back);
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0, opacity: draw }}>
        <GutTube wave={wave} />
        {/* gelembung udara (putih) & cairan (biru) terdorong di depan gelombang */}
        {[0.06, 0.1, 0.14].map((d, i) => {
          const k = pr(t, BEATS.push + i * 0.08, 0.2, EASE.back);
          const p = along(Math.min(0.999, wave + d));
          return <circle key={i} cx={p.x} cy={p.y} r={14 * k} fill={i === 1 ? "#6ec6ff" : "#ffffff"} stroke={INK} strokeWidth={3} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 545, display: "flex", justifyContent: "center", gap: 18, ...label(32), opacity: pr(t, BEATS.push, 0.2) }}>
        <span>💨 udara</span>
        <span style={{ color: "#6ec6ff" }}>💧 cairan</span>
      </div>
      {blub > 0 && (
        <div style={{ position: "absolute", left: 250, top: 400, ...label(64, YELLOW), WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke", transform: `scale(${blub}) rotate(${-10 + wobble(t, BEATS.blub, 12, 0.6)}deg)` }}>
          blub!
        </div>
      )}
    </>
  );
};

/** p2: sapu menyapu sepanjang usus (remah ikut terdorong) + jam berputar sekali */
const Sweep: React.FC<{ t: number }> = ({ t }) => {
  const u = pr(t, BEATS.sweep, 1.1, EASE.inOut);
  const p = along(u);
  const spin = pr(t, BEATS.clock, 0.8, EASE.inOut);
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <GutTube wave={0} />
        {[0.05, 0.09, 0.13, 0.17].map((d, i) => {
          const q = along(Math.max(u + d, 0.2 + i * 0.18));
          return <circle key={i} cx={q.x} cy={q.y} r={7} fill="#c98a4b" />;
        })}
        {/* jam: jarum menit berputar satu kali */}
        <g transform={`translate(345 590) scale(${pr(t, BEATS.clock - 0.2, 0.25, EASE.back)})`}>
          <circle r={42} fill="#ffffff" stroke={INK} strokeWidth={5} />
          <line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${spin * 360})`} />
          <line x1={0} y1={0} x2={18} y2={0} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${spin * 30})`} />
        </g>
      </svg>
      {u > 0 && (
        <div style={{ position: "absolute", left: p.x - 40, top: p.y - 70, fontSize: 80, transform: `rotate(${wobble(t, BEATS.sweep, 0, 1) + (Math.floor(u * 12) % 2 ? -12 : 12)}deg)` }}>🧹</div>
      )}
      <div style={{ position: "absolute", left: 30, top: 570, ...label(32, YELLOW), opacity: pr(t, BEATS.clock, 0.2) }}>tiap 1–2 jam</div>
    </>
  );
};

/** p3: perut penuh (kruk kecil teredam) vs kosong (KRUUUK menggema) + bar volume */
const Compare: React.FC<{ t: number }> = ({ t }) => {
  const full = pr(t, BEATS.full, 0.3, EASE.back);
  const empty = pr(t, BEATS.empty, 0.3, EASE.back);
  const echo = pr(t, BEATS.empty, 0.8, EASE.out);
  const stomach = (x: number, filled: boolean, k: number) => (
    <g transform={`translate(${x} 260) scale(${k})`}>
      <path d="M-40 -90 Q-20 -110 10 -95 Q80 -60 75 20 Q70 95 -10 100 Q-85 100 -80 30 Q-78 -20 -40 -40 Z" fill={GUT} stroke={INK} strokeWidth={5} />
      {filled && [[-30, 40], [10, 55], [40, 25], [-10, 15], [20, -10]].map(([fx, fy], i) => <circle key={i} cx={fx} cy={fy} r={16} fill="#f3e6c8" stroke="#c9b28a" strokeWidth={3} />)}
    </g>
  );
  return (
    <>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        {stomach(110, true, full)}
        {stomach(320, false, empty)}
        {echo > 0 && echo < 1 && [0, 0.25].map((d) => <circle key={d} cx={320} cy={260} r={90 + Math.max(0, echo - d) * 120} fill="none" stroke={YELLOW} strokeWidth={6} opacity={Math.max(0, 1 - (echo - d) * 1.3)} />)}
        {/* bar volume */}
        {[0, 1, 2, 3, 4].map((i) => {
          const hFull = 20 + i * 4;
          const hEmpty = 30 + i * 28;
          return (
            <g key={i}>
              <rect x={60 + i * 22} y={520 - hFull * full} width={16} height={hFull * full} fill="#9aa4b2" />
              <rect x={270 + i * 22} y={520 - hEmpty * empty} width={16} height={hEmpty * empty} fill={i > 2 ? "#ff4d5e" : YELLOW} />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 40, top: 395, ...label(30, "#c9d1dc"), transform: `scale(${full})` }}>kruk.. 🤫</div>
      <div style={{ position: "absolute", left: 230, top: 395, ...label(40, YELLOW), transform: `scale(${empty}) rotate(${wobble(t, BEATS.empty, 10, 0.7)}deg)` }}>KRUUUK!</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "space-around", ...label(30) }}>
        <span style={{ opacity: full }}>penuh 🍚</span>
        <span style={{ opacity: empty }}>kosong 🫙</span>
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
  const view = t < S("p2") ? "squeeze" : t < S("p3") ? "sweep" : "compare";
  const flip = [S("p2"), S("p3")].reduce((m, a) => m + Math.sin(Math.PI * pr(t, a, 0.25, (v) => v)), 0);
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, overflow: "hidden", transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {view === "squeeze" && <Squeeze t={t} />}
      {view === "sweep" && <Sweep t={t} />}
      {view === "compare" && <Compare t={t} />}
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
  );
};

/* --------------------------------- tips --------------------------------- */

/** stempel "✓ normal" mendarat dari atas, miring, lalu diam */
const NormalStamp: React.FC = () => {
  const t = useT();
  const a = BEATS.stamp;
  const to = END("tips");
  if (t < a - 0.1 || t > to) return null;
  const k = pr(t, a - 0.1, 0.2, EASE.in);
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  return (
    <div style={{ position: "absolute", left: 130, top: 820, transform: `scale(${2.2 - 1.2 * k}) rotate(${-12 + wobble(t, a + 0.1, 6, 0.5)}deg)`, opacity: k * out, border: `8px solid ${GREEN}`, borderRadius: 24, padding: "10px 30px", ...label(80, GREEN), background: "rgba(255,255,255,0.92)" }}>
      ✓ normal
    </div>
  );
};

const CHECK_TOP = 1120;
const CHECK_ROW = 92;
const CHECKS = [
  { label: "ngemil sedikit 🍪", at: () => BEATS.snack },
  { label: "minum air 💧", at: () => BEATS.drink },
];
const checkBox = (i: number) => ({ x: 158, y: CHECK_TOP + i * CHECK_ROW + 55 });

const Checklist: React.FC = () => {
  const t = useT();
  const from = BEATS.snack - 0.6;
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
  { label: "tim pura-pura batuk 😅", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim cuek aja 😎", at: () => BEATS.teamB, bg: YELLOW },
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
    <Growl at={BEATS.growl} to={END("hook")} />
    {/* p1–p3 */}
    <InfoPanel />
    {/* tips */}
    <NormalStamp />
    <Checklist />
    <TapCursor
      from={BEATS.snack - 0.4}
      to={END("tips")}
      taps={[BEATS.snack, BEATS.drink]}
      keys={[
        { t: BEATS.snack - 0.4, x: checkBox(0).x, y: checkBox(0).y + 40 },
        { t: BEATS.snack, ...checkBox(0) },
        { t: BEATS.drink, ...checkBox(1) },
      ]}
    />
    {[BEATS.snack, BEATS.drink].map((a, i) => (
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
