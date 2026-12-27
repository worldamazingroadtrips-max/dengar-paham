// Fokus 1: memahami bacaan Al-Qur'an dengan mendengar
import { app, $, $$, S, simpan, ik, acak, koma, kepala, tandaiOpsi, pujian, tuntas, pasangAksi, nilaiKotak, waktunyaUlang, pergi } from './alat.js';
import { SURAT, QARI } from '../data/quran.js';
import { SIARAN } from '../data/kajian.js';
import { qariId, suratNo, ayatDi, waktu, pita, nyala, putarPenggal, semuaKata, siapkanAyat, mainkan, berhenti, sedangMain } from './suara.js';
import { kepalaFokus, panggung, gantiLaju, layarUsai, bilahNilai } from './bingkai.js';

const kunci = (s, n) => `${s}:${n}`;
export const semuaAyat = SURAT.flatMap(x => x.ayat.map(a => ({ s: x.no, n: a.n })));
export const semuaKataData = SURAT.flatMap(x => x.ayat.flatMap(a => a.kata.map((k, i) => ({ s: x.no, n: a.n, i, ar: k[0], arti: k[1], grup: k[4] }))));
export const petaKata = Object.fromEntries(semuaKataData.map(k => [k.arti, k.grup]));

export function status(s, n) {
  const k = kunci(s, n), p = (S.paham[k] || []).length;
  if (S.ulang[k]) return { kode: 'ulang', teks: 'Perlu diulang' };
  if (p) return { kode: 'paham', teks: `Paham dari ${p} qari` };
  if (S.latih[k] >= 5) return { kode: 'kenal', teks: 'Sudah dilatih, belum dites' };
  if (S.latih[k] > 1) return { kode: 'mulai', teks: 'Baru sebagian dilatih' };
  return { kode: 'baru', teks: 'Belum dilatih' };
}
export const ayatPaham = s => suratNo(s).ayat.filter(a => status(s, a.n).kode === 'paham').length;
export const jumlahAyat = s => suratNo(s).ayat.length;
export const kataKenal = () => semuaKataData.filter(k => (S.kata[k.grup]?.k || 0) > 0).length;
export const kataUlang = () => [...new Set(semuaKataData.map(k => k.grup))].filter(g => S.kata[g] && waktunyaUlang(S.kata[g]));
export function berikutQuran() {
  for (const x of SURAT) for (const a of x.ayat) if (['ulang', 'mulai', 'baru'].includes(status(x.no, a.n).kode)) return { s: x.no, n: a.n, nama: x.nama, ke: `#ayat-${x.no}-${a.n}`, kode: status(x.no, a.n).kode };
  const belum = SURAT.find(x => ayatPaham(x.no) < x.ayat.length);
  return belum ? { s: belum.no, n: 1, nama: belum.nama, ke: `#tes-${belum.no}`, kode: 'tes' } : null;
}
const pilihQari = () => `<label class="qari" for="qari"><span>Qari</span><select id="qari">${QARI.map(q => `<option value="${q.id}" ${q.id === S.set.qari ? 'selected' : ''}>${q.pendek}</option>`).join('')}</select></label>`;
const saatGantiQari = f => { const e = $('#qari'); if (e) e.onchange = () => { berhenti(); S.set.qari = e.value; simpan(); f(); }; };
const tanpaCatatan = s => s.replace(/\[\d+\]/g, '');
const terjemah = a => `<p class="terjemah">${a.arti}</p>${a.catatan ? `<p class="catatan-kaki">${a.catatan}</p>` : ''}`;
const minggu = { 1: 'Minggu 1', 2: 'Minggu 2', 3: 'Minggu 3', 4: 'Minggu 4', 5: 'Minggu 5', 6: 'Minggu 6', 7: 'Minggu 7', 8: 'Minggu 8' };

