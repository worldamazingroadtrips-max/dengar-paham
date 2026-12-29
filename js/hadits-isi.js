// Menyusun satu hadis dari HadeethEnc menjadi penggal: tiap kata dengan artinya, dan letak penggal itu di rekaman bila hadisnya punya bacaan
const ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_-', HURUF = /[\u0621-\u064a\u0671]/, HILANG = /[\u200c-\u200f\u202a-\u202e\u2066-\u2069\u0640\ufeff\u00ad]/g, PECAHAN = 24;
const muat = {}, arti = nomor => { const k = nomor % PECAHAN; return muat[k] = muat[k] || import(`../data/hadis/arti/${k}.js`).then(m => m.ARTI).catch(e => { delete muat[k]; throw e; }); };
export const siapkanArti = nomor => arti(nomor).then(a => a[nomor]).catch(() => null);

// tanda pendek tiap kata dari hurufnya saja. Dipakai memasangkan lagi kata dan artinya kalau tulisan di HadeethEnc kelak dirapikan.
export const tandaKata = w => { let n = 0; for (const c of w) { const k = c.charCodeAt(0); if (k >= 0x621 && k <= 0x64a || k === 0x671) n = (n * 31 + k) % 65521; } return ABC[n % 64]; };
// [[kata beserta tanda bacanya, awal baris baru?], ...]
export function kataTeks(ar) {
  const W = []; let depan = '';
  for (const b of ar.normalize('NFC').replace(HILANG, '').split('\n')) { let awal = true; for (const w of b.split(/\s+/)) if (HURUF.test(w)) { W.push([depan + w, awal && W.length > 0]); depan = ''; awal = false; } else if (/^[«“"([{﴿]+$/.test(w)) depan = `${w} `; else if (w && W.length) W[W.length - 1][0] += ` ${w}`; }
  return W;
}
// letak kata lama di tulisan sekarang. Kalau tulisannya tidak berubah, letaknya sama.
function letak(lama, kini) {
  if (lama === kini) return null; const n = lama.length, m = kini.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), L = Array(n).fill(-1);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = lama[i] === kini[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < m;) if (lama[i] === kini[j] && T[i][j] === T[i + 1][j + 1] + 1) L[i++] = j++; else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++;
  return L;
}
const polos = w => w.replace(/[\u064b-\u0652\u0670]/g, '').replace(/[^\u0621-\u064a\u0671 ]/g, '').replace(/[أإآٱ]/g, 'ا').trim();
// kata pertama sesudah sanad: "dari Fulan, semoga Allah meridainya, dia berkata: Rasulullah bersabda"
const UJAR = new Set(['قال', 'قالت', 'قالا', 'مرفوعا', 'انه', 'انها', 'يقول', 'تقول']);
export function awalMatan(W) {
  const K = W.map(w => polos(w[0])), n = K.length, rida = K.slice(0, 26).indexOf('رضي'); if (!/^و?عن$/.test(K[0]) && !(rida > 0 && rida < 9)) return 0;
  const nabi = i => { const a = K[i] === 'رسول' && K[i + 1] === 'الله' ? 2 : K[i] === 'النبي' ? 1 : 0; return a && K[i + a] === 'صلى' ? a + 4 : a; };
  let i = 1; while (i < Math.min(n, 26) && !UJAR.has(K[i]) && K[i] !== 'رضي') i++;
  if (i >= Math.min(n, 26)) return 0; if (K[i] === 'رضي') i += 3; let aman = i;
  for (let k = 0; k < 6 && i < n; k++) {
    if (UJAR.has(K[i])) { aman = ++i; const a = nabi(i); if (!a) continue; if (/^(قال|يقول)$/.test(K[i - 1])) aman = i += a; else if (/^(قال|يقول|انه)$/.test(K[i + a] || '')) i += a; else break; }
    else if (/^(ان|عن|سمعت)$/.test(K[i]) && nabi(i + 1) && /^(قال|يقول|انه)$/.test(K[i + 1 + nabi(i + 1)] || '')) i += 1 + nabi(i + 1);
    else break;
  }
  return aman < n - 2 ? aman : 0;
}
// tanpa rekaman: dipenggal menurut tanda baca, tidak terlalu panjang supaya mudah dibaca
const SAMBUNG = /^(و|ف|ثم|او$|حتى|اذا|الا$|لا$|من$|قال|ان$|ما$|يا$|كما|كان|على$|في$|عن$)/, LARANG = new Set(['الله', 'عليه', 'وسلم', 'عنه', 'عنها', 'عنهما', 'عنهم', 'تعالى', 'وتعالى', 'وجل', 'بن', 'بنت', 'ابن']), GANDENG = new Set(['من', 'في', 'على', 'الى', 'عن', 'ان', 'لا', 'ما', 'لم', 'لن', 'يا', 'بن', 'ابي', 'ابن', 'ابو', 'الا', 'او', 'ثم', 'رسول', 'عبد', 'رضي', 'صلى', 'هذا', 'هذه', 'الذي', 'كل', 'غير', 'بين', 'قد', 'هل', 'عز', 'اذا', 'حتى', 'فلا', 'ولا', 'وما', 'وفي', 'ومن', 'فمن']);
function penggalTulisan(W, matan) {
  const P = [], K = W.map(w => polos(w[0])); let a = 0; const potong = z => { if (z > a) { P.push(z - a); a = z; } };
  for (let i = 0; i < W.length; i++) {
    if (W[i][1] || i === matan && i - a > 1) potong(i); const w = W[i][0], n = i - a + 1, sisa = W.length - i - 1;
    if (n >= 3 && /[.؟!؛]["»”)\]]*$/.test(w) && sisa !== 1 || n >= 2 && /»["”)\]]*[.،]?$/.test(w) && sisa !== 1 || n >= 5 && /[:،]["»”]*$/.test(w) && sisa > 1) potong(i + 1);
    else if (n >= 13 && sisa > 2) { let z = i + 1, b = -99; for (let k = a + 5; k <= i + 1; k++) { const s = (SAMBUNG.test(K[k]) ? 2 : 0) + (/[:،,-]$/.test(W[k - 1][0]) ? 2 : 0) - Math.abs(k - a - 9) * .3 - (LARANG.has(K[k]) ? 6 : 0) - (GANDENG.has(K[k - 1]) ? 3 : 0) - (W[k][1] ? 9 : 0); if (s > b) { b = s; z = k; } } potong(z); i = a - 1; }
  }
  potong(W.length); return P;
}
// x: hadis dari HadeethEnc. A: [tanda, arti] dari data/hadis/arti. B: bacaannya, { n: banyak kata tiap penggal, d: lamanya dalam sepersepuluh detik, baca } atau null
export function susunHadis(x, A, B) {
  const W = kataTeks(x.ar), tanda = W.map(w => tandaKata(w[0])).join(''), G = Array(W.length).fill(''); let L = null;
  if (A) { const g = A[1].split('|'); L = letak(A[0], tanda); g.forEach((m, i) => { const j = L ? L[i] : i; if (j >= 0 && !(m === '+' && L && L[i + 1] !== j + 1)) G[j] = m; }); }
  const matan = awalMatan(W), h = { ...x, W, baru: new Set(), P: [], lama: null, baca: null, berubah: !!L };
  let N = null;
  if (B) { let i = 0; const batas = B.n.map(n => { i += n; if (!L) return i; let k = i - 1; while (k >= 0 && L[k] < 0) k--; return k < 0 ? 0 : L[k] + 1; }); batas[batas.length - 1] = W.length; if (batas.every((z, k) => z > (batas[k - 1] || 0))) { N = batas.map((z, k) => z - (batas[k - 1] || 0)); h.lama = B.d; h.baca = B.baca; h.mulai = B.mulai; h.rek = B.rek; h.f = B.f; } }
  N = N || penggalTulisan(W, matan); let i = 0;
  // kata yang artinya menyatu dengan kata berikutnya tidak dipisah oleh batas penggal
  for (let k = 0, z = 0; k < N.length; k++) { z += N[k]; const H = []; let tunda = [], a = i; if (W[i]?.[1]) h.baru.add(k); while (i < W.length && (i < z || tunda.length)) { if (!tunda.length) a = i; tunda.push(W[i][0]); const m = G[i++]; if (m === '+' && i < W.length) continue; H.push([tunda.join(' '), m === '+' ? '' : m, a]); tunda = []; } h.P.push(H); }
  h.matan = 0; for (let k = 0, z = 0; k < N.length; k++) { z += N[k]; if (z <= matan) h.matan = k + 1; }
  if (h.matan >= h.P.length) h.matan = 0;
  return h;
}
