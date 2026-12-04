// Lapisan 2D "kenapa pas pilek makanan jadi hambar?" (microdrama 3 babak): kartu judul ala film, grade sinematik sepanjang
// drama, hujan, kilat petir di "HAMBAR!" & cliffhanger 2, BRAK!/SREEET~/ha... ha.../HATCHIII!/nyam~/???/srooot~, vignette
// slow-mo, freeze sepia + stempel di tiap cliffhanger, kartu nama, subtitle dialog per kalimat + suara d1–d14, musik per
// babak (piano tegang → vinyl scratch → komedi → hening petir → haru → scratch → komedi); panel kanan fakta 1 👃 vs 👅,
// fakta 2 lima rasa, fakta 3 jalur aroma ketutup ingus; tips kartu hangat ✓ / garam ✗; komen tim sambel vs tim kecap.
// Watermark tambahan (anti re-upload): handle kedua yang melompat tiap ganti shot.

import { Audio } from "@remotion/media";
import React from "react";
import { Sequence, staticFile, useVideoConfig } from "remotion";
import { HandleWatermark, WatermarkSpot } from "../brand/HandleWatermark";
import { hold, pr, wobble } from "../brand/short/anim";
import {
  CineContext,
  DracinLayer,
  FONT,
  Flash,
  InfoPanel,
  label,
  PANEL,
  PanelHero,
  PanelLine,
  PanelMeter,
  PopWord,
  Row,
  Scrim,
  Teams,
  useT,
  Vignette,
  WhipCuts,
  YELLOW,
} from "../brand/short/overlay";
import { VO_LEAD } from "../brand/voiceover";
import { EASE, sec } from "../lib/motion";
import { DracinStamp } from "../brand/Dracin";
import { BEATS, DRACIN, FREEZES } from "./beats";
import { biruScreen, bowlScreen, claspScreen, mertuaNoseScreen, mertuaScreen, slowAt, spoonScreen } from "./Scene3D";
import { DIALOG, DRAMA, END, S, SCENES } from "./script";
import { VO } from "./vo.generated";

const RED = "#ff4d5e";
const GREEN = "#7ef0c8";

/* ------------------------------ cold open ------------------------------ */

const dialogEnd = (d: (typeof DIALOG)[number]) => d.at + VO_LEAD + (VO[d.id]?.duration ?? 2) + 0.3;

/** potong subtitle panjang per kalimat/klausa; tiap potongan muncul saat kata pertamanya diucapkan */
const chunks = (d: (typeof DIALOG)[number]) => {
  const parts = d.text.split(/(?<=[.?!,:])\s+(?=\S)/);
  const merged: string[] = [];
  for (const p of parts) {
    const last = merged[merged.length - 1];
    if (last && last.length + p.length < 34) merged[merged.length - 1] = `${last} ${p}`;
    else merged.push(p);
  }
  const words = VO[d.id]?.words ?? [];
  let idx = 0;
  return merged.map((text) => {
    const w = words[Math.min(idx, Math.max(0, words.length - 1))];
    const at = d.at + VO_LEAD + (w && idx > 0 ? w.start : 0) - 0.05;
    idx += text.split(/\s+/).filter((x) => x && x !== "(bisik)").length;
    return { text, at };
  });
};

/** subtitle ala drama: putih tebal bergaris hitam, bawah tengah (bisikan: miring & lebih kecil) */
const Subtitles: React.FC = () => {
  const t = useT();
  const d = DIALOG.find((x) => t >= x.at + VO_LEAD - 0.05 && t < dialogEnd(x));
  // komen: kartu tim menggantikan subtitle
  if (!d || (d.id === "d14" && t >= BEATS.teamA - 0.1)) return null;
  const cs = chunks(d);
  const c = cs.reduce((m, x) => (t >= x.at ? x : m), cs[0]);
  const k = pr(t, c.at, 0.1) * (1 - pr(t, dialogEnd(d) - 0.1, 0.1, EASE.in));
  return (
    <div style={{ position: "absolute", left: 90, right: 140, top: 1270, textAlign: "center", opacity: k }}>
      <span
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: d.whisper ? 46 : 56,
          fontStyle: d.whisper ? "italic" : "normal",
          lineHeight: 1.2,
          color: d.who === "mertua" ? "#ffe9b0" : "#ffffff",
          textShadow: "0 0 6px #000, 0 3px 0 #000, 0 -2px 0 #000, 3px 0 0 #000, -3px 0 0 #000",
        }}
      >
        {c.text}
      </span>
    </div>
  );
};

