// Mesin pencari ayat: satu kata, beberapa kata, kalimat bebas, tulisan Arab, dan bunyi bacaan. Semuanya dihitung di HP, tanpa server.
// Isi halamannya ada di cari.js. Berkas ini tidak menyentuh tampilan, jadi bisa diuji sendiri.

/* ---------- teks Indonesia ---------- */
// ejaan dibuat polos: huruf kecil, tanpa tanda, "rahmat-Nya" menjadi satu kata, "Mahaperkasa" menjadi dua kata
export const polos = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f`'’‘ʻʿ\u00ad]/g, '').replace(/\[\d+\]/g, ' ')
  .replace(/-(?=(?:ku|mu|nya|lah|kah)\b)/g, '').replace(/\bmaha(?!siswa|siswi|raja|[lr](?:nya)?\b)(?=[a-z]{3})/g, 'maha ').replace(/\bbarangsiapa/g, 'barang siapa').replace(/\bberpegangteguh/g, 'berpegang teguh').replace(/\bbersiapsiaga/g, 'bersiap siaga');
export const pecah = t => (polos(t).match(/[a-z]+/g) || []).filter(w => w !== 'al');
// kata beserta tempatnya di teks yang tampil, untuk menandai kata yang cocok: [kata, awal, akhir]
const EKOR = new Set(['ku', 'mu', 'nya', 'lah', 'kah']);
export function pecahLetak(t) {
  const H = []; let habis = -1;
  for (const m of t.matchAll(/[A-Za-z\u00c0-\u024f\u0300-\u036f\u1e00-\u1eff`'’‘ʻʿ\u00ad]+/g)) {
    const w = polos(m[0]).match(/[a-z]+/g), a = m.index, b = a + m[0].length; if (!w) continue;
    if (w.length === 1 && EKOR.has(w[0]) && habis === a - 1 && t[a - 1] === '-' && H.length) { const z = H[H.length - 1]; if (z[2] === a - 1) { z[0] += w[0]; z[2] = b; habis = b; continue; } }
    for (const x of w) if (x !== 'al') H.push([x, a, b]); habis = b;
  }
  return H;
}
// kata tugas: ikut dihitung saat kalimatnya harus persis, tetapi tidak wajib ada
const TUGAS = new Set(('yang dan di ke dari itu ini adalah ialah yaitu akan telah sudah untuk pada kepada dengan dalam oleh sebagai atau tetapi tapi namun maka lalu kemudian agar supaya karena jika kalau apabila bila ketika saat bahwa juga pun lah kah nya ku mu se para sang si adapun sungguh sesungguhnya hanya hanyalah saja lagi pula serta bagi antara tentang mengenai soal seperti sehingga hingga sampai apa apakah siapa siapakah bagaimana mengapa kenapa kapan dimana mana berapa ada adanya dia ia mereka kamu engkau kau kami kita aku saya anda kalian beliau orang sangat lebih paling semua setiap tiap suatu sesuatu seorang sebuah seseorang hal harus bisa dapat boleh mau sedang masih pernah belum tidak bukan jangan janganlah tak tanpa niscaya pasti wahai ya wa selain kecuali melainkan setelah sebelum sesudah sambil sementara seluruh segala banyak beberapa kata berkata katakanlah cara barang yakni maupun baik ayat kisah cerita riwayat keutamaan pentingnya bahaya larangan anjuran makna arti tafsir maksud terhadap merupakan termasuk terdapat menjadi' +
  ' enggak nggak ngga engga gak ga kagak ndak nda gk emang emangnya banget udah dah udh doang aja gimana gitu gini karna krn cuman kalo klo klu yg dgn dg utk pd jgn tdk sy aq gue gw lu lo elo loh lho deh nih tuh dong sih kok yuk ayo iya oke ok kayak pake sampe').split(' '));