/* ---------- daftar surat ---------- */
export function layarQuran() {
  const bl = [1, 2].find(m => SURAT.some(x => Math.ceil(x.minggu / 4) === m && ayatPaham(x.no) < x.ayat.length)) || 2, ini = SURAT.filter(x => Math.ceil(x.minggu / 4) === bl), no = new Set(ini.map(x => x.no));
  const kata = semuaKataData.filter(k => no.has(k.s)), total = kata.length, kenal = kata.filter(k => (S.kata[k.grup]?.k || 0) > 0).length, ulang = kataUlang().length, paham = ini.reduce((j, x) => j + ayatPaham(x.no), 0), ayat = ini.reduce((j, x) => j + x.ayat.length, 0), b = berikutQuran();
  const m = [...new Set(SURAT.map(x => x.minggu))];
  app.innerHTML = `${kepalaFokus('quran', 'Al-Qur\'an', 'Paham artinya langsung saat mendengar bacaan.')}
  <main class="wadah tumpuk">
    <p class="kabar">Surat bulan ${bl}: <b>${kenal}</b> dari ${total} kata sudah dikenali, <b>${paham}</b> dari ${ayat} ayat sudah dipahami tanpa teks.</p>
    ${bilahNilai(kenal / total)}
    <div class="aksi">${b ? `<a class="btn" href="${b.ke}">${{ baru: 'Latih', mulai: 'Lanjutkan', ulang: 'Ulangi', tes: 'Tes' }[b.kode]} ${b.nama}${b.kode === 'tes' ? '' : ` ayat ${b.n}`}</a>` : ''}${ulang ? `<a class="btn kedua" href="#ulang">Ulang ${Math.min(ulang, 10)} kata</a>` : ''}</div>
    ${m.map(w => `<section class="rak"><h2>${minggu[w]}</h2><ul>${SURAT.filter(x => x.minggu === w).map(x => { const p = ayatPaham(x.no), n = x.ayat.length; return `<li><a href="#surat-${x.no}"><span class="nama-arab" lang="ar" dir="rtl">${x.arab}</span><span class="nama"><b>${x.nama}</b><small>${p === n ? 'Semua ayat sudah paham' : p ? `${p} dari ${n} ayat sudah paham` : `${n} ayat, ${x.ayat.reduce((j, a) => j + a.kata.length, 0)} kata`}</small></span>${bilahNilai(p / n, 'pendek')}</a></li>`; }).join('')}</ul></section>`).join('')}
    <section class="rak"><h2>Latihan lain</h2><ul>
      <li><a class="baris-ke" href="#tes-semua"><span class="nama"><b>Tes campuran</b><small>Ayat acak dari surat yang sudah dilatih, qari acak</small></span>${ik('lanjut', 20)}</a></li>
      <li><a class="baris-ke" href="#salat"><span class="nama"><b>Dengar di salat sungguhan</b><small>Siaran resmi dari Masjid Nabawi dan Masjidil Haram</small></span>${ik('lanjut', 20)}</a></li>
      <li><a class="baris-ke" href="#nahwu"><span class="nama"><b>Nahwu dasar</b><small>Mengapa rabbuka, rabbaka, dan rabbika berbeda, dengan contoh ayat</small></span>${ik('lanjut', 20)}</a></li></ul></section>
    <p class="ingat">Arti per kata disusun Claude dan belum diperiksa ustadz. Terjemah tiap ayat dari Kementerian Agama RI. Bahasa Al-Qur'an adalah fusha. Untuk mengobrol, orang Saudi memakai logat daerahnya, yang ada di menu Percakapan dan Saudi Arabic Basic Course.</p>
  </main>`;
  pasangAksi({});
}

