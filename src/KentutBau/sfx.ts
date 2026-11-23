// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS } from "./beats";
import { SCENES } from "./script";

/** detik tiap angka penghitung naik (dipakai overlay + sfx) */
export const countTicks = () => {
  const out: number[] = [];
  for (let n = 2; n <= 20; n++) out.push(BEATS.count + ((n - 1) / 19) * (BEATS.normal - BEATS.count - 0.1));
  return out;
};

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  // whoosh kecil tiap pergantian scene (transisi whip)
  ...SCENES.slice(1).map((s): [number, string, number] => [s.start - 0.05, "whoosh", 0.18]),
  [BEATS.pret, "pret", 0.55],
  [BEATS.lookL, "tick", 0.3],
  [BEATS.lookR, "tick", 0.3],
  [BEATS.fan, "whoosh", 0.2],
  [BEATS.fan + 0.32, "whoosh", 0.2],
  [BEATS.wilt, "boing", 0.25],
  [BEATS.jar, "pop", 0.3],
  [BEATS.stink, "squish", 0.3],
  [BEATS.gut, "pop", 0.25],
  [BEATS.sulfur, "pop", 0.25],
  [BEATS.bacteria, "crunch", 0.3],
  [BEATS.egg, "crunch", 0.4],
  [BEATS.f1, "whoosh", 0.18],
  [BEATS.f2, "whoosh", 0.18],
  [BEATS.f3, "whoosh", 0.18],
  [BEATS.sniff, "huff", 0.35],
  [BEATS.f4, "boing", 0.3],
  ...countTicks()
    .filter((_, i) => i % 3 === 0)
    .map((t): [number, string, number] => [t, "tick", 0.25]),
  [BEATS.normal, "ding", 0.35],
  [BEATS.normal + 0.05, "pop", 0.3],
  [BEATS.doctor, "click", 0.6],
  [BEATS.teamA, "click", 0.9],
  [BEATS.teamB, "click", 0.9],
];
