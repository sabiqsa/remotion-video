// Naskah & timeline "kenapa gugup bikin mules?" (cold open drama lebay ala makjang, dimainkan bocil).
// Cold open: drama mewah dimainkan bocil — NYONYA BESAR menyodorkan amplop ("ambil ini... dan tinggalkan anakku"),
// si biru bocil menolak dengan mata berkaca-kaca... lalu perutnya bunyi: "tapi aku butuh toilet." Lari.
// Setelah itu si biru (kembali duduk) menjelaskan faktanya.
// Diringkas dengan kata-kata sendiri dari:
// - Respons stres "lawan atau kabur": saraf simpatis & adrenalin aktif saat gugup.
// - Saat respons stres, aliran darah dialihkan dari saluran cerna ke otot → pencernaan terganggu.
// - Sumbu otak–usus (gut-brain axis): otak & usus terhubung lewat saraf (antara lain saraf vagus), jadi stres
//   bisa mengubah gerak usus → mulas/mules.
// - Napas pelan & dalam membantu menenangkan sistem saraf (info umum).
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import { buildScript, FPS } from "../brand/short/script";
import { VO_LEAD } from "../brand/voiceover";
import { VO } from "./vo.generated";

export { FPS };

const d = (id: "d1" | "d2" | "d3", fb: number) => VO[id]?.duration ?? fb;

/** ketukan cold open (detik dari awal video) */
/** establishing: kamera mundur dari nyala lilin + hujan di jendela ke dua bocil di meja */
const INTRO = 1.2;
/** nyonya menggebrak meja, amplop terbuka, uang beterbangan */
const SLAM = INTRO + 0.05;
const D1 = SLAM + 0.6;
const D1_END = D1 + VO_LEAD + d("d1", 2.6);
const D2 = D1_END + 0.5;
const D2_END = D2 + VO_LEAD + d("d2", 2.0);
/** air segelas mendarat di wajah biru (slow-mo) */
const SPLASH = D2_END + 0.25;
const GROWL = SPLASH + 1.1;
/** tiga potongan cepat ke wajah kaget nyonya */
const TRIPLE = GROWL + 0.6;
const D3 = GROWL + 1.5;
const D3_END = D3 + VO_LEAD + d("d3", 1.6);
const RUN = D3_END + 0.1;
/** kalung mutiara nyonya putus */
const BREAK = RUN + 0.95;
/** gambar membeku sepia + stempel MULES!! */
const FREEZE = RUN + 1.45;
export const DRAMA = { INTRO, SLAM, D1, D1_END, D2, D2_END, SPLASH, GROWL, TRIPLE, D3, D3_END, RUN, BREAK, FREEZE, END: RUN + 2.35 };

export const SCRIPT = buildScript(
  [
    {
      id: "hook",
      duration: DRAMA.END,
      lines: [{ text: "gugup malah *mules?* 😰", at: FREEZE + 0.3, style: "hook" }],
    },
    {
      id: "p1",
      point: 1,
      duration: 4.8,
      lines: [
        { text: "otak *mode darurat*", at: 0.15, sync: "pertama", style: "title" },
        { text: "lawan atau kabur", at: 2.8, sync: "lawan", style: "body" },
      ],
    },
    {
      id: "p2",
      point: 2,
      duration: 4.8,
      lines: [
        { text: "darah *pindah*", at: 0.15, sync: "kedua", style: "title" },
        { text: "dari perut ke otot", at: 1.6, sync: "perut", style: "body" },
      ],
    },
    {
      id: "p3",
      point: 3,
      duration: 5.6,
      lines: [
        { text: "usus ikut *panik*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "otak & usus nyambung saraf", at: 1.4, sync: "otak", style: "body" },
      ],
    },
    {
      id: "tips",
      duration: 5.0,
      lines: [
        { text: "*tarik napas* pelan", at: 0.15, sync: "tipsnya", style: "title" },
        { text: "4 detik masuk, 4 detik keluar", at: 2.2, sync: "empat", style: "body" },
      ],
    },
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
  { hook: DRAMA.END },
);

export const { SCENES, sceneById, beat, END, S, CONTENT_SECONDS, TOTAL_SECONDS } = SCRIPT;

/** dialog cold open: [id klip, siapa, teks subtitle, mulai] */
export const DIALOG: { id: "d1" | "d2" | "d3"; who: "nyonya" | "biru"; text: string; at: number }[] = [
  { id: "d1", who: "nyonya", text: "ambil ini... dan tinggalkan anakku.", at: D1 },
  { id: "d2", who: "biru", text: "aku tidak butuh uangmu...", at: D2 },
  { id: "d3", who: "biru", text: "tapi aku butuh toilet.", at: D3 },
];

export const SOURCE = { name: "respons stres & sumbu otak–usus", note: "info umum" };

/** Cover: close-up si biru berkaca-kaca + subtitle "aku tidak butuh uangmu..."
 *  npx remotion still GugupMules "out/Des-Week-2-2026/Kenapa Gugup Malah Mules-cover.png" --frame=<COVER_AT*60> --image-format=png */
export const COVER_AT = 6.0;