/* ---------- satu surat ---------- */
export function layarSurat(s) {
  const x = suratNo(s), id = S.set.qari, p = ayatPaham(s), n = x.ayat.length;
  const pj = x.ayat.map(a => waktu(id, s, a.n).reduce((j, w) => j + w[1] - w[0], 0)), maks = Math.max(...pj), b = x.ayat.find(a => ['ulang', 'mulai', 'baru'].includes(status(s, a.n).kode));
  app.innerHTML = `<header class="panggung f-quran"><div class="wadah">${kepala(x.nama, { balik: '#quran', ke: `${n} ayat` })}
    <p class="besar" lang="ar" dir="rtl">${x.arab}</p><p class="capaian">${p === n ? 'Semua ayat sudah Anda pahami tanpa teks. Masya Allah.' : p ? `${p} dari ${n} ayat sudah Anda pahami tanpa teks.` : 'Dengar bacaannya, pahami artinya tanpa melihat teks.'}</p>
    <ol class="peta ${n > 11 ? 'rapat' : ''}" aria-hidden="true">${x.ayat.map((a, k) => `<li class="${status(s, a.n).kode}"><span class="no">${a.n}</span><span class="jejak" style="width:calc((100% - ${n > 11 ? 0 : 24}px)*${Math.max(.12, pj[k] / maks).toFixed(3)})">${waktu(id, s, a.n).map(w => `<i style="--d:${Math.round((w[1] - w[0]) / 10)}"></i>`).join('')}</span></li>`).join('')}</ol>
    <div class="aksi">${b ? `<a class="btn" href="#ayat-${s}-${b.n}">${{ baru: 'Latih', mulai: 'Lanjutkan', ulang: 'Ulangi' }[status(s, b.n).kode]} ayat ${b.n}</a><a class="btn kedua" href="#tes-${s}">Tes tanpa teks</a>` : `<a class="btn" href="#tes-${s}">Tes tanpa teks</a>`}</div></div></header>
  <main class="wadah isi"><a class="simak" href="#simak-${s}">${ik('putar', 30)}<span><b>Simak satu surat</b><small>Arti tiap kata muncul tepat saat dibaca qari.</small></span></a>
    <ol class="daftar">${x.ayat.map(a => { const t = status(s, a.n); return `<li class="${t.kode}"><a href="#ayat-${s}-${a.n}"><span class="tanda"></span><span class="nama"><b>Ayat ${a.n}</b><small>${t.teks}</small></span>${ik('lanjut', 20)}</a></li>`; }).join('')}</ol></main>`;
  pasangAksi({});
}

