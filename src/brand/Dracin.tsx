// "Mode dracin" — parodi gaya drama China untuk hook & momen puncak (sejak 29 Nov 2026).
// Isi: bar sinematik + grade hangat keemasan, kelopak jatuh SEKALI tertiup angin, zoom dramatis 3×
// (dung! dung! DUNG!), stempel judul kuas merah-emas + gong, dan "VS" berkilat untuk ajakan komen A/B.
// Semua digerakkan waktu video (detik) → deterministik; tidak ada loop idle.

import { loadFont } from "@remotion/google-fonts/Shojumaru";
import React from "react";
import { interpolate } from "remotion";
import { EASE } from "../lib/motion";

const { fontFamily: DRACIN_FONT } = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
export { DRACIN_FONT };

export const DRACIN_RED = "#c8102e";
export const DRACIN_GOLD = "#f5c542";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type Ease = (x: number) => number;
const pr = (t: number, start: number, dur: number, ease: Ease = EASE.out) =>
  interpolate(t, [start, start + Math.max(0.001, dur)], [0, 1], {
    ...CLAMP,
    easing: ease,
  });

/** 0..1: aktif dari `from` sampai `to` (masuk instan bila from ≤ 0 supaya frame 0 sudah dracin). */
export const dracinOn = (
  t: number,
  from: number,
  to: number,
  inDur = 0.15,
  outDur = 0.2,
) =>
  Math.min(from <= 0 ? 1 : pr(t, from, inDur), 1 - pr(t, to, outDur, EASE.in));

/* ------------------------------ zoom dramatis ------------------------------ */

/**
 * Skala zoom 3 langkah ala dracin: tiap `steps[i]` loncat +`amount` dalam 0.07 dtk (dengan sentakan kecil),
 * lalu di `release` kembali ke 1 dalam 0.18 dtk. Pakai sebagai CSS scale di pembungkus scene 3D,
 * transform-origin = posisi wajah di layar.
 */
export const dracinZoom = (
  t: number,
  steps: number[],
  release: number,
  amount = 0.16,
) => {
  let z = 1;
  for (const s of steps) z += amount * pr(t, s, 0.07, EASE.back);
  const back = pr(t, release, 0.18, EASE.inOut);
  return 1 + (z - 1) * (1 - back);
};

/** Sentakan kecil (px) tepat di tiap langkah zoom — getaran teredam 0.15 dtk. */
export const dracinJolt = (t: number, steps: number[], px = 10) =>
  steps.reduce((acc, s) => {
    const dt = t - s;
    if (dt < 0 || dt > 0.15) return acc;
    return (
      acc +
      px *
        (1 - dt / 0.15) *
        [1, -0.7, 0.45, -0.2][Math.min(3, Math.floor(dt / 0.04))]
    );
  }, 0);

/** Pembungkus scene: zoom ke titik wajah + sentakan. */
export const DracinZoomWrap: React.FC<{
  t: number;
  steps: number[];
  release: number;
  origin: { x: number; y: number };
  amount?: number;
  children: React.ReactNode;
}> = ({ t, steps, release, origin, amount, children }) => {
  const z = dracinZoom(t, steps, release, amount);
  const j = dracinJolt(t, steps);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transformOrigin: `${origin.x}px ${origin.y}px`,
        transform: `translate(${j}px, ${-j * 0.6}px) scale(${z})`,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------ tampilan sinematik ------------------------------ */

/**
 * Bar hitam atas-bawah + grade hangat keemasan + vignette.
 * `cine` (format warga bertanya): grade teal-oranye ala film (bayangan teal, kulit hangat), vignette lebih pekat,
 * dan letterbox yang MENUTUP pelan (0.4 dtk) dari atas-bawah, bukan langsung muncul.
 */
export const DracinLook: React.FC<{
  t: number;
  from: number;
  to: number;
  bar?: number;
  cine?: boolean;
}> = ({ t, from, to, bar, cine = false }) => {
  const k = dracinOn(t, from, to);
  if (k <= 0) return null;
  const barK = cine
    ? Math.min(
        from <= 0 ? 1 : pr(t, from, 0.4, EASE.out),
        1 - pr(t, to, 0.2, EASE.in),
      )
    : k;
  const h = (bar ?? (cine ? 150 : 120)) * barK;
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: cine
            ? "radial-gradient(ellipse at 50% 42%, rgba(255,170,80,0.55) 0%, rgba(255,140,60,0.25) 40%, rgba(0,95,120,0.55) 100%)"
            : "linear-gradient(180deg, rgba(255,190,90,0.55) 0%, rgba(200,60,40,0.35) 100%)",
          mixBlendMode: "soft-light",
          opacity: k,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: cine
            ? "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 38%, rgba(2,12,18,0.72) 100%)"
            : "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(20,5,0,0.55) 100%)",
          opacity: k,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: h,
          background: "#000",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: h,
          background: "#000",
        }}
      />
    </>
  );
};

