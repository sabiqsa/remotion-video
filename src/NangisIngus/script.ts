// Naskah & timeline "kenapa nangis bikin hidung meler?" — si biru (comma cokelat, kaos kuning) menonton film
// sedih, menangis (air mata kedua mata, simetris), hidung meler, lalu mengelap dengan tisu. Konten ≤30 dtk.
// Diringkas dengan kata-kata sendiri dari:
// - Air mata mengalir lewat punctum di sudut dalam mata → kanal → kantung air mata → duktus nasolakrimalis →
//   rongga hidung (anatomi sistem nasolakrimal; American Academy of Ophthalmology).
// - Saat menangis produksi air mata melonjak sehingga banyak yang terbuang ke hidung; cairan hidung saat
//   menangis sebagian besar air mata (ditambah sedikit lendir).
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "nangis = *hidung meler* 😭", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "p1", point: 1, duration: 4.0, lines: [{ text: "air mata *gak cuma* di mata", at: 0.15, sync: "pertama", style: "title" }] },
    { id: "p2", point: 2, duration: 4.6, lines: [{ text: "ada *saluran* ke hidung", at: 0.15, sync: "kedua", style: "title" }] },
    {
      id: "p3",
      point: 3,
      duration: 5.2,
      lines: [
        { text: "air matanya *kebanyakan*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "ngalir ke hidung", at: 2.6, sync: "jadi", style: "body" },
      ],
    },
    { id: "tips", duration: 4.4, lines: [{ text: "itu *air mata* kok 💧", at: 0.15, sync: "jadi", style: "title" }] },
    {
      id: "komen",
      duration: 4.2,
      lines: [
        { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
        { text: "komen & tag temenmu 👇", at: 3.0, sync: "tulis", style: "note" },
      ],
    },
  ],
  VO,
);

export const { SCENES, sceneById, beat, END, S, CONTENT_SECONDS, TOTAL_SECONDS } = SCRIPT;
export const SOURCE = { name: "american academy of ophthalmology", note: "info umum" };

/** Cover: judul + si biru menangis, hidung meler:
 *  npx remotion still NangisIngus "out/Des-Week-1-2026/11-Kenapa Nangis Bikin Hidung Meler-cover.png" --frame=90 --image-format=png */
export const COVER_AT = 1.5;
