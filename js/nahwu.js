// Modul "Nahwu dasar": tata bahasa fusha yang sama di semua negara Arab. 15 pelajaran, angka, beda fusha dan logat, standar resmi, dan ujian Hamzah.
import { gambar } from './gambar.js';
import { app, $, $$, S, simpan, ik, acak, kepala, pasangAksi, tanggal, hitungHari } from './alat.js';
import { DAFTAR } from '../data/nahwu/indeks.js';
import { ucapkan, qariId, suratNo, ayatDi, waktu, siapkanAyat, mainkan, berhenti, sedangMain } from './suara.js';
import { bilahNilai, labelBuatan } from './bingkai.js';
import { ar, polos, beda, kepingKalimat, berkas, denganIsi, pemutar, siapkan, ujian, penggung } from './latihan.js';
import { arab, sakelarKata, siapkanKata } from './perkata.js';

const F = 'nahwu', LULUS = .7, JUMLAH = DAFTAR.length;
export const NAMA_NAHWU = 'Nahwu dasar';
const nilai = n => S.nahwu[n] || {}, lulus = n => (nilai(n).u || 0) >= LULUS;
const catat = (n, u) => { const r = S.nahwu[n] = S.nahwu[n] || {}; r.u = Math.max(r.u || 0, u); r.t = tanggal(); simpan(); };
export const nahwuLulus = (a = 1, b = JUMLAH) => { let j = 0; for (let n = a; n <= b; n++) if (lulus(n)) j++; return j; };
const kini = () => { const i = DAFTAR.findIndex((_, k) => !lulus(k + 1)); return i < 0 ? 0 : i + 1; };
export const kartuNahwu = () => { const n = kini(), j = nahwuLulus(); return n ? { nama: j ? `${n}. ${DAFTAR[n - 1][0]}` : 'Tata bahasa fusha dari nol', ket: j ? `${j} dari ${JUMLAH} pelajaran lulus` : `${JUMLAH} pelajaran pendek, dengan contoh ayat`, ke: j ? `#nahwu-${n}` : '#nahwu' } : { nama: 'Semua pelajaran lulus', ket: 'Buka lagi kapan saja untuk mengulang', ke: '#nahwu' }; };
const isi = () => Promise.all([berkas('nahwu/isi'), siapkanKata('nahwu')]).then(([m]) => m), lain = () => berkas('nahwu/lain');

/* ---------- bunyi akhir berwarna. Tanda ¹ rafak, ² nasab, ³ jar, ⁰ mati ditaruh di data tepat sesudah bunyinya ---------- */
const TANDA = '⁰¹²³', buang = t => t.replace(/[⁰¹²³]/g, ''), MENYAMBUNG = /[بتثجحخسشصضطظعغفقكلمنهيئ][\u064b-\u0652]*$/;
// U+200D menjaga huruf tetap bersambung walaupun warnanya berbeda
const warnaArab = t => t.replace(/(ونَ|ينَ|انِ|يْنِ|[\u0621-\u064a][\u064b-\u0652]+ا?)([⁰¹²³])/g, (_, u, k, i, s) => { const z = MENYAMBUNG.test(s.slice(0, i)) && u[0] !== 'ء' ? '\u200d' : ''; return `${z}<b class="a${TANDA.indexOf(k)}">${z}${u}</b>`; });
const warnaLatin = t => t.replace(/(uuna|iina|aani|aini|un|an|in|[uai])([¹²³])/g, (_, u, k) => `<b class="a${TANDA.indexOf(k)}">${u}</b>`).replace(/(kh|sh|dh|th|zh|gh|sy|ts|dz|[a-zḥ‘’])⁰/g, '<b class="a0">$1</b>');
const baris = ([a, l, m, , ket], i, k = 'contoh') => `<button type="button" class="${k}" data-aksi="bunyi" data-b="${i}">${arab(a, { hias: warnaArab })}<span class="latin">${warnaLatin(l)}</span><span class="maksud">${m}</span>${ket ? `<small class="ket">${ket}</small>` : ''}</button>`;
const bedah = (b, i) => `<button type="button" class="bedah" data-aksi="bunyi" data-b="${i}"><span class="kata-kata" dir="rtl">${b.kata.map(([a, l, peran, m]) => { const k = (a.match(/[⁰¹²³]/) || [''])[0]; return `<span class="suku ${k ? 'a' + TANDA.indexOf(k) : ''}">${ar(warnaArab(a))}<span class="latin" dir="ltr">${warnaLatin(l)}</span>${peran ? `<span class="peran" dir="auto">${peran}</span>` : ''}<span class="arti" dir="ltr">${m}</span></span>`; }).join('')}</span><span class="utuh">${b.arti}</span></button>`;

/* ---------- ayat: teks dan terjemah dari Kementerian Agama, suara qari pilihan. Tidak pernah suara buatan. ---------- */
const kartuAyat = ([s, n, W, ket], i) => { const a = ayatDi(s, n); return `<div class="ayat-n"><button type="button" data-aksi="ayat" data-i="${i}" aria-label="Dengar ${suratNo(s).nama} ayat ${n}"><span class="ar pk" lang="ar" dir="rtl">${a.kata.map((k, j) => `<span class="kt ${W.includes(j) ? 'sorot' : ''}"><span>${k[0]}</span><small lang="id" dir="ltr">${k[1]}</small></span>`).join(' ')}</span><span class="bulat-kecil">${ik('putar', 20)}</span></button><p class="arti-ayat">${a.arti.replace(/\[\d+\]/g, '')}</p><p class="ket-ayat">${ket}</p><a class="tautan" href="#ayat-${s}-${n}">${suratNo(s).nama} ayat ${n}</a></div>`; };
function putarAyat([s, n], el) {
  const id = S.set.qari, w = waktu(id, s, n), K = $$('.ar>span', el), padam = () => K.forEach(e => e.classList.remove('kini'));
  mainkan(siapkanAyat(id, s, n), { dari: Math.max(0, w[0][0] - 60), sampai: w[w.length - 1][1] + 180, tiap(t) { if (t === Infinity) return padam(); K.forEach((e, i) => e.classList.toggle('kini', t >= w[i][0] - 40 && t < w[i][1] + 30)); } });
  setTimeout(() => el.classList.add('berbunyi'), 0);
}

