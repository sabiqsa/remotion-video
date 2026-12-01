// Lapisan 2D "kenapa lagu bisa nempel di kepala?": not musik pop satu per satu mengitari kepala + 🔁 berputar
// sekali (hook); panel info kiri: penghitung putar 1× → 99× + panah ulang (p1), bar lagu berhenti nanggung + "???"
// (p2), tangga nada simpel + satu not meloncat "beda!" (p3); tips: "POP!" gelembung + bar lagu penuh ✓;
// komen: 2 tombol + VS. Gerak terikat ketukan, lalu berhenti.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { DracinLook, DracinPetals, DracinStamp, DracinVs } from "../brand/Dracin";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { BEATS, DRACIN } from "./beats";
import { bubbleScreen, faceScreen } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const TEAL = "#3ee0c8";
const PINK = "#ff8fc8";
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
  background: "rgba(16,12,34,0.95)",
  border: "3px solid rgba(255,255,255,0.18)",
  borderRadius: 30,
  padding: "22px 26px",
  boxShadow: "0 10px 0 rgba(0,0,0,0.25)",
};
const CORNER = BRAND_TAG_CORNER;

const word = (k: number, size: number, color = YELLOW): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 900,
  fontSize: size,
  color,
  WebkitTextStroke: `8px ${INK}`,
  paintOrder: "stroke",
  whiteSpace: "nowrap",
  transform: `translate(-50%, -50%) scale(${k})`,
});
const label = (size: number, color = "#ffffff"): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap" });

/* ------------------------------ sinematik ------------------------------ */

const Scrim: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: 1100,
      background: "linear-gradient(180deg, rgba(10,6,26,0.65) 0%, rgba(10,6,26,0.45) 55%, rgba(10,6,26,0) 100%)",
    }}
  />
);

const Vignette: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: "radial-gradient(ellipse 70% 55% at 50% 52%, rgba(0,0,0,0) 40%, rgba(2,10,16,0.35) 100%)",
    }}
  />
);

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

/* ------------------------------ hook: lagu muter terus ------------------------------ */

/** not musik pop satu per satu di sekeliling kepala (posisi tetap), tiap not goyang sekali lalu diam */
const NOTE_ANGLES = [-150, -30, -110, -70, 180, 0];
const HeadNotes: React.FC = () => {
  const t = useT();
  const to = sceneById("p1").start;
  if (t > to + 0.2) return null;
  const f = faceScreen(t);
  const out = 1 - pr(t, to - 0.2, 0.2, EASE.in);
  return (
    <>
      {BEATS.notes.map((at, i) => {
        const k = pr(t, at, 0.2, EASE.back) * out;
        if (k <= 0) return null;
        const a = (NOTE_ANGLES[i] * Math.PI) / 180;
        const r = 300 + (i % 2) * 40;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: f.x + Math.cos(a) * r,
              top: f.y + Math.sin(a) * r * 0.85 - 40,
              ...word(k, 86 + (i % 3) * 10, i % 2 ? TEAL : YELLOW),
              rotate: `${wobble(t, at, 14, 0.5) + (i % 2 ? 12 : -12)}deg`,
            }}
          >
            {i % 2 ? "♫" : "♪"}
          </div>
        );
      })}
      {/* 🔁 di atas kepala: pop + satu putaran penuh di "terus" */}
      {t >= BEATS.loop && (
        <div
          style={{
            position: "absolute",
            left: f.x,
            top: Math.max(640, f.y - 380),
            fontSize: 130,
            transform: `translate(-50%, -50%) scale(${pr(t, BEATS.loop, 0.2, EASE.back) * out}) rotate(${360 * pr(t, BEATS.loop, 0.6, EASE.inOut)}deg)`,
          }}
        >
          🔁
        </div>
      )}
    </>
  );
};

/* ------------------------------ panel p1–p3 ------------------------------ */

const BP = { left: 70, top: 700, w: 450, h: 640 };

