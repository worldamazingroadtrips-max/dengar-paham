// Mesin tashrif: menghitung semua bentuk satu fi'il dari akar, bentuk (1 sampai 10, dan 4 huruf), dan harakat 'ainnya.
// Hasilnya sudah dicocokkan dengan Quranic Arabic Corpus dan libqutrub. Bab, mashdar tsulatsi, dan arti tidak ditebak, tetapi diambil dari data.
// Di dalam mesin, kata ditulis dengan sandi: 1 2 3 4 = huruf akar, a i u = harakat, A I U = vokal panjang tambahan, Â Î Û = vokal panjang yang menggantikan huruf akar,
// ê = huruf akar kedua yang menjadi hamzah, ý ẃ = huruf akar ketiga yang menjadi ya atau wau, W = wau jamak dengan alif diam, N = tanwin.
const LEMAH = 'وي', KONS = 'ءبتثجحخدذرزسشصضطظعغفقكلمنهويةا';
export const DHAMIR = [['هُوَ', 'dia (laki-laki)'], ['هُمَا', 'mereka berdua (lk)'], ['هُمْ', 'mereka (lk)'], ['هِيَ', 'dia (perempuan)'], ['هُمَا', 'mereka berdua (pr)'], ['هُنَّ', 'mereka (pr)'], ['أَنْتَ', 'kamu (laki-laki)'], ['أَنْتُمَا', 'kalian berdua (lk)'], ['أَنْتُمْ', 'kalian (lk)'], ['أَنْتِ', 'kamu (perempuan)'], ['أَنْتُمَا', 'kalian berdua (pr)'], ['أَنْتُنَّ', 'kalian (pr)'], ['أَنَا', 'saya'], ['نَحْنُ', 'kami, kita']];
const AWAL = 'ي ي ي ت ت ي ت ت ت ت ت ت ء ن'.split(' '), PERINTAH = [6, 7, 8, 9, 10, 11];
// fi'il: { r: 'كتب', b: 1, v: 'au', md: mashdar tsulatsi, x: tanda khusus }
const jenis = f => { const [a, b, c] = f.r, n = f.r.length; if (/z/.test(f.x || '')) return {}; return { empat: n === 4, naqish: n === 3 && LEMAH.includes(c), ajwaf: n === 3 && LEMAH.includes(b) && !LEMAH.includes(c) && ![2, 3, 5, 6, 9].includes(f.b) && !/k/.test(f.x || ''), ganda: n === 3 && b === c && ![2, 5].includes(f.b), mitsal: LEMAH.includes(a) }; };
export function namaJenis(f) { const [a, b, c] = f.r, L = x => LEMAH.includes(x); if (f.r.length === 4) return "ruba'i"; if (L(a) && L(c)) return 'lafif mafruq'; if (L(b) && L(c)) return 'lafif maqrun'; if (L(a)) return 'mitsal'; if (L(b)) return 'ajwaf'; if (L(c)) return 'naqish'; if (b === c) return "mudha'af"; if (f.r.includes('ء')) return 'mahmuz'; return 'salim'; }
const C1 = f => f.b === 8 && (LEMAH.includes(f.r[0]) || /t/.test(f.x || '')) ? 'ت' : f.b === 8 && f.r[0] === 'ذ' ? 'د' : '1', TA = f => f.b !== 8 ? '' : { ص: 'ط', ض: 'ط', ط: 'ط', ظ: 'ظ', ز: 'د', د: 'د', ذ: 'ذ' }[f.r[0]] || 'ت';

