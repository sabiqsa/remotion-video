// Lapisan 2D "kenapa dengar lagu bisa bikin merinding?": sinematik (scrim, vignette, macro, whip) dan
// komedi/interaktif: cincin gelombang suara + "DROP!" + not musik dari kedua headphone (simetris) + garis gemetar
// di kedua sisi tubuh; panel lagu (gelombang naik → lonjakan, 🎤 suara baru, "!?"); panel otak + meter dopamin
// terisi + "+dopamin" pop; diagram kulit: bulu rebah → berdiri; gelembung 🥶 vs 😐 dengan teman; 2 tombol komen.
// Gerak terikat ketukan, lalu berhenti.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { DracinLook, DracinPetals, DracinStamp, DracinVs } from "../brand/Dracin";
import { BEATS, DRACIN } from "./beats";
import { earScreen, faceScreen, friendFaceScreen, macroAt, shiverAt } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const PURPLE = "#b06cff";
const CYAN = "#59c9ff";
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

const Vignette: React.FC = () => {
  const t = useT();
  const k = 0.3 + 0.25 * macroAt(t);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(ellipse 70% 55% at 50% 52%, rgba(0,0,0,0) 40%, rgba(6,2,16,${Math.min(0.92, k)}) 100%)`,
      }}
    />
  );
};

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

/** kilat ungu satu kali saat drop */
const DropFlash: React.FC = () => {
  const t = useT();
  const u = pr(t, BEATS.drop, 0.35, (v) => v);
  if (u <= 0 || u >= 1) return null;
  return <div style={{ position: "absolute", inset: 0, background: PURPLE, opacity: 0.35 * (1 - u), mixBlendMode: "screen" }} />;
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

/* ------------------------------ hook: drop ------------------------------ */

/** cincin gelombang suara memancar dari kepala (3 cincin berurutan, sekali) */
const SoundRings: React.FC = () => {
  const t = useT();
  if (t > S("p1") + 0.2) return null;
  const f = faceScreen(t);
  return (
    <>
      {[0, 0.12, 0.24].map((d, i) => {
        const u = pr(t, BEATS.drop + d, 0.7, EASE.out);
        if (u <= 0 || u >= 1) return null;
        const r = 120 + 520 * u;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: f.x - r,
              top: f.y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: 999,
              border: `${10 - i * 2}px solid ${i % 2 ? CYAN : PURPLE}`,
              opacity: 0.9 * (1 - u),
            }}
          />
        );
      })}
    </>
  );
};

/** not musik melompat keluar dari kedua headphone (pasangan kiri-kanan simetris), tiap ketukan lagu */
const NOTE_BEATS = () => [BEATS.drop + 0.05, BEATS.shiver, BEATS.shiver2, BEATS.rise, BEATS.up, BEATS.newVoice];
const Notes: React.FC = () => {
  const t = useT();
  if (t > END("p1") || macroAt(t) > 0.3) return null;
  return (
    <>
      {NOTE_BEATS().flatMap((at, i) =>
        ([-1, 1] as const).map((side) => {
          const u = pr(t, at, 0.9, EASE.out);
          if (u <= 0 || u >= 1) return null;
          const e = earScreen(t, side);
          const k = pr(t, at, 0.18, EASE.back) * (1 - pr(t, at + 0.65, 0.25, EASE.in));
          return (
            <div
              key={`${i}${side}`}
              style={{
                position: "absolute",
                left: e.x + side * (40 + 150 * u),
                top: e.y - 40 - 170 * u,
                ...word(k, 70 + (i % 2) * 14, i % 2 ? CYAN : YELLOW),
                rotate: `${side * (10 + 15 * u)}deg`,
              }}
            >
              {i % 2 ? "♫" : "♪"}
            </div>
          );
        }),
      )}
    </>
  );
};

/** garis gemetar di kedua sisi tubuh (simetris) + "BRRR!" saat merinding */
const ShiverMarks: React.FC = () => {
  const t = useT();
  const on = (t >= BEATS.drop && t < S("p1")) || (t >= BEATS.bumps && t < END("p3"));
  if (!on) return null;
  const f = faceScreen(t);
  const sh = shiverAt(t);
  const m = macroAt(t);
  const k = t < S("p1") ? pr(t, BEATS.drop + 0.1, 0.2, EASE.back) * (1 - pr(t, S("p1") - 0.25, 0.2)) : pr(t, BEATS.bumps, 0.2, EASE.back) * (1 - pr(t, END("p3") - 0.25, 0.2));
  if (k <= 0) return null;
  const spread = m > 0.5 ? 300 : 230;
  const cy = m > 0.5 ? 1150 : f.y + 260;
  const cx = m > 0.5 ? 540 : f.x;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k }}>
        {([-1, 1] as const).flatMap((side) =>
          [0, 1, 2].map((i) => {
            const x = cx + side * (spread + i * 34) + sh * 8;
            const y = cy - 60 + i * 50;
            return <path key={`${side}${i}`} d={`M${x} ${y} l${side * 14} 14 l${-side * 14} 14 l${side * 14} 14`} stroke="#ffffff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
          }),
        )}
      </svg>
      {t < S("p1") && (
        <div style={{ position: "absolute", left: Math.max(250, Math.min(830, f.x)), top: Math.max(700, f.y - 290), ...word(k * (1 + pr(t, BEATS.shiver2, 0.15) * 0.1), 84), rotate: `${wobble(t, BEATS.drop + 0.1, 8, 0.7) + wobble(t, BEATS.shiver2, 6, 0.5)}deg` }}>
          {t < BEATS.wow ? "DROP!" : "BRRR! 🥶"}
        </div>
      )}
    </>
  );
};

/* ------------------------------ panel p1–p2 ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 640 };

/** p1: gelombang lagu digambar → naik tajam → 🎤 suara baru masuk → otak "!?" */
const Song: React.FC<{ t: number }> = ({ t }) => {
  const draw = pr(t, BEATS.rise, BEATS.up + 0.4 - BEATS.rise, (v) => v);
  const spike = pr(t, BEATS.up, 0.3, EASE.back);
  const mic = pr(t, BEATS.newVoice, 0.25, EASE.back);
  const shock = pr(t, BEATS.surprise, 0.25, EASE.back);
  const N = 40;
  const pts = Array.from({ length: N }, (_, i) => {
    const u = i / (N - 1);
    const base = 30 + 20 * Math.sin(i * 1.7) * (i % 3 === 0 ? 1.4 : 0.8);
    const rise = u > 0.6 ? (u - 0.6) / 0.4 : 0;
    const amp = base * (1 + rise * 3.2 * spike);
    return `${20 + u * 380},${300 - (i % 2 ? amp : -amp * 0.5) - rise * 110 * spike}`;
  });
  const shown = pts.slice(0, Math.max(2, Math.round(N * draw)));
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW) }}>🎧 lagu diputar…</div>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <line x1={20} y1={300} x2={400} y2={300} stroke="rgba(255,255,255,0.15)" strokeWidth={4} />
        <polyline points={shown.join(" ")} fill="none" stroke={spike > 0 ? YELLOW : CYAN} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 250, top: 96, ...label(34, YELLOW), transform: `scale(${spike})`, transformOrigin: "0% 50%" }}>naik! 📈</div>
      <div style={{ position: "absolute", left: 30, top: 410, display: "flex", alignItems: "center", gap: 14, transform: `scale(${mic})`, transformOrigin: "0% 50%" }}>
        <span style={{ fontSize: 76 }}>🎤</span>
        <span style={{ ...label(32) }}>suara baru masuk</span>
      </div>
      <div style={{ position: "absolute", left: 30, top: 520, display: "flex", alignItems: "center", gap: 14, transform: `scale(${shock}) rotate(${wobble(t, BEATS.surprise, 8, 0.6)}deg)`, transformOrigin: "0% 50%" }}>
        <span style={{ fontSize: 70 }}>🧠</span>
        <span style={{ ...label(40, "#ff6b8b") }}>kaget!? </span>
      </div>
    </>
  );
};

/** p2: otak menyala + meter dopamin terisi + "+dopamin" pop berurutan */
const Dopamin: React.FC<{ t: number }> = ({ t }) => {
  const brain = pr(t, BEATS.brain, 0.3, EASE.back);
  const fill = pr(t, BEATS.dopa, 0.9, EASE.out);
  const glow = brain > 0 ? 0.5 + 0.5 * Math.sin(Math.PI * pr(t, BEATS.dopa, 0.7, (v) => v)) : 0;
  const happy = pr(t, BEATS.melt, 0.25, EASE.back);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", fontSize: 170, transform: `scale(${brain})` }}>
        <span style={{ display: "inline-block", borderRadius: 999, boxShadow: `0 0 ${70 * glow}px ${28 * glow}px rgba(255,212,0,0.75)` }}>🧠</span>
      </div>
      {[0, 1, 2, 3].map((i) => {
        const k = pr(t, BEATS.dopa + i * 0.12, 0.25, EASE.back) * (1 - pr(t, BEATS.dopa + 0.9 + i * 0.1, 0.25, EASE.in));
        if (k <= 0) return null;
        const pos = [[40, 70], [300, 60], [20, 220], [300, 220]][i];
        return (
          <div key={i} style={{ position: "absolute", left: pos[0], top: pos[1], ...label(28, YELLOW), transform: `scale(${k})`, background: "rgba(255,212,0,0.15)", borderRadius: 14, padding: "4px 10px" }}>
            +dopamin
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 30, right: 30, top: 330 }}>
        <div style={{ ...label(32) }}>meter senang</div>
        <div style={{ marginTop: 14, height: 46, borderRadius: 23, background: "rgba(255,255,255,0.15)" }}>
          <div style={{ width: `${12 + 86 * fill}%`, height: "100%", borderRadius: 23, background: `linear-gradient(90deg, ${CYAN}, ${YELLOW})` }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", ...label(40, YELLOW), transform: `scale(${happy})` }}>
        ahh… enak banget 😌
      </div>
    </>
  );
};

const InfoPanel: React.FC = () => {
  const t = useT();
  const from = S("p1") + 0.15;
  const to = END("p2");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const view = t < S("p2") ? "song" : "dopa";
  const flip = Math.sin(Math.PI * pr(t, S("p2"), 0.25, (v) => v));
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, overflow: "hidden", transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {view === "song" && <Song t={t} />}
      {view === "dopa" && <Dopamin t={t} />}
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
  );
};

/* --------------------------------- p3: diagram kulit --------------------------------- */

/** penampang kulit: otot kecil menarik → bulu rebah berdiri + bintil naik (bawah layar, tidak menutup lengan) */
const SkinDiagram: React.FC = () => {
  const t = useT();
  const from = BEATS.kaget;
  const to = END("p3");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const pull = pr(t, BEATS.bumps, 0.4, EASE.out);
  const stand = pr(t, BEATS.stand, 0.3, EASE.back);
  return (
    <Row top={1300} style={{ transform: `scale(${k})` }}>
      <div style={{ ...PANEL, width: 720, height: 250, padding: 0, position: "relative", overflow: "hidden" }}>
        <svg width={720} height={250} style={{ position: "absolute", inset: 0 }}>
          {/* kulit dengan bintil */}
          <path
            d={`M0 150 ${[90, 270, 450, 630].map((x) => `L${x - 50} 150 Q${x} ${150 - 34 * pull} ${x + 50} 150`).join(" ")} L720 150 L720 250 L0 250 Z`}
            fill="#f2c09b"
          />
          {[90, 270, 450, 630].map((x, i) => {
            const ang = (1 - stand) * 62;
            return (
              <g key={i} transform={`translate(${x} ${150 - 30 * pull}) rotate(${ang})`}>
                <line x1={0} y1={0} x2={0} y2={-95} stroke="#5a3a22" strokeWidth={7} strokeLinecap="round" />
              </g>
            );
          })}
          {/* otot kecil (garis merah) menegang */}
          {[90, 270, 450, 630].map((x, i) => (
            <line key={`m${i}`} x1={x + 10} y1={178} x2={x + 44 - 14 * pull} y2={222} stroke="#e5484d" strokeWidth={8 + 4 * pull} strokeLinecap="round" />
          ))}
        </svg>
        <div style={{ position: "absolute", right: 22, top: 16, ...label(30, YELLOW), transform: `scale(${stand})`, transformOrigin: "100% 0%" }}>bulu berdiri! ⬆</div>
        <div style={{ position: "absolute", left: 22, top: 16, ...label(28, "#ffb3c1"), opacity: pull }}>otot kecil narik</div>
      </div>
    </Row>
  );
};

/* --------------------------------- tips: 🥶 vs 😐 --------------------------------- */

const VsBubbles: React.FC = () => {
  const t = useT();
  const from = BEATS.friend;
  const to = END("tips");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  const me = faceScreen(t);
  const fr = friendFaceScreen(t);
  const a = pr(t, from + 0.1, 0.25, EASE.back) * out;
  const b = pr(t, BEATS.meh, 0.25, EASE.back) * out;
  const z = pr(t, BEATS.friendYawn + 0.2, 0.25, EASE.back) * out;
  const bubble = (k: number, x: number, y: number, emoji: string, text: string, rot: number) => (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${k}) rotate(${rot}deg)`, ...PANEL, padding: "12px 20px", display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ fontSize: 64 }}>{emoji}</span>
      <span style={{ ...label(32) }}>{text}</span>
    </div>
  );
  return (
    <>
      {bubble(a, Math.max(230, me.x - 40), Math.max(820, me.y - 170), "🥶", "merinding!", wobble(t, from + 0.1, 6, 0.5))}
      {bubble(b, Math.min(820, fr.x), Math.max(820, fr.y - 190), "😐", "biasa aja", wobble(t, BEATS.meh, 6, 0.5))}
      {z > 0 && <div style={{ position: "absolute", left: Math.min(900, fr.x + 120), top: fr.y - 40, ...word(z, 56, "#ffffff") }}>hoaam</div>}
    </>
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
  { label: "tim gampang merinding 🥶", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim biasa aja 😐", at: () => BEATS.teamB, bg: YELLOW },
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
    <FakeDof />
    <Scrim />
    <Vignette />
    <DracinLayer />
    <DropFlash />
    {/* hook */}
    <SoundRings />
    <Notes />
    <ShiverMarks />
    {/* p1–p2 */}
    <InfoPanel />
    {/* p3 */}
    <SkinDiagram />
    {/* tips */}
    <VsBubbles />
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
    <Letterbox />
  </>
);
