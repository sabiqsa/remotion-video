// Naskah & timeline "kenapa pas pilek makanan jadi hambar?" — format MICRODRAMA ±70 dtk (3 babak + cliffhanger),
// fakta disampaikan lewat dialog (tanpa narator). Semua suara = klip dialog d1–d14 (tidak ada klip per scene).
// Babak 1 (hook) "HAMBAR!": mertua mencicipi sop menantu (si biru, seragam chef) → "HAMBAR!" (banting sendok, petir)
//   → biru menuang SEMUA garam sambil menangis → HATCHIII! → "ibu lagi pilek." → "ibu NGGAK pilek!" (freeze).
// Babak 2 (p1–p2) "Ujian Lidah": tutup hidung + makan permen → "kok kayak makan kertas?" → fakta 1 (rasa dari hidung)
//   → fakta 2 (lidah cuma 5 rasa) → cliffhanger "terus kenapa sop kamu tetap nggak ada rasanya?!" (petir, freeze).
// Babak 3 (p3–tips) "Sop Penebusan": fakta 3 (aroma lewat belakang tenggorokan, ketutup ingus) → sop jahe hangat
//   → srooot, hidung lega → "ENAK!" → pegangan tangan haru → twist "tapi yang tadi tetap keasinan." → komen.
// Diringkas dengan kata-kata sendiri dari:
// - "Rasa" (flavor) = pengecap di lidah + penciuman; aroma makanan naik ke rongga hidung lewat belakang tenggorokan
//   (penciuman retronasal), jadi sebagian besar kesan rasa datang dari hidung.
// - Saat pilek, hidung tersumbat lendir/bengkak → aroma tidak sampai ke reseptor penciuman → makanan terasa hambar.
// - Lidah hanya mengenali rasa dasar: manis, asin, asam, pahit, gurih (umami).
// - Saat pilek: makanan hangat beraroma kuat lebih terasa; menambah garam berlebihan tidak memperbaiki rasa (info umum).
// Waktu dalam DETIK (absolut dari awal video). Tandai kata kunci dengan *bintang*.

import { buildScript, FPS } from "../brand/short/script";
import { VO_LEAD, wordTime } from "../brand/voiceover";
import { VO } from "./vo.generated";

export { FPS };

export type DialogId = "d1" | "d2" | "d3" | "d4" | "d5" | "d6" | "d7" | "d8" | "d9" | "d10" | "d11" | "d12" | "d13" | "d14";
/** durasi klip dialog (fallback bila suara belum ada) */
const d = (id: DialogId, fb: number) => VO[id]?.duration ?? fb;
/** detik selesai dialog yang mulai di `at` */
const fin = (id: DialogId, at: number, fb: number) => at + VO_LEAD + d(id, fb);
/** detik absolut sebuah kata di dialog yang mulai di `at` */
export const dw = (id: DialogId, at: number, word: string, fb: number) => at + VO_LEAD + (wordTime(VO[id], word) ?? fb);

/* ------------------------------ babak 1: HAMBAR! ------------------------------ */

/** establishing: kamera mundur dari uap sop + hujan di jendela ke meja makan */
const INTRO = 1.2;
/** biru menyodorkan mangkuk sop ke mertua */
const SERVE = INTRO + 0.05;
/** mertua menyendok & mencicipi (sendok sampai mulut di SIP) */
const TASTE = SERVE + 0.75;
const SIP = TASTE + 0.45;
/** jeda tegang (zoom dung ×3) lalu bentakan */
const D1 = SIP + 1.1;
const D1_END = fin("d1", D1, 1.8);
/** biru menuang seluruh garam (slow-mo) sambil menangis */
const SALT = D1_END + 0.3;
const D2 = SALT + 0.9;
const D2_END = fin("d2", D2, 2.2);
/** cicip kedua, wajah datar, lalu "ha... ha... HATCHIII!" */
const TASTE2 = D2_END + 0.15;
const WINDUP = TASTE2 + 0.9;
const SNEEZE = WINDUP + 0.95;
const SCRATCH = SNEEZE + 0.95;
const D3 = SCRATCH + 0.3;
const D3_END = fin("d3", D3, 1.2);
/** mertua ngeyel (gebrak meja) → freeze cliffhanger 1 */
const D4 = D3_END + 0.35;
const D4_END = fin("d4", D4, 3.0);
const FREEZE = D4_END + 0.25;
const HOOK_END = FREEZE + 1.1;

