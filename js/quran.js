// Fokus 1: memahami bacaan Al-Qur'an dengan mendengar
import { gambar } from './gambar.js';
import { app, $, $$, S, simpan, ik, acak, koma, kepala, tandaiOpsi, pujian, tuntas, pasangAksi, nilaiKotak, hitungHari, hariKe, tanggal, waktunyaUlang } from './alat.js';
import { SURAT, QARI } from '../data/quran.js';
import { SIARAN } from '../data/kajian.js';
import { qariId, qariSiap, suratNo, ayatDi, waktu, kataPada, pita, nyala, putarPenggal, semuaKata, siapkanAyat, ujungkan, mainkan, berhenti, sedangMain } from './suara.js';
import { kepalaFokus, panggung, gantiLaju, layarUsai, bilahNilai } from './bingkai.js';
import { PASANGAN, bunyiLulus } from './bunyi.js';
import { infoSurat, suratPokok, bagianSurat, potonganAyat } from './mushaf.js';
import { daftarSemua, pasangJuz, berikutBaca } from './baca.js';
import { kolomCari, bukaCari } from './cari.js';

const kunci = (s, n) => `${s}:${n}`;
// tahap pertama: 22 surat untuk tiga bulan pertama. Sesudahnya: sisa surat Juz 30.
export const suratAwal = SURAT.filter(x => x.minggu <= 12), suratLanjut = SURAT.filter(x => x.minggu > 12);
export const semuaAyat = SURAT.flatMap(x => x.ayat.map(a => ({ s: x.no, n: a.n })));
export const semuaKataData = SURAT.flatMap(x => x.ayat.flatMap(a => a.kata.map((k, i) => ({ s: x.no, n: a.n, i, ar: k[0], arti: k[1], grup: k[4] }))));
export const petaKata = Object.fromEntries(semuaKataData.map(k => [k.arti, k.grup]));
let grupPokok = null; export const adaGrup = g => (grupPokok = grupPokok || new Set(semuaKataData.map(k => k.grup))).has(g);

export function status(s, n) {
  const k = kunci(s, n), p = (S.paham[k] || []).length;
  if (S.ulang[k] === 1) return { kode: 'ulang', teks: 'Perlu diulang' };
  if (S.ulang[k]) return { kode: 'kenal', teks: 'Sudah diulang, tinggal dites lagi' };
  if (p) return { kode: 'paham', teks: `Paham dari ${p} qari` };
  if (S.latih[k] >= 5) return { kode: 'kenal', teks: 'Sudah dilatih, belum dites' };
  if (S.latih[k] > 1) return { kode: 'mulai', teks: 'Baru sebagian dilatih' };
  return { kode: 'baru', teks: 'Belum dilatih' };
}
export const ayatPaham = s => suratNo(s).ayat.filter(a => status(s, a.n).kode === 'paham').length;
// jumlah ayat yang sudah dipahami per surat, dihitung dari catatan saja, jadi isi suratnya tidak perlu dibuka
export function pahamPerSurat() { const H = {}; for (const k in S.paham) if (S.paham[k].length && !S.ulang[k]) { const s = k.split(':')[0]; H[s] = (H[s] || 0) + 1; } return H; }
export const jumlahPaham = () => Object.values(pahamPerSurat()).reduce((j, n) => j + n, 0);
// dikenali lewat latihan ayat, atau lewat 300 kata tersering
const dikenali = () => { const G = new Set(S.ringkas.grup || []); return k => (S.kata[k.grup]?.k || 0) > 0 || G.has(k.grup); };
export const kataUlang = () => [...new Set(semuaKataData.map(k => k.grup))].filter(g => S.kata[g] && waktunyaUlang(S.kata[g]));
export function berikutQuran() {
  for (const x of SURAT) for (const a of x.ayat) if (['ulang', 'mulai', 'baru'].includes(status(x.no, a.n).kode)) return { s: x.no, n: a.n, nama: x.nama, ke: `#ayat-${x.no}-${a.n}`, kode: status(x.no, a.n).kode };
  const belum = SURAT.find(x => ayatPaham(x.no) < x.ayat.length);
  return belum ? { s: belum.no, n: 1, nama: belum.nama, ke: `#tes-${belum.no}`, kode: 'tes' } : null;
}
// mencatat jawaban satu kata. Kata yang tidak ada di Al-Fatihah dan Juz 30 dicatat beserta tempatnya, supaya bisa muncul di Ulangan pintar.
function catatKata(s, n, i, k, benar) {
  const g = k[4], kerap = g.startsWith('k:') ? g.slice(2) : ''; if (kerap && S.kerap[kerap]) return nilaiKotak(S.kerap, kerap, benar);
  if (!adaGrup(g) && g !== 'h') S.asal[g] = [+s, +n, i, k[0], k[1]]; if (g !== 'h') nilaiKotak(S.kata, g, benar);
}
// surat yang waktunya dites tanpa teks: semua ayatnya sudah dilatih, atau sudah ada enam ayat terlatih yang belum dites
export const suratSiapTes = () => SURAT.map(x => { const k = x.ayat.map(a => status(x.no, a.n).kode), sisa = k.filter(y => y === 'kenal').length; return { x, sisa, siap: sisa >= 6 || (sisa > 0 && k.every(y => y === 'kenal' || y === 'paham')) }; }).find(y => y.siap);
export const pilihQari = () => `<label class="qari" for="qari"><span>Qari</span><select id="qari">${QARI.map(q => `<option value="${q.id}" ${q.id === S.set.qari ? 'selected' : ''}>${q.pendek}</option>`).join('')}</select></label>`;
export const saatGantiQari = f => { const e = $('#qari'); if (e) e.onchange = () => { berhenti(); S.set.qari = e.value; simpan(); f(); }; };
const tanpaCatatan = s => s.replace(/\[\d+\]/g, '');
const terjemah = a => `<p class="terjemah">${a.arti}</p>${a.catatan ? `<p class="catatan-kaki">${a.catatan}</p>` : ''}`;
const bulanDari = x => Math.ceil(x.minggu / 4);