export const kalimatNahwu = async () => (await isi()).NAHWU.flatMap(l => [...l.contoh.flatMap(c => c.isi.map(x => [buang(x[0]), x[2]])), ...l.keliru.map(([, y, arti]) => [y[0], arti])]);

/* ---------- halaman utama ---------- */
const BAGIAN = [['Kata dan kalimat pertama', 1, 5], ['Menyambung kata', 6, 10], ['Kalimat yang lebih panjang', 11, 15]];
const barisPelajaran = n => { const [judul, bisa] = DAFTAR[n - 1], s = lulus(n), u = nilai(n).u; return `<li><a href="#nahwu-${n}"><span class="titik-n ${s ? 'terisi' : ''}">${n}</span><span class="nama"><b>${judul}</b><small>${bisa[0].toUpperCase() + bisa.slice(1)}</small></span>${s ? ik('benar', 22) : u ? bilahNilai(u, 'pendek') : ik('lanjut', 20)}</a></li>`; };
const HALAMAN = [['#nahwu-standar', 'Adakah standar resmi?', 'Siapa yang menjaga bahasa Arab, dan ejaan yang boleh dua bentuk'], ['#nahwu-latin', 'Cara membaca huruf Latin', 'Tanda ḥ, ‘, dan ’, dan tulisan di papan jalan Saudi'], ['#nahwu-angka', 'Angka ١٢٣', 'Membaca harga, nomor kamar, dan nomor ayat'], ['#nahwu-beda', 'Fusha dan logat Jeddah', 'Yang berubah saat Anda pindah dari kelas ke taksi'], ['#nahwu-hamzah', 'Ujian Hamzah', 'Ujian resmi bahasa Arab dari Arab Saudi']];
const barisHalaman = ([k, a, c]) => `<li><a class="baris-ke" href="${k}">${gambar({ '#nahwu-standar': 'sumber', '#nahwu-latin': 'huruf', '#nahwu-angka': 'papan', '#nahwu-beda': 'percakapan', '#nahwu-hamzah': 'kampus', '#nahwu-uji': 'tes' }[k] || 'baca')}<span class="nama"><b>${a}</b><small>${c}</small></span>${ik('lanjut', 20)}</a></li>`;
function layarUtama() {
  denganIsi(F, NAMA_NAHWU, '#kampus', isi(), ({ NAHWU }) => {
    const l = NAHWU[9], D = [[l.bedah.ar, l.bedah.k], [l.tukar.ar, l.tukar.k]], n = kini(), j = nahwuLulus(); let ke = 0;
    app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(NAMA_NAHWU, { balik: '#kampus' })}</div><p class="capaian">Tata bahasa fusha. Aturannya sama di semua negara Arab, dan sama dengan bahasa Al-Qur'an.</p>
      <div class="pentas peraga">${bedah(l.bedah, 0)}</div><div class="aksi"><button type="button" class="btn" data-aksi="tukar">Tukar bunyi akhirnya</button></div><p class="bisik">Hurufnya sama persis. Yang berubah hanya dua harakat, dan artinya terbalik.</p><div class="galat" role="alert" hidden></div></div></header>
    <main class="wadah tumpuk"><p class="kabar"><b>${j}</b> dari ${JUMLAH} pelajaran lulus uji.</p>${bilahNilai(j / JUMLAH)}
      <div class="aksi">${n ? `<a class="btn" href="#nahwu-${n}">${j || nilai(n).u ? 'Lanjut' : 'Mulai'} pelajaran ${n}: ${DAFTAR[n - 1][0]}</a>` : '<a class="btn" href="#nahwu-uji">Uji semua pelajaran</a>'}</div>
      ${BAGIAN.map(([nama, a, b]) => `<section class="rak"><h2>${nama}</h2><ul>${Array.from({ length: b - a + 1 }, (_, i) => barisPelajaran(a + i)).join('')}</ul></section>`).join('')}
      <section class="rak"><h2>Di luar pelajaran</h2><ul>${HALAMAN.map(barisHalaman).join('')}${barisHalaman(['#nahwu-uji', 'Uji semua pelajaran', nilai('semua').u ? `Hasil terbaik ${Math.round(nilai('semua').u * 100)}%` : 'Dua puluh soal acak dari lima belas pelajaran'])}</ul></section>
      <p class="ingat">Disusun Claude dan belum diperiksa ustadz. Teks dan terjemah ayat dari Kementerian Agama RI, dibacakan qari. Kalimat lain memakai suara buatan komputer, dan akhir katanya sengaja dibaca lengkap supaya terdengar.</p></main>`;
    siapkan(D); const bunyikan = () => { const el = $('.bedah'); ucapkan(D[ke][0], { suara: D[ke][1] }); setTimeout(() => el.classList.add('berbunyi'), 0); };
    pasangAksi({ bunyi: bunyikan, tukar() { ke = 1 - ke; $('.peraga').innerHTML = bedah(ke ? l.tukar : l.bedah, 0); $('.bedah').classList.add('baru'); bunyikan(); } });
  });
}

/* ---------- satu pelajaran ---------- */
const pendek = g => g.isi.every(([a, , m, , ket]) => polos(buang(a)).length <= 13 && m.length <= 22 && !ket);
const kelompok = (g, D) => `<section><h2>${g.nama}</h2><div class="${pendek(g) ? 'kartu-kosa' : 'deret-contoh'}">${g.isi.map(x => baris(x, D.push([buang(x[0]), x[3]]) - 1, pendek(g) ? 'kosa' : 'contoh')).join('')}</div></section>`;
const sel = (x, D) => `<td><button type="button" data-aksi="bunyi" data-b="${D.push([buang(x[0]), x[2], x[3]]) - 1}">${ar(warnaArab(x[0]))}<span class="latin">${warnaLatin(x[1])}</span></button></td>`;
const tabel = (t, D) => `<table class="bentuk banding k${t.kepala.length}"><thead><tr><td></td>${t.kepala.map(k => `<th scope="col">${k}</th>`).join('')}</tr></thead><tbody>${t.isi.map(([b, ...s]) => `<tr><th scope="row">${b}</th>${s.map(x => sel(x, D)).join('')}</tr>`).join('')}</tbody></table>`;
const hurufDua = H => `<section><h2>Dua kelompok huruf</h2>${H.map(([nama, h], i) => `<div class="huruf-kel ${i ? 'terdengar' : ''}"><p>${nama}</p><p class="deret-huruf" lang="ar" dir="rtl">${h.split(' ').map(x => `<span>${x}</span>`).join('')}</p></div>`).join('')}</section>`;
const keliru = (K, D) => `<section><h2>Sering keliru</h2><ul class="keliru-daftar">${K.map(([x, y, arti, ket]) => `<li><p class="yang-salah">${ik('keliru', 20)}<span class="tersembunyi">Keliru:</span>${x[0] ? ar(x[0]) : ''}<span class="latin">${x[1]}</span></p><button type="button" class="yang-benar" data-aksi="bunyi" data-b="${D.push([y[0], y[2]]) - 1}">${ik('benar', 20)}<span class="tersembunyi">Tepat:</span>${arab(y[0])}<span class="latin">${y[1]}</span><span class="maksud">${arti}</span></button><p class="sebab-k">${ket}</p></li>`).join('')}</ul></section>`;
const istilah = (T, D) => `<section><h2>Istilahnya di kelas</h2><ul class="istilah-daftar">${T.map(([a, l, m, k]) => `<li><button type="button" data-aksi="bunyi" data-b="${D.push([a, k]) - 1}">${ar(a)}<span class="nama"><span class="latin">${l}</span><span>${m}</span></span></button></li>`).join('')}</ul></section>`;
const bait = (b, D) => `<figure class="bait"><button type="button" data-aksi="bunyi" data-b="${D.push([b.isi[0][0], b.isi[0][2]]) - 1}">${ar(b.isi[0][0])}<span class="latin">${b.isi[0][1]}</span></button><button type="button" data-aksi="bunyi" data-b="${D.push([b.isi[1][0], b.isi[1][2]]) - 1}">${ar(b.isi[1][0])}<span class="latin">${b.isi[1][1]}</span></button><blockquote>${b.arti}</blockquote><figcaption>${b.dari}</figcaption></figure>`;
// Kata "kitab" ditulis seperti mushaf abad pertama: tanpa titik huruf, dengan satu titik merah untuk bunyi akhirnya
const KITAB = 'M314 0Q195 0 133 -47Q70 -93 70 -184Q70 -241 85 -294H124Q123 -290 122 -273Q121 -256 121 -245Q121 -187 143 -155Q165 -124 213 -107Q237 -99 269 -95Q301 -90 340 -90Q431 -90 519 -108Q606 -126 675 -159Q668 -180 657 -208Q646 -236 634 -264Q624 -288 619 -304Q614 -320 614 -330Q614 -352 634 -377Q654 -401 688 -420Q701 -362 709 -319Q717 -277 722 -247Q726 -218 726 -198Q726 -179 716 -150Q707 -122 690 -89Q646 -62 587 -42Q529 -22 460 -11Q391 0 314 0ZM1057 -3Q1011 -3 978 -17Q945 -30 926 -54Q908 -79 904 -111Q902 -137 898 -174Q894 -212 889 -259Q885 -307 880 -363Q875 -420 870 -483Q865 -546 859 -615Q878 -630 899 -645Q920 -661 944 -674Q947 -597 948 -521Q949 -446 950 -365Q952 -283 956 -190L959 -119Q981 -105 1005 -99Q1029 -93 1057 -93Q1065 -93 1065 -85V-11Q1065 -3 1057 -3ZM1048 -3Q1040 -3 1040 -11V-85Q1040 -93 1048 -93Q1118 -93 1150 -120Q1160 -128 1173 -150Q1186 -173 1208 -215Q1217 -231 1226 -236Q1235 -242 1247 -242Q1263 -242 1277 -232Q1266 -206 1254 -180Q1243 -153 1230 -127Q1261 -109 1289 -101Q1317 -93 1349 -93Q1357 -93 1357 -85V-11Q1357 -3 1349 -3Q1262 -3 1195 -65Q1191 -58 1186 -52Q1182 -45 1177 -40Q1166 -26 1129 -14Q1092 -3 1048 -3ZM1340 -3Q1332 -3 1332 -11V-85Q1332 -93 1340 -93Q1408 -93 1460 -99Q1511 -105 1549 -113Q1574 -118 1596 -126Q1619 -134 1638 -144Q1629 -170 1609 -196Q1590 -222 1562 -247Q1539 -267 1507 -288Q1476 -309 1435 -330Q1423 -327 1410 -327Q1383 -327 1364 -345Q1346 -364 1346 -392Q1346 -403 1349 -420Q1352 -437 1356 -454Q1361 -471 1365 -483Q1369 -496 1372 -497Q1438 -531 1486 -554Q1534 -578 1573 -595Q1612 -613 1649 -629Q1687 -645 1730 -663Q1746 -648 1746 -620Q1746 -593 1735 -579Q1724 -565 1700 -554Q1639 -528 1585 -505Q1532 -482 1484 -462Q1436 -443 1389 -425Q1465 -406 1533 -363Q1601 -321 1641 -268Q1682 -215 1682 -167Q1682 -86 1594 -44Q1551 -24 1488 -13Q1425 -3 1340 -3Z';
const TITIK = [['kitaabu', 'di depan huruf', -45, -150], ['kitaaba', 'di atas huruf', 400, -395], ['kitaabi', 'di bawah huruf', 400, 175]];
const titik = t => `<section class="budaya"><h2>Harakat pertama berupa titik berwarna</h2><div class="titik-kuno">${TITIK.map(([la, di, x, y]) => `<figure><svg viewBox="-150 -720 1920 1000" aria-hidden="true"><path fill="currentColor" d="${KITAB}"/><circle cx="${x}" cy="${y}" r="80"/></svg><figcaption><b>${la}</b> ${di}</figcaption></figure>`).join('')}</div><p>${t}</p></section>`;
function layarPelajaran(n) {
  denganIsi(F, DAFTAR[n - 1][0], '#nahwu', isi(), ({ NAHWU }) => {
    const l = NAHWU[n - 1], D = [[l.bedah.ar, l.bedah.k]], atas = bedah(l.bedah, 0), s = lulus(n);
    const tengah = l.contoh.map(g => kelompok(g, D)), tab = l.tabel ? `<section><h2>${n === 10 ? 'Waqf: bunyi saat berhenti' : 'Bentuk lengkapnya'}</h2>${tabel(l.tabel, D)}</section>` : '';
    app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(l.judul, { balik: '#nahwu', ke: `${n} dari ${JUMLAH}` })}</div><p class="istilah-atas" lang="ar" dir="rtl">${l.ar}</p><div class="pentas">${atas}</div><div class="kendali"><button type="button" class="putar" data-aksi="putar" aria-label="Putar suara">${ik('putar', 28)}</button><div class="tengah"><span class="kata-putar">Dengar semua contoh</span></div><button type="button" class="laju" data-aksi="laju" aria-label="Kecepatan suara">${String(S.set.laju).replace('.', ',')}×</button></div><div class="galat" role="alert" hidden></div></div></header>
    <main class="wadah tumpuk"><section class="aturan"><h2>Aturannya</h2>${l.aturan.map(t => `<p class="alinea">${t}</p>`).join('')}</section>
      ${l.huruf ? hurufDua(l.huruf) : ''}${sakelarKata()}${n === 5 || n === 8 || n === 9 ? tab + tengah.join('') : tengah.join('') + tab}
      <section><h2>Di dalam Al-Qur'an</h2><p>Kata yang dibahas berwarna. Ketuk ayatnya untuk mendengar bacaan ${qariId(S.set.qari).pendek}.</p>${l.ayat.map(kartuAyat).join('')}</section>
      ${keliru(l.keliru, D)}${n === 10 ? '<p class="tips">Dua kekeliruan ini pernah ada di aplikasi ini, di bagian Kampus dan Kajian. Sekarang sudah diperbaiki.</p>' : ''}${l.titik ? titik(l.titik) : ''}${istilah(l.istilah, D)}${l.bait ? bait(l.bait, D) : ''}
      <div><a class="btn lebar" href="#nahwu-${n}-uji">${s ? 'Latihan lagi' : 'Latihan'}</a>${labelBuatan}</div>
      <div class="sebelah">${n > 1 ? `<a href="#nahwu-${n - 1}">${ik('kembali', 20)}<span><small>Pelajaran ${n - 1}</small>${DAFTAR[n - 2][0]}</span></a>` : '<span></span>'}${n < JUMLAH ? `<a href="#nahwu-${n + 1}"><span><small>Pelajaran ${n + 1}</small>${DAFTAR[n][0]}</span>${ik('lanjut', 20)}</a>` : ''}</div></main>`;
    const P = pemutar(D); pasangAksi({ ...P, ayat(el) { P.hentikan(); if (el.classList.contains('berbunyi') && sedangMain()) return berhenti(); putarAyat(l.ayat[el.dataset.i], el); } });
    const [as, an] = l.ayat[0]; siapkanAyat(S.set.qari, as, an).catch(() => {});
  });
}

