// Gerhana yang terlihat dari satu tempat. Hitungannya memakai tabel di data/gerhana.js, jadi tidak perlu internet.
import { MATAHARI, BULAN } from '../data/gerhana.js';
const R = Math.PI / 180, JAM = 36e5, MENIT = 6e4, nilai = (p, t) => p.reduceRight((s, c) => s * t + c, 0), laju = (p, t) => p.slice(1).reduceRight((s, c, i) => s * t + c * (i + 1), 0);

// keadaan satu tempat pada jam ke-t, menurut cara baku unsur Bessel
function keadaan([, , P, f1, f2], t, lat, lon) {
  const u = Math.atan(.99664719 * Math.tan(lat * R)), rs = .99664719 * Math.sin(u), rc = Math.cos(u), d = nilai(P[2], t) * R, H = (nilai(P[3], t) + lon) * R, m1 = P[3][1] * R, d1 = laju(P[2], t) * R;
  const xi = rc * Math.sin(H), eta = rs * Math.cos(d) - rc * Math.cos(H) * Math.sin(d), z = rs * Math.sin(d) + rc * Math.cos(H) * Math.cos(d), U = nilai(P[0], t) - xi, V = nilai(P[1], t) - eta, a = laju(P[0], t) - m1 * rc * Math.cos(H), b = laju(P[1], t) - (m1 * xi * Math.sin(d) - z * d1);
  return { U, V, a, b, n: Math.hypot(a, b), L1: nilai(P[4], t) - z * f1, L2: nilai(P[5], t) - z * f2, tinggi: Math.asin(Math.sin(d) * Math.sin(lat * R) + Math.cos(d) * Math.cos(lat * R) * Math.cos(H)) / R };
}
export function gerhanaMatahari(E, lat, lon) {
  let t = 0; for (let i = 0; i < 12; i++) { const k = keadaan(E, t, lat, lon), g = -(k.U * k.a + k.V * k.b) / k.n ** 2; t += g; if (Math.abs(g) < 1e-5) break; if (Math.abs(t) > 4) return null; }
  const k = keadaan(E, t, lat, lon), m = Math.hypot(k.U, k.V); if (m >= k.L1) return null;
  const tepi = s => { let x = t; for (let i = 0; i < 12; i++) { const q = keadaan(E, x, lat, lon), S = (q.a * q.V - q.U * q.b) / (q.n * q.L1), g = -(q.U * q.a + q.V * q.b) / q.n ** 2 + s * q.L1 / q.n * Math.sqrt(Math.max(0, 1 - S * S)); x += g; if (Math.abs(g) < 1e-5) break; } return x; };
  let a = tepi(-1), z = tepi(1); const naik = x => keadaan(E, x, lat, lon).tinggi > -.55; if (!naik(a) && !naik(z) && !naik(t)) return null;
  const batas = (x, y) => { for (let i = 0; i < 24; i++) { const c = (x + y) / 2; if (naik(c)) y = c; else x = c; } return y; }; // matahari terbit atau terbenam di tengah gerhana
  const dalam = [a, t, z].find(naik); let terbit = false, terbenam = false; if (!naik(a)) { a = batas(a, dalam); terbit = true; } if (!naik(z)) { z = batas(z, dalam); terbenam = true; }
  const puncak = Math.min(z, Math.max(a, t)), q = keadaan(E, puncak, lat, lon), besar = (q.L1 - Math.hypot(q.U, q.V)) / (q.L1 + q.L2), ms = x => Math.round((E[0] * JAM + x * JAM) / MENIT) * MENIT;
  return { jenis: 'matahari', mulai: ms(a), puncak: ms(puncak), usai: ms(z), besar, total: Math.hypot(q.U, q.V) < Math.abs(q.L2) ? (q.L2 < 0 ? 'total' : 'cincin') : 'sebagian', terbit, terbenam };
}
// gerhana bulan berikutnya: terlihat selama bulan di atas ufuk, yaitu dari magrib sampai matahari terbit. malam(ms) memberi [magrib, terbit] untuk malam itu.
export function gerhanaBulan([m, p, t], malam) {
  const a = (m - p) * MENIT, z = (m + p) * MENIT, M = malam(m * MENIT); if (!M) return null; const x = Math.max(a, M[0]), y = Math.min(z, M[1]); if (y - x < 5 * MENIT) return null;
  return { jenis: 'bulan', mulai: x, puncak: Math.min(y, Math.max(x, m * MENIT)), usai: y, total: t && (m + t) * MENIT > x && (m - t) * MENIT < y ? 'total' : 'sebagian', terbit: x > a, terbenam: y < z };
}
export const gerhanaBerikut = (dari, lat, lon, malam, banyak = 3) => [...MATAHARI.filter(e => e[0] * JAM > dari - 9e6).map(e => gerhanaMatahari(e, lat, lon)).filter(g => g && g.besar > .02), ...BULAN.filter(e => e[0] * MENIT > dari - 9e6).map(e => gerhanaBulan(e, malam))].filter(g => g && g.usai > dari).sort((a, b) => a.mulai - b.mulai).slice(0, banyak);
