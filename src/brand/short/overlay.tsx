// Lapisan 2D bersama video pendek: gaya teks/panel, scrim + vignette, garis whip antar scene, panel info kiri
// (berganti isi per scene), letupan kata/emoji, mode dracin (hook & komen), 2 tombol tim + VS + kursor tap.

import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { EASE } from "../../lib/motion";
import { BRAND_TAG_CORNER, BrandTag } from "../BrandTag";
import { DracinLook, DracinPetals, DracinStamp, DracinVs } from "../Dracin";
import { PlainContext } from "./plain";
import { FONT, INK, YELLOW } from "../WordText";
import { pr, wobble } from "./anim";
import type { Scene } from "./script";

export { FONT, INK, YELLOW };

export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/** teks tebal ber-outline (pusat di left/top) */
export const word = (k: number, size: number, color = YELLOW): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 900,
  fontSize: size,
  color,
  WebkitTextStroke: `8px ${INK}`,
  paintOrder: "stroke",
  whiteSpace: "nowrap",
  position: "absolute",
  transform: `translate(-50%, -50%) scale(${k})`,
});
export const label = (size: number, color = "#ffffff"): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap" });

export const PANEL: React.CSSProperties = {
  background: "rgba(14,14,28,0.95)",
  border: "3px solid rgba(255,255,255,0.18)",
  borderRadius: 30,
  padding: "22px 26px",
  boxShadow: "0 10px 0 rgba(0,0,0,0.25)",
};

/** wadah area aman lebar penuh (kiri 80, kanan 140) pada `top` */
export const Row: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", left: 80, right: 140, top, display: "flex", justifyContent: "center", ...style }}>{children}</div>
);

/* ------------------------------ sinematik ------------------------------ */

export const Scrim: React.FC<{ tint?: string }> = ({ tint = "8,8,20" }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: 1100,
      background: `linear-gradient(180deg, rgba(${tint},0.65) 0%, rgba(${tint},0.45) 55%, rgba(${tint},0) 100%)`,
    }}
  />
);

export const Vignette: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 55% at 50% 52%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.35) 100%)" }} />
);

/** garis putih menyapu saat scene berganti */
export const WhipCuts: React.FC<{ scenes: Scene[]; snap?: readonly Scene["id"][] }> = ({ scenes, snap = [] }) => {
  const t = useT();
  // scene cut tegas (penanya & scene sesudahnya) tanpa garis whip — cukup kilat singkat dari <CutFlash>
  const cut = new Set(scenes.flatMap((sc, i) => (snap.includes(sc.id) ? [sc.start, scenes[i + 1]?.start] : [])));
  const s = scenes.slice(1).find((sc) => !cut.has(sc.start) && t >= sc.start - 0.08 && t < sc.start + 0.2);
  if (!s) return null;
  const u = pr(t, s.start - 0.08, 0.28, (v) => v);
  const dir = scenes.indexOf(s) % 2 ? 1 : -1;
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

/** kilat putih singkat di tiap cut tegas (masuk & keluar scene penanya) */
export const CutFlash: React.FC<{ scenes: Scene[]; snap: readonly Scene["id"][] }> = ({ scenes, snap }) => {
  const t = useT();
  const cuts = scenes.flatMap((sc, i) => (snap.includes(sc.id) ? [sc.start, scenes[i + 1]?.start ?? -1] : []));
  const k = cuts.reduce((m, c) => Math.max(m, t >= c && t < c + 0.18 ? 1 - (t - c) / 0.18 : 0), 0);
  if (k <= 0) return null;
  return <div style={{ position: "absolute", inset: 0, background: "#fff6e0", opacity: k * 0.35 }} />;
};

/** kilat warna satu kali */
export const Flash: React.FC<{ at: number; color?: string; dur?: number; amount?: number }> = ({ at, color = "#ffffff", dur = 0.35, amount = 0.4 }) => {
  const t = useT();
  const u = pr(t, at, dur, (v) => v);
  if (u <= 0 || u >= 1) return null;
  return <div style={{ position: "absolute", inset: 0, background: color, opacity: amount * (1 - u), mixBlendMode: "screen" }} />;
};

/* ------------------------------ letupan ------------------------------ */

/** kata/emoji pop di titik layar pada `at`, goyang sekali, keluar di `until` (+ percikan opsional) */
export const PopWord: React.FC<{
  at: number;
  until: number;
  pos: { x: number; y: number };
  text: string;
  size?: number;
  color?: string;
  rot?: number;
  burst?: string;
  emoji?: boolean;
}> = ({ at, until, pos, text, size = 96, color = YELLOW, rot = -8, burst, emoji }) => {
  const t = useT();
  if (t < at || t > until + 0.2) return null;
  const k = pr(t, at, 0.18, EASE.back) * (1 - pr(t, until, 0.2, EASE.in));
  const u = pr(t, at, 0.45);
  const x = Math.max(160, Math.min(900, pos.x));
  const y = Math.max(640, Math.min(1500, pos.y));
  return (
    <>
      {burst &&
        u < 1 &&
        Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <div
              key={i}
              style={{ position: "absolute", left: x + Math.cos(a) * (50 + 170 * u) - 12, top: y + Math.sin(a) * (50 + 170 * u) - 12, width: 24, height: 24, borderRadius: 999, background: burst, opacity: 1 - u }}
            />
          );
        })}
      {emoji ? (
        <div style={{ position: "absolute", left: x, top: y, fontSize: size, transform: `translate(-50%, -50%) scale(${k}) rotate(${rot + wobble(t, at, 10, 0.5)}deg)` }}>{text}</div>
      ) : (
        <div style={{ left: x, top: y, ...word(k, size, color), rotate: `${rot + wobble(t, at, 8, 0.5)}deg` }}>{text}</div>
      )}
    </>
  );
};