/* ---------- latihan ---------- */
const jadiSoal = s => { const x = { ar: s.ar, latin: s.la, s: s.k, sebab: s.ket };
  if (s.j === 'p') return { ...x, jenis: 'tanya', tanya: s.q, opsi: [s.b, ...s.x], benar: s.b };
  const b = s.j === 'i' ? { ar: s.b[0], latin: s.b[1] } : { ar: s.ar, latin: s.la }, opsi = [b, ...s.x.map(([a, l]) => ({ ar: a, latin: l }))];
  return s.j === 'i' ? { ...x, jenis: 'isi', isi: s.isi, arti: s.arti, opsi, benar: b } : { ...x, jenis: 'pilih', perintah: 'Mana yang tepat?', ...(s.arti.endsWith('?') ? { tanya: s.arti } : { arti: s.arti }), opsi, benar: b }; };
function soalContoh(L, nDengar, nSusun) {
  const C = L.flatMap(l => l.contoh.flatMap(c => c.isi)).map(([a, la, arti, k]) => ({ ar: buang(a), latin: buang(la), arti, s: k })), H = [], pakai = new Set();
  for (const x of acak(C)) { if (H.length === nSusun) break; const K = kepingKalimat(x.ar, x.latin); if (/[.،؟!] \S/.test(x.ar) || K.length < 3 || K.length > 6 || new Set(K.map(k => k.a)).size < K.length) continue; pakai.add(x.ar); H.push({ jenis: 'susun', ...x, keping: K }); }
  let d = 0; for (const x of acak(C)) { if (d === nDengar) break; if (pakai.has(x.ar)) continue; const y = beda(x, C, 2); if (y.length < 2) continue; d++; H.push({ jenis: 'dengar', ...x, tanya: 'Apa artinya?', opsi: [x.arti, ...y.map(z => z.arti)], benar: x.arti }); }
  return H;
}
function layarUji(n) {
  denganIsi(F, 'Latihan', `#nahwu-${n}`, isi(), ({ NAHWU }) => {
    const l = NAHWU[n - 1], buat = () => { const c = soalContoh([l], 2, 1); return acak([...acak(l.soal).slice(0, 10 - c.length).map(jadiSoal), ...c]); };
    ujian({ fokus: F, hitung: 'kampus', judul: l.judul, balik: `#nahwu-${n}`, soal: buat(), buat, usai({ betul, dari }) { hitungHari('nh');
      const h = betul / dari; catat(n, h); const ya = h >= LULUS, y = kini();
      return { besar: ya ? `Pelajaran ${n} lulus` : `${betul} dari ${dari} jawaban tepat`, teks: ya ? `${betul} dari ${dari} tepat. Anda sudah bisa ${l.bisa}.` : 'Batas lulus 70%. Baca lagi aturannya, dengarkan contohnya, lalu ulangi.',
        tombol: ya ? [y ? { t: `Pelajaran ${y}: ${DAFTAR[y - 1][0]}`, ke: `#nahwu-${y}` } : { t: 'Uji semua pelajaran', ke: '#nahwu-uji' }, { t: 'Latihan lagi', aksi: 'lagi' }] : [{ t: 'Latihan lagi', aksi: 'lagi' }, { t: 'Baca lagi', ke: `#nahwu-${n}` }] }; } });
  });
}
function layarUjiSemua() {
  denganIsi(F, 'Uji semua pelajaran', '#nahwu', isi(), ({ NAHWU }) => {
    // satu soal dari tiap pelajaran, ditambah soal lain sampai genap dua puluh
    const buat = () => { const c = soalContoh(NAHWU, 1, 1), satu = NAHWU.map(l => acak(l.soal)[0]), sisa = acak(NAHWU.flatMap(l => l.soal).filter(x => !satu.includes(x))); return acak([...[...satu, ...sisa.slice(0, 20 - satu.length - c.length)].map(jadiSoal), ...c]); };
    ujian({ fokus: F, hitung: 'kampus', judul: 'Uji semua pelajaran', balik: '#nahwu', soal: buat(), buat, usai({ betul, dari }) { catat('semua', betul / dari); const n = kini(); return { besar: `${betul} dari ${dari} jawaban tepat`, teks: betul / dari >= .85 ? 'Dasarnya sudah kuat. Sekarang perhatikan bunyi akhir kata saat mendengar ayat dan kajian.' : 'Soalnya diambil dari semua pelajaran. Ulangi pelajaran yang masih ragu.', tombol: [{ t: 'Uji lagi', aksi: 'lagi' }, n ? { t: `Pelajaran ${n}`, ke: `#nahwu-${n}` } : { t: 'Kembali', ke: '#nahwu' }] }; } });
  });
}

