// Format "warga bertanya" gaya dracin (sejak Des 2026): tokoh lain menyela dengan pertanyaan dramatis.
// - AskBubble: balon dialog putih di dekat kepala penanya; kata muncul tepat saat diucapkan (timestamp VO),
//   kata belum diucapkan tampil pucat (karaoke) → tidak ada balon kosong; ekor menunjuk ke arah kepala, pop masuk → diam → keluar cepat.
// - NameCard: kartu nama ala intro tokoh drama China (pita merah, nama emas huruf kuas + peran), slide
//   masuk dari samping dengan sentakan, diam, lalu keluar. Gerak terikat ketukan, tanpa loop idle.

import React from "react";
import { DRACIN_FONT, DRACIN_GOLD, DRACIN_RED } from "../Dracin";
import { VO_LEAD, VoClip } from "../voiceover";
import { FONT, INK } from "../WordText";
import { EASE } from "../../lib/motion";
import { pr, wobble } from "./anim";
import { useT } from "./overlay";

type Pt = { x: number; y: number };

/**
 * Balon dialog. `start` = awal scene (suara mulai di start + VO_LEAD); `head` = posisi kepala penanya di
 * layar (boleh bergerak mengikuti kamera). Balon diletakkan di `top`, ekor ditarik ke arah kepala.
 */
export const AskBubble: React.FC<{
  start: number;
  end: number;
  clip?: VoClip;
  text: string;
  head: (t: number) => Pt;
  top?: number;
  size?: number;
  color?: string;
}> = ({ start, end, clip, text, head, top = 330, size = 66, color = "#ffffff" }) => {
  const t = useT();
  if (t < start || t > end) return null;
  const k = pr(t, start + 0.02, 0.22, EASE.back) * (1 - pr(t, end - 0.15, 0.15, EASE.in));
  // kata dari naskah; waktu dari VO (fallback rata 0.22 dtk/kata)
  const words = text.split(/\s+/);
  const at = (i: number) => start + VO_LEAD + (clip?.words[i]?.start ?? i * 0.22) - 0.04;
  const h = head(t);
  const boxL = 80;
  const boxR = 1080 - 140;
  const cx = Math.min(boxR - 60, Math.max(boxL + 60, h.x));
  return (
    <div
      style={{
        position: "absolute",
        left: boxL,
        width: boxR - boxL,
        top,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${k})`,
        transformOrigin: `${cx - boxL}px 100%`,
      }}
    >
      <div
        style={{
          position: "relative",
          background: color,
          border: `6px solid ${INK}`,
          borderRadius: 44,
          padding: "26px 38px",
          boxShadow: "0 10px 0 rgba(0,0,0,0.3)",
          maxWidth: 820,
          textAlign: "center",
          rotate: `${wobble(t, start, 2.5, 0.5)}deg`,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.12, color: INK }}>
          {words.map((w, i) => {
            const u = pr(t, at(i), 0.16, EASE.back);
            return (
              // karaoke: kata yang belum diucapkan abu-abu pucat, berubah gelap + pop saat diucapkan
              <span key={i} style={{ display: "inline-block", marginRight: "0.28em", color: u > 0 ? INK : "#c4c4cf", transform: `scale(${u > 0 && u < 1 ? 1 + 0.12 * Math.sin(u * Math.PI) : 1})` }}>
                {w}
              </span>
            );
          })}
        </div>
      </div>
      {/* ekor balon menunjuk ke arah kepala penanya */}
      <svg width={boxR - boxL} height={70} style={{ marginTop: -7, overflow: "visible" }}>
        <polygon
          points={`${Math.min(boxR - boxL - 200, Math.max(200, cx - boxL)) - 34},0 ${Math.min(boxR - boxL - 200, Math.max(200, cx - boxL)) + 34},0 ${cx - boxL},64`}
          fill={color}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <rect x={Math.min(boxR - boxL - 200, Math.max(200, cx - boxL)) - 30} y={-4} width={60} height={10} fill={color} />
      </svg>
    </div>
  );
};

/** Kartu nama tokoh ala dracin: pita merah + nama emas (huruf kuas) + peran putih. */
export const NameCard: React.FC<{ at: number; until: number; name: string; role: string; side?: "left" | "right"; top?: number }> = ({
  at,
  until,
  name,
  role,
  side = "left",
  top = 1180,
}) => {
  const t = useT();
  if (t < at || t > until) return null;
  const inK = pr(t, at, 0.22, EASE.out);
  const outK = pr(t, until - 0.18, 0.18, EASE.in);
  const dir = side === "left" ? -1 : 1;
  // nama panjang (mis. "TUAN MUDA BEGADANG") mengecil supaya muat ±760px (huruf kuas ≈ 0.82em per karakter)
  const nameSize = Math.min(74, Math.floor(680 / (name.length * 0.82)));
  const x = dir * (1 - inK + outK) * 700;
  const jolt = t - at > 0.22 && t - at < 0.34 ? Math.sin(((t - at - 0.22) / 0.12) * Math.PI) * 10 : 0;
  // nama "dikuaskan": terbuka dari kiri ke kanan seperti sapuan tinta, lalu segel merah dibanting di ujungnya
  const ink = pr(t, at + 0.12, 0.3, EASE.inOut);
  const seal = pr(t, at + 0.42, 0.12, EASE.out);
  return (
    <div
      style={{
        position: "absolute",
        top,
        [side]: 0,
        transform: `translateX(${x + jolt * -dir}px) skewX(${-8 * dir}deg)`,
        background: `linear-gradient(${side === "left" ? 90 : 270}deg, ${DRACIN_RED} 0%, ${DRACIN_RED} 75%, rgba(200,16,46,0) 100%)`,
        padding: side === "left" ? "18px 120px 20px 80px" : "18px 140px 20px 120px",
        borderTop: `4px solid ${DRACIN_GOLD}`,
        borderBottom: `4px solid ${DRACIN_GOLD}`,
        textAlign: side,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18, flexDirection: side === "left" ? "row" : "row-reverse" }}>
        <div
          style={{
            fontFamily: DRACIN_FONT,
            fontSize: nameSize,
            color: DRACIN_GOLD,
            lineHeight: 1,
            WebkitTextStroke: "3px #4a0710",
            paintOrder: "stroke",
            whiteSpace: "nowrap",
            clipPath: side === "left" ? `inset(-20px ${(1 - ink) * 100}% -20px -20px)` : `inset(-20px -20px -20px ${(1 - ink) * 100}%)`,
          }}
        >
          {name}
        </div>
        {seal > 0 && (
          // segel/cap merah persegi berisi huruf awal nama
          <div
            style={{
              width: 64,
              height: 64,
              flexShrink: 0,
              background: "#fff4dc",
              border: `5px solid ${DRACIN_RED}`,
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: DRACIN_FONT,
              fontSize: 40,
              color: DRACIN_RED,
              transform: `scale(${1.8 - 0.8 * seal}) rotate(${-10 * dir}deg)`,
              opacity: seal,
              boxShadow: "0 4px 0 rgba(60,0,0,0.4)",
            }}
          >
            {name.trim()[0]}
          </div>
        )}
      </div>
      <div style={{ height: 3, margin: "10px 0 6px", background: `linear-gradient(${side === "left" ? 90 : 270}deg, ${DRACIN_GOLD}, rgba(245,197,66,0))`, width: `${ink * 100}%`, marginLeft: side === "left" ? 0 : "auto" }} />
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: "#fff4dc", whiteSpace: "nowrap", opacity: pr(t, at + 0.3, 0.2) }}>{role}</div>
    </div>
  );
};