/* ------------------------------ babak 2: ujian lidah ------------------------------ */

/** p1: permen disodorkan → hidung dijepit → dikunyah sombong → bingung → fakta 1 */
const D5 = HOOK_END + 0.3;
const D5_END = fin("d5", D5, 3.5);
const EAT = D5_END + 0.45;
const D6 = EAT + 1.5;
const D6_END = fin("d6", D6, 1.6);
const D7 = D6_END + 0.3;
const D7_END = fin("d7", D7, 4.0);
const P1_END = D7_END + 0.35;
/** p2: lima rasa → mertua berdiri, gebrak meja → freeze cliffhanger 2 */
const D8 = P1_END + 0.2;
const D8_END = fin("d8", D8, 7.5);
const D9 = D8_END + 0.4;
const D9_END = fin("d9", D9, 3.0);
const FREEZE2 = D9_END + 0.2;
const P2_END = FREEZE2 + 0.9;

/* ------------------------------ babak 3: sop penebusan ------------------------------ */

/** p3: fakta 3 (sop jahe baru disodorkan di tips, tepat pada "bikinin") */
const D10 = P2_END + 0.6;
const D10_END = fin("d10", D10, 6.0);
const P3_END = D10_END + 0.3;
/** tips: sop jahe → srooot → seruput → ENAK! → pegangan tangan haru → twist keasinan → biru lemas */
const D11 = P3_END + 0.2;
const D11_END = fin("d11", D11, 3.5);
const SNIFF = D11_END + 0.2;
const SIP2 = SNIFF + 1.0;
const D12 = SIP2 + 0.7;
const D12_END = fin("d12", D12, 0.7);
const HUG = D12_END + 0.15;
const D13 = HUG + 1.7;
const D13_END = fin("d13", D13, 2.0);
const SLUMP = D13_END + 0.1;
const TIPS_END = SLUMP + 1.1;
/** komen: biru menoleh ke kamera */
const D14 = TIPS_END + 0.15;
const D14_END = fin("d14", D14, 4.8);
const KOMEN_END = D14_END + 0.5;

export const DRAMA = {
  INTRO, SERVE, TASTE, SIP, D1, D1_END, SALT, D2, D2_END, TASTE2, WINDUP, SNEEZE, SCRATCH, D3, D3_END, D4, D4_END, FREEZE,
  END: HOOK_END,
  D5, D5_END, EAT, D6, D6_END, D7, D7_END, D8, D8_END, D9, D9_END, FREEZE2,
  D10, D10_END, D11, D11_END, SNIFF, SIP2, D12, D12_END, HUG, D13, D13_END, SLUMP, D14, D14_END,
};

/** baris teks layar: `abs` = detik absolut, diubah ke relatif scene */
const rel = (start: number, lines: { text: string; abs: number; style: "title" | "body" | "note" | "hook" }[]) =>
  lines.map(({ abs, ...l }) => ({ ...l, at: Math.max(0.05, abs - start) }));

