// Hitungan murni untuk modul Utilitas: kalender Hijriah, hari puasa, arah kiblat, dan letak matahari. Tidak menyentuh halaman, jadi bisa diuji sendiri.
import { KEMENAG } from '../data/kalender.js';
const R = Math.PI / 180, HARI_MS = 864e5, mod = (a, n) => ((a % n) + n) % n;

/* ---------- kalender Umm al-Qura ----------
   Tanggal Masehi di sini berupa "nomor hari": jumlah hari sejak 1 Januari 1970, tanpa jam dan tanpa zona waktu. */
export const nomorHari = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / HARI_MS), dariNomor = n => { const t = new Date(n * HARI_MS); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), hari: t.getUTCDay() }; };
export const nomorDi = (ms, tz) => { const [y, m, d] = new Intl.DateTimeFormat('sv-SE', { timeZone: tz }).format(ms).split('-').map(Number); return nomorHari(y, m, d); };
let fmt = null; try { const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }); if (f.resolvedOptions().calendar === 'islamic-umalqura') fmt = f; } catch {}
export const adaUmmAlQura = !!fmt;
function ummAlQura(n) { const o = {}; for (const { type, value } of fmt.formatToParts(n * HARI_MS)) o[type] = parseInt(value); return { y: o.year, m: o.month, d: o.day }; }
const ingatAwal = new Map(), urut = (y, m) => (y - 1) * 12 + m - 1, dariUrut = u => ({ y: Math.floor(u / 12) + 1, m: u % 12 + 1 });
export const URUT_AWAL = urut(1400, 1), URUT_AKHIR = urut(1500, 12);
// nomor hari untuk tanggal 1 pada satu bulan
function awalSaudi(u) {
  if (ingatAwal.has(u)) return ingatAwal.get(u);
  let n = Math.round(nomorHari(2026, 6, 16) + (u - urut(1448, 1)) * 29.530588); for (let i = 0; i < 8; i++) { const h = ummAlQura(n), beda = u - urut(h.y, h.m); if (!beda && h.d === 1) break; n += beda ? Math.round(beda * 29.53) + 1 - h.d : 1 - h.d; }
  ingatAwal.set(u, n); return n;
}
/* acuan: 'saudi' (Umm al-Qura) atau 'indonesia' (kalender Kemenag bila tabelnya ada, selebihnya Umm al-Qura).
   koreksi: { 'tahun-bulan': -1 atau 1 } bila penetapan setempat berbeda. Bulan sesudahnya ikut bergeser secukupnya supaya tetap 29 atau 30 hari. */
export function kalender(acuan = 'saudi', koreksi = {}) {
  const dasar = u => { const { y, m } = dariUrut(u), k = acuan === 'indonesia' && KEMENAG[`${y}-${m}`]; return k ? Math.round(Date.parse(k) / HARI_MS) : awalSaudi(u); };
  const kunci = u => { const { y, m } = dariUrut(u); return `${y}-${m}`; }, ada = Object.keys(koreksi).length > 0, C = new Map();
  const awal = u => { if (C.has(u)) return C.get(u); let n = dasar(u); if (ada) { const k = koreksi[kunci(u)]; if (k) n += k; else if ([1, 2, 3, 4].some(i => koreksi[kunci(u - i)])) { const p = awal(u - 1); n = Math.max(p + 29, Math.min(p + 30, n)); } } C.set(u, n); return n; };
  const hijri = n => { const h = ummAlQura(n); let u = urut(h.y, h.m); while (awal(u) > n) u--; while (awal(u + 1) <= n) u++; return { ...dariUrut(u), d: n - awal(u) + 1, u }; };
  // koreksi hanya ditawarkan bila bulan sebelumnya tetap 29 atau 30 hari
  const bisaGeser = (u, k) => { const p = dasar(u) + k - awal(u - 1); return p === 29 || p === 30; };
  return { awal, hijri, panjang: u => awal(u + 1) - awal(u), bisaGeser, urut, dariUrut };
}
/* tanda satu hari, yang terpenting lebih dulu. Larangan mengalahkan semuanya, lalu yang wajib, lalu sunnah khusus, lalu sunnah rutin. */
export function tandaHari(n, K) {
  const { m, d, u } = K.hijri(n), hari = mod(n + 4, 7), L = [], pj = K.panjang(u), jumat = hari === 5 ? ['jumat'] : [];
  if (m === 10 && d === 1) return ['fitri', ...jumat]; if (m === 12 && d === 10) return ['adha', ...jumat]; if (m === 12 && d >= 11 && d <= 13) return [d === 13 ? 'tasyrik13' : 'tasyrik', ...jumat];
  if (m === 9) return ['ramadan', ...(d >= 21 ? [d % 2 ? 'ganjil' : 'sepuluh'] : []), ...jumat];
  if (m === 8 && d === 30) return ['syak', ...jumat];
  if (m === 12 && d === 9) L.push('arafah'); if (m === 12 && d < 10) L.push('zulhijah'); if (m === 1 && d >= 9 && d <= 11) L.push(['tasua', 'asyura', 'sebelas'][d - 9]);
  if (d >= 13 && d <= 15) L.push('putih'); if (m === 12 && d === 16) L.push('ganti');
  if (hari === 1) L.push('senin'); if (hari === 4) L.push('kamis');
  return [...L, ...jumat];
}

