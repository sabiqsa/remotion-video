// Lapisan 2D "Istana Tubuh": grade sinematik + letterbox sepanjang video, balon dialog karaoke per kalimat
// (ekor menunjuk ke kepala pembicara), kartu nama tiap tokoh saat pertama bicara, kartu judul, dan efek per adegan
// (gas napas naga, uap muka tomat, ADUHHH!, rewind VHS, senja, BRUK!, layar bersambung).

import React from "react";
import { DRACIN_FONT, DRACIN_GOLD, DracinLook, DracinPetals, DracinStamp, LightSweep } from "../brand/Dracin";
import { AskBubble, NameCard } from "../brand/short/ask";
import { hold, pr } from "../brand/short/anim";
import { Flash, FONT, useT } from "../brand/short/overlay";
import { EASE } from "../lib/motion";
import { ActorId, CAST } from "./cast";
import { duskAt, LAND, lightningAt, sceneTime, slowAt } from "./Scene3D";
import { BABAK, clipOf, CONTENT_SECONDS, E, LINES, T } from "./script";
import { faceOf, toScreen } from "./stage";

/** potongan antar-pembicara yang diberi whip pan (blur gerak + garis kecepatan) */
export const WHIP = ["l03", "l05", "l13", "l18", "l19", "l22", "l31", "l33"];

/** titik di atas kepala pembicara (layar), mengikuti waktu cerita */
const headScreen = (who: ActorId) => (t: number) => {
  const st = sceneTime(t);
  const f = faceOf(who, st);
  return toScreen(st, [f[0], f[1] + 0.55, f[2]]);
};
const mouthScreen = (who: ActorId, t: number) => {
  const st = sceneTime(t);
  const f = faceOf(who, st);
  return toScreen(st, [f[0], f[1] - 0.25, f[2]]);
};

/** kalimat tanpa balon (diganti stempel besar) */
const NO_BUBBLE = new Set(["l25", "l28", "l45"]);
const BUBBLE_COLOR: Partial<Record<ActorId, string>> = { kaisar: "#ffe9a8", kasim: "#efe4ff" };

/** awan gas hijau dari mulut selir napas naga, menyembur ke arah si biru */
const Gas: React.FC<{ t: number; at: number; dur: number; big?: boolean }> = ({ t, at, dur, big }) => {
  if (t < at || t > at + dur + 0.4) return null;
  const m = mouthScreen("naga", t);
  const out = 1 - pr(t, at + dur, 0.4, EASE.in);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "rgba(90,200,60,0.35)", mixBlendMode: "multiply", opacity: hold(t, at + 0.1, at + dur, 0.2, 0.4) * (big ? 1 : 0.6) }} />
      {new Array(big ? 16 : 10).fill(0).map((_, i) => {
        const r1 = ((i * 37) % 23) / 23;
        const k = pr(t, at + i * 0.04, 0.7 + r1 * 0.3, EASE.out);
        if (k <= 0) return null;
        const reach = (big ? 1100 : 650) * k;
        const x = m.x - reach * (0.6 + r1 * 0.5);
        const y = m.y + (r1 - 0.5) * (big ? 700 : 380) * k - 40;
        const size = (big ? 260 : 160) * (0.4 + k) * (0.7 + r1 * 0.6);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - size / 2,
              top: y - size / 2,
              width: size,
              height: size,
              borderRadius: "50%",
              background: "radial-gradient(circle at 40% 40%, rgba(190,255,120,0.95), rgba(80,170,40,0.75) 60%, rgba(60,130,30,0) 72%)",
              opacity: out * (1 - k * 0.35),
            }}
          />
        );
      })}
    </>
  );
};

