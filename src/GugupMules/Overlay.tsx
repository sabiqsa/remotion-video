// Lapisan 2D "kenapa gugup bikin mules?": kartu judul pertanyaan ala film, letterbox sinematik + grade teal-oranye (CineContext),
// hujan, kilat petir, BRAK!/BYURR!/!!!/BRAKK!, vignette slow-mo, freeze-frame sepia, kartu nama tokoh, subtitle dialog + suara d1–d3, musik piano drama
// (berhenti mendadak di vinyl scratch), KRUUUK di perut, 💦/💨 saat kabur; panel kiri p1 🚨 lawan/kabur,
// p2 darah perut → otot, p3 otak ⇄ usus lewat saraf; tips kartu napas 4-4; komen tim mules vs tim keringetan.

import { Audio } from "@remotion/media";
import React from "react";
import { Sequence, staticFile, useVideoConfig } from "remotion";
import { hold, pr, punch, wobble } from "../brand/short/anim";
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
import { BEATS, DRACIN } from "./beats";
import { bellyScreen, biruScreen, neckScreen, nyonyaScreen, slowAt, tableScreen } from "./Scene3D";
import { DIALOG, DRAMA, END, S, SCENES } from "./script";
import { VO } from "./vo.generated";

const RED = "#ff4d5e";
const PINK = "#ffb3c1";

/* ------------------------------ cold open ------------------------------ */

const dialogEnd = (d: (typeof DIALOG)[number]) => d.at + VO_LEAD + (VO[d.id]?.duration ?? 2) + 0.3;

/** subtitle ala drama: putih tebal bergaris hitam, bawah tengah */
const Subtitles: React.FC = () => {
  const t = useT();
  const d = DIALOG.find((x) => t >= x.at + VO_LEAD - 0.05 && t < dialogEnd(x));
  if (!d) return null;
  const k = pr(t, d.at + VO_LEAD - 0.05, 0.12) * (1 - pr(t, dialogEnd(d) - 0.1, 0.1, EASE.in));
  return (
    <div style={{ position: "absolute", left: 90, right: 140, top: 1270, textAlign: "center", opacity: k }}>
      <span
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 56,
          lineHeight: 1.2,
          color: d.who === "nyonya" ? "#ffe9b0" : "#ffffff",
          textShadow: "0 0 6px #000, 0 3px 0 #000, 0 -2px 0 #000, 3px 0 0 #000, -3px 0 0 #000",
        }}
      >
        {d.text}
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