/** kartu nama tokoh: geser masuk dari kiri, diam, keluar */
const NameCard: React.FC<{ at: number; until: number; name: string; sub: string }> = ({ at, until, name, sub }) => {
  const t = useT();
  if (t < at || t > until + 0.2) return null;
  const k = pr(t, at, 0.3, EASE.out) * (1 - pr(t, until, 0.2, EASE.in));
  return (
    <div style={{ position: "absolute", left: 80, top: 340, opacity: k, transform: `translateX(${(1 - k) * -60}px)` }}>
      <div style={{ ...label(52, YELLOW), letterSpacing: 2, textShadow: "0 3px 10px rgba(0,0,0,0.8)" }}>{name}</div>
      <div style={{ height: 4, width: 200 * k, background: YELLOW, margin: "8px 0" }} />
      <div style={{ ...label(32, "#ffffff"), fontWeight: 600, fontStyle: "italic", textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>{sub}</div>
    </div>
  );
};

/** satu potong musik latar: [a, b) detik, volume dasar; mengecil saat dialog, berhenti mendadak di `b` */
const Bgm: React.FC<{ src: string; a: number; b: number; vol: number; name: string; fadeIn?: number }> = ({ src, a, b, vol, name, fadeIn = 0.3 }) => {
  const { fps } = useVideoConfig();
  const duck = (s: number) => DIALOG.reduce((g, d) => Math.min(g, 1 - 0.45 * hold(s, d.at, dialogEnd(d) - 0.2, 0.15, 0.3)), 1);
  return (
    <Sequence from={sec(a, fps)} durationInFrames={sec(b - a + 0.05, fps)} layout="none" name={name}>
      <Audio
        src={staticFile(src)}
        volume={(f) => {
          const s = f / fps;
          return vol * pr(s, 0, fadeIn) * duck(s + a) * (1 - pr(s, b - a - 0.04, 0.06));
        }}
      />
    </Sequence>
  );
};

/** dialog d1–d14 + musik per babak */
const DramaAudio: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      {/* musik dibangkitkan PAS durasi tiap babak (scripts/make_bgm_pilek.py), tanpa loop: `a` harus sama dengan A[...] di sana */}
      <Bgm src="sfx/bgm/pilek-hook.wav" a={0} b={BEATS.scratch} vol={0.6} name="bgm hook (hambar → nangis)" fadeIn={0.4} />
      <Bgm src="sfx/bgm/pilek-tegang.wav" a={DRAMA.D4 - 0.1} b={S("p1")} vol={0.45} name="bgm tegang (ngeyel → freeze)" fadeIn={0.05} />
      <Bgm src="sfx/bgm/pilek-komedi.wav" a={S("p1") + 0.1} b={DRAMA.D9 - 0.05} vol={0.4} name="bgm komedi (ujian lidah)" fadeIn={0.05} />
      <Bgm src="sfx/bgm/pilek-cliff.wav" a={DRAMA.D9 - 0.05} b={S("p3")} vol={0.45} name="bgm cliffhanger (rasanya?!)" fadeIn={0.2} />
      <Bgm src="sfx/bgm/pilek-haru.wav" a={S("p3") + 0.1} b={BEATS.whisper - 0.05} vol={0.45} name="bgm haru (sop penebusan)" fadeIn={0.5} />
      <Bgm src="sfx/bgm/pilek-outro.wav" a={BEATS.slump + 0.2} b={END("komen")} vol={0.32} name="bgm outro (komen)" fadeIn={0.05} />
      {DIALOG.map((d) =>
        VO[d.id] ? (
          <Sequence key={d.id} from={sec(d.at + VO_LEAD, fps)} layout="none" name={`dialog ${d.id}`}>
            <Audio src={staticFile(VO[d.id]!.file)} volume={d.whisper ? 0.75 : 1} />
          </Sequence>
        ) : null,
      )}
    </>
  );
};

