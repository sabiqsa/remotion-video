// Lapisan 2D "kenapa lihat matahari bikin bersin?": sinematik (scrim, vignette, macro, whip) dan komedi/interaktif:
// "ha… ha…" dari mulut sejak frame 0 → "HACHOO! 🤧" + kilau matahari; panel saraf (☀️ → 👁️ → percikan bocor ke
// 👃 → 🧠 "gatal?"); panel turunan (🧬 → ortu bersin → koin → 50%); 4 orang ("1 dari 4" bersin); kacamata hitam ✓
// + peringatan nyetir; 2 tombol komen. Gerak terikat ketukan, lalu berhenti.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { DracinLook, DracinPetals, DracinStamp, DracinVs } from "../brand/Dracin";
import { BEATS, DRACIN } from "./beats";
import { faceScreen, macroAt, mouthScreen, sunScreen } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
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

/* ------------------------------ kilau matahari ------------------------------ */

/** layar memutih hangat sekejap saat silau (lihat matahari / sinar masuk mata / tes kacamata) */
const SunFlash: React.FC = () => {
  const t = useT();
  const k = Math.max(
    Math.sin(Math.PI * pr(t, BEATS.look, 0.45, (v) => v)),
    Math.sin(Math.PI * pr(t, BEATS.light, 0.4, (v) => v)) * 0.6,
    Math.sin(Math.PI * pr(t, BEATS.flash, 0.45, (v) => v)),
  );
  if (k <= 0.01) return null;
  const s = sunScreen(t);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(circle at ${s.x}px ${s.y}px, rgba(255,250,215,${0.85 * k}) 0%, rgba(255,240,180,${0.35 * k}) 45%, rgba(255,240,180,0) 80%)`,
      }}
    />
  );
};

/* ------------------------------ hook: ha… HACHOO ------------------------------ */

const HookWords: React.FC = () => {
  const t = useT();
  if (t > S("p1") + 0.1) return null;
  const m = mouthScreen(t);
  const f = faceScreen(t);
  const ha = 1 - pr(t, BEATS.achoo - 0.05, 0.08, EASE.in);
  const haText = t < 0.35 ? "ha…" : "ha… ha…";
  const ha2 = pr(t, BEATS.ha2, 0.2, EASE.back) * (1 - pr(t, S("p1") - 0.15, 0.12, EASE.in));
  return (
    <>
      {ha > 0 && (
        <div style={{ position: "absolute", left: Math.max(260, Math.min(820, m.x)), top: Math.min(1450, m.y + 170), ...word(ha * (1 + 0.06 * Math.sin(Math.PI * pr(t, 0.3, 0.25, (v) => v))), 84, "#ffffff") }}>
          {haText}
        </div>
      )}
      <DracinStamp t={t} at={BEATS.achoo} until={BEATS.rub + 0.35} text="HACHOO!!" top={1300} />
      {ha2 > 0 && (
        <div style={{ position: "absolute", left: Math.max(260, Math.min(820, f.x)), top: Math.max(700, f.y - 300), ...word(ha2, 72, "#ffffff"), rotate: `${wobble(t, BEATS.ha2, 6, 0.5)}deg` }}>
          ha… lagi?! 😩
        </div>
      )}
    </>
  );
};

/* ------------------------------ panel p1–p3 & tips ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 640 };

/** p1: ☀️ sinar → 👁️ saraf mata menyala → percikan bocor ke saraf 👃 → 🧠 "gatal?" → "hachoo" kecil */
const Nerves: React.FC<{ t: number }> = ({ t }) => {
  const sun = pr(t, BEATS.light - 0.1, 0.25, EASE.back);
  const ray = pr(t, BEATS.light, 0.35, EASE.out);
  const eye = pr(t, BEATS.eye, 0.25, EASE.back);
  const optic = pr(t, BEATS.eye, 0.4, EASE.out);
  const nose = pr(t, BEATS.nose, 0.25, EASE.back);
  const tri = pr(t, BEATS.nose, 0.4, EASE.out);
  const leak = pr(t, BEATS.leak, 0.35, EASE.out);
  const brain = pr(t, BEATS.brain, 0.25, EASE.back);
  const itch = pr(t, BEATS.itch, 0.2, EASE.back);
  const sparks = [0, 0.12, 0.24].map((d) => pr(t, BEATS.leak + d, 0.3, EASE.out));
  return (
    <>
      <div style={{ position: "absolute", left: 26, top: 24, fontSize: 70, transform: `scale(${sun})` }}>☀️</div>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        {/* sinar ke mata */}
        <line x1={95} y1={95} x2={95 + (215 - 95) * ray} y2={95 + (150 - 95) * ray} stroke={YELLOW} strokeWidth={10} strokeLinecap="round" strokeDasharray="4 18" />
        {/* saraf mata (kuning) & saraf hidung (biru) berdempetan */}
        <path d="M 250 200 C 250 280, 200 330, 190 520" stroke={YELLOW} strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - optic} />
        <path d="M 330 330 C 290 360, 240 400, 225 520" stroke={CYAN} strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tri} />
        {/* percikan bocor dari saraf mata ke saraf hidung */}
        {sparks.map((u, i) =>
          u > 0 && u < 1 ? <circle key={i} cx={205 + 28 * u} cy={400 + i * 30 - 10 * u} r={12 * (1 - u * 0.4)} fill="#ffffff" opacity={1 - u * 0.3} /> : null,
        )}
        {leak > 0 && <circle cx={215} cy={420} r={40 + 30 * leak} fill="none" stroke="#ffffff" strokeWidth={5} opacity={1 - leak} />}
      </svg>
      <div style={{ position: "absolute", left: 200, top: 120, fontSize: 84, transform: `scale(${eye})` }}>👁️</div>
      <div style={{ position: "absolute", left: 300, top: 260, fontSize: 84, transform: `scale(${nose}) rotate(${wobble(t, BEATS.itch, 8, 0.5)}deg)` }}>👃</div>
      <div style={{ position: "absolute", left: 30, top: 470, display: "flex", alignItems: "center", gap: 12, transform: `scale(${brain})`, transformOrigin: "0% 50%" }}>
        <span style={{ fontSize: 96 }}>🧠</span>
        <span style={{ ...label(40, YELLOW), background: "rgba(255,212,0,0.15)", borderRadius: 16, padding: "6px 14px", rotate: `${wobble(t, BEATS.brain, 5, 0.5)}deg` }}>gatal?</span>
      </div>
      {itch > 0 && (
        <div style={{ position: "absolute", right: 24, top: 36, ...label(40, "#ffffff"), transform: `scale(${itch}) rotate(${wobble(t, BEATS.itch, 8, 0.6)}deg)`, transformOrigin: "100% 50%" }}>
          hachoo! 🤧
        </div>
      )}
    </>
  );
};

/** p2: 🧬 turunan → ortu (keduanya bersin) → koin dilempar → mendarat "50%" */
const Gen: React.FC<{ t: number }> = ({ t }) => {
  const dna = pr(t, BEATS.dna, 0.3, EASE.back);
  const par = [0, 0.12].map((d) => pr(t, BEATS.parent + d, 0.25, EASE.back));
  const arrow = pr(t, BEATS.parent + 0.3, 0.3, EASE.out);
  const fly = pr(t, BEATS.coin, BEATS.land - BEATS.coin, (v) => v);
  const flying = t >= BEATS.coin && t < BEATS.land;
  const coinK = pr(t, BEATS.coin - 0.1, 0.2, EASE.back);
  const spin = flying ? Math.cos(fly * Math.PI * 6) : 1;
  const hop = flying ? Math.sin(fly * Math.PI) * 150 : 0;
  const landed = pr(t, BEATS.land, 0.25, EASE.back);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 24, textAlign: "center", fontSize: 90, transform: `scale(${dna}) rotate(${(1 - dna) * -90}deg)` }}>🧬</div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 150, display: "flex", justifyContent: "space-around" }}>
        {["👨", "👩"].map((e, i) => (
          <div key={e} style={{ textAlign: "center", transform: `scale(${par[i]}) rotate(${wobble(t, BEATS.parent + 0.2 + i * 0.12, 6, 0.5)}deg)` }}>
            <div style={{ fontSize: 86 }}>{e}</div>
            <div style={{ ...label(26, YELLOW) }}>hachoo!</div>
          </div>
        ))}
      </div>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        <line x1={215} y1={300} x2={215} y2={300 + 70 * arrow} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
        {arrow > 0.95 && <path d="M 195 360 L 215 385 L 235 360" stroke="#ffffff" strokeWidth={8} fill="none" strokeLinecap="round" />}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 215 - 70,
          top: 410 - hop,
          width: 140,
          height: 140,
          borderRadius: 999,
          background: `radial-gradient(circle at 35% 30%, #fff3a6, ${YELLOW} 55%, #d4a500)`,
          border: `6px solid ${INK}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...label(48, INK),
          transform: `scale(${coinK * (1 + 0.15 * (1 - pr(t, BEATS.land, 0.3)) * (landed > 0 ? 1 : 0))}) scaleX(${Math.max(0.08, Math.abs(spin))})`,
        }}
      >
        {landed > 0 ? "50%" : "?"}
      </div>
    </>
  );
};

/** p3: 4 orang muncul berurutan → satu menyala → "1 dari 4" → yang menyala bersin */
const Crowd: React.FC<{ t: number }> = ({ t }) => {
  const one = pr(t, BEATS.one, 0.25, EASE.back);
  const four = pr(t, BEATS.four, 0.25, EASE.back);
  const sneezed = t >= BEATS.sneeze3;
  return (
    <>
      <div style={{ position: "absolute", left: 20, right: 20, top: 120, display: "grid", gridTemplateColumns: "1fr 1fr", rowGap: 30, justifyItems: "center" }}>
        {[0, 1, 2, 3].map((i) => {
          const k = pr(t, BEATS.crowd + i * 0.12, 0.25, EASE.back);
          const lit = i === 0 && one > 0;
          return (
            <div
              key={i}
              style={{
                width: 160,
                height: 160,
                borderRadius: 30,
                background: lit ? "rgba(255,212,0,0.25)" : "rgba(255,255,255,0.08)",
                border: lit ? `5px solid ${YELLOW}` : "5px solid transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 96,
                transform: `scale(${k * (lit ? 1 + 0.08 * one : 1)}) rotate(${i === 0 ? wobble(t, BEATS.sneeze3, 8, 0.5) : 0}deg)`,
              }}
            >
              {i === 0 && sneezed ? "🤧" : "🧑"}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", ...label(52, YELLOW), transform: `scale(${four})` }}>1 dari 4</div>
    </>
  );
};

/** tips: 🕶️ kacamata hitam ✓ → ☀️ tidak bersin "aman 😎" → 🚗 ⚠️ pas nyetir */
const Shades: React.FC<{ t: number }> = ({ t }) => {
  const g = pr(t, S("tips") + 0.2, 0.25, EASE.back);
  const ok = pr(t, BEATS.wear, 0.2, EASE.back);
  const safe = pr(t, BEATS.flash + 0.25, 0.25, EASE.back);
  const car = pr(t, BEATS.car - 0.05, 0.25, EASE.back);
  return (
    <>
      <div style={{ position: "absolute", left: 30, right: 30, top: 50, height: 210, borderRadius: 24, background: "rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, transform: `scale(${g}) rotate(${wobble(t, BEATS.wear, 4, 0.5)}deg)` }}>
        <span style={{ fontSize: 100, lineHeight: 1 }}>🕶️</span>
        <span style={{ ...label(34) }}>kacamata hitam</span>
        <span style={{ position: "absolute", right: 18, top: 12, fontSize: 90, fontWeight: 900, fontFamily: FONT, color: "#2fd27a", transform: `scale(${ok})` }}>✓</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", ...label(48, YELLOW), transform: `scale(${safe})` }}>☀️ aman 😎</div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 400, height: 190, borderRadius: 24, background: "rgba(255,59,48,0.15)", border: "4px solid #ff3b30", display: "flex", alignItems: "center", justifyContent: "center", gap: 18, transform: `scale(${car}) rotate(${wobble(t, BEATS.car, 5, 0.5)}deg)` }}>
        <span style={{ fontSize: 90 }}>🚗</span>
        <span style={{ fontSize: 70 }}>⚠️</span>
      </div>
    </>
  );
};

const InfoPanel: React.FC = () => {
  const t = useT();
  const from = S("p1") + 0.15;
  const to = END("tips");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const view = t < S("p2") ? "nerves" : t < S("p3") ? "gen" : t < S("tips") ? "crowd" : "shades";
  const flip = [S("p2"), S("p3"), S("tips")].reduce((m, a) => m + Math.sin(Math.PI * pr(t, a, 0.25, (v) => v)), 0);
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, overflow: "hidden", transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {view === "nerves" && <Nerves t={t} />}
      {view === "gen" && <Gen t={t} />}
      {view === "crowd" && <Crowd t={t} />}
      {view === "shades" && <Shades t={t} />}
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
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
  { label: "tim hachoo 🤧", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim kebal silau 😎", at: () => BEATS.teamB, bg: YELLOW },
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
    </>
  );
};

export const Overlay: React.FC = () => (
  <>
    <FakeDof />
    <Scrim />
    <Vignette />
    <SunFlash />
    <DracinLayer />
    {/* hook */}
    <HookWords />
    {/* p1–tips */}
    <InfoPanel />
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
