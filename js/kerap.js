// 300 kata tersering di Al-Qur'an: peta surat, pelajaran kata baru, dan halaman tiap kata
import { app, $, $$, S, simpan, ik, acak, koma, kepala, tandaiOpsi, pujian, tuntas, pasangAksi, nilaiKotak, hitungHari, hariKe, tanggal, pergi } from './alat.js';
import { dikenal } from './ingat.js';
import { QARI } from '../data/quran.js';
import { qariId, qariSiap, suratNo, namaSurat, ayatDi, waktu, pita, putarPenggal, siapkanAyat, mainkan, berhenti, sedangMain, pasangContoh } from './suara.js';
import { panggung, gantiLaju, layarUsai, bilahNilai } from './bingkai.js';
import { denganIsi, berkas } from './latihan.js';

let D = null;
export const bukaKerap = async () => { if (!D) { D = await berkas('kerap'); pasangContoh(D); } return D; };
export const JUMLAH_KERAP = 300, dataKerap = () => D;
// satu kata: [tampil, arti, sudah dikenal, jumlah, bentuk, contoh, jenis, kelompok di 22 surat, akar, seakar]
const K = i => D.KERAP[i], semua = [...Array(JUMLAH_KERAP).keys()];

/* ---------- yang sudah dikenal ---------- */
// kata yang ada di 22 surat ikut dikenal kalau kelompoknya sudah dikuasai lewat latihan ayat
const lewatSurat = i => K(i)[7].some(g => dikenal(S.kata[g]));
export const kenalKata = i => S.kerap[i] ? dikenal(S.kerap[i]) : lewatSurat(i);
export const sudahDipelajari = i => !!S.kerap[i] || K(i)[7].some(g => (S.kata[g]?.k || 0) > 0);
export function cakupan(tahu) {
  const C = D.CAKUP; let n = C.nama; C.satu.forEach((x, i) => { if (tahu(i)) n += x; });
  for (const g of C.gabung) if (g.slice(0, -1).every(tahu)) n += g[g.length - 1];
  return n / C.total;
}
// kelompok kata di 22 surat yang sudah menjadi kartu di sini. wakil: tidak ditanyakan dua kali. grup: ikut dihitung dikenali di halaman surat
const grupDari = f => [...new Set(Object.keys(S.kerap).filter(i => K(i) && f(S.kerap[i])).flatMap(i => K(i)[7]))];
export function hitungRingkas() {
  S.ringkas = { kenal: semua.filter(kenalKata).length, belajar: semua.filter(sudahDipelajari).length, persen: +(cakupan(kenalKata) * 100).toFixed(1), wakil: grupDari(() => true), grup: grupDari(r => r.k > 0) }; simpan(); return S.ringkas;
}
export const persen = x => `${koma(x, x >= 99.95 ? 0 : 1)}%`;
export const kataBerikut = (n, kel = 0) => (kel ? kelompok(kel) : semua).filter(i => !sudahDipelajari(i)).slice(0, n);
// dalam program: sisa jatah hari ini, sesudah itu lima kata per sesi tambahan
export function jatahKata() { const r = S.program.rencana; return S.program.lama && r?.t === tanggal() ? Math.max(0, r.jatah.kata - (hariKe(tanggal()).kb || 0)) || 5 : { 30: 4, 60: 7, 90: 10 }[S.set.menit] || 7; }
const kelompok = k => semua.slice((k - 1) * 10, k * 10);

