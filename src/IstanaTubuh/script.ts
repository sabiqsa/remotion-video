// Naskah & timeline "ISTANA TUBUH — Eps. 1: Tabib Dadakan" (special mingguan, drama dracin ±2 menit).
// Si biru diangkat jadi tabib istana; kaisar menitahkan semua pasien sembuh sebelum matahari terbenam, atau
// dihukum lari pagi tiap hari. Pasien = tokoh penanya short Des week 1. Fakta diringkas dari short-nya masing-masing
// (bau mulut pagi, muka merah pas malu, kelingking kepentok, deja vu, hypnic jerk).
//
// Timeline dibangun dari daftar BEAT berurutan: `line` (satu kalimat satu tokoh, durasi = suaranya) atau
// `act` (aksi tanpa dialog: gas napas naga, uap, rewind, judul, dsb.). Waktu dalam DETIK.

import type { FaceState } from "../brand/cartoonBody";
import { PIXEL_CLOSING_QUICK_SECONDS } from "../brand/BrandClosingPixel";
import { VO_LEAD, VoClip, wordTime } from "../brand/voiceover";
import type { ActorId } from "./cast";
import { VO } from "./vo.generated";

export const FPS = 60;

/** gestur badan saat bicara */
export type Gest = "none" | "point" | "cheeks" | "chin" | "plead" | "armsUp" | "bow" | "cough" | "fist";
/**
 * bidikan: cu = close-up pembicara (3/4 dari arah lawan bicara), two = berdua tabib + pasien, wide = seluruh aula,
 * throne = lebar ke arah tahta, kaisarLow = low angle kaisar, triple = reaksi tiga sudut ala dracin
 */
export type Shot = "cu" | "two" | "wide" | "throne" | "kaisarLow" | "triple" | "ots" | "dolly";
/** panggung (siapa berdiri di mana) */
export type Stage = "crowd" | "court" | "naga" | "tomat" | "sandal" | "dejavu" | "montage" | "senja" | "end";

type LineDef = {
  kind: "line";
  id: string;
  who: ActorId;
  /** file suara (default = id), mis. l31b memutar ulang l31 */
  clip?: string;
  /** teks di balon (default = teks klip dari naskah suara) */
  text: string;
  /** jeda sebelum kalimat (default 0.12) */
  gap?: number;
  shot?: Shot;
  gest?: Gest;
  mood?: FaceState;
  /** kata yang diberi tekanan (punch kamera + kepala) */
  hit?: string;
};
type ActDef = { kind: "act"; id: string; dur: number; shot?: Shot; gap?: number };
type BeatDef = LineDef | ActDef;

const L = (id: string, who: ActorId, text: string, o: Partial<LineDef> = {}): LineDef => ({ kind: "line", id, who, text, ...o });
const A = (id: string, dur: number, o: Partial<ActDef> = {}): ActDef => ({ kind: "act", id, dur, ...o });

const SHOCK: FaceState = { shock: 0.9, surprise: 1 };
const PROUD: FaceState = { smile: 0.6, surprise: 0.2 };
const GRAVE: FaceState = { frown: 0.6, angry: 0.25 };
const FLAT: FaceState = {};
const SAD: FaceState = { sad: 0.8, frown: 0.2 };

export const STAGES: [string, Stage][] = [
  ["l01", "crowd"],
  ["l03", "court"],
  ["babak1", "naga"],
  ["babak2", "tomat"],
  ["babak3", "sandal"],
  ["babak4", "dejavu"],
  ["l35", "montage"],
  ["sunset", "senja"],
  ["l47", "end"],
];

