// Cetak timeline PilekHambar (detik absolut) sebagai JSON — dipakai scripts/make_bgm_pilek.py.
import { BEATS } from "../src/PilekHambar/beats";
import { DRAMA, END, S } from "../src/PilekHambar/script";

console.log(
  JSON.stringify({
    slam: BEATS.slam, scratch: BEATS.scratch,
    D4: DRAMA.D4, deny: BEATS.deny, freeze: BEATS.freeze, p1: S("p1"),
    D9: DRAMA.D9, cliff: BEATS.cliff, freeze2: BEATS.freeze2, p3: S("p3"),
    tips: S("tips"), enak: BEATS.enak, whisper: BEATS.whisper,
    slump: BEATS.slump, komenEnd: END("komen"),
  }),
);