export const SCRIPT = buildScript(
  [
    {
      id: "hook",
      duration: HOOK_END,
      lines: [{ text: "pas pilek makanan *hambar?* 🤧", at: FREEZE + 0.3, style: "hook" }],
    },
    {
      id: "p1",
      point: 1,
      duration: P1_END - HOOK_END,
      lines: rel(HOOK_END, [
        { text: "rasa itu *dari hidung*", abs: dw("d7", D7, "hidung", 2.0) - 0.06, style: "title" },
        { text: "bukan cuma lidah", abs: dw("d7", D7, "bukan", 2.8) - 0.06, style: "body" },
      ]),
    },
    {
      id: "p2",
      point: 2,
      duration: P2_END - P1_END,
      lines: rel(P1_END, [
        { text: "lidah cuma *5 rasa*", abs: dw("d8", D8, "lima", 1.4) - 0.06, style: "title" },
        { text: "manis asin asam pahit gurih", abs: dw("d8", D8, "manis", 2.6) - 0.06, style: "body" },
      ]),
    },
    {
      id: "p3",
      point: 3,
      duration: P3_END - P2_END,
      lines: rel(P2_END, [
        { text: "aroma *ketutup ingus*", abs: dw("d10", D10, "ketutup", 4.6) - 0.06, style: "title" },
        { text: "lewat belakang tenggorokan", abs: dw("d10", D10, "belakang", 2.2) - 0.06, style: "body" },
      ]),
    },
    {
      id: "tips",
      duration: TIPS_END - P3_END,
      lines: rel(P3_END, [
        { text: "makan yang *hangat*", abs: dw("d11", D11, "hangat", 2.0) - 0.06, style: "title" },
        { text: "wangi kuat, garam secukupnya", abs: dw("d11", D11, "wanginya", 2.6) - 0.06, style: "body" },
      ]),
    },
    {
      id: "komen",
      duration: KOMEN_END - TIPS_END,
      lines: rel(TIPS_END, [
        { text: "kamu tim *mana?*", abs: D14 + 0.15, style: "title" },
        { text: "komen & tag temenmu 👇", abs: dw("d14", D14, "tulis", 3.8) - 0.06, style: "note" },
      ]),
    },
  ],
  VO,
  { hook: HOOK_END },
);

export const { SCENES, sceneById, beat, END, S, CONTENT_SECONDS, TOTAL_SECONDS } = SCRIPT;

/** dialog: id klip, siapa, teks subtitle, mulai (bersin & srooot = efek suara, bukan dialog) */
export const DIALOG: { id: DialogId; who: "mertua" | "biru"; text: string; at: number; whisper?: boolean }[] = [
  { id: "d1", who: "mertua", text: "ini masakan apa?! HAMBAR!", at: D1 },
  { id: "d2", who: "biru", text: "tapi bu... garamnya udah segenggam...", at: D2 },
  { id: "d3", who: "biru", text: "...ibu lagi pilek, hidungnya mampet.", at: D3 },
  { id: "d4", who: "mertua", text: "ibu NGGAK pilek! lidah ibu paling tajam se-kompleks!", at: D4 },
  { id: "d5", who: "biru", text: "kalau gitu, bu... coba tutup hidung, terus makan permen ini.", at: D5 },
  { id: "d6", who: "mertua", text: "kok... kayak makan kertas?", at: D6 },
  { id: "d7", who: "biru", text: "rasa makanan itu sebagian besar dari hidung, bu. bukan cuma lidah.", at: D7 },
  { id: "d8", who: "biru", text: "lidah cuma kenal 5 rasa: manis, asin, asam, pahit, gurih. sisanya kerjaan hidung.", at: D8 },
  { id: "d9", who: "mertua", text: "terus... kenapa sop kamu tetap nggak ada rasanya?!", at: D9 },
  { id: "d10", who: "biru", text: "aroma makanan naik ke hidung lewat belakang tenggorokan, bu. pas pilek, jalurnya ketutup ingus.", at: D10 },
  { id: "d11", who: "biru", text: "makanya saya bikinin sop jahe hangat. wanginya kuat.", at: D11 },
  { id: "d12", who: "mertua", text: "...ENAK!", at: D12 },
  { id: "d13", who: "mertua", text: "(bisik) ...tapi yang tadi tetap keasinan.", at: D13, whisper: true },
  { id: "d14", who: "biru", text: "pas pilek, kamu tim nambah sambel, atau tim nambah kecap? tulis di komen.", at: D14 },
];

export const SOURCE = { name: "penciuman & indra perasa", note: "info umum" };

/** Cover: close-up mertua membanting sendok + subtitle "ini masakan apa?! HAMBAR!"
 *  npx remotion still PilekHambar "out/Des-Week-2-2026/Kenapa Pas Pilek Makanan Hambar-cover.png" --frame=<COVER_AT*60> --image-format=png */
export const COVER_AT = D1 + VO_LEAD + 1.4;