/* ---------- batang kata ---------- */
// [sebelum huruf kedua, vokal sebelum huruf ketiga]. Untuk empat huruf: "huruf kedua" = 3 dan "ketiga" = 4.
function batang(f, bentuk) {
  const [v1, v2] = f.v || 'aa', q = f.r.length === 4, D = f.b, c = C1(f), t = TA(f), P = bentuk;
  if (q) return D === 1 ? { madhi: ['1a2', 'a'], madhiP: ['1u2', 'i'], mudh: ['u1a2', 'i'], mudhP: ['u1a2', 'a'] }[P] : D === 2 ? { madhi: ['تa1a2', 'a'], madhiP: ['تu1u2', 'i'], mudh: ['aتa1a2', 'a'], mudhP: ['uتa1a2', 'a'] }[P] : D === 4 ? { madhi: ['i12a', 'a'], madhiP: null, mudh: ['a12a', 'i'], mudhP: ['u12a', 'a'] }[P] : null;
  const gugur = !/z/.test(f.x || '') && D === 1 && f.r[0] === 'و' && (v2 === 'i' || /g/.test(f.x || '')), M = {
    1: { madhi: ['1a', v1], madhiP: ['1u', 'i'], mudh: [gugur ? 'a' : 'a1', v2], mudhP: ['u1', 'a'] },
    2: { madhi: ['1a2', 'a'], madhiP: ['1u2', 'i'], mudh: ['u1a2', 'i'], mudhP: ['u1a2', 'a'] },
    3: { madhi: ['1A', 'a'], madhiP: ['1U', 'i'], mudh: ['u1A', 'i'], mudhP: ['u1A', 'a'] },
    4: { madhi: ['ءa1', 'a'], madhiP: ['ءu1', 'i'], mudh: ['u1', 'i'], mudhP: ['u1', 'a'] },
    5: { madhi: ['تa1a2', 'a'], madhiP: ['تu1u2', 'i'], mudh: ['aتa1a2', 'a'], mudhP: ['uتa1a2', 'a'] },
    6: { madhi: ['تa1A', 'a'], madhiP: ['تu1U', 'i'], mudh: ['aتa1A', 'a'], mudhP: ['uتa1A', 'a'] },
    7: { madhi: ['iن1a', 'a'], madhiP: ['uن1u', 'i'], mudh: ['aن1a', 'i'], mudhP: ['uن1a', 'a'] },
    8: { madhi: [`i${c}${t}a`, 'a'], madhiP: [`u${c}${t}u`, 'i'], mudh: [`a${c}${t}a`, 'i'], mudhP: [`u${c}${t}a`, 'a'] },
    10: { madhi: ['iستa1', 'a'], madhiP: ['uستu1', 'i'], mudh: ['aستa1', 'i'], mudhP: ['uستa1', 'a'] } };
  return D === 9 ? { madhi: ['i12a', ''], mudh: ['a12a', ''], madhiP: null, mudhP: ['u12a', ''] }[P] : M[D]?.[P];
}
const akhirVokal = X => /[aiuAIU]$/.test(X), buang = X => X.replace(/[aiu]$/, '');
// batang di depan akhiran bervokal (V) dan di depan akhiran konsonan (K)
function pasangBatang(f, P) {
  const s = batang(f, P); if (!s) return null; const [X, v] = s, j = jenis(f), pas = P.endsWith('P'), madhi = P.startsWith('madhi');
  if (j.empat && f.b === 4) return { V: X + '3' + v + '44', K: X + '34' + v + '4' };
  if (j.empat) return { V: X + '3' + v + '4', K: X + '3' + v + '4' }; if (f.b === 9) return { V: X + '33', K: X + '3a3'.replace('3a3', madhi ? '3a3' : '3i3') };
  if (/r/.test(f.x || '') && (!madhi || f.b === 4)) return { naqish: true, X: X, c: '', v }; // ra'aa, yaraa: hamzahnya gugur
  if (j.naqish) return { naqish: true, X, c: '2', v };
  if (j.ganda) return { V: akhirVokal(X) ? X + '23' : X + v + '23', K: X + '2' + v + '3' };
  if (j.ajwaf) {
    if (madhi && !pas) { const pendek = f.b === 1 ? (f.r[1] === 'ي' || f.v[0] === 'i' ? 'i' : 'u') : 'a'; return { V: buang(X) + 'Â3', K: buang(X) + pendek + '3' }; }
    if (madhi) return { V: buang(X) + 'Î3', K: buang(X) + (f.b === 1 && f.r[1] === 'ي' ? 'u' : 'i') + '3', ragu: f.b === 1 };
    const w = pas || [7, 8].includes(f.b) ? 'a' : f.b === 1 ? f.v[1] : 'i'; return { V: buang(X) + { a: 'Â', i: 'Î', u: 'Û' }[w] + '3', K: buang(X) + w + '3' };
  }
  return { V: X + '2' + v + '3', K: X + '2' + v + '3' };
}
const AKHIR_MADHI = ['a', 'A', 'uW', 'aت', 'aتA', 'نa', 'تa', 'تuمA', 'تuم', 'تi', 'تuمA', 'تunna', 'تu', 'نA'], KONSONAN = new Set([5, 6, 7, 8, 9, 10, 11, 12, 13]);
function madhi(f, i, pas) {
  const b = pasangBatang(f, pas ? 'madhiP' : 'madhi'); if (!b) return null; const e = AKHIR_MADHI[i];
  if (!b.naqish) return b.ragu && KONSONAN.has(i) ? null : (KONSONAN.has(i) ? b.K : b.V) + e.replace('nn', 'نن').replace(/n/g, 'ن');
  const S = b.X + b.c, w = f.b === 1 && !pas && f.r[2] === 'و' ? 'ẃ' : 'ý', E = e.replace('nn', 'نن');
  if (b.v === 'a') return i === 0 ? S + 'Â' : i === 1 ? S + 'a' + w + 'A' : i === 2 ? S + 'aW' : i === 3 || i === 4 ? S + E : S + 'a' + w + E;
  return i === 0 ? S + 'iýa' : i === 1 ? S + 'iýA' : i === 2 ? S + 'uW' : i === 3 || i === 4 ? S + 'iý' + E : S + 'Î' + E;
}
const AKHIR_MUDHARI = ['u', 'Aنi', 'Uنa', 'u', 'Aنi', 'نa', 'u', 'Aنi', 'Uنa', 'Iنa', 'Aنi', 'نa', 'u', 'u'];
// k: r (biasa), n (sesudah lan), z (sesudah lam)
function mudhari(f, i, pas, k = 'r') {
  const b = pasangBatang(f, pas ? 'mudhP' : 'mudh'); if (!b) return null; const p = AWAL[i], tunggal = AKHIR_MUDHARI[i] === 'u', wanita = i === 5 || i === 11, lima = !tunggal && !wanita;
  const akhir = lima && k !== 'r' ? { A: 'A', U: 'uW', I: 'I' }[AKHIR_MUDHARI[i][0]] : AKHIR_MUDHARI[i];
  if (!b.naqish) { if (wanita) return p + b.K + 'نa'; if (tunggal) return p + (k === 'r' ? b.V + 'u' : k === 'n' ? b.V + 'a' : jenis(f).ganda || f.b === 9 || f.r.length === 4 && f.b === 4 ? b.V + 'a' : b.K); return p + b.V + akhir; }
  const S = p + b.X + b.c, v = b.v, w = v === 'u' ? 'ẃ' : 'ý';
  if (tunggal) return k === 'z' ? S + v : k === 'n' ? (v === 'a' ? S + 'Â' : S + v + w + 'a') : S + { a: 'Â', i: 'Î', u: 'Û' }[v];
  if (wanita) return S + (v === 'a' ? 'aý' : v === 'i' ? 'Î' : 'Û') + 'نa';
  const h = AKHIR_MUDHARI[i][0], n = k === 'r' ? (h === 'A' ? 'نi' : 'نa') : ''; if (h === 'A') return S + v + w + 'A' + n;
  if (h === 'U') return v === 'a' ? S + (n ? 'aو' + n : 'aW') : S + (n ? 'U' + n : 'uW'); return v === 'a' ? S + 'aي' + n : S + 'I' + n;
}
function amar(f, i) {
  if (/x/.test(f.x || '') || /r/.test(f.x || '') && f.b === 1 || f.b === 1 && f.v === 'uu' && f.r.length === 3) return null; let s = mudhari(f, i, false, 'z'); if (!s) return null; s = s.slice(1).replace(/^[au]/, ''); if (f.b === 4 && f.r.length === 3) return 'ءa' + s;
  if (/h/.test(f.x || '')) return s.replace(/^1/, ''); const dua = !/^.[aiuAIUÂÎÛ]/.test(s); return dua ? (f.b === 1 && f.r.length === 3 && f.v[1] === 'u' ? 'u' : 'i') + s : s;
}

