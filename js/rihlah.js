// Rihlah: kursus bahasa Arab 36 pelajaran mengikuti perjalanan Hasan. Satu pelajaran lulus = satu cap di paspor.
import { gambar } from './gambar.js';
import { app, $, $$, S, simpan, ik, acak, kepala, pasangAksi, tanggal, hitungHari, nilaiKotak, tuntas, waktunyaUlang } from './alat.js';
import { DAFTAR } from '../data/arab/indeks.js';
import { ucapkan, siapkanUcapan, siapkanAyat, berhenti, sedangMain, qariId, ayatDi, adaMikrofon, dengarkan, stopMikrofon, periksaLisan, galat } from './suara.js';
import { muatSurat, infoSurat } from './mushaf.js';
import { panggung, bilahNilai, labelBuatan, layarUsai, gantiLaju } from './bingkai.js';
import { ar, berkas, denganIsi, pemutar, penggung, ujian, kepingKalimat, polos } from './latihan.js';
import { arab, artiKata, daftarkanKata, sakelarKata, pasangKata } from './perkata.js';
import { putarAyat } from './sharaf.js';
import { dikenal } from './ingat.js';
import { adegan } from './rihlah-adegan.js';

const F = 'rihlah', LULUS = .7, JUMLAH = DAFTAR.length; export const NAMA_RIHLAH = 'Rihlah: Kursus Bahasa Arab', JUMLAH_RIHLAH = JUMLAH;
export const TINGKAT_R = [['Dasar', 1, 14, 'Dari salam pertama sampai umrah'], ['Menengah', 15, 26, 'Bercerita, bertanya, dan mengikuti kajian di Madinah'], ['Lanjut', 27, 36, 'Kuliah, membaca teks ilmu, menulis surat, dan berpidato']];
// kota yang disinggahi: nama, nama Arab, pelajaran, gambar
const KOTA = [['Indonesia', 'إِنْدُونِيسِيَا', 1, 7, '🏠'], ['Makkah', 'مَكَّة', 8, 14, '🕋'], ['Madinah', 'المَدِينَة', 15, 26, '🕌'], ['Kampus', 'الجَامِعَة', 27, 36, '🎓']];
const LANGKAH = [['kata', 'Kartu kata', 'Kenali gambar dan bunyinya, lalu ingat-ingat'], ['cerita', 'Cerita', 'Dengar dan baca, dengan arti tiap kata'], ['pola', 'Pola kalimat', 'Satu pola untuk banyak kalimat, dan logat Hijaznya'], ['tiru', 'Tirukan', 'Dengar, lalu ucapkan dengan suara Anda'], ['uji', 'Uji hafalan', 'Lulus 70% untuk mendapat cap paspor']];
const JENIS = { b: 'Benda', k: 'Kerja', s: 'Sifat', h: 'Penghubung' };

/* ---------- catatan ---------- */
const nilai = n => S.rihlah[n] || {}, lulus = n => (nilai(n).u || 0) >= LULUS, buka1 = n => S.rihlah[n] = S.rihlah[n] || {};
const selesaiLangkah = (n, k) => { const r = buka1(n); r[k] = 1; simpan(); }, sudahLangkah = (n, k) => k === 'uji' ? lulus(n) : !!nilai(n)[k];
const catat = (n, u) => { const r = buka1(n); r.u = Math.max(r.u || 0, u); if (u >= LULUS && !r.t) r.t = tanggal(); simpan(); };
export const rihlahLulus = (a = 1, b = JUMLAH) => { let j = 0; for (let n = a; n <= b; n++) if (lulus(n)) j++; return j; };
const tk = n => TINGKAT_R.findIndex(t => n >= t[1] && n <= t[2]) + 1, kota = n => KOTA.findIndex(k => n >= k[2] && n <= k[3]);
// yang disarankan: pelajaran pertama yang belum lulus, mulai sesudah tingkat yang ujiannya sudah lulus 80%
const awal = () => { let a = 1; for (const [i, t] of TINGKAT_R.entries()) if ((nilai(`t${i + 1}`).u || 0) >= .8) a = Math.min(JUMLAH, t[2] + 1); return a; };
const kini = () => { for (let n = awal(); n <= JUMLAH; n++) if (!lulus(n)) return n; for (let n = 1; n <= JUMLAH; n++) if (!lulus(n)) return n; return 0; };
const langkahKini = n => LANGKAH.find(([k]) => !sudahLangkah(n, k));
export const kartuRihlah = () => { const n = kini(), j = rihlahLulus(); return n ? { nama: j || Object.keys(nilai(n)).length ? `${n}. ${DAFTAR[n - 1][0]}` : 'Ikuti perjalanan Hasan ke Tanah Suci', ket: j ? `${j} dari ${JUMLAH} cap paspor terkumpul` : `${JUMLAH} pelajaran, dari salam sampai pidato`, ke: j ? `#rihlah-${n}` : '#rihlah' } : { nama: 'Semua cap terkumpul', ket: 'Buka lagi kapan saja untuk mengulang', ke: '#rihlah' }; };

/* ---------- isi ---------- */
const siap = {};
const isi = t => siap[t] = siap[t] || berkas(`arab/isi-${t}`).then(({ ISI }) => { daftarkanKata(ISI.flatMap(l => [...(l.cerita || []).map(c => [c[2], c[3]]), ...(l.baca?.[1] || []), ...l.pola.flatMap(p => p[2])])); return ISI; }).catch(e => { delete siap[t]; throw e; });
const satu = n => isi(tk(n)).then(I => I.find(l => l.no === n)), semua = () => Promise.all([1, 2, 3].map(isi)).then(x => x.flat());
const kalimat = l => [...(l.cerita || []).map(([siapa, , a, , t, la, s]) => ({ siapa, ar: a, arti: t, latin: la, s })), ...(l.baca?.[1] || []).map(([a, , t, la, s]) => ({ ar: a, arti: t, latin: la, s })), ...l.pola.flatMap(p => p[2]).map(([a, , t, la, s]) => ({ ar: a, arti: t, latin: la, s }))].filter(k => k.s);
const huruf1 = t => t[0].toUpperCase() + t.slice(1), jumlahKata = t => t.split(/\s+/).filter(w => /[\u0621-\u064a]/.test(w)).length;

