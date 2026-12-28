// Mencari ayat dari tulisan Arab (dengan atau tanpa harakat) dan dari bunyi bacaannya yang ditulis dengan huruf Latin.
// Tidak menyentuh tampilan. Bahannya: data/cari/arab.js.

const HURUF = /[\u0621-\u064a\u0671]/;
export const adaArab = q => HURUF.test(q);
// ejaan mushaf disamakan dengan ejaan sehari-hari: ٱلصَّلَوٰةَ dan الصلاة menjadi satu bentuk, harakat dan hamzah dilepas
export function hurufArab(t) {
  const n = t.length, lanjut = i => { while (++i < n) { const c = t.charCodeAt(i); if (c > 0x620 && c < 0x64b) return true; } return false; }; let o = '', akhir = '';
  for (let i = 0; i < n; i++) {
    const c = t.charCodeAt(i), alif = t.charCodeAt(i + 1) === 0x670; let k = '';
    if (c === 0x648) { if (alif) { k = 'ا'; i++; } else k = 'و'; }                              // wau yang dibaca a panjang
    else if (c === 0x649) { if (alif) i++; k = alif && lanjut(i) ? 'ا' : 'ي'; }
    else if (c === 0x627 || c === 0x671 || c === 0x623 || c === 0x625 || c === 0x622 || c === 0x670) k = 'ا';
    else if (c === 0x629) k = 'ه'; else if (c === 0x6e7) k = 'ي'; else if (c === 0x6e8) k = 'ن';
    else if (c === 0x6e5) k = lanjut(i) ? 'و' : ''; else if (c === 0x6e6) k = lanjut(i) ? 'ي' : '';
    else if (c > 0x627 && c < 0x64b && c !== 0x640) k = t[i];                                     // hamzah dan tanda baca tidak ikut
    if (k && !(k === 'ا' && akhir === 'ا')) { o += k; akhir = k; }
  }
  return o.includes('الل') ? o.replace(/الليل/g, 'اليل').replace(/اللات/g, 'الات').replace(/اللذ/g, 'الذ') : o;
}
// rangka: tanpa alif, karena mushaf sering tidak menuliskannya
export const rangka = t => hurufArab(t).replace(/ا/g, '').replace(/يي/g, 'ي');
const WAQAF = /[\u06d6-\u06dc\u06e2\u06e4\u06e9\u06ed]/g, RA_A = 'رَءَا';

