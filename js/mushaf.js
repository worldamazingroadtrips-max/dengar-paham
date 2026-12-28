// Seluruh Al-Qur'an: daftar 114 surat, isi surat yang diambil saat dibuka, dan pembagian surat panjang menjadi bagian pendek.
// Al-Fatihah dan Juz 30 sudah ada di data/quran.js. Surat lain ada di data/surat/, satu berkas satu surat.
import { SURAT } from '../data/quran.js';
import { DAFTAR_SURAT, JUZ } from '../data/surat.js';
import { rapikan } from './ukur.js';

export const infoSurat = s => { const d = DAFTAR_SURAT[s - 1]; return d ? { no: +s, nama: d[0], arab: d[1], ayat: d[2], kata: d[3], bagian: d[4] } : null; };
export const SEMUA_SURAT = DAFTAR_SURAT.map((_, i) => infoSurat(i + 1));
const POKOK = new Map(SURAT.map(x => [x.no, x])), TAMBAHAN = new Map(), siap = new Map();
export const suratNo = s => POKOK.get(+s) || TAMBAHAN.get(+s);
export const suratPokok = s => POKOK.has(+s);

/* ---------- mengambil satu surat ---------- */
function pasang(no, d) {
  const i = infoSurat(no), x = { no, nama: i.nama, arab: i.arab, e: d.e, w: d.w, ayat: d.a.map(([arti, catatan, ar, id, grup, baris], k) => {
    const A = ar.split('|'), M = id.split('|'), G = grup.split('|'); let j = 0;
    return { n: k + 1, arti, catatan, baris: [...baris].map(c => Array.from({ length: +c }, () => j++)), kata: A.map((t, y) => [t, M[y], '', '', G[y][0] === '#' ? 'k:' + G[y].slice(1) : /^\d/.test(G[y]) ? 'm' + G[y] : G[y]]) };
  }) };
  TAMBAHAN.set(no, x); return x;
}
export function muatSurat(s) {
  s = +s; const ada = suratNo(s); if (ada) return Promise.resolve(ada);
  if (!siap.has(s)) { const janji = import(`../data/surat/${s}.js`).catch(() => import(`../data/surat/${s}.js?u=${Date.now()}`)).then(m => pasang(s, m.default)); siap.set(s, janji); janji.catch(() => siap.delete(s)); }
  return siap.get(s);
}

/* ---------- waktu tiap kata ----------
   Angkanya disandikan dengan 92 huruf supaya berkasnya kecil. Hasilnya dirapikan saat dipakai, memakai hasil ukur rekamannya kalau sudah ada. */
const AB = '!' + Array.from({ length: 92 }, (_, i) => String.fromCharCode(35 + i)).filter(c => c !== '\\').join(''), NILAI = new Map([...AB].map((c, i) => [c, i])), balik = v => v & 1 ? -(v + 1) / 2 : v / 2;
function angka(t) { const H = []; let v = 0, k = 1; for (const c of t) { const n = NILAI.get(c); if (n >= 46) { v += (n - 46) * k; k *= 46; } else { H.push(v + n * k); v = 0; k = 1; } } return H; }
const TEMPO = { husary: 2.03, maher: 1, sudais: 1.15, syuraim: 1, dosari: 1.29, alafasy: 1.49 };
export function waktuMentah(s, id, n) {
  const A = angka(TAMBAHAN.get(+s).w[id][n - 1]), P = []; let k = -1, t = 0;
  for (let i = 0; i < A.length;) { const v = A[i++]; let loncat = 0, sela = 5; if (v & 1) { loncat = balik(A[i++]); sela = balik(A[i++]); } k += 1 + loncat; const a = t + sela; t = a + (v >> 1); P.push([k, a, t]); }
  return P;
}
export function waktuSurat(s, id, n, U) { const E = angka(TAMBAHAN.get(+s).e[n - 1]); return rapikan(waktuMentah(s, id, n), E.length, U, E, TEMPO[id]); }

/* ---------- pembagian ---------- */
// satu bagian sekitar 120 kata dan paling banyak 20 ayat, tidak pernah memotong ayat: [[ayat awal, ayat akhir], ...]
const hasilBagi = new Map();
export function bagianSurat(s) {
  s = +s; if (hasilBagi.has(s)) return hasilBagi.get(s);
  const x = suratNo(s), B = []; let a = 1, j = 0;
  x.ayat.forEach(y => { const m = y.kata.length; if (y.n > a && (j + m > 150 || y.n - a >= 20)) { B.push([a, y.n - 1]); a = y.n; j = 0; } j += m; });
  // ekor yang sangat pendek digabung ke bagian sebelumnya
  if (B.length && j < 40 && x.ayat.length - B[B.length - 1][0] < 24) B[B.length - 1][1] = x.ayat.length; else B.push([a, x.ayat.length]);
  hasilBagi.set(s, B); return B;
}
export const bagianDari = (s, n) => bagianSurat(s).findIndex(([a, b]) => n >= a && n <= b) + 1;
// ayat panjang dilatih sepotong-sepotong, sekitar sepuluh kata satu potong: daftar nomor baris
export function potonganAyat(a) {
  if (a.kata.length <= 14) return [a.baris.map((_, i) => i)];
  const banyak = Math.round(a.kata.length / 9.5), H = []; let kini = [], j = 0, lewat = 0;
  a.baris.forEach((r, i) => { kini.push(i); j += r.length; if (j >= (H.length + 1) * a.kata.length / banyak - 1.5 && H.length < banyak - 1) { H.push(kini); kini = []; lewat = j; } });
  if (kini.length) H.push(kini); return H;
}