/** dialog d1–d3 + musik piano drama (mengecil saat dialog, berhenti mendadak di vinyl scratch) */
const DramaAudio: React.FC = () => {
  const { fps } = useVideoConfig();
  const stop = BEATS.scratch;
  const duck = (s: number) => DIALOG.reduce((g, d) => Math.min(g, 1 - 0.45 * hold(s, d.at, dialogEnd(d) - 0.2, 0.15, 0.3)), 1);
  return (
    <>
      <Sequence durationInFrames={sec(stop + 0.05, fps)} layout="none" name="bgm piano drama">
        <Audio
          src={staticFile("sfx/bgm/drama-piano.wav")}
          volume={(f) => {
            const s = f / fps;
            return 0.6 * pr(s, 0, 0.4) * duck(s) * (1 - pr(s, stop - 0.04, 0.06));
          }}
        />
      </Sequence>
      {DIALOG.map((d) =>
        VO[d.id] ? (
          <Sequence key={d.id} from={sec(d.at + VO_LEAD, fps)} layout="none" name={`dialog ${d.id}`}>
            <Audio src={staticFile(VO[d.id]!.file)} />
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
  const letters = "KENAPA GUGUP".split("");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: out }}>
      <div style={{ display: "inline-flex" }}>
        {letters.map((c, i) => {
          const k = pr(t, 0.1 + i * 0.04, 0.3, EASE.out);
          return (
            <span
              key={i}
              style={{
                ...label(104, "#ffe2a0"),
                display: "inline-block",
                width: c === " " ? 40 : undefined,
                letterSpacing: 6,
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
      <div style={{ ...label(54, "#ffffff"), opacity: pr(t, 0.6, 0.3) }}>malah bikin mules? 😰</div>
    </div>
  );
};

/** hujan & guntur latar sepanjang cold open (loop) */
const RainAudio: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <Sequence durationInFrames={sec(S("p1"), fps)} layout="none" name="hujan">
      <Audio
        src={staticFile("sfx/rain.wav")}
        loop
        volume={(f) => {
          const s = f / fps;
          return 0.12 * pr(s, 0, 0.5) * (1 - pr(s, S("p1") - 0.4, 0.4));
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

/** freeze-frame: gambar membeku jadi sepia + bintik film + kilat putih */
const FreezeFrame: React.FC = () => {
  const t = useT();
  const a = BEATS.freeze;
  const b = S("p1");
  if (t < a || t >= b) return null;
  const k = pr(t, a, 0.15);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, backdropFilter: `sepia(${0.85 * k}) contrast(${1 + 0.15 * k}) brightness(${1 - 0.05 * k})` }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(40,20,0,0.6) 100%)", opacity: k }} />
    </>
  );
};

/** letterbox tipis di adegan fakta (menjaga nuansa film) */
const ThinBars: React.FC = () => {
  const t = useT();
  const a = S("p1");
  const b = END("tips");
  if (t < a || t > b) return null;
  const h = 56 * pr(t, a, 0.35, EASE.out) * (1 - pr(t, b - 0.3, 0.3, EASE.in));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h, background: "#000" }} />
    </>
  );
};

/* ------------------------------ panel p1–p3 ------------------------------ */

const p1View = (t: number) => (
  <>
    <div style={{ position: "absolute", left: 30, top: 34, ...label(36, YELLOW) }}>🧠 otak lagi gugup</div>
    <PanelHero t={t} at={BEATS.alarm} icon="🚨" top={110} size={140} rot={wobble(t, BEATS.alarm, 10, 0.8, 18)} />
    <PanelLine t={t} at={BEATS.fight} top={330} icon="🥊" text="lawan" size={44} color={RED} />
    <PanelLine t={t} at={BEATS.flee} top={460} icon="🏃" text="atau kabur" size={44} />
  </>
);

const p2View = (t: number) => {
  const flow = pr(t, BEATS.muscle - 0.4, 0.6, EASE.inOut);
  return (
    <>
      <PanelLine t={t} at={BEATS.blood} top={40} icon="🩸" text="darah dialihkan" size={36} color={PINK} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 190, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <span style={{ fontSize: 92, opacity: 1 - flow * 0.55 }}>🍽️</span>
        <span style={{ ...label(64, RED), transform: `translateX(${flow * 16}px) scale(${pr(t, BEATS.blood + 0.2, 0.25, EASE.back)})`, display: "inline-block" }}>→</span>
        <span style={{ fontSize: 92, display: "inline-block", transform: `scale(${0.7 + 0.3 * flow + punch(t, BEATS.muscle, 0.35) * 0.25})` }}>💪</span>
      </div>
      <PanelMeter t={t} at={BEATS.muscle} dur={0.6} top={350} from={0.85} to={0.2} color={RED} text="darah di perut" />
      <PanelLine t={t} at={BEATS.mess} top={490} icon="🌀" text="perut kacau" size={38} color={YELLOW} />
    </>
  );
};

const p3View = (t: number) => {
  const line = pr(t, BEATS.nerve - 0.1, 0.5, EASE.inOut);
  const shake = t >= BEATS.panic ? wobble(t, BEATS.panic, 14, 0.7, 22) : 0;
  return (
    <>
      <PanelHero t={t} at={S("p3") + 0.15} icon="🧠" top={30} size={120} />
      {/* saraf: garis kuning menyambung otak ↓ usus */}
      <div style={{ position: "absolute", left: 221, top: 190, width: 8, height: 230 * line, borderRadius: 4, background: YELLOW, boxShadow: `0 0 18px ${YELLOW}` }} />
      <div style={{ position: "absolute", left: 250, top: 270, ...label(32, YELLOW), opacity: pr(t, BEATS.nerve, 0.2) }}>⚡ saraf</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontSize: 120, transform: `scale(${pr(t, BEATS.nerve + 0.3, 0.3, EASE.back)}) rotate(${shake}deg)` }}>🌀</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", ...label(34, RED), opacity: pr(t, BEATS.panic, 0.2) }}>usus ikut panik!</div>
    </>
  );
};

/* ------------------------------ tips: napas 4-4 ------------------------------ */

const BreathCard: React.FC = () => {
  const t = useT();
  const from = BEATS.inhale - 0.3;
  const to = END("tips");
  if (t < from || t > to) return null;
  const k = pr(t, from, 0.25, EASE.back) * (1 - pr(t, to - 0.15, 0.15, EASE.in));
  const grow = Math.min(pr(t, BEATS.inhale - 0.1, 0.9, EASE.inOut), 1 - pr(t, BEATS.exhale - 0.1, 1.0, EASE.inOut));
  const out = t >= BEATS.exhale - 0.1;
  return (
    <Row top={720} style={{ transform: `scale(${k})` }}>
      <div style={{ ...PANEL, display: "flex", alignItems: "center", gap: 26, padding: "20px 32px" }}>
        <div style={{ width: 120, height: 120, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 120 * (0.45 + 0.55 * grow), height: 120 * (0.45 + 0.55 * grow), borderRadius: 999, background: "rgba(126,240,200,0.35)", border: "4px solid #7ef0c8" }} />
        </div>
        <div>
          <div style={{ ...label(40, out ? "#ffffff" : "#7ef0c8") }}>tarik 4 dtk 👃</div>
          <div style={{ ...label(40, out ? "#7ef0c8" : "#ffffff"), opacity: 0.4 + 0.6 * pr(t, BEATS.exhale - 0.1, 0.2) }}>buang 4 dtk 😮‍💨</div>
        </div>
      </div>
    </Row>
  );
};

/* ------------------------------ susunan ------------------------------ */

export const Overlay: React.FC = () => {
  const t = useT();
  const belly = bellyScreen(t);
  const biru = biruScreen(t);
  const nyonya = nyonyaScreen(t);
  const table = tableScreen(t);
  const neck = neckScreen(t);
  const runSpot = bellyScreen(BEATS.run);
  return (
    <>
      <Scrim tint="26,8,14" />
      <Vignette />
      <SlowMoLook />
      <FreezeFrame />
      <CineContext.Provider value>
        <DracinLayer dracin={DRACIN} hookEnd={S("p1")} komen={{ start: S("komen"), end: END("komen") }} />
      </CineContext.Provider>
      <ThinBars />
      <DramaAudio />
      <RainAudio />
      <TitleCard />
      <NameCard at={DRAMA.D1 + 0.75} until={DRAMA.D1_END + 0.2} name="NYONYA BESAR" sub="ibu sang pacar" />
      <NameCard at={DRAMA.D1_END + 0.35} until={BEATS.splash - 0.45} name="SI BIRU" sub="pacar anaknya" />
      <Subtitles />
      {/* gebrak meja → petir → siram */}
      <Flash at={BEATS.slam} color="#ffffff" amount={0.25} dur={0.2} />
      <PopWord at={BEATS.slam + 0.02} until={BEATS.slam + 0.55} pos={{ x: table.x, y: table.y - 140 }} text="BRAK!" size={130} color={YELLOW} burst="#e87a86" rot={-8} />
      <Flash at={BEATS.leave} color="#dfe6ff" amount={0.32} dur={0.22} />
      <Flash at={BEATS.leave + 0.2} color="#dfe6ff" amount={0.22} dur={0.28} />
      <Flash at={BEATS.splash} color="#bfe4ff" amount={0.14} dur={0.25} />
      <PopWord at={BEATS.splash + 0.02} until={BEATS.splash + 0.9} pos={{ x: biru.x + 60, y: biru.y - 200 }} text="BYURR!" size={130} color="#7fd0ff" burst="#a8dcff" rot={8} />
      {/* KRUUUK di perut → tiga potongan nyonya → keringat → kabur → pintu → mutiara */}
      <Flash at={BEATS.growl} color="#ffffff" amount={0.25} dur={0.2} />
      <PopWord at={BEATS.growl + 0.02} until={BEATS.triple[0] - 0.02} pos={{ x: belly.x + 40, y: belly.y - 40 }} text="KRUUUK~" size={116} color={YELLOW} burst={PINK} rot={-6} />
      {BEATS.triple.map((at, i) => (
        <PopWord key={i} at={at + 0.02} until={at + 0.27} pos={{ x: nyonya.x + (i % 2 ? -220 : 220), y: nyonya.y - 230 }} text={"!".repeat(i + 1)} size={140 + i * 30} color={RED} rot={i % 2 ? 10 : -10} />
      ))}
      <PopWord at={DRAMA.D3 + 0.1} until={BEATS.run} pos={{ x: biru.x + 150, y: biru.y - 170 }} text="💦" size={90} emoji />
      <PopWord at={BEATS.run + 0.1} until={BEATS.freeze - 0.05} pos={{ x: runSpot.x - 80, y: runSpot.y }} text="💨" size={130} emoji />
      <Flash at={BEATS.run} color="#ffffff" amount={0.3} dur={0.25} />
      <PopWord at={BEATS.door} until={BEATS.door + 0.5} pos={{ x: 200, y: 900 }} text="BRAKK!" size={110} color="#ffffff" rot={-14} />
      <PopWord at={BEATS.pearls + 0.02} until={BEATS.freeze + 0.6} pos={{ x: neck.x + 120, y: neck.y - 120 }} text="TAS!" size={96} color="#fbf7ee" burst="#fbf7ee" rot={10} />
      <Flash at={BEATS.freeze} color="#ffffff" amount={0.6} dur={0.3} />
      {/* fakta */}
      <InfoPanel
        from={S("p1") + 0.15}
        to={END("p3")}
        views={[
          { from: S("p1"), render: p1View },
          { from: S("p2"), render: p2View },
          { from: S("p3"), render: p3View },
        ]}
      />
      <Flash at={BEATS.alarm} color={RED} amount={0.22} dur={0.3} />
      <PopWord at={BEATS.panic} until={END("p3") - 0.2} pos={{ x: biru.x + 170, y: biru.y - 150 }} text="💦" size={84} emoji />
      <BreathCard />
      <Teams
        from={S("komen") + 0.25}
        to={END("komen")}
        teams={[
          { label: "tim mules 😰", at: BEATS.teamA },
          { label: "tim keringetan 💦", at: BEATS.teamB },
        ]}
        vsAt={DRACIN.vs}
      />
      <WhipCuts scenes={SCENES} />
    </>
  );
};