/* ---------- bunyi bacaan ---------- */
const MATI = { ب: 'b', ت: 't', ث: 's', ج: 'j', ح: 'h', خ: 'h', د: 'd', ذ: 'z', ر: 'r', ز: 'z', س: 's', ش: 's', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: '', غ: 'g', ف: 'f', ق: 'k', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w', ي: 'y', ة: 't', ء: '', أ: '', إ: '', ؤ: '', ئ: '', ا: '', ى: '', ٱ: '' };
const HIDUP = { '\u064e': 'a', '\u064f': 'u', '\u0650': 'i', '\u064b': 'an', '\u064c': 'un', '\u064d': 'in', '\u08f0': 'an', '\u08f1': 'un', '\u08f2': 'in' }, SUKUN = /[\u0652\u06e1]/;
// satu kata berharakat menjadi bunyi Latin yang disederhanakan. Panjang pendek dan huruf rangkap tidak dibedakan
export function lafal(w) {
  const G = [...w.matchAll(/([\u0621-\u064a\u0671])([^\u0621-\u064a\u0671]*)/g)].map(m => [m[1], m[2]]); let o = '';
  G.forEach(([h, t], i) => {
    if (h === 'ل' && i && G[i - 1][0] === 'ٱ' && !SUKUN.test(t) && !/[\u064e-\u0650]/.test(t) && G[i + 1] && G[i + 1][1].includes('\u0651')) return; // lam yang lebur: ar-rahman
    const v = [...t].map(c => HIDUP[c] || '').join(''); let k = MATI[h] === undefined ? '' : MATI[h];
    if ((h === 'و' || h === 'ي' || h === 'ى') && !v) { const s = o[o.length - 1]; if (t.includes('\u0670') || !SUKUN.test(t)) k = h === 'ي' && !t && s !== 'i' && s !== 'a' ? 'i' : ''; else k = h === 'و' ? (s === 'u' ? '' : 'u') : s === 'i' ? '' : 'i'; }
    o += k + v; if (t.includes('\u0670') && o[o.length - 1] !== 'a') o += 'a';
  });
  return o.replace(/(.)\1+/g, '$1');
}
// huruf pembuka surat dibaca nama hurufnya: يسٓ = yasin
const PEMBUKA = { الم: 'aliflamim', المص: 'aliflamimsad', الر: 'aliflamra', المر: 'aliflamimra', كهيعص: 'kafhayainsad', طه: 'taha', طسم: 'tasinmim', طس: 'tasin', يس: 'yasin', ص: 'sad', حم: 'hamim', عسق: 'ainsinkaf', ق: 'kaf', ن: 'nun' };
// ketikan Latin orang Indonesia disamakan: fabiayyi ala irobbikuma tukadziban
export const lafalKetik = q => q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '').replace(/kh|ch/g, 'h').replace(/sy|sh|ts/g, 's').replace(/dz|zh/g, 'z').replace(/dh|dl/g, 'd').replace(/th/g, 't').replace(/gh/g, 'g').replace(/ng(?=[aeiou])/g, '').replace(/q/g, 'k').replace(/[vp]/g, 'f').replace(/c/g, 's').replace(/x/g, 'k').replace(/o/g, 'a').replace(/e/g, 'i').replace(/a[y]/g, 'ai').replace(/a[w](?![aiu])/g, 'au').replace(/ai(?=[aiu])/g, 'ay').replace(/iy(?![aiu])/g, 'i').replace(/uw(?![aiu])/g, 'u').replace(/(.)\1+/g, '$1');
// biaya beda bunyi: vokal ringan, huruf yang mirip sedang, huruf lain berat
const BIAYA = (() => { const S = new Uint8Array(676).fill(2), G = new Uint8Array(26).fill(2), n = c => c.charCodeAt(0) - 97, mirip = (a, b) => { S[n(a) * 26 + n(b)] = S[n(b) * 26 + n(a)] = 1; }; for (let i = 0; i < 26; i++) S[i * 27] = 0; for (const a of 'aiu') for (const b of 'aiu') if (a !== b) mirip(a, b); for (const p of ['dz', 'sz', 'td', 'ts', 'kg', 'hk', 'mn', 'wu', 'yi', 'jz', 'bf']) mirip(p[0], p[1]); for (const c of 'aiuhyw') G[n(c)] = 1; return { S, G }; })();

/* ---------- indeks ---------- */
// napas: dipanggil di sela pekerjaan berat supaya layar tetap bisa disentuh
export async function susunArab({ ARAB, AKAR, BENTUK }, napas = null) {
  const baris = ARAB.split('\n'), N = baris.length, akar = AKAR.split(','), kode = BENTUK.split(','), nomor = new Map(), polos = new Map(), bentuk = [], T = [], A = [0];
  for (let v = 0; v < N; v++) { if (napas && v % 1200 === 1199) await napas(); for (const w of baris[v].split(' ')) { let n = polos.get(w); if (n === undefined) { const k = w.replace(WAQAF, ''); n = nomor.get(k); if (n === undefined) { n = bentuk.length; nomor.set(k, n); const c = parseInt(kode[n], 36), h = k === RA_A ? 'راي' : hurufArab(k); bentuk.push({ w: k, h, r: rangka(h), akar: Math.floor(c / 6), awal: c % 6 }); } polos.set(w, n); } T.push(n); } A.push(T.length); }
  const I = { baris, N, akar, bentuk, T: Uint16Array.from(T), A: Uint32Array.from(A), ayatAkar: akar.map(() => []), bunyi: null };
  for (let v = 0; v < N; v++) for (let p = A[v]; p < A[v + 1]; p++) { const L = I.ayatAkar[bentuk[T[p]].akar]; if (L[L.length - 1] !== v) L.push(v); }
  if (napas) await napas(); I.ragam = I.bentuk.map(b => Array.from({ length: b.awal + 1 }, (_, k) => { const x = b.h.slice(k); return [x, x.replace(/ا/g, '').replace(/يي/g, 'ي')]; })); // bentuk tanpa awalan
  I.noAkar = new Map(akar.map((r, i) => [r.replace(/[أإآؤئء]/g, 'ا').replace(/ى/g, 'ي'), i])); return I;
}
const kataKe = (I, p) => { let a = 0, b = I.N - 1; while (a < b) { const m = (a + b + 1) >> 1; if (I.A[m] <= p) a = m; else b = m - 1; } return a; };

