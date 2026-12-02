// Naskah & timeline "kenapa muka jadi merah pas malu?" — si biru (spiky hitam, hoodie merah) digoda "ciee",
// mukanya memerah dan menutup kedua pipi. Format pendek: konten ≤30 dtk + closing.
// Diringkas dengan kata-kata sendiri dari:
// - Saat malu, sistem saraf simpatik melepas adrenalin; pembuluh darah di wajah melebar → aliran darah naik
//   (Drummond; ringkasan American Psychological Association).
// - Kulit pipi relatif tipis & kaya kapiler, jadi warnanya mudah terlihat.
// - Dijk dkk. (2011, Emotion): orang yang tersipu dinilai lebih bisa dipercaya / tulus.
// Waktu dalam DETIK. Tandai kata kunci dengan *bintang*; `sync` = kata narasi pemicu.

import type { AskId, AskLine } from "../brand/short/askers";
import { buildScript, FPS } from "../brand/short/script";
import { VO } from "./vo.generated";

export { FPS };

export const SCRIPT = buildScript(
  [
    { id: "hook", duration: 3.0, lines: [{ text: "malu = *muka merah* 😳", at: 0.15, sync: "kenapa", style: "hook", instant: true }] },
    { id: "q1", duration: 1.8, lines: [] },
    { id: "p1", point: 1, duration: 4.0, lines: [{ text: "tubuh keluarin *adrenalin*", at: 0.15, sync: "pertama", style: "title" }] },
    {
      id: "p2",
      point: 2,
      duration: 5.4,
      lines: [
        { text: "pembuluh darah *melebar*", at: 0.15, sync: "kedua", style: "title" },
        { text: "darah ngalir lebih banyak", at: 3.0, sync: "darah", style: "body" },
      ],
    },
    { id: "q2", duration: 1.9, lines: [] },
    {
      id: "p3",
      point: 3,
      duration: 5.0,
      lines: [
        { text: "kulit wajah *tipis*", at: 0.15, sync: "ketiga", style: "title" },
        { text: "jadi merahnya kelihatan", at: 3.0, sync: "jadi", style: "body" },
      ],
    },
    { id: "q3", duration: 1.8, lines: [] },
    { id: "tips", duration: 4.0, lines: [{ text: "kelihatan *lebih jujur* 😊", at: 0.15, sync: "tapi", style: "title" }] },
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
/** format "warga bertanya" gaya dracin: A menyela di q1 & q3, B di q2 (gelar dracin + topik) */
export const ASK_LINES: Record<AskId, AskLine> = {
  q1: {"text": "aku juga! merah kayak tomat!", "gesture": "cheeks", "name": "NONA TOMAT", "role": "merah tiap dipuji", "hit": "tomat!"},
  q2: {"text": "kok bisa kelihatan banget?!", "gesture": "chin", "name": "JENDERAL MUKA DATAR", "role": "ekspresi tak pernah berubah", "hit": "kelihatan"},
  q3: {"text": "malu-maluin gak sih?!", "gesture": "plead", "hit": "malu-maluin"},
};
export const HOOK_LINE = "kenapa mukaku merah pas malu?!";

export const SOURCE = { name: "APA · dijk dkk. 2011 (emotion)", note: "info umum" };

/** Cover: judul + si biru memerah menutup pipi:
 *  npx remotion still MukaMerah "out/Des-Week-1-2026/8-Kenapa Muka Merah Pas Malu-cover.png" --frame=100 --image-format=png */
export const COVER_AT = 1.65;
