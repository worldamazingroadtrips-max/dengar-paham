// Waktu tiap kata pada bacaan qari. Satuannya 10 milidetik.
/* ---------- mengukur satu berkas: kapan suaranya mulai, kapan selesai, dan bagian yang hening di tengahnya ---------- */
export async function ukurBunyi(isi) {
  const C = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 16000), x = (await C.decodeAudioData(isi)).getChannelData(0), F = 160, m = Math.floor(x.length / F), e = new Float32Array(m);
  for (let i = 0; i < m; i++) { let j = 0; for (let y = i * F; y < (i + 1) * F; y++) j += x[y] * x[y]; e[i] = Math.sqrt(j / F); }
  const puncak = [...e].sort((p, r) => p - r)[Math.floor(m * .95)] + 1e-7, D = e.map(v => 20 * Math.log10((v + 1e-7) / puncak));
  const lari = i => { for (let y = 0; y < 6; y++) if (i + y >= m || D[i + y] < -36) return false; return true; };
  let aw = 0, ak = m - 6; while (aw < m && !lari(aw)) aw++; while (ak > 0 && !lari(ak)) ak--; ak += 5;
  const kasar = ak; while (ak < m - 1 && ak < kasar + 25 && D[ak + 1] > -38) ak++;
  const diam = []; let mu = -1;
  for (let i = aw; i <= ak; i++) { if (D[i] < -34) { if (mu < 0) mu = i; } else { if (mu >= 0 && i - mu >= 22) diam.push([mu, i]); mu = -1; } }
  return aw >= m ? null : { m, aw, ak: ak + 1, diam };
}

/* ---------- merapikan waktu tiap kata ----------
   P: potongan [kata, mulai, akhir] menurut urutan dibaca. Kata yang diulang qari muncul lebih dari sekali, dan ujungnya sering hanya perkiraan.
   n: jumlah kata. U: hasil ukur berkasnya (boleh kosong). E: perkiraan panjang tiap kata pada tempo baku. G: tempo qari ini.
   Hasil: kata = satu potongan [mulai, akhir] untuk tiap kata, urut = semua potongan termasuk yang diulang. */