/* ---------- Ulangan pintar ---------- */
let KATA = null; export const bukaRihlah = () => semua().then(I => { KATA = new Map(I.flatMap(l => l.kata.map((k, i) => [`${l.no}:${i}`, { k, l }]))); });
export const adaKartuRihlah = id => KATA ? KATA.has(id) : /^([1-9]|[12]\d|3[0-6]):\d+$/.test(id);
export const kartuKataRihlah = id => { const { k, l } = KATA.get(id); return { bunyi: () => ucapkan(k[0], { suara: k[5] }), siap: () => siapkanUcapan(k[0], k[5])?.catch(() => {}), tanya: 'Kata ini artinya apa?', ar: k[0], latin: k[4], arti: `${k[2]} ${k[1]}`, dari: `Rihlah ${l.no}, ${l.judul}` }; };
const kataKenal = () => Object.values(S.katarihlah).filter(dikenal).length;

/* ---------- cap paspor ---------- */
const WARNA_CAP = ['#1F7A63', '#1B5FA8', '#8E2F6E', '#B0412B', '#5B4BB5', '#8A5A00'], BENTUK_CAP = [
  '<circle cx="80" cy="80" r="72"/><circle cx="80" cy="80" r="62" stroke-width="1.5"/>', '<rect x="8" y="24" width="144" height="112" rx="14"/><rect x="16" y="32" width="128" height="96" rx="9" stroke-width="1.5"/>',
  '<path d="M46 12h68l34 34v68l-34 34H46l-34-34V46z"/><path d="M50 21h60l29 29v60l-29 29H50l-29-29V50z" stroke-width="1.5"/>', '<ellipse cx="80" cy="80" rx="74" ry="58"/><ellipse cx="80" cy="80" rx="65" ry="49" stroke-width="1.5"/>'];
const cap = (n, isiCap = true) => { const [, a] = DAFTAR[n - 1], k = KOTA[kota(n)], w = WARNA_CAP[n * 5 % 6], t = nilai(n).t, u = a.length > 22 ? 14 : a.length > 14 ? 17 : 21;
  return `<svg class="cap-r" viewBox="0 0 160 160" style="--miring:${[-9, 6, -4, 10, -7, 3][n % 6]}deg" role="img" aria-label="Cap ${n}: ${DAFTAR[n - 1][0]}"><g fill="none" stroke="${w}" stroke-width="4">${BENTUK_CAP[n % 4]}</g><g fill="${w}" text-anchor="middle"><text x="80" y="55" font-size="17" direction="rtl" class="cap-ar">${k[1]}</text><text x="80" y="87" font-size="${u}" font-weight="700" direction="rtl" class="cap-ar">${a.replace('؟', '')}</text><text x="80" y="116" font-size="11.5" font-weight="600">${isiCap && t ? new Date(`${t}T12:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : `Pelajaran ${n}`}</text></g></svg>`; };

/* ---------- halaman utama ---------- */
const kartuPel = n => { const [j, a, b, ad] = DAFTAR[n - 1], s = lulus(n), r = nilai(n), L = LANGKAH.filter(([k]) => sudahLangkah(n, k)).length; return `<li><a class="pel-r${s ? ' lulus' : ''}" href="#rihlah-${n}"><span class="foto-r">${adegan(n, ad)}${s ? cap(n) : ''}</span><span class="nama"><small>Pelajaran ${n}</small><b>${j}</b><span class="ar-judul-r" lang="ar" dir="rtl">${a}</span><small class="bisa-r">${huruf1(b)}</small>${!s && L ? `<span class="titik-r" role="img" aria-label="${L} dari 5 langkah">${LANGKAH.map(([k]) => `<i class="${r[k] ? 'sudah' : ''}"></i>`).join('')}</span>` : ''}</span></a></li>`; };
const rute = () => { const n = kini() || JUMLAH; return `<ol class="rute-r">${KOTA.map(([nm, a, x, y, e], i) => { const j = rihlahLulus(x, y), p = y - x + 1; return `<li class="${j === p ? 'sudah' : i === kota(n) ? 'di-sini' : ''}"><span class="kota-r" aria-hidden="true">${e}</span><b>${nm}</b><small>${j} dari ${p}</small></li>`; }).join('')}</ol>`; };
function layarUtama() {
  const n = kini(), j = rihlahLulus(), m = n || 1, D = DAFTAR[m - 1], l = n && langkahKini(n), mulai = Object.keys(nilai(m)).length;
  app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala('Rihlah', { balik: '#belajar' })}</div><p class="capaian">Kursus bahasa Arab dari salam sampai pidato. Hasan berangkat dari Indonesia, dan Anda ikut di setiap langkahnya.</p>${rute()}<div class="galat" role="alert" hidden></div></div></header>
    <main class="wadah tumpuk"><a class="lanjut-r" href="#rihlah-${m}"><span class="foto-r">${adegan(m, D[3])}</span><span class="nama"><small>${n ? `Pelajaran ${m} dari ${JUMLAH}, ${D[4]}` : 'Semua pelajaran lulus'}</small><b>${D[0]}</b><small>Anda akan bisa ${D[2]}.</small><span class="btn">${n ? mulai ? `Lanjut: ${l[1].toLowerCase()}` : 'Mulai pelajaran ini' : 'Ulangi dari awal'}</span></span></a>
      <ul class="pintu-r"><li><a href="#rihlah-paspor">${gambar('rihlah', F)}<span class="nama"><b>Paspor saya</b><small>${j} cap dari ${JUMLAH}</small></span>${ik('lanjut', 20)}</a></li><li><a href="#rihlah-kata">${gambar('kerap', F)}<span class="nama"><b>Album kata</b><small>${kataKenal() ? `${kataKenal()} kata sudah melekat` : '399 kata bergambar'}</small></span>${ik('lanjut', 20)}</a></li><li><a href="#rihlah-campur">${gambar('ulangan', F)}<span class="nama"><b>Latihan campuran</b><small>Dari pelajaran yang sudah dibuka</small></span>${ik('lanjut', 20)}</a></li></ul>
      ${TINGKAT_R.map(([t, a, b, k], i) => `<section><h2 class="judul-tk">${t}<small>${rihlahLulus(a, b)} dari ${b - a + 1} lulus</small></h2><p class="ket-tingkat">${k}.</p><ul class="deret-r">${Array.from({ length: b - a + 1 }, (_, x) => kartuPel(a + x)).join('')}</ul><a class="btn kedua lebar" href="#rihlah-uji-${i + 1}">Uji tingkat ${t.toLowerCase()}${nilai(`t${i + 1}`).u ? `, terbaik ${Math.round(nilai(`t${i + 1}`).u * 100)}%` : ''}</a></section>`).join('')}
      <p class="ingat">Sudah punya dasar? Kerjakan uji tingkatnya. Kalau hasilnya 80% atau lebih, Anda langsung disarankan ke tingkat berikutnya.</p>
      <p class="ingat">Cerita, kalimat, dan gambarnya dibuat baru oleh Claude untuk aplikasi ini, tidak disalin dari buku mana pun. Isinya belum diperiksa ustadz dan penutur asli. Ayat dan terjemahnya dari Kementerian Agama RI.</p>${labelBuatan}</main>`;
  pasangAksi({});
}