/* ---------- latihan satu ayat: dengar, kenali kata, uji kata, jawab lisan ---------- */
export function layarAyat(s, n) {
  const a = ayatDi(s, n), x = suratNo(s), k0 = kunci(s, n), id = () => S.set.qari;
  let langkah = 1, pilih = 0, antre = [], ke = 0, soal = null;
  app.innerHTML = panggung('quran', '', pilihQari());
  const catat = l => { if ((S.latih[k0] || 0) < l) { S.latih[k0] = l; simpan(); } };
  const atas = l => { $('.kepala').innerHTML = kepala(`${x.nama} ayat ${n}`, { balik: `#surat-${s}`, ke: l ? `${l} dari 4` : '', langkah: l || 4, dari: 4 }); };
  const pentas = o => { $('.pentas').innerHTML = pita(s, n, o); };
  const bawah = h => { $('.isi').innerHTML = h; };
  const putarSemua = f => putarPenggal(id(), s, n, semuaKata(s, n), f), barisDari = i => a.baris.findIndex(b => b.includes(i));
  function l1() { langkah = 1; atas(1); pentas(); bawah('<h2>Dengar dulu tanpa teks</h2><p>Tangkap kata yang sudah Anda kenal. Makin panjang garisnya, makin lama kata itu dibaca.</p><button type="button" class="btn lebar" data-aksi="l2">Lihat kata dan artinya</button>'); }
  function l2(i = 0, bunyi = true) {
    langkah = 2; catat(2); atas(2); pilih = i; pentas({ teks: true, sorot: i, baris: barisDari(i) });
    const k = a.kata[i], akhir = i === a.kata.length - 1;
    bawah(`<div class="rinci"><span class="ar" lang="ar" dir="rtl">${k[0]}</span><h2>${k[1]}</h2><dl>${k[2] ? `<div><dt>Anda sudah kenal</dt><dd>${k[2]}</dd></div>` : ''}${k[3] ? `<div><dt>Bunyinya</dt><dd>${k[3]}</dd></div>` : ''}</dl></div>
      <button type="button" class="btn lebar" data-aksi="${akhir ? 'l3' : 'maju'}">${akhir ? 'Uji kata-kata ini' : 'Kata berikutnya'}</button><p class="ingat">Ketuk kata mana saja untuk mendengarnya lagi.</p>`);
    if (bunyi) putarPenggal(id(), s, n, [i], null, i);
  }
  function mulaiUji() {
    const unik = semuaKata(s, n).filter((i, y, r) => r.findIndex(j => a.kata[j][4] === a.kata[i][4]) === y), nilai = i => S.kata[a.kata[i][4]]?.b || 0;
    antre = acak(acak(unik).sort((p, q) => nilai(p) - nilai(q)).slice(0, 6)); ke = 0; l3();
  }
  function l3() {
    langkah = 3; catat(3); atas(3);
    const i = antre[ke], t = a.kata[i], baris = barisDari(i); soal = { i, t, baris, terjawab: false, opsi: opsiKata(t, a.kata) };
    $('.pentas').innerHTML = pita(s, n, { sorot: i, baris });
    bawah(`<p class="soal-ke">Kata ${ke + 1} dari ${antre.length}</p><h2>Kata yang menyala artinya apa?</h2><div class="opsi dua">${soal.opsi.map((o, y) => `<button type="button" data-aksi="jawab" data-x="${y}"><span>${o[1]}</span></button>`).join('')}</div><div class="balasan" aria-live="polite"></div><button type="button" class="tautan" data-aksi="ulangKata">Dengar kata ini saja</button>`);
    putarPenggal(id(), s, n, a.baris[baris]);
  }
  function jawab(el) {
    if (soal.terjawab) return; soal.terjawab = true;
    const benar = soal.opsi[el.dataset.x] === soal.t; nilaiKotak(S.kata, soal.t[4], benar); tandaiOpsi(soal.opsi.indexOf(soal.t), +el.dataset.x);
    $('.pentas').innerHTML = pita(s, n, { teks: true, sorot: soal.i, baris: soal.baris }); if (!benar) antre.push(soal.i);
    $('.balasan').innerHTML = `<p class="umpan ${benar ? 'ya' : 'tidak'}">${benar ? pujian() : 'Belum tepat. Kata ini akan ditanyakan lagi.'}</p><button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < antre.length ? 'Kata berikutnya' : 'Lanjut menjawab lisan'}</button>`;
    if (!benar) putarPenggal(id(), s, n, [soal.i], null, soal.i);
  }
  function l4() { langkah = 4; catat(4); atas(4); pentas(); bawah('<h2>Sebutkan artinya dengan suara Anda</h2><p>Dengarkan ayatnya tanpa teks, ucapkan artinya, lalu cocokkan.</p><button type="button" class="btn lebar" data-aksi="cocokkan">Cocokkan artinya</button>'); putarSemua(); }
  function cocokkan() { berhenti(); pentas({ teks: true }); bawah(`<p class="soal-ke">Terjemah Kementerian Agama</p>${terjemah(a)}<div class="aksi"><button type="button" class="btn" data-aksi="beres">Sudah sesuai</button><button type="button" class="btn kedua" data-aksi="l4">Belum, ulangi</button></div>`); }
  function beres() {
    berhenti(); catat(5); const pohon = tuntas('quran'), l = x.ayat.find(y => y.n > n && ['baru', 'mulai'].includes(status(s, y.n).kode)) || x.ayat.find(y => ['baru', 'mulai'].includes(status(s, y.n).kode));
    app.innerHTML = layarUsai({ fokus: 'quran', judul: `${x.nama} ayat ${n}`, balik: `#surat-${s}`, pohon, besar: 'Ayat ini sudah Anda latih', teks: l ? 'Teruskan ke ayat berikutnya, atau uji telinga Anda dengan suara qari lain.' : 'Semua ayat surat ini sudah dilatih. Saatnya tes tanpa teks.', tombol: l ? [{ t: `Latih ayat ${l.n}`, ke: `#ayat-${s}-${l.n}` }, { t: 'Tes yang sudah dilatih', ke: `#tes-${s}-terlatih` }] : [{ t: 'Tes tanpa teks', ke: `#tes-${s}` }] });
    pasangAksi({}); scrollTo(0, 0);
  }
  pasangAksi({
    laju: gantiLaju,
    putar() { if (sedangMain()) return berhenti(); if (langkah === 2 || langkah === 3) return putarPenggal(id(), s, n, a.baris[langkah === 2 ? barisDari(pilih) : soal.baris]); putarSemua(); },
    kata(el) { const i = +el.dataset.i; langkah === 2 ? l2(i) : putarPenggal(id(), s, n, [i], null, i); },
    l2: () => l2(0), maju: () => l2(pilih + 1), l3: mulaiUji, jawab, l4, cocokkan, beres, ulangKata: () => putarPenggal(id(), s, n, [soal.i], null, soal.i), lanjut() { ke++; ke < antre.length ? l3() : l4(); }
  });
  saatGantiQari(() => { siapkanAyat(id(), s, n).catch(() => {}); if (langkah === 1) l1(); else if (langkah === 2) l2(pilih, false); });
  siapkanAyat(id(), s, n).catch(() => {}); l1();
}
// Tiga pengecoh dari kelompok kata yang berbeda
function opsiKata(t, dekat) {
  const lain = [], ambil = k => { if (lain.length < 3 && k[4] !== t[4] && k[1] !== t[1] && !lain.some(y => y[4] === k[4] || y[1] === k[1])) lain.push(k); };
  acak(dekat).slice(0, 2).forEach(ambil); acak(SURAT.flatMap(y => y.ayat.flatMap(z => z.kata))).forEach(ambil);
  return acak([t, ...lain]);
}

