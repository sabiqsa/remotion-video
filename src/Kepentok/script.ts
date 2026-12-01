// Naskah & timeline "kenapa kelingking kaki kepentok sakit banget?" — si biru (bowl merah bata, jaket kuning)
// menendang kaki meja, melompat-lompat kesakitan, lalu duduk di bangku memegangi jari kakinya.
// Diringkas dengan kata-kata sendiri dari:
// - Ujung jari kaki punya banyak ujung saraf (nosiseptor) dan sedikit lapisan lemak/bantalan pelindung.
// - Momentum kaki yang sedang melangkah membuat gaya benturan besar pada area kecil.
// - Dua gelombang nyeri: serabut saraf A-delta (cepat, tajam) lalu serabut C (lambat, berdenyut).
// - Teori gerbang nyeri (Melzack & Wall 1965): menggosok/mengusap mengirim sinyal sentuh yang meredam nyeri.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "kepentok *sakit banget* 😫", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    {
      id: "p1",
      point: 1,
      duration: 5.0,
      lines: [
        { text: "penuh *saraf*", at: 0.15, sync: "pertama", style: "title" },
        { text: "bantalannya tipis", at: 2.6, sync: "tapi", style: "body" },
      ],
    },
    { id: "p2", point: 2, duration: 4.5, lines: [{ text: "benturan *keras* 💥", at: 0.15, sync: "kedua", style: "title" }] },
    {
      id: "p3",
      point: 3,
      duration: 5.0,
      lines: [
        { text: "sakitnya *dua kali*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "tajam → nyut-nyutan", at: 2.5, sync: "tajam", style: "body" },
      ],
    },
    { id: "tips", duration: 4.5, lines: [{ text: "*gosok* yang sakit", at: 0.15, sync: "tipsnya", style: "title" }] },
    {
      id: "komen",
      duration: 4.0,
      lines: [
        { text: "kamu tim *mana?*", at: 0.15, sync: "kamu", style: "title" },
        { text: "komen & tag temenmu 👇", at: 2.8, sync: "tulis", style: "note" },
      ],
    },
  ],
  VO,
);

export const { SCENES, sceneById, beat, END, S, CONTENT_SECONDS, TOTAL_SECONDS } = SCRIPT;
export const SOURCE = { name: "melzack & wall 1965 · info anatomi", note: "info umum" };

/** Cover: judul + si biru melompat kesakitan:
 *  npx remotion still Kepentok "out/Des-Week-1-2026/3-Kenapa Kelingking Kaki Kepentok Sakit Banget-cover.png" --frame=60 --image-format=png */
export const COVER_AT = 1.0;
