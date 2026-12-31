// Nahwu Bergambar: 42 pelajaran dalam tiga tingkat, dengan bagan kalimat, alat peraga, latihan mengurai, dan ayat.
import { gambar } from './gambar.js';
import { app, $, $$, S, simpan, ik, acak, kepala, pasangAksi, tanggal, hitungHari } from './alat.js';
import { DAFTAR } from '../data/irab/indeks.js';
import { ucapkan, qariId, suratNo, ayatDi, waktu, siapkanAyat, mainkan, berhenti, sedangMain } from './suara.js';
import { muatSurat, infoSurat } from './mushaf.js';
import { bilahNilai, labelBuatan } from './bingkai.js';
import { ar, berkas, denganIsi, pemutar, ujian } from './latihan.js';
import { kartuNahwu, NAMA_NAHWU } from './nahwu.js';
import { bagan, gambarTali, bukaKata, kartuLangkah, langkah, tulisan, irabArab, lambang, warna, PERAN, KEADAAN, tandaDari, alasan } from './irab-bagan.js';
import { peraga, KATA_KEADAAN, NAMA_TANDA } from './irab-gambar.js';

const F = 'nahwu', LULUS = .7, JUMLAH = DAFTAR.length; export const NAMA_IRAB = 'Nahwu Bergambar';
export const TINGKAT = [['Pemula', 1, 15, 'Dari nol sampai bisa mengurai kalimat pendek', 'Setara Al-Ajurrumiyyah'], ['Menengah', 16, 32, 'Kalimat yang lebih kaya: kaana, inna, hal, tamyiz, syarat', 'Al-Ajurrumiyyah dan sebagian Qathr an-Nada'], ['Lanjut', 33, 42, 'Kedudukan kalimat, mashdar lebur, bilangan, dan perbedaan pendapat', 'Menuju Qathr an-Nada dan Alfiyyah']];
const nilai = n => S.irab[n] || {}, lulus = n => (nilai(n).u || 0) >= LULUS, catat = (n, u) => { const r = S.irab[n] = S.irab[n] || {}; r.u = Math.max(r.u || 0, u); r.t = tanggal(); simpan(); };
export const irabLulus = (a = 1, b = JUMLAH) => { let j = 0; for (let n = a; n <= b; n++) if (lulus(n)) j++; return j; };
const awal = () => Math.min(JUMLAH, Math.max(1, +S.irab.mulai?.n || 1)), kini = () => { for (let n = awal(); n <= JUMLAH; n++) if (!lulus(n)) return n; for (let n = 1; n < awal(); n++) if (!lulus(n)) return n; return 0; };
export const kartuIrab = () => { const n = kini(), j = irabLulus(); return n ? { nama: j || nilai(n).u ? `${n}. ${DAFTAR[n - 1][0]}` : 'I\'rab dari nol, dengan gambar', ket: j ? `${j} dari ${JUMLAH} pelajaran lulus` : `${JUMLAH} pelajaran, pemula sampai lanjut`, ke: j ? `#irab-${n}` : '#irab' } : { nama: 'Semua pelajaran lulus', ket: 'Buka lagi kapan saja untuk mengulang', ke: '#irab' }; };
const tk = n => TINGKAT.findIndex(t => n >= t[1] && n <= t[2]) + 1, isi = t => berkas(`irab/isi-${t}`).then(m => m.ISI), semua = () => Promise.all([1, 2, 3].map(isi)).then(x => x.flat()), mesin = () => berkas('irab/mesin').then(m => m.MESIN);

/* ---------- tali digambar ulang bila ukurannya berubah ---------- */
let R = [], jam = 0, amati = null;
const gambarUlang = () => { clearTimeout(jam); jam = setTimeout(() => gambarTali(R, app), 30); };
function pasangBagan() { gambarTali(R, app); document.fonts?.ready.then(gambarUlang); amati?.disconnect(); amati = new ResizeObserver(gambarUlang); $$('.kalimat-i', app).forEach(e => amati.observe(e)); }
const aksiBagan = { kata: el => bukaKata(el, R), tutup(el) { const f = el.closest('.bagan'), y = f.classList.toggle('uji-diri'); el.setAttribute('aria-pressed', String(y)); el.textContent = y ? 'Tampilkan' : 'Uji diri'; $$('.balok', f).forEach(e => { e.classList.remove('terbuka'); e.setAttribute('aria-pressed', 'false'); }); $('.rincian', f).hidden = true; } };