/** uap putih mengepul dari kepala nona tomat (3 kepulan bertahap) */
const Steam: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at || t > at + 1.6) return null;
  const h = headScreen("tomat")(t);
  return (
    <>
      {[0, 0.18, 0.36, 0.5, 0.64].map((d, i) => {
        const k = pr(t, at + d, 0.9, EASE.out);
        if (k <= 0 || k >= 1) return null;
        const size = 120 + k * 140;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: h.x + (i % 2 ? 60 : -60) * (0.5 + k) - size / 2,
              top: h.y - 40 - k * 260 - size / 2,
              width: size,
              height: size,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,255,255,0.95), rgba(255,255,255,0) 70%)",
              opacity: 1 - k,
            }}
          />
        );
      })}
    </>
  );
};

/** VHS rewind: garis scan, geser warna, label ◀◀ */
const Rewind: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  if (t < a || t > b) return null;
  const k = hold(t, a, b, 0.06, 0.1);
  const band = ((t - a) * 1900) % 1920;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: k }}>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 3px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 7px)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(255,0,80,0.16), rgba(0,200,255,0.16))", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1920 - band, height: 90, background: "rgba(255,255,255,0.22)", filter: "blur(6px)" }} />
      <div style={{ position: "absolute", left: 110, top: 220, fontFamily: "monospace", fontWeight: 900, fontSize: 64, color: "#fff", textShadow: "4px 0 #ff2d6f, -4px 0 #2de1ff" }}>◀◀ REWIND</div>
    </div>
  );
};

/** huruf "z" mengambang satu per satu dari kepala kaisar (diskret, berhenti sendiri) */
const Zzz: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const h = headScreen("kaisar")(t);
  return (
    <>
      {[0, 0.35, 0.7].map((d, i) => {
        const k = pr(t, at + d, 0.8, EASE.out);
        if (k <= 0 || t > T("l45")) return null;
        return (
          <div key={i} style={{ position: "absolute", left: h.x + 60 + i * 50 + k * 30, top: h.y - 60 - i * 60 - k * 40, fontFamily: FONT, fontWeight: 900, fontSize: 70 + i * 16, color: "#fff", WebkitTextStroke: "4px #1b1b22", paintOrder: "stroke", opacity: Math.min(1, k * 3) }}>
            z
          </div>
        );
      })}
    </>
  );
};

/** bintang pusing berputar SEKALI di atas kepala yang pingsan */
const Dizzy: React.FC<{ t: number; at: number; until: number; who: ActorId }> = ({ t, at, until, who }) => {
  if (t < at || t > until) return null;
  const h = headScreen(who)(t);
  const k = pr(t, at, 1.2, EASE.out);
  return (
    <>
      {[0, 1, 2].map((i) => {
        const a = k * Math.PI * 2 + (i * Math.PI * 2) / 3;
        return (
          <div key={i} style={{ position: "absolute", left: h.x + Math.cos(a) * 110 - 30, top: h.y + Math.sin(a) * 34 - 30, fontSize: 60, opacity: hold(t, at, until, 0.2, 0.2) }}>
            ⭐
          </div>
        );
      })}
    </>
  );
};

/** kartu judul seri */
const TitleCard: React.FC<{ t: number; at: number; until: number }> = ({ t, at, until }) => {
  if (t < at || t > until + 0.2) return null;
  const sub = pr(t, at + 0.55, 0.35, EASE.out);
  const out = 1 - pr(t, until - 0.1, 0.25, EASE.in);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0.15), rgba(0,0,0,0.65))" }} />
      <DracinStamp t={t} at={at + 0.1} until={until} text="ISTANA TUBUH" top={690} size={86} tilt={-3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", opacity: sub, transform: `translateY(${(1 - sub) * 30}px)` }}>
        <div style={{ display: "inline-block", fontFamily: DRACIN_FONT, fontSize: 64, color: "#fff4dc", WebkitTextStroke: "3px #4a0710", paintOrder: "stroke", padding: "6px 34px", borderTop: `4px solid ${DRACIN_GOLD}`, borderBottom: `4px solid ${DRACIN_GOLD}`, background: "rgba(200,16,46,0.85)" }}>
          eps. 1 · tabib dadakan
        </div>
      </div>
    </div>
  );
};