const kataTugas = w => TUGAS.has(w) || TUGAS.has(w.replace(/(?:nya|ku|mu|lah|kah|pun)$/, ''));
const PEMBUKA = /^(?:(?:tolong|coba|mohon)\s+)?(?:(?:cari|carikan|tampilkan|sebutkan|tunjukkan|mana|lihat)\s+)?(?:(?:semua|contoh)\s+)?(?:ayat|ayat-ayat|dalil|firman allah|surat|surah)(?:\s+(?:al[- ]?)?qur'?an)?(?:\s+(?:tentang|mengenai|soal|berisi|menyebut|menjelaskan|larangan|perintah|yang|untuk))+\s+(?=\S)/i;
const HUKUMNYA = /^(?:apa(?:kah)?\s+)?hukum(?:nya)?\s+(?!allah|islam|tuhan|taurat|waris|kisas|qisas|rajam|cambuk)(?=\S{3,})/i, PENUTUP = /(?<=\S)\s+(?:(?:di\s+)?dalam|menurut|di)\s+(?:al[- ]?)?(?:qur'?an|islam)\s*\??\s*$/i;
const ANGKA = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'];
// ejaan yang bunyinya sama dianggap sama: dzikir dan zikir, taqwa dan takwa, sholat dan salat
export const bunyi = w => w.replace(/kh/g, 'h').replace(/sy|sh|ts/g, 's').replace(/dz|zh/g, 'z').replace(/dh|dl/g, 'd').replace(/th/g, 't').replace(/gh/g, 'g').replace(/q/g, 'k').replace(/[vp]/g, 'f').replace(/au/g, 'o').replace(/o/g, 'a').replace(/ee/g, 'i').replace(/iy(?=[aiu])/g, 'i').replace(/uw(?=[aiu])/g, 'u').replace(/(.)\1+/g, '$1');
function jarak(a, b, batas) {
  const n = a.length, m = b.length; if (Math.abs(n - m) > batas) return 99; let p = [], q = Array.from({ length: m + 1 }, (_, i) => i), r;
  for (let i = 1; i <= n; i++) { r = [i]; let kecil = i; for (let j = 1; j <= m; j++) { const s = a[i - 1] === b[j - 1] ? 0 : 1; r[j] = Math.min(q[j] + 1, r[j - 1] + 1, q[j - 1] + s); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p[j - 2] + 1); if (r[j] < kecil) kecil = r[j]; } if (kecil > batas) return 99; p = q; q = r; }
  return q[m];
}

// kata berimbuhan yang tidak ada di terjemah dikupas sampai ketemu kata dasarnya
const AWALAN = [/^(?:di|ke|se|ku|kau)/, /^(?:ber|be|ter|te|per|pe)/, /^(?:mem|pem)(?=[bfpv])/, /^(?:men|pen)(?=[cdjstz])/, /^(?:meng|peng)(?=[aeioughk])/, /^(?:me|pe)(?=[lmnrwy])/, /^(?:menge|penge)/], LULUH = [[/^(?:mem|pem)(?=[aeiou])/, 'p'], [/^(?:men|pen)(?=[aeiou])/, 't'], [/^(?:meny|peny)(?=[aeiou])/, 's'], [/^(?:meng|peng)(?=[aeiou])/, 'k']];
function kupas(w, kenal) {
  const calon = new Set([w]), H = []; let baru = [w];
  for (let k = 0; k < 4 && baru.length; k++) {
    const nanti = []; const tambah = x => { if (x.length >= 3 && !calon.has(x)) { calon.add(x); nanti.push(x); H.push(x); } };
    for (const x of baru) { for (const a of ['nya', 'ku', 'mu', 'lah', 'kah', 'pun', 'kan', 'an', 'i']) if (x.endsWith(a)) tambah(x.slice(0, -a.length)); for (const a of AWALAN) tambah(x.replace(a, '')); for (const [a, h] of LULUH) if (a.test(x)) tambah(x.replace(a, h)); }
    baru = nanti;
  }
  return H.filter(kenal).sort((a, b) => b.length - a.length)[0] || null;
}

/* ---------- menyusun indeks dari terjemah ---------- */
// data: { ARTI, CATATAN, DASAR, SEPADAN } dari data/cari/terjemah.js dan data/cari/kamus.js
// napas: dipanggil di sela pekerjaan berat supaya layar tetap bisa disentuh
export async function susunIndeks({ ARTI, CATATAN, DASAR, SEPADAN, DIKENAL, JULUKAN, SAH = '' }, napas = null) {
  const teks = ARTI.split('\n'), N = teks.length, nomor = new Map(), kata = [], akarKata = [], namaAkar = [], noAkar = new Map(), dasar = new Map();
  for (const b of DASAR.split(';')) { const [r, f] = b.split(':'); for (const w of f.split(',')) dasar.set(w, r); }
  const akarTeks = (w, d = 0) => { if (dasar.has(w)) return dasar.get(w); const m = d < 2 && w.match(/^(.{3,}?)(nya|ku|mu|lah|kah|pun)$/); return m && (nomor.has(m[1]) || dasar.has(m[1])) ? akarTeks(m[1], d + 1) : w; };
  const noKata = w => { let n = nomor.get(w); if (n === undefined) { n = kata.length; nomor.set(w, n); kata.push(w); } return n; };
  const baca = async baris => {
    const T = [], K = [], A = [0];
    for (let b = 0; b < baris.length; b += 800) {
      if (napas && b) await napas(); const s = polos(baris.slice(b, b + 800).join('\n')) + '\n'; let dalam = 0;
      for (let i = 0; i < s.length;) {
        const c = s.charCodeAt(i); if (c < 97 || c > 122) { if (c === 40) dalam++; else if (c === 41) dalam = Math.max(0, dalam - 1); else if (c === 10) { dalam = 0; A.push(T.length); } i++; continue; }
        let j = i + 1, d; while ((d = s.charCodeAt(j)) > 96 && d < 123) j++; const w = s.slice(i, j); i = j; if (w !== 'al') { T.push(noKata(w)); K.push(dalam ? 1 : 0); }
      }
    }
    return { T: Uint16Array.from(T), K: Uint8Array.from(K), A: Uint32Array.from(A) };
  };
  const utama = await baca(teks), C = CATATAN.split('\n').map(b => { const i = b.indexOf('|'); return [+b.slice(0, i), b.slice(i + 1).replace(/¦/g, '\n')]; }), kaki = await baca(C.map(c => c[1].replace(/\n/g, ' '))); if (napas) await napas();
  // akar baru dihitung sesudah semua kata dikenal
  const nAkar = r => { let n = noAkar.get(r); if (n === undefined) { n = namaAkar.length; noAkar.set(r, n); namaAkar.push(r); } return n; };
  for (const w of kata) akarKata.push(nAkar(akarTeks(w)));
  const daftar = (I, untuk) => { const D = namaAkar.map(() => []); for (let v = 0; v < I.A.length - 1; v++) for (let p = I.A[v]; p < I.A[v + 1]; p++) { const r = akarKata[I.T[p]], L = D[r], x = untuk ? untuk[v] : v; if (L[L.length - 1] !== x) L.push(x); } return D; };
  const catatanAyat = new Map(C.map((c, i) => [c[0], i])), I = { teks, N, kata, nomor, akarKata, namaAkar, noAkar, utama, kaki, catatanAyat, catatan: C, di: daftar(utama), diKaki: daftar(kaki, C.map(c => c[0])), akarTeks, sepadan: new Map(), dikenal: new Set(), julukan: [], sering: new Uint32Array(kata.length) };
  for (const n of utama.T) I.sering[n]++;
  // kamus sepadan: kunci -> { sama: [...], dekat: [...] }. Satu pilihan = beberapa kelompok kata yang semuanya harus ada
  const pilihan = t => (t || '').split(';').map(x => x.trim()).filter(Boolean).map(x => x.split('+').map(g => { const L = pecah(g); if (g.trim()[0] === '!') L.ketat = true; return L; }));
  for (const b of SEPADAN.split('\n')) { const m = b.match(/^([^=~]*)(?:=([^~]*))?(?:~(.*))?$/); if (!m) continue; const e = { sama: pilihan(m[2]), dekat: pilihan(m[3]) }; for (const k of m[1].split(',')) { const kk = pecah(k).join(' '); if (kk && !I.sepadan.has(kk)) I.sepadan.set(kk, e); } }
  I.sah = new Set(SAH.split(',')); // kata yang ejaannya benar tetapi tidak ada di terjemah, jadi tidak perlu dibetulkan
  let v0 = 0; for (const x of DIKENAL.split(',')) I.dikenal.add(v0 += parseInt(x, 36)); // ditulis sebagai selisih, supaya pendek
  for (const b of JULUKAN.split('\n')) { const [nama, tuju, k] = b.split('|'), [s, r] = tuju.split(':'), [a, z] = r.split('-').map(Number); I.julukan.push({ tuju: [nama, +s, a, z || a], kunci: k.split(',').map(pecah) }); }
  I.bunyiKata = null; return I;
}

/* ---------- membaca pertanyaan ---------- */
const adaAkar = (I, w) => I.nomor.has(w) ? I.akarKata[I.nomor.get(w)] : I.noAkar.has(w) ? I.noAkar.get(w) : -1;
const keAkar = (I, w) => { const a = adaAkar(I, w); if (a >= 0) return a; const r = I.akarTeks(w); return I.noAkar.has(r) ? I.noAkar.get(r) : -1; };
function kamusBunyi(I) {
  if (I.bunyiKata) return I.bunyiKata; const M = new Map(), taruh = (k, w, n) => { const z = M.get(k); if (!z || z[1] < n) M.set(k, [w, n]); };
  I.kata.forEach((w, i) => { if (w.length > 2) taruh(bunyi(w), w, I.sering[i] + 1); }); for (const k of I.sepadan.keys()) if (!k.includes(' ')) taruh(bunyi(k), k, 1e6);
  return I.bunyiKata = M;
}
// satu kata yang tidak dikenal: dicari yang bunyinya sama, lalu yang salah ketik satu atau dua huruf
function betulkan(I, w) {
  const M = kamusBunyi(I), b = bunyi(w); if (M.has(b)) return M.get(b)[0]; if (w.length < 4) return null;
  const batas = b.length >= 9 ? 2 : 1; let h = null, nilai = -1;
  for (const [k, [x, n]] of M) { if (k[0] !== b[0]) continue; const d = jarak(b, k, batas); if (d > batas) continue; const s = (3 - d) * 100 + Math.min(60, Math.log2(n + 1) * 5); if (s > nilai) { nilai = s; h = x; } }
  return h;
}
const unik = L => { const S = new Set(); return L.filter(x => { const k = JSON.stringify(x); return !S.has(k) && S.add(k); }); };
// utuh: kata pembuka seperti "ayat tentang" dan "hukum" tidak dibuang
export function baca(I, q, utuh = false) {
  const kutip = /^\s*["“«].+["”»]\s*$/.test(q), inti = kutip || utuh ? q : q.replace(PEMBUKA, '').replace(HUKUMNYA, '').replace(PENUTUP, ''), mentah = pecah(inti.replace(/([a-z]{3,})2(?=\b|nya|ku|mu|an)/gi, '$1 $1 ').replace(/\b(\d{1,2})\b/g, (m, n) => ANGKA[+n] || m)), U = [], salin = [], takAda = [];
  const betul = [];
  // ejaan tiap kata dibereskan dulu, supaya frasa seperti "sholat jumat" tetap terbaca sebagai frasa
  const T = mentah.map((w, i) => { if (adaAkar(I, w) >= 0 || I.sepadan.has(w)) return w; const m = w.match(/^(.{3,}?)(nya|ku|mu|lah|kah|pun)$/); if (m && (adaAkar(I, m[1]) >= 0 || I.sepadan.has(m[1]))) return m[1]; return w; });
  for (let i = 0; i < T.length;) {
    let ambil = 0, e = null;
    for (let n = Math.min(6, T.length - i); n > 1 && !e; n--) { e = I.sepadan.get(T.slice(i, i + n).join(' ')); if (e) ambil = n; }
    if (e) { const asli = T.slice(i, i + ambil), sama = [...e.sama]; if (asli.every(w => adaAkar(I, w) >= 0) && !sama.some(x => x.length === 1 && x[0].join() === asli.join())) { const p = [asli]; p.ketikan = true; sama.unshift(p); } U.push({ kata: asli.join(' '), dari: i, sampai: i + ambil, sama, dekat: e.dekat }); i += ambil; continue; }
    const w = T[i], s = I.sepadan.get(w); let u = null; if (!s && T.length > 1 && TUGAS.has(w) && adaAkar(I, w) < 0) { i++; continue; } // gak, yg, dong: dilewati saja
    if (s) { const sama = [...s.sama]; if (adaAkar(I, w) >= 0 && !sama.some(x => x.length === 1 && x[0].length === 1 && x[0][0] === w)) sama.unshift([[w]]); u = { sama, dekat: s.dekat }; }
    else if (adaAkar(I, w) >= 0) { // kata turunan ikut memakai kata serupa milik kata dasarnya: bersedekah -> sedekah -> infak
      const r = I.namaAkar[adaAkar(I, w)], z = r !== w && I.sepadan.get(r); u = { sama: [[[w]]], dekat: z ? [...z.sama.filter(x => x.length > 1 || x[0].length > 1 || x[0][0] !== r), ...z.dekat] : [] }; }
    else {
      const k = kupas(w, x => adaAkar(I, x) >= 0 || I.sepadan.has(x)), awal = i === T.length - 1 && w.length >= 3 ? I.kata.map((x, n) => [x, I.sering[n]]).filter(([x, n]) => n && x.startsWith(w)).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]) : [];
      if (k && k.length >= Math.min(4, w.length - 3)) { const z = I.sepadan.get(k); u = { sama: [...(adaAkar(I, k) >= 0 ? [[[k]]] : []), ...(z ? z.sama : [])], dekat: z ? z.dekat : [], turunan: 1 }; }
      else if (awal.length) u = { sama: awal.map(x => [[x]]), dekat: [], awalan: 1 };
      else { const x = I.sah.has(w) || kupas(w, y => y.length > 3 && y.length > w.length - 6 && I.sah.has(y)) ? null : betulkan(I, w); if (x) { const z = I.sepadan.get(x); u = { sama: [...(adaAkar(I, x) >= 0 ? [[[x]]] : []), ...(z ? z.sama : [])], dekat: z ? z.dekat : [], ganti: x }; if (bunyi(x) !== bunyi(w)) betul.push([w, x]); } else takAda.push(w); }
    }
    U.push({ kata: w, dari: i, sampai: i + 1, sama: [], dekat: [], ...u, tugas: kataTugas(w) }); i++;
  }
  const isi = U.filter(u => !u.tugas && (u.sama.length || u.dekat.length)); if (!isi.length) for (const u of U) u.tugas = false;
  return { T, U, isi: U.filter(u => !u.tugas && (u.sama.length || u.dekat.length)), kutip, takAda, betul };
}