/* ---------- daftar surat ---------- */
const JUZ30 = SURAT.filter(x => x.no >= 78).sort((p, q) => p.no - q.no);
const barisSurat = x => { const p = ayatPaham(x.no), n = x.ayat.length; return `<li><a href="#surat-${x.no}"><span class="nama-arab" lang="ar" dir="rtl">${x.arab}</span><span class="nama"><b>${x.nama}</b><small>${p === n ? 'Semua ayat sudah paham' : p ? `${p} dari ${n} ayat sudah paham` : `Surat ${x.no}, ${n} ayat`}</small></span>${bilahNilai(p / n, 'pendek')}</a></li>`; };
const rak = (judul, l) => `<section class="rak">${judul ? `<h2>${judul}</h2>` : ''}<ul>${l.map(barisSurat).join('')}</ul></section>`;
const DAFTAR = {
  semua: ['Semua surat', () => daftarSemua()],
  juz30: ['Juz 30', () => { const p = JUZ30.reduce((j, x) => j + ayatPaham(x.no), 0), n = JUZ30.reduce((j, x) => j + x.ayat.length, 0); return `<p class="ket-daftar">Lengkap, dari An-Naba' sampai An-Nas: ${JUZ30.length} surat, ${n} ayat${p ? `, <b>${p}</b> ayat sudah paham` : ''}.</p>${rak('', JUZ30)}`; }],
  urut: ['Urutan belajar', () => `<p class="ket-daftar">Dari yang pendek dan sering terdengar di salat, sampai yang panjang.</p>${[...new Set(suratAwal.map(x => x.minggu))].map(w => rak(`Minggu ${w}`, suratAwal.filter(x => x.minggu === w))).join('')}${[...new Set(suratLanjut.map(bulanDari))].map(b => rak(`Bulan ${b}`, suratLanjut.filter(x => bulanDari(x) === b))).join('')}`]
};
export function layarQuran() {
  const bulan = [...new Set(SURAT.map(bulanDari))], bl = bulan.find(m => SURAT.some(x => bulanDari(x) === m && ayatPaham(x.no) < x.ayat.length)) || bulan[bulan.length - 1], ini = SURAT.filter(x => bulanDari(x) === bl), no = new Set(ini.map(x => x.no));
  const kata = semuaKataData.filter(k => no.has(k.s)), total = kata.length, kenal = kata.filter(dikenali()).length, ulang = kataUlang().length, paham = ini.reduce((j, x) => j + ayatPaham(x.no), 0), ayat = ini.reduce((j, x) => j + x.ayat.length, 0), b = berikutQuran(), telinga = bunyiLulus(), lagi = b ? null : berikutBaca();
  app.innerHTML = `${kepalaFokus('quran', 'Al-Qur\'an', 'Paham artinya langsung saat mendengar bacaan.')}
  <main class="wadah tumpuk">
    ${kolomCari()}
    <p class="kabar">Surat bulan ${bl}: <b>${kenal}</b> dari ${total} kata sudah dikenali, <b>${paham}</b> dari ${ayat} ayat sudah dipahami tanpa teks.</p>
    ${bilahNilai(kenal / total)}
    <div class="aksi">${b ? `<a class="btn" href="${b.ke}">${{ baru: 'Latih', mulai: 'Lanjutkan', ulang: 'Ulangi', tes: 'Tes' }[b.kode]} ${b.nama}${b.kode === 'tes' ? '' : ` ayat ${b.n}`}</a>` : lagi ? `<a class="btn" href="${lagi.ke}">${lagi.nama}</a>` : ''}${ulang || Object.keys(S.kerap).length ? `<a class="btn kedua" href="#ulangan">Ulangan pintar</a>` : ''}</div>
    <ul class="dua-jalan"><li><a href="#kerap">${gambar('kerap')}<b>300 kata tersering</b><small>${S.ringkas.kenal ? `${koma(S.ringkas.persen)}% kata sudah Anda kenal` : 'Membuka 75% dari semua kata'}</small>${bilahNilai((S.ringkas.persen || 0) / 100)}</a></li><li><a href="#bunyi">${gambar('bunyi')}<b>Latihan telinga</b><small>${telinga ? `${telinga} dari ${PASANGAN.length} pasang bunyi mirip sudah lulus` : 'Membedakan delapan pasang bunyi yang mirip'}</small>${bilahNilai(telinga / PASANGAN.length)}</a></li></ul>
    <div class="ruas pilih-daftar" role="group" aria-label="Daftar surat">${['juz30', 'semua', 'urut'].map(k => [k, DAFTAR[k]]).map(([k, [t]]) => `<button type="button" data-aksi="daftar" data-k="${k}">${t}</button>`).join('')}</div>
    <div class="daftar-surat tumpuk"></div>
    <section class="rak"><h2>Latihan lain</h2><ul>
      <li><a class="baris-ke" href="#tes-semua">${gambar('tes')}<span class="nama"><b>Tes campuran</b><small>Ayat acak dari surat yang sudah dilatih, qari acak</small></span>${ik('lanjut', 20)}</a></li>
      <li><a class="baris-ke" href="#salat">${gambar('salat')}<span class="nama"><b>Dengar di salat sungguhan</b><small>Siaran resmi dari Masjid Nabawi dan Masjidil Haram</small></span>${ik('lanjut', 20)}</a></li>
      <li><a class="baris-ke" href="#nahwu">${gambar('nahwu', 'nahwu')}<span class="nama"><b>Nahwu dasar</b><small>Mengapa rabbuka, rabbaka, dan rabbika berbeda, dengan contoh ayat</small></span>${ik('lanjut', 20)}</a></li></ul></section>
    <p class="ingat">Arti per kata disusun Claude dan belum diperiksa ustadz. Terjemah tiap ayat dari Kementerian Agama RI. Bahasa Al-Qur'an adalah fusha. Untuk mengobrol, orang Saudi memakai logat daerahnya, yang ada di menu Percakapan dan Saudi Arabic Basic Course.</p>
  </main>`;
  if (S.terakhir.length && infoSurat(S.terakhir[0])) $('.dua-jalan').insertAdjacentHTML('beforebegin', lanjutBaca());
  const isi = () => { const k = DAFTAR[S.set.daftar] ? S.set.daftar : 'juz30'; $('.daftar-surat').innerHTML = DAFTAR[k][1](); $$('.pilih-daftar button').forEach(e => e.setAttribute('aria-pressed', e.dataset.k === k)); if (k === 'semua') pasangJuz(); };
  isi(); pasangAksi({ cari: bukaCari, daftar(el) { S.set.daftar = el.dataset.k; simpan(); isi(); } });
}