/* ---------- tulisan Arab ---------- */
// bentuk mana saja yang sama dengan kata yang diketik, dengan atau tanpa awalan wa, fa, bi, li, al
function bentukSama(I, w) {
  const h = hurufArab(w), r = rangka(w), S = new Set(), R = new Set(); if (!h) return { S, R };
  I.ragam.forEach((L, n) => { for (const [x, y] of L) { if (x === h) { S.add(n); return; } if (r.length > 1 && y === r) { R.add(n); return; } } });
  return { S, R };
}
const LEPAS = [/^[وف]/, /^[بلك]/, /^ال/, /^س/];
// mushaf kadang menulis akhir kata dengan alif atau ya: لَدَا untuk لدى, ٱمۡرِيٕ untuk امرئ. Dicoba hanya bila tidak ada yang persis
export function cariArab(I, q, boleh = null) {
  q = q.replace(/(ا[\u064b-\u065f]*م[\u064b-\u065f]*ر[\u064b-\u065f]*)ئ/g, '$1ي'); const H = telusuri(I, q, boleh), lain = q.replace(/ى(?=[\u064b-\u065f]*(\s|$))/g, 'ا'); if (lain === q || H.hasil.some(h => h.kelompok === 'persis')) return H;
  const L = telusuri(I, lain, boleh); return L.hasil.some(h => h.kelompok === 'persis') ? { ...L, W: H.W } : H;
}
function telusuri(I, q, boleh) {
  const W0 = q.replace(/(\S)\s+[وف]?يَ?ا\s*$/, '$1').replace(/(^|\s)([وف]?)(يَ?ا)\s+(?=\S)/g, '$1$2$3').split(/[^\u0610-\u061a\u0621-\u065f\u0670-\u0671\u06d6-\u06ed\u08f0-\u08f2\u0640]+/).filter(w => HURUF.test(w));
  // huruf akar yang ditulis terpisah: ص ب ر
  const W = W0.length > 1 && W0.length < 5 && W0.every(w => hurufArab(w).length <= 1) ? [W0.join('')] : W0, terpisah = W !== W0; if (!W.length) return { W, hasil: [], akar: [] };
  const bagian = W.map(w => {
    let { S, R } = bentukSama(I, w), h = hurufArab(w), kunci = w.replace(/[^\u0621-\u064a]/g, '').replace(/[أإآؤئءٱ]/g, 'ا').replace(/ى/g, 'ي'), akar = new Map(); const nilai = (n, x) => { const a = I.bentuk[n].akar; if (I.akar[a]) akar.set(a, (akar.get(a) || 0) + x); };
    if (terpisah) { S = new Set(); R = new Set(); }
    if (!S.size && !R.size && !terpisah) { let x = h; for (const l of LEPAS) { x = x.replace(l, ''); if (x.length < 2) break; const y = bentukSama(I, x); if (y.S.size || y.R.size) { y.S.forEach(n => nilai(n, 2)); y.R.forEach(n => nilai(n, 1)); break; } } }
    S.forEach(n => nilai(n, 3)); if (!S.size) R.forEach(n => nilai(n, 1)); if (I.noAkar.has(kunci) && (!akar.size || terpisah)) akar.set(I.noAkar.get(kunci), 9);
    // masih belum ketemu: kata yang memuat huruf-huruf itu berurutan
    const isi = new Set(); if (!S.size && !R.size && !akar.size && rangka(w).length > 2) I.bentuk.forEach((b, n) => { if (b.r.includes(rangka(w))) isi.add(n); });
    const besar = Math.max(0, ...akar.values()), A = new Set([...akar].filter(x => x[1] >= besar * .5).map(x => x[0])); return { w, S: S.size ? S : R, longgar: S.size ? R : new Set(), A, isi };
  });
  const n = bagian.length, H = [];
  // nilai satu kata mushaf terhadap satu kata ketikan: 1 persis, .8 seakar, .6 memuat hurufnya
  const cocok = bagian.map(b => { const M = new Float32Array(I.bentuk.length); I.bentuk.forEach((f, k) => { M[k] = b.S.has(k) ? 1 : b.longgar.has(k) ? .95 : b.A.has(f.akar) ? .8 : b.isi.has(k) ? .6 : 0; }); return M; });
  const jumlah = new Float64Array(n); const ada = [];
  for (let v = 0; v < I.N; v++) { let x = null; for (let p = I.A[v]; p < I.A[v + 1]; p++) for (let k = 0; k < n; k++) { const s = cocok[k][I.T[p]]; if (!s) continue; if (!x) x = { v, b: new Float32Array(n), L: Array.from({ length: n }, () => []) }; if (s > x.b[k]) x.b[k] = s; x.L[k].push([p, s]); } if (x) { ada.push(x); for (let k = 0; k < n; k++) if (x.b[k]) jumlah[k]++; } }
  const idf = [...jumlah].map(j => Math.log(1 + I.N / (1 + j))), total = idf.reduce((a, b) => a + b, 0), gabung = W.map(rangka).join('');
  for (const x of ada) {
    if (boleh && !boleh(x.v)) continue; const a = I.A[x.v], z = I.A[x.v + 1]; let liput = 0, semua = true, tanda = []; for (let k = 0; k < n; k++) { liput += idf[k] * x.b[k]; if (!x.b[k]) semua = false; } liput /= total;
    // berurutan persis: huruf-hurufnya disambung, jadi beda pemisahan kata tidak masalah
    let persis = false; if (n > 1) for (let p = a; p < z && !persis; p++) { const f = I.bentuk[I.T[p]]; for (let c = 0; c <= f.awal && !persis; c++) { let s = I.ragam[I.T[p]][c][1], q2 = p; while (s.length < gabung.length && ++q2 < z) s += I.bentuk[I.T[q2]].r; if (s === gabung || (s.startsWith(gabung) && gabung.length > 4 && q2 > p)) { persis = true; for (let y = p; y <= Math.min(q2, z - 1); y++) tanda.push(y - a); } } }
    else persis = x.b[0] >= .95;
    if (!tanda.length) for (let k = 0; k < n; k++) for (const [p, s] of x.L[k]) if (s >= x.b[k]) tanda.push(p - a);
    let dekat = 1; if (n > 1) { const P = x.L.filter(L => L.length).map(L => L.map(y => y[0])), E = P.flatMap((L, k) => L.map(p => [p, k])).sort((c, d) => c[0] - d[0]), C = new Array(P.length).fill(0); let i = 0, m = 0, w = 1e9; for (const [p, k] of E) { if (!C[k]++) m++; while (m === P.length) { w = Math.min(w, p - E[i][0]); if (!--C[E[i][1]]) m--; i++; } } dekat = 1 / (1 + Math.max(0, w - P.length) / 6); }
    H.push({ v: x.v, tanda: [...new Set(tanda)], liput, kelompok: persis ? 'persis' : semua ? 'semua' : 'dekat', skor: liput * (1 + .3 * dekat) + (persis ? .5 : 0) + .06 / (1 + (z - a) / 12) });
  }
  H.sort((a, b) => b.skor - a.skor || a.v - b.v); const atas = H.length ? H[0].skor : 0;
  return { W, akar: n === 1 ? [...bagian[0].A].map(a => I.akar[a]) : [], hasil: H.filter(h => h.kelompok !== 'dekat' || (h.liput >= .4 && h.skor >= atas * .5)) };
}