/* ---------- satu pelajaran ---------- */
const kartuKata = (k, b, id) => `<li><button type="button" class="kt-r j-${k[3]}" data-aksi="bunyi" data-b="${b}"><span class="emo" aria-hidden="true">${k[2]}</span>${ar(k[0].replace('، ', '، '))}<span class="latin">${k[4]}</span><b>${k[1]}</b>${id && S.katarihlah[id] && dikenal(S.katarihlah[id]) ? `<span class="hafal-r">${ik('benar', 16)}<span class="tersembunyi">Sudah melekat</span></span>` : ''}</button></li>`;
const atasPel = (l, kecil = '') => `<div class="foto-r foto-b">${adegan(l.no, l.adegan)}<span class="lokasi-f">${ik('pin', 16)}${l.tempat}</span></div>${kecil}`;
function layarPelajaran(n) {
  denganIsi(F, DAFTAR[n - 1][0], '#rihlah', satu(n), l => {
    const D = l.kata.map(k => [k[0], k[5]]), s = lulus(n), L = langkahKini(n);
    app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(l.judul, { balik: '#rihlah', ke: `${n} dari ${JUMLAH}` })}</div>${atasPel(l)}<p class="istilah-atas" lang="ar" dir="rtl">${l.ar}</p><p class="inti-pelajaran">${l.inti}</p><div class="galat" role="alert" hidden></div></div></header>
    <main class="wadah tumpuk"><section><h2>Lima langkah</h2><p>Sesudah ini Anda bisa ${l.bisa}.</p><ol class="langkah-r">${LANGKAH.map(([k, t, ket], i) => { const y = sudahLangkah(n, k); return `<li class="${y ? 'sudah' : L && L[0] === k ? 'berikut' : ''}"><a href="#rihlah-${n}-${k}"><span class="no-r">${y ? ik('benar', 22) : i + 1}</span><span class="nama"><b>${t}</b><small>${k === 'uji' && s ? `Nilai terbaik ${Math.round(nilai(n).u * 100)}%` : ket}</small></span>${ik('lanjut', 20)}</a></li>`; }).join('')}</ol>
      <a class="btn lebar" href="#rihlah-${n}-${L ? L[0] : 'uji'}">${L ? `${L[0] === 'kata' ? 'Mulai' : 'Lanjut'}: ${L[1].toLowerCase()}` : 'Uji lagi'}</a></section>
      ${s ? `<section class="cap-dapat">${cap(n)}<p>Cap ini sudah ada di <a class="tautan" href="#rihlah-paspor">paspor Anda</a>.</p></section>` : ''}
      <section><h2>${l.kata.length} kata pelajaran ini</h2><p>Ketuk untuk mendengar.</p><ul class="album-r">${l.kata.map((k, i) => kartuKata(k, i, `${n}:${i}`)).join('')}</ul></section>
      <div class="sebelah">${n > 1 ? `<a href="#rihlah-${n - 1}">${ik('kembali', 20)}<span><small>Pelajaran ${n - 1}</small>${DAFTAR[n - 2][0]}</span></a>` : '<span></span>'}${n < JUMLAH ? `<a href="#rihlah-${n + 1}"><span><small>Pelajaran ${n + 1}</small>${DAFTAR[n][0]}</span>${ik('lanjut', 20)}</a>` : ''}</div></main>`;
    pasangAksi(pemutar(D));
  });
}
const lanjutKe = (n, k) => { const i = LANGKAH.findIndex(x => x[0] === k) + 1; return { t: `Lanjut: ${LANGKAH[i][1].toLowerCase()}`, ke: `#rihlah-${n}-${LANGKAH[i][0]}` }; };

/* ---------- langkah 1: kartu kata. Kenalan dulu, lalu diingat dari dua arah ---------- */
function layarKata(n) {
  denganIsi(F, 'Kartu kata', `#rihlah-${n}`, satu(n), l => {
    const K = l.kata.map((k, i) => ({ k, id: `${n}:${i}` })); let ke = 0, babak = 1, antre = [], buka = false, ingat = 0, kunci = 0;
    app.innerHTML = panggung(F, '', '<span class="kata-putar">Dengar lagi</span>'); K.slice(0, 12).reduce((p, { k }) => p.then(() => siapkanUcapan(k[0], k[5])).catch(() => {}), Promise.resolve());
    const x = () => babak === 1 ? K[ke] : antre[ke], bunyi = () => ucapkan(x().k[0], { suara: x().k[5] }), balik = `#rihlah-${n}`;
    const muka = (k, gb, tulis) => `<div class="kartu-r j-${k[3]}">${gb ? `<span class="emo-besar" aria-hidden="true">${k[2]}</span>` : ''}${tulis ? `<p class="besar" lang="ar" dir="rtl">${k[0]}</p><p class="latin">${k[4]}</p>` : ''}</div>`;
    function tampil() {
      const { k, arah } = x(), dari = babak === 1 ? K.length : antre.length; berhenti(); $('.kepala').innerHTML = kepala(babak === 1 ? 'Kartu kata' : 'Ingat-ingat', { balik, ke: `${ke + 1} dari ${dari}`, langkah: ke, dari: Math.min(dari, 24) });
      if (babak === 1) {
        $('.kendali').hidden = false; $('.pentas').innerHTML = muka(k, true, true);
        $('.isi').innerHTML = `<div class="arti-r"><span class="jenis-r j-${k[3]}">Kata ${JENIS[k[3]].toLowerCase()}</span><h2>${huruf1(k[1])}</h2>${k[6] ? `<p class="jembatan">${gambar('belajar', F, 'kecil')}<span><small>Jembatan ingatan</small>${k[6]}</span></p>` : ''}${k[3] === 'k' && k[0].includes('، ') ? '<p class="ingat">Yang pertama untuk yang sudah lewat, yang kedua untuk sekarang atau nanti.</p>' : ''}</div><div class="maju-r"><button type="button" class="btn kedua" data-aksi="mundur" ${ke ? '' : 'disabled'}>Sebelumnya</button><button type="button" class="btn" data-aksi="maju">${ke + 1 < K.length ? 'Kata berikutnya' : 'Sekarang ingat-ingat'}</button></div>`; bunyi(); return;
      }
      $('.kendali').hidden = !buka && !arah; $('.pentas').innerHTML = buka ? muka(k, true, true) : arah ? muka(k, false, true) : `${muka(k, true, false)}<p class="giliran">${huruf1(k[1])}</p>`;
      $('.isi').innerHTML = buka ? `<div class="arti-r"><h2>${huruf1(k[1])}</h2></div><p>Seberapa ingat Anda tadi?</p><div class="nilai-ingat"><button type="button" data-aksi="nilai" data-v="1"><b>Lupa</b><small>muncul lagi</small></button><button type="button" data-aksi="nilai" data-v="2"><b>Ragu</b><small>sempat berpikir</small></button><button type="button" data-aksi="nilai" data-v="3"><b>Ingat</b><small>langsung tahu</small></button></div>` : `<h2>${arah ? 'Apa artinya?' : 'Apa bahasa Arabnya?'}</h2><p>${arah ? 'Jawab di dalam hati dulu.' : 'Ucapkan dulu, walaupun belum yakin.'}</p><button type="button" class="btn lebar" data-aksi="buka">Lihat jawabannya</button>`;
      if (buka || arah) bunyi();
    }
    function akhir() { berhenti(); selesaiLangkah(n, 'kata'); hitungHari('rk', K.length); const pohon = tuntas('percakapan'); app.innerHTML = layarUsai({ fokus: F, judul: 'Kartu kata', balik, pohon, besar: `${ingat} dari ${K.length} kata langsung ingat`, teks: 'Kata-kata ini masuk ke Ulangan pintar. Yang sulit akan lebih sering muncul, sampai melekat.', tombol: [lanjutKe(n, 'kata'), { t: 'Ulangi kartunya', aksi: 'lagi' }] }); pasangAksi({ lagi: () => layarKata(n) }); scrollTo(0, 0); }
    pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : bunyi(); }, mundur() { if (ke) { ke--; tampil(); } },
      maju() { if (ke + 1 < K.length) { ke++; tampil(); } else { babak = 2; ke = 0; antre = acak(K).map((z, i) => ({ ...z, arah: i % 2 })); tampil(); } scrollTo(0, 0); }, buka() { buka = true; tampil(); },
      nilai(el) { const v = +el.dataset.v, z = x(); if (!z.ulang) { nilaiKotak(S.katarihlah, z.id, v); if (v === 3) ingat++; } if (v === 1 && (z.ulang || 0) < 2) antre.splice(Math.min(antre.length, ke + 4), 0, { ...z, ulang: (z.ulang || 0) + 1, arah: 1 - z.arah }); buka = false; ke++; if (ke < antre.length) { tampil(); scrollTo(0, 0); } else akhir(); } });
    // di laptop: panah kanan untuk maju, spasi untuk mendengar
    const alamat = location.hash, papan = e => { if (location.hash !== alamat) return removeEventListener('keydown', papan); if (e.target.matches('input,button') || e.repeat) return; const t = e.key === 'ArrowRight' ? $('[data-aksi=maju],[data-aksi=buka]') : e.key === 'ArrowLeft' ? $('[data-aksi=mundur]') : null; if (t && !t.disabled) { e.preventDefault(); t.click(); } }; addEventListener('keydown', papan);
    tampil();
  });
}

