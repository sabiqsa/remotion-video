// IK dua tulang untuk tangan si biru: lengan atas + lengan bawah dihitung supaya TELAPAK tangan
// mendarat tepat di titik wajah (hidung, mulut, mata, ...) atau titik dunia mana pun.
// Dipakai lewat prop `reach` di Character3D, dijalankan setelah klip + `bones`, jadi gerak tubuh lain tetap.
//
// Kenapa: menebak sudut `upperarm/lowerarm` membuat tangan selalu berhenti di dagu (kepala chibi besar).
// Dengan IK, titik tujuan diambil dari posisi wajah SEBENARNYA setiap frame, jadi tetap pas walau kepala bergerak.

import * as THREE from "three";
import { EASE } from "../lib/motion";

/** Titik di wajah (sisi "R" = sisi kanan karakter = kiri layar, sama seperti hand_r). */
export type FaceAnchor =
  | "nose"
  | "mouth"
  | "chin"
  | "eyes"
  | "eyeR"
  | "eyeL"
  | "forehead"
  | "cheekR"
  | "cheekL"
  | "earR"
  | "earL";

/** Koordinat lokal kepala (satuan desain sebelum × K; lihat buildHead di cartoonBody.ts). */
const ANCHORS: Record<FaceAnchor, [number, number, number]> = {
  nose: [0, -0.04, 0.46],
  mouth: [0, -0.18, 0.42],
  chin: [0, -0.34, 0.3],
  eyes: [0, 0.06, 0.41],
  eyeR: [-0.16, 0.06, 0.41],
  eyeL: [0.16, 0.06, 0.41],
  forehead: [0, 0.3, 0.36],
  cheekR: [-0.27, -0.1, 0.35],
  cheekL: [0.27, -0.1, 0.35],
  earR: [-0.47, 0, 0],
  earL: [0.47, 0, 0],
};

export type ReachTarget = {
  /** titik wajah, titik dunia [x, y, z], atau tulang karakter itu sendiri (mis. jari kaki) + geser dunia */
  to: FaceAnchor | [number, number, number] | { bone: string; offset?: [number, number, number] };
  /** bobot 0..1 (0 = pose klip, 1 = telapak tepat di titik) */
  w: number;
  /** jarak telapak di depan permukaan wajah, satuan desain kepala (default 0.16 ≈ tebal telapak) */
  out?: number;
  /** geser titik dalam satuan desain kepala [kanan-layar, atas, depan] */
  nudge?: [number, number, number];
};

export type ReachSpec = { r?: ReachTarget; l?: ReachTarget };

/** Satuan desain kepala → lokal kepala (K = 0.5, lihat cartoonBody.ts). */
const DESIGN = 0.5;

const wp = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());

/** Putar tulang di ruang dunia supaya vektor `from` menjadi `to`. */
const swing = (bone: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3) => {
  if (from.lengthSq() < 1e-10 || to.lengthSq() < 1e-10) return;
  const q = new THREE.Quaternion().setFromUnitVectors(from.clone().normalize(), to.clone().normalize());
  const world = bone.getWorldQuaternion(new THREE.Quaternion());
  const parent = bone.parent ? bone.parent.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
  bone.quaternion.copy(parent.invert().multiply(q.multiply(world)));
  bone.updateMatrixWorld(true);
};

/** Titik tujuan dunia untuk sebuah target (null bila wajah tidak ada). */
export const reachPoint = (head: THREE.Object3D | null, target: ReachTarget) => {
  if (Array.isArray(target.to)) return new THREE.Vector3(...target.to);
  if (typeof target.to === "object") return null; // tulang: diselesaikan di Character3D
  if (!head) return null;
  const a = ANCHORS[target.to];
  const n = target.nudge ?? [0, 0, 0];
  const local = new THREE.Vector3(a[0] + n[0], a[1] + n[1], a[2] + n[2]);
  // dorong keluar dari pusat kepala (permukaan ≈ bola) supaya telapak menempel, tidak tembus
  const outDir = local.clone().normalize();
  local.addScaledVector(outDir, target.out ?? 0.16);
  return head.localToWorld(local.multiplyScalar(DESIGN));
};

/**
 * Selesaikan IK lengan `side` ke `target` (dunia). Siku jatuh ke bawah-luar secara alami.
 * `root` = akar karakter (untuk arah "bawah" & "luar" lokal karakter).
 */
export const solveArm = (
  get: (name: string) => THREE.Object3D | undefined,
  root: THREE.Object3D,
  side: "r" | "l",
  target: THREE.Vector3,
  w: number,
) => {
  const U = get(`upperarm_${side}`);
  const L = get(`lowerarm_${side}`);
  const H = get(`hand_${side}`);
  const M = get(`middle_01_${side}`);
  if (!U || !L || !H || !M || w <= 0) return;
  const q0U = U.quaternion.clone();
  const q0L = L.quaternion.clone();

  const rootQ = root.getWorldQuaternion(new THREE.Quaternion());
  // siku: ke bawah + ke luar + sedikit ke belakang (lokal karakter; hand_r = sisi −X)
  const pole = new THREE.Vector3(side === "r" ? -0.7 : 0.7, -1, -0.25).applyQuaternion(rootQ).normalize();

  for (let iter = 0; iter < 3; iter++) {
    const A = wp(U);
    const B = wp(L);
    const C = wp(H);
    const palm = C.clone().lerp(wp(M), 0.6);
    const wrist = target.clone().sub(palm.sub(C)); // tujuan pergelangan = titik − (telapak − pergelangan)
    const l1 = B.distanceTo(A);
    const l2 = C.distanceTo(B);
    const toT = wrist.clone().sub(A);
    const d = THREE.MathUtils.clamp(toT.length(), Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
    const dir = toT.normalize();
    const pn = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const elbow = A.clone().addScaledVector(dir, a).addScaledVector(pn, h);
    swing(U, B.clone().sub(A), elbow.sub(A));
    const B2 = wp(L);
    swing(L, wp(H).sub(B2), wrist.sub(B2));
  }

  if (w < 1) {
    const e = EASE.inOut(Math.max(0, Math.min(1, w)));
    U.quaternion.copy(q0U.clone().slerp(U.quaternion.clone(), e));
    L.quaternion.copy(q0L.clone().slerp(L.quaternion.clone(), e));
    U.updateMatrixWorld(true);
  }
};

/** Jarak telapak ke titik tujuan (untuk verifikasi presisi). */
export const palmError = (get: (name: string) => THREE.Object3D | undefined, side: "r" | "l", target: THREE.Vector3) => {
  const H = get(`hand_${side}`);
  const M = get(`middle_01_${side}`);
  if (!H || !M) return Infinity;
  return wp(H).lerp(wp(M), 0.6).distanceTo(target);
};