/* ---------- contoh yang bantuannya dikurangi sedikit demi sedikit ---------- */
function bertahap(l) {
  const B = [...l.bagan, ...(l.tukar?.isi || [])], C = B.flatMap(b => b.k.map((k, i) => [b, k, i])).filter(([, k]) => /^[rnjz]$/.test(k[3])), P = []; for (const c of C) if (!P.some(p => p[1][2] === c[1][2] && p[1][3] === c[1][3])) P.push(c); for (const c of C) if (P.length < 4 && !P.includes(c)) P.push(c);
  return P.slice(0, 4);
}
const OPSI = { 0: ['Isim', "Fi'il", 'Huruf'], 2: ["Rafa'", 'Nashab', 'Jar', 'Jazm'] };
function pilihanLangkah(k, i) {
  const L = langkah(k[2], k[3], k[4]), b = L[i][1]; if (OPSI[i]) return OPSI[i]; const lain = i === 1 ? (PERAN[k[2]][3] === 'f' ? ["Fi'il madhi", "Fi'il mudhari'", "Fi'il amar"] : ["Fa'il", "Maf'ul bih", "Mubtada'", 'Khabar', 'Majrur', 'Mudhaf ilaih', "Na'at"]) : ['Dhammah', 'Fathah', 'Kasrah', ...(PERAN[k[2]][3] === 'f' ? ['Sukun', 'Nunnya dibuang'] : ['Alif', 'Wau', 'Ya'])];
  return acak([b, ...acak(lain.filter(x => x !== b)).slice(0, i === 1 && PERAN[k[2]][3] === 'f' ? 2 : 3)]);
}
function alatBertahap(l) {
  const P = bertahap(l); let ke = 0, sampai = 0, salah = '', O = []; if (!P.length) return { html: '', aksi: {} };
  const mulai = () => { const n = langkah(...P[ke][1].slice(2, 5)).length; sampai = Math.max(0, n - ke); salah = ''; siapkan(); }, siapkan = () => { const k = P[ke][1]; O = sampai < langkah(k[2], k[3], k[4]).length ? pilihanLangkah(k, sampai) : []; };
  const html = () => { const [b, k, i] = P[ke], L = langkah(k[2], k[3], k[4]), beres = sampai >= L.length; return `<p class="judul-alat">Contoh ${ke + 1} dari ${P.length}${['. Perhatikan dulu', '. Anda isi langkah terakhir', '. Anda isi dua langkah', '. Hampir semuanya Anda'][ke] || ''}</p>
    <p class="ar-biasa kalimat-urai" lang="ar" dir="rtl">${b.k.map((x, j) => `<span class="${j === i ? `kini w${beres ? warna(x[3]) : 0}` : ''}">${j === i && beres ? tulisan(x) : x[0].replace(/ـ/g, '') + x[1]}</span>`).join(' ')}</p><p class="maksud">${b.a}</p>
    <ol class="urutan">${L.map(([q, j, s], n) => n < sampai ? `<li><span>${q}</span><b class="${n > 1 ? `t${warna(k[3])}` : ''}">${j}</b>${s ? `<small>${s}</small>` : ''}</li>` : n === sampai ? `<li class="isi-sendiri"><span>${q}</span><div class="pil-i">${O.map((o, x) => `<button type="button" data-aksi="langkah" data-v="${x}">${o}</button>`).join('')}</div></li>` : `<li class="menunggu"><span>${q}</span></li>`).join('')}</ol>
    <p class="pesan tidak" aria-live="polite">${salah}</p>${beres ? `<p class="rumus-irab" lang="ar" dir="rtl">${irabArab(k[2], k[3], k[4])}</p><button type="button" class="btn kedua" data-aksi="langkah-lanjut">${ke + 1 < P.length ? 'Contoh berikutnya' : 'Ulang dari awal'}</button>` : ''}`; };
  const ganti = () => { $('.bertahap').innerHTML = html(); }; mulai();
  return { html: `<section><h2>Mengurai bersama</h2><div class="alat bertahap">${html()}</div></section>`, aksi: {
    langkah(el) { const k = P[ke][1], L = langkah(k[2], k[3], k[4]), o = O[el.dataset.v], b = L[sampai][1]; if (o === b) { sampai++; salah = ''; siapkan(); } else salah = `Belum tepat. ${sampai === 0 ? 'Lihat lagi ciri isim, fi\'il, dan huruf.' : sampai === 1 ? `Dalam kalimat ini ia ${PERAN[k[2]][0]}.` : sampai === 2 ? alasan(k[2], k[3]) : 'Lihat lagi bunyi akhirnya.'}`; ganti(); $('.bertahap .isi-sendiri button, .bertahap .btn')?.focus(); },
    'langkah-lanjut'() { ke = (ke + 1) % P.length; mulai(); ganti(); $('.bertahap button')?.focus(); } } };
}

/* ---------- ayat ---------- */
const surat = l => Promise.all([...new Set([...l.ayat.map(a => a[0]), ...l.urai.map(a => a[0])])].map(muatSurat));
const kataAyat = (s, n, W, urai) => ayatDi(s, n).kata.map((k, j) => { const w = W.find(x => x[0] === j), c = w ? `sorot ${w[1] && w[1] !== 'm' ? `w${warna(w[1]) || KEADAAN[w[1][1]]?.[4] || 0}` : ''}` : ''; return `<span class="kt ${c}"><span>${k[0]}</span><small lang="id" dir="ltr">${k[1]}</small>${w && /^[rnjz]$/.test(w[1]) ? `<i class="tanda-kecil">${lambang(w[1], 16)}</i>` : ''}</span>`; }).join(' ');
const nama = (s, n) => `${infoSurat(s).nama} ayat ${n}`, artiAyat = (s, n) => ayatDi(s, n).arti.replace(/\[\d+\]/g, '');
const kartuAyat = ([s, n, W, ket]) => `<div class="ayat-n ayat-irab"><button type="button" data-aksi="ayat" data-s="${s}" data-n="${n}" aria-label="Dengar ${nama(s, n)}"><span class="ar pk" lang="ar" dir="rtl">${kataAyat(s, n, W)}</span><span class="bulat-kecil">${ik('putar', 20)}</span></button><p class="arti-ayat">${artiAyat(s, n)}</p><p class="ket-ayat">${ket}</p><a class="tautan" href="#ayat-${s}-${n}">${nama(s, n)}</a></div>`;
const kartuUrai = ([s, n, K]) => `<div class="ayat-n ayat-irab"><button type="button" data-aksi="ayat" data-s="${s}" data-n="${n}" aria-label="Dengar ${nama(s, n)}"><span class="ar pk" lang="ar" dir="rtl">${kataAyat(s, n, K.map(k => [k[0], '']))}</span><span class="bulat-kecil">${ik('putar', 20)}</span></button><p class="arti-ayat">${artiAyat(s, n)}</p>${K.map(([i, p, k, t, ket]) => `<details class="kunci-urai"><summary><span class="ar" lang="ar">${ayatDi(s, n).kata[i][0]}</span><span>Urai sendiri dulu, lalu ketuk</span>${ik('lanjut', 18)}</summary>${kartuLangkah(ayatDi(s, n).kata[i][0], p, k, t, ket).replace('ar-biasa urai-besar', 'ar urai-besar')}</details>`).join('')}<a class="tautan" href="#ayat-${s}-${n}">${nama(s, n)}</a></div>`;
function putarAyat(el) {
  const s = +el.dataset.s, n = +el.dataset.n; if (el.classList.contains('berbunyi') && sedangMain()) return berhenti(); const id = S.set.qari, w = waktu(id, s, n), K = $$('.ar>span', el), padam = () => K.forEach(e => e.classList.remove('kini'));
  mainkan(siapkanAyat(id, s, n), { dari: Math.max(0, w[0][0] - 60), sampai: w[w.length - 1][1] + 180, tiap(t) { if (t === Infinity) return padam(); K.forEach((e, i) => e.classList.toggle('kini', t >= w[i][0] - 40 && t < w[i][1] + 30)); } }); setTimeout(() => el.classList.add('berbunyi'), 0);
}

