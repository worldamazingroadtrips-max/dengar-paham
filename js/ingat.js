// Ulangan pintar: menghitung kapan sebuah kata atau kalimat perlu ditanyakan lagi.
// Rumus FSRS-6 dan angka bawaannya dari Open Spaced Repetition (lisensi MIT). Sasarannya 90% masih ingat saat ditanya.
const W = [.212, 1.2931, 2.3065, 8.2956, 6.4133, .8334, 3.0194, .001, 1.8722, .1666, .796, 1.4835, .0614, .2629, 1.6483, .6014, 1.8729, .5425, .0912, .0658, .1542];
const PANGKAT = -W[20], FAKTOR = Math.pow(.9, 1 / PANGKAT) - 1, jepit = (x, a, b) => Math.min(b, Math.max(a, x));
const sulitAwal = g => W[4] - Math.exp((g - 1) * W[5]) + 1;
// peluang masih ingat sesudah sekian hari
export const peluang = (hari, kuat) => Math.pow(1 + FAKTOR * hari / kuat, PANGKAT);
// ingatan = [kuat dalam hari, sulit 1 sampai 10]. g: 1 lupa, 2 ragu, 3 ingat, 4 mudah
export function sesudah(ingatan, hari, g) {
  if (!ingatan) return [Math.max(W[g - 1], .1), jepit(sulitAwal(g), 1, 10)];
  const [s, d] = ingatan, r = peluang(hari, s); let k;
  if (hari === 0) { const x = Math.pow(s, -W[19]) * Math.exp(W[17] * (g - 3 + W[18])); k = s * (g >= 2 ? Math.max(x, 1) : x); }
  else if (g === 1) k = Math.min(s / Math.exp(W[17] * W[18]), W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14]));
  else k = s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1) * (g === 2 ? W[15] : g === 4 ? W[16] : 1));
  const baru = d - W[6] * (g - 3) * (10 - d) / 9;
  return [jepit(k, .001, 36500), jepit(W[7] * sulitAwal(4) + (1 - W[7]) * baru, 1, 10)];
}
// dengan sasaran 90%, jarak ulang berikutnya sama dengan kekuatan ingatannya
const jeda = kuat => jepit(Math.round(kuat), 1, 180), LAMA = [.5, 1, 3, 7, 14, 30];
export const selisih = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const tambahHari = (t, n) => { const d = new Date(`${t}T12:00:00`); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); };
function hitung(r, g, kini) {
  const baru = !r.i && !r.k && !r.b && !r.s;
  let ingatan = r.i || null, hari = r.u ? Math.max(0, selisih(r.u, kini)) : 0;
  // catatan dari versi sebelum 5.0 hanya punya nomor kotak: kekuatannya disamakan dengan jarak ulang terakhirnya
  if (!ingatan && !baru) { const j = LAMA[r.k || 0]; ingatan = [j, 5]; hari = Math.max(1, Math.round(j) + (r.t ? selisih(r.t, kini) : 0)); }
  const i = sesudah(ingatan, hari, g);
  return { i, hari, lagi: g === 1 ? 0 : baru || (hari === 0 && !r.m) ? 1 : jeda(i[0]) };
}
// berapa hari lagi muncul untuk tiap jawaban, ditampilkan di tombolnya
export const dugaan = (r, kini) => [1, 2, 3].map(g => hitung(r || {}, g, kini).lagi);
// r: { b: benar, s: salah, k: kotak, t: tanggal ulang, u: terakhir ditanya, i: ingatan, m: berapa kali ingat di hari lain }
export function catat(r, g, kini) {
  const h = hitung(r, g, kini);
  g > 1 ? r.b = (r.b || 0) + 1 : r.s = (r.s || 0) + 1; r.k = g > 1 ? Math.min(5, (r.k || 0) + 1) : 0;
  r.m = g === 1 ? 0 : (r.m || 0) + (h.hari >= 1 ? 1 : 0);
  r.i = [+h.i[0].toFixed(3), +h.i[1].toFixed(2)]; r.u = kini; r.t = tambahHari(kini, h.lagi); return r;
}
// benar-benar dikenal: jawaban terakhir ingat, dan pernah ingat di hari sesudah dipelajari
export const dikenal = r => !!r && r.k > 0 && (r.m > 0 || (!r.i && r.k >= 2));
