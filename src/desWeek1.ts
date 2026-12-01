// Daftar komposisi Des minggu 1 2026 (folder Studio "Des-Week-1-2026"), urut jadwal upload.
import type React from "react";
import type { ClosingCta } from "./brand/BrandClosingPixel";
import { KagetTidur } from "./KagetTidur";
import { TOTAL_SECONDS as KT } from "./KagetTidur/script";
import { Gelitik } from "./Gelitik";
import { TOTAL_SECONDS as GL } from "./Gelitik/script";
import { Kepentok } from "./Kepentok";
import { TOTAL_SECONDS as KP } from "./Kepentok/script";
import { DejaVu } from "./DejaVu";
import { TOTAL_SECONDS as DV } from "./DejaVu/script";
import { GarukGatal } from "./GarukGatal";
import { TOTAL_SECONDS as GG } from "./GarukGatal/script";
import { KukuPapan } from "./KukuPapan";
import { TOTAL_SECONDS as KK } from "./KukuPapan/script";
import { BauMulut } from "./BauMulut";
import { TOTAL_SECONDS as BMu } from "./BauMulut/script";
import { MukaMerah } from "./MukaMerah";
import { TOTAL_SECONDS as MM } from "./MukaMerah/script";
import { Ngiler } from "./Ngiler";
import { TOTAL_SECONDS as NG } from "./Ngiler/script";
import { MimpiLupa } from "./MimpiLupa";
import { TOTAL_SECONDS as ML } from "./MimpiLupa/script";
import { NangisIngus } from "./NangisIngus";
import { TOTAL_SECONDS as NI } from "./NangisIngus/script";
import { TelingaDenging } from "./TelingaDenging";
import { TOTAL_SECONDS as TD } from "./TelingaDenging/script";
import { PegalOlahraga } from "./PegalOlahraga";
import { TOTAL_SECONDS as PO } from "./PegalOlahraga/script";
import { KebeletAir } from "./KebeletAir";
import { TOTAL_SECONDS as KA } from "./KebeletAir/script";

export type ShortEntry = { id: string; component: React.FC<{ cta?: ClosingCta }>; total: number };

export const DES_WEEK_1: ShortEntry[] = [
  { id: "KagetTidur", component: KagetTidur, total: KT },
  { id: "Gelitik", component: Gelitik, total: GL },
  { id: "Kepentok", component: Kepentok, total: KP },
  { id: "DejaVu", component: DejaVu, total: DV },
  { id: "GarukGatal", component: GarukGatal, total: GG },
  { id: "KukuPapan", component: KukuPapan, total: KK },
  { id: "BauMulut", component: BauMulut, total: BMu },
  { id: "MukaMerah", component: MukaMerah, total: MM },
  { id: "Ngiler", component: Ngiler, total: NG },
  { id: "MimpiLupa", component: MimpiLupa, total: ML },
  { id: "NangisIngus", component: NangisIngus, total: NI },
  { id: "TelingaDenging", component: TelingaDenging, total: TD },
  { id: "PegalOlahraga", component: PegalOlahraga, total: PO },
  { id: "KebeletAir", component: KebeletAir, total: KA },
];
