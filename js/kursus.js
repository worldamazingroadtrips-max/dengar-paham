// Modul "Saudi Arabic Basic Course": 50 pelajaran dari buku Foreign Service Institute (1975), disusun ulang supaya mudah dibaca dan didengar
import { app, $, $$, S, simpan, ik, acak, esc, kepala, tandaiOpsi, pujian, tuntas, pasangAksi, tanggal } from './alat.js';
import { BAGIAN, DAFTAR } from '../data/kursus/indeks.js';
import { namaSuara, suaraBaris } from '../data/suara.js';
import { ucapkan, siapkanUcapan, berhenti, sedangMain, alamatKursus } from './suara.js';
import { kepalaFokus, panggung, gantiLaju, layarUsai, ombak, bilahNilai, labelBuatan } from './bingkai.js';
import { layarDialog, layarPraktik } from './dialog.js';

const F = 'kursus', JUMLAH = DAFTAR.length, LULUS = .7;
export const NAMA_KURSUS = 'Saudi Arabic Basic Course';
const nilai = n => S.kursus[n] || {};
const catat = (n, o) => { Object.assign(S.kursus[n] = S.kursus[n] || {}, o, { t: tanggal() }); simpan(); };
export const pelajaranSelesai = n => (nilai(n).u || 0) >= LULUS;
export const jumlahSelesai = () => DAFTAR.filter((_, i) => pelajaranSelesai(i + 1)).length;
// pelajaran pertama yang belum selesai
export const pelajaranKini = () => { const i = DAFTAR.findIndex((_, k) => !pelajaranSelesai(k + 1)); return i < 0 ? 0 : i + 1; };
const maju = n => { const r = nilai(n), s = ['d', 'k', 'p', 'c'].filter(x => r[x]).length + (r.r ? 1 : 0); return Math.min(1, (s + (r.u || 0) * 2) / 7); };
export const kartuKursus = () => { const n = pelajaranKini(), j = jumlahSelesai(); return n ? { nama: `Pelajaran ${n}: ${DAFTAR[n - 1][0]}`, ket: j ? `${j} dari ${JUMLAH} pelajaran selesai` : `${JUMLAH} pelajaran, dari sapaan sampai berita`, ke: Object.keys(nilai(n)).length || j ? `#pelajaran-${n}` : '#kursus' } : { nama: 'Semua pelajaran selesai', ket: 'Buka lagi kapan saja untuk mengulang', ke: '#kursus' }; };

/* ---------- mengambil isi: satu berkas untuk sepuluh pelajaran ---------- */
const siap = {};
function berkas(nama) {
  return siap[nama] = siap[nama] || import(`../data/kursus/${nama}.js`).catch(() => import(`../data/kursus/${nama}.js?u=${Date.now()}`)).catch(e => { delete siap[nama]; throw e; });
}
const pelajaran = async n => (await berkas(`bagian-${Math.ceil(n / 10)}`)).PELAJARAN[(n - 1) % 10];
const semuaPelajaran = async () => (await Promise.all(BAGIAN.map((_, b) => berkas(`bagian-${b + 1}`)))).flatMap(m => m.PELAJARAN);
// kepala halaman langsung tampil, isinya menyusul
async function denganIsi(judul, balik, janji, lukis) {
  const alamat = location.hash;
  app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(judul, { balik })}</div></div></header><main class="wadah tumpuk"><p class="ingat">Membuka halaman...</p></main>`; pasangAksi({});
  try { const x = await janji; if (location.hash === alamat) { const fokus = document.activeElement?.tagName === 'H1'; lukis(x); if (fokus) $('h1')?.focus({ preventScroll: true }); } }
  catch (e) { console.error(e); if (location.hash !== alamat) return; $('main').innerHTML = '<p>Halaman ini belum bisa dibuka. Periksa internet, lalu coba lagi.</p><div class="aksi"><button type="button" class="btn" data-aksi="ulang">Coba lagi</button></div>'; pasangAksi({ ulang: () => dispatchEvent(new HashChangeEvent('hashchange')) }); }
}

/* ---------- memutar suara modul ini ---------- */
const bunyi = (teks, suara, selesai) => ucapkan(teks, { suara, selesai, kursus: true });
const siapkan = (daftar, n = 12) => { (async () => { for (const [t, s] of daftar.slice(0, n)) try { await siapkanUcapan(t, s, true); } catch { return; } })(); };
// daftar bunyi pada satu halaman: ketuk satu, atau dengar semuanya berurutan. Tombolnya punya data-b = nomor urut.
function pemutar(daftar) {
  let main = -1, semua = false;
  const nyalakan = i => setTimeout(() => { if (main !== i) return; $$('[data-b]').forEach(e => e.classList.toggle('berbunyi', +e.dataset.b === i)); if (semua) $(`[data-b="${i}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 0);
  const satu = i => { main = i; bunyi(daftar[i][0], daftar[i][1], () => { if (semua && i + 1 < daftar.length) setTimeout(() => { if (semua && main === i) satu(i + 1); }, 450); else semua = false; }); nyalakan(i); };
  siapkan(daftar);
  return { laju: gantiLaju, bunyi(el) { semua = false; satu(+el.dataset.b); }, putar() { if (semua || sedangMain()) { semua = false; berhenti(); } else { semua = true; satu(0); } }, hentikan() { semua = false; } };
}
const penggung = (judul, balik, teksPutar, sub = '', ke = '') => `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(judul, { balik, ke })}</div>${sub ? `<p class="capaian">${sub}</p>` : ''}<div class="kendali"><button type="button" class="putar" data-aksi="putar" aria-label="Putar suara">${ik('putar', 28)}</button><div class="tengah"><span class="kata-putar">${teksPutar}</span></div><button type="button" class="laju" data-aksi="laju" aria-label="Kecepatan suara">${String(S.set.laju).replace('.', ',')}×</button></div><div class="galat" role="alert" hidden></div></div></header>`;
const ar = (t, k = 'ar-biasa') => `<span class="${k}" lang="ar" dir="rtl">${t}</span>`;
const barisBunyi = ([a, l, m], i, k = 'contoh') => `<button type="button" class="${k}" data-aksi="bunyi" data-b="${i}">${ar(a)}<span class="latin">${l}</span><span class="maksud">${m}</span></button>`;

