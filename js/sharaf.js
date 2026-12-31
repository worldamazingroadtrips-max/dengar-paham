// Sharaf Bergambar: 42 pelajaran dalam tiga tingkat, dengan peraga huruf, mesin tashrif, pencari akar, latihan, dan ayat.
import { gambar } from './gambar.js';
import { app, $, $$, S, simpan, ik, acak, kepala, pasangAksi, tanggal, hitungHari } from './alat.js';
import { DAFTAR } from '../data/sharaf/indeks.js';
import { FIIL } from '../data/sharaf/fiil.js';
import { ucapkan, qariId, ayatDi, waktu, siapkanAyat, mainkan, berhenti, sedangMain } from './suara.js';
import { muatSurat, infoSurat } from './mushaf.js';
import { bilahNilai, labelBuatan } from './bingkai.js';
import { ar, berkas, denganIsi, pemutar, ujian } from './latihan.js';
import { tashrif, bentukKata, artiSel, artiDasar, namaJenis, wazan, BENTUK, PELAKU } from './sharaf-mesin.js';
import { peraga, kata, keping, akarKeping, kartuKata, pil, layarSel, petaPelaku, sel, fiil, potong, alatCetakan, alatTangga, alatLangkah, pasanganSuara, KAMUS_BENTUK } from './sharaf-gambar.js';
import { soalMesin, kolam } from './sharaf-soal.js';

const F = 'sharaf', LULUS = .7, JUMLAH = DAFTAR.length; export const NAMA_SHARAF = 'Sharaf Bergambar';
export const TINGKAT = [['Pemula', 1, 14, 'Dari satu akar sampai menemukan akar kata apa pun', 'Setara Al-Amtsilah bagian tiga huruf'], ['Menengah', 15, 30, 'Sepuluh bentuk, kata kerja pasif, dan huruf lemah', 'Al-Amtsilah lengkap dan sebagian Al-Binaa\''], ['Lanjut', 31, 42, 'Kata tempat dan alat, sifat, jamak, kaidah huruf, dan kamus', 'Menuju Syadza al-\'Arf dan bagian sharaf Alfiyyah']];
const nilai = n => S.sharaf[n] || {}, lulus = n => (nilai(n).u || 0) >= LULUS, catat = (n, u) => { const r = S.sharaf[n] = S.sharaf[n] || {}; r.u = Math.max(r.u || 0, u); r.t = tanggal(); simpan(); };
export const sharafLulus = (a = 1, b = JUMLAH) => { let j = 0; for (let n = a; n <= b; n++) if (lulus(n)) j++; return j; };
const awal = () => Math.min(JUMLAH, Math.max(1, +S.sharaf.mulai?.n || 1)), kini = () => { for (let n = awal(); n <= JUMLAH; n++) if (!lulus(n)) return n; for (let n = 1; n < awal(); n++) if (!lulus(n)) return n; return 0; };
export const kartuSharaf = () => { const n = kini(), j = sharafLulus(); return n ? { nama: j || nilai(n).u ? `${n}. ${DAFTAR[n - 1][0]}` : 'Satu akar, banyak kata', ket: j ? `${j} dari ${JUMLAH} pelajaran lulus` : `${JUMLAH} pelajaran, pemula sampai lanjut`, ke: j ? `#sharaf-${n}` : '#sharaf' } : { nama: 'Semua pelajaran lulus', ket: 'Buka lagi kapan saja untuk mengulang', ke: '#sharaf' }; };
const tk = n => TINGKAT.findIndex(t => n >= t[1] && n <= t[2]) + 1, isi = t => berkas(`sharaf/isi-${t}`).then(m => m.ISI), semua = () => Promise.all([1, 2, 3].map(isi)).then(x => x.flat()), keluarga = () => berkas('sharaf/keluarga');
const putar = P => (t, k = 'm') => { P?.hentikan(); ucapkan(t.replace(/ـ/g, ''), { suara: k }); }, bungkus = (A, p) => Object.fromEntries(Object.entries(A || {}).map(([k, f]) => [k, el => f(el, p)]));
const arab = t => `<bdi lang="ar" class="ar-sisip">${t}</bdi>`, spasi = r => arab([...r].join(' '));
// pembuat kotak alat untuk halaman di luar pelajaran
const kotak = (kelas, isiKotak, aksi) => { const ganti = el => { const w = $(`.${kelas}`), a = el?.dataset.aksi, v = el?.dataset.v; w.innerHTML = isiKotak(); if (a) ($(`[data-aksi="${a}"]${v !== undefined ? `[data-v="${v}"]` : ''}`, w) || $('button', w))?.focus({ preventScroll: true }); }; return { html: `<div class="alat alat-k ${kelas}">${isiKotak()}</div>`, aksi: Object.fromEntries(Object.entries(aksi).map(([k, f]) => [k, (el, p) => { if (f(el, p) !== false) ganti(el); }])) }; };