/* ---------- arah kiblat ---------- */
export const KABAH = { lat: 21.4225, lon: 39.8262 };
// lingkaran besar di atas bola, cara baku ilmu falak
export function kiblat(lat, lon, ke = KABAH) { const a = lat * R, b = ke.lat * R, l = (ke.lon - lon) * R; return mod(Math.atan2(Math.sin(l), Math.cos(a) * Math.tan(b) - Math.sin(a) * Math.cos(l)) / R, 360); }
// rumus Vincenty di atas ellipsoid WGS84: jarak (m) dan arah awal
export function geodesik(lat, lon, ke = KABAH) {
  const a = 6378137, f = 1 / 298.257223563, b = a * (1 - f), L = (ke.lon - lon) * R, U1 = Math.atan((1 - f) * Math.tan(lat * R)), U2 = Math.atan((1 - f) * Math.tan(ke.lat * R)), s1 = Math.sin(U1), c1 = Math.cos(U1), s2 = Math.sin(U2), c2 = Math.cos(U2);
  let l = L, i = 0, ss, cs, sg, sa, ca2, cm; for (; i < 200; i++) { const sl = Math.sin(l), cl = Math.cos(l); ss = Math.hypot(c2 * sl, c1 * s2 - s1 * c2 * cl); if (!ss) return { jarak: 0, arah: 0 }; cs = s1 * s2 + c1 * c2 * cl; sg = Math.atan2(ss, cs); sa = c1 * c2 * sl / ss; ca2 = 1 - sa * sa; cm = ca2 ? cs - 2 * s1 * s2 / ca2 : 0; const C = f / 16 * ca2 * (4 + f * (4 - 3 * ca2)), l0 = l; l = L + (1 - C) * f * sa * (sg + C * ss * (cm + C * cs * (2 * cm * cm - 1))); if (Math.abs(l - l0) < 1e-12) break; }
  if (i === 200) return null; // titik yang hampir tepat berseberangan
  const u2 = ca2 * (a * a - b * b) / (b * b), A = 1 + u2 / 16384 * (4096 + u2 * (-768 + u2 * (320 - 175 * u2))), B = u2 / 1024 * (256 + u2 * (-128 + u2 * (74 - 47 * u2))), ds = B * ss * (cm + B / 4 * (cs * (2 * cm * cm - 1) - B / 6 * cm * (4 * ss * ss - 3) * (4 * cm * cm - 3)));
  return { jarak: b * A * (sg - ds), arah: mod(Math.atan2(c2 * Math.sin(l), c1 * s2 - s1 * c2 * Math.cos(l)) / R, 360) };
}
export function jarakBola(a, b, c, d) { const x = Math.sin((c - a) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin((d - b) * R / 2) ** 2; return 12742017.6 * Math.asin(Math.sqrt(x)); }
// titik-titik sepanjang lingkaran besar, untuk garis di peta
export function garisBesar(p, q, n = 96) { const V = (a, b) => [Math.cos(a * R) * Math.cos(b * R), Math.cos(a * R) * Math.sin(b * R), Math.sin(a * R)], A = V(p.lat, p.lon), B = V(q.lat, q.lon), w = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])); if (w < 1e-9) return [[p.lat, p.lon]]; let s = null; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, x = Math.sin((1 - t) * w) / Math.sin(w), y = Math.sin(t * w) / Math.sin(w), v = A.map((z, k) => z * x + B[k] * y); let lon = Math.atan2(v[1], v[0]) / R; if (s !== null) while (lon - s > 180) lon -= 360; if (s !== null) while (lon - s < -180) lon += 360; s = lon; return [Math.atan2(v[2], Math.hypot(v[0], v[1])) / R, lon]; }); }
export const MATA_ANGIN = ['Utara', 'Utara Timur Laut', 'Timur Laut', 'Timur Timur Laut', 'Timur', 'Timur Tenggara', 'Tenggara', 'Selatan Tenggara', 'Selatan', 'Selatan Barat Daya', 'Barat Daya', 'Barat Barat Daya', 'Barat', 'Barat Barat Laut', 'Barat Laut', 'Utara Barat Laut'];
export const mataAngin = d => MATA_ANGIN[Math.round(mod(d, 360) / 22.5) % 16];
export const selisih = (a, b) => mod(a - b + 180, 360) - 180; // dari b ke a, positif berarti ke kanan