const lanjutBaca = () => { const [s, b] = S.terakhir, x = infoSurat(s); return `<a class="simak lanjut-baca" href="#baca-${s}-${b}">${gambar('baca')}<span><b>Lanjutkan membaca ${x.nama}</b><small>${x.bagian > 1 ? `Bagian ${b} dari ${x.bagian}` : `${x.ayat} ayat`}, dengan arti tiap kata</small></span></a>`; };

/* ---------- satu surat ---------- */
export function layarSurat(s) {
  const x = suratNo(s), id = S.set.qari, p = ayatPaham(s), n = x.ayat.length;
  const pj = x.ayat.map(a => waktu(id, s, a.n).reduce((j, w) => j + w[1] - w[0], 0)), maks = Math.max(...pj), b = x.ayat.find(a => ['ulang', 'mulai', 'baru'].includes(status(s, a.n).kode));
  app.innerHTML = `<header class="panggung f-quran"><div class="wadah">${kepala(x.nama, { balik: '#quran', ke: `${n} ayat` })}
    <p class="besar" lang="ar" dir="rtl">${x.arab}</p><p class="capaian">${p === n ? 'Semua ayat sudah Anda pahami tanpa teks. Masya Allah.' : p ? `${p} dari ${n} ayat sudah Anda pahami tanpa teks.` : 'Dengar bacaannya, pahami artinya tanpa melihat teks.'}</p>
    <ol class="peta ${n > 11 ? 'rapat' : ''} ${n > 26 ? 'dua' : ''}" ${n > 26 ? `style="--b:${Math.ceil(n / 2)}"` : ''} aria-hidden="true">${x.ayat.map((a, k) => `<li class="${status(s, a.n).kode}"><span class="no">${a.n}</span><span class="jejak" style="width:calc((100% - ${n > 11 ? 0 : 24}px)*${Math.max(.12, pj[k] / maks).toFixed(3)})">${waktu(id, s, a.n).map(w => `<i style="--d:${Math.round((w[1] - w[0]) / 10)}"></i>`).join('')}</span></li>`).join('')}</ol>
    <div class="aksi">${b ? `<a class="btn" href="#ayat-${s}-${b.n}">${{ baru: 'Latih', mulai: 'Lanjutkan', ulang: 'Ulangi' }[status(s, b.n).kode]} ayat ${b.n}</a><a class="btn kedua" href="#tes-${s}">Tes tanpa teks</a>` : `<a class="btn" href="#tes-${s}">Tes tanpa teks</a>`}</div></div></header>
  <main class="wadah isi"><a class="simak" href="#baca-${s}">${ik('buku', 30)}<span><b>Baca dan dengar</b><small>Semua ayatnya, dengan arti di bawah tiap kata dan terjemahnya.</small></span></a><a class="simak" href="#simak-${s}">${ik('putar', 30)}<span><b>Simak satu surat</b><small>Arti tiap kata muncul tepat saat dibaca qari.</small></span></a>
    <ol class="daftar">${x.ayat.map(a => { const t = status(s, a.n); return `<li class="${t.kode}"><a href="#ayat-${s}-${a.n}"><span class="tanda"></span><span class="nama"><b>Ayat ${a.n}</b><small>${t.teks}</small></span>${ik('lanjut', 20)}</a></li>`; }).join('')}</ol></main>`;
  pasangAksi({});
}