/** kartu judul pembuka (pertanyaan video) ala film: huruf berjarak lebar muncul berurutan, garis emas, lalu pudar */
const TitleCard: React.FC = () => {
  const t = useT();
  const end = DRAMA.INTRO + 0.05;
  if (t > end + 0.3) return null;
  const out = 1 - pr(t, end - 0.15, 0.3, EASE.in);
  const letters = "KENAPA PAS PILEK".split("");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: out }}>
      <div style={{ display: "inline-flex" }}>
        {letters.map((c, i) => {
          const k = pr(t, 0.1 + i * 0.04, 0.3, EASE.out);
          return (
            <span
              key={i}
              style={{
                ...label(84, "#ffe2a0"),
                display: "inline-block",
                width: c === " " ? 30 : undefined,
                letterSpacing: 4,
                opacity: k,
                transform: `translateY(${(1 - k) * 30}px)`,
                textShadow: "0 0 24px rgba(255,190,90,0.8), 0 4px 0 #5a1a10",
              }}
            >
              {c}
            </span>
          );
        })}
      </div>
      <div style={{ height: 4, width: 640 * pr(t, 0.45, 0.4, EASE.inOut), margin: "14px auto", background: "linear-gradient(90deg, transparent, #d9a441, transparent)" }} />
      <div style={{ ...label(54, "#ffffff"), opacity: pr(t, 0.6, 0.3) }}>makanan jadi hambar? 🤧</div>
    </div>
  );
};

/** hujan & guntur latar sepanjang cold open (loop) */
const RainAudio: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <Sequence durationInFrames={sec(END("tips"), fps)} layout="none" name="hujan">
      <Audio
        src={staticFile("sfx/rain.wav")}
        loop
        volume={(f) => {
          const s = f / fps;
          return 0.12 * pr(s, 0, 0.5) * (1 - pr(s, END("tips") - 0.4, 0.4));
        }}
      />
    </Sequence>
  );
};

/** saat slow-mo: tepi gelap + garis-garis tipis kecepatan */
const SlowMoLook: React.FC = () => {
  const t = useT();
  const k = slowAt(t);
  if (k <= 0.01) return null;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.65) 100%)",
        backdropFilter: `saturate(${1 - 0.35 * k}) contrast(${1 + 0.15 * k})`,
        opacity: k,
      }}
    />
  );
};

/** freeze-frame tiap cliffhanger: gambar membeku jadi sepia + vignette coklat */
const FreezeFrame: React.FC = () => {
  const t = useT();
  const f = FREEZES.find(([a, b]) => t >= a && t < b);
  if (!f) return null;
  const k = pr(t, f[0], 0.15);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, backdropFilter: `sepia(${0.85 * k}) contrast(${1 + 0.15 * k}) brightness(${1 - 0.05 * k})` }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(40,20,0,0.6) 100%)", opacity: k }} />
    </>
  );
};

/** stempel cliffhanger 2 (stempel 1 lewat DracinLayer) */
const Stamp2: React.FC = () => {
  const t = useT();
  return <DracinStamp t={t} at={BEATS.freeze2} until={S("p3") - 0.12} text="JENG JENG!!" size={130} top={1120} />;
};

/* ------------------------------ panel p1–p3 ------------------------------ */

const p1View = (t: number) => {
  const fill = pr(t, BEATS.nose, 0.8, EASE.out);
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW) }}>🍲 rasa makanan dari...</div>
      <PanelHero t={t} at={BEATS.nose - 0.1} icon="👃" top={110} size={140} rot={wobble(t, BEATS.nose, 10, 0.8, 18)} />
      <PanelMeter t={t} at={BEATS.nose} dur={0.8} top={330} from={0} to={0.8} color={GREEN} text="hidung: sebagian besar" />
      <PanelLine t={t} at={BEATS.tongue} top={470} icon="👅" text="lidah: sisanya" size={40} color={fill > 0.5 ? "#ffffff" : YELLOW} />
    </>
  );
};