/* ---------- membongkar kata: bantuannya dikurangi sedikit demi sedikit ---------- */
function alatBongkar(l) {
  const C = l.contoh.filter(c => !/^لَا /.test(c.t)).slice(0, 5); if (C.length < 3) return { html: '', aksi: {} }; let ke = 0, sampai = 0, salah = '', O = [];
  const L = c => [['Apa huruf akarnya?', spasi(c.r)], ['Apa cetakannya?', arab(c.w)], ['Bentuk apa?', KAMUS_BENTUK[c.j].split(',')[0]], ['Artinya?', c.a]];
  const siapkan = () => { const c = C[ke], q = L(c)[sampai]; if (!q) { O = []; return; } const r = c.r, lain = sampai === 0 ? [r[0] + r[2] + r[1] + (r[3] || ''), r[1] + r[0] + r.slice(2), ...C.map(x => x.r)].map(spasi) : sampai === 1 ? [...C.map(x => arab(x.w)), arab('فَاعِلٌ'), arab('يَفْعَلُ'), arab('فَعَلَ')] : sampai === 2 ? [...C.map(x => KAMUS_BENTUK[x.j].split(',')[0]), 'Madhi', "Mudhari'", "Isim fa'il", 'Mashdar'] : [...C.map(x => x.a), 'yang ditulis', 'jangan pergi', 'kami telah mendengar']; O = acak([q[1], ...acak([...new Set(lain)].filter(x => x !== q[1])).slice(0, 2)]); };
  const mulai = () => { sampai = Math.max(0, 4 - ke); salah = ''; siapkan(); }; mulai();
  const html = () => { const c = C[ke], q = L(c), beres = sampai >= q.length; return `<p class="judul-alat">Kata ${ke + 1} dari ${C.length}${['. Perhatikan dulu', '. Anda isi langkah terakhir', '. Anda isi dua langkah', '. Anda isi tiga langkah', '. Semuanya Anda'][ke] || ''}</p><div class="layar-k">${sampai > 0 ? kata(c.k, 'besar-k') : `<span class="ar-biasa besar-k" lang="ar">${c.t}</span>`}<p class="latin">${c.l}</p>${beres ? keping(c.k) : ''}</div><ol class="urutan">${q.map(([t, j], n) => n < sampai ? `<li><span>${t}</span><b>${j}</b></li>` : n === sampai ? `<li class="isi-sendiri"><span>${t}</span><div class="pil-i">${O.map((o, x) => `<button type="button" data-aksi="bongkar" data-v="${x}">${o}</button>`).join('')}</div></li>` : `<li class="menunggu"><span>${t}</span></li>`).join('')}</ol><p class="pesan tidak" aria-live="polite">${salah}</p><div class="aksi"><button type="button" class="btn kedua" data-aksi="bongkar-dengar">Dengar</button>${beres ? `<button type="button" class="btn" data-aksi="bongkar-lanjut">${ke + 1 < C.length ? 'Kata berikutnya' : 'Ulang dari awal'}</button>` : ''}</div>`; };
  const ganti = () => { $('.bongkar').innerHTML = html(); };
  return { html: `<section><h2>Bongkar bersama</h2><div class="alat alat-k bongkar bertahap">${html()}</div></section>`, aksi: {
    bongkar(el) { const q = L(C[ke])[sampai]; if (O[+el.dataset.v] === q[1]) { sampai++; salah = ''; siapkan(); } else salah = ['Kupas dulu huruf tambahannya.', "Ganti huruf akarnya dengan fa, 'ain, lam, dan salin sisanya.", 'Lihat awalan dan huruf tambahannya.', 'Gabungkan makna akar dengan bentuknya.'][sampai]; ganti(); $('.bongkar .isi-sendiri button, .bongkar .btn')?.focus({ preventScroll: true }); },
    'bongkar-dengar'(_, p) { const c = C[ke]; p(c.t, c.s); }, 'bongkar-lanjut'() { ke = (ke + 1) % C.length; mulai(); ganti(); $('.bongkar button')?.focus({ preventScroll: true }); } } };
}

/* ---------- ayat ---------- */
const surat = l => Promise.all([...new Set(l.ayat.map(a => a[0]))].map(muatSurat)), nama = (s, n) => `${infoSurat(s).nama} ayat ${n}`, artiAyat = (s, n) => ayatDi(s, n).arti.replace(/\[\d+\]/g, '');
const kartuAyat = ([s, n, W, ket]) => `<div class="ayat-n ayat-irab ayat-k"><button type="button" data-aksi="ayat" data-s="${s}" data-n="${n}" aria-label="Dengar ${nama(s, n)}"><span class="ar pk" lang="ar" dir="rtl">${ayatDi(s, n).kata.map((k, j) => { const w = W.find(x => x[0] === j); return `<span class="kt ${w ? 'sorot' : ''}"><span>${k[0]}</span><small lang="id" dir="ltr">${k[1]}</small>${w ? `<i class="akar-kecil" dir="rtl" lang="ar">${[...w[1]].join(' ')}</i>` : ''}</span>`; }).join(' ')}</span><span class="bulat-kecil">${ik('putar', 20)}</span></button><p class="arti-ayat">${artiAyat(s, n)}</p><p class="ket-ayat">${ket}</p><a class="tautan" href="#ayat-${s}-${n}">${nama(s, n)}</a></div>`;
export function putarAyat(el) {
  const s = +el.dataset.s, n = +el.dataset.n; if (el.classList.contains('berbunyi') && sedangMain()) return berhenti(); const id = S.set.qari, w = waktu(id, s, n), K = $$('.ar>span', el), padam = () => K.forEach(e => e.classList.remove('kini'));
  mainkan(siapkanAyat(id, s, n), { dari: Math.max(0, w[0][0] - 60), sampai: w[w.length - 1][1] + 180, tiap(t) { if (t === Infinity) return padam(); K.forEach((e, i) => e.classList.toggle('kini', t >= w[i][0] - 40 && t < w[i][1] + 30)); } }); setTimeout(() => el.classList.add('berbunyi'), 0);
}

