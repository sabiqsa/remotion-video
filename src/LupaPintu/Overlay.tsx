// Lapisan 2D "kenapa lupa mau ngapain pas masuk kamar?": sinematik (scrim, vignette, macro, whip) dan
// komedi/interaktif (gelembung pikiran "ambil charger 🔌" mengikuti kepala lalu PECAH di ambang pintu → "???",
// panel: pita film ganti episode → rencana terkunci di ep. 1, 💡 "oh iya!" saat balik, gelembung ucapan + jalan
// lagi tanpa pecah ✓, 2 tombol komen). Gerak terikat ketukan, lalu berhenti.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_TAG_CORNER, BrandTag } from "../brand/BrandTag";
import { FONT, INK, YELLOW } from "../brand/WordText";
import { EASE } from "../lib/motion";
import { DracinLook, DracinPetals, DracinStamp, DracinVs } from "../brand/Dracin";
import { BEATS, DRACIN } from "./beats";
import { doorScreen, faceScreen, headScreen, macroAt } from "./Scene3D";
import { END, sceneById, SCENES } from "./script";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: ease });
const S = (id: Parameters<typeof sceneById>[0]) => sceneById(id).start;
const GREEN = "#2fd27a";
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


/* ------------------------------ gelembung pikiran ------------------------------ */

const bubbleBox = (k: number): React.CSSProperties => ({
  position: "absolute",
  transform: `translate(-50%, -100%) scale(${k})`,
  transformOrigin: "50% 100%",
  background: "#ffffff",
  border: `5px solid ${INK}`,
  borderRadius: 40,
  padding: "14px 26px",
  fontFamily: FONT,
  fontWeight: 800,
  fontSize: 44,
  color: INK,
  whiteSpace: "nowrap",
  boxShadow: "0 8px 0 rgba(0,0,0,0.25)",
});

/** gelembung + 2 titik ekor mengarah ke kepala; posisi mengikuti kepala (jalan) */
const Thought: React.FC<{ t: number; text: string; k: number; dx?: number; bg?: string }> = ({ t, text, k, dx = 120, bg }) => {
  const h = headScreen(t);
  const m = macroAt(t);
  const x = Math.max(260, Math.min(820, h.x + dx));
  const y = Math.max(640, h.y - 60 - 80 * m);
  return (
    <>
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: h.x + dx * (0.25 + i * 0.3),
            top: h.y - 10 - i * 30,
            width: 22 - i * 6 + 8,
            height: 22 - i * 6 + 8,
            borderRadius: 99,
            background: "#ffffff",
            border: `4px solid ${INK}`,
            transform: `translate(-50%, -50%) scale(${k})`,
          }}
        />
      ))}
      <div style={{ ...bubbleBox(k), left: x, top: y - 20, background: bg ?? "#ffffff" }}>{text}</div>
    </>
  );
};

/** hook: gelembung utuh saat berjalan → pecah di ambang pintu (kepingan terlempar) → "???" */
const HookBubble: React.FC = () => {
  const t = useT();
  if (t > END("hook")) return null;
  const pop = BEATS.door1;
  const k = pr(t, 0.05, 0.25, EASE.back);
  if (t < pop) return <Thought t={t} text="ambil charger 🔌" k={k} />;
  const h = headScreen(t);
  const u = pr(t, pop, 0.5, EASE.out);
  const q = pr(t, BEATS.huh, 0.25, EASE.back) * (1 - pr(t, END("hook") - 0.15, 0.15, EASE.in));
  return (
    <>
      {u < 1 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const x = h.x + 120 + Math.cos(a) * 260 * u;
            const y = h.y - 120 + Math.sin(a) * 200 * u + 300 * u * u;
            return <rect key={i} x={x - 16} y={y - 12} width={32} height={24} rx={6} fill="#ffffff" stroke={INK} strokeWidth={4} opacity={1 - u} transform={`rotate(${i * 40 + u * 200} ${x} ${y})`} />;
          })}
          <text x={h.x + 120} y={h.y - 110} textAnchor="middle" fontSize={90 * (1 - u)} fontWeight={900} fontFamily={FONT} fill={YELLOW} stroke={INK} strokeWidth={6} paintOrder="stroke">
            POP!
          </text>
        </svg>
      )}
      {q > 0 && (
        <div style={{ position: "absolute", left: faceScreen(t).x, top: Math.max(660, headScreen(t).y - 90 * (1 + macroAt(t))), transform: `translate(-50%, -50%) scale(${q}) rotate(${wobble(t, BEATS.huh, 10, 0.6)}deg)`, fontFamily: FONT, fontWeight: 900, fontSize: 130, color: YELLOW, WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke" }}>
          ???
        </div>
      )}
    </>
  );
};