/* ---------- langkah 2: cerita ---------- */
const RUJUK = { 'قَالَ النَّبِيُّ': 'Riwayat Al-Bukhari nomor 1 dan Muslim nomor 1907, dari Umar bin Al-Khaththab radhiyallahu \'anhu. Matan hadis tidak dibacakan suara komputer. <a class="tautan" href="#hadis-1">Dengar dari penutur manusia</a>', 'الحَمْدُ لِلَّهِ رَبِّ': 'Tidak dibacakan suara komputer, karena sebagiannya lafaz Al-Fatihah.' };
const WARNA_SIAPA = { H: 1, Y: 2, U: 3, M: 4, A: 4, B: 5, P: 6, R: 6, S: 6, K: 5, D: 3, N: 6 };
const barisC = (D, [siapa, kd, a, , t, la, s], polosKah) => { const b = s ? D.push([a, s]) - 1 : -1, r = s ? '' : Object.entries(RUJUK).find(([k]) => a.startsWith(k))?.[1] || '', dalam = `${siapa ? `<span class="siapa-r">${siapa}</span>` : ''}${arab(a, { tag: 'span', kelas: 'ar-biasa' })}<span class="latin">${la}</span><span class="maksud">${t}</span>`; return `<li class="${kd === 'H' ? 'saya-r' : ''}${polosKah ? ' baca-r' : ''}">${siapa ? `<span class="muka-r mw${WARNA_SIAPA[kd] || 6}" aria-hidden="true">${siapa[0]}</span>` : ''}${s ? `<button type="button" class="ucap-r" data-aksi="bunyi" data-b="${b}">${dalam}</button>` : `<div class="ucap-r bisu">${dalam}<span class="rujuk-r">${r}</span></div>`}</li>`; };
const MODE = [['semua', 'Lengkap'], ['arab', 'Arab saja'], ['dengar', 'Dengar saja']];
function layarCerita(n) {
  denganIsi(F, 'Cerita', `#rihlah-${n}`, satu(n), l => {
    const D = []; app.innerHTML = penggung(F, 'Cerita', `#rihlah-${n}`, l.cerita ? 'Dengar percakapannya' : 'Dengar ceritanya').replace('<div class="kendali">', `${atasPel(l)}<p class="inti-pelajaran">${l.inti}</p><div class="kendali">`) + `<main class="wadah tumpuk cerita-r" data-mode="semua"><section><h2>${l.judul}</h2><div class="ruas" role="group" aria-label="Yang ditampilkan">${MODE.map(([k, t], i) => `<button type="button" data-aksi="mode" data-v="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>${sakelarKata()}
      ${l.cerita ? `<ol class="percakapan-r">${l.cerita.map(c => barisC(D, c)).join('')}</ol>` : ''}${l.baca ? `<h3 class="judul-baca">${l.baca[0]}</h3><ol class="percakapan-r">${l.baca[1].map(([a, g, t, la, s]) => barisC(D, ['', '', a, g, t, la, s], true)).join('')}</ol>` : ''}</section>
      <div><p class="ingat">Coba sekali lagi dengan "Dengar saja". Kalau sudah paham tanpa membaca, telinga Anda siap.</p><a class="btn lebar" href="#rihlah-${n}-pola">Lanjut: pola kalimat</a>${labelBuatan}</div></main>`;
    pasangKata(); selesaiLangkah(n, 'cerita'); const P = pemutar(D);
    pasangAksi({ ...P, mode(el) { $('.cerita-r').dataset.mode = el.dataset.v; $$('[data-aksi=mode]').forEach(b => b.setAttribute('aria-pressed', String(b === el))); } });
  });
}

/* ---------- langkah 3: pola, logat Hijaz, dan ayat ---------- */
function layarPola(n) {
  denganIsi(F, 'Pola kalimat', `#rihlah-${n}`, satu(n).then(async l => { await muatSurat(l.ayat[0]); return l; }), l => {
    const D = [], [s, no, w, ket] = l.ayat, A = ayatDi(s, no), nama = `${infoSurat(s).nama} ayat ${no}`, b = (t, k) => `data-aksi="bunyi" data-b="${D.push([t, k]) - 1}"`;
    const pola = l.pola.map(([t, k, C], i) => `<section class="pola-r"><h2>${t}</h2><p>${k}</p><ul>${C.map(([a, , r, la, sr]) => `<li><button type="button" ${b(a, sr)}>${arab(a)}<span class="latin">${la}</span><span class="maksud">${r}</span></button></li>`).join('')}</ul></section>`).join('');
    const hijaz = l.hijaz.map(([a, la, sa, h, lh, sh, r]) => `<li><p>${r}</p><div class="dua-r"><button type="button" ${b(a, sa)}><small>Fusha</small>${ar(a)}<span class="latin">${la}</span></button><button type="button" ${b(h, sh)}><small>Hijaz</small>${ar(h)}<span class="latin">${lh}</span></button></div></li>`).join('');
    app.innerHTML = penggung(F, 'Pola kalimat', `#rihlah-${n}`, 'Dengar semua contoh').replace('<div class="kendali">', `${atasPel(l)}<div class="kendali">`) + `<main class="wadah tumpuk">${sakelarKata()}${pola}
      <section class="hijaz-r"><h2>Di jalanan Makkah dan Jeddah</h2><p>Kiri bahasa baku untuk kajian, kuliah, dan tulisan. Kanan logat Hijaz yang akan Anda dengar dari sopir dan penjual.</p><ul>${hijaz}</ul></section>
      <section><h2>Di dalam Al-Qur'an</h2><p>${ket}</p><div class="ayat-n ayat-irab"><button type="button" data-aksi="ayat" data-s="${s}" data-n="${no}" aria-label="Dengar ${nama}"><span class="ar pk" lang="ar" dir="rtl">${A.kata.map((k, j) => `<span class="kt ${j === w ? 'sorot' : ''}"><span>${k[0]}</span><small lang="id" dir="ltr">${k[1]}</small></span>`).join(' ')}</span><span class="bulat-kecil">${ik('putar', 20)}</span></button><p class="arti-ayat">${A.arti.replace(/\[\d+\]/g, '')}</p><a class="tautan" href="#ayat-${s}-${no}">${nama}, bacaan ${qariId(S.set.qari).pendek}</a></div></section>
      <div><a class="btn lebar" href="#rihlah-${n}-tiru">Lanjut: tirukan</a>${labelBuatan}</div></main>`;
    pasangKata(); selesaiLangkah(n, 'pola'); siapkanAyat(S.set.qari, s, no).catch(() => {}); const P = pemutar(D); pasangAksi({ ...P, ayat(el) { P.hentikan(); putarAyat(el); } });
  });
}