/* ---------- halaman utama ---------- */
const baris = n => { const [j, b] = DAFTAR[n - 1], u = nilai(n).u, s = lulus(n); return `<li><a href="#sharaf-${n}"><span class="titik-n ${s ? 'terisi' : ''}">${n}</span><span class="nama"><b>${j}</b><small>${b[0].toUpperCase() + b.slice(1)}</small></span>${s ? ik('benar', 22) : u ? bilahNilai(u, 'pendek') : ik('lanjut', 20)}</a></li>`; };
const ALAT = [['#sharaf-mesin', 'atur', 'Mesin tashrif', `${FIIL.length} kata kerja, semua pelaku dan semua bentuknya`], ['#sharaf-akar', 'cari', 'Cari akar', 'Tulis satu kata kerja Arab, temukan akar dan bentuknya'], ['#sharaf-peta', 'target', 'Peta bentuk', "Sepuluh bentuk dan jenis-jenis fi'il dalam satu lembar"], ['#sharaf-kupas', 'ulangan', 'Kupas kata', 'Permainan melepas huruf tambahan sampai tinggal akarnya']];
function layarUtama() {
  const n = kini(), j = sharafLulus(), C = alatCetakan(kotak);
  app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(NAMA_SHARAF, { balik: '#belajar' })}</div><p class="capaian">Ilmu sharaf dari nol sampai lanjut. Masukkan akar ke cetakan, dan lihat katanya lahir.</p><div class="galat" role="alert" hidden></div></div></header>
    <main class="wadah tumpuk"><section class="gambar-pelajaran">${C.html}</section>
      <p class="kabar"><b>${j}</b> dari ${JUMLAH} pelajaran lulus.</p>${bilahNilai(j / JUMLAH)}
      <div class="aksi">${n ? `<a class="btn" href="#sharaf-${n}">${j || nilai(n).u ? 'Lanjut' : 'Mulai'} pelajaran ${n}: ${DAFTAR[n - 1][0]}</a>` : '<a class="btn" href="#sharaf-campur">Latihan campuran</a>'}<a class="btn kedua" href="#sharaf-tes">${S.sharaf.mulai ? 'Ulangi tes penempatan' : 'Sudah pernah belajar? Cari tingkat Anda'}</a></div>
      ${j ? '<a class="btn kedua" href="#sharaf-campur">Latihan campuran dari yang sudah lulus</a>' : ''}
      <section class="rak"><h2>Alat bantu</h2><ul>${ALAT.map(([k, g, a, b]) => `<li><a class="baris-ke" href="${k}">${gambar(g, F)}<span class="nama"><b>${a}</b><small>${b}</small></span>${ik('lanjut', 20)}</a></li>`).join('')}</ul></section>
      ${TINGKAT.map(([t, a, b, k, set], i) => `<section class="rak tingkat-i"><h2>${t}<small>${sharafLulus(a, b)} dari ${b - a + 1} lulus</small></h2><p class="ket-tingkat">${k}. ${set}.</p><ul>${Array.from({ length: b - a + 1 }, (_, x) => baris(a + x)).join('')}</ul><a class="btn kedua" href="#sharaf-uji-${i + 1}">Uji tingkat ${t.toLowerCase()}${nilai(`t${i + 1}`).u ? `, terbaik ${Math.round(nilai(`t${i + 1}`).u * 100)}%` : ''}</a></section>`).join('')}
      <p class="ingat">Kerangka tingkat pemula dan rumus "AkU yAkIn hAnyA dIA untUkkU kInI" dari buku <i>Ilmu Sharaf Untuk Pemula</i> karya Abu Razin dan Ummu Razin (Maktabah Ar Razin, 2014), yang boleh diperbanyak untuk tujuan nonkomersial. Penjelasan, gambar, contoh, dan materi lanjutnya disusun Claude dan belum diperiksa ustadz. Ayat dan terjemahnya dari Kementerian Agama RI.</p>${labelBuatan}</main>`;
  pasangAksi(bungkus(C.aksi, putar()));
}

/* ---------- satu pelajaran ---------- */
const kelirunya = (K, D) => K.length ? `<section><h2>Sering keliru</h2><ul class="keliru-daftar">${K.map(([x, y, yl, arti, ket, s]) => `<li><p class="yang-salah">${ik('keliru', 20)}<span class="tersembunyi">Keliru:</span><span class="salah-k">${x}</span></p>${s ? `<button type="button" class="yang-benar" data-aksi="bunyi" data-b="${D.push([y, s]) - 1}">` : '<p class="yang-benar">'}${ik('benar', 20)}<span class="tersembunyi">Tepat:</span>${ar(y)}<span class="latin">${yl}</span><span class="maksud">${arti}</span>${s ? '</button>' : '</p>'}<p class="sebab-k">${ket}</p></li>`).join('')}</ul></section>` : '';
function layarPelajaran(n) {
  const janji = Promise.all([isi(tk(n)), keluarga()]).then(async ([I, K]) => { const l = I.find(x => x.no === n); await surat(l); return [l, K]; });
  denganIsi(F, DAFTAR[n - 1][0], '#sharaf', janji, ([l, K]) => {
    const D = [], G = peraga(l, K), B = alatBongkar(l), T = l.langkah && l.gambar[0] !== 'langkah' ? alatLangkah(l.langkah, kotak) : null, c = l.contoh[0], b0 = D.push([c.t, c.s]) - 1, s = lulus(n);
    app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(l.judul, { balik: '#sharaf', ke: `${n} dari ${JUMLAH}` })}</div><p class="istilah-atas" lang="ar" dir="rtl">${l.ar}</p><p class="inti-pelajaran">${l.inti}</p><div class="pentas peraga"><button type="button" class="hero-k" data-aksi="bunyi" data-b="${b0}" aria-label="Dengar ${c.l}">${kata(c.k, 'besar-k')}${keping(c.k)}<span class="arti-k">${c.a}</span></button></div><div class="galat" role="alert" hidden></div></div></header>
    <main class="wadah tumpuk">${G.html ? `<section class="gambar-pelajaran">${G.html}</section>` : ''}
      <section class="aturan"><h2>Aturannya</h2>${l.aturan.map(x => `<p class="alinea">${x}</p>`).join('')}<p class="rumus-hafal">${gambar('belajar', F, 'kecil')}<span><small>Cara mengingat</small>${l.rumus}</span></p></section>
      ${T ? `<section><h2>Selangkah demi selangkah</h2>${T.html}</section>` : ''}
      <section><h2>Contoh</h2><ul class="contoh-k">${l.contoh.map(x => kartuKata(x, `data-aksi="bunyi" data-b="${D.push([x.t, x.s]) - 1}"`)).join('')}</ul></section>
      ${B.html}
      ${l.ayat.length ? `<section><h2>Di dalam Al-Qur'an</h2><p>Akarnya tertulis di bawah kata yang dibahas. Ketuk ayatnya untuk mendengar bacaan ${qariId(S.set.qari).pendek}.</p>${l.ayat.map(kartuAyat).join('')}</section>` : ''}
      ${kelirunya(l.keliru, D)}
      <div><a class="btn lebar" href="#sharaf-${n}-uji">${s ? 'Latihan lagi' : 'Latihan'}</a>${labelBuatan}</div>
      <div class="sebelah">${n > 1 ? `<a href="#sharaf-${n - 1}">${ik('kembali', 20)}<span><small>Pelajaran ${n - 1}</small>${DAFTAR[n - 2][0]}</span></a>` : '<span></span>'}${n < JUMLAH ? `<a href="#sharaf-${n + 1}"><span><small>Pelajaran ${n + 1}</small>${DAFTAR[n][0]}</span>${ik('lanjut', 20)}</a>` : ''}</div></main>`;
    const P = pemutar(D), p = putar(P); pasangAksi({ ...P, ...bungkus(G.aksi, p), ...bungkus(T?.aksi, p), ...bungkus(B.aksi, p), ayat(el) { P.hentikan(); putarAyat(el); } });
    const a = l.ayat[0]; if (a) siapkanAyat(S.set.qari, a[0], a[1]).catch(() => {});
  });
}

/* ---------- latihan ---------- */
const jadi = (s, no) => { if (s.j === 'p') return { jenis: 'tanya', tanya: s.q, opsi: [s.b, ...s.x], benar: s.b, sebab: s.ket, no }; const b = { ar: s.ar, latin: s.la }; return { jenis: 'pilih', perintah: 'Mana yang tepat?', ar: s.ar, latin: s.la, s: s.s, arti: s.arti, opsi: [b, ...s.x.map(([a, l]) => ({ ar: a, latin: l }))], benar: b, sebab: s.ket, no }; };
const tiap = (q, ya) => { if (!q.no) return; const s = S.sharaf.salah = S.sharaf.salah || {}; if (ya) { if (s[q.no]) s[q.no]--; } else s[q.no] = Math.min(9, (s[q.no] || 0) + 1); simpan(); };
const denganKolam = I => { for (const l of I) l.kolam = kolam(I.filter(x => Math.abs(x.no - l.no) < 3 || x.no === l.no).sort((a, b) => Math.abs(a.no - l.no) - Math.abs(b.no - l.no))).slice(0, 14); return I; };
function layarUji(n) {
  denganIsi(F, 'Latihan', `#sharaf-${n}`, isi(tk(n)).then(denganKolam), I => { const l = I.find(x => x.no === n), buat = () => { const a = acak(l.soal).slice(0, 5).map(s => jadi(s, n)); return [...a.slice(0, 2), ...acak([...a.slice(2), ...soalMesin(l, 12 - a.length)])]; };
    ujian({ fokus: F, hitung: 'kampus', judul: l.judul, balik: `#sharaf-${n}`, soal: buat(), buat, tiap, usai({ betul, dari }) { hitungHari('nh'); const h = betul / dari; catat(n, h); const ya = h >= LULUS, y = kini();
      return { besar: ya ? `Pelajaran ${n} lulus` : `${betul} dari ${dari} jawaban tepat`, teks: ya ? `${betul} dari ${dari} tepat. Anda sudah bisa ${l.bisa}.` : 'Batas lulus 70%. Mainkan lagi gambarnya, bongkar contohnya, lalu ulangi.', tombol: ya ? [y ? { t: `Pelajaran ${y}: ${DAFTAR[y - 1][0]}`, ke: `#sharaf-${y}` } : { t: 'Latihan campuran', ke: '#sharaf-campur' }, { t: 'Latihan lagi', aksi: 'lagi' }] : [{ t: 'Latihan lagi', aksi: 'lagi' }, { t: 'Baca lagi', ke: `#sharaf-${n}` }] }; } }); });
}
const rata = (L, n, per = 1) => { const H = []; for (let c = 0; H.length < n && c < 5; c++) for (const l of acak(L)) { if (H.length >= n) break; const q = soalMesin(l, per)[0]; if (q && !H.some(x => x.ar === q.ar)) H.push(q); } return H; };
function layarUjiTingkat(t) {
  const [nm] = TINGKAT[t - 1]; denganIsi(F, `Uji tingkat ${nm.toLowerCase()}`, '#sharaf', isi(t).then(denganKolam), I => { const buat = () => acak([...acak(I).slice(0, 10).map(l => jadi(acak(l.soal)[0], l.no)), ...rata(I, 10)]);
    ujian({ fokus: F, hitung: 'kampus', judul: `Uji tingkat ${nm.toLowerCase()}`, balik: '#sharaf', soal: buat(), buat, tiap, usai({ betul, dari }) { hitungHari('nh'); catat(`t${t}`, betul / dari); const ya = betul / dari >= .8; return { besar: `${betul} dari ${dari} jawaban tepat`, teks: ya ? `Tingkat ${nm.toLowerCase()} sudah kuat.` : 'Untuk naik tingkat dengan tenang, usahakan 80%. Pelajaran yang sering salah muncul lebih banyak di latihan campuran.', tombol: [{ t: 'Uji lagi', aksi: 'lagi' }, ya && t < 3 ? { t: `Mulai tingkat ${TINGKAT[t][0].toLowerCase()}`, ke: `#sharaf-${TINGKAT[t][1]}` } : { t: 'Latihan campuran', ke: '#sharaf-campur' }] }; } }); });
}
function layarCampur() {
  denganIsi(F, 'Latihan campuran', '#sharaf', semua().then(denganKolam), I => { const buat = () => { let P = I.filter(l => lulus(l.no)); if (P.length < 4) P = I.slice(0, Math.max(5, kini() || 5)); const s = S.sharaf.salah || {}, W = P.map(l => [Math.random() * (1 + (s[l.no] || 0)), l]).sort((a, b) => b[0] - a[0]).map(x => x[1]).slice(0, 10); return acak([...W.slice(0, 5).map(l => jadi(acak(l.soal)[0], l.no)), ...rata(W, 10)]); };
    ujian({ fokus: F, hitung: 'kampus', judul: 'Latihan campuran', balik: '#sharaf', soal: buat(), buat, tiap, usai({ betul, dari }) { hitungHari('nh'); const s = Object.entries(S.sharaf.salah || {}).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])[0]; return { besar: `${betul} dari ${dari} jawaban tepat`, teks: s ? `Yang paling sering keliru: pelajaran ${s[0]}, ${DAFTAR[s[0] - 1][0]}. Latihan campuran memang terasa lebih sulit, dan justru itu yang membuatnya melekat.` : 'Tidak ada yang tertinggal. Lanjutkan pelajarannya.', tombol: [{ t: 'Latihan lagi', aksi: 'lagi' }, s ? { t: `Buka pelajaran ${s[0]}`, ke: `#sharaf-${s[0]}` } : { t: 'Kembali', ke: '#sharaf' }] }; } }); });
}
function layarTes() {
  denganIsi(F, 'Cari tingkat Anda', '#sharaf', semua().then(denganKolam), I => { const benar = {}, buat = () => { for (const k in benar) delete benar[k]; return [[1, 6], [2, 6], [3, 4]].flatMap(([t, j]) => { const L = acak(I.filter(l => tk(l.no) === t)); return [...L.slice(0, j / 2).map(l => jadi(acak(l.soal)[0], l.no)), ...rata(L.slice(j / 2), j / 2)].map(q => ({ ...q, t })); }); };
    ujian({ fokus: F, hitung: 'kampus', judul: 'Cari tingkat Anda', balik: '#sharaf', soal: buat(), buat, tiap(q, ya) { if (ya) benar[q.t] = (benar[q.t] || 0) + 1; }, usai({ betul, dari }) { const a = (benar[1] || 0) / 6, b = (benar[2] || 0) / 6, t = a < .8 ? 1 : b < .8 ? 2 : 3, n = TINGKAT[t - 1][1]; S.sharaf.mulai = { n, t: tanggal() }; simpan(); return { besar: `Mulai dari tingkat ${TINGKAT[t - 1][0].toLowerCase()}`, teks: `${betul} dari ${dari} jawaban tepat. ${t === 1 ? 'Dasarnya dulu, supaya yang sesudahnya terasa ringan.' : 'Pelajaran sebelumnya tetap terbuka kalau ingin mengulang.'}`, tombol: [{ t: `Pelajaran ${n}: ${DAFTAR[n - 1][0]}`, ke: `#sharaf-${n}` }, { t: 'Lihat semua pelajaran', ke: '#sharaf' }] }; } }); });
}