/* ---------- halaman utama ---------- */
const HERO = [['نَصَرَ زَيْدٌ عُمَرَ', 'nashara zaidun ‘umara', 'Zaid menolong Umar.', ['نَصَرَ', 'زَيْدٌ', 'عُمَرَ'], ['', 'r', 'n'], ['menolong', 'pelaku', 'yang dikenai']], ['نَصَرَ زَيْدًا عُمَرُ', 'nashara zaidan ‘umaru', 'Umar menolong Zaid.', ['نَصَرَ', 'زَيْدًا', 'عُمَرُ'], ['', 'n', 'r'], ['menolong', 'yang dikenai', 'pelaku']]];
const buatHero = i => { const [t, l, a, K, S1, P] = HERO[i]; return { t, l, a, s: 'm', k: K.map((k, j) => [k, '', j ? (S1[j] === 'r' ? 'fail' : 'mb') : 'fm', S1[j] || 'm', '', j ? (/^ز/.test(k) ? 'Zaid' : 'Umar') : 'telah menolong']), h: [[0, 1, S1[1] === 'r' ? 'pelakunya' : 'yang dikenai'], [0, 2, S1[2] === 'r' ? 'pelakunya' : 'yang dikenai']] }; };
const baris = n => { const [j, b] = DAFTAR[n - 1], u = nilai(n).u, s = lulus(n); return `<li><a href="#irab-${n}"><span class="titik-n ${s ? 'terisi' : ''}">${n}</span><span class="nama"><b>${j}</b><small>${b[0].toUpperCase() + b.slice(1)}</small></span>${s ? ik('benar', 22) : u ? bilahNilai(u, 'pendek') : ik('lanjut', 20)}</a></li>`; };
const ALAT = [['#irab-mesin', 'bunyi', "Mesin i'rab", 'Sepuluh macam kata dan semua tandanya, bisa didengar'], ['#irab-detektif', 'cari', "Detektif i'rab", 'Jawab beberapa pertanyaan, temukan keadaan kata yang membingungkan'], ['#irab-peta', 'target', 'Peta kedudukan', "Semua yang rafa', nashab, jar, dan jazm dalam satu lembar"], ['#irab-mirip', 'penghubung', 'Bedakan yang mirip', "Hal dan tamyiz, na'at dan khabar, dan pasangan lain yang sering tertukar"]];
function layarUtama() {
  const n = kini(), j = irabLulus(), nd = kartuNahwu(); let ke = 0; R = []; const D = [];
  app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(NAMA_IRAB, { balik: '#belajar' })}</div><p class="capaian">Ilmu nahwu dari nol sampai lanjut. Lihat gambarnya, mainkan alatnya, lalu urai sendiri.</p>
      <div class="pentas peraga hero-irab">${bagan(buatHero(0), R, D, { arti: false })}</div><p class="arti-hero" aria-live="polite">${HERO[0][2]}</p><div class="aksi"><button type="button" class="btn" data-aksi="tukar">Tukar akhirnya</button></div><p class="bisik">Letak katanya sama. Yang berubah hanya bunyi akhirnya, dan pelakunya berganti.</p><div class="galat" role="alert" hidden></div></div></header>
    <main class="wadah tumpuk"><p class="kabar"><b>${j}</b> dari ${JUMLAH} pelajaran lulus.</p>${bilahNilai(j / JUMLAH)}
      <div class="aksi">${n ? `<a class="btn" href="#irab-${n}">${j || nilai(n).u ? 'Lanjut' : 'Mulai'} pelajaran ${n}: ${DAFTAR[n - 1][0]}</a>` : '<a class="btn" href="#irab-campur">Latihan campuran</a>'}<a class="btn kedua" href="#irab-tes">${S.irab.mulai ? 'Ulangi tes penempatan' : 'Sudah pernah belajar? Cari tingkat Anda'}</a></div>
      ${j ? `<a class="btn kedua" href="#irab-campur">Latihan campuran dari yang sudah lulus</a>` : ''}
      <section class="rak"><h2>Alat bantu</h2><ul>${ALAT.map(([k, g, a, b]) => `<li><a class="baris-ke" href="${k}">${gambar(g, 'nahwu')}<span class="nama"><b>${a}</b><small>${b}</small></span>${ik('lanjut', 20)}</a></li>`).join('')}</ul></section>
      ${TINGKAT.map(([t, a, b, k, set], i) => `<section class="rak tingkat-i"><h2>${t}<small>${irabLulus(a, b)} dari ${b - a + 1} lulus</small></h2><p class="ket-tingkat">${k}. ${set}.</p><ul>${Array.from({ length: b - a + 1 }, (_, x) => baris(a + x)).join('')}</ul><a class="btn kedua" href="#irab-uji-${i + 1}">Uji tingkat ${t.toLowerCase()}${nilai(`t${i + 1}`).u ? `, terbaik ${Math.round(nilai(`t${i + 1}`).u * 100)}%` : ''}</a></section>`).join('')}
      <section class="rak"><h2>Pemanasan yang lebih ringan</h2><ul><li><a class="baris-ke" href="${nd.ke}">${gambar('nahwu', 'nahwu')}<span class="nama"><b>${NAMA_NAHWU}</b><small>${nd.nama}</small></span>${ik('lanjut', 20)}</a></li></ul></section>
      <p class="ingat">Urutan babnya mengikuti buku <i>Ilmu Nahwu untuk Pemula</i> karya Abu Razin dan Ummu Razin (Pustaka BISA, 2015), yang boleh diperbanyak untuk tujuan nonkomersial. Penjelasan, gambar, contoh, dan materi lanjutnya disusun Claude dan belum diperiksa ustadz. Ayat dan terjemahnya dari Kementerian Agama RI.</p></main>`;
  const bunyi = () => ucapkan(HERO[ke][0], { suara: 'm' });
  pasangAksi({ ...aksiBagan, kata: bunyi, tukar() { ke = 1 - ke; R = []; $('.hero-irab').innerHTML = bagan(buatHero(ke), R, [], { arti: false }); $('.arti-hero').textContent = HERO[ke][2]; $('.hero-irab').classList.add('baru'); pasangBagan(); bunyi(); } }); pasangBagan();
}

/* ---------- satu pelajaran ---------- */
const keliru = (K, D) => K.length ? `<section><h2>Sering keliru</h2><ul class="keliru-daftar">${K.map(([x, xl, y, yl, arti, ket, s]) => `<li><p class="yang-salah">${ik('keliru', 20)}<span class="tersembunyi">Keliru:</span>${ar(x)}<span class="latin">${xl}</span></p><button type="button" class="yang-benar" data-aksi="bunyi" data-b="${D.push([y, s]) - 1}">${ik('benar', 20)}<span class="tersembunyi">Tepat:</span>${ar(y)}<span class="latin">${yl}</span><span class="maksud">${arti}</span></button><p class="sebab-k">${ket}</p></li>`).join('')}</ul></section>` : '';
function layarPelajaran(n) {
  const janji = Promise.all([isi(tk(n)), mesin()]).then(async ([I, M]) => { const l = I.find(x => x.no === n); await surat(l); return [l, M]; });
  denganIsi(F, DAFTAR[n - 1][0], '#irab', janji, ([l, MESIN]) => {
    R = []; const D = [], G = peraga(l.gambar, { MESIN, D }), hero = l.tukar ? l.tukar.isi[0] : l.bagan[0] || null, U = alatBertahap(l), sisa = l.tukar ? l.bagan : l.bagan.slice(1), adaUrai = l.urai.length > 0;
    const pentas = hero ? `${l.tukar ? `<p class="nama-tukar">${l.tukar.nama}</p><div class="pil-i pil-malam" role="group">${l.tukar.isi.map((v, i) => `<button type="button" data-aksi="varian" data-v="${i}" aria-pressed="${!i}">${v.nm}</button>`).join('')}</div>` : ''}<div class="pentas peraga hero-irab">${bagan(hero, R, D)}</div>` : '';
    const s = lulus(n), t = TINGKAT[tk(n) - 1][0];
    app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(l.judul, { balik: '#irab', ke: `${n} dari ${JUMLAH}` })}</div><p class="istilah-atas" lang="ar" dir="rtl">${l.ar}</p><p class="inti-pelajaran">${l.inti}</p>${pentas}<p class="bisik">${hero ? 'Ketuk satu kata untuk melihat uraiannya. "Uji diri" menyembunyikan tandanya.' : t}</p><div class="galat" role="alert" hidden></div></div></header>
    <main class="wadah tumpuk">${G.html ? `<section class="gambar-pelajaran">${G.html}</section>` : ''}
      <section class="aturan"><h2>Aturannya</h2>${l.aturan.map(x => `<p class="alinea">${x}</p>`).join('')}${l.rumus ? `<p class="rumus-hafal">${gambar('simpan', 'nahwu', 'kecil')}<span><small>Cara mengingat</small>${l.rumus}</span></p>` : ''}</section>
      ${sisa.length ? `<section><h2>Contoh lain</h2><div class="deret-bagan">${sisa.map(b => bagan(b, R, D)).join('')}</div></section>` : ''}
      ${U.html}
      ${adaUrai ? `<section><h2>Urai ayat ini</h2>${l.urai.map(kartuUrai).join('')}</section>` : ''}
      ${l.ayat.length ? `<section><h2>Di dalam Al-Qur'an</h2><p>Kata yang dibahas diberi warna keadaannya. Ketuk ayatnya untuk mendengar bacaan ${qariId(S.set.qari).pendek}.</p>${l.ayat.map(kartuAyat).join('')}</section>` : ''}
      ${keliru(l.keliru, D)}
      <div><a class="btn lebar" href="#irab-${n}-uji">${s ? 'Latihan lagi' : 'Latihan'}</a>${labelBuatan}</div>
      <div class="sebelah">${n > 1 ? `<a href="#irab-${n - 1}">${ik('kembali', 20)}<span><small>Pelajaran ${n - 1}</small>${DAFTAR[n - 2][0]}</span></a>` : '<span></span>'}${n < JUMLAH ? `<a href="#irab-${n + 1}"><span><small>Pelajaran ${n + 1}</small>${DAFTAR[n][0]}</span>${ik('lanjut', 20)}</a>` : ''}</div></main>`;
    const P = pemutar(D), putarKata = (t, k) => { P.hentikan(); ucapkan(t, { suara: k }); };
    pasangAksi({ ...P, ...aksiBagan, ...bungkus(G.aksi, putarKata), ...U.aksi, ayat(el) { P.hentikan(); putarAyat(el); },
      varian(el) { const v = l.tukar.isi[el.dataset.v]; $$('[data-aksi=varian]').forEach(e => e.setAttribute('aria-pressed', String(e === el))); D[0] = [v.t, v.s]; const w = $('.hero-irab'); R[0] = v; const R1 = [], D1 = []; w.innerHTML = bagan(v, R1, D1); w.classList.remove('baru'); void w.offsetWidth; w.classList.add('baru'); pasangBagan(); P.bunyi($('.hero-irab [data-b]')); } });
    G.pasang?.(app); pasangBagan(); const a = l.ayat[0] || l.urai[0]; if (a) siapkanAyat(S.set.qari, a[0], a[1]).catch(() => {});
  });
}
const bungkus = (A, putar) => Object.fromEntries(Object.entries(A || {}).map(([k, f]) => [k, el => f(el, putar)]));

/* ---------- soal ---------- */
const jadi = (s, no) => { const x = { ar: s.ar, latin: s.la, s: s.k, sebab: s.ket, no };
  if (s.j === 'p') return { ...x, jenis: 'tanya', tanya: s.q, opsi: [s.b, ...s.x], benar: s.b };
  const lain = s.x.map(([a, l]) => ({ ar: a, latin: l })), b = s.j === 'i' ? { ar: s.b[0], latin: s.b[1] } : { ar: s.ar, latin: s.la };
  return s.j === 'i' ? { ...x, jenis: 'isi', isi: s.isi, arti: s.arti, opsi: [b, ...lain], benar: b, sebab: `${PERAN[s.p][0][0].toUpperCase() + PERAN[s.p][0].slice(1)} (${PERAN[s.p][1]}). ${alasan(s.p, s.kd)}` } : { ...x, jenis: 'pilih', perintah: 'Mana yang tepat?', arti: s.arti, opsi: [b, ...lain], benar: b }; };
const NAMAI = k => { const d = tandaDari(k[3], k[4]); return `${KEADAAN[k[3]][0]}, tandanya ${d.nama}`; };
// soal yang dibuat dari bagan: ketuk kata menurut tugasnya, dan sebutkan alasannya
function soalBagan(L, nKetuk, nSebab) {
  const B = acak(L.flatMap(l => [...l.bagan, ...(l.tukar?.isi || [])].map(b => [l.no, b]))), H = [], pakai = new Set();
  for (const [no, b] of B) { if (H.length >= nKetuk) break; if (b.k.length < 3 || pakai.has(b.t)) continue; const K = b.k.map((k, i) => [k, i]).filter(([k]) => PERAN[k[2]][3] === 'i' && b.k.filter(z => z[2] === k[2]).length === 1); if (!K.length) continue; const [k, i] = acak(K)[0]; pakai.add(b.t);
    H.push({ jenis: 'ketuk', ar: b.t, latin: b.l, s: b.s, arti: b.a, no, tanya: `Mana ${PERAN[k[2]][1]}-nya?`, maksud: b.a, opsi: b.k.map(z => z[0].replace(/ـ/g, '') + z[1]), letak: i, sebab: `<bdi lang="ar" class="ar-sisip">${k[0]}${k[1]}</bdi> ${PERAN[k[2]][0]}${/^[rnjz]$/.test(k[3]) ? `: ${NAMAI(k)}` : ''}.` }); }
  let d = 0; for (const [no, b] of acak(B)) { if (d >= nSebab) break; if (b.k.length < 2 || pakai.has(b.t)) continue; const K = b.k.filter(k => PERAN[k[2]][3] === 'i' && /^[rnjz]$/.test(k[3])); if (!K.length) continue; const k = acak(K)[0], benar = `${PERAN[k[2]][1]}`, kel = { r: ['fail', 'mub', 'kha', 'naib'], n: ['mb', 'hal', 'mf', 'tam'], j: ['maj', 'mil'] }[k[3]].map(z => PERAN[z][1]).filter(z => z !== benar && !b.k.some(y => PERAN[y[2]][1] === z)), lain = [...acak(kel), ...acak(['mb', 'fail', 'mil', 'kha', 'maj', 'hal'].map(z => PERAN[z][1]).filter(z => z !== benar && !kel.includes(z) && !b.k.some(y => PERAN[y[2]][1] === z)))].slice(0, 3); if (lain.length < 2) continue; pakai.add(b.t); d++;
    H.push({ jenis: 'tanya', ar: b.t, latin: b.l, s: b.s, arti: b.a, no, tanya: `<bdi lang="ar" class="ar-sisip">${k[0]}${k[1]}</bdi> ${KEADAAN[k[3]][0]}. Apa tugasnya?`, opsi: [benar, ...lain], benar, sebab: `Artinya ${PERAN[k[2]][0]}. ${alasan(k[2], k[3])}` }); }
  return H;
}
const tiap = (q, ya) => { if (!q.no) return; const s = S.irab.salah = S.irab.salah || {}; if (ya) { if (s[q.no]) s[q.no]--; } else s[q.no] = Math.min(9, (s[q.no] || 0) + 1); simpan(); };
function layarUji(n) {
  denganIsi(F, 'Latihan', `#irab-${n}`, isi(tk(n)), I => { const l = I.find(x => x.no === n);
    const buat = () => { const c = soalBagan([l], 2, 2); return acak([...acak(l.soal).slice(0, 10 - c.length).map(s => jadi(s, n)), ...c]); };
    ujian({ fokus: F, hitung: 'kampus', judul: l.judul, balik: `#irab-${n}`, soal: buat(), buat, tiap, usai({ betul, dari }) { hitungHari('nh'); const h = betul / dari; catat(n, h); const ya = h >= LULUS, y = kini();
      return { besar: ya ? `Pelajaran ${n} lulus` : `${betul} dari ${dari} jawaban tepat`, teks: ya ? `${betul} dari ${dari} tepat. Anda sudah bisa ${l.bisa}.` : 'Batas lulus 70%. Lihat lagi gambarnya, urai contohnya, lalu ulangi.', tombol: ya ? [y ? { t: `Pelajaran ${y}: ${DAFTAR[y - 1][0]}`, ke: `#irab-${y}` } : { t: 'Latihan campuran', ke: '#irab-campur' }, { t: 'Latihan lagi', aksi: 'lagi' }] : [{ t: 'Latihan lagi', aksi: 'lagi' }, { t: 'Baca lagi', ke: `#irab-${n}` }] }; } }); });
}
function layarUjiTingkat(t) {
  const [nm] = TINGKAT[t - 1]; denganIsi(F, `Uji tingkat ${nm.toLowerCase()}`, '#irab', isi(t), I => { const buat = () => { const c = soalBagan(I, 4, 2), satu = acak(I).map(l => jadi(acak(l.soal)[0], l.no)).slice(0, 20 - c.length), sisa = acak(I.flatMap(l => l.soal.map(s => [s, l.no]))).filter(([s]) => !satu.some(q => q.sebab === s.ket)).slice(0, Math.max(0, 20 - c.length - satu.length)).map(([s, n]) => jadi(s, n)); return acak([...satu, ...sisa, ...c]); };
    ujian({ fokus: F, hitung: 'kampus', judul: `Uji tingkat ${nm.toLowerCase()}`, balik: '#irab', soal: buat(), buat, tiap, usai({ betul, dari }) { hitungHari('nh'); catat(`t${t}`, betul / dari); const ya = betul / dari >= .8; return { besar: `${betul} dari ${dari} jawaban tepat`, teks: ya ? `Tingkat ${nm.toLowerCase()} sudah kuat.` : 'Untuk naik tingkat dengan tenang, usahakan 80%. Pelajaran yang sering salah muncul lebih banyak di latihan campuran.', tombol: [{ t: 'Uji lagi', aksi: 'lagi' }, ya && t < 3 ? { t: `Mulai tingkat ${TINGKAT[t][0].toLowerCase()}`, ke: `#irab-${TINGKAT[t][1]}` } : { t: 'Latihan campuran', ke: '#irab-campur' }] }; } }); });
}
// campuran: pelajaran yang sering salah lebih sering muncul
function layarCampur() {
  denganIsi(F, 'Latihan campuran', '#irab', semua(), I => { const buat = () => { let P = I.filter(l => lulus(l.no)); if (P.length < 4) P = I.slice(0, Math.max(5, kini() || 5)); const s = S.irab.salah || {}, berat = P.map(l => [Math.random() * (1 + (s[l.no] || 0)), l]).sort((a, b) => b[0] - a[0]).map(x => x[1]), c = soalBagan(berat.slice(0, 8), 3, 2), H = []; for (let i = 0; H.length < 15 - c.length && i < 60; i++) { const l = berat[i % Math.min(berat.length, 10)], q = jadi(acak(l.soal)[0], l.no); if (!H.some(x => x.sebab === q.sebab && x.ar === q.ar && x.tanya === q.tanya)) H.push(q); } return acak([...H, ...c]); };
    ujian({ fokus: F, hitung: 'kampus', judul: 'Latihan campuran', balik: '#irab', soal: buat(), buat, tiap, usai({ betul, dari }) { hitungHari('nh'); const s = Object.entries(S.irab.salah || {}).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])[0]; return { besar: `${betul} dari ${dari} jawaban tepat`, teks: s ? `Yang paling sering keliru: pelajaran ${s[0]}, ${DAFTAR[s[0] - 1][0]}.` : 'Tidak ada yang tertinggal. Lanjutkan pelajarannya.', tombol: [{ t: 'Latihan lagi', aksi: 'lagi' }, s ? { t: `Buka pelajaran ${s[0]}`, ke: `#irab-${s[0]}` } : { t: 'Kembali', ke: '#irab' }] }; } }); });
}
function layarTes() {
  denganIsi(F, 'Cari tingkat Anda', '#irab', semua(), I => { const benar = {}; const buat = () => { for (const k in benar) delete benar[k]; return [[1, 6], [2, 6], [3, 4]].flatMap(([t, j]) => acak(I.filter(l => tk(l.no) === t)).slice(0, j).map(l => ({ ...jadi(acak(l.soal.filter(s => s.j !== 'i'))[0], l.no), t }))); };
    ujian({ fokus: F, hitung: 'kampus', judul: 'Cari tingkat Anda', balik: '#irab', soal: buat(), buat, tiap(q, ya) { if (ya) benar[q.t] = (benar[q.t] || 0) + 1; }, usai({ betul, dari }) { const a = (benar[1] || 0) / 6, b = (benar[2] || 0) / 6, t = a < .8 ? 1 : b < .8 ? 2 : 3, n = TINGKAT[t - 1][1]; S.irab.mulai = { n, t: tanggal() }; simpan(); return { besar: `Mulai dari tingkat ${TINGKAT[t - 1][0].toLowerCase()}`, teks: `${betul} dari ${dari} jawaban tepat. ${t === 1 ? 'Dasarnya dulu, supaya yang sesudahnya terasa ringan.' : 'Pelajaran sebelumnya tetap terbuka kalau ingin mengulang.'}`, tombol: [{ t: `Pelajaran ${n}: ${DAFTAR[n - 1][0]}`, ke: `#irab-${n}` }, { t: 'Lihat semua pelajaran', ke: '#irab' }] }; } }); });
}

