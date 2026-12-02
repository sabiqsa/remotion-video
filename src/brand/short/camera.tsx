// Kamera bersama video pendek: satu pose per scene (pindah 0.35 dtk di awal scene + whip dari samping),
// close-up wajah di frame 0 (penghenti scroll) lalu tarik keluar, getaran teredam di benturan, dorongan kecil
// di kata kunci, dan proyeksi titik 3D → layar untuk overlay 2D.

import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import { EASE } from "../../lib/motion";
import { pr, punch } from "./anim";
import type { Scene, SceneId } from "./script";

export type V3 = [number, number, number];
export type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
export const FOV = 66.6;
export const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });

/** wajah si biru duduk (bean bag / kasur / bangku, skala 1.75, posisi 0,0,0) */
export const SEATED_FACE: V3 = [0.12, 2.32, 0.42];

/** pose standar: hook di tengah, p1–p3 si biru di kanan (panel info di kiri), tips dekat, komen agak jauh */
export const STANDARD_POSES: Record<Exclude<SceneId, "q1" | "q2" | "q3">, Pose> = {
  hook: P(0, 2.45, 5.7, 1.95, 0),
  p1: P(-0.85, 2.5, 5.6, 2.0, -0.85),
  p2: P(-0.85, 2.5, 5.4, 2.05, -0.85),
  p3: P(-0.85, 2.5, 5.6, 2.0, -0.85),
  tips: P(0.05, 2.45, 4.6, 2.05, 0.05),
  komen: P(0.6, 2.6, 6.8, 2.0, 0.6),
};

const lerpPose = (a: Pose, b: Pose, k: number): Pose => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
  z: a.z + (b.z - a.z) * k,
  lx: a.lx + (b.lx - a.lx) * k,
  ly: a.ly + (b.ly - a.ly) * k,
  lz: a.lz + (b.lz - a.lz) * k,
  fov: a.fov + (b.fov - a.fov) * k,
});

const FULL_H = 2520;
const applyLens = (cam: THREE.PerspectiveCamera, fov: number) => {
  cam.fov = fov;
  cam.near = 0.05;
  cam.far = 60;
  cam.setViewOffset(1080, FULL_H, 0, 0, 1080, 1920);
  cam.updateProjectionMatrix();
};
const PATTERN = [1, -0.8, 0.6, -0.4, 0.2];

export type CameraRigOpts = {
  scenes: Scene[];
  poses?: Partial<Record<SceneId, Pose>>;
  face?: V3;
  /** getaran teredam 0.3 dtk */
  shakes?: { at: number; amp: number }[];
  /** dorongan kamera kecil di kata kunci */
  punches?: number[];
  /** detik mulai tarik keluar dari close-up hook (setelah zoom dracin) */
  hookOut?: number;
  /** jarak close-up wajah di frame 0 */
  closeDist?: number;
  /** pose tambahan (mis. macro ke prop): [mulai, selesai, pose] */
  macros?: [number, number, Pose][];
  /** false = tanpa close-up wajah di frame 0 (mis. aksi seluruh badan di hook) */
  closeUp?: boolean;
  /** angkat semua pose standar (mis. 0.8 untuk si biru berdiri) */
  lift?: number;
  /** scene yang masuk & keluarnya CUT tegas (tanpa sapuan kamera/whip), mis. scene penanya q1–q3 */
  snap?: readonly SceneId[];
  /** potongan kamera tegas [mulai, selesai, pose] — menimpa pose apa pun tanpa transisi (mis. reaksi tiga sudut) */
  cuts?: [number, number, Pose][];
};

export const makeCameraRig = ({
  scenes,
  poses = {},
  face = SEATED_FACE,
  shakes = [],
  punches = [],
  hookOut = 0.85,
  closeDist = 2.9,
  macros = [],
  closeUp = true,
  lift = 0,
  snap = [],
  cuts = [],
}: CameraRigOpts) => {
  // scene yang dimulai dengan cut: scene snap itu sendiri + scene sesudahnya
  const cutAt = new Set(scenes.flatMap((s, i) => (snap.includes(s.id) ? [s.start, scenes[i + 1]?.start] : [])).filter((x): x is number => x !== undefined));
  const lifted = Object.fromEntries(Object.entries(STANDARD_POSES).map(([k, p]) => [k, { ...p, y: p.y + lift, ly: p.ly + lift }])) as Partial<Record<SceneId, Pose>>;
  const POSES: Partial<Record<SceneId, Pose>> = { ...lifted, ...poses };
  const close: Pose = { x: face[0], y: face[1] - 0.05, z: face[2] + closeDist, lx: face[0], ly: face[1] - 0.45, lz: face[2], fov: FOV };
  const shakeAt = (t: number) =>
    shakes.reduce((acc, s) => {
      const dt = t - s.at;
      if (dt < 0 || dt >= 0.3) return acc;
      return acc + s.amp * (1 - dt / 0.3) * PATTERN[Math.floor(dt / 0.06)];
    }, 0);

  const cameraAt = (t: number): Pose => {
    let pose = POSES[scenes[0].id] ?? STANDARD_POSES.hook;
    // scene tanpa pose (mis. penanya tanpa pose khusus) mempertahankan pose sebelumnya
    for (const s of scenes.slice(1)) pose = lerpPose(pose, POSES[s.id] ?? pose, cutAt.has(s.start) ? (t >= s.start ? 1 : 0) : pr(t, s.start, 0.35, EASE.inOut));
    for (const [a, b, mp] of macros) pose = lerpPose(pose, mp, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.4, EASE.inOut)));
    if (closeUp) pose = lerpPose(pose, close, 1 - pr(t, hookOut, 0.45, EASE.inOut));
    for (const [a, b, cp] of cuts) if (t >= a && t < b) pose = cp;
    const sh = shakeAt(t);
    const whip = scenes.slice(1).reduce((m, s, i) => m + (t >= s.start && !cutAt.has(s.start) ? (i % 2 ? -1 : 1) * 0.35 * (1 - pr(t, s.start, 0.35, EASE.out)) : 0), 0);
    const push = punches.reduce((m, a) => m + punch(t, a, 0.4), 0) * 0.3;
    return { ...pose, x: pose.x + sh + whip, lx: pose.lx + whip * 0.6, y: pose.y - sh * 0.6, z: pose.z - push };
  };

  const Camera: React.FC<{ t: number }> = ({ t }) => {
    const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
    const pose = cameraAt(t);
    useLayoutEffect(() => {
      applyLens(camera, pose.fov);
      camera.position.set(pose.x, pose.y, pose.z);
      camera.lookAt(pose.lx, pose.ly, pose.lz);
    }, [camera, pose.x, pose.y, pose.z, pose.lx, pose.ly, pose.lz, pose.fov]);
    return null;
  };

  const projCam = new THREE.PerspectiveCamera(FOV, 1080 / FULL_H, 0.05, 60);
  const toScreen = (t: number, p: V3) => {
    const cam = cameraAt(t);
    applyLens(projCam, cam.fov);
    projCam.position.set(cam.x, cam.y, cam.z);
    projCam.lookAt(cam.lx, cam.ly, cam.lz);
    projCam.updateMatrixWorld(true);
    const v = new THREE.Vector3(...p).project(projCam);
    return { x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920 };
  };
  const faceScreen = (t: number) => toScreen(t, face);

  const macroAt = (t: number) => macros.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.4, EASE.inOut))), 0);
  return { cameraAt, Camera, toScreen, faceScreen, macroAt };
};