/* ---------- juz ---------- */
const urutan = ([s, n]) => s * 1000 + n;
export const juzDari = (s, n) => { const u = urutan([s, n]); let j = 0; while (j < 30 && urutan(JUZ[j]) <= u) j++; return j; };
export const akhirJuz = j => { if (j === 30) return [114, 6]; const [s, n] = JUZ[j]; return n > 1 ? [s, n - 1] : [s - 1, infoSurat(s - 1).ayat]; };
export const awalJuz = j => JUZ[j - 1];
// surat yang ada di satu juz, beserta ayat awal dan akhirnya di juz itu
export function isiJuz(j) { const [s1, n1] = awalJuz(j), [s2, n2] = akhirJuz(j), H = []; for (let s = s1; s <= s2; s++) H.push([s, s === s1 ? n1 : 1, s === s2 ? n2 : infoSurat(s).ayat]); return H; }

/* ---------- mencari surat ---------- */
const NAMA_LAIN = { 2: 'baqoroh', 9: 'baraah', 17: 'bani israil', 18: 'kahf', 19: 'mariam', 23: 'mukminun', 36: 'yaasiin', 40: 'mukmin', 41: 'hamim sajdah', 47: 'qital', 58: 'mujadalah', 67: 'tabarak', 72: 'jin', 76: 'dahr', 83: 'tatfif', 94: 'insyirah alam nasyrah', 97: 'qadar', 99: 'zilzal', 111: 'masad', 112: 'tauhid qulhu' };
const baku = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '').replace(/dz|dh/g, m => m === 'dz' ? 'z' : 'd').replace(/ts|sy|sh/g, 's').replace(/th/g, 't').replace(/gh/g, 'g').replace(/kh/g, 'h').replace(/q/g, 'k').replace(/o/g, 'a').replace(/ee/g, 'i').replace(/ /g, '').replace(/(.)\1+/g, '$1');
const arabPolos = t => t.replace(/[^\u0621-\u064a]/g, '').replace(/[أإآٱ]/g, 'ا');
const KUNCI = SEMUA_SURAT.map(x => ({ penuh: baku(x.nama), inti: baku(x.nama.replace(/^A\w{1,2}-/, '')), lain: [NAMA_LAIN[x.no] || '', ...(NAMA_LAIN[x.no] || '').split(' ')].map(baku).filter(Boolean) }));
const nilaiCocok = (y, k) => y.inti === k || y.penuh === k ? 0 : y.inti.startsWith(k) ? 1 : y.penuh.includes(k) ? 2 : y.lain.includes(k) ? 3 : y.lain.some(z => z.includes(k)) ? 4 : 9;
// surat yang namanya sama atau berawalan sama dengan yang diketik, untuk halaman pencarian. pas: hanya yang benar-benar sama
export function suratMirip(q, pas = false) { const k = baku(q.trim().replace(/^surah?t?\s+/i, '')); return k.length < 3 && !(pas && k) ? [] : KUNCI.map((y, i) => [nilaiCocok(y, k), i + 1]).filter(([x]) => x <= (pas ? 0 : k.length > 3 ? 3 : 1)).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[1]); }
// hasil: { surat: [nomor, ...], ayat: [surat, ayat] atau null, juz: nomor atau null }
export function cariSurat(q) {
  q = q.trim(); if (!q) return { surat: SEMUA_SURAT.map(x => x.no), ayat: null, juz: null };
  const j = q.match(/^ju[zs]\s*(\d{1,2})$/i); if (j && +j[1] >= 1 && +j[1] <= 30) return { surat: isiJuz(+j[1]).map(x => x[0]), ayat: null, juz: +j[1] };
  if (/kurs[iy]/i.test(q)) return { surat: [2], ayat: [2, 255], juz: null };
  const m = q.match(/^(.*?)[\s:.,]*(?:ayat|ayah)?[\s:.,]+(\d{1,3})$/i) || q.match(/^(\d{1,3})\s*:\s*(\d{1,3})$/), nama = m && m[1] ? m[1] : q;
  const cocok = t => { t = t.trim(); if (/^\d+$/.test(t)) return infoSurat(+t) ? [+t] : []; if (/[\u0621-\u064a]/.test(t)) return SEMUA_SURAT.filter(x => arabPolos(x.arab).includes(arabPolos(t))).map(x => x.no); const k = baku(t.replace(/^surah?t?\s+/i, '')); if (!k || (k.length < 2 && t.length > 1)) return []; return KUNCI.map((y, i) => [nilaiCocok(y, k), i + 1]).filter(y => y[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(y => y[1]); };
  const surat = cocok(nama), n = m && m[1] ? +m[2] : 0; if (n && surat.length && n >= 1 && n <= infoSurat(surat[0]).ayat) return { surat, ayat: [surat[0], n], juz: null };
  return { surat: m && !surat.length ? cocok(q) : surat, ayat: null, juz: null };
}