/* ---------- halaman utama: lima rumah tua Jeddah, satu jendela untuk tiap pelajaran ---------- */
const lantai = '<svg class="lantai" viewBox="0 0 320 46" aria-hidden="true"><path d="M142 46V25q0-16 18-16t18 16v21z" fill="var(--kayu)"/><path d="M160 11v35M146 24h28M146 35h28" stroke="#fff" stroke-opacity=".28" stroke-width="1.500" fill="none"/><circle cx="155" cy="31" r="1.800" fill="#F7C45E"/><circle cx="165" cy="31" r="1.800" fill="#F7C45E"/><path d="M40 46V28h54v18zM226 46V28h54v18z" fill="#fff" fill-opacity=".45"/><path d="M36 28l5-11h52l5 11zM222 28l5-11h52l5 11z" fill="var(--kayu)"/><path d="M52 28l3-11h9l-1 11zM74 28v-11h9l3 11zM238 28l3-11h9l-1 11zM260 28v-11h9l3 11z" fill="#fff" fill-opacity=".5"/><path d="M118 13v7M202 13v7" stroke="#8B7550" stroke-width="1.500"/><circle cx="118" cy="23" r="3.500" fill="#F7C45E"/><circle cx="202" cy="23" r="3.500" fill="#F7C45E"/></svg>';
function rumah(b) {
  const kini = pelajaranKini();
  return `<div class="rumah-tua b${b + 1}"><div class="tembok"><ol class="jendela">${DAFTAR.slice(b * 10, b * 10 + 10).map(([judul], i) => { const n = b * 10 + i + 1, m = maju(n), s = pelajaranSelesai(n); return `<li><a href="#pelajaran-${n}" class="${s ? 'nyala' : m ? 'separuh' : ''} ${n === kini ? 'kini' : ''}" style="--n:${Math.round(m * 80)}%" aria-label="Pelajaran ${n}: ${esc(judul)}${s ? ', selesai' : m ? ', sudah dimulai' : ''}"><b>${n}</b></a></li>`; }).join('')}</ol>${lantai}</div></div>`;
}
const barisPelajaran = n => { const [judul, bisa] = DAFTAR[n - 1], m = maju(n), s = pelajaranSelesai(n); return `<li><a href="#pelajaran-${n}"><span class="nomor ${s ? 'nyala' : ''}">${n}</span><span class="nama"><b>${judul}</b><small>${bisa[0].toUpperCase() + bisa.slice(1)}</small></span>${s ? ik('benar', 22) : m ? bilahNilai(m, 'pendek') : ik('lanjut', 20)}</a></li>`; };
export function layarKursus() {
  const n = pelajaranKini(), j = jumlahSelesai(), kini = n ? Math.ceil(n / 10) - 1 : -1;
  app.innerHTML = `${kepalaFokus(F, 'Saudi Arabic <br>Basic Course', 'Arab logat Hijaz, dari sapaan pertama sampai berita.')}
  <main class="wadah tumpuk"><p class="kabar"><b>${j}</b> dari ${JUMLAH} pelajaran selesai. Setiap pelajaran yang lulus uji menyalakan satu jendela.</p>${bilahNilai(j / JUMLAH)}
    <div class="aksi">${n ? `<a class="btn" href="#pelajaran-${n}">${maju(n) || j ? 'Lanjut' : 'Mulai'} pelajaran ${n}: ${DAFTAR[n - 1][0]}</a>` : ''}<a class="btn kedua" href="#pembuka">Cara baca dan bunyi huruf</a></div>
    <a class="zaman-ke" href="#sekarang"><span class="tahun" aria-hidden="true"><span>1975</span><span>kini</span></span><span class="nama"><b>Zaman sekarang</b><small>Kata yang berubah, dan beda Jeddah dengan Riyadh</small></span>${ik('lanjut', 20)}</a>
    ${BAGIAN.map(([nama, ket], b) => `<section class="bagian"><h2>${nama}</h2><p>${ket}.</p>${rumah(b)}<details ${b === Math.max(0, kini) ? 'open' : ''}><summary>Pelajaran ${b * 10 + 1} sampai ${b * 10 + 10}${ik('lanjut', 18)}</summary><div class="rak"><ul>${Array.from({ length: 10 }, (_, i) => barisPelajaran(b * 10 + i + 1)).join('')}</ul></div></details></section>`).join('')}
    <section class="rak"><h2>Lampiran buku</h2><ul>${[['#kamus', 'Kamus', 'Cari dari Indonesia, bacaan Latin, atau Arab'], ['#lampiran-ungkapan', 'Ungkapan sopan', 'Makan, bepergian, pernikahan, duka cita'], ['#lampiran-kata', 'Kosakata khusus', 'Kesehatan, hukum, ekonomi, rumah tangga'], ['#lampiran-isyarat', 'Isyarat tangan', 'Empat belas gerakan dan artinya'], ['#lampiran-nama', 'Nama orang Saudi', 'Cara membaca nama ayah, kakek, dan keluarga']].map(([k, a, c]) => `<li><a class="baris-ke" href="${k}"><span class="nama"><b>${a}</b><small>${c}</small></span>${ik('lanjut', 20)}</a></li>`).join('')}</ul></section>
    <p class="ingat">Disusun dari buku Saudi Arabic Basic Course: Urban Hijazi Dialect karya Margaret K. Omar, Foreign Service Institute, 1975. Harga, aturan, dan beritanya dari tahun itu. Terjemahan, tulisan Arab, dan latihan tambahan dibuat Claude dan belum diperiksa penutur asli. Suaranya suara buatan komputer.</p></main>`;
  pasangAksi({});
}

/* ---------- satu pelajaran: langkah demi langkah ---------- */
const GAMBAR = { percakapan: 'percakapan', kata: 'suara', pola: 'tukar', catatan: 'buku', praktik: 'mikrofon', situasi: 'percakapan', cerita: 'buku', uji: 'bintang' };
function langkah(l) {
  const n = l.no, r = nilai(n), L = [], p = `#pelajaran-${n}-`, hitung = l.kata.reduce((j, k) => j + k.isi.length, 0);
  L.push({ id: 'percakapan', nama: 'Percakapan', ket: `${l.dialog.baris.length} kalimat, dengar sambil membaca`, beres: r.d });
  if (hitung) L.push({ id: 'kata', nama: 'Kata baru', ket: `${hitung} kata dan ungkapan`, beres: r.k });
  L.push({ id: 'pola', nama: 'Pola kalimat', ket: `${l.pola.length} contoh, ${l.ganti.length} latihan ganti kata`, beres: r.p });
  if (l.catatan.length) L.push({ id: 'catatan', nama: 'Penjelasan', ket: [`${l.catatan.length} catatan`, l.sekarang.length && 'zaman sekarang', l.budaya.length && 'kebiasaan orang Saudi'].filter(Boolean).join(', '), beres: r.c });
  l.cerita.forEach((c, i) => L.push({ id: 'cerita', i, nama: `Cerita: ${c.nama}`, ket: 'Simak dulu, lalu jawab pertanyaannya', beres: (r['e' + i] || 0) >= LULUS, n: r['e' + i] }));
  L.push({ id: 'praktik', nama: 'Praktik percakapan', ket: 'Dengar lawan bicara, lalu jawab', beres: (r.r || 0) >= LULUS, n: r.r });
  l.situasi.forEach((s, i) => L.push({ id: 'situasi', i, nama: `Situasi: ${s.nama}`, ket: s.tempat, beres: (r['s' + i] || 0) >= LULUS, n: r['s' + i] }));
  L.push({ id: 'uji', nama: 'Uji pelajaran', ket: r.u ? `Hasil terbaik ${Math.round(r.u * 100)}%` : 'Lulus 70% untuk menyalakan jendelanya', beres: (r.u || 0) >= LULUS, n: r.u });
  for (const x of L) x.ke = p + x.id + (x.i !== undefined ? '-' + x.i : '');
  return L;
}
// tombol di kaki halaman: ke langkah sesudahnya
function sesudah(l, id, i) { const L = langkah(l), k = L.findIndex(x => x.id === id && (x.i === undefined || x.i === i)), y = L[k + 1]; return y || { nama: 'Kembali ke pelajaran', ke: '#pelajaran-' + l.no }; }
const kakiLangkah = (l, id, i) => { const y = sesudah(l, id, i); return `<a class="btn lebar" href="${y.ke}">Lanjut: ${y.nama}</a>`; };
function layarIsi(l) {
  const n = l.no, L = langkah(l), kini = L.find(x => !x.beres), s = pelajaranSelesai(n);
  app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(`Pelajaran ${n}`, { balik: '#kursus', ke: BAGIAN[Math.ceil(n / 10) - 1][0] })}</div><div class="judul-pelajaran"><p class="hasil-besar">${l.judul}</p><span class="jendela-besar b${Math.ceil(n / 10)} ${s ? 'nyala' : ''}" aria-hidden="true"><b>${n}</b></span></div><p class="capaian">Sesudah ini Anda bisa ${l.bisa}.</p></div></header>
  <main class="wadah tumpuk">${kini ? `<a class="utama f-${F}" href="${kini.ke}"><span class="nama"><small>${L.some(x => x.beres) ? 'Lanjutkan' : 'Mulai dari sini'}</small><b>${kini.nama}</b><small>${kini.ket}</small></span><span class="bulat">${ik(kini.id === 'percakapan' ? 'putar' : 'lanjut', 30)}</span></a>` : '<p class="kabar">Semua langkah di pelajaran ini sudah selesai. Barakallahu fiik.</p>'}
    <ol class="tangga">${L.map(x => `<li class="${x.beres ? 'beres' : ''}"><a href="${x.ke}"><span class="bulatan">${ik(x.beres ? 'benar' : GAMBAR[x.id], 22)}</span><span class="nama"><b>${x.nama}</b><small>${x.ket}</small></span>${x.n ? bilahNilai(x.n, 'pendek') : ik('lanjut', 20)}</a></li>`).join('')}</ol>
    <div class="sebelah">${n > 1 ? `<a href="#pelajaran-${n - 1}">${ik('kembali', 20)}<span><small>Pelajaran ${n - 1}</small>${DAFTAR[n - 2][0]}</span></a>` : '<span></span>'}${n < JUMLAH ? `<a href="#pelajaran-${n + 1}"><span><small>Pelajaran ${n + 1}</small>${DAFTAR[n][0]}</span>${ik('lanjut', 20)}</a>` : ''}</div></main>`;
  pasangAksi({});
}
export function layarPelajaran(a, b = []) {
  const n = Math.min(JUMLAH, Math.max(1, +a || 1)), [h, i = 0] = b, balik = h ? `#pelajaran-${n}` : '#kursus';
  const P = { percakapan: l => percakapan(l), kata: layarKata, pola: layarPola, catatan: layarCatatan, praktik: l => praktik(l), situasi: l => percakapan(l, +i), jawab: l => praktik(l, +i), cerita: l => layarCerita(l, +i), tanya: l => layarTanyaCerita(l, +i), uji: layarUji };
  denganIsi(`Pelajaran ${n}`, balik, pelajaran(n), l => (P[h] || layarIsi)(l));
}