/* ---------- isim ---------- */
const mudhIsim = (f, pas) => { const s = batang(f, 'mudhP'); if (!s) return null; const [X] = s, j = jenis(f), v = pas ? 'a' : 'i', Y = 'مu' + X.slice(1); if (j.empat) return Y + '3' + v + (f.b === 4 ? '44uN' : '4uN'); if (f.b === 9) return pas ? null : Y + '33uN'; if (j.naqish) return Y + (/r/.test(f.x || '') ? '' : '2') + (pas ? 'aNý' : 'iN'); if (j.ganda) return (akhirVokal(Y) ? Y + '23' : Y + v + '23') + 'uN'; if (j.ajwaf) return buang(Y) + ([7, 8].includes(f.b) || pas ? 'Â' : 'Î') + '3uN'; return Y + '2' + v + '3uN'; };
function fail(f) {
  if (f.b !== 1 || f.r.length === 4) return mudhIsim(f, false); if (f.sf) return null; const j = jenis(f); if (j.naqish) return '1A2iN'; if (j.ajwaf) return f.r[2] === 'ء' ? '1A3iN' : '1Aêi3uN'; if (j.ganda) return '1A23uN'; return '1A2i3uN';
}
function maful(f) { if (f.b !== 1 || f.r.length === 4) return f.lz ? null : mudhIsim(f, true); if (f.lz) return null; const j = jenis(f); if (j.naqish) return f.r[2] === 'و' && f.v[0] === 'a' ? 'مa12uẃẃuN' : 'مa12iýýuN'; if (j.ajwaf) return f.r[1] === 'و' ? 'مa1Û3uN' : 'مa1Î3uN'; return 'مa12U3uN'; }
function mashdar(f) {
  if (f.md) return null; const j = jenis(f), c = C1(f), t = TA(f); if (j.empat) return f.b === 1 ? '1a23a4aةuN' : f.b === 4 ? 'i12i34A4uN' : 'تa1a23u4uN'; const h = f.r[2] === 'ء';
  switch (f.b) {
    case 2: return j.naqish ? 'تa12iýaةuN' : h ? 'تa12i3aةuN' : 'تa12I3uN'; case 3: return j.naqish ? 'مu1A2Âةu'.replace('ةu', 'ةuN') : j.ganda ? 'مu1A23aةuN' : 'مu1A2a3aةuN';
    case 4: return j.ajwaf ? 'ءi1Â3aةuN' : j.naqish ? 'ءi12AءuN' : 'ءi12A3uN'; case 5: return j.naqish ? 'تa1a22iN' : 'تa1a22u3uN'; case 6: return j.naqish ? 'تa1A2iN' : j.ganda ? 'تa1A23uN' : 'تa1A2u3uN';
    case 7: return j.ajwaf ? 'iن1iýA3uN' : j.naqish ? 'iن1i2AءuN' : 'iن1i2A3uN'; case 8: return j.ajwaf ? `i${c}${t}iýA3uN` : j.naqish ? `i${c}${t}i2AءuN` : `i${c}${t}i2A3uN`; case 9: return 'i12i3A3uN'; case 10: return j.ajwaf ? 'iستi1Â3aةuN' : j.naqish ? 'iستi12AءuN' : 'iستi12A3uN';
  } return null;
}