/* ------------------------------ panel info kiri ------------------------------ */

export const BP = { left: 70, top: 700, w: 450, h: 640 };
export type PanelView = { from: number; render: (t: number) => React.ReactNode };

/** panel kiri p1–p3: masuk pop, isi berganti per view (dengan lentingan kecil), keluar di `to` */
export const InfoPanel: React.FC<{ from: number; to: number; views: PanelView[]; box?: Partial<typeof BP> }> = ({ from, to, views, box }) => {
  const t = useT();
  if (t < from || t > to) return null;
  const b = { ...BP, ...box };
  const k = pr(t, from, 0.3, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const idx = views.reduce((m, v, i) => (t >= v.from ? i : m), 0);
  const flip = idx > 0 ? Math.sin(Math.PI * pr(t, views[idx].from, 0.25, (v) => v)) : 0;
  return (
    <div style={{ position: "absolute", left: b.left, top: b.top, width: b.w, height: b.h, ...PANEL, padding: 0, overflow: "hidden", transform: `scale(${k * (1 - flip * 0.06)}, ${k * (1 + flip * 0.04)})` }}>
      {views[idx].render(t)}
      <div style={{ position: "absolute", ...BRAND_TAG_CORNER }}>
        <BrandTag />
      </div>
    </div>
  );
};

/** baris panel: ikon/emoji + teks, pop dari kiri di `at` */
export const PanelLine: React.FC<{ t: number; at: number; top: number; icon?: string; text: string; size?: number; color?: string; left?: number }> = ({
  t,
  at,
  top,
  icon,
  text,
  size = 36,
  color = "#ffffff",
  left = 30,
}) => {
  const k = pr(t, at, 0.25, EASE.back);
  return (
    <div style={{ position: "absolute", left, top, display: "flex", alignItems: "center", gap: 14, transform: `scale(${k}) rotate(${wobble(t, at, 5, 0.5)}deg)`, transformOrigin: "0% 50%" }}>
      {icon && <span style={{ fontSize: size * 1.9 }}>{icon}</span>}
      <span style={{ ...label(size, color) }}>{text}</span>
    </div>
  );
};

/** emoji besar di tengah panel (pop) */
export const PanelHero: React.FC<{ t: number; at: number; icon: string; top?: number; size?: number; rot?: number }> = ({ t, at, icon, top = 110, size = 150, rot = 0 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontSize: size, transform: `scale(${pr(t, at, 0.3, EASE.back)}) rotate(${rot + wobble(t, at, 8, 0.6)}deg)` }}>{icon}</div>
);

/** bar meter terisi dari a → b */
export const PanelMeter: React.FC<{ t: number; at: number; dur?: number; top: number; from?: number; to?: number; color?: string; text?: string }> = ({
  t,
  at,
  dur = 0.8,
  top,
  from = 0.1,
  to = 0.95,
  color = YELLOW,
  text,
}) => {
  const f = from + (to - from) * pr(t, at, dur, EASE.inOut);
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top, opacity: pr(t, at - 0.2, 0.2) }}>
      {text && <div style={{ ...label(30), marginBottom: 10 }}>{text}</div>}
      <div style={{ height: 34, borderRadius: 17, background: "rgba(255,255,255,0.14)" }}>
        <div style={{ width: `${f * 100}%`, height: "100%", borderRadius: 17, background: color }} />
      </div>
    </div>
  );
};

/* ------------------------------ dracin ------------------------------ */

/** true di video format warga bertanya (diisi ShortVideo) → tampilan dracin versi sinematik */
export const CineContext = React.createContext(false);

export type DracinSpec = { zoom: number[]; release: number; stamp?: { at: number; until: number; text: string; size?: number; top?: number }; vs: number };