/* ---------- percakapan dan praktik: memakai mesin yang sama dengan menu Percakapan ---------- */
const ubah = (l, x, id, judul) => ({ id, judul, tempat: x.tempat || l.tempat, lawan: x.lawan, suara: x.suara, kursus: true, baris: x.baris.map(([siapa, a, latin, arti]) => ({ siapa, ar: a, latin, arti })) });
const bahan = (l, i) => { const x = i === undefined ? l.dialog : l.situasi[i], d = ubah(l, x, `kursus-${l.no}-${i ?? 'd'}`, i === undefined ? l.judul : x.nama); return { t: { id: 'kursus-' + l.no, fokus: F, waktu: 'percakapan', bisa: l.bisa, catatan: '', dialog: [d] }, d, balik: `#pelajaran-${l.no}` }; };
function percakapan(l, i) {
  if (i !== undefined && !l.situasi[i]) return layarIsi(l);
  const x = bahan(l, i), y = sesudah(l, 'percakapan');
  layarDialog('', { ...x, sebelum() { if (i === undefined) catat(l.no, { d: 1 }); }, tombol: i === undefined ? { ke: y.ke, t: `Lanjut: ${y.nama}` } : { ke: `#pelajaran-${l.no}-jawab-${i}`, t: 'Praktik sekarang' }, kedua: i === undefined ? { ke: `#pelajaran-${l.no}-praktik`, t: 'Langsung praktik' } : null });
}
function praktik(l, i) {
  if (i !== undefined && !l.situasi[i]) return layarIsi(l);
  const x = bahan(l, i), k = i === undefined ? 'r' : 's' + i, semua = [l.dialog, ...l.situasi].flatMap(z => ubah(l, z, '', '').baris), y = i === undefined ? sesudah(l, 'praktik') : sesudah(l, 'situasi', i);
  const kalimat = [...l.pola, ...l.ganti.flatMap(g => g.isi.map(v => v.slice(1)))].map(([a, latin, arti]) => ({ ar: a, latin, arti }));
  layarPraktik('', { ...x, dekat: semua, luar: [...kalimat.map(z => ({ ...z, siapa: 'J' })), ...kalimat.map(z => ({ ...z, siapa: 'D' }))],
    nilai(n) { catat(l.no, { [k]: Math.max(nilai(l.no)[k] || 0, n) }); },
    besar: i === undefined ? `Anda bisa ${l.bisa}` : `Situasi "${l.situasi[i].nama}" sudah bisa Anda hadapi`, tombol: [{ t: `Lanjut: ${y.nama}`, ke: y.ke }], pelajari: i === undefined ? `#pelajaran-${l.no}-percakapan` : `#pelajaran-${l.no}-situasi-${i}` });
}

/* ---------- kata baru ---------- */
const polos = t => t.replace(/[\u064B-\u0652\u0670]/g, '');
const lebar = ([a, , m]) => polos(a).length > 15 || m.length > 34;
function kartuKata(kelompok, D) { return kelompok.map(k => `<section class="kelompok"><h2>${k.nama}</h2><div class="kartu-kosa">${k.isi.map(x => barisBunyi(x, D.push([x[0], 'k']) - 1, `kosa ${lebar(x) ? 'lebar' : ''}`)).join('')}</div></section>`).join(''); }
const bukaTutup = '<div class="ruas" role="group" aria-label="Arti kata"><button type="button" data-aksi="arti" data-k="buka" aria-pressed="true">Arti terlihat</button><button type="button" data-aksi="arti" data-k="tutup" aria-pressed="false">Tutup arti, uji diri</button></div>';
const aksiArti = P => ({ ...P, bunyi(el) { el.classList.add('buka'); P.bunyi(el); }, arti(el) { $('.kosakata').dataset.arti = el.dataset.k; $$('.kosa.buka').forEach(e => e.classList.remove('buka')); $$('.ruas button').forEach(b => b.setAttribute('aria-pressed', b === el)); } });
function layarKata(l) {
  const D = [], isi = kartuKata(l.kata, D); catat(l.no, { k: 1 });
  app.innerHTML = `${penggung('Kata baru', `#pelajaran-${l.no}`, 'Dengar semua kata', `Ketuk kartu untuk mendengarnya, lalu tirukan.`, `Pelajaran ${l.no}`)}<main class="wadah tumpuk kosakata" data-arti="buka">${bukaTutup}${isi}<div>${kakiLangkah(l, 'kata')}${labelBuatan}</div></main>`;
  pasangAksi(aksiArti(pemutar(D)));
}

