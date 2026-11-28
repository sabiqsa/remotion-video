// Varian pixel art dari closing @day.one.eight (eksperimen).
// Semua gerak dikuantisasi ke 12 langkah/detik (gaya sprite), rata tengah.
// Sejak 26 Nov 2026: CTA "like, komen, subscribe" — 3 tombol diketuk pas katanya diucapkan.
// Pakai durasi PIXEL_CLOSING_SHORT_SECONDS (2.9 dtk). Setelah ~2.2 dtk semuanya DIAM.

import { loadFont } from "@remotion/google-fonts/PixelifySans";
import { Audio } from "@remotion/media";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  cancelRender,
  continueRender,
  delayRender,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { stepped } from "../lib/motion";
import { BRAND_BG, BRAND_HANDLE, BRAND_LOGO, BRAND_YELLOW } from "./BrandClosing";

const { fontFamily: PIXEL_FONT } = loadFont("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

export const PIXEL_CLOSING_SECONDS = 4;
/**
 * Versi pendek (sejak 24 Nov 2026): 1 dtk diam di akhir dibuang. Tap selesai 2.8 dtk dan suara ajakan
 * selesai ±2.73 dtk, jadi isinya tetap utuh. Penutup lebih singkat = lebih sedikit orang swipe di logo,
 * sehingga rata-rata durasi tonton naik.
 */
export const PIXEL_CLOSING_SHORT_SECONDS = 2.9;
const STEPS = 12; // langkah per detik
const P = 8; // ukuran 1 "pixel" layar dalam px
const LOGO = 320;
const SHADOW = "#9C7F00";

/* ------------------------------ helpers ------------------------------ */

/** Index langkah sejak `start` detik (negatif = belum mulai). */
const stepSince = (T: number, start: number) => Math.floor((T - start) * STEPS + 1e-6);

/** Pop bergaya sprite: muncul kecil, kebesaran sedikit, lalu pas. */
const pop = (T: number, start: number) => {
  const i = stepSince(T, start);
  if (i < 0) return 0;
  return [0.5, 1.12, 1][i] ?? 1;
};

/** Kotak dengan sudut "bertangga" khas pixel art + bayangan keras di bawah. */
const pixelBox = (bg: string, shadow: string | null, depth = P) => ({
  background: bg,
  boxShadow: [
    `0 -${P}px 0 0 ${bg}`,
    `0 ${P}px 0 0 ${bg}`,
    `-${P}px 0 0 0 ${bg}`,
    `${P}px 0 0 0 ${bg}`,
    ...(shadow ? [`0 ${P + depth}px 0 0 ${shadow}`] : []),
  ].join(", "),
});

/* ------------------------------ sprites ------------------------------ */

export const HAND = [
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

const CHECK = ["......##", ".....##.", "##..##..", ".####...", "..##...."];

const ICON_LIKE = [
  ".##...##.",
  "####.####",
  "#########",
  "#########",
  ".#######.",
  "..#####..",
  "...###...",
  "....#....",
];
const ICON_KOMEN = [
  "#########",
  "#########",
  "##.#.#.##",
  "#########",
  "#########",
  ".##......",
  "##.......",
  "#........",
];
const ICON_SUB = [
  "....#....",
  "...###...",
  "..#####..",
  "..#####..",
  ".#######.",
  ".#######.",
  "#########",
  "...###...",
];

export const Sprite: React.FC<{ map: string[]; px: number; colors: Record<string, string> }> = ({
  map,
  px,
  colors,
}) => (
  <svg
    width={map[0].length * px}
    height={map.length * px}
    style={{ display: "block", shapeRendering: "crispEdges" }}
  >
    {map.flatMap((row, y) =>
      row.split("").map((c, x) =>
        colors[c] ? (
          <rect key={`${x}-${y}`} x={x * px} y={y * px} width={px} height={px} fill={colors[c]} />
        ) : null,
      ),
    )}
  </svg>
);

/** Kilau plus dari 5 kotak pixel. */
const PlusSparkle: React.FC<{ px: number; color: string }> = ({ px, color }) => (
  <Sprite map={[".#.", "###", ".#."]} px={px} colors={{ "#": color }} />
);

/* ------------------------------ logo pixel ------------------------------ */

/** Logo digambar ulang di grid N×N lalu diperbesar tanpa smoothing. */
const PixelLogo: React.FC<{ src: string; grid: number; size: number }> = ({ src, grid, size }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [handle] = useState(() => delayRender("Memuat logo pixel"));

  useEffect(() => {
    const i = new Image();
    i.onload = () => {
      setImg(i);
      continueRender(handle);
    };
    i.onerror = () => cancelRender(new Error(`Gagal memuat logo: ${src}`));
    i.src = src;
  }, [src, handle]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img || grid <= 0) return;
    const small = document.createElement("canvas");
    small.width = grid;
    small.height = grid;
    const sctx = small.getContext("2d");
    const ctx = canvas.getContext("2d");
    if (!sctx || !ctx) return;
    sctx.drawImage(img, 0, 0, grid, grid);
    // Alpha dibuat tegas (0/255) supaya tepinya kotak-kotak rapi.
    const data = sctx.getImageData(0, 0, grid, grid);
    for (let k = 3; k < data.data.length; k += 4) {
      data.data[k] = data.data[k] > 110 ? 255 : 0;
    }
    sctx.putImageData(data, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, size, size);
  }, [img, grid, size]);

  return <canvas ref={canvasRef} width={size} height={size} style={{ display: "block" }} />;
};