/* ---------- latihan satu ayat: dengar, kenali kata, uji kata, jawab lisan ---------- */
export function layarAyat(s, n) {
  const a = ayatDi(s, n), x = suratNo(s), k0 = kunci(s, n), id = () => S.set.qari;
  // ayat panjang dilatih sepotong-sepotong. Potongan terakhir yang dibuka diingat.
  const P = potonganAyat(a), banyak = P.length; let ptg = banyak > 1 ? Math.min(S.potong[k0] || 0, banyak - 1) : 0;
  const barisP = () => banyak > 1 ? P[ptg] : null, kataP = () => P[ptg].flatMap(i => a.baris[i]);
  let langkah = 1, pilih = 0, antre = [], ke = 0, soal = null;
  app.innerHTML = panggung('quran', '', pilihQari());
  const catat = l => { if ((S.latih[k0] || 0) < l) { S.latih[k0] = l; simpan(); } };
  const atas = l => { $('.kepala').innerHTML = kepala(`${x.nama} ayat ${n}`, { balik: `#surat-${s}`, ke: !l ? '' : banyak > 1 && l < 4 ? `${ptg + 1} dari ${banyak}` : `${l} dari 4`, ...(banyak > 1 && l < 4 ? { langkah: ptg + 1, dari: banyak + 1 } : { langkah: l || 4, dari: 4 }) }); };
  const pentas = o => { $('.pentas').innerHTML = pita(s, n, { ...o, potong: langkah < 4 ? barisP() : null }); };
  const bawah = h => { $('.isi').innerHTML = h; };
  const putarSemua = f => putarPenggal(id(), s, n, langkah < 4 ? kataP() : semuaKata(s, n), f), barisDari = i => a.baris.findIndex(b => b.includes(i));
  function l1() { langkah = 1; atas(1); pentas(); bawah(`<h2>Dengar dulu tanpa teks</h2><p>${banyak > 1 ? `Ayat ini panjang, jadi dilatih dalam ${banyak} potongan. Ini potongan ${ptg + 1}.` : 'Tangkap kata yang sudah Anda kenal. Makin panjang garisnya, makin lama kata itu dibaca.'}</p><button type="button" class="btn lebar" data-aksi="l2">Lihat kata dan artinya</button>${banyak > 1 ? `<div class="loncat" role="group" aria-label="Pilih potongan">${P.map((_, i) => `<button type="button" data-aksi="potongan" data-i="${i}" aria-label="Potongan ${i + 1}" ${i === ptg ? 'aria-current="true"' : ''}>${i + 1}</button>`).join('')}</div>` : ''}`); }
  function l2(i = kataP()[0], bunyi = true) {
    langkah = 2; catat(2); atas(2); pilih = i; pentas({ teks: true, sorot: i, baris: barisDari(i) });
    const k = a.kata[i], kp = kataP(), akhir = i === kp[kp.length - 1];
    bawah(`<div class="rinci"><span class="ar" lang="ar" dir="rtl">${k[0]}</span><h2>${k[1]}</h2><dl>${k[2] ? `<div><dt>Anda sudah kenal</dt><dd>${k[2]}</dd></div>` : ''}${k[3] ? `<div><dt>Bunyinya</dt><dd>${k[3]}</dd></div>` : ''}</dl></div>
      <button type="button" class="btn lebar" data-aksi="${akhir ? 'l3' : 'maju'}">${akhir ? 'Uji kata-kata ini' : 'Kata berikutnya'}</button><p class="ingat">Ketuk kata mana saja untuk mendengarnya lagi.</p>`);
    if (bunyi) putarPenggal(id(), s, n, [i], null, i);
  }
  function mulaiUji() {
    const unik = kataP().filter((i, y, r) => r.findIndex(j => a.kata[j][4] === a.kata[i][4]) === y), nilai = i => S.kata[a.kata[i][4]]?.b || 0;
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
    const benar = soal.opsi[el.dataset.x] === soal.t; catatKata(s, n, soal.i, soal.t, benar); tandaiOpsi(soal.opsi.indexOf(soal.t), +el.dataset.x);
    $('.pentas').innerHTML = pita(s, n, { teks: true, sorot: soal.i, baris: soal.baris }); if (!benar) antre.push(soal.i);
    $('.balasan').innerHTML = `<p class="umpan ${benar ? 'ya' : 'tidak'}">${benar ? pujian() : 'Belum tepat. Kata ini akan ditanyakan lagi.'}</p><button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < antre.length ? 'Kata berikutnya' : ptg < banyak - 1 ? 'Potongan berikutnya' : 'Lanjut menjawab lisan'}</button>`;
    if (!benar) putarPenggal(id(), s, n, [soal.i], null, soal.i);
  }
  function pindah(i) { ptg = i; S.potong[k0] = i; simpan(); l1(); scrollTo(0, 0); }
  function l4() { langkah = 4; catat(4); atas(4); pentas(); bawah('<h2>Sebutkan artinya dengan suara Anda</h2><p>Dengarkan ayatnya tanpa teks, ucapkan artinya, lalu cocokkan.</p><button type="button" class="btn lebar" data-aksi="cocokkan">Cocokkan artinya</button>'); putarSemua(); }
  function cocokkan() { berhenti(); pentas({ teks: true }); bawah(`<p class="soal-ke">Terjemah Kementerian Agama</p>${terjemah(a)}<div class="aksi"><button type="button" class="btn" data-aksi="beres">Sudah sesuai</button><button type="button" class="btn kedua" data-aksi="l4">Belum, ulangi</button></div>`); }
  function beres() {
    berhenti(); delete S.potong[k0]; catat(5); if (S.ulang[k0]) S.ulang[k0] = 2; hitungHari('ay'); const pohon = tuntas('quran'), l = x.ayat.find(y => y.n > n && ['baru', 'mulai'].includes(status(s, y.n).kode)) || x.ayat.find(y => ['baru', 'mulai'].includes(status(s, y.n).kode));
    app.innerHTML = layarUsai({ fokus: 'quran', judul: `${x.nama} ayat ${n}`, balik: `#surat-${s}`, pohon, besar: 'Ayat ini sudah Anda latih', teks: l ? 'Teruskan ke ayat berikutnya, atau uji telinga Anda dengan suara qari lain.' : 'Semua ayat surat ini sudah dilatih. Saatnya tes tanpa teks.', tombol: !l ? [{ t: 'Tes tanpa teks', ke: `#tes-${s}-sisa` }] : S.program.lama && (hariKe(tanggal()).ay || 0) >= (S.program.rencana?.jatah.ayat || 1) ? [{ t: 'Kembali ke program', ke: '#program' }, { t: `Latih ayat ${l.n}`, ke: `#ayat-${s}-${l.n}` }] : [{ t: `Latih ayat ${l.n}`, ke: `#ayat-${s}-${l.n}` }, { t: 'Tes yang sudah dilatih', ke: `#tes-${s}-terlatih` }] });
    pasangAksi({}); scrollTo(0, 0);
  }
  pasangAksi({
    laju: gantiLaju,
    putar() { if (sedangMain()) return berhenti(); if (langkah === 2 || langkah === 3) return putarPenggal(id(), s, n, a.baris[langkah === 2 ? barisDari(pilih) : soal.baris]); putarSemua(); },
    kata(el) { const i = +el.dataset.i; langkah === 2 ? l2(i) : putarPenggal(id(), s, n, [i], null, i); },
    potongan(el) { berhenti(); pindah(+el.dataset.i); }, l2: () => l2(), maju: () => l2(pilih + 1), l3: mulaiUji, jawab, l4, cocokkan, beres, ulangKata: () => putarPenggal(id(), s, n, [soal.i], null, soal.i), lanjut() { ke++; if (ke < antre.length) l3(); else if (ptg < banyak - 1) pindah(ptg + 1); else l4(); }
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

/* ---------- tes tanpa teks, qari acak ---------- */
// mode: 'terlatih' hanya ayat yang sudah dilatih, 'sisa' hanya yang sudah dilatih dan belum lulus (ditambah ayat yang sudah lulus sampai empat soal)
// 'b3' = hanya bagian ketiga surat itu
const PANJANG = 20, acakSatu = l => l[Math.floor(Math.random() * l.length)], kataPotong = (a, p) => p.flatMap(i => a.baris[i]), artiPotong = (a, p) => { const t = kataPotong(a, p).map(i => a.kata[i][1]).join(' ').replace(/(^| )(\S+) \2(?= |$)/gi, '$1$2'); return t[0].toUpperCase() + t.slice(1); };
export function layarTes(s, mode) {
  const bag = s !== 'semua' && /^b\d+$/.test(mode || '') ? bagianSurat(s)[mode.slice(1) - 1] : null;
  const campur = s === 'semua', judul = campur ? 'Tes campuran' : `Tes ${suratNo(s).nama}`, balik = campur ? '#quran' : bag ? `#baca-${s}-${mode.slice(1)}` : `#surat-${s}`;
  const semua = campur ? semuaAyat : suratNo(s).ayat.filter(a => !bag || (a.n >= bag[0] && a.n <= bag[1])).map(a => ({ s: +s, n: a.n })), terlatihSaja = semua.filter(x => S.latih[kunci(x.s, x.n)] >= 5 || (S.paham[kunci(x.s, x.n)] || []).length);
  const kode = x => status(x.s, x.n).kode, belum = semua.filter(x => kode(x) === 'kenal');
  const bahan = campur ? acak(terlatihSaja.length >= 3 ? terlatihSaja : semuaAyat.slice(0, 7)).slice(0, 10) : mode === 'terlatih' && terlatihSaja.length ? terlatihSaja : mode === 'sisa' && belum.length ? [...belum, ...acak(semua.filter(x => kode(x) === 'paham')).slice(0, Math.max(0, 4 - belum.length))] : semua;
  // paling banyak 20 ayat sekali tes. Didahulukan yang sudah dilatih dan belum dites, lalu yang paling sedikit qarinya.
  const berat = x => ({ ulang: 0, kenal: 0, mulai: 1, baru: 1 }[kode(x)] ?? 2 + (S.paham[kunci(x.s, x.n)] || []).length), pilihan = bahan.length > 20 ? acak(bahan).sort((p, q) => berat(p) - berat(q)).slice(0, 20) : bahan;
  const hasil = []; let ke = 0, soal = null, lalu = null;
  const rencana = acak(pilihan).map(x => { const sudah = S.paham[kunci(x.s, x.n)] || [], semuaQari = qariSiap(undefined, suratPokok(x.s) ? 0 : x.s), baru = semuaQari.filter(q => !sudah.includes(q.id)), dari = (baru.length ? baru : semuaQari).filter(q => q.id !== lalu); lalu = acak(dari.length ? dari : semuaQari)[0].id; return { ...x, id: lalu }; });
  app.innerHTML = panggung('quran', '', '<div class="qari"><span>Qari</span><b></b></div>');
  function tanya() {
    const { s, n, id } = rencana[ke], a = ayatDi(s, n), dekat = suratNo(s).ayat.filter(y => y.n !== n && y.arti !== a.arti), jauh = SURAT.flatMap(y => y.ayat).filter(y => y.arti !== a.arti && y !== a && !dekat.includes(y));
    const lain = [...acak(dekat).slice(0, 3)]; for (const y of acak(jauh)) if (lain.length < 3 && !lain.some(z => z.arti === y.arti)) lain.push(y);
    // ayat panjang ditanyakan sepotong saja, dengan arti kata demi kata
    const ptg = a.kata.length > PANJANG ? acakSatu(potonganAyat(a)) : null, isi = ptg ? { arti: artiPotong(a, ptg) } : a;
    if (ptg) { const M = [isi.arti], sejenis = [...acak(suratNo(s).ayat.filter(y => y.n !== n && y.kata.length > 5)), ...acak(semuaAyat.map(y => ayatDi(y.s, y.n)).filter(y => y.kata.length > 5))]; for (const y of sejenis) { if (M.length > 3) break; const t = artiPotong(y, acakSatu(potonganAyat(y))); if (!M.includes(t)) M.push(t); } lain.splice(0, 3, ...M.slice(1).map(t => ({ arti: t }))); }
    soal = { s, n, id, a, isi, ptg, kata: ptg ? kataPotong(a, ptg) : semuaKata(s, n), opsi: acak([isi, ...lain]), usai: null, terjawab: false };
    $('.kepala').innerHTML = kepala(judul, { balik, ke: `${ke + 1} dari ${rencana.length}`, langkah: ke, dari: rencana.length }); $('.qari b').textContent = qariId(id).nama;
    $('.pentas').innerHTML = pita(s, n, { id, potong: ptg });
    $('.isi').innerHTML = `<h2>${ptg ? 'Potongan ayat ini artinya apa, kata demi kata?' : 'Ayat ini artinya apa?'}</h2><div class="opsi">${soal.opsi.map((o, y) => `<button type="button" data-aksi="jawab" data-x="${y}"><span>${tanpaCatatan(o.arti)}</span></button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
    const b = rencana[ke + 1]; if (b) siapkanAyat(b.id, b.s, b.n).catch(() => {}); dengar();
  }
  const dengar = () => { const q = soal; putarPenggal(q.id, q.s, q.n, q.kata, () => { q.usai = q.usai || performance.now(); }); };
  function jawab(el) {
    if (soal.terjawab) return; soal.terjawab = true;
    const { s, n, id, isi, ptg } = soal, k = kunci(s, n), benar = soal.opsi[el.dataset.x] === isi, detik = soal.usai ? (performance.now() - soal.usai) / 1000 : 0; berhenti();
    if (benar) { S.paham[k] = [...new Set([...(S.paham[k] || []), id])]; delete S.ulang[k]; } else S.ulang[k] = 1;
    simpan(); hasil.push({ s, n, id, benar, detik }); tandaiOpsi(soal.opsi.indexOf(isi), +el.dataset.x); $('.opsi').classList.add('ringkas'); $('.pentas').innerHTML = pita(s, n, { id, teks: true, potong: ptg });
    $('.balasan').innerHTML = `<p class="umpan ${benar ? 'ya' : 'tidak'}">${benar ? (detik ? `Benar, ${koma(detik)} detik setelah ${ptg ? 'potongannya' : 'ayat'} selesai.` : `Benar, bahkan sebelum ${ptg ? 'potongannya' : 'ayatnya'} selesai.`) : 'Belum tepat. Dengarkan lagi sambil melihat arti tiap kata.'}</p><button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < rencana.length ? 'Ayat berikutnya' : 'Lihat hasil'}</button>`;
    scrollTo({ top: 0, behavior: 'smooth' }); if (!benar) putarPenggal(id, s, n, soal.kata);
  }
  function akhir() {
    berhenti(); hitungHari('ts'); const b = hasil.filter(h => h.benar), rata = b.length ? b.reduce((j, h) => j + h.detik, 0) / b.length : 0, salah = hasil.filter(h => !h.benar), urut = [...hasil].sort((p, q) => p.s - q.s || p.n - q.n);
    app.innerHTML = layarUsai({ fokus: 'quran', judul, balik, pohon: tuntas('quran'), besar: `${b.length} dari ${hasil.length} ayat Anda pahami tanpa teks`, teks: !b.length ? 'Latih ayatnya satu per satu, lalu tes lagi.' : rata < .05 ? 'Semuanya Anda jawab sebelum ayatnya selesai dibaca.' : `Rata-rata Anda menjawab ${koma(rata)} detik setelah ayat selesai.`,
      tombol: salah.length ? [{ t: `Latih ${campur ? suratNo(salah[0].s).nama + ' ' : ''}ayat ${salah[0].n}`, ke: `#ayat-${salah[0].s}-${salah[0].n}` }, { t: 'Tes lagi', aksi: 'lagi' }] : [{ t: 'Tes lagi, qari lain', aksi: 'lagi' }, { t: 'Kembali', ke: balik }],
      isi: `<ul class="hasil">${urut.map(h => `<li class="${h.benar ? 'benar' : 'keliru'}">${ik(h.benar ? 'benar' : 'keliru', 22)}<span class="nama">${campur ? suratNo(h.s).nama + ' ' : ''}ayat ${h.n}, ${h.benar ? 'paham' : 'perlu diulang'}<small>${qariId(h.id).nama}</small></span>${h.benar ? '' : `<a class="tautan" href="#ayat-${h.s}-${h.n}">Latih</a>`}</li>`).join('')}</ul>` });
    pasangAksi({ lagi: () => layarTes(s, mode) }); scrollTo(0, 0);
  }
  pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : dengar(); }, kata(el) { putarPenggal(soal.id, soal.s, soal.n, [+el.dataset.i], null, +el.dataset.i); }, jawab, lanjut() { ke++; if (ke < rencana.length) { tanya(); scrollTo(0, 0); } else akhir(); } });
  tanya();
}