/* ---------- pola kalimat dan ganti kata ---------- */
// kata yang berbeda dari pilihan lain diberi warna
function sorot(teks, semua) { const K = semua.map(t => t.split(' ')); return teks.split(' ').map(w => K.every(k => k.includes(w)) ? w : `<mark>${w}</mark>`).join(' ').replace(/<\/mark> <mark>/g, ' '); }
function layarPola(l) {
  const D = l.pola.map(x => [x[0], 'm']), P = pemutar(D); catat(l.no, { p: 1 });
  const kalimat = (g, i) => { const [, a, la, m] = g.isi[i]; return `${ar(sorot(a, g.isi.map(v => v[1])))}<span class="latin">${sorot(la, g.isi.map(v => v[2]))}</span><span class="maksud">${m}</span>`; };
  app.innerHTML = `${penggung('Pola kalimat', `#pelajaran-${l.no}`, 'Dengar semua contoh', 'Tirukan contohnya, lalu ganti katanya.', `Pelajaran ${l.no}`)}<main class="wadah tumpuk">
    <section><h2>Contoh kalimat</h2><div class="deret-contoh">${l.pola.map((x, i) => barisBunyi(x, i)).join('')}</div></section>
    ${l.ganti.map((g, k) => `<section class="ganti" data-g="${k}"><h2>${g.nama}</h2><button type="button" class="kalimat" data-aksi="ulangi" aria-live="polite">${kalimat(g, 0)}</button><div class="keping" role="group" aria-label="Pilih penggantinya">${g.isi.map((v, i) => `<button type="button" data-aksi="ganti" data-i="${i}" aria-pressed="${i === 0}">${v[0]}</button>`).join('')}</div></section>`).join('')}
    <div>${kakiLangkah(l, 'pola')}${labelBuatan}</div></main>`;
  const ucap = (s, i) => { P.hentikan(); bunyi(l.ganti[s.dataset.g].isi[i][1], 'j'); setTimeout(() => $('.kalimat', s).classList.add('berbunyi'), 0); };
  pasangAksi({ ...P, ganti(el) { const s = el.closest('.ganti'), i = +el.dataset.i; $$('.keping button', s).forEach(b => b.setAttribute('aria-pressed', b === el)); $('.kalimat', s).innerHTML = kalimat(l.ganti[s.dataset.g], i); ucap(s, i); }, ulangi(el) { const s = el.closest('.ganti'); ucap(s, +$('[aria-pressed=true]', s).dataset.i); } });
}

/* ---------- penjelasan dan kebiasaan ---------- */
const tabel = (T, D) => { const n = Math.max(...T.map(r => r.length)); return `<table class="bentuk">${T.map(r => `<tr><th scope="row">${r[0]}</th>${Array.from({ length: n - 1 }, (_, i) => r[i + 1] ? `<td><button type="button" data-aksi="bunyi" data-b="${D.push([r[i + 1][0], 'k']) - 1}">${ar(r[i + 1][0])}<span class="latin">${r[i + 1][1]}</span></button></td>` : '<td></td>').join('')}</tr>`).join('')}</table>`; };
function layarCatatan(l) {
  const D = []; catat(l.no, { c: 1 });
  const contoh = c => c.contoh.length ? `<div class="deret-contoh">${c.contoh.map(x => barisBunyi(x, D.push([x[0], 'k']) - 1)).join('')}</div>` : '';
  const isi = l.catatan.map(c => `<section class="catatan-k"><h2>${c.nama}</h2>${c.teks ? `<p>${c.teks}</p>` : ''}${contoh(c)}${c.tabel.length ? tabel(c.tabel, D) : ''}</section>`).join('') + (l.sekarang.length ? `<section class="zaman"><h2>${ik('jam', 22)}Zaman sekarang</h2>${l.sekarang.map(c => `<h3>${c.nama}</h3><p>${c.teks}</p>${contoh(c)}`).join('')}<a class="tautan" href="#sekarang">Semua yang berubah sejak 1975</a></section>` : '') + l.budaya.map(c => `<section class="budaya"><h2>${c.nama}</h2><p>${c.teks}</p></section>`).join('');
  app.innerHTML = `${D.length ? penggung('Penjelasan', `#pelajaran-${l.no}`, 'Dengar semua contoh', 'Ketuk kata Arab mana saja untuk mendengarnya.', `Pelajaran ${l.no}`) : `<header class="panggung f-${F}"><div class="wadah">${kepala('Penjelasan', { balik: `#pelajaran-${l.no}`, ke: `Pelajaran ${l.no}` })}</div></header>`}<main class="wadah tumpuk">${isi}<div>${kakiLangkah(l, 'catatan')}${D.length ? labelBuatan : ''}</div></main>`;
  pasangAksi(D.length ? pemutar(D) : {});
}

/* ---------- cerita untuk pelajaran ulangan ---------- */
function layarCerita(l, i) {
  const c = l.cerita[i]; if (!c) return layarIsi(l); const D = c.isi.map(x => [x[0], 'm']);
  app.innerHTML = `${penggung(c.nama, `#pelajaran-${l.no}`, 'Dengar ceritanya', 'Simak dua kali tanpa tulisan. Sesudah itu baru buka bacaannya.', `Pelajaran ${l.no}`)}<main class="wadah tumpuk"><div class="ruas" role="group" aria-label="Yang ditampilkan">${[['suara', 'Suara saja'], ['baca', 'Bacaan'], ['arti', 'Bacaan dan arti']].map(([k, t]) => `<button type="button" data-aksi="lihat" data-k="${k}" aria-pressed="${k === 'suara'}">${t}</button>`).join('')}</div>
    <div class="deret-contoh cerita" data-lihat="suara">${c.isi.map((x, k) => barisBunyi(x, k).replace('</button>', ombak(18, k + 3) + '</button>')).join('')}</div><div><a class="btn lebar" href="#pelajaran-${l.no}-tanya-${i}">Jawab pertanyaannya</a>${labelBuatan}</div></main>`;
  pasangAksi({ ...pemutar(D), lihat(el) { $('.cerita').dataset.lihat = el.dataset.k; $$('.ruas button').forEach(b => b.setAttribute('aria-pressed', b === el)); } });
}
function layarTanyaCerita(l, i) {
  const c = l.cerita[i]; if (!c) return layarIsi(l); const y = sesudah(l, 'cerita', i);
  ujian({ judul: c.nama, balik: `#pelajaran-${l.no}-cerita-${i}`, soal: c.tanya.map(([tanya, ...opsi]) => ({ jenis: 'tanya', tanya, opsi, benar: opsi[0] })),
    usai({ betul, dari }) { catat(l.no, { ['e' + i]: Math.max(nilai(l.no)['e' + i] || 0, betul / dari) }); return betul === dari ? { besar: 'Ceritanya Anda pahami', teks: 'Sekarang ceritakan ulang dengan kata Anda sendiri.', tombol: [{ t: `Lanjut: ${y.nama}`, ke: y.ke }] } : { besar: `${betul} dari ${dari} jawaban tepat`, teks: 'Dengarkan ceritanya sekali lagi, lalu jawab lagi.', tombol: [{ t: 'Dengar ceritanya lagi', ke: `#pelajaran-${l.no}-cerita-${i}` }, { t: 'Jawab lagi', aksi: 'lagi' }] }; } });
}