/* ---------- langkah 4: tirukan ---------- */
function layarTiru(n) {
  denganIsi(F, 'Tirukan', `#rihlah-${n}`, satu(n), l => {
    const C = kalimat(l), pendek = C.filter(k => { const j = jumlahKata(k.ar); return j > 1 && j < 9; }), Q = [...pendek.filter(k => k.siapa === 'Hasan'), ...pendek.filter(k => k.siapa !== 'Hasan')].slice(0, 8); let ke = 0, bagus = 0, giliran = 0, putaran = 0; const balik = `#rihlah-${n}`, mik = adaMikrofon();
    app.innerHTML = panggung(F, '', '<span class="kata-putar">Dengar contohnya</span>'); const x = () => Q[ke];
    // contoh berbunyi, lalu ada jeda sepanjang kalimatnya untuk menirukan
    const contoh = () => { const p = ++putaran, t0 = performance.now(); clearTimeout(giliran); $('.giliran-r')?.classList.remove('jalan'); ucapkan(x().ar, { suara: x().s, selesai() { if (p !== putaran) return; const g = $('.giliran-r'); if (!g) return; const lama = Math.max(1800, Math.min(9000, (performance.now() - t0) * 1.35)); g.style.setProperty('--lama', `${lama}ms`); g.classList.add('jalan'); $('.giliran-r b').textContent = 'Giliran Anda, ucapkan sekarang'; giliran = setTimeout(() => { g.classList.remove('jalan'); if ($('.giliran-r b')) $('.giliran-r b').textContent = 'Sudah mirip dengan contohnya?'; }, lama); } }); };
    function tampil() {
      const k = x(); stopMikrofon(); $('.kepala').innerHTML = kepala('Tirukan', { balik, ke: `${ke + 1} dari ${Q.length}`, langkah: ke, dari: Q.length });
      $('.pentas').innerHTML = `${arab(k.ar, { kelas: `besar${polos(k.ar).length > 34 ? ' panjang' : ''}`, tag: 'p' })}<p class="latin">${k.latin}</p>`;
      $('.isi').innerHTML = `<p class="maksud-r">${k.arti}</p><div class="giliran-r" aria-live="polite"><b>Dengarkan dulu</b><i></i></div>${mik ? `<div class="bicara"><button type="button" class="mik" data-aksi="mik" aria-label="Periksa ucapan saya">${ik('mikrofon', 34)}</button><p class="dengar-teks" aria-live="polite">Ketuk kalau ingin ucapan Anda diperiksa. Boleh dilewati.</p></div>` : ''}<div class="maju-r"><button type="button" class="btn kedua" data-aksi="putar-lagi">Dengar lagi</button><button type="button" class="btn" data-aksi="mirip">Sudah mirip</button></div>`; pasangKata(); contoh(); siapkanUcapan(Q[ke + 1]?.ar || k.ar, Q[ke + 1]?.s || k.s)?.catch(() => {});
    }
    const maju = () => { clearTimeout(giliran); putaran++; if (++ke < Q.length) { tampil(); scrollTo(0, 0); return; } berhenti(); stopMikrofon(); selesaiLangkah(n, 'tiru'); hitungHari('rk', Q.length); const pohon = tuntas('percakapan'); app.innerHTML = layarUsai({ fokus: F, judul: 'Tirukan', balik, pohon, besar: `${Q.length} kalimat sudah Anda ucapkan`, teks: bagus ? `${bagus} di antaranya dikenali oleh pemeriksa suara.` : 'Lidah yang sering menirukan akan terbiasa. Ulangi kapan saja.', tombol: [lanjutKe(n, 'tiru'), { t: 'Tirukan lagi', aksi: 'lagi' }] }); pasangAksi({ lagi: () => layarTiru(n) }); scrollTo(0, 0); };
    pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : contoh(); }, 'putar-lagi': contoh, mirip: maju,
      mik(el) { clearTimeout(giliran); putaran++; berhenti(); $('.giliran-r')?.classList.remove('jalan'); const t = $('.dengar-teks'), k = x(); el.classList.add('aktif'); t.textContent = 'Mendengarkan...'; const beres = () => { if (x() === k) el.classList.remove('aktif'); };
        dengarkan({ sementara: h => { if (x() === k) t.textContent = h; }, gagal: h => { beres(); if (x() === k) t.textContent = h; }, selesai: P => { beres(); if (x() !== k) return; const h = periksaLisan(k.ar, P); if (h.lulus && !k.ya) { k.ya = 1; bagus++; } t.innerHTML = ''; const e = document.createElement('span'); e.lang = 'ar'; e.dir = 'rtl'; e.className = 'ar-biasa'; e.textContent = h.teks || P[0] || ''; t.append(h.lulus ? 'Bagus, terdengar jelas: ' : 'Yang terdengar baru sebagian: ', e); } }); } });
    tampil();
  });
}

