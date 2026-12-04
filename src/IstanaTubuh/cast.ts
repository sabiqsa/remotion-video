// Para tokoh "Istana Tubuh": si biru (tabib dadakan), kaisar, kasim, dan pasien-pasien yang diambil dari tokoh
// penanya short Des week 1 (tampilan sama persis dengan short-nya supaya penonton langsung kenal).

import type { Wardrobe } from "../brand/wardrobe";

export type ActorId =
  | "biru"
  | "kaisar"
  | "kasim"
  | "naga"
  | "mangap"
  | "tomat"
  | "datar"
  | "sandal"
  | "baja"
  | "dejavu"
  | "kebelet"
  | "garuk"
  | "bantal"
  | "rebahan";

export type Actor = {
  name: string;
  role: string;
  wardrobe: Wardrobe;
  colors: Record<string, string>;
  /** sisi kartu nama */
  side?: "left" | "right";
};

const PANTS = "#2f3a4b";

export const CAST: Record<ActorId, Actor> = {
  biru: {
    name: "TABIB DADAKAN",
    role: "dilantik tadi pagi",
    wardrobe: { hair: "comma", outfit: "doctor", accessories: ["stethoscope"] },
    colors: { shirt: "#fbfbfb", hair: "#3a2418", pants: PANTS },
    side: "left",
  },
  kaisar: {
    name: "KAISAR",
    role: "penguasa istana tubuh",
    wardrobe: { hair: "side", outfit: "jacket", accessories: ["crown"] },
    colors: { shirt: "#e0a526", hair: "#1b1b22", pants: "#8a1020" },
    side: "right",
  },
  kasim: {
    name: "KASIM CEMPRENG",
    role: "pengumum segala hal",
    wardrobe: { hair: "bald", outfit: "shirt", accessories: ["official_hat"] },
    colors: { shirt: "#5a2a82", hair: "#1b1b22", pants: "#1b1b22" },
    side: "left",
  },
  naga: {
    name: "SELIR NAPAS NAGA",
    role: "pagi-pagi menyemburkan api",
    wardrobe: { hair: "curly", outfit: "hoodie", accessories: [] },
    colors: { shirt: "#7ee081", hair: "#3a2418", pants: PANTS },
  },
  mangap: {
    name: "TUAN MUDA MANGAP",
    role: "tidur mulut terbuka lebar",
    wardrobe: { hair: "bowl", outfit: "shirt", accessories: [] },
    colors: { shirt: "#ffd84d", hair: "#1b1b22", pants: PANTS },
  },
  tomat: {
    name: "NONA TOMAT",
    role: "merah tiap dipuji",
    wardrobe: { hair: "ponytail", outfit: "tee", accessories: [] },
    colors: { shirt: "#ff8f3d", hair: "#6b3f22", pants: PANTS },
  },
  datar: {
    name: "JENDERAL MUKA DATAR",
    role: "ekspresi tak pernah berubah",
    wardrobe: { hair: "bowl", outfit: "jacket", accessories: ["sunglasses"] },
    colors: { shirt: "#2f3a4b", hair: "#1b1b22", pants: "#1b1b22" },
  },
  sandal: {
    name: "SELIR SANDAL JEPIT",
    role: "korban ujung meja",
    wardrobe: { hair: "curly", outfit: "tee", accessories: [] },
    colors: { shirt: "#7ef0c8", hair: "#6b3f22", pants: PANTS },
  },
  baja: {
    name: "JENDERAL KAKI BAJA",
    role: "katanya gak pernah kesakitan",
    wardrobe: { hair: "spiky", outfit: "jacket", accessories: ["sunglasses"] },
    colors: { shirt: "#3e7bfa", hair: "#1b1b22", pants: PANTS },
  },
  dejavu: {
    name: "PUTRI DEJA VU",
    role: "hidup dua kali katanya",
    wardrobe: { hair: "curly", outfit: "tee", accessories: [] },
    colors: { shirt: "#ffb347", hair: "#e5484d", pants: PANTS },
  },
  kebelet: {
    name: "NONA KEBELET",
    role: "selalu dekat toilet",
    wardrobe: { hair: "curly", outfit: "tee", accessories: [] },
    colors: { shirt: "#ff7eb6", hair: "#1b1b22", pants: PANTS },
  },
  garuk: {
    name: "PENDEKAR GARUK",
    role: "kuku tak pernah istirahat",
    wardrobe: { hair: "spiky", outfit: "tee", accessories: [] },
    colors: { shirt: "#7ab8ff", hair: "#e8c15a", pants: PANTS },
  },
  bantal: {
    name: "PUTRI BANTAL BASAH",
    role: "pulau iler tiap pagi",
    wardrobe: { hair: "curly", outfit: "shirt", accessories: [] },
    colors: { shirt: "#9fd3ff", hair: "#e8c15a", pants: PANTS },
  },
  rebahan: {
    name: "PENDEKAR REBAHAN",
    role: "olahraga setahun sekali",
    wardrobe: { hair: "comma", outfit: "hoodie", accessories: [] },
    colors: { shirt: "#8fb0ff", hair: "#3a2418", pants: PANTS },
  },
};

export const PATIENTS: ActorId[] = ["naga", "mangap", "tomat", "datar", "sandal", "baja", "dejavu", "kebelet", "garuk", "bantal", "rebahan"];