/* ---------- uji: dengar, pilih, susun ---------- */
// kartu susun kata: awalan yang tertulis sebagai dua kata ("fi al-...") tetap satu kartu, bacaan Latin ikut bila jumlahnya cocok
export function kepingKalimat(a, latin) {
  const A = a.split(' ').filter(t => /[\u0621-\u064A]/.test(t)).map(t => t.replace(/[.،؟?!؛:«»"()…]+/g, '')), K = []; let w = '';
  for (const t of latin.split(' ')) { const b = t.replace(/^["(]+|[.,?!:;")…]+$/g, ''); if (!/[a-z]/i.test(b)) continue; if (/^(w|wu|u|wa)$/.test(b)) { w = b + ' '; continue; } K.push(w + b); w = ''; }
  const dua = t => /(^| )(fi[a-z]*|rah)-/.test(t) || /'abdallah$/.test(t) ? 2 : 1;
  if (K.reduce((j, t) => j + dua(t), 0) !== A.length) return A.map(t => ({ a: t, l: '' }));
  let i = 0; return K.map(t => { const n = dua(t), x = A.slice(i, i + n).join(' '); i += n; return { a: x, l: t }; });
}
const beda = (x, daftar, n, sama) => { const h = []; for (const y of acak(daftar)) { if (h.length === n) break; if (y.arti !== x.arti && y.ar !== x.ar && !h.some(z => z.arti === y.arti || z.ar === y.ar) && (!sama || sama(y))) h.push(y); } return h; };
export function soalPelajaran(daftar, jumlah = 10) {
  const kata = [], kalimat = [];
  for (const l of daftar) {
    for (const k of l.kata) for (const [a, latin, arti] of k.isi) kata.push({ ar: a, latin, arti, s: 'k', k: k.nama + l.no });
    for (const [a, latin, arti] of l.pola) kalimat.push({ ar: a, latin, arti, s: 'm' });
    for (const g of l.ganti) for (const [, a, latin, arti] of g.isi) kalimat.push({ ar: a, latin, arti, s: 'j' });
    for (const x of [l.dialog, ...l.situasi]) for (const [siapa, a, latin, arti] of x.baris) if (arti.length > 12) kalimat.push({ ar: a, latin, arti, s: siapa === 'J' ? 'j' : x.suara[siapa] });
  }
  const soal = [], pakai = new Set(), ambil = (dari, n, buat, saring = () => true) => { let k = 0; for (const x of acak(dari)) { if (k === n) break; if (pakai.has(x.arti) || !saring(x)) continue; const q = buat(x); if (!q) continue; pakai.add(x.arti); soal.push(q); k++; } };
  const nKata = Math.round(jumlah * .4), nSusun = Math.round(jumlah * .2), nPilih = Math.round(jumlah * .15);
  const dengar = (sumber, tanya) => x => { const lain = [...beda(x, sumber.filter(y => y.k && y.k === x.k), 1), ...beda(x, sumber, 4)].filter((y, i, a) => a.findIndex(z => z.arti === y.arti) === i).slice(0, 2); return lain.length === 2 && { jenis: 'dengar', ...x, tanya, opsi: [x.arti, ...lain.map(y => y.arti)], benar: x.arti }; };
  ambil(kata, nKata, dengar(kata, 'Apa artinya?'));
  ambil(kalimat, nSusun, x => { const K = kepingKalimat(x.ar, x.latin); return K.length >= 3 && K.length <= 6 && new Set(K.map(k => k.a)).size === K.length && { jenis: 'susun', ...x, keping: K }; }, x => !/[.?!؟] \S/.test(x.ar) && !x.ar.includes('...'));
  ambil(kalimat, nPilih, x => { const lain = beda(x, kalimat, 2, y => Math.abs(y.ar.length - x.ar.length) < 22); return lain.length === 2 && { jenis: 'pilih', ...x, opsi: [x, ...lain], benar: x }; }, x => x.ar.length < 70);
  ambil(kalimat, jumlah - soal.length, dengar(kalimat, 'Apa maksudnya?'));
  return acak(soal);
}
function layarUji(l) {
  const n = l.no, buka = L => ujian({ judul: `Uji pelajaran ${n}`, balik: `#pelajaran-${n}`, soal: soalPelajaran(L, L.length > 1 ? 15 : 10), buat: () => soalPelajaran(L, L.length > 1 ? 15 : 10),
    usai({ betul, dari }) {
      const h = betul / dari, dulu = pelajaranSelesai(n); catat(n, { u: Math.max(nilai(n).u || 0, h) }); const lulus = h >= LULUS;
      return { gambar: lulus ? `<div class="hadiah" aria-hidden="true"><span class="jendela-besar b${Math.ceil(n / 10)} nyala ${dulu ? '' : 'baru'}"><b>${n}</b></span></div>` : '', besar: lulus ? dulu ? `${betul} dari ${dari} benar` : `Jendela ${n} menyala` : `${betul} dari ${dari} benar`, teks: lulus ? `${betul} dari ${dari} jawaban tepat. ${n < JUMLAH ? `Berikutnya: ${DAFTAR[n][0]}` : 'Lima puluh pelajaran selesai. Alhamdulillah.'}` : 'Batas lulus 70%. Dengarkan lagi kata dan percakapannya, lalu coba lagi.',
        tombol: lulus ? [n < JUMLAH ? { t: `Pelajaran ${n + 1}`, ke: `#pelajaran-${n + 1}` } : { t: 'Lihat semua rumah', ke: '#kursus' }, { t: 'Uji lagi', aksi: 'lagi' }] : [{ t: 'Uji lagi', aksi: 'lagi' }, { t: 'Ulang kata baru', ke: `#pelajaran-${n}-kata` }] };
    } });
  if (n % 10) return buka([l]);
  berkas(`bagian-${n / 10}`).then(m => { if (location.hash === `#pelajaran-${n}-uji`) buka(m.PELAJARAN); });
}
// soal: dengar (pilih arti), pilih (kalimat Arab), susun (urutkan kata), pasangan (dua bunyi mirip), tanya (tanpa suara)
function ujian({ judul, balik, soal, usai, buat }) {
  let ke = 0, q = null, betul = 0, beres = false, susun = [], kartu = [], salah = false;
  const suara = () => { if (q.ar) bunyi(q.ar, q.s); };
  siapkan(soal.filter(x => x.ar).map(x => [x.ar, x.s]), 15);
  app.innerHTML = panggung(F, '', '<span class="kata-putar"></span>');
  const putar = teks => { $('.kendali').hidden = !teks; $('.kata-putar').textContent = teks || ''; };
  function tampil() {
    q = soal[ke]; beres = false; salah = false; susun = [];
    $('.kepala').innerHTML = kepala(judul, { balik, ke: `${ke + 1} dari ${soal.length}`, langkah: ke, dari: soal.length });
    if (q.jenis === 'susun') { do kartu = acak(q.keping.map((k, i) => ({ ...k, i }))); while (kartu.every((k, i) => k.i === i)); berhenti(); putar(''); return gambarSusun(); }
    q.acak = acak(q.opsi);
    if (q.jenis === 'dengar') { putar('Dengar lagi'); $('.pentas').innerHTML = ombak(26, ke + 3); $('.isi').innerHTML = `<h2>${q.tanya}</h2>${pilihan(q.acak.map(o => `<span>${o}</span>`))}`; suara(); }
    else if (q.jenis === 'pasangan') { putar('Dengar lagi'); $('.pentas').innerHTML = ombak(26, ke + 3); $('.isi').innerHTML = `<h2>Mana yang Anda dengar?</h2><p>${q.ket}</p>${pilihan(q.acak.map(o => `${ar(o[0])}<small>${o[1]}, ${o[2]}</small>`), 'opsi-arab')}`; suara(); }
    else if (q.jenis === 'pilih') { berhenti(); putar(''); $('.pentas').innerHTML = `<p class="giliran"><span>Bahasa Arabnya</span>${q.arti}</p>`; $('.isi').innerHTML = `<h2>Kalimat mana yang tepat?</h2>${pilihan(q.acak.map(o => `${ar(o.ar)}<small>${o.latin}</small>`), 'opsi-arab')}`; }
    else { berhenti(); putar(''); $('.pentas').innerHTML = `<p class="giliran">${q.tanya}</p>`; $('.isi').innerHTML = `<h2 class="tersembunyi">Pilih jawabannya</h2>${pilihan(q.acak.map(o => `<span>${o}</span>`))}`; }
  }
  const pilihan = (isi, kelas = '') => `<div class="opsi">${isi.map((o, i) => `<button type="button" class="${kelas}" data-aksi="jawab" data-x="${i}">${o}</button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
  function gambarSusun() {
    $('.pentas').innerHTML = `<p class="giliran"><span>Susun kalimatnya</span>${q.arti}</p><div class="susunan" lang="ar" dir="rtl">${q.keping.map((_, i) => susun[i] ? `<button type="button" data-aksi="lepas" data-i="${i}">${susun[i].a}</button>` : '<i></i>').join('')}</div>`;
    $('.isi').innerHTML = `<h2>Ketuk kata sesuai urutannya</h2><p>Mulai dari kanan. Ketuk kata di atas untuk mengembalikannya.</p><div class="kartu-kata" lang="ar" dir="rtl">${kartu.map((k, i) => `<button type="button" data-aksi="ambil" data-i="${i}" ${susun.includes(k) ? 'disabled' : ''}>${k.a}${k.l ? `<small lang="id" dir="ltr">${k.l}</small>` : ''}</button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
  }
  const lanjut = () => `<button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < soal.length ? 'Lanjut' : 'Lihat hasil'}</button>`;
  function selesai(tepat) {
    if (beres) return; beres = true; if (tepat) betul++;
    if (q.ar) { putar('Dengar lagi'); $('.pentas').innerHTML = `<p class="besar ${polos(q.ar).length > 34 ? 'panjang' : ''}" lang="ar" dir="rtl">${q.ar}</p><p class="latin">${q.latin}</p>`; }
    $('.balasan').innerHTML = `<p class="umpan ${tepat ? 'ya' : 'tidak'}">${tepat ? pujian() : 'Belum tepat.'} <span>${q.arti || (tepat ? '' : `Jawabannya: ${q.benar}`)}</span></p>${lanjut()}`;
    if (q.ar && (q.jenis === 'susun' || q.jenis === 'pilih' || !tepat)) suara(); scrollTo({ top: 0, behavior: 'smooth' });
  }
  function akhir() {
    berhenti(); const pohon = tuntas('percakapan'), u = usai({ betul, dari: soal.length }), lagi = () => ujian({ judul, balik, soal: buat ? buat() : acak(soal), usai, buat });
    app.innerHTML = layarUsai({ fokus: F, judul, balik, pohon, ...u }); if (u.gambar) $('.usai .kepala').insertAdjacentHTML('afterend', u.gambar); pasangAksi({ lagi }); scrollTo(0, 0);
  }
  pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : suara(); },
    jawab(el) { if (beres) return; const x = +el.dataset.x, tepat = q.acak[x] === q.benar; tandaiOpsi(q.acak.indexOf(q.benar), x); selesai(tepat); },
    ambil(el) { if (beres) return; const i = q.keping.findIndex((_, j) => !susun[j]); susun[i] = kartu[el.dataset.i]; gambarSusun(); if (susun.filter(Boolean).length < q.keping.length) return;
      if (susun.every((k, j) => k.a === q.keping[j].a)) { $('.isi .kartu-kata').remove(); $$('.isi>h2,.isi>p').forEach(e => e.remove()); selesai(!salah); } else { salah = true; $$('.susunan button').forEach((b, j) => b.classList.toggle('salah', susun[j].a !== q.keping[j].a)); $('.balasan').innerHTML = `<p class="umpan tidak">Urutannya belum tepat.<span>Ketuk kata yang bertanda untuk mengembalikannya.</span></p><button type="button" class="btn kedua" data-aksi="menyerah">Lihat jawabannya</button>`; } },
    lepas(el) { if (beres) return; delete susun[el.dataset.i]; gambarSusun(); }, menyerah() { $('.isi .kartu-kata').remove(); $$('.isi>h2,.isi>p').forEach(e => e.remove()); selesai(false); },
    lanjut() { ke++; ke < soal.length ? (tampil(), scrollTo(0, 0)) : akhir(); } });
  tampil();
}