/* ------------------------------ komponen ------------------------------ */

const WORDMARK = ["day.", "one.", "eight"];
const SPARKLES = [
  { x: 0.44, y: 0.2, start: 0.6 },
  { x: 0.6, y: 0.25, start: 0.68 },
  { x: 0.54, y: 0.38, start: 0.76 },
];

/** Suara ajakan bawaan closing ("like, komen, subscribe ya!", 2.18 dtk). Versi lama: sfx/closing-vo-follow.wav. */
export const CLOSING_VOICE = "sfx/closing-vo.wav";

type Props = {
  /** false = tanpa efek suara klik. */
  sound?: boolean;
  /** false = tanpa suara ajakan; atau path lain di public/ untuk mengganti suaranya. */
  voice?: boolean | string;
  logoSrc?: string;
  ctaLabel?: string;
  accent?: string;
};

export const BrandClosingPixel: React.FC<Props> = ({
  sound = true,
  voice = true,
  logoSrc,
  ctaLabel = "jangan lupa like, komen & subscribe",
  accent = BRAND_YELLOW,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = stepped(frame, fps, STEPS) / fps; // waktu terkuantisasi (detik)

  // Logo: resolusi naik bertahap 4 -> 8 -> 16 -> 32 lalu berhenti.
  const grid = T < 0 ? 0 : T < 0.08 ? 4 : T < 0.16 ? 8 : T < 0.24 ? 16 : 32;

  // Wordmark diketik 2 huruf per langkah.
  const totalChars = WORDMARK.join("").length;
  const TYPE_AT = 0.25;
  const typed = Math.max(0, Math.min(totalChars, (stepSince(T, TYPE_AT) + 1) * 3));
  const typingDone = typed >= totalChars;
  const cursorOn = !typingDone && stepSince(T, TYPE_AT) >= 0 && Math.floor(T * 6) % 2 === 0;

  // Garis blok: 13 blok, muncul dari tengah 1 blok tiap sisi per langkah.
  const RULE_BLOCKS = 13;
  const RULE_AT = 0.5;
  const ruleHalf = Math.max(0, Math.min(6, stepSince(T, RULE_AT)));

  const labelOn = T >= 0.55;
  const labelShift = stepSince(T, 0.55) === 0 ? P : 0;
  const pillScale = pop(T, 0.6);

  // Suara mulai VOICE_AT; tiap tombol diketuk tepat saat katanya diucapkan
  // ("like" ±0.13, "komen" ±0.67, "subscribe" ±1.29 dtk di dalam klip).
  const VOICE_AT = 0.6;
  const TAPS = [0.83, 1.33, 1.92];
  const BTN_W = 230;
  const BTN_H = 150;
  const BTN_GAP = 36;
  const ROW_W = BTN_W * 3 + BTN_GAP * 2;
  const btnCx = (i: number) => BTN_W / 2 + i * (BTN_W + BTN_GAP);
  const btnScales = [0, 1, 2].map((i) => pop(T, 0.62 + i * 0.05));
  const done = TAPS.map((t) => T >= t + 1 / STEPS);
  const pressedAt = TAPS.map((t) => T >= t && T < t + 2 / STEPS);
  const releaseAt = (i: number) => TAPS[i] + 2 / STEPS;

  // Kursor tangan: masuk ke tombol 1, lompat ke tombol berikutnya setelah tiap tap, lalu keluar.
  const TIP: [number, number] = [24, 18];
  let handPos: [number, number] | null = null;
  const enter = stepSince(T, TAPS[0] - 3 / STEPS);
  const leave = stepSince(T, releaseAt(2));
  if (leave >= 0) {
    const ENTER_OUT: [number, number][] = [
      [80, 120],
      [200, 300],
    ];
    handPos = leave < 2 ? [btnCx(2) + ENTER_OUT[leave][0], BTN_H / 2 + ENTER_OUT[leave][1]] : null;
  } else if (enter >= 0) {
    const k = done.filter(Boolean).length; // tombol tujuan sekarang
    const target = Math.min(k, 2);
    const moving = k > 0 && k < 3 && stepSince(T, releaseAt(k - 1)) === 0;
    if (k === 0 && enter < 3) {
      const IN: [number, number][] = [
        [300, 260],
        [150, 120],
        TIP,
      ];
      handPos = [btnCx(0) + IN[enter][0], BTN_H / 2 + IN[enter][1]];
    } else if (moving) {
      handPos = [(btnCx(k - 1) + btnCx(k)) / 2 + TIP[0], BTN_H / 2 - 40];
    } else {
      handPos = [btnCx(target) + TIP[0], BTN_H / 2 + TIP[1]];
    }
  }
  const handDown = pressedAt.some(Boolean) ? 8 : 0;
  // Frame pertama saat visual tap muncul (mengikuti kuantisasi langkah).
  const tapFrame = (t: number) => Math.ceil((t * fps) / (fps / STEPS) - 1e-6) * (fps / STEPS);

  const BUTTONS = [
    { icon: ICON_LIKE, label: "like", doneLabel: "liked", doneIcon: "#E5342B" },
    { icon: ICON_KOMEN, label: "komen", doneLabel: "komen", doneIcon: BRAND_BG },
    { icon: ICON_SUB, label: "subscribe", doneLabel: "subscribed", doneIcon: BRAND_BG },
  ];

  const center: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  };

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND_BG, fontFamily: PIXEL_FONT }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, ...center }}>
        {/* logo */}
        <div style={{ position: "relative", width: LOGO, height: LOGO }}>
          {grid > 0 ? (
            <PixelLogo src={logoSrc ?? staticFile(BRAND_LOGO)} grid={grid} size={LOGO} />
          ) : null}
          {SPARKLES.map((sp, i) => {
            const k = stepSince(T, sp.start);
            // berkedip: nyala, mati, nyala, lalu hilang
            const on = k === 0 || k === 1 || k === 3;
            if (!on) return null;
            const px = k === 1 ? 10 : 8;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: sp.x * LOGO - 1.5 * px,
                  top: sp.y * LOGO - 1.5 * px,
                }}
              >
                <PlusSparkle px={px} color={i === 1 ? accent : "#ffffff"} />
              </div>
            );
          })}
        </div>

        {/* wordmark diketik */}
        <div style={{ marginTop: 44, ...center }}>
          {WORDMARK.map((w, i) => {
            const before = WORDMARK.slice(0, i).join("").length;
            const show = Math.max(0, Math.min(w.length, typed - before));
            const active = show < w.length && typed >= before;
            return (
              <div
                key={w}
                style={{
                  fontSize: 128,
                  fontWeight: 700,
                  lineHeight: 0.95,
                  color: accent,
                  whiteSpace: "pre",
                }}
              >
                <span style={{ position: "relative" }}>
                  {w.slice(0, show)}
                  {active && cursorOn ? (
                    <span
                      style={{
                        position: "absolute",
                        left: "100%",
                        bottom: 14,
                        width: 44,
                        height: 72,
                        background: accent,
                      }}
                    />
                  ) : null}
                </span>
                <span style={{ visibility: "hidden" }}>{w.slice(show)}</span>
              </div>
            );
          })}
        </div>

        {/* garis blok */}
        <div style={{ display: "flex", gap: 6, marginTop: 40, height: 16 }}>
          {new Array(RULE_BLOCKS).fill(0).map((_, i) => {
            const d = Math.abs(i - (RULE_BLOCKS - 1) / 2);
            const on = stepSince(T, RULE_AT) >= 0 && d <= ruleHalf;
            return (
              <div
                key={i}
                style={{ width: 34, height: 16, background: on ? accent : "transparent" }}
              />
            );
          })}
        </div>

        {/* label */}
        <div
          style={{
            marginTop: 44,
            fontSize: 44,
            fontWeight: 500,
            letterSpacing: 1,
            color: "#ffffff",
            visibility: labelOn ? "visible" : "hidden",
            transform: `translateY(${labelShift}px)`,
          }}
        >
          {ctaLabel}
        </div>

        {/* handle */}
        <div
          style={{
            marginTop: 30,
            padding: "14px 30px 10px",
            transform: `scale(${pillScale})`,
            ...pixelBox(accent, null),
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 700, color: BRAND_BG, letterSpacing: 0 }}>
            {BRAND_HANDLE}
          </div>
        </div>

        {/* tombol like / komen / subscribe + aksi */}
        <div style={{ position: "relative", marginTop: 52, width: ROW_W, height: BTN_H }}>
          {BUTTONS.map((btn, i) => {
            const on = done[i];
            const down = pressedAt[i];
            const burst = stepSince(T, TAPS[i] + 1 / STEPS);
            return (
              <React.Fragment key={btn.label}>
                <div
                  style={{
                    position: "absolute",
                    left: i * (BTN_W + BTN_GAP),
                    top: 0,
                    width: BTN_W,
                    height: BTN_H,
                    transform: `scale(${btnScales[i]}) translateY(${down ? 8 : 0}px)`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 14,
                    ...pixelBox(
                      on ? accent : "#FFFFFF",
                      down ? null : on ? SHADOW : "#8E8E93",
                      down ? 0 : P,
                    ),
                    color: BRAND_BG,
                    fontSize: 36,
                    fontWeight: 700,
                  }}
                >
                  <Sprite map={btn.icon} px={7} colors={{ "#": on ? btn.doneIcon : BRAND_BG }} />
                  <div style={{ display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
                    {on && i === 2 ? (
                      <div style={{ marginRight: 8 }}>
                        <Sprite map={CHECK} px={4} colors={{ "#": BRAND_BG }} />
                      </div>
                    ) : null}
                    {on ? btn.doneLabel : btn.label}
                  </div>
                </div>

                {/* kotak pixel memancar saat tap */}
                {burst >= 0 && burst < 4
                  ? new Array(8).fill(0).map((_, j) => {
                      const a = (j / 8) * Math.PI * 2;
                      const r = 60 + burst * 30;
                      const size = burst === 3 ? 8 : 14;
                      return (
                        <div
                          key={j}
                          style={{
                            position: "absolute",
                            left: btnCx(i) + Math.cos(a) * r * 1.5 - size / 2,
                            top: BTN_H / 2 + Math.sin(a) * r * 1.1 - size / 2,
                            width: size,
                            height: size,
                            background: j % 2 ? accent : "#ffffff",
                          }}
                        />
                      );
                    })
                  : null}
              </React.Fragment>
            );
          })}

          {/* kursor tangan pixel */}
          {handPos ? (
            <div
              style={{
                position: "absolute",
                left: handPos[0] - 4.5 * 7,
                top: handPos[1] + handDown,
              }}
            >
              <Sprite map={HAND} px={7} colors={{ "#": "#111111", W: "#ffffff" }} />
            </div>
          ) : null}
        </div>
      </div>

      {voice ? (
        <Sequence from={Math.round(VOICE_AT * fps)} name="suara ajakan" layout="none">
          <Audio src={staticFile(typeof voice === "string" ? voice : CLOSING_VOICE)} />
        </Sequence>
      ) : null}
      {sound
        ? TAPS.map((t, i) => (
            <Sequence key={i} from={tapFrame(t)} name={`sfx klik ${i + 1}`} layout="none">
              <Audio src={staticFile("sfx/click.wav")} volume={0.5} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};

/* ------------------------- closing cepat (1.5 dtk) ------------------------- */

/**
 * Closing cepat (sejak 28 Nov 2026, dipakai mulai video 9 minggu 4): tanpa logo terbentuk & ketikan nama.
 * Logo + pill @day.one.eight langsung tampil, 2 tombol (like + follow/subscribe) diketuk pas katanya
 * diucapkan, lalu selesai. Penonton yang swipe di outro lebih sedikit → % ditonton naik.
 */
export const PIXEL_CLOSING_QUICK_SECONDS = 1.5;

/** "follow" untuk TikTok / IG / FB, "subscribe" untuk YouTube. Render YouTube: --props='{"cta":"subscribe"}'. */
export type ClosingCta = "follow" | "subscribe";
export const DEFAULT_CTA: ClosingCta = "follow";

const ICON_FOLLOW = [
  "...###...",
  "...###...",
  "...###...",
  "#########",
  "#########",
  "...###...",
  "...###...",
  "...###...",
];

const QUICK: Record<ClosingCta, { voice: string; volume: number; taps: [number, number]; btn: { icon: string[]; label: string; doneLabel: string } }> = {
  // Waktu tap = VOICE_AT + awal kata di klip (diukur dari jeda hening: "like" ±0.13, "follow" ±0.54, "subscribe" ±0.67).
  follow: { voice: "vo/closing-quick/follow.wav", volume: 1, taps: [0.25, 0.67], btn: { icon: ICON_FOLLOW, label: "follow", doneLabel: "following" } },
  // volume 0.75: klip ini puncaknya −2 dBFS, bertumpuk klik → video −1.2 dBFS (batas −1.5)
  subscribe: { voice: "vo/closing-quick/subscribe.wav", volume: 0.75, taps: [0.25, 0.83], btn: { icon: ICON_SUB, label: "subscribe", doneLabel: "subscribed" } },
};

/** Semua file audio closing cepat (untuk prefetch). */
export const closingQuickAudio = (cta: ClosingCta) => [QUICK[cta].voice, "sfx/click.wav"];

export const BrandClosingQuick: React.FC<{ cta?: ClosingCta; accent?: string; logoSrc?: string }> = ({
  cta = DEFAULT_CTA,
  accent = BRAND_YELLOW,
  logoSrc,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = stepped(frame, fps, STEPS) / fps;
  const cfg = QUICK[cta] ?? QUICK.follow;

  const VOICE_AT = 0.1;
  const TAPS = cfg.taps;
  const BTN_W = 330;
  const BTN_H = 190;
  const BTN_GAP = 56;
  const ROW_W = BTN_W * 2 + BTN_GAP;
  const btnCx = (i: number) => BTN_W / 2 + i * (BTN_W + BTN_GAP);
  const btnScales = [0, 1].map((i) => pop(T, i / STEPS));
  const done = TAPS.map((t) => T >= t + 1 / STEPS);
  const pressedAt = TAPS.map((t) => T >= t && T < t + 2 / STEPS);
  const releaseAt = (i: number) => TAPS[i] + 2 / STEPS;
  const pillScale = pop(T, 0);

  // Kursor tangan: masuk ke tombol 1 (3 langkah), tap, lompat ke tombol 2, tap, keluar.
  const TIP: [number, number] = [118, 52]; // ujung jari di pojok kanan-bawah tombol, label tetap terbaca
  let handPos: [number, number] | null = null;
  const enter = stepSince(T, TAPS[0] - 3 / STEPS);
  const leave = stepSince(T, releaseAt(1));
  if (leave >= 0) {
    handPos = leave < 2 ? [btnCx(1) + [100, 240][leave], BTN_H / 2 + [140, 320][leave]] : null;
  } else if (enter >= 0) {
    const k = done.filter(Boolean).length;
    const moving = k === 1 && stepSince(T, releaseAt(0)) === 0;
    if (k === 0 && enter < 3) {
      const IN: [number, number][] = [[360, 300], [230, 170], TIP];
      handPos = [btnCx(0) + IN[enter][0], BTN_H / 2 + IN[enter][1]];
    } else if (moving) {
      handPos = [(btnCx(0) + btnCx(1)) / 2 + TIP[0], BTN_H / 2 - 50];
    } else {
      handPos = [btnCx(Math.min(k, 1)) + TIP[0], BTN_H / 2 + TIP[1]];
    }
  }
  const handDown = pressedAt.some(Boolean) ? 8 : 0;
  const tapFrame = (t: number) => Math.ceil((t * fps) / (fps / STEPS) - 1e-6) * (fps / STEPS);

  const BUTTONS = [
    { icon: ICON_LIKE, label: "like", doneLabel: "liked", doneIcon: "#E5342B", check: false },
    { ...cfg.btn, doneIcon: BRAND_BG, check: true },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND_BG, fontFamily: PIXEL_FONT }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 620,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <PixelLogo src={logoSrc ?? staticFile(BRAND_LOGO)} grid={32} size={240} />

        <div style={{ marginTop: 40, padding: "16px 34px 12px", transform: `scale(${pillScale})`, ...pixelBox(accent, null) }}>
          <div style={{ fontSize: 76, fontWeight: 700, color: BRAND_BG }}>{BRAND_HANDLE}</div>
        </div>

        <div style={{ position: "relative", marginTop: 80, width: ROW_W, height: BTN_H }}>
          {BUTTONS.map((btn, i) => {
            const on = done[i];
            const down = pressedAt[i];
            const burst = stepSince(T, TAPS[i] + 1 / STEPS);
            return (
              <React.Fragment key={btn.label}>
                <div
                  style={{
                    position: "absolute",
                    left: i * (BTN_W + BTN_GAP),
                    top: 0,
                    width: BTN_W,
                    height: BTN_H,
                    transform: `scale(${btnScales[i]}) translateY(${down ? 8 : 0}px)`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 16,
                    ...pixelBox(on ? accent : "#FFFFFF", down ? null : on ? SHADOW : "#8E8E93", down ? 0 : P),
                    color: BRAND_BG,
                    fontSize: 46,
                    fontWeight: 700,
                  }}
                >
                  <Sprite map={btn.icon} px={9} colors={{ "#": on ? btn.doneIcon : BRAND_BG }} />
                  <div style={{ display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
                    {on && btn.check ? (
                      <div style={{ marginRight: 10 }}>
                        <Sprite map={CHECK} px={5} colors={{ "#": BRAND_BG }} />
                      </div>
                    ) : null}
                    {on ? btn.doneLabel : btn.label}
                  </div>
                </div>
                {burst >= 0 && burst < 4
                  ? new Array(8).fill(0).map((_, j) => {
                      const a = (j / 8) * Math.PI * 2;
                      const r = 80 + burst * 34;
                      const size = burst === 3 ? 10 : 16;
                      return (
                        <div
                          key={j}
                          style={{
                            position: "absolute",
                            left: btnCx(i) + Math.cos(a) * r * 1.4 - size / 2,
                            top: BTN_H / 2 + Math.sin(a) * r * 1.1 - size / 2,
                            width: size,
                            height: size,
                            background: j % 2 ? accent : "#ffffff",
                          }}
                        />
                      );
                    })
                  : null}
              </React.Fragment>
            );
          })}
          {handPos ? (
            <div style={{ position: "absolute", left: handPos[0] - 4.5 * 8, top: handPos[1] + handDown }}>
              <Sprite map={HAND} px={8} colors={{ "#": "#111111", W: "#ffffff" }} />
            </div>
          ) : null}
        </div>
      </div>

      <Sequence from={Math.round(VOICE_AT * fps)} name={`suara ajakan (${cta})`} layout="none">
        <Audio src={staticFile(cfg.voice)} volume={cfg.volume} />
      </Sequence>
      {TAPS.map((t, i) => (
        <Sequence key={i} from={tapFrame(t)} name={`sfx klik ${i + 1}`} layout="none">
          <Audio src={staticFile("sfx/click.wav")} volume={0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