/* ---------- ulang kata yang mulai terlupa ---------- */
export function layarUlang() {
  const antre = acak(kataUlang()).slice(0, 10).map(g => { const c = acak(semuaKataData.filter(k => k.grup === g))[0]; return { ...c, id: acak(QARI)[0].id }; });
  if (!antre.length) { app.innerHTML = layarUsai({ fokus: 'quran', judul: 'Ulang kata', balik: '#quran', pohon: false, besar: 'Tidak ada yang perlu diulang', teks: 'Kata yang Anda kuasai akan muncul lagi di sini sesudah 1, 3, 7, 14, lalu 30 hari.', tombol: [{ t: 'Kembali ke daftar surat', ke: '#quran' }] }); pasangAksi({}); return; }
  let ke = 0, soal = null, betul = 0;
  app.innerHTML = panggung('quran', '', '<div class="qari"><span>Qari</span><b></b></div>');
  function tanya() {
    const q = antre[ke], a = ayatDi(q.s, q.n), t = a.kata[q.i], baris = a.baris.findIndex(b => b.includes(q.i)); soal = { q, a, t, baris, terjawab: false, opsi: opsiKata(t, a.kata) };
    $('.kepala').innerHTML = kepala('Ulang kata', { balik: '#quran', ke: `${ke + 1} dari ${antre.length}`, langkah: ke, dari: antre.length }); $('.qari b').textContent = qariId(q.id).pendek;
    $('.pentas').innerHTML = pita(q.s, q.n, { id: q.id, sorot: q.i, baris });
    $('.isi').innerHTML = `<h2>Kata yang menyala artinya apa?</h2><div class="opsi dua">${soal.opsi.map((o, y) => `<button type="button" data-aksi="jawab" data-x="${y}"><span>${o[1]}</span></button>`).join('')}</div><div class="balasan" aria-live="polite"></div><button type="button" class="tautan" data-aksi="ulangKata">Dengar kata ini saja</button>`;
    if (antre[ke + 1]) siapkanAyat(antre[ke + 1].id, antre[ke + 1].s, antre[ke + 1].n).catch(() => {}); dengar();
  }
  const dengar = () => putarPenggal(soal.q.id, soal.q.s, soal.q.n, soal.a.baris[soal.baris]);
  pasangAksi({
    laju: gantiLaju, putar() { sedangMain() ? berhenti() : dengar(); }, ulangKata: () => putarPenggal(soal.q.id, soal.q.s, soal.q.n, [soal.q.i], null, soal.q.i), kata(el) { putarPenggal(soal.q.id, soal.q.s, soal.q.n, [+el.dataset.i], null, +el.dataset.i); },
    jawab(el) {
      if (soal.terjawab) return; soal.terjawab = true; const benar = soal.opsi[el.dataset.x] === soal.t; if (benar) betul++; nilaiKotak(S.kata, soal.t[4], benar); tandaiOpsi(soal.opsi.indexOf(soal.t), +el.dataset.x);
      $('.pentas').innerHTML = pita(soal.q.s, soal.q.n, { id: soal.q.id, teks: true, sorot: soal.q.i, baris: soal.baris });
      $('.balasan').innerHTML = `<p class="umpan ${benar ? 'ya' : 'tidak'}">${benar ? pujian() : 'Belum tepat.'} <span>Dari ${suratNo(soal.q.s).nama} ayat ${soal.q.n}.</span></p><button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < antre.length ? 'Kata berikutnya' : 'Lihat hasil'}</button>`;
    },
    lanjut() { ke++; if (ke < antre.length) { tanya(); scrollTo(0, 0); } else { berhenti(); app.innerHTML = layarUsai({ fokus: 'quran', judul: 'Ulang kata', balik: '#quran', pohon: tuntas('quran'), besar: `${betul} dari ${antre.length} kata masih Anda ingat`, teks: 'Yang benar akan muncul lagi beberapa hari ke depan. Yang belum, muncul lagi hari ini.', tombol: [{ t: 'Lanjut latihan', ke: '#quran' }] }); pasangAksi({}); } }
  });
  tanya();
}