/* ---------- potongan tampilan ---------- */
export const kataBesar = (i, kelas = '') => `<span class="kata-dasar ${kelas}" lang="ar" dir="rtl">${K(i)[0].map(t => `<span>${t}</span>`).join('')}</span>`;
const barisDari = (a, w) => a.baris.findIndex(b => b.includes(w)), bersih = t => t.replace(/\[\d+\]/g, '');
const tempat = (s, n) => `${namaSurat(s)} ayat ${n}`;
const rinciKata = i => {
  const k = K(i), kel = k[9].filter(j => sudahDipelajari(j) || j < i).slice(0, 3);
  return `<dl>${k[2] ? `<div><dt>Anda sudah kenal</dt><dd>${k[2]}</dd></div>` : ''}<div><dt>Di Al-Qur'an</dt><dd>${k[3].toLocaleString('id-ID')} kali, urutan ke-${i + 1} yang paling sering</dd></div>${kel.length ? `<div><dt>Satu akar dengan</dt><dd>${kel.map(j => `<bdi lang="ar">${K(j)[0][0]}</bdi> ${K(j)[1].split(';')[0]}`).join(', ')}</dd></div>` : ''}</dl>`;
};
const daftarBentuk = i => K(i)[4].length ? `<ul class="bentuk-kata">${K(i)[4].map(([t, a, n]) => `<li><span class="ar" lang="ar" dir="rtl">${t}</span><span class="nama">${a}<small>${n.toLocaleString('id-ID')} kali</small></span></li>`).join('')}</ul>` : '';

