// Jelajahi hadis Kutubus Sittah yang ada di HadeethEnc.com: menurut tema, menurut kitab, dan pencarian. Juga halaman Mengenal Kutubus Sittah.
import { app, $, $$, S, ik, esc, kepala, pasangAksi, pergi, bagikanTeks } from './alat.js';
import { KITAB, rujukan, singkat, kartuRujukan, isiPenjelasan, teksBagikan } from './hadits.js';
import { ambilHadis, cariHadis } from './hadits-sumber.js';
import { ujian } from './latihan.js';
import { TEMA, INDEKS } from '../data/hadis/indeks.js';
import { DAFTAR } from '../data/hadis/daftar.js';

const DERAJAT = { s: 'Sahih', h: 'Hasan', sl: 'Sahih lighairihi', hl: 'Hasan lighairihi', d: 'Dha\'if', x: 'Ada keterangan' };
const SEMUA = INDEKS.split('\n').map(b => { const [id, di, s, t] = b.split(';'); return { id: +id, di, s, t: t ? t.split(',').map(Number) : [] }; }), NO = new Map(SEMUA.map(h => [h.id, h]));
const NAMA_TEMA = TEMA.flatMap(([, l]) => l), ARBAIN = new Map(DAFTAR.map(h => [h[3], h[0]])), ribu = n => n.toLocaleString('id-ID');
const jumlahTema = NAMA_TEMA.map((_, i) => SEMUA.filter(h => h.t.includes(i)).length), jumlahKitab = Object.fromEntries(Object.keys(KITAB).map(k => [k, SEMUA.filter(h => h.di.includes(k)).length]));
const T = (u, t) => `<a class="tautan" href="${u}" target="_blank" rel="noopener">${t}</a>`, SUMBER = `<p class="ingat">Teks, terjemah, dan derajat dari ${T('https://hadeethenc.com/id/home', 'HadeethEnc.com')}, diambil saat dibuka lalu tersimpan di HP ini. Nomor kitab hanya ditampilkan bila cocok dengan teks kitabnya. Pengelompokan temanya mengikuti HadeethEnc, diringkas.</p>`;
let asalDaftar = '#hadis-jelajah';
// Makkah dan Madinah: dipilih dari hadis tentang haji, umrah, dan kedua kota itu
const KOTA_SUCI = [65090, 3443, 10603, 6381, 4535, 3024, 3026, 3309, 3025, 4300, 8288, 3034, 2758];

export function layarJelajah(a, b) {
  if (a === 'kitab') return b[0] === 'uji' ? ujiKitab() : layarKitab();
  if (a === 'lihat') return layarLihat(+b[0]);
  if (a === 'cari') return layarCari(decodeURIComponent(location.hash.slice(12)));
  if (a === 'tema' && b[0] === 'kota') return layarDaftar('Makkah dan Madinah', KOTA_SUCI.map(i => NO.get(i)).filter(Boolean), 'Untuk bekal umrah: salat di Masjid Nabawi, Quba, talbiyah, dan tawaf.');
  if (a === 'tema' && NAMA_TEMA[+b[0]]) return layarDaftar(NAMA_TEMA[+b[0]], SEMUA.filter(h => h.t.includes(+b[0])));
  if (a === 'daftar' && KITAB[b[0]]) { const k = b[0], nomor = h => +(rujukan(h.di).find(r => r.k === k).no[0] || 1e6); return layarDaftar(KITAB[k][0], SEMUA.filter(h => h.di.includes(k)).sort((x, y) => nomor(x) - nomor(y)), 'DTNI'.includes(k) ? 'Kitab Sunan memuat hadis sahih, hasan, dan sebagian dha\'if. Lihat derajatnya satu per satu.' : ''); }
  layarUtama();
}
const kotakCari = (nilai = '') => `<form class="cari-hadis" role="search"><label for="cari-hadis" class="tersembunyi">Cari hadis dalam bahasa Indonesia</label><div><input id="cari-hadis" type="search" autocomplete="off" enterkeyhint="search" placeholder="Misalnya sabar atau umrah" value="${esc(nilai)}"><button class="btn">Cari</button></div></form>`;
const pasangCari = () => { $('.cari-hadis').onsubmit = e => { e.preventDefault(); const q = $('#cari-hadis').value.trim(); if (q.length > 1) pergi(`#hadis-cari-${encodeURIComponent(q)}`); }; };
const kepalaJelajah = (judul, balik, ke = '', sub = '') => `<header class="panggung f-hadits"><div class="wadah"><div class="kepala">${kepala(judul, { balik, ke })}</div>${sub ? `<p class="capaian">${sub}</p>` : ''}`;