export const DracinLayer: React.FC<{ dracin: DracinSpec; hookEnd: number; komen: { start: number; end: number }; asks?: { start: number; end: number }[] }> = ({
  dracin,
  hookEnd,
  komen,
  asks = [],
}) => {
  const t = useT();
  const cine = React.useContext(CineContext) || asks.length > 0;
  // versi polos (uji format lama): tanpa letterbox & grade sinematik sama sekali
  const plain = React.useContext(PlainContext);
  return (
    <>
      {!plain && <DracinLook t={t} from={0} to={hookEnd - 0.15} cine={cine} />}
      {!plain &&
        asks.map((a, i) => (
          <DracinLook key={i} t={t} from={a.start} to={a.end - 0.12} cine />
        ))}
      {!plain && <DracinLook t={t} from={komen.start} to={komen.end - 0.15} cine={cine} />}
      <DracinPetals t={t} from={0} />
      <DracinPetals t={t} from={komen.start + 0.1} count={10} />
      {dracin.stamp && (
        <DracinStamp t={t} at={dracin.stamp.at} until={dracin.stamp.until} text={dracin.stamp.text} size={dracin.stamp.size ?? 150} top={dracin.stamp.top ?? 1300} />
      )}
    </>
  );
};

/* ------------------------------ komen: tim A vs B ------------------------------ */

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

const TEAM_TOP = 1240;
const teamPos = (i: number) => ({ x: 720, y: TEAM_TOP + i * 120 + 70 });

export type Team = { label: string; at: number };

/** 2 tombol tim + VS dracin + kursor pixel yang mengetuk keduanya */
export const Teams: React.FC<{ from: number; to: number; teams: [Team, Team]; vsAt: number }> = ({ from, to, teams, vsAt }) => {
  const t = useT();
  if (t < from) return null;
  const out = 1 - pr(t, to - 0.15, 0.15, EASE.in);
  const keys = [
    { t: teams[0].at - 0.45, ...teamPos(0), y: teamPos(0).y + 60 },
    { t: teams[0].at, ...teamPos(0) },
    { t: teams[1].at, ...teamPos(1) },
  ];
  // kursor
  let cx = keys[0].x;
  let cy = keys[0].y;
  for (const k of keys.slice(1)) {
    const p = pr(t, k.t - 0.25, 0.25, EASE.inOut);
    cx += (k.x - cx) * p;
    cy += (k.y - cy) * p;
  }
  const cIn = pr(t, keys[0].t, 0.25);
  const cOut = pr(t, to - 0.2, 0.2, EASE.in);
  const press = teams.some((tm) => t >= tm.at - 0.04 && t < tm.at + 0.1) ? 0.85 : 1;
  return (
    <>
      <Row top={TEAM_TOP} style={{ flexDirection: "column", alignItems: "center", gap: 22, opacity: out }}>
        {teams.flatMap((tm, i) => {
          const k = pr(t, from + i * 0.1, 0.3, EASE.back);
          const hit = t >= tm.at;
          const pop = hit ? 1 + 0.12 * (1 - pr(t, tm.at, 0.3)) : 1;
          const pill = (
            <div
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 800,
                color: INK,
                whiteSpace: "nowrap",
                borderRadius: 26,
                fontSize: 42,
                padding: "18px 34px",
                background: i ? YELLOW : "#ffffff",
                border: `5px solid ${INK}`,
                boxShadow: "0 7px 0 rgba(0,0,0,0.3)",
                transform: `scale(${k * pop}) rotate(${wobble(t, tm.at, 5, 0.5)}deg)`,
              }}
            >
              {tm.label} {hit ? "+1" : ""}
            </div>
          );
          return i === 0 ? [pill, <DracinVs key="vs" t={t} at={vsAt} size={84} />] : [pill];
        })}
        <BrandTag />
      </Row>
      {teams.map((tm, i) => {
        if (t < tm.at || t > tm.at + 0.45) return null;
        const u = pr(t, tm.at, 0.45);
        const p = teamPos(i);
        return (
          <div
            key={`r${i}`}
            style={{ position: "absolute", left: p.x - 70 * u, top: p.y - 70 * u, width: 140 * u, height: 140 * u, borderRadius: 999, border: `6px solid ${YELLOW}`, opacity: 1 - u }}
          />
        );
      })}
      {t >= keys[0].t && t <= to && (
        <div style={{ position: "absolute", left: cx - 14, top: cy + 220 * (1 - cIn) + 300 * cOut, transform: `scale(${press})`, transformOrigin: "30% 5%", filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.35))" }}>
          <svg width={84} height={98} style={{ display: "block", shapeRendering: "crispEdges" }}>
            {HAND.flatMap((row, yy) =>
              row.split("").map((c, xx) =>
                c === "#" || c === "W" ? <rect key={`${xx}-${yy}`} x={xx * 7} y={yy * 7} width={7} height={7} fill={c === "#" ? "#111111" : "#ffffff"} /> : null,
              ),
            )}
          </svg>
        </div>
      )}
    </>
  );
};