/* ---------- dari sandi menjadi huruf ---------- */
// hasil: [{ h: huruf, t: harakat, p: asal }]. p: 1 2 3 4 huruf akar, 0 huruf tambahan, -n huruf akar yang berubah rupa
const HR = { a: '\u064e', i: '\u0650', u: '\u064f' }, TN = { a: '\u064b', i: '\u064d', u: '\u064c' };
export function susun(s, f) {
  if (!s) return null; const r = f.r, T = []; let akhir = null;
  const tambah = (h, p) => T.push({ h, v: '', p, L: false, d: false });
  for (let i = 0; i < s.length; i++) {
    const c = s[i], z = T[T.length - 1];
    if (/[1-4]/.test(c)) tambah(r[c - 1], +c); else if (KONS.includes(c)) tambah(c, 0); else if (c === 'ê') tambah('ء', -2); else if (c === 'ý' || c === 'ẃ') { const n = r.length === 3 && /[78]|^$/.test('') ? 3 : 3, asli = c === 'ý' ? 'ي' : 'و'; const tengah = s.includes('iýA3') ? 2 : n; tambah(asli, r[tengah - 1] === asli ? tengah : -tengah); }
    else if ('aiu'.includes(c)) { if (z) z.v = c; else T.push({ h: 'ا', v: c, p: 0, L: false, d: false, w: true }); }
    else if ('AIU'.includes(c)) { z.v = c.toLowerCase(); T.push({ h: { A: 'ا', I: 'ي', U: 'و' }[c], v: '', p: 0, L: true }); }
    else if ('ÂÎÛ'.includes(c)) { z.v = { Â: 'a', Î: 'i', Û: 'u' }[c]; const n = s.slice(i + 1).includes('3') ? 2 : 3, h = { Â: 'ا', Î: 'ي', Û: 'و' }[c]; T.push({ h, v: '', p: h === r[n - 1] ? n : -n, L: true, m: c === 'Â' && n === 3 }); }
    else if (c === 'W') { T.push({ h: 'و', v: '', p: 0, L: z.v === 'u', W: true }); T.push({ h: 'ا', v: '', p: 0, L: true, diam: true }); }
    else if (c === 'N') akhir = z.v;
  }
  if (akhir !== null) { const z = T[T.length - 1]; if (z.p === 3 || z.p === -3 ? z.h === 'ي' && s.endsWith('Ný') : false) { T[T.length - 2].N = true; z.h = 'ى'; z.L = true; z.p = -3; } else z.N = true; }
  // hamzah kedua yang mati melebur, wau dan ya mati mengikuti harakat sebelumnya
  for (let i = 1; i < T.length; i++) { const z = T[i], y = T[i - 1]; if (z.v || z.L || z.N || z.W) continue; const samping = T[i + 1] && !T[i + 1].L && T[i + 1].h === z.h;
    if (z.h === 'ء' && y.h === 'ء' && y.v) { z.h = { a: 'ا', i: 'ي', u: 'و' }[y.v]; z.L = true; z.p = -Math.abs(z.p); } else if (!samping && LEMAH.includes(z.h) && y.v === 'u' && i < T.length) { z.p = z.h === 'و' ? z.p : -Math.abs(z.p); z.h = 'و'; z.L = true; } else if (!samping && LEMAH.includes(z.h) && y.v === 'i') { z.p = z.h === 'ي' ? z.p : -Math.abs(z.p); z.h = 'ي'; z.L = true; } }
  // dua huruf sama: yang pertama mati melebur ke yang kedua
  const G = []; for (const z of T) { const y = G[G.length - 1]; if (y && !y.v && !y.L && !y.w && !y.W && !z.L && y.h === z.h && !y.d) { z.d = true; z.p2 = y.p; if (!z.p) z.p = y.p; G.pop(); } G.push(z); }
  // alif di ujung: ى, kecuali akar wau di bentuk pertama
  const u = G[G.length - 1]; if (u.m && !(f.b === 1 && r[2] === 'و' && s.length <= 5 && s[0] === '1') && G.length > 1 && G[G.length - 2].h !== 'ي') u.h = 'ى';
  if (r.length === 3 && C1(f) !== '1') { const z = G.find(z => z.d && !z.p); if (z) z.p = -1; }
  return dudukHamzah(G);
}
// tempat duduk hamzah menurut harakatnya dan harakat sebelumnya
function dudukHamzah(G) {
  const H = [];
  for (let i = 0; i < G.length; i++) {
    const z = { ...G[i] }, y = G[i - 1], n = G[i + 1]; H.push(z); if (z.h !== 'ء') continue;
    if (n && n.L && n.h === 'ا' && !n.diam && z.v === 'a' && !(y && (y.L && y.h === 'ا'))) { z.h = 'آ'; z.v = ''; z.d2 = true; i++; if (!z.p && n.p) z.p = n.p; continue; }
    if (!y) { z.h = z.v === 'i' ? 'إ' : 'أ'; continue; } const kuat = v => ({ i: 3, u: 2, a: 1 }[v] || 0), py = y.L ? { ا: 0, ي: 3, و: 2 }[y.h] : y.v ? kuat(y.v) : 0, pz = kuat(z.v);
    if (!n || (z.N && !n)) { z.h = y.L || !y.v ? 'ء' : { 3: 'ئ', 2: 'ؤ', 1: 'أ' }[py]; continue; }
    if (y.L && y.h === 'ا' && pz === 1) { z.h = 'ء'; continue; } if (y.L && y.h === 'و' && pz < 3) { z.h = 'ء'; continue; } if ((y.L && y.h === 'ي') || (!y.v && y.h === 'ي')) { z.h = 'ئ'; continue; }
    if (n.W && n.L && py === 1 && !y.L) { z.h = 'ؤ'; continue; }
    const m = Math.max(py, pz); z.h = { 3: 'ئ', 2: 'ؤ', 1: 'أ', 0: 'أ' }[m];
  }
  return H;
}
export const tulis = K => K && K.map((z, i) => z.h + (z.d ? '\u0651' : '') + (z.N ? (z.v === 'a' && !/[ةىء]/.test(z.h) && K[i + 1]?.h !== 'ى' ? TN.a + 'ا' : TN[z.v]) : z.v ? HR[z.v] : z.L || z.h === 'آ' || z.diam ? '' : '\u0652')).join('');
const LT = { ب: 'b', ت: 't', ث: 'ts', ج: 'j', ح: 'ḥ', خ: 'kh', د: 'd', ذ: 'dz', ر: 'r', ز: 'z', س: 's', ش: 'sy', ص: 'sh', ض: 'dh', ط: 'th', ظ: 'zh', ع: '‘', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w', ي: 'y', ة: 't' };
export const latinnya = K => K && K.map((z, i) => { const hz = 'أإؤئءآ'.includes(z.h), c = z.w ? '' : hz ? (i ? '’' : '') : z.L || z.diam ? '' : (z.h === 'و' || z.h === 'ي') && !z.v && !z.d ? { و: 'u', ي: 'i' }[z.h] : LT[z.h] || '', p = K[i + 1]?.L && !K[i + 1].diam || z.h === 'آ' ? 1 : 0, v = z.h === 'آ' ? 'a' : z.v; return (z.d ? c + c : c) + (v ? v + (p && !z.N ? v : '') : '') + (z.N ? 'n' : ''); }).join('');

/* ---------- pintu ke luar ---------- */
export const BENTUK = { madhi: ['Madhi', 'telah'], mudhari: ["Mudhari'", 'sedang, akan'], mashdar: ['Mashdar', 'kata bendanya'], fail: ["Isim fa'il", 'pelakunya'], maful: ["Isim maf'ul", 'yang dikenai'], amar: ['Amar', 'perintah'], nahi: ['Nahi', 'larangan'], madhiP: ['Madhi majhul', 'telah di-'], mudhariP: ["Mudhari' majhul", 'sedang di-'] };
export function sandi(f, b, i = b === 'amar' || b === 'nahi' ? 6 : 0) {
  if (f.lz && /P$/.test(b) && i !== 0) return null; if (f.lz && /P$/.test(b)) return null;
  switch (b) { case 'madhi': return madhi(f, i, false); case 'madhiP': return madhi(f, i, true); case 'mudhari': return mudhari(f, i, false); case 'mudhariP': return mudhari(f, i, true); case 'nashab': return mudhari(f, i, false, 'n'); case 'jazm': return mudhari(f, i, false, 'z'); case 'amar': return PERINTAH.includes(i) ? amar(f, i) : null; case 'nahi': return PERINTAH.includes(i) && !(f.b === 1 && f.v === 'uu') ? mudhari(f, i, false, 'z') : null; case 'fail': return fail(f); case 'maful': return maful(f); case 'mashdar': return mashdar(f); } return null;
}
export const bentukKata = (f, b, i) => susun(sandi(f, b, i), f);
export const tashrif = (f, b, i) => b === 'mashdar' && f.md ? f.md : b === 'fail' && f.sf ? f.sf : (x => x && (b === 'nahi' ? 'لَا ' : '') + tulis(x))(bentukKata(f, b, i));
export const wazan = (f, b, i) => { const w = { ...f, r: f.r.length === 4 ? 'فعلل' : 'فعل', x: '', md: undefined, sf: undefined }; return tulis(susun(sandi(w, b, i), w)); };

/* ---------- arti satu bentuk ---------- */
export const PELAKU = ['dia (lk)', 'mereka berdua (lk)', 'mereka (lk)', 'dia (pr)', 'mereka berdua (pr)', 'mereka (pr)', 'kamu (lk)', 'kalian berdua (lk)', 'kalian (lk)', 'kamu (pr)', 'kalian berdua (pr)', 'kalian (pr)', 'saya', 'kami'];
export const artiDasar = f => f.a.split(',')[0];
export function artiSel(f, b, i = 0) {
  const a = artiDasar(f), p = f.p || a, s = f.st ? '' : 'sedang ', o = PELAKU[i];
  return { madhi: `${o} telah ${a}`, mudhari: `${o} ${s}${a}`, nashab: `${o} tidak akan ${a}`, jazm: `${o} tidak ${a}`, madhiP: `${o} telah ${p}`, mudhariP: `${o} ${f.st ? '' : 'sedang '}${p}`, amar: `perintah kepada ${o}: ${a}`, nahi: `jangan ${a}, ${o}`, fail: `yang ${a}`, maful: `yang ${p}`, mashdar: `perbuatan ${a}` }[b];
}