/** layar bersambung: gelap, stempel BERSAMBUNG, judul eps berikutnya, ajakan ke short */
const ToBeContinued: React.FC<{ t: number; at: number; until: number }> = ({ t, at, until }) => {
  if (t < at) return null;
  const dim = pr(t, at, 0.3);
  const next = pr(t, at + 0.6, 0.35, EASE.out);
  const cta = pr(t, at + 1.2, 0.35, EASE.back);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,4,4,0.62)", opacity: dim, filter: "sepia(1)" }} />
      <DracinStamp t={t} at={at + 0.1} until={until + 1} text="BERSAMBUNG..." top={620} size={92} tilt={-4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", opacity: next }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#fff4dc", marginBottom: 10 }}>minggu depan:</div>
        <div style={{ display: "inline-block", fontFamily: DRACIN_FONT, fontSize: 48, color: DRACIN_GOLD, WebkitTextStroke: "3px #4a0710", paintOrder: "stroke" }}>eps. 2 · kutukan telinga ngiiing</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", transform: `scale(${cta})` }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#1b1b22", background: "#FFD400", borderRadius: 999, padding: "16px 34px" }}>fakta lengkapnya ada di short kami 👆</div>
      </div>
    </div>
  );
};

/** teks narator ala film: diketik per huruf, lalu memudar */
const Caption: React.FC<{ t: number; at: number; until: number; text: string; size?: number }> = ({ t, at, until, text, size = 54 }) => {
  const k = hold(t, at, until, 0.3, 0.3);
  if (k <= 0) return null;
  const n = Math.ceil(text.length * pr(t, at, Math.min(1.2, text.length * 0.035)));
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1300, textAlign: "center", opacity: k, fontFamily: DRACIN_FONT, fontSize: size, lineHeight: 1.25, color: "#fff4dc", letterSpacing: 3, textShadow: "0 4px 14px rgba(0,0,0,0.85)" }}>
      {text.slice(0, n)}
      <span style={{ opacity: 0 }}>{text.slice(n)}</span>
    </div>
  );
};

/** kartu babak: sapuan kuas tinta merah dari kiri, "BABAK I" emas + nama pasien */
const ChapterCard: React.FC<{ t: number; at: number; until: number; num: string; title: string }> = ({ t, at, until, num, title }) => {
  if (t < at || t > until + 0.3) return null;
  const wipe = pr(t, at, 0.35, EASE.out);
  const txt = pr(t, at + 0.2, 0.3, EASE.back);
  const out = 1 - pr(t, until - 0.15, 0.3, EASE.in);
  const brush = "polygon(0% 18%, 6% 8%, 22% 12%, 40% 4%, 61% 10%, 80% 3%, 97% 9%, 100% 30%, 98% 70%, 100% 88%, 84% 95%, 63% 90%, 44% 97%, 25% 91%, 8% 96%, 1% 82%, 3% 50%)";
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,2,2,0.45)", opacity: wipe }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 760, height: 300, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #b30d26, #7a0616)", clipPath: brush, transform: "rotate(-2deg)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center", transform: `scale(${0.7 + txt * 0.3}) rotate(-2deg)`, opacity: Math.min(1, txt * 1.5) }}>
        <div style={{ fontFamily: DRACIN_FONT, fontSize: 52, color: DRACIN_GOLD, letterSpacing: 10, WebkitTextStroke: "2px #3a0408", paintOrder: "stroke" }}>{num}</div>
        <div style={{ fontFamily: DRACIN_FONT, fontSize: title.length > 16 ? 62 : title.length > 12 ? 68 : 84, color: "#fff4dc", WebkitTextStroke: "4px #3a0408", paintOrder: "stroke", marginTop: 8 }}>{title}</div>
      </div>
    </div>
  );
};

/** sorot lampu ke kepala pembicara: sekeliling lebih gelap */
const Spotlight: React.FC<{ t: number }> = ({ t }) => {
  const l = LINES.find((x) => t >= x.start - 0.1 && t < x.end + 0.1);
  if (!l) return null;
  const k = hold(t, l.start - 0.1, l.end, 0.2, 0.2);
  const h = headScreen(l.who)(t);
  if (h.behind) return null;
  const x = Math.max(80, Math.min(1000, h.x));
  const y = Math.max(400, Math.min(1500, h.y + 260));
  return <div style={{ position: "absolute", inset: 0, opacity: 0.55 * k, background: `radial-gradient(circle 620px at ${x}px ${y}px, rgba(0,0,0,0) 35%, rgba(5,0,0,0.75) 100%)` }} />;
};

