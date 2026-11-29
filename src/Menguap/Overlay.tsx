// Lapisan 2D "kenapa menguap bisa nular?": sinematik (scrim, vignette, macro, whip) dan komedi/interaktif
// (HOAAAM di tiap yang menguap + panah "nular!" melompat A → si biru → B, panel: mata → otak menyala → ikut
// menguap; meter keakraban asing vs sahabat; termometer otak "(masih diteliti)", tantangan "jangan menguap" +
// 🥱 menatap penonton + GAGAL, 2 tombol komen). Gerak terikat ketukan, lalu berhenti.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { DracinLook, DracinPetals, DracinStamp, DracinVs } from "../brand/Dracin";
import { BEATS, DRACIN } from "./beats";
import { faceScreen, friendFaceScreen, macroAt } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const GREEN = "#2fd27a";
const COOL = "#6ec6ff";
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




/* ------------------------------ hook: rantai menguap ------------------------------ */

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

/** HOAAAM di atas tiap yang menguap + panah "nular!" melengkung ke orang berikutnya */
const YawnChain: React.FC = () => {
  const t = useT();
  if (t > END("hook")) return null;
  const m = macroAt(t);
  const heads = [friendFaceScreen(t, 0), faceScreen(t), friendFaceScreen(t, 1)];
  const at = [BEATS.yawnA, BEATS.yawnMe, BEATS.yawnB];
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1].map((i) => {
          const a = heads[i];
          const b = heads[i + 1];
          const u = pr(t, at[i + 1] - 0.4, 0.35, EASE.inOut);
          const out = 1 - pr(t, at[i + 1] + 0.3, 0.2);
          if (u <= 0 || out <= 0 || m > 0.5) return null;
          const mx = (a.x + b.x) / 2;
          const my = Math.min(a.y, b.y) - 230;
          const len = 600;
          return (
            <path
              key={i}
              d={`M${a.x} ${a.y - 150} Q${mx} ${my} ${b.x} ${b.y - 150}`}
              stroke={YELLOW}
              strokeWidth={9}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - u)}
              opacity={out}
            />
          );
        })}
      </svg>
      {[0, 1].map((i) => {
        const a = heads[i];
        const b = heads[i + 1];
        const k = pr(t, at[i + 1] - 0.2, 0.2, EASE.back) * (1 - pr(t, at[i + 1] + 0.3, 0.2));
        if (k <= 0 || m > 0.5) return null;
        return (
          <div key={`n${i}`} style={{ position: "absolute", left: (a.x + b.x) / 2, top: Math.min(a.y, b.y) - 280, ...word(k, 52, "#ffffff") }}>
            nular! 👉
          </div>
        );
      })}
      {heads.map((h, i) => {
        const k = pr(t, at[i] + 0.1, 0.2, EASE.back) * (1 - pr(t, at[i] + 0.8, 0.2, EASE.in));
        if (k <= 0) return null;
        return (
          <div key={`h${i}`} style={{ position: "absolute", left: Math.max(200, Math.min(880, h.x)), top: Math.max(660, h.y - 230 * (1 + m)), ...word(k * (1 + i * 0.08), 74), rotate: `${wobble(t, at[i] + 0.1, 8, 0.7)}deg` }}>
            HOAAAM
          </div>
        );
      })}
    </>
  );
};

/* ------------------------------ panel p1–p3 ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 660 };
const label = (size: number, color = "#ffffff"): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap" });

/** p1: 👁️ lihat orang menguap → otak menyala → mulut ikut 🥱 */
const Mirror: React.FC<{ t: number }> = ({ t }) => {
  const see = pr(t, BEATS.see, 0.25, EASE.back);
  const brain = pr(t, BEATS.brain, 0.3, EASE.back);
  const copy = pr(t, BEATS.copy, 0.25, EASE.back);
  const glow = brain > 0 ? 0.5 + 0.5 * Math.sin(Math.PI * pr(t, BEATS.brain, 0.6, (v) => v)) : 0;
  const row = (y: number, k: number, emoji: string, text: string, extra?: React.ReactNode) => (
    <div style={{ position: "absolute", left: 30, right: 30, top: y, display: "flex", alignItems: "center", gap: 18, transform: `scale(${k})`, transformOrigin: "0% 50%" }}>
      <div style={{ fontSize: 80, position: "relative" }}>
        {emoji}
        {extra}
      </div>
      <div style={{ ...label(28) }}>{text}</div>
    </div>
  );
  return (
    <>
      {row(60, see, "👀", "lihat orang menguap")}
      {row(250, brain, "🧠", "otak ikut meniru", <div style={{ position: "absolute", inset: -14, borderRadius: 999, boxShadow: `0 0 ${50 * glow}px ${18 * glow}px rgba(255,212,0,0.8)` }} />)}
      {row(440, copy, "🥱", "mulut ikut kebuka", null)}
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        {[0, 1].map((i) => {
          const u = pr(t, [BEATS.brain - 0.3, BEATS.copy - 0.3][i], 0.3);
          return <line key={i} x1={78} y1={170 + i * 190} x2={78} y2={170 + i * 190 + 70 * u} stroke={YELLOW} strokeWidth={8} strokeLinecap="round" />;
        })}
      </svg>
    </>
  );
};