/* ---------- alat bantu ---------- */
const kerangka = (judul, sub, isiMain, kelas = '') => { app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(judul, { balik: '#irab' })}</div><p class="capaian">${sub}</p><div class="galat" role="alert" hidden></div></div></header><main class="wadah tumpuk ${kelas}">${isiMain}</main>`; };
function layarMesin() {
  denganIsi(F, "Mesin i'rab", '#irab', mesin(), MESIN => { const D = [], G = peraga('mesin', { MESIN, D });
    kerangka("Mesin i'rab", 'Pilih macam katanya, lalu pilih keadaannya. Di bawahnya ada tabel lengkap.', `<section class="gambar-pelajaran">${G.html}</section><section><h2>Tabel semua tanda</h2><p>Ketuk satu kotak untuk mendengarnya. Kotak bergaris memakai tanda pengganti.</p><div class="gulung-i"><table class="tabel-irab"><thead><tr><td></td>${'rnjz'.split('').map(k => `<th scope="col"><span class="cap-i w${KEADAAN[k][4]}">${lambang(k)}${KATA_KEADAAN[k]}</span></th>`).join('')}</tr></thead><tbody>${MESIN.map(m => `<tr><th scope="row">${m.nama}</th>${'rnjz'.split('').map(k => { const x = m[k]; if (!x) return '<td class="kosong">tidak ada</td>'; return `<td><button type="button" class="w${KEADAAN[k][4]} ${x[1].endsWith('*') ? 'ganti' : ''}" data-aksi="bunyi" data-b="${D.push([x[0], x[3]]) - 1}">${ar(x[0])}<small>${KATA_KEADAAN[k]}, ${NAMA_TANDA[x[1].replace(/[*~]/g, '')]}${x[1][0] === '~' ? ', tersimpan' : ''}</small></button></td>`; }).join('')}</tr>`).join('')}</tbody></table></div></section>${labelBuatan}`);
    const P = pemutar(D); pasangAksi({ ...P, ...bungkus(G.aksi, (t, k) => { P.hentikan(); ucapkan(t, { suara: k }); }) }); });
}
// pohon keputusan. Ujungnya: [keadaan, penjelasan, nomor pelajaran]
const POHON = {
  awal: ['Kata yang membingungkan itu jenis apa?', [['Isim', 'benda, nama, sifat, kata ganti', 'isim'], ["Fi'il", 'kerja: sudah, sedang, perintah', 'fiil'], ['Huruf', 'kata bantu: di, dan, tidak', ['m', 'Huruf selalu terkunci dan tidak punya kedudukan. Tetapi lihat kata sesudahnya: huruf sering mengubahnya.', 4]]]],
  fiil: ["Fi'ilnya yang mana?", [['Madhi', 'sudah terjadi', ['m', "Fi'il madhi selalu terkunci.", 10]], ['Amar', 'perintah', ['m', "Fi'il amar terkunci menurut jalan Bashrah yang dipakai di sini.", 10]], ["Mudhari'", 'sedang atau akan', 'mudhari']]],
  mudhari: ['Apa yang ada di depannya?', [['lan, an, kay, hattaa, atau li (supaya)', '', ['n', 'Penashab di depannya. Tandanya fathah, atau nunnya dibuang.', 14]], ['lam, lammaa, laa larangan, atau li (hendaklah)', '', ['z', "Penjazm di depannya. Tandanya sukun, nunnya dibuang, atau huruf 'illatnya dibuang.", 14]], ['in, man, maa, atau kata syarat lain', '', ['z', 'Kata syarat menjazmkan dua fi\'il sekaligus.', 31]], ['Tidak ada satu pun', '', ['r', "Tanpa pengubah, fi'il mudhari' rafa'.", 14]]]],
  isim: ['Apa yang ada tepat di depannya?', [['Huruf jar', 'min, ilaa, fii, bi, li, wa sumpah', ['j', 'Sesudah huruf jar, isim selalu jar.', 6]], ['Isim lain yang tanpa al- dan tanpa tanwin', 'dan artinya "milik" atau "dari"', ['j', 'Ia mudhaf ilaih, tempat bersandar.', 7]], ['Zharaf tempat', 'amaama, fauqa, tahta, bayna', ['j', 'Sesudah zharaf tempat, isimnya mudhaf ilaih.', 24]], ['Kata sambung', 'dan, atau, kemudian', ['?', 'Keadaannya sama dengan kata sebelum penyambung.', 29]], ['Inna, kaana, atau zhanna', 'dan saudara-saudaranya', 'nasikh'], ['Bukan semuanya', '', 'tugas']]],
  nasikh: ['Yang mana, dan ia kata ke berapa?', [['Kaana, yang dibicarakan', '', ['r', "Isim kaana rafa'.", 18]], ['Kaana, kabarnya', '', ['n', 'Khabar kaana nashab.', 18]], ['Inna, yang dibicarakan', '', ['n', 'Isim inna nashab.', 19]], ['Inna, kabarnya', '', ['r', "Khabar inna rafa'.", 19]], ['Zhanna, dua-duanya', '', ['n', 'Zhanna menashabkan dua maf\'ulnya.', 20]]]],
  tugas: ['Apa artinya di dalam kalimat?', [['Yang melakukan', 'pelaku', ['r', "Fa'il selalu rafa'.", 10]], ['Yang dikenai', 'dalam kalimat aktif', ['n', "Maf'ul bih selalu nashab.", 11]], ['Yang dikenai', 'dalam kalimat pasif', ['r', "Naibul fa'il selalu rafa'.", 22]], ['Yang dibicarakan atau kabarnya', 'kalimat tanpa pengubah', ['r', "Mubtada' dan khabar sama-sama rafa'.", 8]], ['Sifat, penguat, atau pengganti kata sebelumnya', '', ['?', 'Pengikut. Keadaannya sama dengan kata yang diikutinya.', 29]], ['Keterangan', 'kapan, mengapa, bagaimana, apanya', 'ket'], ['Yang dipanggil', 'sesudah yaa', 'panggil'], ['Yang dikecualikan', 'sesudah illaa', 'kecuali']]],
  ket: ['Menjawab pertanyaan apa?', [['Kapan atau di mana?', '', ['n', 'Zharaf selalu nashab.', 24]], ['Mengapa?', 'tanpa huruf jar', ['n', "Maf'ul li ajlih nashab.", 23]], ['Dalam keadaan bagaimana?', '', ['n', 'Hal nashab dan nakirah.', 25]], ['Apanya? Berapa apa?', '', ['n', 'Tamyiz nashab. Sesudah bilangan 3 sampai 10, 100, dan 1000, bendanya jar.', 26]], ['Penegasan dari fi\'ilnya sendiri', '', ['n', "Maf'ul muthlaq nashab.", 23]]]],
  panggil: ['Yang dipanggil itu berupa apa?', [['Nama satu kata, atau orang tertentu', '', ['mn', 'Terkunci di atas dhammah, menempati nashab.', 28]], ['Bersandar pada kata lain', 'Abdullah, penuntut ilmu', ['n', 'Bersandar, jadi nashab.', 28]], ['Siapa saja yang mendengar', '', ['n', 'Nakirah tidak tertentu, jadi nashab dengan tanwin.', 28]]]],
  kecuali: ['Kalimat sebelum illaa bagaimana?', [['Lengkap dan positif', 'para siswa hadir', ['n', 'Wajib nashab.', 27]], ['Lengkap dan negatif', 'para siswa tidak hadir', ['?', 'Boleh mengikuti kata sebelumnya, boleh nashab.', 27]], ['Belum lengkap', 'tidak hadir ...', ['?', 'Anggap illaa tidak ada, lalu cari tugasnya seperti biasa.', 27]]]]
};
function layarDetektif() {
  let J = ['awal'], jawab = []; const isiD = () => { const x = J[J.length - 1], jejak = jawab.length ? `<ol class="jejak-i">${jawab.map(j => `<li>${j}</li>`).join('')}</ol>` : '';
    if (Array.isArray(x)) { const [k, ket, no] = x, a = k === '?' ? 'Ikut kata lain' : k === 'm' ? 'Terkunci (mabni)' : k[0] === 'm' ? `Terkunci, menempati ${KEADAAN[k[1]][0]}` : KATA_KEADAAN[k]; return `${jejak}<div class="hasil-detektif w${k === '?' ? 0 : warna(k)}">${k === '?' ? ik('ulang', 40) : lambang(k, 56)}<h2>${a}</h2><p>${ket}</p></div><div class="aksi"><a class="btn" href="#irab-${no}">Pelajaran ${no}: ${DAFTAR[no - 1][0]}</a><button type="button" class="btn kedua" data-aksi="ulang">Kata lain</button></div>`; }
    const [q, O] = POHON[x]; return `${jejak}<h2>${q}</h2><div class="opsi">${O.map(([a, b], i) => `<button type="button" data-aksi="pilih" data-v="${i}"><span>${a}${b ? `<small>${b}</small>` : ''}</span></button>`).join('')}</div>${J.length > 1 ? '<button type="button" class="tautan" data-aksi="mundur">Kembali satu langkah</button>' : ''}`; };
  kerangka("Detektif i'rab", 'Untuk satu kata yang membingungkan. Jawab pertanyaannya sampai ketemu.', `<section class="detektif" aria-live="polite">${isiD()}</section>`);
  const ganti = () => { $('.detektif').innerHTML = isiD(); const h = $('.detektif h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
  pasangAksi({ pilih(el) { const o = POHON[J[J.length - 1]][1][el.dataset.v]; jawab.push(o[0]); J.push(o[2]); ganti(); }, mundur() { J.pop(); jawab.pop(); ganti(); }, ulang() { J = ['awal']; jawab = []; ganti(); } });
}
const PETA = [['r', "Pemeran utama kalimat", [['fail', 10], ['naib', 22], ['mub', 8], ['kha', 8], ['ikan', 18], ['kinn', 19]], "Fi'il mudhari' tanpa pengubah"], ['n', 'Yang dikenai, keterangan, dan yang terkena pengubah', [['mb', 11], ['mm', 23], ['mf', 24], ['ml', 23], ['ms', 24], ['hal', 25], ['tam', 26], ['mus', 27], ['mun', 28], ['kkan', 18], ['iinn', 19], ['ilaa', 21], ['mb1', 20], ['mb2', 20]], "Fi'il mudhari' sesudah lan, an, kay"], ['j', 'Yang ditarik dan tempat bersandar', [['maj', 6], ['mil', 7]], ''], ['z', "Khusus fi'il mudhari'", [], "Sesudah lam, lammaa, laa larangan, dan kata syarat"]];
function layarPeta() {
  kerangka('Peta kedudukan', 'Hafalkan rumahnya, bukan daftarnya. Setiap tugas tinggal di satu rumah.', `${PETA.map(([k, ket, L, f]) => `<section class="rumah-i w${KEADAAN[k][4]}"><h2>${lambang(k, 34)}<span>${KATA_KEADAAN[k]}<small>${ket}</small></span></h2><ul>${L.map(([p, n]) => `<li><a href="#irab-${n}"><span class="ar-biasa" lang="ar" dir="rtl">${PERAN[p][2]}</span><b>${PERAN[p][1]}</b><small>${PERAN[p][0]}</small>${lulus(n) ? ik('benar', 18) : ''}</a></li>`).join('')}${f ? `<li><a href="#irab-${k === 'z' ? 31 : 14}"><span class="ar-biasa" lang="ar" dir="rtl">الفِعْلُ المُضَارِعُ</span><b>${f.split(' ').slice(0, 2).join(' ') === "Fi'il mudhari'" ? "Fi'il mudhari'" : "Fi'il mudhari'"}</b><small>${f.replace(/^Fi'il mudhari' /, '')}</small></a></li>` : ''}</ul></section>`).join('')}
    <section class="rumah-i w0"><h2>${ik('ulang', 34)}<span>Pengikut<small>Tidak punya rumah sendiri. Mereka ikut rumah kata sebelumnya.</small></span></h2><ul>${[['naa', 9], ['ath', 29], ['tau', 29], ['bad', 29]].map(([p, n]) => `<li><a href="#irab-${n}"><span class="ar-biasa" lang="ar" dir="rtl">${PERAN[p][2]}</span><b>${PERAN[p][1]}</b><small>${PERAN[p][0]}</small></a></li>`).join('')}</ul></section>`, 'peta-irab'); pasangAksi({});
}
const MIRIP = [
  ["Na'at atau khabar?", ['البَيْتُ الكَبِيرُ', 'rumah yang besar itu', "Dua-duanya ber-al: na'at, kalimatnya belum selesai."], ['البَيْتُ كَبِيرٌ', 'rumah itu besar', 'Yang kedua tanpa al-: khabar, kalimatnya selesai.'], [9, 8]],
  ["Na'at atau hal?", ['رَأَيْتُ الطَّالِبَ المُجْتَهِدَ', 'aku melihat siswa yang rajin itu', "Sama-sama ma'rifah: na'at."], ['رَأَيْتُ الطَّالِبَ مُجْتَهِدًا', 'aku melihat siswa itu dalam keadaan rajin', "Pemiliknya ma'rifah, ia nakirah: hal."], [9, 25]],
  ['Hal atau tamyiz?', ['رَجَعَ زَيْدٌ مَسْرُورًا', 'Zaid pulang dengan gembira', 'Sambil apa? Hal, biasanya kata sifat.'], ['زَيْدٌ أَكْثَرُ مِنِّي عِلْمًا', 'Zaid lebih banyak ilmunya daripada saya', 'Apanya? Tamyiz, biasanya kata benda.'], [25, 26]],
  ["Na'at atau mudhaf ilaih?", ['مِفْتَاحٌ جَدِيدٌ', 'sebuah kunci baru', "Yang kedua sifat: na'at, ikut empat hal."], ['مِفْتَاحُ السَّيَّارَةِ', 'kunci mobil', 'Yang kedua benda lain: mudhaf ilaih, selalu jar.'], [9, 7]],
  ["Maf'ul muthlaq atau li ajlih?", ['صَبَرْتُ صَبْرًا', 'aku benar-benar bersabar', "Mashdar dari fi'ilnya sendiri: penegas."], ['قُمْتُ إِجْلَالًا لِلْمُعَلِّمِ', 'aku berdiri karena hormat kepada guru', 'Menjawab mengapa: alasan.'], [23, 23]],
  ['Laa peniada atau laa larangan?', ['هُوَ لَا يَكْتُبُ', 'dia tidak menulis', "Fi'ilnya tetap rafa': peniada."], ['لَا تَكْتُبْ', 'jangan menulis!', "Fi'ilnya jazm: larangan."], [14, 14]],
  ['Kaana atau inna?', ['كَانَ الجَوُّ جَمِيلًا', 'cuaca itu dulu bagus', "Rafa' lalu nashab."], ['إِنَّ العِلْمَ نَافِعٌ', 'sungguh ilmu itu berguna', "Nashab lalu rafa'."], [18, 19]]];
function layarMirip() {
  const D = []; const satu = ([a, i, k], n) => `<div><button type="button" data-aksi="bunyi" data-b="${D.push([a, 'm']) - 1}">${ar(a)}<span class="maksud">${i}</span></button><p>${k}</p><a class="tautan" href="#irab-${n}">Pelajaran ${n}</a></div>`;
  kerangka('Bedakan yang mirip', 'Pasangan yang paling sering tertukar, berdampingan. Ketuk untuk mendengar.', `${MIRIP.map(([j, x, y, [a, b]]) => `<section class="mirip"><h2>${j}</h2><div class="dua-mirip">${satu(x, a)}${satu(y, b)}</div></section>`).join('')}${labelBuatan}`); const P = pemutar(D); pasangAksi(P);
}

export function layarIrab(a, b = []) {
  amati?.disconnect(); const n = +a;
  if (/^\d+$/.test(a || '') && n >= 1 && n <= JUMLAH) return b[0] === 'uji' ? layarUji(n) : layarPelajaran(n);
  if (a === 'uji' && ['1', '2', '3'].includes(b[0])) return layarUjiTingkat(+b[0]);
  (({ mesin: layarMesin, detektif: layarDetektif, peta: layarPeta, mirip: layarMirip, campur: layarCampur, tes: layarTes })[a] || layarUtama)();
}
// lembar periksa untuk ustadz: semua kalimat dengan uraian tiap katanya, dan semua keterangan ayat
export async function lembarIrab() {
  const I = await semua(), polosHtml = t => t.replace(/<[^>]+>/g, ''); await Promise.all(I.map(surat));
  const satu = (a, p, k, t) => `   ${a}: ${PERAN[p][1]}${k !== 'm' ? `, ${k[0] === 'm' ? 'menempati ' : ''}${KEADAAN[k[k.length - 1]][0]}` : ''}${/^[rnjz]$/.test(k) ? `, ${tandaDari(k, t).nama}${tandaDari(k, t).muq ? ' tersimpan' : ''}` : ''}`;
  return I.map(l => [`${l.no}. ${l.judul} (${l.ar})`, polosHtml(l.inti), ...l.aturan.map(x => `- ${polosHtml(x)}`), ...[...(l.tukar?.isi || []), ...l.bagan].map(b => `* ${b.t} (${b.a})\n${b.k.map(k => satu(k[0] + k[1], k[2], k[3], k[4])).join('\n')}`), ...l.urai.map(([s, n, K]) => `* ${nama(s, n)}\n${K.map(([i, p, k, t, ket]) => `${satu(ayatDi(s, n).kata[i][0], p, k, t)}. ${polosHtml(ket)}`).join('\n')}`), ...l.ayat.map(([s, n, W, ket]) => `* ${nama(s, n)}: ${polosHtml(ket)}`)].join('\n')).join('\n\n');
}
export const SUARA_MIRIP = MIRIP.flatMap(m => [m[1][0], m[2][0]]);