/* ---------- pembuka: cara baca dan bunyi huruf ---------- */
export function layarPembuka() {
  denganIsi('Cara baca dan bunyi huruf', '#kursus', berkas('pembuka'), ({ PEMBUKA }) => {
    const D = [], isi = PEMBUKA.map(g => g.jenis === 'tentang' ? `<section><h2>${g.nama}</h2>${g.teks.map(t => `<p class="alinea">${t}</p>`).join('')}</section>`
      : g.jenis === 'ubah' ? `<section><h2>${g.nama}</h2><ul class="huruf">${g.isi.map(([h, ket, a, la, m]) => `<li><span class="satu-huruf" lang="ar">${h}</span><span class="nama">${ket}</span><button type="button" data-aksi="bunyi" data-b="${D.push([a, 'k']) - 1}">${ar(a)}<small>${la}, ${m}</small></button></li>`).join('')}</ul></section>`
      : `<section class="pasangan"><h2>${g.nama}</h2><p>${g.ket}</p>${g.isi.map(P => `<div class="sepasang">${P.map(([a, la, m]) => `<button type="button" data-aksi="bunyi" data-b="${D.push([a, 'k']) - 1}">${ar(a)}<span class="latin">${la}</span><small>${m}</small></button>`).join('')}</div>`).join('')}</section>`).join('');
    app.innerHTML = `${penggung('Cara baca dan bunyi huruf', '#kursus', 'Dengar semua contoh', 'Sekali baca cukup. Yang penting telinga Anda bisa membedakan bunyinya.')}<main class="wadah tumpuk">${isi}<div><a class="btn lebar" href="#telinga">Uji telinga saya</a>${labelBuatan}</div></main>`;
    pasangAksi(pemutar(D));
  });
}
export function layarTelinga() {
  denganIsi('Uji telinga', '#pembuka', berkas('pembuka'), ({ PEMBUKA }) => {
    const semua = PEMBUKA.filter(g => g.jenis === 'pasangan').flatMap(g => g.isi.map(P => ({ g, P }))), buat = () => acak(semua).slice(0, 10).map(({ g, P }) => { const x = P[Math.floor(Math.random() * 2)]; return { jenis: 'pasangan', ket: g.nama, ar: x[0], latin: x[1], arti: x[2], s: 'k', opsi: P, benar: x }; });
    ujian({ judul: 'Uji telinga', balik: '#pembuka', soal: buat(), buat, usai({ betul, dari }) { const h = betul / dari; catat('telinga', { u: Math.max(nilai('telinga').u || 0, h) }); return { besar: `${betul} dari ${dari} bunyi terdengar tepat`, teks: h >= .8 ? 'Telinga Anda sudah siap. Mulai pelajarannya.' : 'Bunyi yang mirip memang butuh waktu. Ulangi beberapa hari lagi, sambil jalan terus ke pelajaran.', tombol: [{ t: 'Uji lagi', aksi: 'lagi' }, { t: 'Ke pelajaran', ke: '#kursus' }] }; } });
  });
}