/* ---------- tes tanpa teks, qari acak ---------- */
export function layarTes(s, terlatih) {
  const campur = s === 'semua', judul = campur ? 'Tes campuran' : `Tes ${suratNo(s).nama}`, balik = campur ? '#quran' : `#surat-${s}`;
  const semua = campur ? semuaAyat : suratNo(s).ayat.map(a => ({ s: +s, n: a.n })), terlatihSaja = semua.filter(x => S.latih[kunci(x.s, x.n)] >= 5 || (S.paham[kunci(x.s, x.n)] || []).length);
  const bahan = campur ? acak(terlatihSaja.length >= 3 ? terlatihSaja : semuaAyat.slice(0, 7)).slice(0, 10) : terlatih && terlatihSaja.length ? terlatihSaja : semua;
  const hasil = []; let ke = 0, soal = null, lalu = null;
  const rencana = acak(bahan).map(x => { const sudah = S.paham[kunci(x.s, x.n)] || [], baru = QARI.filter(q => !sudah.includes(q.id)), dari = (baru.length ? baru : QARI).filter(q => q.id !== lalu); lalu = acak(dari.length ? dari : QARI)[0].id; return { ...x, id: lalu }; });
  app.innerHTML = panggung('quran', '', '<div class="qari"><span>Qari</span><b></b></div>');
  function tanya() {
    const { s, n, id } = rencana[ke], a = ayatDi(s, n), dekat = suratNo(s).ayat.filter(y => y.n !== n && y.arti !== a.arti), jauh = SURAT.flatMap(y => y.ayat).filter(y => y.arti !== a.arti && y !== a && !dekat.includes(y));
    const lain = [...acak(dekat).slice(0, 3)]; for (const y of acak(jauh)) if (lain.length < 3 && !lain.some(z => z.arti === y.arti)) lain.push(y);
    soal = { s, n, id, a, opsi: acak([a, ...lain]), usai: null, terjawab: false };
    $('.kepala').innerHTML = kepala(judul, { balik, ke: `${ke + 1} dari ${rencana.length}`, langkah: ke, dari: rencana.length }); $('.qari b').textContent = qariId(id).nama;
    $('.pentas').innerHTML = pita(s, n, { id });
    $('.isi').innerHTML = `<h2>Ayat ini artinya apa?</h2><div class="opsi">${soal.opsi.map((o, y) => `<button type="button" data-aksi="jawab" data-x="${y}"><span>${tanpaCatatan(o.arti)}</span></button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
    const b = rencana[ke + 1]; if (b) siapkanAyat(b.id, b.s, b.n).catch(() => {}); dengar();
  }
  const dengar = () => { const q = soal; putarPenggal(q.id, q.s, q.n, semuaKata(q.s, q.n), () => { q.usai = q.usai || performance.now(); }); };
  function jawab(el) {
    if (soal.terjawab) return; soal.terjawab = true;
    const { s, n, id, a } = soal, k = kunci(s, n), benar = soal.opsi[el.dataset.x] === a, detik = soal.usai ? (performance.now() - soal.usai) / 1000 : 0; berhenti();
    if (benar) { S.paham[k] = [...new Set([...(S.paham[k] || []), id])]; delete S.ulang[k]; } else S.ulang[k] = 1;
    simpan(); hasil.push({ s, n, id, benar, detik }); tandaiOpsi(soal.opsi.indexOf(a), +el.dataset.x); $('.opsi').classList.add('ringkas'); $('.pentas').innerHTML = pita(s, n, { id, teks: true });
    $('.balasan').innerHTML = `<p class="umpan ${benar ? 'ya' : 'tidak'}">${benar ? (detik ? `Benar, ${koma(detik)} detik setelah ayat selesai.` : 'Benar, bahkan sebelum ayatnya selesai.') : 'Belum tepat. Dengarkan lagi sambil melihat arti tiap kata.'}</p><button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < rencana.length ? 'Ayat berikutnya' : 'Lihat hasil'}</button>`;
    scrollTo({ top: 0, behavior: 'smooth' }); if (!benar) putarPenggal(id, s, n, semuaKata(s, n));
  }
  function akhir() {
    berhenti(); const b = hasil.filter(h => h.benar), rata = b.length ? b.reduce((j, h) => j + h.detik, 0) / b.length : 0, salah = hasil.filter(h => !h.benar), urut = [...hasil].sort((p, q) => p.s - q.s || p.n - q.n);
    app.innerHTML = layarUsai({ fokus: 'quran', judul, balik, pohon: tuntas('quran'), besar: `${b.length} dari ${hasil.length} ayat Anda pahami tanpa teks`, teks: !b.length ? 'Latih ayatnya satu per satu, lalu tes lagi.' : rata < .05 ? 'Semuanya Anda jawab sebelum ayatnya selesai dibaca.' : `Rata-rata Anda menjawab ${koma(rata)} detik setelah ayat selesai.`,
      tombol: salah.length ? [{ t: `Latih ${campur ? suratNo(salah[0].s).nama + ' ' : ''}ayat ${salah[0].n}`, ke: `#ayat-${salah[0].s}-${salah[0].n}` }, { t: 'Tes lagi', aksi: 'lagi' }] : [{ t: 'Tes lagi, qari lain', aksi: 'lagi' }, { t: 'Kembali', ke: balik }],
      isi: `<ul class="hasil">${urut.map(h => `<li class="${h.benar ? 'benar' : 'keliru'}">${ik(h.benar ? 'benar' : 'keliru', 22)}<span class="nama">${campur ? suratNo(h.s).nama + ' ' : ''}ayat ${h.n}, ${h.benar ? 'paham' : 'perlu diulang'}<small>${qariId(h.id).nama}</small></span>${h.benar ? '' : `<a class="tautan" href="#ayat-${h.s}-${h.n}">Latih</a>`}</li>`).join('')}</ul>` });
    pasangAksi({ lagi: () => layarTes(s, terlatih) }); scrollTo(0, 0);
  }
  pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : dengar(); }, kata(el) { putarPenggal(soal.id, soal.s, soal.n, [+el.dataset.i], null, +el.dataset.i); }, jawab, lanjut() { ke++; if (ke < rencana.length) { tanya(); scrollTo(0, 0); } else akhir(); } });
  tanya();
}