/* ---------- alat bantu ---------- */
const kerangka = (judul, sub, isiMain, kelas = '') => { app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(judul, { balik: '#sharaf' })}</div><p class="capaian">${sub}</p><div class="galat" role="alert" hidden></div></div></header><main class="wadah tumpuk ${kelas}">${isiMain}</main>`; };
const BAB = { au: 1, ai: 2, aa: 3, ia: 4, uu: 5, ii: 6 }, JENIS = [['salim', 'huruf akarnya sehat semua', 6], ['mahmuz', 'ada hamzah', 26], ["mudha'af", 'huruf kedua dan ketiga sama', 25], ['mitsal', 'huruf pertama lemah', 27], ['ajwaf', 'huruf tengah lemah', 28], ['naqish', 'huruf akhir lemah', 29], ['lafif', 'dua huruf lemah', 30], ["ruba'i", 'akar empat huruf', 35]];
const kelas = f => namaJenis(f).split(' ')[0], WAKTU = [['madhi', 'Sudah'], ['mudhari', 'Sedang, akan'], ['nashab', 'Sesudah lan'], ['jazm', 'Sesudah lam'], ['amar', 'Perintah'], ['nahi', 'Larangan'], ['madhiP', 'Sudah, pasif'], ['mudhariP', 'Sedang, pasif']];
function layarMesin(mulai) {
  let f = FIIL[+mulai - 1] || FIIL[0], b = 'madhi', i = 0, j = 'semua';
  const ada = b => (b === 'amar' || b === 'nahi' ? [6, 8] : [0]).some(i => tashrif(f, b, i)), rapikan = () => { if (!ada(b)) b = 'madhi'; if (!tashrif(f, b, i)) i = tashrif(f, b, 0) ? 0 : 6; };
  const daftar = () => FIIL.map((x, n) => [x, n]).filter(([x]) => j === 'semua' || (/^\d/.test(j) ? x.b === +j && x.r.length === 3 : kelas(x) === j));
  const rantai = () => ['madhi', 'mudhari', 'mashdar', 'fail', 'maful', 'amar', 'nahi'].map(k => { const t = tashrif(f, k); return `<li><span>${BENTUK[k][0]}</span>${t ? `<b class="ar-biasa" lang="ar">${t}</b><small>${artiSel(f, k, k === 'amar' || k === 'nahi' ? 6 : 0)}</small>` : '<small>tidak dipakai</small>'}</li>`; }).join('');
  const K = kotak('mesin-sharaf', () => { rapikan(); return `<label class="pilih-fiil">Kata kerja<select data-fiil>${daftar().map(([x, n]) => `<option value="${n}" ${x === f ? 'selected' : ''}>${tashrif(x, 'madhi', 0)}  ${artiDasar(x)}</option>`).join('')}</select></label>
    <div class="kartu-fiil">${akarKeping(f.r)}<p>${f.r.length === 4 ? 'Akar empat huruf' : f.b === 1 ? `Bentuk 1, bab ${BAB[f.v]} (${f.v[0]} lalu ${f.v[1]})` : `Bentuk ${f.b}`}. Jenisnya ${namaJenis(f)}.${f.n ? ` Muncul ${f.n} kali sebagai kata kerja di Al-Qur'an.` : ''}</p></div>
    ${pil('mesin-b', WAKTU.filter(([k]) => ada(k)), b)}<div aria-live="polite">${layarSel(f, b, i)}</div>${petaPelaku(f, b, i)}<h3>Rantai katanya</h3><ul class="rantai-daftar">${rantai()}</ul>`; },
    { 'mesin-b'(el, p) { b = el.dataset.v; rapikan(); p(tashrif(f, b, i)); }, pelaku(el, p) { i = +el.dataset.v; p(tashrif(f, b, i)); }, 'mesin-j'(el) { j = el.dataset.v; if (!daftar().some(([x]) => x === f)) f = daftar()[0][0]; $$('[data-aksi="mesin-j"]').forEach(e => e.setAttribute('aria-pressed', String(e === el))); } });
  kerangka('Mesin tashrif', 'Pilih kata kerjanya, lalu pelakunya. Semua bentuk dihitung mesin dan sudah dicocokkan dengan dua sumber.', `<details class="saring-k"><summary>Saring menurut jenis${ik('lanjut', 20)}</summary>${pil('mesin-j', [['semua', 'Semua'], ...JENIS.map(([k]) => [k, k[0].toUpperCase() + k.slice(1)]), ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => [k, `Bentuk ${k}`])], j)}</details><section class="gambar-pelajaran">${K.html}</section><p class="ingat">Bentuknya dicocokkan dengan Quranic Arabic Corpus dan Qutrub. Kalau tidak ada berkas suaranya, suara Arab bawaan HP dipakai bila tersedia.</p>`);
  const p = putar(); pasangAksi({ ...bungkus(K.aksi, p) }); const w = $('.mesin-sharaf'); w.addEventListener('change', e => { if (!e.target.matches('[data-fiil]')) return; f = FIIL[+e.target.value]; i = 0; K.aksi['mesin-b']({ dataset: { v: b, aksi: '' } }, () => {}); $('[data-fiil]').focus({ preventScroll: true }); p(pasanganSuara(f)); });
}
// mencari akar: kata yang diketik dibandingkan dengan semua bentuk dari semua kata kerja di daftar
let INDEKS = null; const ringkas = t => t.replace(/[\u064b-\u0652\u0670ـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
function bangunIndeks() { if (INDEKS) return INDEKS; INDEKS = new Map(); const taruh = (t, f, b, i) => { if (!t) return; const k = ringkas(t); (INDEKS.get(k) || INDEKS.set(k, []).get(k)).push([f, b, i, t]); }; for (const f of FIIL) { for (const b of ['madhi', 'mudhari', 'jazm', 'nashab', 'amar', 'madhiP', 'mudhariP']) for (let i = 0; i < 14; i++) taruh(tashrif(f, b, i), f, b, i); for (const b of ['fail', 'maful', 'mashdar']) taruh(tashrif(f, b), f, b, 0); } return INDEKS; }
const AWALAN = ['', 'و', 'ف', 'ال', 'وال', 'فال', 'بال', 'لل', 'س', 'ل', 'ب', 'وس', 'فس'], AKHIRAN = ['', 'ه', 'ها', 'هم', 'هن', 'ك', 'كم', 'ني', 'نا', 'ون', 'ين', 'ات', 'ان', 'ة'];
export function cariAkar(q) {
  const I = bangunIndeks(), x = ringkas(q), H = [], ada = new Set(); if (x.length < 2) return [];
  for (const a of AWALAN) for (const z of AKHIRAN) { if (!x.startsWith(a) || !x.endsWith(z) || x.length - a.length - z.length < 2) continue; const inti = x.slice(a.length, x.length - z.length); for (const t of [inti, z && !['ون', 'ين', 'ات', 'ان', 'ة'].includes(z) && inti.endsWith('و') ? inti + 'ا' : null]) for (const [f, b, i, tulis] of I.get(t) || []) { const isim = ['fail', 'maful', 'mashdar'].includes(b); if (/ال|لل/.test(a) && !isim || /س/.test(a) && b !== 'mudhari' || ['ون', 'ين', 'ات', 'ان', 'ة'].includes(z) && !isim) continue; const k = `${f.r}${f.b}${b}${isim ? '' : i}`; if (ada.has(k)) continue; ada.add(k); H.push([a.length + z.length, f, b, i, tulis]); } }
  const harakat = /[\u064b-\u0652]/.test(q) ? q.trim() : ''; return H.sort((m, n) => (harakat ? (n[4] === harakat) - (m[4] === harakat) : 0) || m[0] - n[0] || (n[1].n || 0) - (m[1].n || 0)).slice(0, 12);
}
function layarAkar() {
  const CTH = ['يستغفرون', 'قلنا', 'وعلمناه', 'المؤمنين', 'فاتقوا', 'نستعين', 'أقيموا', 'يذهبن']; let q = '';
  const hasil = () => { if (!q) return '<p>Coba salah satu contoh di atas, atau tulis kata dari mushaf atau percakapan. Harakat boleh tidak ditulis.</p>'; if (!/[\u0621-\u064a]/.test(q)) return '<p>Tulis dengan huruf Arab, misalnya <bdi lang="ar" class="ar-sisip">يكتبون</bdi>.</p>'; const H = cariAkar(q); return H.length ? `<p>${H.length === 1 ? 'Satu kemungkinan' : `${H.length} kemungkinan, yang paling mungkin di atas`}.</p><ul class="hasil-akar">${H.map(([, f, b, i, t]) => `<li>${akarKeping(f.r)}<p class="ar-biasa besar-k" lang="ar" dir="rtl">${t}</p><p class="arti-k">${artiSel(f, b === 'nashab' || b === 'jazm' ? 'mudhari' : b, i)}</p><p class="ket-alat">${BENTUK[b]?.[0] || (b === 'jazm' ? "Mudhari' sesudah lam" : "Mudhari' sesudah lan")}, ${f.r.length === 4 ? 'akar empat huruf' : `bentuk ${f.b}`}, ${namaJenis(f)}.</p><a class="tautan" href="#sharaf-mesin-${FIIL.indexOf(f) + 1}">Buka di mesin tashrif</a></li>`).join('')}</ul>` : `<p>Kata ini belum ada di daftar ${FIIL.length} kata kerja. Kupas sendiri huruf tambahannya, atau cari di <a href="#kamus">Kamus</a>.</p>`; };
  kerangka('Cari akar', 'Tulis satu kata kerja atau turunannya. Mesin membandingkannya dengan semua bentuk yang ia kenal.', `<form class="cari-akar" role="search"><label for="kata-akar">Kata Arab</label><input id="kata-akar" type="search" lang="ar" dir="rtl" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="يكتبون"></form>${pil('akar-contoh', CTH.map(t => [t, arab(t)]), '', 'pil-kata')}<section class="hasil" aria-live="polite">${hasil()}</section><p class="ingat">Tanpa harakat, satu tulisan bisa dibaca beberapa cara. Pilih yang cocok dengan kalimatnya.</p>`);
  const m = $('#kata-akar'); let jeda = 0; const cari = () => { q = m.value; const h = $('.hasil'); if (h) h.innerHTML = hasil(); }; m.addEventListener('input', () => { clearTimeout(jeda); jeda = setTimeout(cari, 160); }); $('.cari-akar').addEventListener('submit', e => { e.preventDefault(); cari(); }); pasangAksi({ 'akar-contoh'(el) { m.value = el.dataset.v; cari(); } }); setTimeout(bangunIndeks, 60);
}
function layarPeta() {
  const T = alatTangga(kotak, true), C = { salim: 'كتب1', mahmuz: 'ءخذ1', "mudha'af": 'مدد1', mitsal: 'وعد1', ajwaf: 'قول1', naqish: 'دعو1', lafif: 'وقي1', "ruba'i": 'زلزل1' };
  kerangka('Peta bentuk', "Sepuluh bentuk kata kerja, dan delapan jenis fi'il menurut hurufnya.", `<section><h2>Sepuluh bentuk</h2><p>Huruf berwarna adalah tempat huruf akar. Sisanya huruf tambahan.</p>${T.html}</section><section><h2>Jenis fi'il menurut hurufnya</h2><ul class="jenis-k">${JENIS.map(([j, k, no]) => { const f = fiil(C[j]); return `<li><a href="#sharaf-${no}"><span class="dua-kata" dir="rtl">${kata(sel(f, 'madhi', 0).k)}${kata(sel(f, 'mudhari', 0).k)}</span><b>${j[0].toUpperCase() + j.slice(1)}</b><small>${k}. Pelajaran ${no}</small></a></li>`; }).join('')}</ul></section>${labelBuatan}`);
  pasangAksi(bungkus(T.aksi, putar()));
}
// permainan mengupas: kata diambil acak dari mesin
function layarKupas() {
  let f, b, i, k, p, lepas, pesan, benar = 0, salah = 0; const baru = () => { do { f = FIIL[Math.floor(Math.random() * FIIL.length)]; b = acak(['madhi', 'mudhari', 'fail', 'maful'])[0]; i = /^m[au]d/.test(b) || b === 'mudhari' ? acak([0, 2, 5, 8, 12, 13])[0] : 0; k = sel(f, b, i)?.k; } while (!k || namaJenis(f) !== 'salim' || k.filter(x => x[1] === 0).length < 2 || k.length > 9); lepas = new Set(); pesan = ''; }; baru();
  const beres = () => k.every((x, n) => x[1] || lepas.has(n));
  const K = kotak('kupas-main', () => { const s = beres(); return `<p class="skor-k"><b>${benar}</b> kata terkupas, <b>${salah}</b> kali keliru</p><div class="kupas-k${s ? ' selesai' : ''}" dir="rtl">${k.map(([t, q], n) => `<button type="button" data-aksi="kupas" data-v="${n}" class="kpg ${s && q ? `p${q}` : 'p0'} ${lepas.has(n) ? 'lepas' : ''}" ${lepas.has(n) ? 'disabled' : ''}><i lang="ar">${t}</i></button>`).join('')}</div><p class="pesan ${s ? 'ya' : ''}" aria-live="polite">${s ? `Akarnya ${spasi(f.r)}. Artinya: ${artiSel(f, b, i)}.` : pesan || 'Ketuk semua huruf tambahan sampai tinggal tiga huruf akar.'}</p><div class="aksi">${s ? '<button type="button" class="btn" data-aksi="kupas-baru">Kata berikutnya</button>' : '<button type="button" class="btn kedua" data-aksi="kupas-dengar">Dengar</button>'}</div>`; },
    { kupas(el, p) { const n = +el.dataset.v; if (beres()) return false; if (k[n][1]) { salah++; pesan = `${arab(k[n][0])} huruf akar.`; } else { lepas.add(n); pesan = `${arab(k[n][0])} memang tambahan.`; if (beres()) { benar++; p(tashrif(f, b, i)); } } }, 'kupas-baru'() { baru(); }, 'kupas-dengar'(_, p) { p(tashrif(f, b, i)); return false; } });
  kerangka('Kupas kata', 'Lepaskan huruf tambahannya. Yang tersisa adalah akarnya.', `<section class="gambar-pelajaran">${K.html}</section><p class="ingat">Ingat sepuluh huruf tambahan: ${arab('سَأَلْتُمُونِيهَا')}. Huruf di luar itu pasti huruf akar.</p>`); pasangAksi(bungkus(K.aksi, putar()));
}