/** p2: meter keakraban — orang asing (pendek) vs sahabat (panjang) + hati pop */
const Bond: React.FC<{ t: number }> = ({ t }) => {
  const s = pr(t, BEATS.stranger, 0.5, EASE.out);
  const f = pr(t, BEATS.friend, 0.7, EASE.out);
  const bar = (y: number, emoji: string, text: string, k: number, w: number, color: string) => (
    <div style={{ position: "absolute", left: 30, right: 30, top: y }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, ...label(34) }}>
        <span style={{ fontSize: 64 }}>{emoji}</span>
        {text}
      </div>
      <div style={{ marginTop: 14, height: 40, borderRadius: 20, background: "rgba(255,255,255,0.15)" }}>
        <div style={{ width: `${w * k}%`, height: "100%", borderRadius: 20, background: color }} />
      </div>
    </div>
  );
  return (
    <>
      {bar(70, "😐", "orang asing", s, 22, "#9aa4b2")}
      {bar(300, "🤗", "sahabat / keluarga", f, 92, "#ff7eb6")}
      {[0, 1, 2].map((i) => {
        const k = pr(t, BEATS.friend + 0.4 + i * 0.1, 0.25, EASE.back);
        return (
          <div key={i} style={{ position: "absolute", left: 250 + i * 50, top: 250 - i * 20, fontSize: 48, transform: `scale(${k}) rotate(${wobble(t, BEATS.friend + 0.5 + i * 0.1, 15, 0.6)}deg)` }}>
            💗
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", ...label(34, YELLOW), opacity: f }}>
        makin akrab, makin nular
      </div>
    </>
  );
};

/** p3: udara dingin masuk → termometer otak turun (masih diteliti) */
const Cool: React.FC<{ t: number }> = ({ t }) => {
  const air = pr(t, BEATS.cool, 0.7, EASE.out);
  const drop = pr(t, BEATS.drop, 0.6, EASE.inOut);
  const level = 0.8 - 0.45 * drop;
  return (
    <>
      <div style={{ position: "absolute", left: 40, top: 90, fontSize: 150 }}>🧠</div>
      <svg width={BP.w} height={BP.h} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => {
          const u = Math.max(0, Math.min(1, air * 1.3 - i * 0.15));
          return <path key={i} d={`M${40 + u * 120} ${330 + i * 40} q 30 -14 60 0 q 30 14 60 0`} stroke={COOL} strokeWidth={8} fill="none" strokeLinecap="round" opacity={Math.sin(Math.PI * u)} />;
        })}
        {/* termometer */}
        <rect x={320} y={80} width={50} height={340} rx={25} fill="rgba(255,255,255,0.15)" stroke="#ffffff" strokeWidth={5} />
        <rect x={330} y={90 + 320 * (1 - level)} width={30} height={320 * level} rx={15} fill={drop > 0.5 ? COOL : "#ff4d5e"} />
        <circle cx={345} cy={440} r={40} fill={drop > 0.5 ? COOL : "#ff4d5e"} stroke="#ffffff" strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", left: 40, top: 500, ...label(36, COOL), transform: `scale(${pr(t, BEATS.drop, 0.25, EASE.back)})`, transformOrigin: "0% 50%" }}>otak adem? ❄️</div>
      <div style={{ position: "absolute", left: 40, top: 556, ...label(30, "#c9d1dc"), opacity: pr(t, BEATS.drop + 0.4, 0.3) }}>(masih diteliti)</div>
    </>
  );
};

const InfoPanel: React.FC = () => {
  const t = useT();
  const from = S("p1") + 0.15;
  const to = END("p3");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const view = t < S("p2") ? "mirror" : t < S("p3") ? "bond" : "cool";
  const flip = [S("p2"), S("p3")].reduce((m, a) => m + Math.sin(Math.PI * pr(t, a, 0.25, (v) => v)), 0);
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, overflow: "hidden", transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {view === "mirror" && <Mirror t={t} />}
      {view === "bond" && <Bond t={t} />}
      {view === "cool" && <Cool t={t} />}
      <div style={{ position: "absolute", left: CORNER.left, top: CORNER.top }}>
        <BrandTag />
      </div>
    </div>
  );
};

/* --------------------------------- tips: tantangan --------------------------------- */

/** 🥱 besar menatap penonton (denyut tiap 0.5 dtk) + bar waktu menyusut + GAGAL saat si biru menguap */
const Challenge: React.FC = () => {
  const t = useT();
  const from = S("tips") + 0.3;
  const to = END("tips");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const pulse = [0.5, 1.0, 1.5, 2.0, 2.5].reduce((m, d) => m + Math.sin(Math.PI * pr(t, from + d, 0.25, (v) => v)), 0);
  const left = 1 - pr(t, from, BEATS.fail - from, (v) => v);
  const fail = pr(t, BEATS.fail, 0.2, EASE.in);
  return (
    <div style={{ position: "absolute", left: 90, top: 760, width: 440, ...PANEL, transform: `scale(${k})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{ ...label(40, YELLOW) }}>jangan menguap!</div>
      <div style={{ fontSize: 170, transform: `scale(${1 + pulse * 0.08})` }}>🥱</div>
      <div style={{ width: 360, height: 26, borderRadius: 13, background: "rgba(255,255,255,0.15)" }}>
        <div style={{ width: `${left * 100}%`, height: "100%", borderRadius: 13, background: left > 0.3 ? GREEN : "#ff4d5e" }} />
      </div>
      <BrandTag />
      {fail > 0 && (
        <div style={{ position: "absolute", left: 60, top: 210, border: "7px solid #ff4d5e", borderRadius: 20, padding: "6px 22px", ...label(64, "#ff4d5e"), background: "rgba(255,255,255,0.95)", transform: `scale(${2.2 - 1.2 * fail}) rotate(-10deg)`, opacity: fail }}>
          GAGAL 😂
        </div>
      )}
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
  { label: "tim ketularan 🥱", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim kebal 😎", at: () => BEATS.teamB, bg: YELLOW },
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
    <YawnChain />
    {/* p1–p3 */}
    <InfoPanel />
    {/* tips */}
    <Challenge />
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