/* ---------- simak satu surat ---------- */
export function layarSimak(s) {
  const x = suratNo(s), J = x.ayat.length; let n = 1;
  app.innerHTML = panggung('quran', kepala(`Simak ${x.nama}`, { balik: `#surat-${s}` }), pilihQari());
  $('.isi').innerHTML = `<p class="kini-arti kosong">Ketuk tombol putar. Arti tiap kata akan muncul di sini saat dibaca.</p><div class="loncat" role="group" aria-label="Pilih ayat">${x.ayat.map(a => `<button type="button" data-aksi="ke" data-n="${a.n}" aria-label="Ayat ${a.n}">${a.n}</button>`).join('')}</div>
    <div class="saklar-kotak"><label class="saklar">Tampilkan arti<input type="checkbox" id="s-arti" ${S.set.arti ? 'checked' : ''}></label><label class="saklar">Tampilkan tulisan Arab<input type="checkbox" id="s-ayat" ${S.set.ayat ? 'checked' : ''}></label></div><p class="ingat">Setelah terbiasa, matikan artinya, lalu tulisan Arabnya. Tujuannya paham hanya dari suara.</p>`;
  const kotak = $('.kini-arti');
  const tampil = () => { $('.kepala .ke').textContent = `Ayat ${n} dari ${J}`; $('.pentas').innerHTML = pita(s, n, { teks: S.set.ayat }); $$('.pentas .arti').forEach(e => e.remove()); $$('.loncat button').forEach(b => b.setAttribute('aria-current', +b.dataset.n === n)); };
  function jalan() {
    tampil(); const id = S.set.qari, w = waktu(id, s, n), a = x.ayat[n - 1], sinar = nyala(w); if (n < J) siapkanAyat(id, s, n + 1).catch(() => {});
    let akhir = -1;
    mainkan(siapkanAyat(id, s, n), { dari: Math.max(0, w[0][0] - 60), tiap(t) {
      sinar(t); let i = -1; w.forEach((y, k) => { if (t >= y[0] - 40) i = k; });
      if (i >= 0 && t !== Infinity && i !== akhir) { akhir = i; kotak.classList.toggle('kosong', !S.set.arti); kotak.textContent = S.set.arti ? a.kata[i][1] : 'Arti disembunyikan. Sebutkan sendiri di dalam hati.'; }
    }, selesai() { if (n < J) { n++; jalan(); } else { n = 1; tampil(); kotak.classList.add('kosong'); kotak.textContent = tuntas('quran') ? 'Selesai satu surat. Pohon kurma hari ini sudah tumbuh.' : 'Selesai satu surat. Ketuk putar untuk mengulang.'; } } });
  }
  pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : jalan(); }, ke(el) { n = +el.dataset.n; jalan(); }, kata(el) { putarPenggal(S.set.qari, s, n, [+el.dataset.i], null, +el.dataset.i); } });
  $('#s-arti').onchange = e => { S.set.arti = e.target.checked; simpan(); };
  $('#s-ayat').onchange = e => { S.set.ayat = e.target.checked; simpan(); sedangMain() ? jalan() : tampil(); };
  saatGantiQari(tampil); tampil(); siapkanAyat(S.set.qari, s, 1).catch(() => {});
}

