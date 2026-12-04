// Daftar komposisi Des minggu 1 2026 (folder Studio "Des-Week-1-2026"), urut jadwal upload.
import type React from "react";
import type { ClosingCta } from "./brand/BrandClosingPixel";
import type { Scene } from "./brand/short/script";
import { KagetTidur } from "./KagetTidur";
import { SCENES as KT_S, TOTAL_SECONDS as KT } from "./KagetTidur/script";
import { Gelitik } from "./Gelitik";
import { SCENES as GL_S, TOTAL_SECONDS as GL } from "./Gelitik/script";
import { Kepentok } from "./Kepentok";
import { SCENES as KP_S, TOTAL_SECONDS as KP } from "./Kepentok/script";
import { DejaVu } from "./DejaVu";
import { SCENES as DV_S, TOTAL_SECONDS as DV } from "./DejaVu/script";
import { GarukGatal } from "./GarukGatal";
import { SCENES as GG_S, TOTAL_SECONDS as GG } from "./GarukGatal/script";
import { KukuPapan } from "./KukuPapan";
import { SCENES as KK_S, TOTAL_SECONDS as KK } from "./KukuPapan/script";
import { BauMulut } from "./BauMulut";
import { SCENES as BMu_S, TOTAL_SECONDS as BMu } from "./BauMulut/script";
import { MukaMerah } from "./MukaMerah";
import { SCENES as MM_S, TOTAL_SECONDS as MM } from "./MukaMerah/script";
import { Ngiler } from "./Ngiler";
import { SCENES as NG_S, TOTAL_SECONDS as NG } from "./Ngiler/script";
import { MimpiLupa } from "./MimpiLupa";
import { SCENES as ML_S, TOTAL_SECONDS as ML } from "./MimpiLupa/script";
import { NangisIngus } from "./NangisIngus";
import { SCENES as NI_S, TOTAL_SECONDS as NI } from "./NangisIngus/script";
import { TelingaDenging } from "./TelingaDenging";
import { SCENES as TD_S, TOTAL_SECONDS as TD } from "./TelingaDenging/script";
import { PegalOlahraga } from "./PegalOlahraga";
import { SCENES as PO_S, TOTAL_SECONDS as PO } from "./PegalOlahraga/script";
import { KebeletAir } from "./KebeletAir";
import { SCENES as KA_S, TOTAL_SECONDS as KA } from "./KebeletAir/script";

export type ShortEntry = { id: string; component: React.FC<{ cta?: ClosingCta }>; total: number; scenes: Scene[] };

export const DES_WEEK_1: ShortEntry[] = [
  { id: "KagetTidur", component: KagetTidur, total: KT, scenes: KT_S },
  { id: "Gelitik", component: Gelitik, total: GL, scenes: GL_S },
  { id: "Kepentok", component: Kepentok, total: KP, scenes: KP_S },
  { id: "DejaVu", component: DejaVu, total: DV, scenes: DV_S },
  { id: "GarukGatal", component: GarukGatal, total: GG, scenes: GG_S },
  { id: "KukuPapan", component: KukuPapan, total: KK, scenes: KK_S },
  { id: "BauMulut", component: BauMulut, total: BMu, scenes: BMu_S },
  { id: "MukaMerah", component: MukaMerah, total: MM, scenes: MM_S },
  { id: "Ngiler", component: Ngiler, total: NG, scenes: NG_S },
  { id: "MimpiLupa", component: MimpiLupa, total: ML, scenes: ML_S },
  { id: "NangisIngus", component: NangisIngus, total: NI, scenes: NI_S },
  { id: "TelingaDenging", component: TelingaDenging, total: TD, scenes: TD_S },
  { id: "PegalOlahraga", component: PegalOlahraga, total: PO, scenes: PO_S },
  { id: "KebeletAir", component: KebeletAir, total: KA, scenes: KA_S },
];
