// Kit "warga bertanya" gaya dracin untuk video pendek (sejak Des 2026).
// Dua tokoh penanya berdiri di set: A menyela di q1 (reaksi "aku juga!") & q3 ("terus gimana?!"), B di q2
// (pertanyaan yang mengantar ke poin 3). Tiap giliran: cut tegas ke close-up frontal penanya + zoom dracin
// (dung ×3) + balon dialog karaoke + kartu nama gelar dracin (sekali per tokoh). Ekspresi & gestur mengikuti
// suasana kalimat; mulut buka-tutup per kata (timestamp VO). Di luar gilirannya penanya disingkirkan dari
// set (di bidikan poin badannya terpotong di tepi layar); saat komen keduanya muncul & angkat tangan (tim A/B).

import React from "react";
import type { FaceState } from "../cartoonBody";
import { BoneOverride, Character3D } from "../Character3D";
import { DracinLook, DracinPetals, LightSweep } from "../Dracin";
import type { ReachSpec, ReachTarget } from "../reachIK";
import { VO_LEAD, VoClip, wordTime } from "../voiceover";
import type { Wardrobe } from "../wardrobe";
import { hold, punch } from "./anim";
import { AskBubble, NameCard } from "./ask";
import { CameraRigOpts, P, Pose, SEATED_FACE, V3 } from "./camera";
import { CutFlash, Flash, useT } from "./overlay";
import type { SceneId, ShortScript } from "./script";

export const ASK_SNAP = ["q1", "q2", "q3"] as const;
export type AskId = (typeof ASK_SNAP)[number];
type Who = "a" | "b";
const WHO: Record<AskId, Who> = { q1: "a", q2: "b", q3: "a" };

/** cheeks = kaget (telapak di pipi) · point = semangat menunjuk · chin = skeptis (tangan di dagu) · plead = memohon (telapak di dada) */
export type Gesture = "cheeks" | "point" | "chin" | "plead";
export type AskerLook = {
  x: number;
  z: number;
  /** hadap (radian, Y); + = menghadap ke kanan layar */
  rot: number;
  wardrobe: Wardrobe;
  colors: Record<string, string>;
};
export type AskLine = {
  text: string;
  gesture: Gesture;
  name?: string;
  role?: string;
  /** kata penekanan (default kata terakhir) */ hit?: string;
};
export type AskSpec = {
  a: AskerLook;
  b: AskerLook;
  lines: Record<AskId, AskLine>;
};

const STAND_FACE_Y = 3.05;
export const askFace = (l: AskerLook): V3 => [
  l.x + Math.sin(l.rot) * 0.22,
  STAND_FACE_Y,
  l.z + Math.cos(l.rot) * 0.22,
];

/** kamera tepat di depan wajah penanya (searah hadapnya) → ekspresi & kedua tangan simetris terlihat */
const frontal = (face: V3, rot: number, dist = 3.9): Pose =>
  P(
    face[0] + Math.sin(rot) * dist,
    face[1] - 0.05,
    face[2] + Math.cos(rot) * dist,
    face[1] - 0.55,
    face[0],
    face[2],
  );

/** pose kamera q1–q3 + komen lebar (ketiga tokoh masuk frame) */
export const askPoses = (
  spec: AskSpec,
  komen: Pose = P(0, 3.0, 10.6, 2.2, 0, 0.3),
): Partial<Record<SceneId, Pose>> => ({
  q1: frontal(askFace(spec.a), spec.a.rot),
  q2: frontal(askFace(spec.b), spec.b.rot),
  q3: frontal(askFace(spec.a), spec.a.rot),
  komen,
});

/** reaksi tiga sudut (trope dracin): giliran pertama tiap penanya dipotong 3× dari 3 sudut, reaksinya diulang tiap potongan */
export const TRIPLE: readonly AskId[] = ["q1", "q2"];
/** detik awal tiap sudut relatif awal scene, dan akhir rangkaian (lalu kembali ke bidikan frontal) */
export const TRIPLE_AT: readonly number[] = [0, 0.2, 0.4];
export const TRIPLE_END = 0.6;

/** kamera mengitari wajah: `off` = geser sudut dari arah hadap, `dy` = tinggi kamera relatif wajah */
const orbit = (
  face: V3,
  rot: number,
  off: number,
  dist: number,
  dy: number,
  lookDy = -0.2,
): Pose =>
  P(
    face[0] + Math.sin(rot + off) * dist,
    face[1] + dy,
    face[2] + Math.cos(rot + off) * dist,
    face[1] + lookDy,
    face[0],
    face[2],
  );

