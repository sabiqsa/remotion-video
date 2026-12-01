// Set 3D bersama video pendek: kamar dengan dinding, lantai, karpet, strip LED, poster + stiker handle,
// dan dudukan si biru (kasur / bean bag / bangku) setinggi pose duduk (wajah di SEATED_FACE).
// Dekorasi khusus video ditambahkan lewat `children`. Semua diam; LED hanya berkedip di ketukan `flashes`.

import React from "react";
import { HandleDecal } from "../HandleDecal";
import { punch } from "./anim";

export type Palette = { wall: string; floor: string; rug: string; led: string; seat: string; seat2: string; poster: string };

export const PALETTES = {
  night: { wall: "#1d2440", floor: "#353a52", rug: "#5a4b8a", led: "#8fb0ff", seat: "#e9e4f5", seat2: "#9fb6ff", poster: "#ffd84d" },
  mint: { wall: "#1f3b37", floor: "#2f4a45", rug: "#ff8f6b", led: "#7ef0c8", seat: "#ff9f43", seat2: "#ffb56b", poster: "#ff7eb6" },
  warm: { wall: "#3b2622", floor: "#4a332c", rug: "#2bb3a0", led: "#ffb86b", seat: "#e5484d", seat2: "#ff6b6b", poster: "#8be0ff" },
  plum: { wall: "#2c1f3b", floor: "#3c2f4f", rug: "#ffd84d", led: "#e08cff", seat: "#5dd6ff", seat2: "#8ee3ff", poster: "#ff8f6b" },
  day: { wall: "#cfe6f5", floor: "#b99c7a", rug: "#ff7eb6", led: "#ffffff", seat: "#3e7bfa", seat2: "#6b9bff", poster: "#ffd84d" },
  forest: { wall: "#203326", floor: "#3a4a33", rug: "#e0a526", led: "#b6ff8a", seat: "#8b5cf6", seat2: "#a98bff", poster: "#ff5d73" },
} satisfies Record<string, Palette>;

export type Seat = "bed" | "beanbag" | "stool" | "none";

export const SetRoom: React.FC<{ t: number; palette: Palette; seat?: Seat; flashes?: number[]; children?: React.ReactNode }> = ({
  t,
  palette: c,
  seat = "beanbag",
  flashes = [],
  children,
}) => {
  const flash = flashes.reduce((m, a) => m + punch(t, a, 0.45), 0);
  return (
    <group>
      <mesh position={[0, 3, -1.75]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color={c.wall} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color={c.floor} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.6, 40]} />
        <meshStandardMaterial color={c.rug} roughness={1} />
      </mesh>
      <mesh position={[0, 4.3, -1.7]}>
        <boxGeometry args={[9, 0.06, 0.04]} />
        <meshStandardMaterial color={c.led} emissive={c.led} emissiveIntensity={1.2 + flash * 2.5} />
      </mesh>
      {/* poster + stiker handle (anti re-upload) */}
      <group position={[1.95, 3.25, -1.72]}>
        <mesh>
          <boxGeometry args={[0.85, 1.1, 0.03]} />
          <meshStandardMaterial color={c.poster} />
        </mesh>
        <mesh position={[0, 0.1, 0.02]}>
          <circleGeometry args={[0.25, 24]} />
          <meshStandardMaterial color="#1c1830" />
        </mesh>
        <HandleDecal position={[0, -0.75, 0]} width={0.62} />
      </group>
      {seat === "beanbag" && (
        <>
          <mesh position={[0, 0.42, -0.15]} scale={[1.25, 0.55, 1.1]}>
            <sphereGeometry args={[0.9, 32, 24]} />
            <meshStandardMaterial color={c.seat} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.95, -0.7]} scale={[1.1, 0.8, 0.5]}>
            <sphereGeometry args={[0.8, 28, 20]} />
            <meshStandardMaterial color={c.seat2} roughness={0.85} />
          </mesh>
        </>
      )}
      {seat === "bed" && (
        <group>
          {/* rangka + kasur: si biru duduk di tepi depan */}
          <mesh position={[0, 0.3, -0.55]}>
            <boxGeometry args={[2.6, 0.6, 2.2]} />
            <meshStandardMaterial color="#6b4a33" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.72, -0.55]}>
            <boxGeometry args={[2.5, 0.28, 2.1]} />
            <meshStandardMaterial color={c.seat} roughness={0.9} />
          </mesh>
          {/* selimut */}
          <mesh position={[0.35, 0.88, -0.75]}>
            <boxGeometry args={[1.7, 0.06, 1.6]} />
            <meshStandardMaterial color={c.seat2} roughness={0.95} />
          </mesh>
          {/* bantal */}
          <mesh position={[-0.55, 0.98, -1.35]} scale={[1, 0.45, 0.6]}>
            <sphereGeometry args={[0.42, 24, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
          <mesh position={[0.55, 0.98, -1.35]} scale={[1, 0.45, 0.6]}>
            <sphereGeometry args={[0.42, 24, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
          {/* sandaran kepala */}
          <mesh position={[0, 1.25, -1.66]}>
            <boxGeometry args={[2.7, 1.3, 0.12]} />
            <meshStandardMaterial color="#5a3d2a" roughness={0.8} />
          </mesh>
        </group>
      )}
      {seat === "stool" && (
        <group position={[0, 0, -0.1]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.12, 28]} />
            <meshStandardMaterial color={c.seat} roughness={0.6} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[Math.cos((i * Math.PI) / 2 + 0.78) * 0.36, 0.38, Math.sin((i * Math.PI) / 2 + 0.78) * 0.36]}>
              <cylinderGeometry args={[0.04, 0.04, 0.76, 8]} />
              <meshStandardMaterial color="#2a2a33" />
            </mesh>
          ))}
        </group>
      )}
      {children}
    </group>
  );
};

/** lampu standar: ambient + kunci + 2 titik warna (yang pertama berkedip di `flashes`) */
export const SetLights: React.FC<{ t: number; palette: Palette; flashes?: number[]; ambient?: number }> = ({ t, palette, flashes = [], ambient = 0.6 }) => {
  const flash = flashes.reduce((m, a) => m + punch(t, a, 0.5), 0);
  return (
    <>
      <ambientLight intensity={ambient} color="#eef2ff" />
      <directionalLight position={[-3, 5, 4]} intensity={0.85} color="#ffffff" />
      <pointLight position={[0, 3.6, 1.6]} intensity={1.8 + flash * 3} distance={8} color={palette.led} />
      <pointLight position={[-2, 2.0, 1.5]} intensity={1.0} distance={6} color="#ffffff" />
    </>
  );
};

/* ------------------------------ efek suara bersama ------------------------------ */

/** whoosh transisi per scene + paket dracin (kecapi, dung ×3, gong stempel; komen: kecapi, zap + gong VS) */
export const standardSfx = (
  scenes: { start: number }[],
  dracin: { zoom: number[]; stamp?: { at: number }; vs: number },
  komenStart: number,
  whoosh: (i: number) => string,
): [number, string, number][] => [
  ...scenes.slice(1).map((s, i): [number, string, number] => [s.start - 0.08, whoosh(i), 0.16]),
  [0, "dracin-guzheng", 0.16],
  ...dracin.zoom.map((z, i): [number, string, number] => [z, "dracin-dung", 0.3 + i * 0.08]),
  ...(dracin.stamp ? [[dracin.stamp.at, "dracin-gong", 0.3] as [number, string, number]] : []),
  [komenStart + 0.05, "dracin-guzheng", 0.14],
  [dracin.vs, "dracin-zap", 0.22],
  [dracin.vs + 0.02, "dracin-gong", 0.18],
];
