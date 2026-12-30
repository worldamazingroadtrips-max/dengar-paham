// Mencari kapan tiap kata dibaca di dalam rekaman manusia. Dikerjakan di perangkat ini, tanpa mengirim suara ke mana pun.
// Tulisan berharakat diubah menjadi deretan bunyi, lalu deretan itu dicocokkan dengan ciri suara tiap 10 milidetik (penyelarasan Viterbi).
const HURUF = { 'ء': 0, 'أ': 0, 'إ': 0, 'ؤ': 0, 'ئ': 0, 'ٔ': 0, 'ب': 1, 'ت': 2, 'ث': 3, 'ج': 4, 'ح': 5, 'خ': 6, 'د': 7, 'ذ': 8, 'ر': 9, 'ز': 10, 'س': 11, 'ش': 12, 'ص': 13, 'ض': 14, 'ط': 15, 'ظ': 16, 'ع': 17, 'غ': 18, 'ف': 19, 'ق': 20, 'ك': 21, 'ل': 22, 'م': 23, 'ن': 24, 'ه': 25, 'و': 26, 'ي': 27 };
const [a_, i_, u_, A_, I_, U_, DIAM] = [28, 29, 30, 31, 32, 33, 34], T_ = 2, H_ = 25, L_ = 22, N_ = 24, W_ = 26, Y_ = 27, HAMZAH = 0, SYAMSI = new Set([2, 3, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 22, 24]);
export const BUNYI = 35, KEADAAN = 3, ASING = 35; // ASING: ucapan yang tidak ada di tulisannya. Ditebus mahal, jadi hanya dipakai bila tulisannya memang tidak cocok.
const HAR = { '\u064e': a_, '\u064f': u_, '\u0650': i_ }, TAN = { '\u064b': a_, '\u064c': u_, '\u064d': i_, '\u08f0': a_, '\u08f1': u_, '\u08f2': i_ }, PANJANG = { [a_]: A_, [i_]: I_, [u_]: U_ };
// kata -> [bunyi, boleh dilewati?]. awal: kata pertama sesudah berhenti. akhir: pembaca berhenti di kata ini, jadi harakat ujungnya biasanya tidak dibaca.
// kata yang di sumbernya sering ditulis tanpa harakat
const BIASA = { 'رضي': 'رَضِيَ', 'الله': 'اللَّهُ', 'عنه': 'عَنْهُ', 'عنها': 'عَنْهَا', 'عنهما': 'عَنْهُمَا', 'عنهم': 'عَنْهُمْ', 'صلى': 'صَلَّى', 'عليه': 'عَلَيْهِ', 'وسلم': 'وَسَلَّمَ', 'قال': 'قَالَ', 'قالت': 'قَالَتْ', 'أن': 'أَنَّ', 'عن': 'عَنْ', 'رسول': 'رَسُولَ', 'النبي': 'النَّبِيَّ', 'مرفوعا': 'مَرْفُوعًا', 'مرفوعًا': 'مَرْفُوعًا', 'بن': 'بْنِ', 'ابن': 'ابْنِ', 'أبي': 'أَبِي', 'كان': 'كَانَ', 'وعن': 'وَعَنْ' };
export function bunyiKata(kata, awal, akhir) {
  const w = kata.split(' ').map(x => BIASA[x.replace(/[^\u0621-\u064a\u064b-\u0652]/g, '')] || x).join(' ').replace(/ﷺ/g, 'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ').replace(/\u0651([\u064e\u064f\u0650])/g, '$1\u0651').replace(/لل\u064e?\u0651?\u0670?ه(?=[\u064b-\u0652 ،.:؛»]|$)/g, 'لل\u0651\u0670ه').replace(/[^\u0621-\u064a\u064b-\u0655\u0670\u0671\u08f0-\u08f2\u06e1\u06e5\u06e6]/g, ' ').replace(/آ/g, 'أَا').replace(/ـ/g, ''), K = [];
  for (const c of w) { if (c === ' ') { if (K.length) K[K.length - 1].batas = true; continue; } if (/[\u0621-\u064a\u0671]/.test(c)) K.push({ h: c, t: '' }); else if (K.length) K[K.length - 1].t += c; }
  const X = [], tambah = (b, o = false) => X.push([b, o]); let mula = true;
  for (let k = 0; k < K.length; k++) {
    const { h, t } = K[k], n = K[k + 1], ujung = k === K.length - 1, akhirKata = ujung || K[k].batas, sebelum = X.length ? X[X.length - 1][0] : -1;
    const har = [...t].find(c => HAR[c] !== undefined), tan = [...t].find(c => TAN[c] !== undefined), sukun = t.includes('\u0652') || t.includes('\u06e1'), dobel = t.includes('\u0651'), polosan = !har && !tan && !sukun && !dobel;
    // alif washal, alif polos di awal kata, dan al- sesudah satu huruf sambung (wal-, bil-, fal-)
    if ((h === 'ا' || h === 'ٱ') && (mula || k === 1 && /[وفبكت]/.test(K[0].h) && n?.h === 'ل' && !/[\u064e\u064f\u0650]/.test(n.t) && K[2 + k])) {
      mula = false;
      if (n && n.h === 'ل' && !/[\u064e\u064f\u0650]/.test(n.t) && K[k + 2]) { // al-
        if (awal && !X.length) { tambah(HAMZAH, true); tambah(a_); }
        const q = HURUF[K[k + 2].h]; if (SYAMSI.has(q) && (K[k + 2].t.includes('\u0651') || !/\u0652/.test(n.t))) { k++; if (!K[k + 1].t.includes('\u0651')) K[k + 1].t += '\u0651'; continue; }
        tambah(L_); k++; continue; }
      if (har) { tambah(HAMZAH, true); tambah(HAR[har]); } else if (awal && !X.length) { tambah(HAMZAH, true); tambah(i_); }
      continue; }
    mula = !!K[k].batas;
    if (h === 'ا' || h === 'ى' || h === 'ٱ') { // tanda panjang, atau diam sesudah tanwin dan wawu jamak
      if (sebelum === a_ && n && !K[k].batas && /[\u0652\u06e1]/.test(n.t)) continue; // wastaghfir, fa-dhrib: alifnya diam
      if (sebelum === a_) X[X.length - 1] = [A_, false]; else if (h !== 'ٱ' && sebelum !== A_ && sebelum !== N_ && sebelum !== U_ && sebelum !== W_ && sebelum !== i_ && sebelum !== u_) tambah(A_);
      if (h === 'ى' && t.includes('\u0670') && X[X.length - 1][0] !== A_) tambah(A_); continue; }
    if ((h === 'و' || h === 'ي') && polosan && k) { const p = h === 'و' ? U_ : I_, s = h === 'و' ? u_ : i_; if (sebelum === s) { X[X.length - 1] = [p, false]; continue; } if (sebelum !== a_ && sebelum < 28 && !(n && !K[k].batas && /[اى]/.test(n.h))) { tambah(p); continue; } }
    if (h === 'ة') { if (akhir && ujung) { tambah(H_, true); continue; } tambah(T_); if (har) tambah(HAR[har]); else if (tan) { tambah(TAN[tan]); tambah(N_); } else tambah(a_, true); continue; }
    const b = HURUF[h]; if (b === undefined) continue;
    if (dobel && !(X.length && X[X.length - 1][0] === b)) tambah(b); tambah(b);
    if (t.includes('\u0670')) tambah(A_);
    else if (har) tambah(HAR[har], akhirKata && ujung && akhir);
    else if (tan) { if (ujung && akhir) tambah(TAN[tan] === a_ ? A_ : TAN[tan], TAN[tan] !== a_); else { tambah(TAN[tan]); tambah(N_); } }
    else if (!sukun && !(ujung && akhir) && n && /[اى]/.test(n.h) && !K[k].batas) tambah(a_);
    else if (!sukun && !(ujung && akhir)) tambah(a_, true); // harakatnya tidak ditulis di sumbernya
  }
  return X.length ? X : [[a_, false]];
}