/** p1: penghitung putar naik 1× → 99×, "otak: hafal ✓", 🔁 berputar sekali */
const Repeat: React.FC<{ t: number }> = ({ t }) => {
  const play = pr(t, BEATS.play, 0.25, EASE.back);
  const c = pr(t, BEATS.count, 1.0, EASE.inOut);
  // naik bertahap (bukan halus) supaya terasa "diputar lagi, lagi, lagi"
  const n = t < BEATS.count ? 1 : [1, 3, 8, 17, 32, 54, 77, 99][Math.min(7, Math.floor(c * 7.99))];
  const bump = [0, 1, 2, 3].reduce((m, i) => Math.max(m, 1 - pr(t, BEATS.count + i * 0.25, 0.2)), 0);
  const hafal = pr(t, BEATS.hafal, 0.25, EASE.back);
  const ulang = pr(t, BEATS.ulang, 0.25, EASE.back);
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW), transform: `scale(${play})`, transformOrigin: "0% 50%" }}>▶ lagu diputar</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", ...label(150, "#ffffff"), transform: `scale(${play * (1 + bump * 0.08)})` }}>
        {n}×
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 320, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.15)" }}>
        <div style={{ width: `${8 + 92 * c}%`, height: "100%", borderRadius: 8, background: `linear-gradient(90deg, ${TEAL}, ${YELLOW})` }} />
      </div>
      <div style={{ position: "absolute", left: 30, top: 380, display: "flex", alignItems: "center", gap: 14, transform: `scale(${hafal})`, transformOrigin: "0% 50%" }}>
        <span style={{ fontSize: 70 }}>🧠</span>
        <span style={{ ...label(40, TEAL) }}>hafal ✓</span>
      </div>
      <div style={{ position: "absolute", left: 30, top: 500, display: "flex", alignItems: "center", gap: 14, transform: `scale(${ulang})`, transformOrigin: "0% 50%" }}>
        <span style={{ fontSize: 70, display: "inline-block", transform: `rotate(${360 * pr(t, BEATS.ulang, 0.6, EASE.inOut)}deg)` }}>🔁</span>
        <span style={{ ...label(36) }}>muter sendiri</span>
      </div>
    </>
  );
};

/** p2: bar lagu jalan → berhenti di tengah (⏸) → "???" → sisa lagu (putus-putus) berkedip 2× */
const Cut: React.FC<{ t: number }> = ({ t }) => {
  const s = sceneById("p2").start;
  const run = pr(t, s + 0.2, BEATS.cut - s - 0.2, (v) => v);
  const stop = pr(t, BEATS.cut, 0.25, EASE.back);
  const q = pr(t, BEATS.curious, 0.25, EASE.back);
  const blink = t >= BEATS.seek && t < BEATS.seek + 0.6 ? (Math.floor((t - BEATS.seek) / 0.15) % 2 ? 0.3 : 1) : 0.45;
  const W = 390;
  const at = 0.45 * run;
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW) }}>🎵 lagu.mp3</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontSize: 140, transform: `scale(${0.6 + 0.4 * stop})`, opacity: 0.4 + 0.6 * stop }}>
        {stop > 0 ? "⏸" : "▶"}
      </div>
      <svg width={BP.w} height={120} style={{ position: "absolute", left: 0, top: 290 }}>
        <rect x={30} y={44} width={W} height={20} rx={10} fill="rgba(255,255,255,0.12)" />
        <rect x={30} y={44} width={W * at} height={20} rx={10} fill={TEAL} />
        {/* sisa lagu yang belum didengar */}
        <line x1={30 + W * 0.45 + 14} y1={54} x2={30 + W} y2={54} stroke={YELLOW} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" opacity={stop * blink} />
        <circle cx={30 + W * at} cy={54} r={18} fill="#ffffff" />
      </svg>
      <div style={{ position: "absolute", left: 30, top: 410, ...label(34, "#ffb3c1"), transform: `scale(${stop})`, transformOrigin: "0% 50%" }}>
        cuma sepotong…
      </div>
      <div style={{ position: "absolute", left: 30, top: 490, display: "flex", alignItems: "center", gap: 14, transform: `scale(${q}) rotate(${wobble(t, BEATS.curious, 8, 0.6)}deg)`, transformOrigin: "0% 50%" }}>
        <span style={{ fontSize: 70 }}>🧠</span>
        <span style={{ ...label(46, YELLOW) }}>lanjutannya???</span>
      </div>
    </>
  );
};