function layarUtama() {
  asalDaftar = '#hadis-jelajah';
  app.innerHTML = `${kepalaJelajah('Jelajahi hadis', '#hadits', '', `${ribu(SEMUA.length)} hadis dari enam kitab, dengan terjemah dan penjelasan.`)}${kotakCari()}</div></header>
  <main class="wadah tumpuk"><a class="kota-suci" href="#hadis-tema-kota">${ik('kampus', 30)}<span class="nama"><b>Makkah dan Madinah</b><small>${KOTA_SUCI.length} hadis untuk bekal umrah</small></span>${ik('lanjut', 20)}</a>
    <section><h2>Menurut kitab</h2><ul class="petak-kitab">${Object.entries(KITAB).map(([k, [n]]) => `<li><a href="#hadis-daftar-${k}"><b>${n}</b><small>${ribu(jumlahKitab[k])} hadis</small></a></li>`).join('')}</ul></section>
    ${TEMA.map(([g, l]) => `<section class="kelompok-hadis"><h3>${g}</h3><ul class="pil-tema">${l.map(t => { const i = NAMA_TEMA.indexOf(t); return `<li><a href="#hadis-tema-${i}">${t}<span>${jumlahTema[i]}</span></a></li>`; }).join('')}</ul></section>`).join('')}
    ${SUMBER}</main>`;
  pasangAksi({}); pasangCari();
}