/** Sapuan cahaya emas diagonal SEKALI melintas layar (kiri → kanan, 0.7 dtk) — momen tokoh diperkenalkan. */
export const LightSweep: React.FC<{
  t: number;
  at: number;
  dur?: number;
  reverse?: boolean;
}> = ({ t, at, dur = 0.7, reverse = false }) => {
  const u = pr(t, at, dur, EASE.inOut);
  if (u <= 0 || u >= 1) return null;
  const x = (reverse ? 1 - u : u) * 2200 - 1100;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: -300,
        width: 520,
        height: 2520,
        transform: "rotate(18deg)",
        background:
          "linear-gradient(90deg, rgba(255,214,120,0) 0%, rgba(255,214,120,0.55) 45%, rgba(255,250,220,0.8) 50%, rgba(255,214,120,0.55) 55%, rgba(255,214,120,0) 100%)",
        mixBlendMode: "screen",
        opacity: Math.sin(u * Math.PI),
        pointerEvents: "none",
      }}
    />
  );
};

/** Kelopak bunga jatuh SEKALI tertiup angin dari kanan atas ke kiri bawah (≈1.6 dtk per kelopak). */
export const DracinPetals: React.FC<{
  t: number;
  from: number;
  count?: number;
  color?: string;
}> = ({ t, from, count = 16, color = "#ffb7c9" }) => (
  <>
    {new Array(count).fill(0).map((_, i) => {
      // posisi awal & kecepatan deterministik per kelopak
      const r1 = ((i * 73) % 97) / 97;
      const r2 = ((i * 41) % 89) / 89;
      const start = from + i * 0.07;
      const dur = 1.5 + r2 * 0.5;
      const u = (t - start) / dur;
      if (u <= 0 || u >= 1) return null;
      const x = 1080 * (0.35 + r1 * 0.75) - 900 * u;
      const y = -80 + 2000 * u * (0.75 + r2 * 0.3);
      const spin = (r1 > 0.5 ? 1 : -1) * 540 * u;
      const flip = Math.abs(Math.cos(u * Math.PI * (2 + r2 * 2)));
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 34 + r2 * 18,
            height: 22 + r1 * 10,
            borderRadius: "70% 10% 70% 10%",
            background: i % 3 === 0 ? "#ffd6e0" : color,
            transform: `rotate(${spin}deg) scaleY(${0.35 + 0.65 * flip})`,
            opacity: Math.min(1, (1 - u) * 3),
            boxShadow: "0 2px 6px rgba(120,0,30,0.25)",
          }}
        />
      );
    })}
  </>
);

/* ------------------------------ stempel & VS ------------------------------ */

/** Teks kuas merah-emas yang "dibanting" masuk (2.2× → 1× dalam 0.12 dtk), lalu diam. */
export const DracinStamp: React.FC<{
  t: number;
  at: number;
  until: number;
  text: string;
  top: number;
  size?: number;
  tilt?: number;
}> = ({ t, at, until, text, top, size = 150, tilt = -5 }) => {
  if (t < at || t > until + 0.15) return null;
  const k = pr(t, at, 0.12, EASE.out);
  const out = 1 - pr(t, until, 0.15, EASE.in);
  const flash = 1 - pr(t, at, 0.2);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        display: "flex",
        justifyContent: "center",
        opacity: out,
        transform: `scale(${2.2 - 1.2 * k}) rotate(${tilt}deg)`,
      }}
    >
      <div
        style={{
          fontFamily: DRACIN_FONT,
          fontSize: size,
          color: DRACIN_RED,
          WebkitTextStroke: `6px ${DRACIN_GOLD}`,
          paintOrder: "stroke fill",
          textShadow: `0 0 ${30 * flash}px rgba(255,220,120,${0.9 * flash}), 0 10px 0 rgba(60,0,0,0.55)`,
          letterSpacing: 2,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** "VS" berkilat di antara dua pilihan komen: kilat zig-zag + huruf kuas pop. Taruh di antara dua tombol. */
export const DracinVs: React.FC<{ t: number; at: number; size?: number }> = ({
  t,
  at,
  size = 96,
}) => {
  if (t < at) return null;
  const k = pr(t, at, 0.14, EASE.back);
  const bolt = 1 - pr(t, at + 0.05, 0.3);
  return (
    <div
      style={{
        position: "relative",
        height: size * 1.15,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {bolt > 0 ? (
        <svg
          width={520}
          height={size * 1.6}
          style={{ position: "absolute", opacity: bolt }}
          viewBox="0 0 520 150"
        >
          <polyline
            points="0,75 90,40 150,95 230,30 300,110 370,45 440,90 520,60"
            fill="none"
            stroke="#fff6c2"
            strokeWidth={10}
            strokeLinejoin="miter"
          />
          <polyline
            points="0,75 90,40 150,95 230,30 300,110 370,45 440,90 520,60"
            fill="none"
            stroke={DRACIN_GOLD}
            strokeWidth={4}
          />
        </svg>
      ) : null}
      <div
        style={{
          fontFamily: DRACIN_FONT,
          fontSize: size,
          color: DRACIN_RED,
          WebkitTextStroke: `5px ${DRACIN_GOLD}`,
          paintOrder: "stroke fill",
          transform: `scale(${k}) rotate(-8deg)`,
          textShadow: "0 8px 0 rgba(60,0,0,0.5)",
        }}
      >
        VS
      </div>
    </div>
  );
};