/** p3: tangga nada simpel (not muncul cepat berurutan) → satu not meloncat tinggi, emas, "beda!" */
const Melody: React.FC<{ t: number }> = ({ t }) => {
  const N = 7;
  const fastK = pr(t, BEATS.fast - 0.1, 0.25, EASE.back);
  const simple = pr(t, BEATS.simple, 0.25, EASE.back);
  const odd = pr(t, BEATS.odd, 0.3, EASE.back);
  const ys = [430, 390, 350, 390, 430, 390, 350];
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW), transform: `scale(${fastK})`, transformOrigin: "0% 50%" }}>⚡ tempo cepat</div>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={24} x2={BP.w - 24} y1={300 + i * 40} y2={300 + i * 40} stroke="rgba(255,255,255,0.14)" strokeWidth={3} />
        ))}
      </svg>
      {Array.from({ length: N }).map((_, i) => {
        const k = pr(t, BEATS.fast + i * 0.1, 0.18, EASE.back);
        if (k <= 0) return null;
        const isOdd = i === 5;
        const y = ys[i] - (isOdd ? 230 * odd : 0);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 50 + i * 56,
              top: y,
              ...word(k * (isOdd ? 1 + 0.35 * odd : 1), 74, isOdd && odd > 0 ? YELLOW : i % 2 ? TEAL : "#ffffff"),
              rotate: `${isOdd ? wobble(t, BEATS.odd, 14, 0.6) : 0}deg`,
            }}
          >
            ♪
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 30, top: 520, ...label(38, TEAL), transform: `scale(${simple})`, transformOrigin: "0% 50%" }}>nada simpel ✓</div>
      <div style={{ position: "absolute", left: 40, top: 150, ...label(42, YELLOW), transform: `scale(${odd}) rotate(-6deg)`, transformOrigin: "0% 50%" }}>beda! ✨</div>
    </>
  );
};

const InfoPanel: React.FC = () => {
  const t = useT();
  const from = sceneById("p1").start + 0.15;
  const to = END("p3");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const view = t < sceneById("p2").start ? "repeat" : t < sceneById("p3").start ? "cut" : "melody";
  const flipAt = view === "cut" ? sceneById("p2").start : view === "melody" ? sceneById("p3").start : -1;
  const flip = flipAt > 0 ? Math.sin(Math.PI * pr(t, flipAt, 0.25, (v) => v)) : 0;
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, overflow: "hidden", transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {view === "repeat" && <Repeat t={t} />}
      {view === "cut" && <Cut t={t} />}
      {view === "melody" && <Melody t={t} />}
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
  );
};

/* --------------------------------- tips --------------------------------- */

/** "POP!" saat gelembung pecah + 8 percikan pink */
const BubblePop: React.FC = () => {
  const t = useT();
  if (t < BEATS.pop || t > BEATS.pop + 0.9) return null;
  const b = bubbleScreen(t);
  const k = pr(t, BEATS.pop, 0.15, EASE.back) * (1 - pr(t, BEATS.pop + 0.65, 0.25, EASE.in));
  const u = pr(t, BEATS.pop, 0.4);
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: b.x + Math.cos(a) * (60 + 200 * u) - 14, top: b.y + Math.sin(a) * (60 + 200 * u) - 14, width: 28, height: 28, borderRadius: 999, background: PINK, opacity: 1 - u }}
          />
        );
      })}
      <div style={{ position: "absolute", left: Math.min(860, b.x + 230), top: b.y - 150, ...word(k, 110, PINK), rotate: "-10deg" }}>POP!</div>
    </>
  );
};

/** bar lagu dilanjut sampai penuh → ✓ selesai (bawah layar) */
const FullSong: React.FC = () => {
  const t = useT();
  const from = BEATS.pop + 0.1;
  const to = END("tips");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.25, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const fill = 0.45 + 0.55 * pr(t, from + 0.15, BEATS.full - from - 0.15, EASE.inOut);
  const done = pr(t, BEATS.full, 0.25, EASE.back);
  return (
    <Row top={1320} style={{ transform: `scale(${k})` }}>
      <div style={{ ...PANEL, width: 720, padding: "24px 30px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", ...label(36) }}>
          <span>🎵 dengar sampai habis</span>
          <span style={{ color: YELLOW, transform: `scale(${done})`, display: "inline-block" }}>✓ lega</span>
        </div>
        <div style={{ marginTop: 18, height: 26, borderRadius: 13, background: "rgba(255,255,255,0.12)" }}>
          <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 13, background: done > 0 ? YELLOW : TEAL }} />
        </div>
      </div>
    </Row>
  );
};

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
  { label: "tim lagu tiktok 📱", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim lagu jadul 📻", at: () => BEATS.teamB, bg: YELLOW },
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
            style={{ ...pillStyle, borderRadius: 26, fontSize: 42, padding: "18px 34px", background: tm.bg, border: `5px solid ${INK}`, transform: `scale(${k * pop}) rotate(${wobble(t, tm.at(), 5, 0.5)}deg)` }}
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
    <Scrim />
    <Vignette />
    <DracinLayer />
    {/* hook */}
    <HeadNotes />
    {/* p1–p3 */}
    <InfoPanel />
    {/* tips */}
    <BubblePop />
    <FullSong />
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
  </>
);