/* ---------- salat sungguhan ---------- */
export function layarSalat() {
  const kenal = SURAT.filter(x => ayatPaham(x.no) > 0);
  app.innerHTML = `<header class="panggung f-quran"><div class="wadah">${kepala('Dengar di salat sungguhan', { balik: '#quran' })}<p class="capaian">Tidak ada teks dan tidak ada jeda. Tangkap satu kata yang Anda kenal, lalu kata berikutnya.</p></div></header>
  <main class="wadah tumpuk"><section class="tonton"><h2>${SIARAN.salat.judul}</h2><p>Rekaman resmi, sekitar ${SIARAN.salat.menit} menit. Putar bagian bacaan yang dikeraskan.</p><button type="button" class="layar-video" data-aksi="video" data-src="${SIARAN.salat.id}?rel=0">${ik('putar', 40)}<span>Putar dari YouTube</span></button></section>
    <section class="tonton"><h2>Siaran langsung Masjid Nabawi</h2><p>24 jam, termasuk salat berjemaah dan sebagian halaqah.</p><button type="button" class="layar-video" data-aksi="video" data-src="live_stream?channel=${SIARAN.madinah}">${ik('putar', 40)}<span>Buka siaran langsung</span></button></section>
    <section class="tonton"><h2>Siaran Masjidil Haram</h2><p>Kanal resminya hanya bisa dibuka di YouTube.</p><a class="btn kedua" href="${SIARAN.makkah}" target="_blank" rel="noopener">Buka di YouTube ${ik('buka', 18)}</a></section>
    <section><h2>Yang bisa Anda tangkap</h2><p>${kenal.length ? `Anda sudah mengenal ${kenal.map(x => x.nama).join(', ')}. Al-Fatihah selalu dibaca di setiap rakaat.` : 'Mulai dari Al-Fatihah. Surat itu dibaca di setiap rakaat.'}</p></section></main>`;
  pasangAksi({ video: bukaVideo });
}
export function bukaVideo(el) {
  const f = document.createElement('iframe'); f.className = 'video'; f.src = 'https://www.youtube-nocookie.com/embed/' + el.dataset.src + (el.dataset.src.includes('?') ? '&' : '?') + 'autoplay=1';
  f.title = 'Pemutar video YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true; el.replaceWith(f);
}