/* ---------- langkah 5: uji ---------- */
const KID = (l, i) => `${l.no}:${i}`, label = k => `<span class="emo-opsi" aria-hidden="true">${k[2]}</span> ${huruf1(k[1])}`;
const lainnya = (L, k, n) => { const h = []; for (const y of acak(L)) { if (h.length === n) break; if (y[0] !== k[0] && y[1] !== k[1] && !h.some(z => z[1] === y[1]) && y[3] === k[3]) h.push(y); } for (const y of acak(L)) { if (h.length >= n) break; if (y[0] !== k[0] && y[1] !== k[1] && !h.some(z => z[1] === y[1])) h.push(y); } return h; };
const soalKata = (l, i, jenis, kolam) => { const k = l.kata[i], X = lainnya(kolam, k, 2), d = { ar: k[0], latin: k[4], s: k[5], arti: huruf1(k[1]), sebab: k[6], kid: KID(l, i) }; if (jenis === 'dengar') return { ...d, jenis: 'dengar', tanya: 'Apa artinya?', opsi: [k, ...X].map(label), benar: label(k) }; if (jenis === 'arab') { const O = [k, ...X].map(y => ({ ar: y[0], latin: y[4] })); return { ...d, jenis: 'pilih', arti: label(k), perintah: 'Mana kata Arabnya?', opsi: O, benar: O[0] }; } return { ...d, jenis: 'baca', tanya: 'Apa artinya?', opsi: [k, ...X].map(label), benar: label(k) }; };
const soalArti = (k, C) => { const X = acak(C.filter(y => y.arti !== k.arti)).slice(0, 2); return { jenis: 'dengar', tanya: 'Apa maksudnya?', ar: k.ar, latin: k.latin, s: k.s, arti: k.arti, opsi: [k, ...X].map(y => y.arti), benar: k.arti }; };
const soalSusun = k => ({ jenis: 'susun', ar: k.ar, latin: k.latin, s: k.s, arti: k.arti, keping: kepingKalimat(k.ar, k.latin) });
const bersih = w => w.replace(/[.،؟?!؛:«»"()…]+/g, '');
function soalIsi(k, C) { // satu kata dihilangkan. Pengecohnya kata lain yang artinya jelas berbeda.
  const kata = y => { const A = artiKata(y.ar); if (!A) return []; const L = new Map(kepingKalimat(y.ar, y.latin).map(z => [z.a, z.l])); return A.map(([a, g], x) => ({ x, ar: bersih(a[0]), g, latin: L.get(bersih(a[0])) || '', satu: a.length === 1 && polos(bersih(a[0])).length > 2 })); };
  const H = artiKata(k.ar); if (!H || H.length < 3) return null; const b = acak(kata(k).filter(z => z.satu && z.latin))[0]; if (!b) return null; const X = [];
  for (const y of acak(C)) { const z = acak(kata(y)).find(z => z.satu && z.latin && z.g !== b.g && !polos(k.ar).includes(polos(z.ar)) && !X.some(q => polos(q.ar) === polos(z.ar) || q.g === z.g)); if (z) X.push(z); if (X.length === 2) break; }
  if (X.length < 2) return null; const i = b.x, t = x => x.map(h => h[0].join(' ')).join(' '); return { jenis: 'isi', ar: k.ar, latin: k.latin, s: k.s, arti: k.arti, isi: [t(H.slice(0, i)), t(H.slice(i + 1))], opsi: [b, ...X], benar: b };
}
const soalTanya = ([q, b, x, ket]) => ({ jenis: 'tanya', tanya: q, opsi: [b, ...x], benar: b, sebab: ket });
function susunUji(l, I) {
  const kolam = I.filter(y => Math.abs(y.no - l.no) < 4).flatMap(y => y.kata), C = kalimat(l), W = acak(l.kata.map((_, i) => i)), sedang = acak(C.filter(k => { const j = jumlahKata(k.ar); return j > 2 && j < 7; })), J = ['dengar', 'arab', 'baca', 'dengar', 'arab'], semuaC = I.filter(y => Math.abs(y.no - l.no) < 3).flatMap(kalimat);
  const isi2 = sedang.slice(2).map(k => soalIsi(k, semuaC)).filter(Boolean).slice(0, 2); return [...J.map((j, x) => soalKata(l, W[x], j, kolam)), soalArti(acak(C)[0], C), ...sedang.slice(0, 2).map(soalSusun), ...isi2, ...l.soal.map(soalTanya)];
}
const tiap = (q, ya) => { if (q.kid) nilaiKotak(S.katarihlah, q.kid, ya); };
function layarUji(n) {
  denganIsi(F, 'Uji hafalan', `#rihlah-${n}`, isi(tk(n)), I => { const l = I.find(x => x.no === n), buat = () => susunUji(l, I);
    ujian({ fokus: F, hitung: 'percakapan', judul: l.judul, balik: `#rihlah-${n}`, soal: buat(), buat, tiap, usai({ betul, dari }) { const dulu = lulus(n), h = betul / dari; catat(n, h); hitungHari('rk', 5); const ya = h >= LULUS, y = kini(), tamat = ya && !dulu && [14, 26, 36].includes(n);
      return { gambar: ya ? `<div class="cap-baru">${cap(n)}</div>` : '', besar: ya ? dulu ? 'Masih hafal' : 'Satu cap untuk paspor Anda' : `${betul} dari ${dari} jawaban tepat`, teks: ya ? `${betul} dari ${dari} tepat. Anda sudah bisa ${l.bisa}.${tamat ? ` Tingkat ${TINGKAT_R[tk(n) - 1][0].toLowerCase()} selesai, masya Allah.` : ''}` : 'Batas lulus 70%. Dengar lagi ceritanya, lalu ulangi. Soalnya akan berganti.', tombol: ya ? [y ? { t: `Pelajaran ${y}: ${DAFTAR[y - 1][0]}`, ke: `#rihlah-${y}` } : { t: 'Lihat paspor', ke: '#rihlah-paspor' }, { t: 'Lihat paspor', ke: '#rihlah-paspor' }].filter((t, i, a) => !i || t.ke !== a[0].ke) : [{ t: 'Uji lagi', aksi: 'lagi' }, { t: 'Dengar ceritanya', ke: `#rihlah-${n}-cerita` }] }; } }); });
}
const dariBanyak = (P, I, n) => { const Q = []; for (let c = 0; Q.length < n && c < 4; c++) for (const l of acak(P)) { if (Q.length >= n) break; const j = (Q.length + c) % 5; let q; if (j < 2) q = soalKata(l, Math.floor(Math.random() * l.kata.length), ['dengar', 'arab'][j], I.flatMap(y => y.kata)); else { const C = acak(kalimat(l).filter(k => { const z = jumlahKata(k.ar); return z > 2 && z < 7; })); q = j === 2 ? soalSusun(C[0]) : j === 3 ? soalIsi(C[0], P.flatMap(kalimat)) || soalArti(C[0], P.flatMap(kalimat)) : soalArti(C[0], P.flatMap(kalimat)); } if (q && !Q.some(z => z.ar === q.ar)) Q.push(q); } return acak(Q); };
function layarUjiTingkat(t) {
  const [nm] = TINGKAT_R[t - 1]; denganIsi(F, `Uji tingkat ${nm.toLowerCase()}`, '#rihlah', isi(t), I => { const buat = () => acak([...dariBanyak(I, I, 16), ...acak(I).slice(0, 4).map(l => soalTanya(l.soal.at(-1)))]);
    ujian({ fokus: F, hitung: 'percakapan', judul: `Uji tingkat ${nm.toLowerCase()}`, balik: '#rihlah', soal: buat(), buat, tiap, usai({ betul, dari }) { hitungHari('rk', 8); catat(`t${t}`, betul / dari); const ya = betul / dari >= .8; return { besar: `${betul} dari ${dari} jawaban tepat`, teks: ya ? `Tingkat ${nm.toLowerCase()} sudah kuat.${t < 3 ? ` Tingkat ${TINGKAT_R[t][0].toLowerCase()} menunggu Anda.` : ''}` : 'Untuk naik tingkat dengan tenang, usahakan 80%. Kata yang tadi keliru akan muncul di Ulangan pintar.', tombol: [ya && t < 3 ? { t: `Mulai tingkat ${TINGKAT_R[t][0].toLowerCase()}`, ke: `#rihlah-${TINGKAT_R[t][1]}` } : { t: 'Uji lagi', aksi: 'lagi' }, { t: 'Lihat semua pelajaran', ke: '#rihlah' }] }; } }); });
}
function layarCampur() {
  const batas = Math.max(3, ...Array.from({ length: JUMLAH }, (_, i) => Object.keys(nilai(i + 1)).length ? i + 1 : 0));
  denganIsi(F, 'Latihan campuran', '#rihlah', semua(), I => { const buat = () => { const P = I.filter(l => l.no <= batas && (Object.keys(nilai(l.no)).length || l.no <= 3)), U = acak(P.flatMap(l => l.kata.map((_, i) => [l, i])).filter(([l, i]) => S.katarihlah[KID(l, i)] && waktunyaUlang(S.katarihlah[KID(l, i)]))).slice(0, 6).map(([l, i], x) => soalKata(l, i, ['dengar', 'arab', 'baca'][x % 3], P.flatMap(y => y.kata))); return acak([...U, ...dariBanyak(P, P, 15 - U.length)]).filter((q, i, a) => a.findIndex(z => z.ar === q.ar) === i); };
    ujian({ fokus: F, hitung: 'percakapan', judul: 'Latihan campuran', balik: '#rihlah', soal: buat(), buat, tiap, usai: ({ betul, dari }) => { hitungHari('rk', 6); return { besar: `${betul} dari ${dari} jawaban tepat`, teks: 'Soal yang bercampur memang terasa lebih sulit, dan justru itu yang membuatnya melekat.', tombol: [{ t: 'Latihan lagi', aksi: 'lagi' }, { t: 'Kembali', ke: '#rihlah' }] }; } }); });
}

/* ---------- paspor dan album kata ---------- */
function layarPaspor() {
  const j = rihlahLulus(); app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala('Paspor saya', { balik: '#rihlah' })}</div><p class="hasil-besar">${j} cap</p><p class="capaian">${j ? `${JUMLAH - j ? `Tinggal ${JUMLAH - j} lagi.` : 'Perjalanannya lengkap, masya Allah.'}` : 'Masih kosong. Cap pertama menunggu di pelajaran 1.'}</p>${bilahNilai(j / JUMLAH)}</div></header><main class="wadah tumpuk">${KOTA.map(([nm, a, x, y]) => `<section class="lembar-r"><h2>${nm}<span lang="ar" dir="rtl">${a}</span></h2><ul>${Array.from({ length: y - x + 1 }, (_, i) => x + i).map(n => `<li>${lulus(n) ? `<a href="#rihlah-${n}">${cap(n)}</a>` : `<a class="kosong-r" href="#rihlah-${n}"><b>${n}</b><small>${DAFTAR[n - 1][0]}</small></a>`}</li>`).join('')}</ul></section>`).join('')}</main>`; pasangAksi({});
}
function layarAlbum(t = 1) {
  denganIsi(F, 'Album kata', '#rihlah', isi(t), I => {
    let j = 'semua'; const D = I.flatMap(l => l.kata.map(k => [k[0], k[5]])); let b = 0; const G = I.map(l => [l, l.kata.map((k, i) => [k, b++, KID(l, i)])]);
    const daftar = () => G.map(([l, K]) => { const X = K.filter(([k]) => j === 'semua' || k[3] === j); return X.length ? `<section><h2 class="judul-tk">${l.judul}<small>Pelajaran ${l.no}</small></h2><ul class="album-r">${X.map(x => kartuKata(...x)).join('')}</ul></section>` : ''; }).join('');
    app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala('Album kata', { balik: '#rihlah' })}</div><p class="capaian">Setiap kata punya gambar dan bunyinya. Warna tepinya menunjukkan jenis katanya.</p><div class="ruas" role="group" aria-label="Tingkat">${TINGKAT_R.map(([nm], i) => `<a href="#rihlah-kata-${i + 1}" ${i + 1 === t ? 'aria-current="page"' : ''}>${nm}</a>`).join('')}</div><div class="galat" role="alert" hidden></div></div></header><main class="wadah tumpuk"><div class="pil-r" role="group" aria-label="Jenis kata">${[['semua', 'Semua'], ...Object.entries(JENIS)].map(([k, nm]) => `<button type="button" class="j-${k}" data-aksi="jenis" data-v="${k}" aria-pressed="${k === j}">${nm}</button>`).join('')}</div><div class="tumpuk isi-album">${daftar()}</div>${labelBuatan}</main>`;
    pasangAksi({ ...pemutar(D), jenis(el) { j = el.dataset.v; $$('.pil-r button').forEach(e => e.setAttribute('aria-pressed', String(e === el))); $('.isi-album').innerHTML = daftar(); } });
  });
}