export const BEATS_DEF: BeatDef[] = [
  // ── cold open: pasien menyerbu ──
  A("open", 0.5, { shot: "wide", gap: 0 }),
  L("l01", "kasim", "tabib! tabib! seluruh istana minta diperiksa!", { shot: "wide", gest: "armsUp", mood: SHOCK, hit: "seluruh", gap: 0 }),
  L("l02", "biru", "satu-satu dong... aku baru dilantik tadi pagi.", { shot: "cu", gest: "plead", mood: { sad: 0.5, sweat: 0.8, surprise: 0.4 } }),
  // ── titah kaisar ──
  A("gong", 0.7, { shot: "throne" }),
  L("l03", "kasim", "hormat! kaisar tiba!", { shot: "cu", gest: "bow", mood: PROUD, hit: "kaisar" }),
  L("l04", "kaisar", "tabib baru. sembuhkan semua orang, sebelum matahari terbenam.", { shot: "kaisarLow", mood: GRAVE, hit: "terbenam" }),
  L("l05", "biru", "kalau gagal, yang mulia?", { shot: "cu", mood: { sweat: 0.6, surprise: 0.5 } }),
  L("l06", "kaisar", "kau harus... lari pagi. setiap hari.", { shot: "kaisarLow", gest: "fist", mood: { angry: 0.7, frown: 0.6 }, hit: "lari" }),
  A("kaget1", 1.3, { shot: "dolly", gap: 0.05 }),
  L("l07", "biru", "hamba mohon hukuman mati saja, yang mulia.", { shot: "cu", gest: "plead", mood: { sad: 1, pale: 0.5, sweat: 1 }, gap: 0.45 }),
  A("title", 2.6, { shot: "throne", gap: 0.2 }),
  // ── pasien 1: selir napas naga ──
  A("babak1", 1.5, { shot: "wide" }),
  L("l08", "kasim", "pasien pertama! selir napas naga!", { shot: "cu", gest: "armsUp", mood: PROUD }),
  L("l09", "naga", "selamat pagi, tabib.", { shot: "cu", mood: { smile: 0.8, blush: 0.6 } }),
  A("gas", 1.1, { shot: "two", gap: 0 }),
  L("l10", "biru", "uhuk! ini... senjata kerajaan?", { shot: "cu", gest: "cough", mood: { pain: 0.8, shock: 0.6, pale: 0.6 }, hit: "senjata" }),
  L("l11", "naga", "tiap bangun tidur, napas hamba memang begini.", { shot: "cu", gest: "plead", mood: SAD }),
  L("l12", "biru", "pas tidur, ludah berkurang. bakteri di mulut jadi pesta semalaman.", { shot: "two", gest: "point", mood: { smile: 0.3 }, hit: "pesta" }),
  L("l13", "mangap", "hamba tidurnya mangap, tabib.", { shot: "cu", gest: "chin", mood: { surprise: 0.5, open: 0.6 } }),
  L("l14", "biru", "nah, mangap bikin mulut makin kering. makin bau.", { shot: "two", gest: "point", hit: "bau" }),
  L("l15", "biru", "resepnya: sikat gigi, sikat lidah, minum air.", { shot: "cu", gest: "fist", mood: PROUD }),
  L("l16", "naga", "terima kasih, tabiiib!", { shot: "two", gest: "armsUp", mood: { smile: 1, blush: 0.8 } }),
  A("gas2", 1.3, { shot: "two", gap: 0 }),
  // ── pasien 2: nona tomat ──
  A("babak2", 1.5, { shot: "wide" }),
  L("l17", "kasim", "pasien kedua! nona tomat!", { shot: "cu", gest: "armsUp", mood: PROUD }),
  L("l18", "datar", "bajumu bagus.", { shot: "cu", mood: FLAT }),
  L("l19", "tomat", "aaa! jangan dipuji!", { shot: "cu", gest: "cheeks", mood: { shock: 0.6, surprise: 1, blush: 1 }, hit: "dipuji" }),
  A("steam", 1.0, { shot: "two", gap: 0 }),
  L("l20", "datar", "aku salah apa?", { shot: "cu", mood: FLAT }),
  L("l21", "biru", "pas malu, tubuh ngeluarin adrenalin. pembuluh darah di pipi melebar, jadi merah.", { shot: "two", gest: "point", hit: "merah" }),
  L("l22", "datar", "jadi... aku tidak boleh memuji?", { shot: "cu", gest: "chin", mood: FLAT }),
  L("l23", "biru", "boleh. tapi jangan pakai muka kayak mau perang.", { shot: "cu", mood: { smile: 0.5, frown: 0.3 }, hit: "perang" }),
  A("tss", 0.7, { shot: "cu", gap: 0 }),
  // ── pasien 3: selir sandal jepit ──
  A("babak3", 1.5, { shot: "wide" }),
  L("l24", "kasim", "pasien ketiga! selir sandal jepit!", { shot: "cu", gest: "armsUp", mood: PROUD }),
  A("walk", 1.0, { shot: "two", gap: 0 }),
  L("l25", "sandal", "aduhhh!", { shot: "triple", gest: "cheeks", mood: { pain: 1, shock: 1, surprise: 1 }, gap: 0 }),
  L("l26", "biru", "kelingking itu sedikit lemak, tapi banyak saraf. jadi sakitnya kerasa banget.", { shot: "two", gest: "point", hit: "saraf" }),
  L("l27", "baja", "lemah. kaki hamba sekeras baja, tak pernah", { shot: "cu", gest: "fist", mood: { smile: 0.5, frown: 0.3 }, hit: "baja" }),
  L("l28", "baja", "aduhhh!", { shot: "triple", gest: "cheeks", mood: { pain: 1, shock: 1, surprise: 1 }, gap: 0 }),
  L("l29", "biru", "baja juga punya saraf, jenderal.", { shot: "cu", mood: { smile: 0.4, sleepy: 0.4 } }),
  // ── pasien 4: putri deja vu ──
  A("babak4", 1.5, { shot: "wide" }),
  L("l30", "kasim", "pasien keempat! putri deja vu!", { shot: "cu", gest: "armsUp", mood: PROUD }),
  L("l31", "dejavu", "tabib... kita pernah bertemu, kan?", { shot: "cu", gest: "chin", mood: { surprise: 0.7, smile: 0.3 } }),
  L("l32", "biru", "iya. lima detik yang lalu.", { shot: "cu", mood: { sleepy: 0.5 } }),
  A("rewind", 1.0, { shot: "cu", gap: 0 }),
  L("l31b", "dejavu", "tabib... kita pernah bertemu, kan?", { clip: "l31", shot: "cu", gest: "chin", mood: { surprise: 0.7, smile: 0.3 }, gap: 0 }),
  L("l33", "biru", "kok aku juga ngerasa pernah ngalamin ini?", { shot: "cu", gest: "chin", mood: { surprise: 0.9, shock: 0.4 } }),
  L("l34", "biru", "itu deja vu. otak salah kasih cap \"sudah pernah\" ke kejadian baru.", { shot: "two", gest: "point", hit: "pernah" }),
  // ── montase kilat ──
  L("l35", "kebelet", "toilet di mana?! ada yang nyalain keran!", { shot: "wide", gest: "plead", mood: { pain: 0.6, sweat: 1, shock: 0.5 } }),
  L("l36", "garuk", "makin digaruk, makin gatal, tabib!", { shot: "cu", gest: "cheeks", mood: { pain: 0.7, frown: 0.5 }, gap: 0.05 }),
  L("l37", "biru", "ya berhenti garuk!", { shot: "cu", gest: "point", mood: { angry: 0.6, shock: 0.3 }, gap: 0.05 }),
  L("l38", "bantal", "bantal hamba banjir iler tiap pagi!", { shot: "cu", gest: "plead", mood: SAD, gap: 0.05 }),
  L("l39", "rebahan", "olahraga dua hari lalu, pegalnya baru datang sekarang!", { shot: "cu", gest: "cheeks", mood: { pain: 0.9, sad: 0.4 }, gap: 0.05 }),
  L("l40", "biru", "satu-satu!!", { shot: "wide", gest: "armsUp", mood: { angry: 1, shock: 0.4 }, gap: 0.05 }),
  // ── senja: titah kedua ──
  A("sunset", 1.6, { shot: "throne" }),
  L("l41", "kasim", "matahari terbenam! semua pasien... sembuh!", { shot: "wide", gest: "armsUp", mood: PROUD, hit: "sembuh" }),
  L("l42", "kaisar", "bagus, tabib. tapi masih ada satu.", { shot: "kaisarLow", mood: { smile: 0.3, frown: 0.3 } }),
  L("l43", "kaisar", "tiap mau tidur... aku merasa jatuh dari tahta.", { shot: "kaisarLow", mood: { sad: 0.5, sleepy: 0.4 }, hit: "jatuh" }),
  L("l44", "biru", "itu hypnic jerk, yang mulia. otot tiba-tiba kedut, pas mulai tertidur.", { shot: "cu", gest: "point", hit: "kedut" }),
  A("doze", 1.4, { shot: "throne" }),
  L("l45", "kaisar", "waaa!", { shot: "throne", mood: { shock: 1, surprise: 1 }, gap: 0 }),
  L("l46", "biru", "nah. kayak gitu, yang mulia.", { shot: "cu", mood: { sleepy: 0.6, smile: 0.2 }, gap: 0.5 }),
  // ── cliffhanger ──
  L("l47", "kasim", "tabib! seluruh kota... telinganya berdenging!", { shot: "cu", gest: "armsUp", mood: SHOCK, hit: "berdenging" }),
  A("kaget2", 1.0, { shot: "triple", gap: 0.05 }),
  L("l48", "biru", "hamba lari pagi aja deh.", { shot: "cu", mood: { sad: 0.9, sleepy: 0.5 }, gap: 0.5 }),
  A("bersambung", 3.2, { shot: "cu", gap: 0.1 }),
];