/** 3 sudut: 3/4 rendah dari sisi luar, 3/4 tinggi dari sisi dalam, lalu ekstrem close-up mata */
const triplePoses = (l: AskerLook): Pose[] => {
  const f = askFace(l);
  // sisi "dalam" = ke arah si biru di tengah; sudut rendah diambil dari sisi luar supaya badan si biru tidak menghalangi
  const inner = l.rot > 0 ? 1 : -1;
  return [orbit(f, l.rot, -0.7 * inner, 2.5, -0.55, -0.05), orbit(f, l.rot, 0.4 * inner, 2.2, 0.6, -0.35), orbit(f, l.rot, 0, 1.25, 0.08, 0.02)];
};

/** suasana wajah per gestur */
const MOOD: Record<Gesture, (k: number, hit: number) => FaceState> = {
  cheeks: (k, hit) => ({
    shock: k * 0.8 + hit * 0.2,
    surprise: k,
    sad: k * 0.45,
  }),
  point: (k, hit) => ({
    surprise: k * 0.7 + hit * 0.3,
    smile: k * 0.45,
    shock: hit * 0.3,
  }),
  chin: (k, hit) => ({
    surprise: k * 0.5 + hit * 0.45,
    frown: k * 0.3,
    shock: hit * 0.2,
  }),
  plead: (k, hit) => ({
    sad: k * 0.7,
    surprise: k * 0.5 + hit * 0.3,
    frown: k * 0.15,
  }),
};