const tengah = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
export function rapikan(P, n, U, E, G = 1) {
  const aw = U?.aw || 0, ak = U?.ak || Infinity;
  // bagian yang bersuara. Hening di bawah 0,45 detik masih bagian dari bacaan, bunyi di bawah 0,35 detik di antara dua hening bukan bacaan.
  let V = [], x = aw; for (const [a, b] of (U?.diam || []).filter(([a, b]) => b - a >= 45)) { V.push([x, a]); x = b; } V.push([x, ak]);
  if (V.length > 1) V = V.filter(([a, b]) => b - a >= 35);
  const r = P.filter(([k, a, b]) => k > 0 && k < n - 1 && b - a >= 5).map(([k, a, b]) => (b - a) / E[k]), laju = r.length ? tengah([G, G, ...r]) : G, duga = k => Math.max(9, E[k] * laju);
  // kata yang tidak punya waktu di datanya: diberi bagian dari sela atau dari tetangganya, sebanding dengan panjang wajarnya
  P = P.filter(z => z[2] - z[1] >= 5).map(z => [...z]); if (new Set(P.map(z => z[0])).size < .38 * n) P = [];
  for (let k = 0; k < n; k++) if (!P.some(z => z[0] === k)) {
    let e = k; while (e + 1 < n && !P.some(z => z[0] === e + 1)) e++;
    const kiri = P.filter(z => z[0] === k - 1).pop(), kanan = P.find(z => z[0] === e + 1 && (!kiri || z[1] >= kiri[1])), lebih = z => z ? z[2] - z[1] - duga(z[0]) : -1e9, jml = (a, b) => { let t = 0; for (let i = a; i <= b; i++) t += duga(i); return t; };
    let u = kiri ? kiri[2] : aw, v = kanan ? kanan[1] : ak < Infinity ? ak : u + jml(k, e), dr = k, ke = e;
    if (v - u < .5 * jml(k, e)) { if (kiri && lebih(kiri) >= lebih(kanan)) { u = kiri[1]; dr = k - 1; } else if (kanan) { v = kanan[2]; ke = e + 1; } }
    const t = jml(dr, ke); let x = u; for (let i = dr; i <= ke; i++) { const y = x + (v - u) * duga(i) / t, a = Math.round(x), b = Math.round(y); if (i === k - 1) kiri[2] = b; else if (i === e + 1) kanan[1] = a; else P.push([i, a, b]); x = y; }
    P.sort((p, q) => p[1] - q[1]); k = e;
  }
  // potongan yang jatuh di bagian hening dibuang, yang melewati hening dibelah
  let B = []; for (const [k, a, b] of P) for (const [p, q] of V) { const u = Math.max(a, p), v = Math.min(b, q); if (v - u >= Math.min(9, b - a)) B.push([k, u, v]); }
  B.sort((p, q) => p[1] - q[1]);
  for (let k = 0; k < n; k++) if (!B.some(z => z[0] === k)) { const z = P.filter(y => y[0] === k).pop(); if (z) { B.push([...z]); B.sort((p, q) => p[1] - q[1]); } }
  // satu potongan untuk tiap kata: panjangnya paling wajar dan urutannya paling sambung. Kalau sama baik, dipilih yang terakhir.
  const f = B.map(() => Infinity), dari = B.map(() => -1), harga = z => Math.min(2, Math.abs(Math.log(Math.max(1, z[2] - z[1]) / duga(z[0]))));
  for (let j = 0; j < B.length; j++) {
    if (B[j][0] === 0) { f[j] = harga(B[j]) - .01 * j; continue; }
    for (let i = 0; i < j; i++) if (B[i][0] === B[j][0] - 1) { const c = f[i] + (i === j - 1 ? 0 : .6 + .1 * (j - i - 1)) + harga(B[j]) - .01; if (c <= f[j]) { f[j] = c; dari[j] = i; } }
  }
  let j = -1; for (let i = 0; i < B.length; i++) if (B[i][0] === n - 1 && f[i] < Infinity && (j < 0 || f[i] + (n > 1 ? .25 : 0) * (i - j) <= f[j])) j = i;
  const pilih = Array(n); while (j >= 0) { pilih[B[j][0]] = B[j]; j = dari[j]; }
  if ([...pilih].some(z => !z)) { let batas = Infinity; for (let k = n - 1; k >= 0; k--) { const c = B.filter(z => z[0] === k && z[1] < batas); pilih[k] = c[c.length - 1] || B.find(z => z[0] === k) || [k, 0, 1]; batas = pilih[k][1]; } }
  const bagian = z => V.find(([p, q]) => z[1] >= p - 2 && z[1] < q) || [aw, ak];
  // kata pertama: awalnya di data hanya perkiraan. Di bawah satu detik dari awal suara berarti berkasnya memang mulai dari kata itu.
  const s = pilih[0], awal = bagian(s)[0]; if (s === B[0]) { const m = Math.min(s[1], n > 1 ? s[2] - 1.15 * duga(0) : aw); s[1] = m - awal < 100 ? awal : Math.round(m); }
  // kata terakhir: sampai suaranya berhenti. Kalau sisanya jauh lebih panjang dari biasanya, itu kalimat yang diulang, jadi berhenti di kata itu.
  const t = pilih[n - 1], sisa = [];
  if (t === B[B.length - 1] || U?.diam?.length) { const q = bagian(t)[1], d = duga(n - 1); if (q < Infinity) t[2] = n > 1 && q - t[1] > 2.6 * d && q - t[1] - d > 150 && q - t[2] > 100 ? Math.max(t[2], Math.round(t[1] + 1.25 * d)) : q; }
  // potongan yang terlalu panjang di tengah ayat: kalimatnya diulang tanpa tercatat. Yang dipakai ujung yang bersambung ke kata berikutnya.
  for (const z of pilih) if (z[0] < n - 1) { const d = duga(z[0]), l = z[2] - z[1]; if (l > 2.6 * d && l - d > 110) { const [p, q] = bagian(z), henti = Math.abs(z[2] - q) < 6 && Math.abs(z[1] - p) >= 6, u = henti ? Math.round(z[1] + 1.25 * d) : Math.round(z[2] - 1.25 * d); if (henti) { sisa.push([z[0], u, z[2]]); z[2] = u; } else { sisa.push([z[0], z[1], u]); z[1] = u; } } }
  for (let k = 1; k < n; k++) if (pilih[k][1] < pilih[k - 1][2] && pilih[k][1] > pilih[k - 1][1]) pilih[k - 1][2] = pilih[k][1];
  // kata yang sangat pendek diberi paling sedikit 0,14 detik, diambil dari tetangganya
  for (let k = 0; k < n; k++) { const z = pilih[k], a = pilih[k - 1], b = pilih[k + 1]; if (z[2] - z[1] >= 14) continue; if (b && b[2] - b[1] > 40 && b[1] - z[2] < 8) { z[2] = z[1] + 14; b[1] = Math.max(b[1], z[2]); } else if (a && a[2] - a[1] > 40 && z[1] - a[2] < 8) { z[1] = z[2] - 14; a[2] = Math.min(a[2], z[1]); } }
  const urut = [...B.filter(z => pilih.includes(z) || z[2] - z[1] >= .4 * duga(z[0])).map(z => [...z]), ...sisa].sort((p, q) => p[1] - q[1]);
  return { kata: pilih.map(z => [z[1], z[2]]), urut };
}