const VOM = VO as Partial<Record<string, VoClip>>;
const GAP = 0.12;
/** jeda setelah suara selesai sebelum kalimat berikutnya */
const TAIL = 0.08;

export type Beat = (LineDef | ActDef) & { start: number; end: number };

let acc = 0;
export const BEATS: Beat[] = BEATS_DEF.map((b) => {
  const start = acc + (b.gap ?? GAP);
  const clip = b.kind === "line" ? VOM[b.clip ?? b.id] : undefined;
  const dur = b.kind === "act" ? b.dur : clip ? VO_LEAD + clip.duration + TAIL : VO_LEAD + b.text.length / 13 + 0.3;
  acc = start + dur;
  return { ...b, start, end: start + dur };
});

export const LINES = BEATS.filter((b): b is LineDef & { start: number; end: number } => b.kind === "line");
const byId = new Map(BEATS.map((b) => [b.id, b]));
export const B = (id: string) => byId.get(id)!;
export const T = (id: string) => B(id).start;
export const E = (id: string) => B(id).end;
export const clipOf = (l: LineDef) => VOM[l.clip ?? l.id];
/** detik absolut sebuah kata di kalimat (fallback: `fb` detik setelah awal kalimat) */
export const W = (id: string, word: string, fb = 0.4) => {
  const l = B(id) as LineDef & { start: number };
  const w = wordTime(clipOf(l), word);
  return l.start + (w === null ? fb : VO_LEAD + w);
};

/** kartu babak tiap pasien */
export const BABAK: [string, string, string][] = [
  ["babak1", "BABAK I", "SELIR NAPAS NAGA"],
  ["babak2", "BABAK II", "NONA TOMAT"],
  ["babak3", "BABAK III", "SELIR SANDAL JEPIT"],
  ["babak4", "BABAK IV", "PUTRI DEJA VU"],
];

export const stageAt = (t: number): Stage => STAGES.reduce<Stage>((m, [id, st]) => (t >= T(id) - 0.05 ? st : m), "crowd");

export const CONTENT_SECONDS = acc + 0.1;
export const CLOSING_SECONDS = PIXEL_CLOSING_QUICK_SECONDS;
export const TOTAL_SECONDS = CONTENT_SECONDS + CLOSING_SECONDS;

/** Cover: kartu judul ISTANA TUBUH di depan tahta */
export const COVER_AT_ID = "title";