export function layarSharaf(a, b = []) {
  const n = +a; if (/^\d+$/.test(a || '') && n >= 1 && n <= JUMLAH) return b[0] === 'uji' ? layarUji(n) : layarPelajaran(n);
  if (a === 'uji' && ['1', '2', '3'].includes(b[0])) return layarUjiTingkat(+b[0]); if (a === 'mesin') return layarMesin(b[0]);
  (new Map([['akar', layarAkar], ['peta', layarPeta], ['kupas', layarKupas], ['campur', layarCampur], ['tes', layarTes]]).get(a) || layarUtama)();
}
// lembar periksa untuk ustadz: semua penjelasan, semua kata dengan akar dan wazannya, dan tashrif semua kata kerja
export async function lembarSharaf() {
  const I = await semua(), polosHtml = t => t.replace(/<[^>]+>/g, '');
  return I.map(l => [`${l.no}. ${l.judul} (${l.ar})`, polosHtml(l.inti), ...l.aturan.map(x => `- ${polosHtml(x)}`), `Rumus: ${polosHtml(l.rumus)}`, ...(l.langkah || []).map(([j, B]) => `* ${j}: ${B.map(b => `${b[0]} (${polosHtml(b[1])})`).join(' > ')}`), ...(l.pola || []).map(p => `* ${p[0]}, ${polosHtml(p[1])}: ${p[3].map(c => `${c[0]} (${c[1]})`).join('، ')}`), ...l.contoh.map(c => `* ${c.t}: akar ${[...c.r].join(' ')}, wazan ${c.w}, ${KAMUS_BENTUK[c.j]}, ${c.a}`), ...l.ayat.map(([s, n, W, ket]) => `* ${nama(s, n)}: ${polosHtml(ket)}`)].join('\n')).join('\n\n') + '\n\nDaftar kata kerja\n' + FIIL.map(f => `${tashrif(f, 'madhi', 0)} ${tashrif(f, 'mudhari', 0)} ${tashrif(f, 'mashdar')} | ${tashrif(f, 'fail') || '-'} | ${tashrif(f, 'maful') || '-'} | ${tashrif(f, 'amar', 6) || '-'} | ${f.a}`).join('\n');
}