/* ---------- matahari: rumus Meeus ketelitian rendah, galatnya sekitar 0,01 derajat ---------- */
export function titikMatahari(ms) {
  const T = (ms / HARI_MS + 2440587.5 - 2451545 + 69.2 / 86400) / 36525, L0 = 280.46646 + T * (36000.76983 + T * .0003032), M = (357.52911 + T * (35999.05029 - .0001537 * T)) * R, C = (1.914602 - T * (.004817 + .000014 * T)) * Math.sin(M) + (.019993 - .000101 * T) * Math.sin(2 * M) + .000289 * Math.sin(3 * M), om = (125.04 - 1934.136 * T) * R, lam = (L0 + C - .00569 - .00478 * Math.sin(om)) * R, e = (23.439291 - .0130042 * T + .00256 * Math.cos(om)) * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(lam), Math.cos(lam)) / R, dek = Math.asin(Math.sin(e) * Math.sin(lam)) / R, D = ms / HARI_MS + 2440587.5 - 2451545, gst = 280.46061837 + 360.98564736629 * D - .00478 * Math.sin(om) * Math.cos(e);
  return { lat: dek, lon: mod(ra - gst + 180, 360) - 180 }; // titik di bumi yang mataharinya tepat di atas kepala
}
export function matahari(ms, lat, lon) {
  const p = titikMatahari(ms), h = (lon - p.lon) * R, a = lat * R, d = p.lat * R, sinT = Math.sin(a) * Math.sin(d) + Math.cos(a) * Math.cos(d) * Math.cos(h), t = Math.asin(Math.max(-1, Math.min(1, sinT))) / R;
  const az = mod(Math.atan2(-Math.sin(h), Math.tan(d) * Math.cos(a) - Math.sin(a) * Math.cos(h)) / R, 360), bias = t > -1 ? 1.02 / Math.tan((t + 10.3 / (t + 5.11)) * R) / 60 : 0;
  return { az, tinggi: t + bias };
}
// saat matahari tepat di arah kiblat, atau tepat di belakangnya, dalam rentang waktu tertentu
export function saatKiblat(dari, sampai, lat, lon, minTinggi = 3) {
  const q = kiblat(lat, lon), H = [], L = 3e5, beda = (ms, a) => selisih(matahari(ms, lat, lon).az, a);
  for (const [arah, jenis] of [[q, 'depan'], [q + 180, 'belakang']]) for (let t = dari, x = beda(t, arah); t < sampai; t += L) { const y = beda(t + L, arah); if (x * y <= 0 && Math.abs(x) < 60 && Math.abs(y) < 60) { let a = t, b = t + L; for (let i = 0; i < 18; i++) { const c = (a + b) / 2; if (beda(a, arah) * beda(c, arah) <= 0) b = c; else a = c; } const s = matahari(b, lat, lon); if (s.tinggi >= minTinggi && s.tinggi < 86) H.push({ ms: b, jenis, tinggi: s.tinggi }); } x = y; }
  return H.sort((a, b) => a.ms - b.ms);
}
/* istiwa a'zam: matahari tepat di atas Ka'bah (28 Mei dan 15 atau 16 Juli). atas = false: tepat di bawahnya, sekitar 28 November dan 13 Januari, untuk negeri yang mataharinya sudah terbenam. */
export function istiwa(tahun, atas = true) {
  const T = atas ? KABAH : { lat: -KABAH.lat, lon: KABAH.lon - 180 }, J = atas ? [[4, 20, 16], [6, 7, 18]] : [[0, 5, 18], [10, 20, 17]];
  return J.map(([b, h, n]) => { let s = null; for (let i = 0; i < n; i++) { let t = Date.UTC(tahun, b, h + i, atas ? 9 : 21, 20); for (let k = 0; k < 4; k++) t += selisih(titikMatahari(t).lon, T.lon) * 240000; const j = jarakBola(...Object.values(titikMatahari(t)), T.lat, T.lon) / 111195; if (!s || j < s.beda) s = { ms: t, beda: j }; } return s; });
}
/* ---------- arah dari sensor HP ---------- */
// alpha, beta, gamma menurut W3C. layar: sudut putar layar. Hasilnya arah yang ditunjuk sisi atas layar, dari utara magnet.
export function arahSensor(al, be, ga, layar = 0) {
  const a = al * R, b = be * R, g = ga * R, s = layar * R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  const X = [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg], Y = [-sa * cb, ca * cb, sb], Z = [ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg];
  const T = X.map((x, i) => x * Math.sin(s) + Y[i] * Math.cos(s)); // sisi atas layar
  const tegak = Math.max(0, Math.min(1, (Math.abs(T[2]) - .7) / .22)), e = T[0] * (1 - tegak) - Z[0] * tegak, n = T[1] * (1 - tegak) - Z[1] * tegak; // HP tegak: pakai arah kamera belakang
  return { arah: mod(Math.atan2(e, n) / R, 360), datar: Z[2] };
}