export function layarRihlah(a, b = []) {
  const n = +a; if (/^\d+$/.test(a || '') && n >= 1 && n <= JUMLAH) return ({ kata: layarKata, cerita: layarCerita, pola: layarPola, tiru: layarTiru, uji: layarUji }[b[0]] || layarPelajaran)(n);
  if (a === 'uji' && /^[123]$/.test(b[0])) return layarUjiTingkat(+b[0]); if (a === 'campur') return layarCampur(); if (a === 'paspor') return layarPaspor(); if (a === 'kata') return layarAlbum(/^[123]$/.test(b[0]) ? +b[0] : 1); layarUtama();
}
// lembar periksa untuk ustadz dan penutur asli
export const lembarRihlah = async () => (await semua()).map(l => `${l.no}. ${l.judul} (${l.ar})\n\nKata\n${l.kata.map(k => `- ${k[0]} (${k[4]}) = ${k[1]}`).join('\n')}\n\n${[...(l.cerita || []).map(c => `${c[0]}: ${c[2]}\n   ${c[4]}`), ...(l.baca?.[1] || []).map(c => `${c[0]}\n   ${c[2]}`)].join('\n')}\n\n${l.pola.map(([t, k, C]) => `Pola: ${t}. ${k.replace(/<[^>]+>/g, '')}\n${C.map(c => `- ${c[0]} = ${c[2]}`).join('\n')}`).join('\n\n')}\n\nLogat Hijaz\n${l.hijaz.map(h => `- ${h[0]} | ${h[3]} = ${h[6]}`).join('\n')}\n\nAyat ${l.ayat[0]}:${l.ayat[1]}. ${l.ayat[3].replace(/<[^>]+>/g, '')}`).join('\n\n\n');