/* ---------- mencocokkan dengan terjemah ---------- */
// semua letak sebuah urutan kata dasar di satu ayat. Kata di dalam kurung boleh dilompati. persis: ada yang bentuk katanya juga sama
function letak(X, akarKata, v, R, W, ketat) {
  const { T, K, A } = X, z = A[v + 1], S = []; let persis = false;
  for (let p = A[v]; p < z; p++) {
    if (akarKata[T[p]] !== R[0]) continue; let q = p + 1, k = 1, sama = !W || T[p] === W[0]; const L = [p];
    while (k < R.length && q < z) { if (akarKata[T[q]] === R[k]) { if (W && T[q] !== W[k]) sama = false; L.push(q++); k++; } else if (K[q] && !K[p]) q++; else if (T[q] === T[q - 1] && q - 1 === L[L.length - 1]) { L.push(q++); } else break; }
    if (k === R.length) { if (sama || !ketat) { S.push(...L); persis = persis || sama; p = L[L.length - 1]; } }
  }
  return S.length ? { L: S, persis } : null;
}
// semua ayat yang memuat satu pilihan: Map ayat -> { L: letak kata, persis }
function memuat(I, X, D, pilih, untuk) {
  let H = null;
  for (const g of pilih) {
    const R = g.map(w => keAkar(I, w)); if (R.some(r => r < 0)) return new Map(); const W = g.map(w => I.nomor.has(w) ? I.nomor.get(w) : -1), r0 = R.reduce((a, b) => D[b].length < D[a].length ? b : a), M = new Map();
    for (const v of D[r0]) { if (H && !H.has(v)) continue; const x = letak(X, I.akarKata, untuk ? untuk.get(v) : v, R, W, g.ketat); if (x) M.set(v, H ? { L: [...H.get(v).L, ...x.L], persis: H.get(v).persis && x.persis } : x); }
    H = M;
  }
  return H || new Map();
}
// deret terpanjang dari kata yang diketik yang muncul berurutan di ayat itu. Bentuk yang sama bernilai 1, kata dasar yang sama bernilai .8
function deret(I, v, P, R) {
  const { T, K, A } = I.utama, z = A[v + 1], n = P.length; let baik = 0, utuh = false, L = [];
  const nilai = (i, p) => P[i].has(T[p]) ? 1 : R[i] >= 0 && I.akarKata[T[p]] === R[i] ? .8 : 0;
  for (let p = A[v]; p < z; p++) for (let i = 0; i < n; i++) {
    if (n - i <= baik) break; let s = nilai(i, p); if (!s) continue; let q = p + 1, k = i + 1, x; const M = [p];
    while (k < n && q < z) { if ((x = nilai(k, q))) { s += x; M.push(q++); k++; } else if (K[q] && !K[p]) q++; else break; }
    if (s > baik) { baik = s; L = M; utuh = s === n; }
  }
  return { panjang: baik, L, utuh };
}
// ada atau tidaknya sebuah kata dasar di ayat v (daftarnya sudah urut)
function punya(D, v) { let a = 0, b = D.length - 1; while (a <= b) { const m = (a + b) >> 1; if (D[m] === v) return true; if (D[m] < v) a = m + 1; else b = m - 1; } return false; }
// a = yang diketik, b = kata di terjemah: sama, beda ejaan saja, atau a memang tidak dipakai di terjemah
const seejaan = (I, a, b) => a === b || !I.nomor.has(a) || bunyi(a) === bunyi(b);
// kata dasar r berada paling jauh empat kata dari kata yang cocok
function sebelah(I, v, r, S) { const { T, A } = I.utama; for (const L of S) for (const p of L) for (let q = Math.max(A[v], p - 4), z = Math.min(A[v + 1], p + 5); q < z; q++) if (I.akarKata[T[q]] === r) return true; return false; }
export function cariTerjemah(I, q, boleh = null) {
  const Q = typeof q === 'string' ? baca(I, q) : q, isi = Q.isi; if (!isi.length) return { ...Q, hasil: [] };
  const N = I.N, H = new Map();
  isi.forEach((u, k) => {
    const M = new Map(), panjang = u.sampai - u.dari, pasang = (daftarPilih, bobot, X, D, untuk) => daftarPilih.forEach(p => {
      const utuh = bobot === 1 && !untuk && p.length === 1 && p[0].length === panjang && p[0].every((w, i) => seejaan(I, Q.T[u.dari + i], w));
      for (const [v, x] of memuat(I, X, D, p, untuk)) { const tepat = x.persis && utuh, w = bobot * (untuk ? 1 : tepat && !u.awalan ? 1 : p.ketikan && u.sama.length > 1 ? .92 : .96), z = M.get(v); if (!z) M.set(v, { w, L: untuk ? [] : x.L, n: bobot === 1 && !untuk ? x.L.length : 0, persis: tepat, kaki: !!untuk }); else { if (w > z.w) z.w = w; if (bobot === 1 && !untuk) z.n += x.L.length; if (!untuk) { z.L = [...new Set([...z.L, ...x.L])]; z.kaki = false; } z.persis = z.persis || tepat; } }
    });
    pasang(u.sama, 1, I.utama, I.di); pasang(u.dekat, .62, I.utama, I.di); const teratas = new Set(M.keys());
    // catatan kaki hanya dipakai untuk ayat yang terjemahnya sendiri tidak memuat kata itu
    pasang([...u.sama], .6, I.kaki, I.diKaki, I.catatanAyat); for (const [v, z] of M) if (z.kaki && teratas.has(v)) z.kaki = false;
    u.jumlah = M.size; u.idf = Math.log(1 + N / (1 + M.size)); M.forEach((x, v) => { if (boleh && !boleh(v)) return; let h = H.get(v); if (!h) H.set(v, h = { v, u: [] }); h.u[k] = x; });
  });
  const total = isi.reduce((j, u) => j + u.idf, 0), n = Q.T.length;
  // satu kata yang diketik boleh diwakili ejaan lainnya, misalnya sholat dan salat
  const P = Q.T.map((w, i) => { const S = new Set(); if (I.nomor.has(w)) S.add(I.nomor.get(w)); const u = Q.U.find(x => i >= x.dari && i < x.sampai); if (u && u.sampai - u.dari === 1) for (const p of u.sama) if (p.length === 1 && p[0].length === 1 && I.nomor.has(p[0][0])) S.add(I.nomor.get(p[0][0])); return S; });
  const akarT = Q.T.map(w => adaAkar(I, w)), tugas = Q.U.filter(u => u.tugas && adaAkar(I, u.kata) >= 0).map(u => { const r = adaAkar(I, u.kata); return [I.di[r], Math.min(3, Math.log(1 + N / (1 + I.di[r].length))), r]; }), totalTugas = tugas.reduce((j, x) => j + x[1], 0) || 1;
  const hasil = [];
  for (const h of H.values()) {
    let c = 0, ada = 0, penuh = true, persis = true; isi.forEach((u, k) => { const x = h.u[k]; if (x) { c += u.idf * x.w; ada++; if (x.w < .9) penuh = false; if (!x.persis) persis = false; } else { penuh = false; persis = false; } });
    h.liput = c / total; h.ada = ada; h.penuh = penuh; h.persis = isi.length === 1 && persis && n === isi[0].sampai - isi[0].dari; hasil.push(h);
  }
  // hanya calon terbaik yang dihitung lengkap
  hasil.sort((a, b) => b.liput - a.liput || a.v - b.v); const batas = hasil.length ? hasil[Math.min(hasil.length, 700) - 1].liput : 0;
  for (const h of hasil) {
    if (h.liput < batas) { h.skor = h.liput * .9; continue; }
    const v = h.v, pj = I.utama.A[v + 1] - I.utama.A[v], d = n > 1 ? deret(I, v, P, akarT) : { panjang: 0, L: [], utuh: false }; h.deret = d.panjang / n; if (d.L.length > 1) h.dL = d.L;
    if (d.utuh) h.persis = true;
    // jendela terpendek yang memuat semua bagian yang cocok
    let dekat = 1; const S = h.u.filter(x => x && x.L.length).map(x => x.L);
    if (S.length > 1) { const E = S.flatMap((L, k) => L.map(p => [p, k])).sort((a, b) => a[0] - b[0]), C = new Array(S.length).fill(0); let i = 0, m = 0, w = 1e9; for (const [p, k] of E) { if (!C[k]++) m++; while (m === S.length) { w = Math.min(w, p - E[i][0]); if (!--C[E[i][1]]) m--; i++; } } dekat = 1 / (1 + Math.max(0, w - S.length * 2) / 9); }
    h.skor = h.liput * (1 + .22 * dekat) + .3 * h.deret * (n > 2 ? 1 : .5) + .07 / (1 + pj / 18) + .14 * h.liput * tugas.reduce((j, [D, w, r]) => j + (punya(D, v) ? w * (sebelah(I, v, r, S) ? 1 : .3) : 0), 0) / totalTugas + .03 * Math.min(3, Math.max(0, ...isi.map((u, k) => h.u[k] ? h.u[k].n / (u.sampai - u.dari) - 1 : 0))) + (I.dikenal.has(v) ? .15 : 0) + (h.persis ? .25 : 0) + (h.u.some(x => x && x.persis) ? .03 : 0);
  }
  hasil.sort((a, b) => b.skor - a.skor || a.v - b.v);
  const atas = hasil.length ? hasil[0].skor : 0, satu = isi.length === 1;
  for (const h of hasil) h.kelompok = h.persis ? 'persis' : h.penuh ? 'semua' : 'dekat';
  // yang hanya cocok sebagian ditampilkan bila memang mendekati
  const pilih = hasil.filter(h => h.kelompok !== 'dekat' || satu || (h.liput >= .34 && h.skor >= atas * .5));
  return { ...Q, hasil: Q.kutip ? pilih.filter(h => h.persis) : pilih };
}
// letak kata yang ditandai di teks satu ayat: [[awal, akhir, nomor kata yang dicari], ...]
export function tandaTerjemah(I, h) {
  const t = I.teks[h.v], L = pecahLetak(t), a = I.utama.A[h.v], M = new Map(); h.u.forEach((x, k) => { if (x) for (const p of x.L) if (!M.has(p)) M.set(p, k); });
  const R = []; [...M].sort((x, y) => x[0] - y[0]).forEach(([p, k]) => { const x = L[p - a]; if (!x) return; const z = R[R.length - 1]; if (z && z[2] === k && x[1] <= z[1] + 1) z[1] = Math.max(z[1], x[2]); else if (!z || x[1] >= z[1]) R.push([x[1], x[2], k]); }); return R;
}
// kata Arab yang artinya memuat kata yang cocok: Map nomor kata -> nomor kata yang dicari. arti: arti tiap kata di ayat itu
const arti = new Map();
const akarArti = (I, t) => { let S = arti.get(t); if (!S) arti.set(t, S = new Set(pecah(t).map(w => keAkar(I, w)))); return S; };
// sebaliknya: kata Indonesia di terjemah ayat v yang sepadan dengan arti kata-kata Arab yang ditandai
export function tandaDariArti(I, v, daftar) {
  const S = new Set(); for (const t of daftar) { const R = [...akarArti(I, t)].filter(r => r >= 0), isi = R.filter(r => !TUGAS.has(I.namaAkar[r])); for (const r of isi.length ? isi : R) S.add(r); }
  return pecahLetak(I.teks[v]).filter(([w]) => S.has(I.akarKata[I.nomor.get(w)])).map(([, a, z]) => [a, z, 0]);
}
export function tandaKataArab(I, h, daftarArti) {
  const H = new Map(), A = daftarArti.map(t => akarArti(I, t));
  h.u.forEach((x, k) => {
    if (!x || !x.L.length) return; const R = [...new Set(x.L.map(p => I.akarKata[I.utama.T[p]]))], isi = R.filter(r => !TUGAS.has(I.namaAkar[r])), cari = isi.length ? isi : R; let penuh = [], sebagian = [];
    A.forEach((S, i) => { const n = cari.filter(r => S.has(r)).length; if (n === cari.length) penuh.push(i); else if (n) sebagian.push(i); });
    for (const i of penuh.length ? [...penuh, ...(cari.length > 1 ? sebagian : [])] : sebagian) if (!H.has(i)) H.set(i, k);
  });
  return H;
}
// bagian Al-Qur'an yang punya nama sendiri, misalnya Ayat Kursi atau kisah Zulkarnain: [[nama, surat, ayat awal, ayat akhir], ...]
export function cariJulukan(I, q) {
  const Q = baca(I, q, true); if (!Q.T.length) return []; const sama = Q.T.map((w, i) => { const S = new Set([bunyi(w)]), r = keAkar(I, w); if (r >= 0) S.add('#' + r); const u = Q.U.find(x => i >= x.dari && i < x.sampai); if (u) for (const p of u.sama) for (const g of p) if (g.length === 1) S.add(bunyi(g[0])); return S; });
  return I.julukan.filter(x => x.kunci.some(K => K.every(w => sama.some(S => S.has(bunyi(w)) || S.has('#' + keAkar(I, w)))))).map(x => [...x.tuju, Math.max(...x.kunci.map(K => K.length))]).sort((a, b) => b[4] - a[4]);
}