/* ---------- angka ---------- */
const timur = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const kartuAngka = ([n, a, l, k], D) => `<button type="button" class="angka" data-aksi="bunyi" data-b="${D.push([a, k]) - 1}"><span class="bentuk-timur" lang="ar">${timur(n)}</span><b>${n.toLocaleString('id-ID')}</b><span class="latin">${l}</span></button>`;
function layarAngka() {
  denganIsi(F, 'Angka ١٢٣', '#nahwu', lain(), ({ ANGKA }) => {
    const D = [], G = ANGKA.map(g => `<section><h2>${g.nama}</h2>${g.nama === 'Satuan disebut dulu' ? '<p>Angkanya ditulis dari kiri ke kanan seperti biasa. Tetapi menyebutnya mulai dari satuan: lima dan dua puluh.</p>' : ''}<div class="deret-angka ${g.isi[0][0] > 10 ? 'lebar' : ''}">${g.isi.map(x => kartuAngka(x, D)).join('')}</div></section>`).join('');
    app.innerHTML = `${penggung(F, 'Angka ١٢٣', '#nahwu', 'Dengar semua angka', 'Di Arab Saudi, ١٢٣ dan 123 dipakai berdampingan: di label harga, pelat mobil, dan pintu.')}<main class="wadah tumpuk">
      <section class="budaya"><h2>Yang sering tertukar</h2><ul class="tertukar"><li><span lang="ar">٥</span>5, bukan nol</li><li><span lang="ar">٠</span>nol, hanya titik</li><li><span lang="ar">٦</span>6, walaupun mirip 7</li><li><span lang="ar">٧</span>7, terbuka ke atas</li><li><span lang="ar">٨</span>8, terbuka ke bawah</li></ul></section>${G}
      <section><h2>Mana yang resmi?</h2><p>Dua-duanya. Tidak ada keputusan bersama yang mewajibkan salah satunya. Arab Saudi dan Mesir banyak memakai ١٢٣, sedangkan Maroko, Aljazair, dan Tunisia memakai 123. Nomor ayat di Mushaf Madinah memakai ١٢٣.</p></section><div><a class="btn lebar" href="#nahwu-angka-uji">Latihan angka</a>${labelBuatan}</div></main>`;
    pasangAksi(pemutar(D));
  });
}
function ujiAngka() {
  denganIsi(F, 'Latihan angka', '#nahwu-angka', lain(), ({ ANGKA }) => {
    const semua = ANGKA.flatMap(g => g.isi), dekat = (n, m = 2) => acak(semua.map(x => x[0]).filter(x => x !== n)).sort((a, b) => Math.abs(String(a).length - String(n).length) - Math.abs(String(b).length - String(n).length) || Math.random() - .5).slice(0, m);
    // angka yang bentuknya sering tertukar ikut menjadi pilihan
    const mirip = { 5: 0, 0: 5, 6: 7, 7: 8, 8: 7, 2: 3, 3: 2 }, lainnya = n => mirip[n] !== undefined ? [mirip[n], ...dekat(n, 3).filter(x => x !== mirip[n])].slice(0, 2) : dekat(n);
    const buat = () => { const A = acak(semua); return acak([...A.slice(0, 6).map(([n, a, l, k]) => ({ jenis: 'dengar', ar: a, latin: l, arti: `${timur(n)} = ${n.toLocaleString('id-ID')}`, s: k, tanya: 'Angka mana yang Anda dengar?', opsi: [n, ...lainnya(n)].map(timur), benar: timur(n) })), ...acak([...semua.slice(0, 10), ...A.slice(6)]).slice(0, 5).map(([n]) => ({ jenis: 'tanya', tanya: `<span>Angka berapa ini?</span><b class="angka-besar" lang="ar">${timur(n)}</b>`, opsi: [n, ...lainnya(n)].map(String), benar: String(n) }))]); };
    ujian({ fokus: F, hitung: 'kampus', judul: 'Latihan angka', balik: '#nahwu-angka', soal: buat(), buat, usai({ betul, dari }) { catat('angka', betul / dari); return { besar: `${betul} dari ${dari} angka terbaca`, teks: betul / dari >= .8 ? 'Sekarang coba baca nomor ayat di mushaf Anda.' : 'Ulangi beberapa kali. Yang paling sering tertukar: ٥ dan ٠, ٦ dan ٧.', tombol: [{ t: 'Latihan lagi', aksi: 'lagi' }, { t: 'Kembali', ke: '#nahwu-angka' }] }; } });
  });
}