/* ---------- ciri suara: 13 ciri tiap 10 milidetik, dan perubahannya ---------- */
const FFT = 512, LEBAR = 400, LANGKAH = 160, MEL = 24, CIRI = 13; export const DIM = CIRI * 2;
let alat = null;
function siapkanAlat() {
  if (alat) return alat; const jendela = Float64Array.from({ length: LEBAR }, (_, i) => .54 - .46 * Math.cos(2 * Math.PI * i / (LEBAR - 1))), balik = new Uint16Array(FFT), bit = Math.log2(FFT);
  for (let i = 0; i < FFT; i++) { let r = 0; for (let b = 0; b < bit; b++) r |= (i >> b & 1) << (bit - 1 - b); balik[i] = r; }
  const cos = new Float64Array(FFT / 2), sin = new Float64Array(FFT / 2); for (let i = 0; i < FFT / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / FFT); sin[i] = -Math.sin(2 * Math.PI * i / FFT); }
  const mel = f => 1127 * Math.log(1 + f / 700), hz = m => 700 * (Math.exp(m / 1127) - 1), m0 = mel(80), m1 = mel(6800), titik = Array.from({ length: MEL + 2 }, (_, i) => hz(m0 + (m1 - m0) * i / (MEL + 1)) * FFT / 16000);
  const saring = Array.from({ length: MEL }, (_, m) => { const [a, b, c] = titik.slice(m, m + 3), L = []; for (let i = Math.ceil(a); i <= c; i++) L.push([i, i <= b ? (i - a) / (b - a) : (c - i) / (c - b)]); return L; });
  const dct = Array.from({ length: CIRI }, (_, k) => Float64Array.from({ length: MEL }, (_, m) => Math.cos(Math.PI * k * (m + .5) / MEL) * (k ? 1 : .35)));
  return alat = { jendela, balik, cos, sin, saring, dct };
}
export function ciri(pcm) {
  const { jendela, balik, cos, sin, saring, dct } = siapkanAlat(), n = Math.max(0, Math.floor((pcm.length - LEBAR) / LANGKAH) + 1), F = new Float32Array(n * DIM), re = new Float64Array(FFT), im = new Float64Array(FFT), M = new Float64Array(MEL), daya = new Float32Array(n);
  for (let t = 0; t < n; t++) {
    re.fill(0); im.fill(0); const o = t * LANGKAH; let e = 0;
    for (let i = 0; i < LEBAR; i++) { const x = pcm[o + i] - .97 * (o + i ? pcm[o + i - 1] : 0); e += pcm[o + i] * pcm[o + i]; re[balik[i]] = x * jendela[i]; }
    daya[t] = 10 * Math.log10(e / LEBAR + 1e-9);
    for (let s = 2; s <= FFT; s <<= 1) { const h = s >> 1, l = FFT / s; for (let i = 0; i < FFT; i += s) for (let j = 0, k = 0; j < h; j++, k += l) { const p = i + j, q = p + h, x = re[q] * cos[k] - im[q] * sin[k], y = re[q] * sin[k] + im[q] * cos[k]; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } }
    for (let m = 0; m < MEL; m++) { let s = 1e-7; for (const [i, b] of saring[m]) s += b * (re[i] * re[i] + im[i] * im[i]); M[m] = Math.log(s); }
    for (let k = 0; k < CIRI; k++) { let s = 0; const c = dct[k]; for (let m = 0; m < MEL; m++) s += c[m] * M[m]; F[t * DIM + k] = s; }
  }
  // disamakan dulu: tiap pembaca dan tiap rekaman punya warna suara sendiri. Yang dihitung hanya bagian yang bersuara.
  const urut = Float32Array.from(daya).sort(), puncak = urut[Math.floor(n * .95)] || 0, ada = Uint8Array.from(daya, d => d > puncak - 32 ? 1 : 0); let j = 0; for (const x of ada) j += x;
  for (let k = 0; k < CIRI; k++) { let r = 0, v = 0; for (let t = 0; t < n; t++) if (ada[t]) r += F[t * DIM + k]; r /= j || 1; for (let t = 0; t < n; t++) if (ada[t]) v += (F[t * DIM + k] - r) ** 2; v = Math.sqrt(v / (j || 1)) || 1; for (let t = 0; t < n; t++) F[t * DIM + k] = Math.max(-6, Math.min(6, (F[t * DIM + k] - r) / v)); }
  for (let t = 0; t < n; t++) for (let k = 0; k < CIRI; k++) { const g = d => F[Math.max(0, Math.min(n - 1, t + d)) * DIM + k]; F[t * DIM + CIRI + k] = (g(1) - g(-1) + 2 * (g(2) - g(-2)) + 3 * (g(3) - g(-3))) / 9; }
  // jeda napas: hening paling sedikit 0,2 detik. Di situ tidak boleh ada kata, dan di bagian yang nyaring tidak boleh ada jeda.
  const lantai = urut[Math.floor(n * .04)] || 0, ambang = Math.min(puncak - 20, Math.max(puncak - 34, lantai + 7)), hening = new Uint8Array(n); for (let t = 0, m = -1; t <= n; t++) { if (t < n && daya[t] < ambang) { if (m < 0) m = t; } else { if (m >= 0 && t - m >= 20) hening.fill(1, m + 2, t - 1); m = -1; } } for (let t = 0; t < n; t++) if (daya[t] > puncak - 11) hening[t] = 2;
  return { F, n, daya, puncak, hening };
}