/* ---------- simak satu surat ---------- */
// b: bagian yang disimak. Al-Fatihah dan Juz 30 tanpa b disimak satu surat penuh.
export function layarSimak(s, b) {
  const x = suratNo(s), B = bagianSurat(s), bag = +b ? Math.min(+b, B.length) : suratPokok(s) ? 0 : 1, [aw, J] = bag ? B[bag - 1] : [1, x.ayat.length], lagi = bag && bag < B.length ? bag + 1 : 0; let n = aw;
  app.innerHTML = panggung('quran', kepala(`Simak ${x.nama}`, { balik: +b ? `#baca-${s}-${bag}` : `#surat-${s}` }), pilihQari());
  $('.isi').innerHTML = `<p class="kini-arti kosong">Ketuk tombol putar. Arti tiap kata akan muncul di sini saat dibaca.</p><div class="loncat" role="group" aria-label="Pilih ayat">${x.ayat.slice(aw - 1, J).map(a => `<button type="button" data-aksi="ke" data-n="${a.n}" aria-label="Ayat ${a.n}">${a.n}</button>`).join('')}</div>
    <div class="saklar-kotak"><label class="saklar">Tampilkan arti<input type="checkbox" id="s-arti" ${S.set.arti ? 'checked' : ''}></label><label class="saklar">Tampilkan tulisan Arab<input type="checkbox" id="s-ayat" ${S.set.ayat ? 'checked' : ''}></label></div><p class="ingat">Setelah terbiasa, matikan artinya, lalu tulisan Arabnya. Tujuannya paham hanya dari suara.</p>`;
  const kotak = $('.kini-arti');
  const tampil = () => { $('.kepala .ke').textContent = bag ? `Ayat ${n}` : `Ayat ${n} dari ${J}`; $('.pentas').innerHTML = pita(s, n, { teks: S.set.ayat }); $$('.pentas .arti').forEach(e => e.remove()); $$('.loncat button').forEach(b => b.setAttribute('aria-current', +b.dataset.n === n)); };
  function jalan() {
    tampil(); const id = S.set.qari, a = x.ayat[n - 1]; if (n < J) siapkanAyat(id, s, n + 1).catch(() => {});
    let akhir = -1;
    mainkan(siapkanAyat(id, s, n), lama => { const w = ujungkan(waktu(id, s, n), lama), sinar = nyala(w); return { dari: Math.max(0, w[0][0] - 60), tiap(t) {
      sinar(t); const i = (kataPada(w, t + 40) || [-1])[0];
      if (i >= 0 && t !== Infinity && i !== akhir) { akhir = i; kotak.classList.toggle('kosong', !S.set.arti); kotak.textContent = S.set.arti ? a.kata[i][1] : 'Arti disembunyikan. Sebutkan sendiri di dalam hati.'; }
    }, selesai() { if (n < J) { n++; jalan(); } else { n = aw; tampil(); const apa = bag ? 'bagian' : 'surat', baru = tuntas('quran'); kotak.classList.add('kosong'); kotak.innerHTML = `<span>${baru ? `Selesai satu ${apa}. Pohon kurma hari ini sudah tumbuh.` : `Selesai satu ${apa}. Ketuk putar untuk mengulang.`}${lagi ? ` <a class="tautan" href="#simak-${s}-${lagi}">Bagian berikutnya</a>` : ''}</span>`; } } }; });
  }
  pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : jalan(); }, ke(el) { n = +el.dataset.n; jalan(); }, kata(el) { putarPenggal(S.set.qari, s, n, [+el.dataset.i], null, +el.dataset.i); } });
  $('#s-arti').onchange = e => { S.set.arti = e.target.checked; simpan(); };
  $('#s-ayat').onchange = e => { S.set.ayat = e.target.checked; simpan(); sedangMain() ? jalan() : tampil(); };
  saatGantiQari(tampil); tampil(); siapkanAyat(S.set.qari, s, aw).catch(() => {});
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