/* ---------- zaman sekarang: yang berubah sejak 1975, dan beda Jeddah dengan Riyadh ---------- */
const banding = (g, D) => `<table class="bentuk banding ${g.jenis === 'dua' ? 'dulu' : ''}"><thead><tr><td></td>${g.kepala.map(k => `<th scope="col">${k}</th>`).join('')}</tr></thead><tbody>${g.isi.map(([arti, x, y]) => `<tr><th scope="row">${arti}</th>${[x, y].map(([a, la]) => `<td><button type="button" data-aksi="bunyi" data-b="${D.push([a, 'k']) - 1}">${ar(a)}<span class="latin">${la}</span></button></td>`).join('')}</tr>`).join('')}</tbody></table>`;
export function layarSekarang(a) {
  if (a === 'uji') return ujiSekarang();
  denganIsi('Zaman sekarang', '#kursus', berkas('sekarang'), ({ SEKARANG }) => {
    const D = [], kalimat = (isi, s) => `<div class="deret-contoh">${isi.map(x => barisBunyi(x, D.push([x[0], s]) - 1)).join('')}</div>`, akhirKota = SEKARANG.filter(g => g.jenis === 'kota').pop();
    const dua = g => `<section><h2>${g.nama}</h2><p>${g.ket}</p>${banding(g, D)}${g === akhirKota ? '<div class="aksi"><a class="btn" href="#sekarang-uji">Latihan: Jeddah atau Riyadh?</a></div>' : ''}</section>`;
    const rupa = { dua, kota: dua, daftar: g => kartuKata([g], D),
      teks: g => `<section class="catatan-k"><h2>${g.nama}</h2>${g.teks.map(t => `<p class="alinea">${t}</p>`).join('')}</section>`,
      kalimat: g => `<section class="catatan-k"><h2>${g.nama}</h2>${kalimat(g.isi, 'k')}</section>`,
      pekerja: g => `<section class="catatan-k"><h2>${g.nama}</h2><p>${g.teks}</p>${kalimat(g.isi, 'm')}</section>`,
      sumber: g => `<section><h2>${g.nama}</h2><ul class="sumber-daftar">${g.isi.map(([n, k, u]) => `<li><b><a class="tautan" href="${u}" target="_blank" rel="noopener">${n}</a></b>${k}</li>`).join('')}</ul><p class="ingat">Pengelompokannya disusun Claude dan belum diperiksa penutur asli.</p></section>` };
    const isi = SEKARANG.map(g => rupa[g.jenis](g)).join('');
    app.innerHTML = `${penggung('Zaman sekarang', '#kursus', 'Dengar semua contoh', 'Yang berubah sejak buku ini ditulis tahun 1975, dan beda Jeddah dengan Riyadh.')}<main class="wadah tumpuk">${isi}${labelBuatan}</main>`;
    pasangAksi(pemutar(D));
  });
}
function ujiSekarang() {
  denganIsi('Jeddah atau Riyadh?', '#sekarang', berkas('sekarang'), ({ SEKARANG }) => {
    const K = SEKARANG.filter(g => g.jenis === 'kota'), kota = K[0].kepala, B = K.flatMap(g => g.isi), kata = SEKARANG.filter(g => g.jenis === 'daftar').flatMap(g => g.isi).map(([a, la, m]) => [m, [a, la]]);
    const arti = (r, semua, i) => ({ jenis: 'dengar', ar: r[i][0], latin: r[i][1], arti: r[0], s: 'k', tanya: 'Apa artinya?', opsi: [r[0], ...acak(semua.filter(x => x[0] !== r[0])).slice(0, 2).map(x => x[0])], benar: r[0] });
    const buat = () => { const R = acak(B.filter(r => !r[3])).slice(0, 6), lain = acak(B.filter(r => !R.includes(r))), k = acak([0, 0, 0, 1, 1, 1]);
      return acak([...R.map((r, i) => ({ jenis: 'dengar', ar: r[k[i] + 1][0], latin: r[k[i] + 1][1], arti: `${kota[k[i]]}, artinya: ${r[0]}`, s: 'k', tanya: 'Logat kota mana yang Anda dengar?', opsi: kota, benar: kota[k[i]] })), ...lain.slice(0, 3).map(r => arti(r, B, 2)), ...acak(kata).slice(0, 3).map(r => arti(r, kata, 1))]); };
    ujian({ judul: 'Jeddah atau Riyadh?', balik: '#sekarang', soal: buat(), buat, usai({ betul, dari }) { const h = betul / dari; catat('sekarang', { u: Math.max(nilai('sekarang').u || 0, h) }); return { besar: `${betul} dari ${dari} jawaban tepat`, teks: h >= LULUS ? 'Telinga Anda sudah bisa membedakan dua logat.' : 'Dengarkan lagi tabelnya, lalu ulangi. Ciri paling mudah: feen dari Jeddah, ween dari Riyadh.', tombol: [{ t: 'Uji lagi', aksi: 'lagi' }, { t: 'Ke pelajaran', ke: '#kursus' }] }; } });
  });
}