/* ---------- daftar hadis, sepuluh per sepuluh ---------- */
const butir = (h, judul) => { const n = ARBAIN.get(h.id); return `<li data-id="${h.id}"><a href="${n ? `#hadis-${n}` : `#hadis-lihat-${h.id}`}"><span class="nama"><b class="judul-hadis">${judul ? esc(judul) : '<i class="menunggu"></i>'}</b><small><span class="cap-${h.s}">${DERAJAT[h.s]}</span> ${singkat(h.di)}${n ? '. Ada suaranya' : ''}</small></span>${ik('lanjut', 20)}</a></li>`; };
const SARING = [['Semua', () => true], ['Bukhari dan Muslim', h => /[BM]/.test(h.di)], ['Kitab Sunan', h => /[DTNI]/.test(h.di)]];
function layarDaftar(judul, L, sub = '') {
  asalDaftar = location.hash; let saring = 0, n = 0; const campur = L.some(SARING[1][1]) && L.some(h => !/[BM]/.test(h.di)) && !location.hash.startsWith('#hadis-daftar');
  app.innerHTML = `${kepalaJelajah(judul, '#hadis-jelajah', `${ribu(L.length)} hadis`, sub)}</div></header>
  <main class="wadah isi">${campur ? `<div class="ruas saring" role="group" aria-label="Saring menurut kitab">${SARING.map(([t], i) => `<button type="button" data-aksi="saring" data-i="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div>` : ''}<ol class="daftar-hadis"></ol><p class="kabar-daftar ingat" aria-live="polite"></p><button type="button" class="btn kedua lebar" data-aksi="lagi" hidden>Tampilkan 10 lagi</button>${SUMBER}</main>`;
  let P = L;
  async function lagi() {
    const l = P.slice(n, n + 10), kunci = P; n += l.length; $('.daftar-hadis').insertAdjacentHTML('beforeend', l.map(h => butir(h)).join('')); $('[data-aksi=lagi]').hidden = n >= P.length; await isi(l, kunci);
  }
  async function isi(l, kunci) {
    const kabar = $('.kabar-daftar'); kabar.textContent = '';
    const gagal = () => { if (!kabar.isConnected || kunci !== P) return; $$('.daftar-hadis .menunggu').forEach(e => { e.parentElement.textContent = 'Judul belum bisa diambil'; }); kabar.innerHTML = 'Daftar ini butuh internet. <button type="button" class="tautan" data-aksi="ulang">Coba lagi</button>'; };
    try {
      const X = await ambilHadis(l.map(h => h.id)); for (const x of X) { const e = $(`.daftar-hadis [data-id="${x.id}"] .judul-hadis`); if (e) e.textContent = x.judul; }
      if (X.kurang) gagal(); else if (kunci === P) for (const h of l) { const e = $(`.daftar-hadis [data-id="${h.id}"] .menunggu`); if (e) e.parentElement.textContent = 'Buka untuk membaca'; }
    } catch { gagal(); }
  }
  pasangAksi({ lagi, ulang: () => layarDaftar(judul, L, sub), saring(el) { saring = +el.dataset.i; $$('.saring button').forEach((b, i) => b.setAttribute('aria-pressed', i === saring)); P = L.filter(SARING[saring][1]); n = 0; $('.daftar-hadis').innerHTML = ''; lagi(); } });
  lagi();
}

/* ---------- pencarian ---------- */
async function layarCari(teks) {
  asalDaftar = location.hash; const alamat = location.hash;
  app.innerHTML = `${kepalaJelajah('Cari hadis', '#hadis-jelajah')}${kotakCari(teks)}</div></header><main class="wadah isi"><p class="kabar-daftar" aria-live="polite">Mencari di HadeethEnc.com...</p><ol class="daftar-hadis"></ol><button type="button" class="btn kedua lebar" data-aksi="lagi" hidden>Tampilkan 20 lagi</button>${SUMBER}</main>`;
  pasangCari(); let H = [], n = 0;
  const lagi = () => { const l = H.slice(n, n + 20); n += l.length; $('.daftar-hadis').insertAdjacentHTML('beforeend', l.map(x => butir(NO.get(x.id), x.judul)).join('')); $('[data-aksi=lagi]').hidden = n >= H.length; };
  pasangAksi({ lagi, ulang: () => layarCari(teks) });
  try {
    const semua = await cariHadis(teks); if (location.hash !== alamat) return; H = semua.filter(x => NO.has(x.id));
    $('.kabar-daftar').innerHTML = H.length ? `<b>${H.length}</b> hadis Kutubus Sittah memuat "${esc(teks)}".` : `Belum ada hadis yang memuat "${esc(teks)}". Coba kata lain, misalnya salat, bukan shalat.`; lagi();
  } catch { if (location.hash !== alamat) return; $('.kabar-daftar').innerHTML = 'Pencarian butuh internet. <button type="button" class="tautan" data-aksi="ulang">Coba lagi</button>'; }
}

/* ---------- membaca satu hadis ---------- */
async function layarLihat(id) {
  const h = NO.get(id), alamat = location.hash, n = ARBAIN.get(id); if (!h) return layarUtama(); if (n) return pergi(`#hadis-${n}`);
  const judul = h.t.length ? NAMA_TEMA[h.t[0]] : 'Hadis', tampil = isi => { app.innerHTML = `${kepalaJelajah(judul, asalDaftar)}<p class="dari-hadis">${rujukan(h.di).map(r => `${r.nama}${r.no.length ? ` ${r.no[0]}` : ''}`).join(', ')}</p></div></header><main class="wadah isi lihat-hadis">${isi}</main>`; };
  tampil('<p class="ingat">Mengambil dari HadeethEnc.com...</p>'); pasangAksi({});
  let x; try { [x] = await ambilHadis([id]); if (!x) throw 0; } catch { if (location.hash === alamat) { tampil('<p>Hadis ini belum bisa diambil. Periksa internet, lalu coba lagi.</p><div class="aksi"><button type="button" class="btn" data-aksi="ulang">Coba lagi</button></div>'); pasangAksi({ ulang: () => layarLihat(id) }); } return; }
  if (location.hash !== alamat) return; const aman = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), par = t => aman(t).split(/\n+/).filter(y => y.trim()).map(y => `<p>${y}</p>`).join('');
  tampil(`<div class="matan-utuh" lang="ar" dir="rtl">${par(x.ar)}</div><section class="terjemah-hadis"><h2 class="kecil">Terjemah</h2>${par(x.arti)}</section>${kartuRujukan({ ...x, di: h.di })}<section class="isi-penjelasan"><h2 class="kecil">Penjelasan</h2>${isiPenjelasan(x)}</section>
    <div class="aksi"><button type="button" class="btn kedua" data-aksi="bagi">${ik('kirim', 20)}Bagikan</button><a class="btn kedua" href="${asalDaftar}">Kembali ke daftar</a></div><p class="kabar-bagian" aria-live="polite"></p><p class="ingat">Hadis ini belum punya bacaan. Matan hadis tidak dibacakan suara komputer, supaya tidak salah ucap.</p>`);
  pasangAksi({ async bagi() { $('.kabar-bagian').textContent = await bagikanTeks('Hadis', teksBagikan({ ...x, di: h.di }, x.judul)); } });
}

/* ---------- mengenal Kutubus Sittah ---------- */
const PENYUSUN = {
  B: ['Muhammad bin Ismail al-Bukhari, wafat 256 H', '7.563 nomor, sekitar 2.600 bila yang berulang tidak dihitung', 'Hanya memuat hadis yang beliau nilai sahih. Kedudukannya paling tinggi.'],
  M: ['Muslim bin al-Hajjaj, wafat 261 H', '3.033 nomor, tanpa menghitung jalur yang diulang', 'Juga hanya memuat hadis sahih. Jalur-jalur satu hadis dikumpulkan di satu tempat, jadi mudah dibandingkan.'],
  D: ['Sulaiman bin al-Asy\'ats as-Sijistani, wafat 275 H', '5.274 nomor', 'Disusun menurut bab fikih, berisi hadis-hadis hukum.'],
  T: ['Muhammad bin Isa at-Tirmidzi, wafat 279 H', '3.956 nomor', 'Menyebut derajat hampir setiap hadisnya, misalnya hasan sahih atau gharib.'],
  N: ['Ahmad bin Syu\'aib an-Nasa\'i, wafat 303 H', '5.758 nomor', 'Yang dimaksud kitab as-Sunan ash-Shughra, disebut juga al-Mujtaba.'],
  I: ['Muhammad bin Yazid Ibnu Majah, wafat 273 H', '4.341 nomor', 'Banyak memuat hadis yang tidak ada di lima kitab lain, dan sebagian di antaranya dha\'if.']
};
const ISTILAH = [['Sahih', 'Sanadnya bersambung, perawinya jujur dan kuat hafalannya, tidak menyelisihi riwayat yang lebih kuat, dan tidak punya cacat tersembunyi.'], ['Hasan', 'Seperti sahih, tetapi hafalan sebagian perawinya sedikit di bawah. Tetap bisa menjadi dalil.'], ['Sahih lighairihi', 'Asalnya hasan, naik menjadi sahih karena dikuatkan jalur lain.'], ['Hasan lighairihi', 'Asalnya dha\'if ringan, naik menjadi hasan karena dikuatkan jalur lain.'], ['Dha\'if', 'Lemah, belum memenuhi syarat hasan.'], ['Maudhu\'', 'Palsu, dusta yang disandarkan kepada Nabi. Tidak boleh disebarkan, kecuali untuk menjelaskan kepalsuannya.'], ['Muttafaq \'alaih', 'Disepakati al-Bukhari dan Muslim, keduanya meriwayatkannya.'], ['Hasan sahih', 'Istilah khas at-Tirmidzi. Para ulama menjelaskannya dengan beberapa cara, misalnya hadis itu punya dua sanad, satu hasan dan satu sahih. Bukan berarti setengah sahih.'], ['Gharib', 'Hanya dikenal lewat satu jalur di salah satu lapisan sanadnya.'], ['Hadis qudsi', 'Hadis yang Nabi sampaikan dari Allah, di luar Al-Qur\'an.']];
const TINGKAT = ['Diriwayatkan al-Bukhari dan Muslim', 'Diriwayatkan al-Bukhari saja', 'Diriwayatkan Muslim saja', 'Memenuhi syarat keduanya, tetapi tidak mereka riwayatkan', 'Memenuhi syarat al-Bukhari', 'Memenuhi syarat Muslim', 'Sahih menurut imam yang lain'];
function layarKitab() {
  app.innerHTML = `${kepalaJelajah('Mengenal Kutubus Sittah', '#hadits', '', 'Enam kitab hadis yang paling banyak dirujuk umat Islam.')}</div></header>
  <main class="wadah tumpuk"><section><h2>Enam kitab</h2><ul class="enam-kitab">${Object.entries(KITAB).map(([k, [n]]) => `<li><h3>${n}</h3><p class="penyusun">${PENYUSUN[k][0]}. ${PENYUSUN[k][1]}.</p><p>${PENYUSUN[k][2]}</p><a class="tautan" href="#hadis-daftar-${k}">${ribu(jumlahKitab[k])} hadisnya bisa dibaca di sini</a></li>`).join('')}</ul></section>
    <section><h2>Tidak semuanya sahih</h2><p>Dua kitab pertama disebut <b>Sahih</b>, karena penyusunnya hanya memasukkan hadis yang mereka nilai sahih, dan umat menerimanya. Empat kitab berikutnya disebut <b>Sunan</b>. Isinya sahih, hasan, dan sebagian dha'if, jadi derajat tiap hadis harus dilihat satu per satu.</p><p>Karena itu setiap hadis di aplikasi ini selalu ditampilkan bersama derajat dan nama penilainya.</p></section>
    <section><h2>Tujuh tingkat hadis sahih</h2><p>Menurut Ibnu ash-Shalah, lalu diikuti an-Nawawi. Nomor satu paling kuat.</p><ol class="tingkat-hadis">${TINGKAT.map(t => `<li>${t}</li>`).join('')}</ol></section>
    <section><h2>Arti istilahnya</h2><dl class="istilah">${ISTILAH.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
    <section><h2>Kenapa nomornya bisa berbeda?</h2><p>Penyusun kitab tidak memberi nomor. Nomor dibuat peneliti di zaman modern, dan tiap cetakan bisa menghitung dengan cara sendiri. Aplikasi ini memakai nomor Muhammad Fuad 'Abdul Baqi untuk al-Bukhari, Muslim, dan Ibnu Majah, nomor Muhyiddin 'Abdul Hamid untuk Abu Dawud, Ahmad Syakir untuk at-Tirmidzi, dan Abu Ghuddah untuk an-Nasa'i. Nomor di aplikasi lain bisa berbeda, terutama yang memakai nomor al-'Alamiyyah.</p></section>
    <section><h2>Kenapa enam?</h2><p>Lima kitab pertama sudah lama menjadi pokok. Yang pertama kali memasukkan Sunan Ibnu Majah sebagai kitab keenam adalah Ibnu Thahir al-Maqdisi, wafat 507 H. Sebagian ulama memilih al-Muwaththa' Imam Malik atau Sunan ad-Darimi sebagai yang keenam.</p></section>
    <section class="ajak-uji"><h2>Sudah paham?</h2><p>Enam pertanyaan pendek tentang kitab, tingkatan, dan derajat.</p><div class="aksi"><a class="btn" href="#hadis-kitab-uji">Mulai</a></div></section>
    <p class="ingat">Diringkas Claude, belum diperiksa ustadz. Bahannya: ${T('https://www.islamicbook.ws/hadeth/alum/mqdmt-abn-alslah-001.html', 'Muqaddimah Ibnu ash-Shalah')}, ${T('https://shamela.ws/book/36375/1171', 'pembahasan kitab keenam')}, dan teks keenam kitab di ${T('https://doi.org/10.5281/zenodo.3082463', 'OpenITI')} untuk nomornya.</p></main>`;
  pasangAksi({});
}
const UJI = [
  { tanya: 'Hadis di Sunan at-Tirmidzi pasti sahih?', opsi: ['Belum tentu, lihat derajatnya', 'Pasti sahih', 'Pasti dha\'if'], sebab: 'Kitab Sunan memuat hadis sahih, hasan, dan sebagian dha\'if.' },
  { tanya: 'Tingkat hadis sahih yang paling kuat adalah yang diriwayatkan...', opsi: ['al-Bukhari dan Muslim', 'Muslim saja', 'Abu Dawud dan at-Tirmidzi'], sebab: 'Istilahnya muttafaq \'alaih.' },
  { tanya: 'Apa arti "muttafaq \'alaih"?', opsi: ['Diriwayatkan al-Bukhari dan Muslim', 'Diriwayatkan enam kitab sekaligus', 'Hadisnya diperselisihkan'], sebab: 'Yang sepakat adalah al-Bukhari dan Muslim.' },
  { tanya: 'Mana yang bukan bagian dari Kutubus Sittah?', opsi: ['Musnad Ahmad', 'Sunan Ibnu Majah', 'Sunan an-Nasa\'i'], sebab: 'Musnad Ahmad kitab hadis yang besar, tetapi di luar enam kitab ini.' },
  { tanya: 'Hadis hasan itu...', opsi: ['Bisa menjadi dalil, sedikit di bawah sahih', 'Hadis palsu', 'Hadis yang hanya dikenal lewat satu jalur'], sebab: 'Bedanya dengan sahih ada pada kekuatan hafalan perawinya.' },
  { tanya: 'Hadis Muslim nomor 55 di satu aplikasi bernomor lain di aplikasi lain. Kenapa?', opsi: ['Cara menomorinya berbeda', 'Salah satunya palsu', 'Hadisnya berubah'], sebab: 'Nomor dibuat peneliti modern, bukan oleh penyusun kitabnya.' }
];
function ujiKitab() {
  ujian({ fokus: 'hadits', hitung: 'kajian', judul: 'Uji Kutubus Sittah', balik: '#hadis-kitab', soal: UJI.map(q => ({ jenis: 'tanya', ...q, benar: q.opsi[0] })), usai: ({ betul, dari }) => ({ besar: `${betul} dari ${dari} tepat`, teks: betul === dari ? 'Sekarang Anda bisa membaca kartu rujukan setiap hadis.' : 'Baca lagi bagian yang belum tepat, lalu coba sekali lagi.', tombol: [{ t: 'Mulai belajar hadis', ke: '#hadits' }, { t: 'Baca lagi', ke: '#hadis-kitab' }] }) });
}