const p2View = (t: number) => {
  const rise = pr(t, BEATS.aroma, 0.9, EASE.inOut);
  const blocked = t >= BEATS.block;
  const shake = blocked ? wobble(t, BEATS.block, 12, 0.7, 22) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 34, ...label(34, YELLOW) }}>jalur aroma ke 👃</div>
      <PanelHero t={t} at={BEATS.aroma - 0.1} icon="👃" top={90} size={100} />
      {/* aroma naik dari sop lewat belakang tenggorokan */}
      <div style={{ position: "absolute", left: 221, top: 210 + 190 * (1 - rise), width: 8, height: 190 * rise, borderRadius: 4, background: blocked ? RED : GREEN, boxShadow: `0 0 18px ${blocked ? RED : GREEN}` }} />
      {/* ingus menyumbat jalur */}
      <div style={{ position: "absolute", left: 180, top: 250, fontSize: 90, transform: `scale(${pr(t, BEATS.block, 0.3, EASE.back)}) rotate(${shake}deg)` }}>🦠</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontSize: 80, transform: `scale(${pr(t, BEATS.aroma - 0.2, 0.3, EASE.back)})` }}>🍲</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 505, textAlign: "center", ...label(30, GREEN), opacity: pr(t, BEATS.throat, 0.2) }}>〰️ lewat tenggorokan</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 565, textAlign: "center", ...label(34, RED), opacity: pr(t, BEATS.block + 0.1, 0.2) }}>ketutup ingus! ❌</div>
    </>
  );
};

const TASTES: [string, string][] = [
  ["🍬", "manis"],
  ["🧂", "asin"],
  ["🍋", "asam"],
  ["☕", "pahit"],
  ["🍖", "gurih"],
];

const p3View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW) }}>👅 lidah cuma kenal</div>
    {t < BEATS.tastes[0] && <PanelHero t={t} at={BEATS.five - 0.2} icon="👅" top={170} size={150} />}
    {TASTES.map(([icon, name], i) => (
      <PanelLine key={name} t={t} at={BEATS.tastes[i]} top={100 + i * 78} icon={icon} text={name} size={38} />
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", ...label(36, GREEN), transform: `scale(${pr(t, BEATS.rest, 0.3, EASE.back)})` }}>
      sisanya 👃 hidung
    </div>
  </>
);

/* ------------------------------ tips: hangat ✓, garam ✗ ------------------------------ */

const TipsCard: React.FC = () => {
  const t = useT();
  const from = BEATS.ginger - 0.2;
  const to = BEATS.sniff - 0.1;
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.25, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const cross = pr(t, BEATS.warm + 0.6, 0.25, EASE.out);
  return (
    <Row top={660} style={{ transform: `scale(${k})` }}>
      <div style={{ ...PANEL, display: "flex", flexDirection: "column", gap: 14, padding: "22px 34px" }}>
        <div style={{ ...label(44, GREEN) }}>🍲 hangat & wangi ✅</div>
        <div style={{ position: "relative", opacity: pr(t, BEATS.warm + 0.4, 0.2) }}>
          <span style={{ ...label(44, "#ffffff") }}>🧂 tambah garam lagi</span>
          <div style={{ position: "absolute", left: -6, top: "50%", height: 6, width: `${104 * cross}%`, background: RED, borderRadius: 3, transform: "rotate(-4deg)" }} />
        </div>
      </div>
    </Row>
  );
};

/* ------------------------------ watermark tambahan ------------------------------ */

/** pindah tiap ganti shot, di titik yang tidak dipakai watermark utama & subtitle */
const CUTS = [
  BEATS.taste - 0.05, BEATS.sip + 0.1, DRAMA.D1_END + 0.2, BEATS.salt + 1.1, DRAMA.D2_END + 0.1, BEATS.sneeze - 0.04, BEATS.scratch, DRAMA.D3_END + 0.1,
  S("p1"), BEATS.eat - 0.5, DRAMA.D6_END + 0.2, S("p2"), BEATS.rest - 0.1, DRAMA.D9 - 0.05,
  S("p3"), DRAMA.D10 + 0.6, S("tips"), BEATS.sniff - 0.1, DRAMA.D12_END + 0.1, BEATS.whisper - 0.1, BEATS.slump, S("komen"),
];
const SPOTS: WatermarkSpot[] = [
  { right: 150, top: 1160 },
  { right: 150, top: 640 },
  { left: 90, top: 1160 },
  { right: 150, top: 1160 },
  { left: 90, top: 640 },
  { right: 150, top: 640 },
];

const ExtraWatermarks: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <Sequence durationInFrames={sec(END("komen"), fps)} layout="none" name="watermark tambahan">
      <HandleWatermark cuts={CUTS} spots={SPOTS} pill={false} opacity={0.5} />
    </Sequence>
  );
};