export const HARGA = [5, 60]; // harga ucapan asing: tiap bingkai, dan sekali masuk
/* ---------- mencocokkan ----------
   S: deretan [bunyi, boleh dilewati, nomor kata, dari, sampai], dari dan sampai membatasi bingkai yang boleh dipakainya.
   model: { r: rata-rata, v: seper ragam, g: tetapan } untuk tiap keadaan (bunyi x 3). Hasilnya letak awal dan akhir tiap bunyi. */
export function cocokkan({ F: semua, n: panjang, hening }, S, model, t0 = 0, t1 = panjang) {
  const F = semua.subarray(t0 * DIM, t1 * DIM), n = t1 - t0, Q = S.length * KEADAAN, inf = -1e30, dulu = new Float64Array(Q + 1).fill(inf), kini = new Float64Array(Q + 1), jejak = new Int32Array(n * Q).fill(-1), nilai = new Float32Array(BUNYI * KEADAAN), cap = new Int32Array(BUNYI * KEADAAN).fill(-1);
  const pancar = (t, k) => { if (cap[k] === t) return nilai[k]; cap[k] = t; let s = model.g[k]; const a = t * DIM, b = k * DIM; for (let d = 0; d < DIM; d++) { const x = F[a + d] - model.r[b + d]; s -= x * x * model.v[b + d]; } return nilai[k] = Math.max(s, -90); };
  const asing = t => { if (terbaik[0] === t) return terbaik[1]; let m = -90; for (let k = 0; k < (BUNYI - 1) * KEADAAN; k++) { const x = pancar(t, k); if (x > m) m = x; } terbaik[0] = t; return terbaik[1] = m - HARGA[0]; }, terbaik = [-1, 0];
  const masuk = Array.from({ length: S.length }, (_, s) => { const L = []; let p = s - 1, c = 0; while (p >= 0) { L.push([p * KEADAAN + 2, c]); if (!S[p][1]) break; c -= S[p][0] === DIAM ? .2 : S[p][0] === ASING ? 0 : 1.5; p--; } if (p < 0) L.push([-1, c]); return L; });
  for (let t = 0; t < n; t++) {
    kini.fill(inf);
    for (let s = 0; s < S.length; s++) {
      if (t + t0 < S[s][3] || t + t0 > S[s][4]) continue; const lain = S[s][0] === ASING;
      for (let e = 0; e < KEADAAN; e++) {
        const q = s * KEADAAN + e; let b = dulu[q] + (lain ? -.02 : model.d[S[s][0] * KEADAAN + e]), j = q;
        if (e) { if (dulu[q - 1] > b) { b = dulu[q - 1]; j = q - 1; } } else for (const [p, c] of masuk[s]) { const x = (p < 0 ? t ? inf : c : dulu[p] + c) - (lain ? HARGA[1] : 0); if (x > b) { b = x; j = p; } }
        if (b > inf / 2) { kini[q] = b + (lain ? asing(t) : pancar(t, S[s][0] * KEADAAN + e)) - (hening[t + t0] === (S[s][0] === DIAM ? 2 : 1) ? 9 : 0); jejak[t * Q + q] = j; }
      }
    }
    dulu.set(kini);
  }
  let q = -1, b = inf / 2; for (let s = S.length - 1; s >= 0; s--) { if (dulu[s * KEADAAN + 2] > b) { b = dulu[s * KEADAAN + 2]; q = s * KEADAAN + 2; } if (!S[s][1]) break; }
  if (q < 0) return null; const jalur = new Int32Array(n); for (let t = n - 1; t >= 0; t--) { jalur[t] = q; q = jejak[t * Q + q]; }
  return { jalur, skor: b / n };
}