/* ---------- lampiran dan kamus ---------- */
export function layarLampiran(a) {
  const J = { kata: 'Kosakata khusus', ungkapan: 'Ungkapan sopan', isyarat: 'Isyarat tangan', nama: 'Nama orang Saudi' }, k = J[a] ? a : 'ungkapan';
  denganIsi(J[k], '#kursus', berkas('lampiran'), ({ LAMPIRAN: L }) => {
    const D = [], baris = (g, s) => g.map(x => `<section><h2>${x.nama}</h2><div class="deret-contoh">${x.isi.map(y => barisBunyi(y, D.push([y[0], s]) - 1)).join('')}</div></section>`).join('');
    if (k === 'isyarat') { app.innerHTML = `<header class="panggung f-${F}"><div class="wadah">${kepala(J[k], { balik: '#kursus' })}<p class="capaian">Orang Saudi sering menjawab dengan gerakan saja. Kenali artinya supaya tidak salah paham.</p></div></header><main class="wadah tumpuk"><ol class="isyarat">${L.isyarat.map(([g, m]) => `<li><b>${m}</b><span>${g}</span></li>`).join('')}</ol><p class="ingat">Gerakan ini dicatat di wilayah Hijaz pada tahun 1970-an. Yang sama dengan kebiasaan umum tidak dimasukkan.</p></main>`; pasangAksi({}); return; }
    const isi = k === 'kata' ? kartuKata(L.kata, D) : k === 'nama' ? L.nama.map(c => `<section class="catatan-k"><h2>${c.nama}</h2><p>${c.teks}</p>${c.contoh.length ? `<div class="deret-contoh">${c.contoh.map(x => barisBunyi(x, D.push([x[0], 'k']) - 1)).join('')}</div>` : ''}</section>`).join('') + kartuKata(L.orang, D) : baris(L.ungkapan, 'm') + `<p class="tips">${L.tanpa.teks}</p>`;
    app.innerHTML = `${penggung(J[k], '#kursus', 'Dengar semua', { kata: 'Kata menurut bidang, untuk dibuka saat perlu.', ungkapan: 'Untuk hampir setiap keadaan ada ucapannya, dan ada balasannya.', nama: 'Dari namanya saja, Anda bisa menebak ayah dan asal keluarganya.' }[k])}<main class="wadah tumpuk kosakata" data-arti="buka">${k === 'kata' ? bukaTutup : ''}${isi}<div>${labelBuatan}</div></main>`;
    const P = pemutar(D); pasangAksi(k === 'kata' ? aksiArti(P) : P);
  });
}
const cocok = t => polos(t).toLowerCase().replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/['’‘`-]/g, '').replace(/(aa|ii|uu|ee|oo)/g, x => x[0]).replace(/\s+/g, ' ').trim();
let kamus = null;
async function susunKamus() {
  if (kamus) return kamus; const [P, { LAMPIRAN: L }, { SEKARANG: Z }] = await Promise.all([semuaPelajaran(), berkas('lampiran'), berkas('sekarang')]), ada = new Set(), K = [];
  const tambah = ([a, la, m], dari) => { const k = a + m; if (ada.has(k)) return; ada.add(k); K.push({ a, la, m, dari, c: [cocok(m), cocok(la), cocok(a)] }); };
  for (const l of P) for (const g of l.kata) for (const x of g.isi) tambah(x, l.no); for (const g of L.kata) for (const x of g.isi) tambah(x, 0);
  for (const g of Z) if (g.jenis === 'daftar') for (const x of g.isi) tambah(x, 'kini'); else if (g.kepala) for (const [m, , [a, la]] of g.isi) if (!a.includes(' ')) tambah([a, la, g.jenis === 'kota' ? `${m} (Riyadh)` : m], 'kini');
  return kamus = K.sort((x, y) => x.m.localeCompare(y.m, 'id'));
}
let cari = '';
export function layarKamus() {
  denganIsi('Kamus', '#kursus', susunKamus(), K => {
    let hasil = [], tampak = 40;
    app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala('Kamus', { balik: '#kursus', ke: `${K.length} kata` })}</div><form class="cari-kata" role="search"><label for="cari">Cari kata</label><input id="cari" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="pasar, suug, atau سوق" value="${esc(cari)}"></form><div class="galat" role="alert" hidden></div></div></header><main class="wadah tumpuk"><p class="kabar" aria-live="polite"></p><div class="deret-contoh hasil-kata"></div></main>`;
    const gambar = () => {
      const q = cocok(cari); hasil = !q ? K : K.map(x => [x, Math.min(...x.c.map(t => t.split(/[,،] ?/).includes(q) ? 0 : t.split(/[ ,،]+/).includes(q) ? 1 : t.startsWith(q) ? 2 : t.includes(q) ? 3 : 9))]).filter(x => x[1] < 9).sort((x, y) => x[1] - y[1]).map(x => x[0]);
      $('.kabar').textContent = !q ? 'Ketuk kata untuk mendengarnya.' : hasil.length ? `${hasil.length} kata ditemukan.` : 'Belum ada di kamus buku ini. Coba kata lain yang mirip.';
      $('.hasil-kata').innerHTML = hasil.slice(0, tampak).map((x, i) => `<div class="satu-kata">${barisBunyi([x.a, x.la, x.m], i)}${x.dari === 'kini' ? '<a href="#sekarang">Zaman sekarang</a>' : x.dari ? `<a href="#pelajaran-${x.dari}">Pelajaran ${x.dari}</a>` : '<a href="#lampiran-kata">Lampiran</a>'}</div>`).join('') + (hasil.length > tampak ? '<button type="button" class="btn kedua lebar" data-aksi="lagi">Tampilkan lagi</button>' : '');
    };
    $('#cari').oninput = e => { cari = e.target.value; tampak = 40; gambar(); }; $('.cari-kata').onsubmit = e => { e.preventDefault(); $('#cari').blur(); };
    pasangAksi({ bunyi(el) { const x = hasil[el.dataset.b]; bunyi(x.a, 'k'); setTimeout(() => el.classList.add('berbunyi'), 0); }, lagi() { tampak += 60; gambar(); } });
    gambar();
  });
}

/* ---------- semua berkas suara modul ini, untuk disimpan di HP ---------- */
export async function suaraKursus() {
  const [P, { PEMBUKA }, { LAMPIRAN: L }, { SEKARANG }] = await Promise.all([semuaPelajaran(), berkas('pembuka'), berkas('lampiran'), berkas('sekarang')]), N = new Set(), t = (s, a) => N.add(namaSuara(s, a));
  for (const l of P) {
    for (const x of [l.dialog, ...l.situasi]) for (const [siapa, a] of x.baris) t(suaraBaris(x, { siapa }), a);
    for (const k of l.kata) for (const [a] of k.isi) t('k', a); for (const [a] of l.pola) t('m', a); for (const g of l.ganti) for (const [, a] of g.isi) t('j', a);
    for (const c of l.catatan) { for (const [a] of c.contoh) t('k', a); for (const [, ...r] of c.tabel) for (const x of r) t('k', x[0]); } for (const c of l.sekarang) for (const [a] of c.contoh) t('k', a); for (const c of l.cerita) for (const [a] of c.isi) t('m', a);
  }
  for (const g of PEMBUKA) if (g.jenis === 'ubah') for (const x of g.isi) t('k', x[2]); else if (g.jenis === 'pasangan') for (const [x, y] of g.isi) { t('k', x[0]); t('k', y[0]); }
  for (const g of [...L.kata, ...L.orang]) for (const [a] of g.isi) t('k', a); for (const g of L.ungkapan) for (const [a] of g.isi) t('m', a); for (const c of L.nama) for (const [a] of c.contoh) t('k', a);
  for (const g of SEKARANG) if (g.kepala) for (const [, x, y] of g.isi) { t('k', x[0]); t('k', y[0]); } else if (['daftar', 'kalimat', 'pekerja'].includes(g.jenis)) for (const [a] of g.isi) t(g.jenis === 'pekerja' ? 'm' : 'k', a);
  return [...N].map(alamatKursus);
}
// naskah lengkap untuk dikirim ke pemeriksa
export async function lembarKursus() {
  const t = r => `${r[0]} (${r[1]}) = ${r[2]}`, polosHtml = x => x.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
  return (await semuaPelajaran()).map(l => `PELAJARAN ${l.no}: ${l.judul.toUpperCase()}\n\n` + [l.dialog, ...l.situasi].map(x => `${x.nama || 'Percakapan'}\n` + x.baris.map(([s, ...r]) => `${s === 'J' ? 'Anda' : x.lawan[s]}: ${t(r)}`).join('\n')).join('\n\n') + `\n\nKata\n${l.kata.flatMap(k => k.isi).map(t).join('\n')}\n\nKalimat\n${[...l.pola, ...l.ganti.flatMap(g => g.isi.map(v => v.slice(1))), ...l.cerita.flatMap(c => c.isi)].map(t).join('\n')}${l.sekarang.length ? `\n\nZaman sekarang\n${l.sekarang.map(c => `${polosHtml(c.nama)}: ${polosHtml(c.teks)}\n${c.contoh.map(t).join('\n')}`).join('\n')}` : ''}`).join('\n\n\n')
    + '\n\n\nZAMAN SEKARANG\n\n' + (await berkas('sekarang')).SEKARANG.filter(g => g.isi && g.jenis !== 'sumber').map(g => `${polosHtml(g.nama)}\n${g.kepala ? g.isi.map(([m, x, y]) => `${m}: ${g.kepala[0]} ${x[0]} (${x[1]}), ${g.kepala[1]} ${y[0]} (${y[1]})`).join('\n') : g.isi.map(t).join('\n')}`).join('\n\n');
}