/* ---------- pengecoh: jenis katanya sama, artinya tidak berdekatan ---------- */
const inti = t => t.toLowerCase().split(/[;,] */).map(x => x.replace(/^(orang yang|orang|yang) /, '').replace(/ \(.*$/, '').trim());
const dekat = (a, b) => { const x = inti(K(a)[1]), y = inti(K(b)[1]); return a === b || K(a)[9].includes(b) || D.MIRIP[a]?.includes(b) || x.some(p => y.includes(p)) || (x.some(p => p.startsWith('tidak')) && y.some(p => p.startsWith('tidak'))) || K(a)[0][0] === K(b)[0][0]; };
// c: kata contohnya. Kata dasar lain yang ikut terdengar di dalamnya, termasuk awalan bi- dan li-, juga tidak boleh menjadi pilihan.
export function pengecohKata(i, c, n = 3) {
  const larang = new Set(D.GANDA[c.join(':')] || []); if (/^(?:[وفأس]\p{M}*)*[بل]/u.test(ayatDi(c[0], c[1]).kata[c[2]][0])) larang.add(8).add(19);
  const h = [], cocok = j => !larang.has(j) && !dekat(i, j) && !h.some(x => dekat(x, j)), sekitar = acak(semua.slice(0, Math.max(70, i + 40)));
  for (const j of [...sekitar.filter(x => K(x)[6] === K(i)[6]), ...sekitar]) { if (h.length === n) break; if (cocok(j)) h.push(j); }
  return h;
}
// contoh yang dipakai bergilir, supaya yang diingat katanya, bukan ayatnya
export const contohKe = (i, n) => { const c = K(i)[5]; return c[n % c.length]; };
export const putarContoh = (id, [s, n, w], hanya = false, selesai) => { const a = ayatDi(s, n); hanya ? putarPenggal(id, s, n, [w], selesai, w) : putarPenggal(id, s, n, a.baris[barisDari(a, w)], selesai); };
export const pitaContoh = ([s, n, w], o = {}) => pita(s, n, { ...o, sorot: w, baris: barisDari(ayatDi(s, n), w) });

/* ---------- peta surat: satu garis satu kata, terang bila sudah dikenal ---------- */
const PETA = [67, 36, 18, 32, 55, 56, 78], bacaPeta = s => D.PETA[s].split('|').map(a => a.split(' ').map(t => [+t[0], t.slice(1) === '*' ? [] : t.slice(1) === '-' ? null : t.slice(1).split('.').map(x => parseInt(x, 36))]));
export function petaSurat(s, tahu = kenalKata) {
  const A = bacaPeta(s), jumlah = A.reduce((j, a) => j + a.length, 0), L = 340, u = jumlah > 1000 ? 1.15 : jumlah > 600 ? 1.9 : jumlah > 300 ? 2.9 : 3.7, sela = u * .95, t = u * 2.1, baris = t * 1.95;
  let x = L, y = 0, terang = '', redup = '', n = 0;
  for (const a of A) { for (const [h, d] of a) {
    const l = h * u; if (x - l < 0) { x = L; y += baris; }
    const kotak = `M${(x - l).toFixed(1)} ${y.toFixed(1)}h${l.toFixed(1)}v${t.toFixed(1)}h-${l.toFixed(1)}z`; if (d && d.every(tahu)) { terang += kotak; n++; } else redup += kotak; x -= l + sela;
  } x -= sela * 1.6; }
  return { gambar: `<svg class="peta-surat" viewBox="0 0 ${L} ${(y + t).toFixed(1)}" role="img" aria-label="${n} dari ${jumlah} kata di surat ${namaSurat(s)} sudah dikenal"><path class="redup" d="${redup}"/><path class="terang" d="${terang}"/></svg>`, n, jumlah };
}

/* ---------- halaman utama ---------- */
let suratPeta = 67;
const petak = k => { const l = kelompok(k), n = l.filter(kenalKata).length, m = l.filter(sudahDipelajari).length; return `<a href="#kerap-${k}" class="${n === 10 ? 'penuh' : ''}"><span class="ar-biasa" lang="ar" dir="rtl">${K(l[0])[0][0]}</span><small>${l[0] + 1}–${l[9] + 1}</small>${bilahNilai(m / 10, n < m ? 'separuh' : '')}</a>`; };
export function layarKerap(k) {
  if (+k >= 1 && +k <= 30) return denganIsi('quran', `Kata ke-${(k - 1) * 10 + 1} sampai ${k * 10}`, '#kerap', bukaKerap(), () => layarKelompok(+k));
  return denganIsi('quran', '300 kata tersering', '#quran', bukaKerap(), () => {
    const r = hitungRingkas(), n = Math.min(jatahKata(), kataBerikut(300).length), ulang = semua.filter(i => S.kerap[i] && (S.kerap[i].t || '') <= tanggal()).length;
    app.innerHTML = `<header class="panggung f-quran"><div class="wadah"><div class="kepala">${kepala('300 kata tersering', { balik: S.program.lama ? '#program' : '#quran', ke: `${r.kenal} dikenal` })}</div>
      <p class="hasil-besar">${r.kenal ? `${persen(r.persen)} kata di <span class="sebaris">Al-Qur'an</span> sudah Anda kenal` : 'Tiga ratus kata ini membuka 75% kata di <span class="sebaris">Al-Qur\'an</span>'}</p>
      <div class="tempat-peta"></div>
      <div class="pilih-peta" role="group" aria-label="Pilih surat">${PETA.map(s => `<button type="button" data-aksi="peta" data-s="${s}">${namaSurat(s)}</button>`).join('')}</div>
      <div class="aksi">${n ? `<a class="btn" href="#kata-baru">Pelajari ${n} kata baru</a>` : ''}${ulang ? `<a class="btn ${n ? 'kedua' : ''}" href="#ulangan">Ulang ${ulang} kata</a>` : ''}</div></div></header>
    <main class="wadah tumpuk">
      ${[['Seratus kata pertama', 'Membuka 59% kata di Al-Qur\'an.'], ['Seratus kata kedua', 'Naik menjadi 69%.'], ['Seratus kata ketiga', 'Naik menjadi 75%.']].map(([j, t], x) => `<section><h2>${j}</h2><p class="redup">${t}</p><div class="petak-kata">${Array.from({ length: 10 }, (_, y) => petak(x * 10 + y + 1)).join('')}</div></section>`).join('')}
      <section><h2>Cara menghitungnya</h2><p>Dihitung dari semua ${D.CAKUP.total.toLocaleString('id-ID')} kata di Al-Qur'an. Sebuah kata dihitung dikenal kalau kata dasarnya sudah Anda ingat lagi di hari sesudah dipelajari. Nama seperti Allah, Musa, dan Ibrahim dihitung sejak awal, sekitar ${persen(D.CAKUP.nama / D.CAKUP.total * 100)}.</p></section>
      <p class="ingat">Mengenal 75% kata belum berarti paham 75% maksudnya, karena kata yang jarang sering menjadi kunci kalimat. Karena itu surat-suratnya tetap dilatih utuh. Jumlah kata dari Quranic Arabic Corpus, artinya disusun Claude dan belum diperiksa ustadz.</p></main>`;
    const gambar = () => { const p = petaSurat(suratPeta); $('.tempat-peta').innerHTML = `${p.gambar}<p class="ket-peta">Satu garis satu kata. Di surat ${namaSurat(suratPeta)}, <b>${p.n}</b> dari ${p.jumlah} kata sudah terang.</p>`; $$('.pilih-peta button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === suratPeta)); };
    pasangAksi({ peta(el) { suratPeta = +el.dataset.s; gambar(); } }); gambar();
  });
}
const tandaKata = i => kenalKata(i) ? ['paham', 'Dikenal'] : S.kerap[i] ? S.kerap[i].k ? ['kenal', 'Sudah dipelajari, menunggu diulang'] : ['ulang', 'Perlu diulang'] : sudahDipelajari(i) ? ['kenal', 'Sudah dilatih lewat surat'] : ['baru', 'Belum dipelajari'];
function layarKelompok(k) {
  const l = kelompok(k), n = kataBerikut(10, k).length;
  app.innerHTML = `<header class="panggung f-quran"><div class="wadah"><div class="kepala">${kepala(`Kata ke-${l[0] + 1} sampai ${l[9] + 1}`, { balik: '#kerap' })}</div><p class="capaian">${l.filter(kenalKata).length} dari 10 kata sudah dikenal. Dengan ${l[9] + 1} kata pertama, ${persen(cakupan(i => i <= l[9]) * 100)} kata di Al-Qur'an terbuka.</p><div class="aksi">${n ? `<a class="btn" href="#kata-baru-${k}">Pelajari ${n} kata</a>` : ''}<button type="button" class="btn ${n ? 'kedua' : ''}" data-aksi="uji">Uji sepuluh kata ini</button></div></div></header>
  <main class="wadah isi"><ol class="daftar kata-daftar">${l.map(i => { const [c, t] = tandaKata(i); return `<li class="${c}"><a href="#kata-${i + 1}"><span class="tanda"></span><span class="nama"><b>${K(i)[1]}</b><small>${t}</small></span>${kataBesar(i)}</a></li>`; }).join('')}</ol>
    ${k < 30 ? `<a class="tautan" href="#kerap-${k + 1}">Sepuluh kata berikutnya</a>` : ''}</main>`;
  pasangAksi({ uji: () => ujiKata({ judul: `Uji kata ke-${l[0] + 1} sampai ${l[9] + 1}`, balik: `#kerap-${k}`, isi: acak(l), selesai: ({ betul }) => ({ besar: `${betul} dari 10 kata tepat`, teks: betul === 10 ? 'Semuanya tepat. Besok kata-kata ini ditanyakan lagi di Ulangan pintar.' : 'Yang belum tepat akan muncul lagi hari ini di Ulangan pintar.', tombol: [{ t: 'Kembali', ke: `#kerap-${k}` }, { t: 'Ulangan pintar', ke: '#ulangan' }] }) }) });
}

/* ---------- satu kata ---------- */
export function layarKata(a) {
  const i = Math.min(JUMLAH_KERAP, Math.max(1, +a || 1)) - 1;
  return denganIsi('quran', `Kata ke-${i + 1}`, `#kerap-${Math.floor(i / 10) + 1}`, bukaKerap(), () => {
    const k = K(i), ayat = k[5].slice(0, 4), [, status] = tandaKata(i);
    app.innerHTML = `<header class="panggung f-quran"><div class="wadah"><div class="kepala">${kepala(`Kata ke-${i + 1}`, { balik: `#kerap-${Math.floor(i / 10) + 1}` })}</div>${kataBesar(i, 'utama-kata')}<p class="arti-kata">${k[1]}</p><p class="status-kata">${status}</p><div class="galat" role="alert" hidden></div></div></header>
    <main class="wadah tumpuk"><section class="rinci rata">${rinciKata(i)}</section>
      ${k[4].length ? `<section><h2>Bentuk yang sering terdengar</h2><p class="redup">${{ V: 'Kata dasarnya sama. Awal atau ujungnya berubah menurut pelaku dan waktunya.', N: 'Kata dasarnya sama. Ujungnya berubah menurut jumlah, pemilik, dan tempatnya di kalimat.', P: 'Kata dasarnya sama, lalu disambung kata lain, misalnya “dia” atau “mereka”.' }[k[6]]}</p>${daftarBentuk(i)}</section>` : ''}
      <section><h2>Dengar di dalam ayat</h2><div>${ayat.map(([s, n, w], x) => { const y = ayatDi(s, n); return `<div class="ayat-n"><button type="button" data-aksi="ayat" data-i="${x}" aria-label="Dengar ${tempat(s, n)}"><span class="ar pk" lang="ar" dir="rtl">${y.kata.map((z, j) => `<span class="kt ${j === w ? 'sorot' : ''}"><span>${z[0]}</span><small lang="id" dir="ltr">${z[1]}</small></span>`).join(' ')}</span><span class="bulat-kecil">${ik('putar', 20)}</span></button><p class="arti-ayat">${bersih(y.arti)}</p>${suratNo(s) ? `<a class="tautan" href="#ayat-${s}-${n}">${tempat(s, n)}</a>` : `<p class="dari-ayat">${tempat(s, n)}</p>`}</div>`; }).join('')}</div></section>
      ${k[9].length ? `<section><h2>Satu akar, satu keluarga</h2><p class="redup">Hurufnya sama: <bdi lang="ar">${k[8]}</bdi></p><ul class="keluarga">${k[9].map(j => `<li><a href="#kata-${j + 1}">${kataBesar(j)}<span>${K(j)[1]}</span></a></li>`).join('')}</ul></section>` : ''}
      <nav class="sebelah" aria-label="Kata lain">${i ? `<a href="#kata-${i}">${ik('kembali', 20)}<span><small>Sebelumnya</small>${K(i - 1)[1].split(';')[0]}</span></a>` : '<span></span>'}${i < JUMLAH_KERAP - 1 ? `<a href="#kata-${i + 2}"><span><small>Berikutnya</small>${K(i + 1)[1].split(';')[0]}</span>${ik('lanjut', 20)}</a>` : ''}</nav></main>`;
    pasangAksi({ ayat(el) {
      if (el.classList.contains('berbunyi')) return berhenti();
      const [s, n] = ayat[el.dataset.i], id = S.set.qari, w = waktu(id, s, n), G = $$('.ar>span', el);
      mainkan(siapkanAyat(id, s, n), { dari: Math.max(0, w[0][0] - 60), sampai: w[w.length - 1][1] + 180, tiap: t => G.forEach((e, x) => e.classList.toggle('kini', t !== Infinity && t >= w[x][0] - 40 && t < w[x][1] + 30)) });
      setTimeout(() => el.classList.add('berbunyi'), 0);
    } });
    siapkanAyat(S.set.qari, ayat[0][0], ayat[0][1]).catch(() => {});
  });
}

/* ---------- soal: dengar kata yang menyala, pilih artinya ---------- */
// catat: true bila hasilnya masuk ulangan pintar
export function ujiKata({ judul, balik, isi, selesai, ulangSalah = false, catat = true, qari = QARI, kepalaLangkah = null, contoh = null }) {
  const antre = isi.map(i => ({ i, lagi: 0 })); let ke = 0, betul = 0, q = null, lalu = null;
  app.innerHTML = panggung('quran', '', '<div class="qari"><span>Qari</span><b></b></div>');
  const siapkan = x => { if (!x || x.c) return; const r = S.kerap[x.i]; x.c = contoh ? contoh(x) : contohKe(x.i, (r ? r.b + r.s : 0) + x.lagi + 1); const l = qariSiap(qari); x.id = (acak(l.filter(z => z.id !== lalu))[0] || l[0]).id; lalu = x.id; siapkanAyat(x.id, x.c[0], x.c[1]).catch(() => {}); };
  const dengar = hanya => putarContoh(q.id, q.c, hanya);
  function tanya() {
    q = antre[ke]; siapkan(q); q.beres = false; q.opsi = acak([q.i, ...pengecohKata(q.i, q.c)]);
    $('.kepala').innerHTML = kepala(judul, { balik, ...(kepalaLangkah ? kepalaLangkah(ke) : { ke: `${ke + 1} dari ${antre.length}`, langkah: ke, dari: antre.length }) }); $('.qari b').textContent = qariId(q.id).pendek;
    $('.pentas').innerHTML = pitaContoh(q.c, { id: q.id });
    $('.isi').innerHTML = `<h2>Kata yang menyala artinya apa?</h2><div class="opsi dua">${q.opsi.map((j, x) => `<button type="button" data-aksi="jawab" data-x="${x}"><span>${K(j)[1]}</span></button>`).join('')}</div><div class="balasan" aria-live="polite"></div><button type="button" class="tautan" data-aksi="satuKata">Dengar kata ini saja</button>`;
    dengar(); siapkan(antre[ke + 1]);
  }
  pasangAksi({
    laju: gantiLaju, putar() { sedangMain() ? berhenti() : dengar(); }, satuKata: () => dengar(true), kata(el) { const w = +el.dataset.i; putarPenggal(q.id, q.c[0], q.c[1], [w], null, w); },
    jawab(el) {
      if (q.beres) return; q.beres = true; const benar = q.opsi[el.dataset.x] === q.i, [s, n, w] = q.c; if (benar && !q.lagi) betul++;
      if (catat) nilaiKotak(S.kerap, q.i, benar); tandaiOpsi(q.opsi.indexOf(q.i), +el.dataset.x);
      if (!benar && ulangSalah && q.lagi < 3) antre.push({ i: q.i, lagi: q.lagi + 1 });
      $('.pentas').innerHTML = pitaContoh(q.c, { id: q.id, teks: true });
      $('.balasan').innerHTML = `<p class="umpan ${benar ? 'ya' : 'tidak'}">${benar ? pujian() : ulangSalah ? 'Belum tepat. Kata ini akan ditanyakan lagi.' : 'Belum tepat.'} <span><bdi lang="ar">${K(q.i)[0][0]}</bdi> ${K(q.i)[1]}. ${tempat(s, n)}.</span></p><button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < antre.length ? 'Lanjut' : 'Lihat hasil'}</button>`;
      if (!benar) dengar(true);
    },
    lanjut() { ke++; if (ke < antre.length) { tanya(); scrollTo(0, 0); } else akhir(); }
  });
  function akhir() { berhenti(); if (catat) hitungRingkas(); const h = { betul, dari: isi.length }, u = selesai(h); if (!u) return; app.innerHTML = layarUsai({ fokus: 'quran', judul, balik, pohon: tuntas('quran'), ...u }); pasangAksi(u.aksi || {}); scrollTo(0, 0); }
  tanya();
}

/* ---------- pelajaran kata baru: kenalkan lima, uji lima ---------- */
export function layarKataBaru(kel) {
  const balik = S.program.lama ? '#program' : +kel ? `#kerap-${kel}` : '#kerap';
  return denganIsi('quran', 'Kata baru', balik, bukaKerap(), () => {
    const L = kataBerikut(+kel ? 10 : jatahKata(), +kel || 0), dulu = cakupan(sudahDipelajari);
    if (!L.length) { app.innerHTML = layarUsai({ fokus: 'quran', judul: 'Kata baru', balik, pohon: false, besar: +kel ? 'Sepuluh kata ini sudah dipelajari' : 'Semua 300 kata sudah Anda pelajari', teks: 'Jaga dengan Ulangan pintar, supaya tidak hilang lagi.', tombol: [{ t: 'Ulangan pintar', ke: '#ulangan' }, { t: 'Kembali', ke: balik }] }); return pasangAksi({}); }
    const paket = []; for (let i = 0; i < L.length;) { const sisa = L.length - i, n = sisa === 6 ? 3 : Math.min(5, sisa); paket.push(L.slice(i, i + n)); i += n; }
    let p = 0, j = 0; const sudah = () => paket.slice(0, p).reduce((a, x) => a + x.length * 2, 0), dari = L.length * 2;
    function kenalkan(bunyi = true) {
      const l = paket[p], i = l[j], c = K(i)[5][0], id = S.set.qari;
      app.innerHTML = panggung('quran', kepala('Kata baru', { balik, ke: `Kata ${sudah() / 2 + j + 1} dari ${L.length}`, langkah: sudah() + j, dari }), `<div class="qari"><span>Qari</span><b>${qariId(id).pendek}</b></div>`);
      $('.pentas').innerHTML = pitaContoh(c, { teks: true });
      $('.isi').innerHTML = `<div class="rinci">${kataBesar(i, 'tengah-kata')}<h2>${K(i)[1]}</h2>${rinciKata(i)}</div>${K(i)[4].length ? `<details class="lipat"><summary>Bentuk lainnya ${ik('lanjut', 18)}</summary>${daftarBentuk(i)}</details>` : ''}<button type="button" class="btn lebar" data-aksi="maju">${j + 1 < l.length ? 'Kata berikutnya' : `Uji ${l.length} kata ini`}</button><button type="button" class="tautan" data-aksi="satuKata">Dengar kata ini saja</button><p class="ingat">Dari ${tempat(c[0], c[1])}: ${bersih(ayatDi(c[0], c[1]).arti)}</p>`;
      pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : putarContoh(id, c); }, satuKata: () => putarContoh(id, c, true), kata(el) { const w = +el.dataset.i; putarPenggal(id, c[0], c[1], [w], null, w); }, maju() { if (++j < l.length) { kenalkan(); scrollTo(0, 0); } else uji(); } });
      const b = l[j + 1]; if (b !== undefined) siapkanAyat(id, ...K(b)[5][0].slice(0, 2)).catch(() => {}); if (bunyi) putarContoh(id, c);
    }
    function uji() {
      const l = paket[p], awal = sudah() + l.length;
      ujiKata({ judul: 'Kata baru', balik, isi: acak(l), ulangSalah: true, contoh: x => contohKe(x.i, x.lagi + 1), kepalaLangkah: ke => ({ ke: 'Uji', langkah: awal + Math.min(ke, l.length - 1), dari }),
        selesai() { hitungHari('kb', l.length); p++; j = 0; if (p < paket.length) { kenalkan(); scrollTo(0, 0); return null; } return hasil(); } });
    }
    const hasil = () => { const kini = cakupan(sudahDipelajari), lagi = kataBerikut(300).length; return { besar: `${L.length} kata baru sudah Anda pelajari`, teks: `Kalau semuanya melekat, kata yang Anda kenal naik dari ${persen(dulu * 100)} menjadi ${persen(kini * 100)} kata di Al-Qur'an. Besok kata-kata ini ditanyakan lagi, dan baru dihitung dikenal kalau Anda masih ingat.`, tombol: [...(S.program.lama ? [{ t: 'Kembali ke program', ke: '#program' }] : []), ...(lagi ? [{ t: `${Math.min(lagi, jatahKata())} kata lagi`, aksi: 'terus' }] : []), { t: 'Lihat petanya', ke: '#kerap' }], aksi: { terus: () => pergi('#kata-baru') } }; };
    siapkanAyat(S.set.qari, ...K(L[0])[5][0].slice(0, 2)).catch(() => {}); kenalkan();
  });
}

// lembar periksa untuk ustadz
export const lembarKerap = async () => { await bukaKerap(); return D.KERAP.map((k, i) => `${i + 1}. ${k[0].join(' / ')} = ${k[1]}${k[2] ? ` (kenal: ${k[2]})` : ''}${k[4].length ? `\n   ${k[4].map(([t, a]) => `${t} = ${a}`).join(' | ')}` : ''}`).join('\n') + '\n\nAyat contoh\n' + Object.entries(D.AYAT_KERAP).map(([x, a]) => { const [s, n] = x.split(':'); return `${namaSurat(+s)} ${n}: ${a.kata.map(k => `${k[0]} = ${k[1]}`).join(' | ')}`; }).join('\n'); };