/* ------------------------------ susunan ------------------------------ */

/** panel fakta di kanan (wajah biru di tengah-kiri pada shot penjelasan) */
const FACT_BOX = { left: 560, top: 640, h: 600 };

export const Overlay: React.FC = () => {
  const t = useT();
  const biru = biruScreen(t);
  const mertua = mertuaScreen(t);
  const nose = mertuaNoseScreen(t);
  const bowl = bowlScreen(t);
  const spoon = spoonScreen(t);
  const clasp = claspScreen(t);
  return (
    <>
      <Scrim tint="26,8,14" />
      <Vignette />
      <SlowMoLook />
      <FreezeFrame />
      <CineContext.Provider value>
        <DracinLayer dracin={DRACIN} hookEnd={S("p1")} komen={{ start: S("komen"), end: END("komen") }} asks={[{ start: S("p1"), end: END("tips") }]} />
      </CineContext.Provider>
      <Stamp2 />
      <DramaAudio />
      <RainAudio />
      <TitleCard />
      <NameCard at={BEATS.sip + 0.2} until={DRAMA.D1 + 0.1} name="IBU MERTUA" sub="lidah paling tajam se-kompleks" />
      <NameCard at={DRAMA.D1_END + 0.3} until={DRAMA.D2 + 0.4} name="SI BIRU" sub="menantu, chef bintang 5" />
      <Subtitles />
      {/* babak 1: cicip pelan → "HAMBAR!" (banting sendok + petir) */}
      <PopWord at={BEATS.sip - 0.05} until={BEATS.sip + 0.6} pos={{ x: mertua.x + 160, y: mertua.y - 200 }} text="sruuup~" size={84} color="#ffffff" rot={8} />
      <Flash at={BEATS.slam} color="#dfe6ff" amount={0.32} dur={0.22} />
      <Flash at={BEATS.slam + 0.2} color="#dfe6ff" amount={0.22} dur={0.28} />
      <PopWord at={BEATS.slam + 0.02} until={BEATS.slam + 0.6} pos={{ x: spoon.x, y: spoon.y - 160 }} text="BRAK!" size={130} color={YELLOW} burst="#ffffff" rot={-8} />
      <PopWord at={BEATS.salt + 0.1} until={BEATS.salt + 1.05} pos={{ x: bowl.x + 40, y: bowl.y - 280 }} text="SREEET~" size={92} color="#ffffff" burst="#e8f2ff" rot={-6} />
      <PopWord at={BEATS.cry + 0.2} until={DRAMA.D2_END} pos={{ x: biru.x - 120, y: biru.y - 190 }} text="😭" size={96} emoji />
      {BEATS.ha.map((at, i) => (
        <PopWord key={i} at={at} until={BEATS.sneeze - 0.02} pos={{ x: mertua.x + (i ? 120 : -60), y: mertua.y - 240 - i * 110 }} text={i ? "HA..." : "ha..."} size={80 + i * 30} color="#ffffff" rot={i ? 8 : -6} />
      ))}
      <Flash at={BEATS.sneeze} color="#ffffff" amount={0.3} dur={0.22} />
      <PopWord at={BEATS.sneeze + 0.02} until={BEATS.sneeze + 0.95} pos={{ x: nose.x - 120, y: nose.y - 250 }} text="HATCHIII!!" size={140} color={GREEN} burst="#e9f4ff" rot={-10} />
      <PopWord at={BEATS.sneeze + 0.25} until={BEATS.scratch} pos={{ x: biru.x + 60, y: biru.y - 210 }} text="💦" size={90} emoji />
      <PopWord at={BEATS.scratch + 0.1} until={DRAMA.D3_END} pos={{ x: biru.x + 170, y: biru.y - 200 }} text="😐" size={96} emoji />
      <PopWord at={BEATS.deny + 0.02} until={BEATS.deny + 0.55} pos={{ x: spoon.x, y: spoon.y - 160 }} text="BRAK!!" size={120} color={YELLOW} burst="#ffffff" rot={7} />
      <Flash at={BEATS.freeze} color="#ffffff" amount={0.6} dur={0.3} />
      {/* babak 2: permen → jepit hidung → nyam nyam → ??? → JDERR (cliffhanger) */}
      <PopWord at={BEATS.eat + 0.15} until={DRAMA.D6 - 0.1} pos={{ x: mertua.x - 150, y: mertua.y - 230 }} text="nyam~ nyam~" size={80} color="#ffffff" rot={-6} />
      <PopWord at={BEATS.paper} until={DRAMA.D6_END + 0.15} pos={{ x: mertua.x + 150, y: mertua.y - 240 }} text="???" size={130} color={YELLOW} rot={8} />
      <Flash at={BEATS.cliff} color="#dfe6ff" amount={0.32} dur={0.22} />
      <Flash at={BEATS.cliff + 0.2} color="#dfe6ff" amount={0.22} dur={0.28} />
      <PopWord at={BEATS.cliff + 0.02} until={BEATS.freeze2 + 0.4} pos={{ x: 300, y: 980 }} text="JDERR!" size={120} color="#ffffff" burst="#dfe6ff" rot={-10} />
      <Flash at={BEATS.freeze2} color="#ffffff" amount={0.6} dur={0.3} />
      {/* babak 3: sop jahe → srooot → ENAK! → pegangan tangan → bisikan → lemas */}
      <PopWord at={BEATS.serve2 + 0.3} until={BEATS.ginger - 0.25} pos={{ x: 330, y: 700 }} text="✨ sop jahe ✨" size={76} color={YELLOW} rot={-4} />
      <PopWord at={BEATS.sniff + 0.1} until={BEATS.sip2 - 0.1} pos={{ x: nose.x + 130, y: nose.y - 220 }} text="srooot~" size={96} color={GREEN} rot={8} />
      <PopWord at={BEATS.enak} until={DRAMA.D12_END + 0.2} pos={{ x: mertua.x - 120, y: mertua.y - 260 }} text="✨" size={120} emoji />
      <PopWord at={BEATS.hug + 0.3} until={BEATS.whisper - 0.15} pos={{ x: clasp.x, y: clasp.y - 220 }} text="💕" size={120} emoji />
      <PopWord at={BEATS.slump + 0.1} until={S("komen") - 0.05} pos={{ x: biru.x + 160, y: biru.y - 200 }} text="😩" size={100} emoji />
      {/* fakta (panel kanan) */}
      <InfoPanel from={BEATS.nose - 0.3} to={END("p1")} box={FACT_BOX} views={[{ from: S("p1"), render: p1View }]} />
      <InfoPanel from={BEATS.five - 0.3} to={BEATS.cliff - 0.4} box={FACT_BOX} views={[{ from: S("p2"), render: p3View }]} />
      <InfoPanel from={BEATS.aroma - 0.2} to={END("p3")} box={FACT_BOX} views={[{ from: S("p3"), render: p2View }]} />
      <Flash at={BEATS.block} color={RED} amount={0.2} dur={0.3} />
      <TipsCard />
      <Teams
        from={BEATS.teamA - 0.12}
        to={END("komen")}
        teams={[
          { label: "tim sambel 🌶️", at: BEATS.teamA },
          { label: "tim kecap 🍯", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <ExtraWatermarks />
      <WhipCuts scenes={SCENES} />
    </>
  );
};