export const makeAsk = ({
  script,
  vo,
  spec,
  toScreen,
  baseFace = (t: number) => toScreen(t, SEATED_FACE),
  votes,
}: {
  script: ShortScript;
  vo: Partial<Record<string, VoClip>>;
  spec: AskSpec;
  toScreen: (t: number, p: V3) => { x: number; y: number };
  /** titik wajah si biru di layar (pusat zoom dracin di luar giliran penanya) */
  baseFace?: (t: number) => { x: number; y: number };
  /** detik tim A & tim B diketuk di scene komen → A & B angkat tangan */
  votes: [number, number];
}) => {
  const { SCENES, S, END } = script;
  const ids = ASK_SNAP.filter((id) => SCENES.some((s) => s.id === id));
  const ranges = ids.map((id) => ({ id, start: S(id), end: END(id) }));
  const heads: Record<Who, (t: number) => { x: number; y: number }> = {
    a: (t) => toScreen(t, askFace(spec.a)),
    b: (t) => toScreen(t, askFace(spec.b)),
  };
  const faceScreen = (t: number) => {
    const r = ranges.find((x) => t >= x.start && t < x.end);
    return r ? heads[WHO[r.id]](t) : baseFace(t);
  };

  /** mulut: buka-tutup per kata klip VO (diam di jeda) */
  const talkAt = (t: number, id: SceneId) => {
    const clip = vo[id];
    if (!clip || !SCENES.some((s) => s.id === id)) return 0;
    const t0 = S(id) + VO_LEAD;
    return clip.words.reduce(
      (m, w) =>
        t < t0 + w.start || t > t0 + w.end
          ? m
          : Math.max(
              m,
              Math.sin(((t - t0 - w.start) / (w.end - w.start)) * Math.PI),
            ),
      0,
    );
  };
  const turnAt = (t: number, id: AskId) =>
    ids.includes(id) ? hold(t, S(id) - 0.05, END(id) - 0.05, 0.12, 0.25) : 0;
  const hitAt = (t: number, id: AskId) => {
    if (!ids.includes(id)) return 0;
    const words = spec.lines[id].text.split(/\s+/);
    const w = spec.lines[id].hit ?? words[words.length - 1];
    const at = wordTime(vo[id], w);
    return at === null ? 0 : punch(t, S(id) + VO_LEAD + at, 0.35);
  };
  /** si biru bicara di hook: mulut mengikuti kata. Saat mata terpejam (tidur) suaranya = suara batin → mulut diam. */
  const speak = (face: FaceState, t: number): FaceState =>
    (face.eyeOpen ?? 1) < 0.3
      ? face
      : { ...face, open: Math.max(face.open ?? 0, talkAt(t, "hook") * 0.6) };

  const Asker: React.FC<{ t: number; who: Who }> = ({ t, who }) => {
    const look = spec[who];
    const mine = ids.filter((id) => WHO[id] === who);
    // giliran aktif (bobot terbesar)
    const cur = mine.reduce<{ id: AskId | null; k: number }>(
      (m, id) => (turnAt(t, id) > m.k ? { id, k: turnAt(t, id) } : m),
      { id: null, k: 0 },
    );
    const k = cur.k;
    const g: Gesture = cur.id ? spec.lines[cur.id].gesture : "cheeks";
    const hit = cur.id ? hitAt(t, cur.id) : 0;
    const talk = cur.id ? talkAt(t, cur.id) : 0;
    const gasp = !cur.id
      ? 0
      : TRIPLE.includes(cur.id)
        ? Math.min(
            1,
            TRIPLE_AT.reduce(
              (m, d) => m + punch(t, S(cur.id!) + d + 0.02, 0.2),
              0,
            ),
          )
        : punch(t, S(cur.id) + 0.05, 0.35);
    const vote = hold(
      t,
      (who === "a" ? votes[0] : votes[1]) - 0.1,
      END("komen") - 0.1,
      0.2,
      0.2,
    );
    const komen = hold(t, S("komen"), END("komen"), 0.3, 0.2);
    const mood = MOOD[g](k, hit);
    const face: FaceState = {
      eyeOpen: 1,
      blush: 0.35,
      ...mood,
      open: Math.max(
        k * (0.05 + talk * 0.75),
        gasp * (g === "cheeks" ? 0.6 : 0.2),
      ),
      smile: Math.max(mood.smile ?? 0, komen * 0.7),
    };
    // arah depan & samping (dunia) untuk titik di dada
    const fx = Math.sin(look.rot);
    const fz = Math.cos(look.rot);
    const chest = (side: number): ReachTarget["to"] => ({
      bone: "spine_03",
      offset: [
        fx * 0.24 + fz * side * 0.07,
        0.02,
        fz * 0.24 - fx * side * 0.07,
      ],
    });
    const reach: ReachSpec | undefined =
      k < 0.01
        ? undefined
        : g === "cheeks"
          ? {
              r: { to: "cheekR", w: k * 0.95, out: 0.12 },
              l: { to: "cheekL", w: k * 0.95, out: 0.12 },
            }
          : g === "chin"
            ? // tangan di rahang/dagu (berpikir): jangkar pipi kanan digeser ke bawah & ke tengah
              {
                r: {
                  to: "cheekR",
                  w: k * 0.95,
                  out: 0.12,
                  nudge: [0.06, -0.06, 0.06],
                },
              }
            : g === "plead"
              ? {
                  r: { to: chest(-1), w: k * 0.9 },
                  l: { to: chest(1), w: k * 0.9 },
                }
              : undefined;
    const point = g === "point" ? k : 0;
    const bones: BoneOverride = {
      spine_01: [
        -gasp * 0.18 + k * 0.04 + (g === "plead" ? k * 0.08 : 0),
        0,
        0,
      ],
      Head: [
        (g === "plead" ? -k * 0.08 : -k * 0.04) - hit * 0.06,
        hit * (g === "cheeks" ? 0.12 : 0) + (g === "chin" ? k * 0.12 : 0),
        (g === "chin" ? -k * 0.12 : k * 0.05) - hit * 0.06,
      ],
      upperarm_r: [point * 1.3, 0, -point * 0.2],
      lowerarm_r: [point * 0.1, 0, 0],
      upperarm_l: [0, 0, vote * 2.3],
      lowerarm_l: [-vote * 0.3, 0, 0],
    };
    const onStage =
      mine.some((id) => t >= S(id) - 0.1 && t < END(id) + 0.05) ||
      t >= S("komen") - 0.1;
    const clips = [
      { clip: "Idle_Loop", at: 0 },
      ...mine.flatMap((id) => [
        { clip: "Idle_Talking_Loop", at: S(id) - 0.05, fade: 0.15 },
        { clip: "Idle_Loop", at: END(id), fade: 0.3 },
      ]),
      { clip: "Idle_Talking_Loop", at: S("komen"), fade: 0.3 },
    ].sort((p, q) => p.at - q.at);
    return (
      <Character3D
        look="cartoon"
        face={face}
        wardrobe={look.wardrobe}
        colors={look.colors}
        t={t + (who === "a" ? 0.4 : 1.1)}
        clips={clips}
        bones={bones}
        reach={reach}
        position={[look.x, onStage ? 0 : -50, look.z]}
        rotationY={look.rot}
        scale={1.75}
      />
    );
  };

  /** kedua penanya (taruh di dalam ThreeCanvas) */
  const Askers: React.FC<{ t: number }> = ({ t }) => (
    <>
      <Asker t={t} who="a" />
      <Asker t={t} who="b" />
    </>
  );

  /** lapisan 2D giliran penanya: grade dracin, balon karaoke, kartu nama (sekali per tokoh), kilat cut */
  const AskLayer: React.FC = () => {
    const t = useT();
    const seen = new Set<Who>();
    return (
      <>
        {ranges.map((r) => (
          <DracinLook
            key={`l${r.id}`}
            t={t}
            from={r.start}
            to={r.end - 0.12}
            cine
          />
        ))}
        {ranges.map((r) => {
          const who = WHO[r.id];
          const line = spec.lines[r.id];
          const first = !seen.has(who);
          seen.add(who);
          // perkenalan tokoh menunggu rangkaian tiga sudut selesai (kartu nama tidak menutupi close-up mata)
          const intro =
            r.start + (TRIPLE.includes(r.id) ? TRIPLE_END + 0.02 : 0.3);
          return (
            <React.Fragment key={r.id}>
              <AskBubble
                start={r.start}
                end={r.end}
                clip={vo[r.id]}
                text={line.text}
                head={heads[who]}
              />
              {first && <LightSweep t={t} at={intro} reverse={who === "b"} />}
              {first && <DracinPetals t={t} from={intro + 0.1} count={9} />}
              {first && line.name && (
                <NameCard
                  at={intro}
                  until={r.end}
                  name={line.name}
                  role={line.role ?? ""}
                  side={who === "a" ? "left" : "right"}
                  top={1360}
                />
              )}
            </React.Fragment>
          );
        })}
        <CutFlash scenes={SCENES} snap={ids} />
        {ranges
          .filter((r) => TRIPLE.includes(r.id))
          .flatMap((r) =>
            TRIPLE_AT.slice(1).map((d) => (
              <Flash
                key={`${r.id}${d}`}
                at={r.start + d}
                dur={0.12}
                amount={0.35}
              />
            )),
          )}
      </>
    );
  };

  /** zoom dracin tiap giliran (dung ×3 di awal, lepas sebelum scene berikutnya) */
  const zooms = ranges
    .filter((r) => !TRIPLE.includes(r.id))
    .map((r) => ({
      steps: [r.start + 0.06, r.start + 0.22, r.start + 0.38],
      release: r.end - 0.12,
      origin: heads[WHO[r.id]],
    }));
  /** efek suara giliran penanya: dung ×3 (tiap sudut / tiap zoom) + gong kecil saat kartu nama masuk + sapuan erhu */
  const sfx: [number, string, number][] = ranges.flatMap(
    (r, i): [number, string, number][] => {
      const steps = TRIPLE.includes(r.id)
        ? TRIPLE_AT.map((d) => r.start + d)
        : [r.start + 0.06, r.start + 0.22, r.start + 0.38];
      return [
        ...steps.map((at, j): [number, string, number] => [
          at,
          "dracin-dung",
          0.24 + j * 0.06,
        ]),
        ...(i < 2
          ? [
              [
                r.start + (TRIPLE.includes(r.id) ? TRIPLE_END : 0.3),
                "dracin-gong",
                0.18,
              ] as [number, string, number],
            ]
          : []),
        [r.start, "dracin-erhu", 0.32],
      ];
    },
  );

  return {
    ids,
    ranges,
    heads,
    faceScreen,
    talkAt,
    speak,
    Askers,
    AskLayer,
    zooms,
    sfx,
  };
};

export type AskKit = ReturnType<typeof makeAsk>;

/** bungkus opsi makeCameraRig: tambah pose penanya (q1–q3 + komen lebar) & cut tegas di giliran penanya */
export const askRig = (
  spec: AskSpec,
  opts: CameraRigOpts,
  komen?: Pose,
): CameraRigOpts => ({
  ...opts,
  poses: { ...opts.poses, ...askPoses(spec, komen) },
  snap: [...(opts.snap ?? []), ...ASK_SNAP],
  cuts: [
    ...(opts.cuts ?? []),
    ...opts.scenes
      .filter((sc) => TRIPLE.includes(sc.id as AskId))
      .flatMap((sc) => {
        const poses = triplePoses(spec[WHO[sc.id as AskId]]);
        return TRIPLE_AT.map((d, i): [number, number, Pose] => [
          sc.start + d,
          sc.start + (TRIPLE_AT[i + 1] ?? TRIPLE_END),
          poses[i],
        ]);
      }),
  ],
});