/** whip pan: blur gerak + garis kecepatan sekejap di potongan */
const Whip: React.FC<{ t: number; at: number; dir: number }> = ({ t, at, dir }) => {
  const u = (t - (at - 0.1)) / 0.22;
  if (u <= 0 || u >= 1) return null;
  const k = Math.sin(u * Math.PI);
  return (
    <div style={{ position: "absolute", inset: 0, backdropFilter: `blur(${k * 22}px)`, WebkitBackdropFilter: `blur(${k * 22}px)` }}>
      {new Array(9).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: dir * (u - 0.5) * 1600 + 540 - 500, top: 180 + i * 190 + ((i * 53) % 70), width: 1000, height: 6 + (i % 3) * 4, borderRadius: 6, background: "rgba(255,255,255,0.55)", opacity: k }} />
      ))}
    </div>
  );
};

/** slow-mo: warna memudar + vinyet gelap */
const SlowMo: React.FC<{ t: number }> = ({ t }) => {
  const k = slowAt(t);
  if (k <= 0.01) return null;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backdropFilter: `saturate(${1 - 0.55 * k}) contrast(${1 + 0.12 * k})`,
        WebkitBackdropFilter: `saturate(${1 - 0.55 * k}) contrast(${1 + 0.12 * k})`,
        background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,${0.55 * k}) 100%)`,
      }}
    />
  );
};

/** debu 2D tambahan di layar bawah saat kaisar mendarat */
const DustBurst: React.FC<{ t: number }> = ({ t }) => {
  const age = sceneTime(t) - LAND();
  if (age < 0 || age > 0.9) return null;
  const k = pr(age, 0, 0.9, EASE.out);
  return (
    <>
      {new Array(8).fill(0).map((_, i) => {
        const side = i % 2 ? 1 : -1;
        const r = ((i * 29) % 11) / 11;
        const size = 140 + r * 120 + k * 160;
        return <div key={i} style={{ position: "absolute", left: 540 + side * (120 + k * (300 + r * 220)) - size / 2, top: 1500 - k * (80 + r * 120) - size / 2, width: size, height: size, borderRadius: "50%", background: "radial-gradient(circle, rgba(220,200,160,0.8), rgba(220,200,160,0) 70%)", opacity: 1 - k }} />;
      })}
    </>
  );
};

/** stempel "pertama tampil": tiap tokoh dapat kartu nama di kalimat pertamanya */
const FIRST = (() => {
  const seen = new Set<ActorId>();
  return LINES.filter((l) => {
    if (seen.has(l.who) || NO_BUBBLE.has(l.id)) return false;
    seen.add(l.who);
    return true;
  });
})();

export const Overlay: React.FC = () => {
  const t = useT();
  const dusk = duskAt(sceneTime(t));
  return (
    <>
      {/* senja: rona jingga */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,120,40,0.5), rgba(255,60,90,0.3))", mixBlendMode: "soft-light", opacity: dusk }} />
      <Gas t={t} at={T("gas")} dur={E("gas") - T("gas")} />
      <Gas t={t} at={T("gas2")} dur={E("gas2") - T("gas2")} big />
      <Steam t={t} at={T("steam")} />
      <Dizzy t={t} at={T("gas2") + 0.45} until={T("l17") - 0.15} who="biru" />
      <Dizzy t={t} at={T("steam") + 0.6} until={E("l23")} who="tomat" />
      <Zzz t={t} at={T("doze") + 0.3} />
      <Spotlight t={t} />
      <SlowMo t={t} />

      {LINES.filter((l) => !NO_BUBBLE.has(l.id)).map((l) => (
        <AskBubble key={l.id} start={l.start} end={l.end} clip={clipOf(l)} text={l.text} head={headScreen(l.who)} top={330} size={l.text.length > 50 ? 56 : 62} color={BUBBLE_COLOR[l.who] ?? "#ffffff"} />
      ))}
      {FIRST.map((l) => {
        const side = headScreen(l.who)(l.start + 0.1).x < 540 ? "left" : "right";
        return <NameCard key={`n${l.id}`} at={l.start + 0.15} until={Math.min(l.end + 0.6, l.start + 2.6)} name={CAST[l.who].name} role={CAST[l.who].role} side={side} top={1380} />;
      })}

      {/* stempel benturan & sentakan */}
      <DracinStamp t={t} at={T("l25") + 0.02} until={E("l25") + 0.3} text="ADUHHH!" top={1180} size={150} />
      <DracinStamp t={t} at={T("l28") + 0.02} until={E("l28") + 0.3} text="ADUHHH!!" top={1180} size={150} tilt={5} />
      <DracinStamp t={t} at={T("l45") + 0.7} until={E("l45") + 0.4} text="BRUK!" top={1250} size={160} />
      <DracinStamp t={t} at={T("gas2") + 0.2} until={E("gas2")} text="WUSSS!" top={1250} size={140} tilt={6} />
      {[0.22, 0.44].map((d) => (
        <React.Fragment key={d}>
          <Flash at={T("l25") + d} dur={0.12} amount={0.35} />
          <Flash at={T("l28") + d} dur={0.12} amount={0.35} />
        </React.Fragment>
      ))}
      <Flash at={T("l45")} dur={0.2} amount={0.5} />
      <Flash at={T("gong")} dur={0.4} amount={0.25} color="#ffd98a" />

      <Rewind t={t} a={T("rewind")} b={E("rewind")} />
      <Caption t={t} at={T("sunset") + 0.2} until={E("sunset") + 0.4} text="— menjelang senja —" />

      {/* narator */}
      <Caption t={t} at={T("kaget1") + 0.15} until={E("kaget1") + 0.5} text="hukuman terkejam di seluruh negeri." size={50} />
      <Caption t={t} at={T("gas2") + 0.7} until={T("babak2") - 0.1} text="korban pertama... sang tabib sendiri." size={50} />
      <Caption t={t} at={T("doze") + 0.1} until={E("doze")} text="dan sang kaisar... mulai terlelap." size={50} />
      <Caption t={t} at={T("kaget2") + 0.1} until={T("bersambung") - 0.1} text="dan sang tabib belum tahu... cobaannya baru dimulai." size={48} />

      {/* kartu babak */}
      {BABAK.map(([id, num, title]) => (
        <ChapterCard key={id} t={t} at={T(id)} until={E(id)} num={num} title={title} />
      ))}

      {/* whip pan antar pembicara */}
      {WHIP.map((id, i) => (
        <Whip key={id} t={t} at={T(id)} dir={i % 2 ? 1 : -1} />
      ))}

      {/* petir di titah "lari pagi" */}
      <div style={{ position: "absolute", inset: 0, background: "#dbe9ff", mixBlendMode: "screen", opacity: Math.min(0.85, lightningAt(t) * 0.75) }} />
      <DustBurst t={t} />

      {/* perkenalan kaisar & judul: sapuan cahaya + kelopak */}
      <LightSweep t={t} at={T("l04") + 0.05} />
      <DracinPetals t={t} from={T("l04") + 0.15} count={10} />
      <TitleCard t={t} at={T("title")} until={E("title")} />
      <LightSweep t={t} at={T("title") + 0.25} reverse />
      <DracinPetals t={t} from={T("title") + 0.3} count={16} />
      <DracinPetals t={t} from={T("l41") + 0.9} count={14} color="#ffd36b" />
      <ToBeContinued t={t} at={T("bersambung")} until={CONTENT_SECONDS} />

      {/* grade sinematik + letterbox sepanjang video */}
      <DracinLook t={t} from={0} to={CONTENT_SECONDS + 1} cine />
    </>
  );
};