/* ---------- fusha dan logat ---------- */
function layarBeda() {
  denganIsi(F, 'Fusha dan logat Jeddah', '#nahwu', lain(), ({ BEDA }) => {
    const D = [], T = BEDA.map(g => `<section><h2>${g.nama}</h2>${{ 'Aturan yang berbeda': '<p>Logat memangkas banyak aturan. Bunyi akhir -u, -a, dan -i hilang semua, dan bentuk dua hanya tersisa pada benda.</p>', 'Bunyi yang berbeda': '<p>Saat membaca Al-Qur\'an, selalu pakai bunyi di kolom fusha.</p>' }[g.nama] || ''}${tabel({ kepala: ['Fusha', 'Jeddah'], isi: g.isi }, D)}</section>`).join('');
    app.innerHTML = `${penggung(F, 'Fusha dan logat Jeddah', '#nahwu', 'Dengar semua contoh', 'Satu bahasa, dua gaya. Orang Saudi berpindah di antara keduanya setiap hari.')}<main class="wadah tumpuk">
      <section><h2>Kapan memakai yang mana</h2><dl class="kapan"><div><dt>Fusha</dt><dd>Al-Qur'an, khotbah, kajian, kuliah, berita, surat resmi, dan pengumuman.</dd></div><div><dt>Logat</dt><dd>Taksi, pasar, rumah makan, asrama, dan obrolan dengan teman.</dd></div></dl><p>Kalau belum hafal logatnya, pakai fusha saja. Anda akan dimengerti di mana-mana.</p></section>${T}
      <div><a class="btn lebar" href="#nahwu-beda-uji">Latihan: fusha atau logat?</a><a class="btn kedua lebar" href="#sekarang">Beda Jeddah dengan Riyadh</a>${labelBuatan}</div></main>`;
    pasangAksi(pemutar(D));
  });
}
function ujiBeda() {
  denganIsi(F, 'Fusha atau logat?', '#nahwu-beda', lain(), ({ BEDA }) => {
    const B = BEDA.flatMap(g => g.isi), gaya = ['Fusha', 'Logat Jeddah'];
    const buat = () => { const A = acak(B), k = acak([0, 0, 0, 1, 1, 1]); return acak([...A.slice(0, 6).map((r, i) => { const x = r[k[i] + 1]; return { jenis: 'dengar', ar: x[0], latin: x[1], s: x[2], kursus: x[3], arti: `${gaya[k[i]]}, artinya: ${r[0]}`, tanya: 'Fusha atau logat?', opsi: gaya, benar: gaya[k[i]] }; }),
      ...A.slice(6, 11).map((r, i) => { const m = i % 2, x = r[2 - m], y = r[1 + m], lainnya = acak(B.filter(z => z !== r)).slice(0, 2).map(z => z[1 + m]), jadi = z => ({ ar: z[0], latin: z[1] }), b = jadi(y); return { jenis: 'pilih', tanya: `Apa ${m ? 'logatnya' : 'fushanya'}: “${x[1]}” (${r[0]})?`, ar: y[0], latin: y[1], s: y[2], kursus: y[3], sebab: `${m ? 'Fusha' : 'Logat'}: <i>${x[1]}</i>. ${m ? 'Logat' : 'Fusha'}: <i>${y[1]}</i>.`, opsi: [b, ...lainnya.map(jadi)], benar: b }; })]); };
    ujian({ fokus: F, hitung: 'kampus', judul: 'Fusha atau logat?', balik: '#nahwu-beda', soal: buat(), buat, usai({ betul, dari }) { catat('beda', betul / dari); return { besar: `${betul} dari ${dari} jawaban tepat`, teks: betul / dari >= LULUS ? 'Anda sudah bisa membedakan bahasa kelas dan bahasa jalan.' : 'Dengarkan lagi tabelnya. Ciri tercepat: bunyi akhir -u, -a, -i hanya ada di fusha.', tombol: [{ t: 'Latihan lagi', aksi: 'lagi' }, { t: 'Kembali', ke: '#nahwu-beda' }] }; } });
  });
}