/* ---------- waktu tiap kata ----------
   P: penggal yang dibaca, { w: kata-katanya, a dan z: detik awal dan akhirnya di rekaman ini }. Hasilnya, untuk tiap penggal, [mulai, selesai] tiap katanya dalam detik.
   Batas penggalnya sudah diukur lebih dulu, jadi tiap kata hanya dicari di dalam dan sedikit di sekitar penggalnya. */
const LEWAT = 35, SEKALI = 1400; // sekali jalan sekitar 14 detik, supaya hadis yang panjang tidak memakan memori
export function waktuKata(pcm, P, MODEL, { suai = true } = {}) {
  const C = ciri(pcm), H = P.map(p => p.w.map(() => null)), M = { ...MODEL, r: Float32Array.from(MODEL.r) }, rasa = new Float32Array(BUNYI * KEADAAN), jumlah = new Float32Array(BUNYI * KEADAAN * DIM);
  // penggal k sampai z, dicari mulai bingkai t0. Hasilnya: deretan bunyi, letaknya, dan nomor katanya.
  const jalan = (k, z, t0) => {
    const akhir = z === P.length - 1 ? C.n : Math.min(C.n, Math.round(P[z].z * 100) + LEWAT), S = [[DIAM, true, -1, 0, C.n]], W = [];
    for (let j = k; j <= z; j++) { const p = P[j], a = Math.max(0, Math.round(p.a * 100) - LEWAT), b = Math.min(akhir - 1, Math.round(p.z * 100) + LEWAT); p.w.forEach((w, i) => { const ujung = i === p.w.length - 1; for (const [x, o] of bunyiKata(w, !i, ujung)) S.push([x, o, W.length, a, b]); S.push([DIAM, true, -1, a, ujung ? C.n : b], [ASING, true, -2, a, b], [DIAM, true, -1, a, ujung ? C.n : b]); W.push([j, i]); }); }
    const R = akhir - t0 > 3 ? cocokkan(C, S, M, t0, akhir) : null; return R && { R, S, W, t0 };
  };
  const kelompok = []; for (let k = 0; k < P.length;) { let z = k; while (z + 1 < P.length && (P[z + 1].z - P[k].a) * 100 < SEKALI) z++; kelompok.push([k, z]); k = z + 1; }
  let nilai = 0, n = 0; H.asing = [];
  for (const putaran of suai ? [0, 1] : [1]) {
    let t0 = 0;
    for (const [k, z] of kelompok) {
      const j = jalan(k, Math.min(P.length - 1, z + 1), Math.max(0, Math.min(t0, Math.round(P[k].a * 100)), Math.round(P[k].a * 100) - 2 * LEWAT)); if (!j) continue; const { R, S, W } = j, T = W.map(() => [Infinity, -1]);
      R.jalur.forEach((q, t) => { const s = S[Math.floor(q / KEADAAN)], e = s[0] * KEADAAN + q % KEADAAN; if (s[2] === -2) { if (putaran) { const y = (t + j.t0) / 100, l = H.asing[H.asing.length - 1]; if (l && y - l[1] < .05 && y >= l[1]) l[1] = y; else H.asing.push([y, y]); } return; } if (s[2] >= 0) { if (W[s[2]][0] > z) return; const w = T[s[2]]; if (t < w[0]) w[0] = t; w[1] = t + 1; } if (!putaran) { rasa[e]++; for (let d = 0; d < DIM; d++) jumlah[e * DIM + d] += C.F[(t + j.t0) * DIM + d]; } });
      if (putaran) { W.forEach(([a, b], i) => { if (T[i][1] > 0) H[a][b] = [(T[i][0] + j.t0) / 100, (T[i][1] + j.t0) / 100]; }); nilai += R.skor * R.jalur.length; n += R.jalur.length; }
      t0 = 0; for (let i = 0; i < T.length; i++) if (T[i][1] > 0) t0 = Math.max(t0, T[i][1] + j.t0);
    }
    // warna suara pembaca ini: rata-rata tiap bunyi digeser mendekati yang terdengar, lalu dicocokkan sekali lagi
    if (!putaran) for (let e = 0; e < rasa.length; e++) if (rasa[e]) for (let d = 0; d < DIM; d++) M.r[e * DIM + d] = (MODEL.r[e * DIM + d] * 25 + jumlah[e * DIM + d]) / (25 + rasa[e]);
  }
  H.asing = H.asing.filter(([a, z]) => z - a > .3); H.skor = n ? nilai / n : -99; return H;
}