/* ---------- bunyi bacaan ---------- */
async function siapkanBunyi(I, napas) {
  if (I.bunyi) return I.bunyi; const F = []; for (let i = 0; i < I.bentuk.length; i++) { if (napas && i % 2500 === 2499) await napas(); F.push(lafal(I.bentuk[i].w)); } const mulai = new Uint32Array(I.T.length + 1), K = new Uint8Array(I.T.length * 12); let j = 0;
  for (let v = 0; v < I.N; v++) for (let p = I.A[v]; p < I.A[v + 1]; p++) {
    const n = I.T[p], b = I.bentuk[n].w, awal = p === I.A[v]; let f = F[n]; if (awal && b[0] === 'ٱ') f = (b[1] === 'ل' ? 'a' : 'i') + f; if (awal && !/[\u064b-\u0650\u0652\u06e1\u08f0-\u08f2]/.test(b)) f = PEMBUKA[I.bentuk[n].h] || f;
    mulai[p] = j; for (let i = 0; i < f.length; i++) { const c = f.charCodeAt(i) - 97; if (!i && j && K[j - 1] === c) continue; K[j++] = c; }
  }
  mulai[I.T.length] = j; return I.bunyi = { K: K.subarray(0, j), mulai };
}
// potongan yang bunyinya paling mirip, dicari di seluruh Al-Qur'an. Hasil: ayat, kata yang ditandai, dan kemiripannya
export async function cariBunyi(I, q, boleh = null, napas = null) {
  const P = lafalKetik(q); if (P.length < 5) return { P, hasil: [] }; const { K, mulai } = await siapkanBunyi(I, napas), { S, G } = BIAYA, pola = Uint8Array.from([...P.slice(0, 60)].map(c => c.charCodeAt(0) - 97)), m = pola.length, ambang = m < 8 ? .9 : .82;
  let penuh = 0; for (const c of pola) penuh += G[c] === 1 ? 1 : 2; const batas = Math.floor(penuh * (1 - ambang)), D = new Uint8Array(m + 1), asal = new Int32Array(m + 1); for (let i = 1; i <= m; i++) D[i] = Math.min(250, D[i - 1] + G[pola[i - 1]]);
  const akhir = new Map(), n = K.length; for (let i = 1; i <= m; i++) asal[i] = 0;
  for (let j = 0; j < n; j++) {
    if (napas && !(j % 60000) && j) await napas(); const c = K[j], g = G[c]; let diag = D[0], aDiag = asal[0]; D[0] = 0; asal[0] = j + 1; // potongan boleh mulai di mana saja
    for (let i = 1; i <= m; i++) { const x = pola[i - 1], a = diag + S[x * 26 + c], b = D[i] + g, d = D[i - 1] + G[x]; let t = a, o = aDiag; if (b < t) { t = b; o = asal[i]; } if (d < t) { t = d; o = asal[i - 1]; } diag = D[i]; aDiag = asal[i]; D[i] = t > 250 ? 250 : t; asal[i] = o; }
    if (D[m] <= batas) { const k = asal[m]; const z = akhir.get(k); if (!z || D[m] < z[0]) akhir.set(k, [D[m], j + 1]); }
  }
  // dari letak bunyi kembali ke letak kata
  const cariKata = x => { let a = 0, b = I.T.length - 1; while (a < b) { const t = (a + b + 1) >> 1; if (mulai[t] <= x) a = t; else b = t - 1; } return a; }, H = new Map();
  for (const [k, [d, z]] of akhir) { let p = cariKata(k), q2 = cariKata(z - 1); if (k > mulai[p] + 1 && mulai[p + 1] - k < 2 && p < q2) p++; if (z - mulai[q2] < 2 && q2 > p) q2--; const v = kataKe(I, p); if (boleh && !boleh(v)) continue; const mirip = 1 - d / penuh, h = H.get(v), tanda = []; for (let y = p; y <= q2 && y < I.A[v + 1]; y++) tanda.push(y - I.A[v]); const sambung = q2 >= I.A[v + 1]; if (!h || mirip > h.mirip) H.set(v, { v, mirip, tanda, sambung, kelompok: 'bunyi', skor: mirip }); }
  const hasil = [...H.values()].sort((a, b) => b.mirip - a.mirip || a.v - b.v), atas = hasil.length ? hasil[0].mirip : 0; return { P, hasil: hasil.filter(h => h.mirip >= atas - .12) };
}