/** p3: 💡 + "oh iya, charger!" saat balik ke ruang tamu */
const BulbBubble: React.FC = () => {
  const t = useT();
  const a = BEATS.bulb;
  const to = END("p3");
  if (t < a - 0.05 || t > to) return null;
  const k = pr(t, a, 0.25, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const h = headScreen(t);
  return (
    <>
      <div style={{ position: "absolute", left: h.x, top: h.y - 40, fontSize: 110, transform: `translate(-50%, -50%) scale(${k}) rotate(${wobble(t, a, 12, 0.6)}deg)`, filter: `drop-shadow(0 0 ${30 * k}px rgba(255,212,0,0.9))` }}>💡</div>
      <Thought t={t} text="oh iya, charger! 🔌" k={k} dx={-200} />
    </>
  );
};

/** tips: ucapkan tujuan (gelembung ucapan) → jalan lagi, gelembung pikiran tetap utuh ✓ */
const TipBubbles: React.FC = () => {
  const t = useT();
  const from = BEATS.say - 0.05;
  const to = END("tips");
  if (t < from || t > to) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  const say = pr(t, BEATS.say, 0.2, EASE.back) * (1 - pr(t, BEATS.walk3 - 0.15, 0.15, EASE.in));
  const keep = pr(t, BEATS.walk3 - 0.1, 0.2, EASE.back) * out;
  const ok = pr(t, BEATS.door3, 0.2, EASE.back) * out;
  const f = faceScreen(t);
  return (
    <>
      {say > 0 && (
        <div style={{ ...bubbleBox(say), left: Math.max(260, f.x - 170), top: f.y - 40, background: YELLOW, fontSize: 48 }}>“ambil charger!” 🗣️</div>
      )}
      {keep > 0 && <Thought t={t} text="ambil charger 🔌" k={keep} />}
      {ok > 0 && (
        <div style={{ position: "absolute", left: Math.min(900, headScreen(t).x + 260), top: Math.max(700, headScreen(t).y + 10), transform: `translate(-50%, -50%) scale(${ok}) rotate(-10deg)`, ...pillStyle, fontSize: 40, padding: "8px 20px", background: GREEN, color: "#ffffff" }}>
          masih inget ✓
        </div>
      )}
    </>
  );
};

/** kilau tipis di kusen pintu saat dilewati (tanda "batas episode") */
const DoorFlash: React.FC = () => {
  const t = useT();
  const hits = [BEATS.door1, BEATS.door3];
  const a = hits.find((h) => t >= h && t < h + 0.4);
  if (a === undefined) return null;
  const d = doorScreen(t);
  const u = pr(t, a, 0.4, EASE.out);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - u }}>
      <rect x={d.x - 150 - 40 * u} y={d.y - 380 - 40 * u} width={300 + 80 * u} height={760 + 80 * u} rx={20} fill="none" stroke={a === BEATS.door1 ? "#ff4d5e" : GREEN} strokeWidth={12} />
    </svg>
  );
};