/* ---------- standar resmi, huruf Latin, dan ujian Hamzah ---------- */
const luar = (u, t) => `<a class="tautan" href="${u}" target="_blank" rel="noopener">${t}</a>`;
function layarStandar() {
  denganIsi(F, 'Adakah standar resmi?', '#nahwu', lain(), ({ PENJAGA, EJAAN, KURSI, SUMBER }) => {
    const D = [];
    app.innerHTML = `${penggung(F, 'Adakah standar resmi?', '#nahwu', 'Dengar contoh hamzah', 'Tidak ada satu buku tata bahasa yang ditetapkan bersama oleh semua negara Arab.')}<main class="wadah tumpuk">
      <section><h2>Yang mereka pegang bersama</h2><p class="alinea">Semua negara Arab mengajarkan nahwu fusha klasik yang sama, dengan Al-Qur'an sebagai rujukan tertinggi. Jadi 15 pelajaran di sini berlaku dari Maroko sampai Oman.</p><p class="alinea">Akademi bahasa di Damaskus, Kairo, Riyadh, dan kota lain mengurus ejaan dan istilah baru. Keputusannya berupa anjuran. Karena itu Anda bisa menemukan dua ejaan yang sama-sama benar.</p></section>
      <section><h2>Ejaan yang boleh dua bentuk</h2><ul class="dua-ejaan">${EJAAN.map(([m, a, b, k]) => `<li><b>${m}</b><span class="berdampingan" lang="ar" dir="rtl"><span class="ar-biasa">${a}</span><span class="ar-biasa">${b}</span></span><p>${k}</p></li>`).join('')}</ul></section>
      <section><h2>Tempat duduk hamzah</h2><p>Hamzah di tengah kata duduk di huruf yang cocok dengan bunyi terkuat di sekitarnya. Urutannya: <i>i</i>, lalu <i>u</i>, lalu <i>a</i>, lalu huruf mati. Ada beberapa pengecualian, terutama sesudah bunyi panjang.</p><ul class="huruf kursi">${KURSI.map(([a, l, k, arti, adu, h]) => `<li><span class="satu-huruf" lang="ar">${h}</span><span class="nama">${adu}</span><button type="button" data-aksi="bunyi" data-b="${D.push([a, k]) - 1}">${ar(a)}<small>${l}, ${arti}</small></button></li>`).join('')}</ul></section>
      <section><h2>Para penjaganya</h2><ol class="garis-waktu">${PENJAGA.map(([t, k]) => `<li><b>${t}</b><p>${k}</p></li>`).join('')}</ol></section>
      <section><h2>Sumber</h2><ul class="sumber-daftar">${SUMBER.map(([n, k, u]) => `<li><b>${luar(u, n)}</b>${k}</li>`).join('')}</ul></section>${labelBuatan}</main>`;
    pasangAksi(pemutar(D));
  });
}
function layarLatin() {
  denganIsi(F, 'Cara membaca huruf Latin', '#nahwu', lain(), ({ LATIN }) => {
    app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala('Cara membaca huruf Latin', { balik: '#nahwu' })}</div><p class="capaian">Bacaan Latin hanya jembatan. Tiga tanda ini membedakan bunyi yang mengubah arti.</p><ul class="tiga-tanda"><li><b>ḥ</b><span lang="ar">ح</span><small>h yang ditekan dari tengah tenggorokan</small></li><li><b>‘</b><span lang="ar">ع</span><small>tenggorokan menyempit dan bergetar</small></li><li><b>’</b><span lang="ar">ء</span><small>suara putus sebentar</small></li></ul></div></header><main class="wadah tumpuk">
      <section class="budaya"><h2>Hati-hati di jalan</h2><p>Papan jalan di Arab Saudi memakai huruf Latin gaya Inggris. Di sana <i>th</i> berarti <bdi lang="ar">ث</bdi> dan <i>sh</i> berarti <bdi lang="ar">ش</bdi>. Contohnya <i>Thuwal</i> (<bdi lang="ar">ثول</bdi>), <i>Sharurah</i> (<bdi lang="ar">شرورة</bdi>), dan <i>Dhahran</i> (<bdi lang="ar">الظهران</bdi>).</p></section>
      <section><h2>Satu huruf, tiga cara menulis</h2><p>Hanya huruf yang berbeda. Yang lain sama di mana-mana.</p><div class="gulung"><table class="latin-tabel"><thead><tr><th scope="col">Huruf</th><th scope="col">Aplikasi ini</th><th scope="col">Pedoman Indonesia</th><th scope="col">Papan jalan Saudi</th></tr></thead><tbody>${LATIN.map(([h, ...s]) => `<tr><th scope="row" lang="ar">${h}</th>${s.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="ingat">Pedoman Indonesia adalah keputusan bersama dua menteri tahun 1987. Aplikasi ini memakai <i>ts, dz, sh, dh, th, zh</i> supaya mudah dibaca, dan <i>ḥ</i>, <i>‘</i>, <i>’</i> seperti pedoman itu.</p></section>
      <section><h2>Bunyi panjang dan huruf ganda</h2><p><i>Aa, ii, uu</i> dibaca dua kali lebih panjang. Huruf yang ditulis dua kali ditahan sebentar. Huruf yang tidak tertulis tidak dibaca: di sini <i>was-salaamu</i>, bukan <i>wa al-salaamu</i>.</p><a class="btn kedua" href="#telinga">Uji telinga: bedakan ḥ, h, ‘, dan&nbsp;’</a></section></main>`;
    pasangAksi({});
  });
}
function layarHamzah() {
  const T = [['Mendengar', '35 menit', 'Pengumuman kampus, jadwal halaqah, dan video kajian'], ['Membaca', '60 menit', 'Nahwu dasar, dan percakapan kampus dengan bacaan saja'], ['Menulis', '40 menit', 'Belum dilatih di aplikasi ini. Tulis tangan setiap hari dan minta koreksi guru.'], ['Berbicara', '20 menit', 'Praktik percakapan kampus dengan menjawab lewat suara']];
  app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala('Ujian Hamzah', { balik: '#nahwu' })}</div><p class="capaian">Ujian kemampuan bahasa Arab untuk orang yang bahasa ibunya bukan Arab, dari Akademi Raja Salman di Riyadh.</p><ol class="tingkat" aria-label="Tingkat hasil ujian">${['A2', 'B1', 'B2', 'C1'].map(t => `<li class="${t === 'B2' ? 'tuju' : ''}">${t}${t === 'B2' ? '<small>contoh syarat S1</small>' : ''}</li>`).join('')}</ol></div></header><main class="wadah tumpuk">
    <section><h2>Untuk siapa</h2><p class="alinea">Ujian ini menjadi syarat dasar untuk mendaftar lewat portal resmi Study in Saudi. Tingkat yang diminta berbeda di tiap program. Contohnya, S1 Bahasa Arab untuk mahasiswi internasional di Riyadh meminta paling rendah B2.</p><p class="alinea">Universitas Islam Madinah dan Umm Al-Qura punya tes penempatan sendiri untuk institut bahasanya. Tanyakan syarat terbaru langsung ke kampusnya.</p></section>
    <section><h2>Isi ujian dan cara berlatih</h2><p>75 soal dalam 155 menit. Hasilnya tingkat A2 sampai C1.</p><ul class="bagian-ujian">${T.map(([a, b, c]) => `<li><b>${a}<small>${b}</small></b><p>${c}</p></li>`).join('')}</ul></section>
    <section><h2>Langkah berikutnya</h2><ul class="kampus-daftar">${[['https://ksaa.futurex.sa/courses/course-v1:ksaa+3+3/about', 'Kursus persiapan Miran', 'Resmi dan gratis. Tiga minggu, dua jam per minggu.'], ['https://forms.ksaa.gov.sa/ar/hamza', 'Pendaftaran dan hasil ujian', 'Situs resmi akademinya, berbahasa Arab.'], ['https://studyinsaudi.sa/', 'Study in Saudi', 'Daftar program dan syarat setiap kampus.']].map(([u, a, c]) => `<li><a href="${u}" target="_blank" rel="noopener"><b>${a}</b><small>${c}</small>${ik('buka', 18)}</a></li>`).join('')}</ul></section>
    <p class="ingat">Dibaca Desember 2026. Ujiannya gratis pada tahun 2024 dan 2025. Biaya sesudah itu belum kami temukan, jadi periksa di situs resminya. Aplikasi ini cocok untuk persiapan awal. Untuk B2, Anda tetap perlu guru dan banyak membaca.</p></main>`;
  pasangAksi({});
}

/* ---------- alamat ---------- */
export function layarNahwu(a, b = []) {
  const n = +a, uji = b[0] === 'uji';
  if (n >= 1 && n <= JUMLAH) return uji ? layarUji(n) : layarPelajaran(n);
  const H = { uji: layarUjiSemua, angka: uji ? ujiAngka : layarAngka, beda: uji ? ujiBeda : layarBeda, standar: layarStandar, latin: layarLatin, hamzah: layarHamzah };
  return (H[a] || layarUtama)();
}
// naskah lengkap untuk dikirim ke ustadz
export async function lembarNahwu() {
  const bersih = x => buang(x).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'), t = ([a, l, m]) => `${bersih(a)} (${bersih(l)}) = ${m}`;
  return (await isi()).NAHWU.map(l => `PELAJARAN ${l.no}: ${l.judul.toUpperCase()}\n\n${l.aturan.map(bersih).join('\n')}\n\nContoh\n${l.contoh.flatMap(c => c.isi).map(t).join('\n')}${l.tabel ? `\n\nBentuk\n${l.tabel.isi.map(([b, ...s]) => `${b}: ${s.map(x => `${x[0]} (${x[1]})`).join(', ')}`).join('\n')}` : ''}\n\nAyat\n${l.ayat.map(([s, n, W, k]) => `${suratNo(s).nama} ${n} [${W.map(i => ayatDi(s, n).kata[i][0]).join(' ')}]: ${bersih(k)}`).join('\n')}\n\nSering keliru\n${l.keliru.map(([x, y, m, k]) => `${x[0] || x[1]} -> ${y[0]} (${y[1]}) = ${m}. ${bersih(k)}`).join('\n')}\n\nIstilah\n${l.istilah.map(t).join('\n')}\n\nSoal\n${l.soal.map(s => `${s.q || s.arti}${s.ar ? ` ${s.ar}` : ''}${s.j === 'p' ? ` Jawaban: ${s.b}.` : ` Bukan: ${s.x.map(x => x[0]).join(' / ')}.`} ${bersih(s.ket)}`).join('\n')}`).join('\n\n\n');
}