/** 👍 di akhir tips */
const Thumb: React.FC = () => {
  const t = useT();
  const a = BEATS.stop3 + 0.1;
  const to = END("tips");
  if (t < a || t > to) return null;
  const k = pr(t, a, 0.2, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const f = faceScreen(t);
  return <div style={{ position: "absolute", left: Math.min(920, f.x + 190), top: f.y + 150, fontSize: 110, transform: `translate(-50%, -50%) scale(${k})` }}>👍</div>;
};

/* ------------------------------ panel p1–p2 ------------------------------ */

const BP = { left: 70, top: 700, w: 430, h: 660 };
const label = (size: number, color = "#ffffff"): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap" });

const Frame: React.FC<{ title: string; sub: string; color: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ title, sub, color, children, style }) => (
  <div style={{ position: "absolute", left: 40, right: 40, height: 230, borderRadius: 22, background: color, border: `5px solid ${INK}`, ...style }}>
    <div style={{ position: "absolute", left: 18, top: 12, ...label(30, INK) }}>{title}</div>
    <div style={{ position: "absolute", left: 18, top: 52, ...label(26, "rgba(0,0,0,0.6)") }}>{sub}</div>
    {children}
  </div>
);

/** p1: pita film — ep. 1 ruang tamu bergeser keluar, potongan pintu 🚪, ep. 2 kamar masuk */
const Episodes: React.FC<{ t: number }> = ({ t }) => {
  const e1 = pr(t, BEATS.ep1, 0.3, EASE.back);
  const cut = pr(t, BEATS.cut, 0.25, EASE.back);
  const e2 = pr(t, BEATS.ep2, 0.35, EASE.back);
  return (
    <>
      <Frame title="ep. 1" sub="ruang tamu 🛋️" color="#f3d48a" style={{ top: 50, transform: `translateX(${-420 * (1 - e1)}px)`, opacity: 1 - 0.45 * e2 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", fontSize: 72, transform: `scale(${cut}) rotate(${wobble(t, BEATS.cut, 10, 0.6)}deg)` }}>🚪✂️</div>
      <Frame title="ep. 2" sub="kamar 🛏️" color="#cfe3f5" style={{ top: 390, transform: `translateX(${420 * (1 - e2)}px)` }} />
    </>
  );
};

/** p2: rencana "ambil charger" terkunci di ep. 1, ep. 2 kosong "?" */
const Locked: React.FC<{ t: number }> = ({ t }) => {
  const lock = pr(t, BEATS.lock, 0.25, EASE.back);
  const empty = pr(t, BEATS.empty, 0.25, EASE.back);
  return (
    <>
      <Frame title="ep. 1" sub="ruang tamu 🛋️" color="#f3d48a" style={{ top: 50 }}>
        <div style={{ position: "absolute", left: 18, top: 110, ...label(32, INK), background: "#ffffff", border: `4px solid ${INK}`, borderRadius: 20, padding: "6px 14px", transform: `scale(${lock})`, transformOrigin: "0% 50%" }}>
          ambil charger 🔌 <span style={{ display: "inline-block", transform: `rotate(${wobble(t, BEATS.lock + 0.1, 15, 0.6)}deg)` }}>🔒</span>
        </div>
      </Frame>
      <Frame title="ep. 2" sub="kamar 🛏️" color="#cfe3f5" style={{ top: 390 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 80, textAlign: "center", ...label(110, INK), transform: `scale(${empty}) rotate(${wobble(t, BEATS.empty, 10, 0.6)}deg)` }}>?</div>
      </Frame>
    </>
  );
};

const InfoPanel: React.FC = () => {
  const t = useT();
  const from = S("p1") + 0.15;
  const to = END("p2");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const view = t < S("p2") ? "ep" : "lock";
  const flip = Math.sin(Math.PI * pr(t, S("p2"), 0.25, (v) => v));
  return (
    <div style={{ position: "absolute", left: BP.left, top: BP.top, width: BP.w, height: BP.h, ...PANEL, padding: 0, overflow: "hidden", transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {view === "ep" && <Episodes t={t} />}
      {view === "lock" && <Locked t={t} />}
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
  { label: "tim balik lagi 🔙", at: () => BEATS.teamA, bg: "#ffffff" },
  { label: "tim pasrah lupa 🤷", at: () => BEATS.teamB, bg: YELLOW },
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
    <DoorFlash />
    {/* hook */}
    <HookBubble />
    {/* p1–p3 */}
    <InfoPanel />
    <BulbBubble />
    {/* tips */}
    <TipBubbles />
    <Thumb />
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
