// Beranda, target bulanan, ujian, langit, pengaturan, dan sumber
import { app, $, $$, S, simpan, ik, acak, esc, koma, kepala, FOKUS, tanggal, mundurHari, hariKe, hariLatihan, rutin, bulanKe, bulan, kurma, pasangAksi, hapusSemua, cadangan, pulihkan, nilaiKotak, pergi, adaKemajuan, bagikanTeks } from './alat.js';
import { berikutnya, sisa, jamDi, jadwal, SALAT, namaSalat, METODE, metode, zona, labelZona, cuacaKini, ambilCuaca, kabarCuaca, kabarLokasi, mintaLokasi, cariKota, pakaiKota, namaCuaca, ikonCuaca, kalimatHujan, jamDepan, pemandangan, tempat, segarkan, pasangTema } from './langit.js';
import { SURAT, QARI } from '../data/quran.js';
import { AYAT } from '../data/ayat.js';
import { TOPIK, PENGUMUMAN } from '../data/percakapan.js';
import { KEGIATAN, PENGUMUMAN_KAMPUS } from '../data/kampus.js';
import { KELOMPOK, TANYA, JADWAL } from '../data/kajian.js';
import { berikutQuran, ayatPaham, pahamPerSurat, suratAwal, suratLanjut } from './quran.js';
import { infoSurat, isiJuz } from './mushaf.js';
import { berikutBaca } from './baca.js';
import { ADA, UKURAN } from '../data/daftar-suara.js';
import { berikutDialog, topikBulan, lulusTopik, nilaiDialog } from './dialog.js';
import { berikutKajian, kenalUngkapan, soalUngkapan } from './kajian.js';
import { alamatAyat, qariId, putarPenggal, semuaKata, ayatDi, suratNo, siapkanBaris, bunyikanBaris, alamatSuara, tandaiDisimpan, sampaiKapan, WADAH, WADAH_BUATAN, WADAH_KURSUS } from './suara.js';
import { rangkaian, bilahNilai } from './bingkai.js';
import { NAMA_KURSUS, kartuKursus, suaraKursus, lembarKursus, kalimatKursus } from './kursus.js';
import { UKURAN_KURSUS, JUMLAH_KURSUS } from '../data/kursus/suara.js';
import { NAMA_NAHWU, kartuNahwu, nahwuLulus, lembarNahwu, kalimatNahwu } from './nahwu.js';
import { VERSI, kabarVersi, adaVersiBaru } from './tentang.js';
import { pasangKata, lembarKata } from './perkata.js';
import { NAMA_HADITS, kartuHadits, lembarHadis } from './hadits.js';
import { JUMLAH, SUARA } from '../data/hadis/daftar.js';
import { bukaKerap, lembarKerap } from './kerap.js';
import { ulanganHariIni } from './ulangan.js';
import { kartuProgram } from './program.js';
import { gambar } from './gambar.js';
import { bunyiLulus } from './bunyi.js';
import { UKURAN_HURUF, pasangUkuran, aturPintasan, daftarPintasan } from './papan.js';

/* ---------- target: bulan apa bisa apa ---------- */
const suratBulan = b => SURAT.filter(x => x.minggu > (b - 1) * 4 && x.minggu <= b * 4), rata = a => a.length ? a.reduce((j, x) => j + x, 0) / a.length : 0;
const bagianSurat = l => { const n = l.reduce((j, x) => j + x.ayat.length, 0); return n ? l.reduce((j, x) => j + ayatPaham(x.no), 0) / n : 0; };
// sama, tetapi untuk surat yang isinya belum tentu terbuka: dihitung dari catatan dan jumlah ayatnya
const bagianNomor = l => { const H = pahamPerSurat(); return l.reduce((j, s) => j + (H[s] || 0), 0) / l.reduce((j, s) => j + infoSurat(s).ayat, 0); };
const TAHAP_AKHIR = [...isiJuz(29), ...isiJuz(28)].map(x => x[0]).concat(36, 55);
const bagianTopik = l => rata(l.map(t => lulusTopik(t) ? 1 : Math.min(.9, Math.max(0, ...t.dialog.map(d => nilaiDialog(d.id))))));
const qariBeda = (s, n) => rata(suratNo(s).ayat.map(a => Math.min(1, (S.paham[`${s}:${a.n}`] || []).length / n)));
const topik = (...id) => TOPIK.filter(t => id.includes(t.id)), kampus = (...id) => KEGIATAN.filter(t => id.includes(t.id));
export const TARGET = [
  { id: 1, nama: 'Bulan 1', singkat: 'Surat pendek, taksi, toko, dan berkenalan', isi: [
    ['quran', 'mengartikan Al-Fatihah saat mendengarnya, tanpa melihat teks', () => bagianSurat([suratNo(1)]), '#surat-1'],
    ['quran', 'memahami 11 surat pendek, dari Al-Ikhlas sampai Al-Ma\'un', () => bagianSurat(suratBulan(1).filter(x => x.no !== 1)), '#quran'],
    ['quran', 'mengenali Al-Fatihah dari suara tiga qari berbeda', () => qariBeda(1, 3), '#tes-1'],
    ['percakapan', 'naik taksi, menawar di toko, dan berbelanja di pasar', () => bagianTopik(topik('taksi', 'toko', 'pasar')), '#percakapan'],
    ['percakapan', 'berkenalan dan menyapa orang tua, sebaya, dan anak kecil', () => bagianTopik(topik('kenalan', 'sapaan')), '#percakapan'],
    ['kajian', 'mengenali 35 ungkapan pembuka dan penghubung kajian', () => kenalUngkapan(1) / 35, '#kajian'],
    ['kampus', 'memperkenalkan diri dalam bahasa Arab fusha', () => bagianTopik(kampus('kampus-kenal')), '#dialog-kampus-kenal-1']] },
  { id: 2, nama: 'Bulan 2', singkat: 'Bacaan salat Jumat, bandara, dan hotel', isi: [
    ['quran', 'memahami Al-A\'la dan Al-Ghasyiyah, yang sering dibaca di salat Jumat', () => bagianSurat(SURAT.filter(x => x.minggu === 5)), '#surat-87'],
    ['quran', 'memahami delapan surat lagi, dari At-Takatsur sampai Al-\'Adiyat', () => bagianSurat(SURAT.filter(x => x.minggu > 5 && x.minggu <= 8)), '#surat-102'],
    ['percakapan', 'melewati bandara, naik kereta, masuk hotel, dan memesan makanan', () => bagianTopik(topikBulan('percakapan', 2)), '#percakapan'],
    ['kajian', 'mengenali 70 ungkapan, termasuk kata penanda dalil dan hukum', () => kenalUngkapan(2) / 70, '#kajian'],
    ['kajian', 'menangkap sepuluh ungkapan dalam satu video kajian', () => Math.min(1, Math.max(0, ...Object.values(S.video).map(v => v.n)) / 10), '#kajian'],
    ['kampus', 'menjawab wawancara masuk dan mendaftar ulang', () => bagianTopik(topikBulan('kampus', 2)), '#kampus'],
    ['kampus', 'menyusun kalimat fusha sederhana tanpa kata “adalah” (Nahwu dasar 1 sampai 5)', () => nahwuLulus(1, 5) / 5, '#nahwu']] },
  { id: 3, nama: 'Bulan 3', singkat: 'Semua keadaan umrah, dan bertanya di halaqah', isi: [
    ['quran', 'mengenali 22 surat dari suara dua qari berbeda', () => rata(suratAwal.map(x => qariBeda(x.no, 2))), '#tes-semua'],
    ['percakapan', 'menghadapi askar, masuk Raudhah, tersesat, sakit, dan kehilangan barang', () => bagianTopik(topikBulan('percakapan', 3)), '#percakapan'],
    ['kajian', 'mengenali 100 ungkapan kajian', () => kenalUngkapan(3) / 100, '#kajian'],
    ['kajian', 'menyusun dan mengucapkan 15 pertanyaan sopan', () => Math.min(1, (S.dengar.tanya?.n || 0) / 15), '#tanya'],
    ['kampus', 'mengikuti kelas, mengurus asrama, dan mengobrol dengan teman', () => bagianTopik(topikBulan('kampus', 3)), '#kampus'],
    ['kampus', 'mendengar siapa pelakunya dari bunyi akhir kata (Nahwu dasar 6 sampai 10)', () => nahwuLulus(6, 10) / 5, '#nahwu']] },
  { id: 4, nama: 'Bulan 4 sampai 6', singkat: 'Juz 30 lengkap, kajian pelan, dan urusan kampus', isi: [
    ['quran', 'memahami 16 surat lagi, sehingga Juz 30 lengkap', () => bagianSurat(suratLanjut), '#surat-104'],
    ['percakapan', 'menjawab semua keadaan dengan suara sendiri, tanpa pilihan jawaban', () => Math.min(1, Object.values(S.dialog).filter(d => d.lisan >= 3).length / 15), '#percakapan'],
    ['kajian', 'menyimak tujuh video kajian dan menulis topiknya', () => Math.min(1, Object.keys(S.video).length / 7), '#kajian'],
    ['kampus', 'meminjam buku, mengurus iqamah, dan presentasi singkat', () => bagianTopik(KEGIATAN.filter(t => t.bulan >= 4)), '#kampus'],
    ['kampus', 'memakai “tidak”, “karena”, “dulu”, dan bilangan dengan tepat (Nahwu dasar 11 sampai 15)', () => nahwuLulus(11, 15) / 5, '#nahwu']] },
  { id: 7, nama: 'Bulan 7 sampai 12', singkat: 'Juz 28 sampai 30, dan kajian 30 menit', isi: [
    ['quran', 'memahami Juz 29, Juz 28, Yasin, dan Ar-Rahman', () => bagianNomor(TAHAP_AKHIR), '#surat-67'],
    ['percakapan', 'menangani masalah tak terduga dengan penutur asli', null, ''],
    ['kajian', 'menangkap topik, dalil, dan kesimpulan kajian 30 menit', null, '#kajian'],
    ['kampus', 'mengerjakan tes penempatan tingkat awal', null, '#kampus']] }
];
const capai = t => rata(t.isi.map(x => x[2] ? Math.min(1, x[2]()) : 0));
export function layarTarget() {
  app.innerHTML = `<header class="panggung malam"><div class="wadah">${kepala('Bulan apa bisa apa')}<p class="capaian">Setiap bulan terang sedikit demi sedikit, sesuai target yang sudah Anda capai.</p><div class="deret-bulan">${TARGET.map(t => `<a href="#target" data-aksi="ke" data-id="${t.id}">${bulan(capai(t), 46)}<span>${t.id === 4 ? '4–6' : t.id === 7 ? '7–12' : t.id}</span></a>`).join('')}</div></div></header>
  <main class="wadah tumpuk">${TARGET.map(t => `<section class="bulan-target" id="b${t.id}"><h2>${t.nama}</h2><p>Saya bisa...</p><ul>${t.isi.map(([f, k, n, ke]) => { const c = n ? Math.min(1, n()) : 0, beres = c >= (f === 'kajian' ? .8 : .999); return `<li class="f-${f} ${beres ? 'beres' : ''}">${ke ? `<a href="${ke}">` : '<div>'}<span class="titik">${beres ? ik('benar', 18) : ''}</span><span class="nama">${k}<small>${n ? beres ? 'Tercapai' : c ? `${Math.round(c * 100)}%` : 'Belum dimulai' : 'Belum bisa diperiksa di aplikasi'}</small></span>${ke ? '</a>' : '</div>'}</li>`; }).join('')}</ul>${t.id <= 3 ? `<a class="btn kedua" href="#ujian-${t.id}">${S.ujian[t.id] ? `Ujian lagi, nilai terakhir ${Math.round(S.ujian[t.id].n * 100)}%` : `Ujian ${t.nama.toLowerCase()}`}</a>` : ''}</section>`).join('')}
    <p class="ingat">Target ini perkiraan untuk latihan 60 menit sehari, bukan hasil penelitian. Kalau 30 menit sehari, sediakan waktu kira-kira dua kali lebih lama. Bicara lancar dan mengikuti kajian cepat biasanya butuh bertahun-tahun.</p></main>`;
  pasangAksi({ ke(el) { event.preventDefault(); $('#b' + el.dataset.id).scrollIntoView({ behavior: 'smooth' }); } });
}

/* ---------- ujian bulanan ---------- */
export function layarUjian(b) {
  b = Math.min(3, Math.max(1, +b || 1)); const soal = [], surat = SURAT.filter(x => x.minggu <= b * 4 && (b === 3 || x.minggu > (b - 1) * 4)), semua = SURAT.flatMap(x => x.ayat);
  for (const x of acak(surat.flatMap(y => y.ayat.map(a => ({ s: y.no, a })))).slice(0, 9)) {
    const id = acak(QARI)[0].id, lain = []; for (const y of [...acak(suratNo(x.s).ayat).slice(0, 2), ...acak(semua)]) if (lain.length < 2 && y.arti !== x.a.arti && !lain.some(z => z.arti === y.arti)) lain.push(y); const bersih = t => t.replace(/\[\d+\]/g, '');
    soal.push({ fokus: 'quran', ayat: true, bunyi: () => putarPenggal(id, x.s, x.a.n, semuaKata(x.s, x.a.n)), tanya: 'Ayat ini artinya apa?', opsi: [x.a.arti, ...lain.map(y => y.arti)].map(bersih), benar: bersih(x.a.arti), arab: x.a.kata.map(k => k[0]).join(' '), arti: `${suratNo(x.s).nama} ayat ${x.a.n}, dibaca ${qariId(id).pendek}.` });
  }
  const dariDialog = (f, n) => { const t = topikBulan(f, b), d = t.flatMap(y => y.dialog.flatMap(z => z.baris.filter(g => g.siapa !== 'J' && g.arti.length > 14).map(g => ({ d: z, g })))); for (const x of acak(d).slice(0, n)) { const lain = []; for (const y of acak(d)) if (lain.length < 2 && y.g.arti !== x.g.arti && !lain.includes(y.g.arti)) lain.push(y.g.arti); siapkanBaris(x.d, x.g); soal.push({ fokus: f, bunyi: () => bunyikanBaris(x.d, x.g), tanya: 'Apa maksudnya?', opsi: [x.g.arti, ...lain], benar: x.g.arti, arab: x.g.ar, latin: x.g.latin, arti: '' }); } };
  dariDialog('percakapan', 5); for (const k of acak(KELOMPOK.filter(y => y.bulan === b).flatMap(y => y.isi.map((_, i) => [y, i]))).slice(0, 4)) soal.push(soalUngkapan(...k)); dariDialog('kampus', 2);
  const nilai = {}; for (const s of soal) (nilai[s.fokus] = nilai[s.fokus] || [0, 0])[1]++;
  rangkaian({ fokus: 'quran', judul: `Ujian bulan ${b}`, balik: '#target', soal, petunjuk: `${soal.length} soal dari empat fokus. Qari dan urutannya acak.`, nilai: (s, t) => { if (t) nilai[s.fokus][0]++; if (s.id) nilaiKotak(S.ungkapan, s.id, t); },
    usai: ({ betul, dari }) => { S.ujian[b] = { t: tanggal(), n: betul / dari, r: nilai }; simpan(); const lemah = Object.entries(nilai).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1])[0], lulus = betul / dari >= .75;
      return { besar: `${betul} dari ${dari} benar`, teks: lulus ? `Lulus ujian bulan ${b}. Alhamdulillah, lanjutkan ke target berikutnya.` : `Batas lulus 75%. Kuatkan dulu ${FOKUS[lemah[0]].nama}, lalu ujian lagi.`, tombol: lulus ? [{ t: 'Lihat target', ke: '#target' }] : [{ t: `Latih ${FOKUS[lemah[0]].nama}`, ke: '#' + lemah[0] }, { t: 'Ujian lagi', ke: `#ujian-${b}` }],
        isi: `<ul class="nilai-fokus">${Object.entries(nilai).map(([f, [x, y]]) => `<li class="f-${f}"><span>${FOKUS[f].nama}</span>${bilahNilai(x / y)}<b>${x}/${y}</b></li>`).join('')}</ul>` }; } });
}

/* ---------- beranda ---------- */
const kurmaHari = (ada, kini) => `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="43" rx="17" ry="3.6" fill="var(--pasir)"/>${ada ? '<path d="M22.300 43c1-8 .6-14 1-21h3c-.2 7 .2 13 1.200 21z" fill="var(--batang)"/><g fill="none" stroke-linecap="round" stroke-width="4"><path d="M24.500 21C20 13 13 11 6.500 15M24.500 21C29 13 36 11 42.500 15" stroke="var(--daun)"/><path d="M24.500 21C17 18 11 21 8.500 28M24.500 21C32 18 38 21 40.500 28" stroke="var(--daun2)"/><path d="M24.500 21C22 13 22.500 8 26 4" stroke="var(--daun)"/></g><circle cx="21.500" cy="24" r="2.300" fill="#E58A1F"/><circle cx="27.500" cy="24.500" r="2.300" fill="#E58A1F"/><circle cx="24.500" cy="27" r="2.300" fill="#F2A53A"/>' : kini ? '<path d="M24 42V31" stroke="var(--daun)" stroke-width="3.600" stroke-linecap="round"/><path d="M24 34c-8 1-11-4-11-9 7-1 11 3 11 9zM24 31c0-6 4-9 11-9 0 6-4 10-11 9z" fill="var(--daun2)"/>' : ''}</svg>`;
let pemasang = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pemasang = e; if ($('.rumah')) layarBeranda(); });
// kabar versi baru muncul tanpa menggambar ulang Beranda, supaya layar tidak melompat
addEventListener('versi-baru', () => { const el = $('.tempat-versi'); if (el) el.innerHTML = kabarVersi(); $('.ke-tentang')?.classList.add('ada-baru'); });
const menitSemua = () => Math.floor(Object.keys(FOKUS).reduce((j, f) => j + (hariKe(tanggal())[f] || 0), 0) / 60);
const menitHari = f => (hariKe(tanggal())[f] || 0) / 60, jatah = f => Math.max(3, Math.round(S.set.menit * FOKUS[f].porsi));
function langkahFokus() {
  const q = berikutQuran(), u = ulanganHariIni(), p = berikutDialog('percakapan'), k = berikutKajian(), c = berikutDialog('kampus');
  return { quran: u >= 5 && (hariKe(tanggal()).xquran || 0) % 3 === 1 ? { nama: `Ulangan pintar, ${u} kartu`, ke: '#ulangan' } : q ? { nama: `${q.nama}${q.kode === 'tes' ? ', tes tanpa teks' : ` ayat ${q.n}`}`, ke: q.ke, q } : berikutBaca() || { nama: 'Tes campuran', ke: '#tes-semua' },
    percakapan: p ? { nama: p.t.nama, ke: p.ke } : { nama: 'Pengumuman bandara', ke: '#pengumuman-percakapan' }, kajian: { nama: k.nama, ke: k.ke }, kampus: c ? { nama: c.t.nama, ke: c.ke } : { nama: 'Pengumuman kampus', ke: '#pengumuman-kampus' } };
}
export function kepalaLangit() {
  if (!S.lok) return kabarLokasi === 'cari' ? '<p class="menuju">Mencari lokasi Anda...</p><p class="mundur kecil">Tunggu sebentar</p><p class="cuaca">Kalau muncul pertanyaan izin, pilih Izinkan.</p>'
    : `<p class="mundur kecil">Assalamu'alaikum</p><p class="cuaca">${kabarLokasi || 'Izinkan lokasi supaya hitung mundur salat dan cuaca sesuai tempat Anda.'}</p><div class="aksi"><button type="button" class="btn" data-aksi="lokasi">Izinkan lokasi</button><a class="btn kedua" href="#langit" data-aksi="pilihKota">Pilih kota</a></div>`;
  const b = berikutnya(), c = cuacaKini(), z = labelZona();
  const lagi = sisa(b.waktu - Date.now()).teks;
  return `${b.baru ? `<p class="menuju">Sudah masuk waktu</p><p class="mundur">${b.baru}</p><p class="menuju-lagi">${b.nama} ${lagi} lagi, pukul ${jamDi(b.waktu)} ${z}</p>` : `<p class="menuju">Menuju ${b.nama}, pukul ${jamDi(b.waktu)} ${z}</p><p class="mundur">${lagi}</p>`}
    <a class="cuaca" href="#langit">${c ? `${ikonCuaca(c.kode, c.siang)}<span><b>${Math.round(c.suhu)}°</b>, ${namaCuaca(c.kode)}. ${kalimatHujan(c)}</span>` : `<span>${kabarCuaca === 'gagal' ? 'Cuaca belum bisa dimuat. Ketuk untuk mencoba lagi.' : 'Memuat cuaca...'}</span>`}</a>`;
}
export const deretSalat = () => { const j = jadwal(); if (!j) return ''; const b = berikutnya(); return `<ol class="deret-salat">${SALAT.map(k => `<li class="${!b.besok && b.k === k ? 'berikut' : j[k] <= Date.now() ? 'lewat' : ''}"><span>${namaSalat(k, j)}</span><b>${jamDi(j[k])}</b></li>`).join('')}</ol>`; };
export function detakBeranda(detik) {
  const i = $('.isi-langit .kabar-langit'); if (!i) return; const h = kepalaLangit();
  if (i.dataset.h !== h) { i.innerHTML = h; i.dataset.h = h; const d = $('.tempat-salat'); if (d) d.innerHTML = deretSalat(); const t = $('.tempat span'); if (t) t.textContent = tempat() || 'Pilih lokasi'; }
  if (!detik) pemandangan($('.langit .gambar'), 'beranda');
}
export function layarBeranda() {
  const L = langkahFokus(), f1 = Object.keys(FOKUS).find(f => menitHari(f) < jatah(f)), utama = f1 || 'quran', baru = !adaKemajuan(), h = hariLatihan(), r = rutin(), bl = Math.min(12, bulanKe()), t = TARGET.find(x => capai(x) < .97) || TARGET[0], a = AYAT[Math.floor(Date.now() / 864e5) % AYAT.length], q = L.quran.q, b = berikutnya(), dekat = b && b.waktu - Date.now() < 10 * 6e4;
  const PR = kartuProgram(), jalan = PR && !PR.usai, U = jalan ? 0 : ulanganHariIni(), N = jalan ? PR.l : null, mulai = baru && !PR;
  const batang = q ? `<span class="pita-kecil">${ayatDi(q.s, q.n).kata.map((_, i) => `<i style="--d:${1 + (i * 7) % 5}"></i>`).join('')}</span>` : '';
  const kH = kartuHadits(), kK = kartuKursus(), kN = kartuNahwu(), tel = bunyiLulus(), H = new Set(h);
  const jelajah = (kelas, f, g, ke, kecil, nama, ket) => `<a class="${kelas} pintu f-${f}" href="${ke}">${gambar(g)}<span class="nama"><small>${kecil}</small><b>${nama}</b><small>${ket}</small></span></a>`;
  // tujuh hari terakhir. Hari yang terlewat tetap tanah lapang, bukan tanda gagal.
  const pekan = Array.from({ length: 7 }, (_, i) => mundurHari(6 - i)).map((d, i) => { const ada = H.has(d); return `<li class="${ada ? 'tumbuh-hari' : ''} ${i === 6 ? 'kini' : ''}">${kurmaHari(ada, i === 6)}<small>${i === 6 ? 'Hari ini' : new Date(d + 'T12:00').toLocaleDateString('id-ID', { weekday: 'short' })}</small></li>`; }).join('');
  app.innerHTML = `<header class="langit rumah"><div class="gambar" data-jenis="beranda"></div><div class="wadah isi-langit"><div class="baris-atas"><a class="tempat" href="#langit">${ik('pin', 20)}<span>${tempat() || 'Pilih lokasi'}</span></a><a class="ke-tentang ${adaVersiBaru() ? 'ada-baru' : ''}" href="#tentang">Tentang</a><a class="ikon" href="#atur" aria-label="Pengaturan">${ik('atur', 26)}</a></div><h1 tabindex="-1" class="tersembunyi">Dengar Paham</h1><div class="kabar-langit"></div></div></header>
  <main class="wadah ber"><div class="kol-utama">
    <div class="tempat-versi">${kabarVersi()}</div>
    ${dekat ? `<p class="menjelang">Sebentar lagi ${b.nama}. Latihannya bisa dilanjutkan sesudah salat.</p>` : ''}
    <section class="hari-ini"><h2>${mulai ? 'Mulai dari sini' : jalan ? N ? 'Latihan hari ini' : 'Latihan hari ini sudah selesai' : f1 ? 'Latihan hari ini' : 'Porsi hari ini sudah selesai'}</h2>
      ${mulai ? `<p>Berapa lama Anda bisa berlatih setiap hari?</p><div class="ruas" role="group" aria-label="Waktu belajar per hari">${[30, 60, 90].map(m => `<button type="button" data-aksi="menit" data-m="${m}" aria-pressed="${S.set.menit === m}">${m} menit</button>`).join('')}</div>` : ''}
      <div class="deret-utama">
      ${N ? `<a class="utama f-${N.f}" href="${N.ke}">${gambar(N.f)}<span class="nama"><small>Berikutnya</small><b>${N.nama}</b><small>${N.ket}</small></span><span class="bulat">${ik('putar', 34)}</span></a>` : `<a class="utama f-${utama}" href="${L[utama].ke}">${gambar(utama)}<span class="nama"><small>${FOKUS[utama].nama}</small><b>${L[utama].nama}</b>${utama === 'quran' ? batang : ''}</span><span class="bulat">${ik('putar', 34)}</span></a>`}
      ${PR ? `<a class="program-kini malam" href="#program">${bulan(PR.usai ? 1 : PR.f, 64)}<span class="nama"><small>Program ${PR.lama} hari</small><b>${PR.usai ? 'Selesai. Lihat hasilnya' : `Hari ke-${PR.h}`}</b>${PR.usai ? '' : `<small>${PR.beres === PR.dari ? 'Semua latihan hari ini selesai' : `${PR.beres} dari ${PR.dari} latihan hari ini selesai`}${menitSemua() ? `, ${menitSemua()} menit` : ''}</small>`}</span></a>` : `<a class="ajakan-program malam" href="#program"><span class="fase" aria-hidden="true">${[0, .25, .5, .75, 1].map(x => bulan(x, 28)).join('')}</span><span class="nama"><b>Program 30 dan 90 hari</b><small>Target angka yang jelas, latihan tiap hari, dan tes setiap pekan</small></span></a>`}</div>
      ${U ? `<a class="ulang-kini f-beranda" href="#ulangan">${gambar('ulangan')}<span class="nama"><b>Ulangan pintar</b><small>${U} kartu menunggu, sebelum Anda lupa</small></span>${ik('lanjut', 22)}</a>` : ''}
      ${jalan ? '' : `<ul class="porsi">${Object.keys(FOKUS).map(f => { const m = menitHari(f), j = jatah(f); return `<li class="f-${f}"><a href="${L[f].ke}">${gambar(f)}<span class="nama"><b>${FOKUS[f].nama}</b><small>${L[f].nama}</small></span><span class="menit">${m >= j ? ik('benar', 20) : ''}<small>${Math.floor(m)} dari ${j} menit</small></span>${bilahNilai(m / j)}</a></li>`; }).join('')}</ul>`}</section>
    <section class="jelajah"><h2>Jelajahi</h2><div class="deret-pintu">
      ${jelajah('nahwu-kini hadits-kini', 'hadits', 'hadits', kH.ke, NAMA_HADITS, kH.nama, kH.ket)}
      ${jelajah('kursus-kini', 'kursus', 'kursus', kK.ke, NAMA_KURSUS, kK.nama, kK.ket)}
      ${jelajah('nahwu-kini', 'nahwu', 'nahwu', kN.ke, NAMA_NAHWU, kN.nama, kN.ket)}
      ${jelajah('', 'quran', 'kerap', '#kerap', 'Al-Qur\'an', '300 kata tersering', S.ringkas.kenal ? `${koma(S.ringkas.persen)}% kata sudah Anda kenal` : 'Membuka 75% dari semua kata')}
      ${jelajah('', 'kajian', 'bunyi', '#bunyi', 'Telinga', 'Latihan telinga', tel ? `${tel} pasang bunyi sudah lulus` : 'Bedakan bunyi yang mirip')}
      ${jelajah('', 'percakapan', 'cari', '#cari', 'Al-Qur\'an', 'Cari ayat', 'Dengan kata atau kalimat bebas')}</div></section></div>
  <aside class="kol-sisi" aria-label="Waktu salat, kebun, dan target"><div class="tempat-salat">${deretSalat()}</div>
    <section class="kebun"><h2>Kebun kurma Anda</h2><ol class="pekan-kebun" aria-hidden="true">${pekan}</ol><p>${h.length ? `<b>${h.length} pohon kurma</b> di kebun Anda, satu untuk tiap hari latihan.${r > 1 ? ` Sudah ${r} hari berturut-turut.` : ''}${hariKe(tanggal()).tumbuh ? '' : ' Tunas hari ini menunggu satu latihan.'}` : 'Selesaikan satu latihan, dan pohon kurma pertama tumbuh di kebun Anda.'}</p></section>
    <a class="target-kini" href="#target">${bulan(capai(t), 62)}<span class="nama"><small>Target ${t.nama.toLowerCase()}</small><b>${t.singkat}</b><small>${t.isi.filter(x => x[2] && x[2]() >= .8).length} dari ${t.isi.length} sudah tercapai</small></span>${ik('lanjut', 22)}</a>
    <figure class="ayat-hari"><p class="ar" lang="ar" dir="rtl">${a.ar}</p><blockquote>${a.arti}</blockquote><figcaption>${a.dari}</figcaption></figure>
    ${pemasang ? '<div class="pasang"><p>Pasang di perangkat ini supaya terbuka seperti aplikasi.</p><button type="button" class="btn" data-aksi="pasang">Pasang</button></div>' : ''}
    <p class="kaki"><a class="tautan" href="#tentang">Tentang dan sejarah versi</a><br><a class="tautan" href="#sumber">Sumber, izin, dan lembar periksa</a><br><a class="tautan" href="#ketentuan">Ketentuan, privasi, dan penyangkalan</a></p></aside></main>`;
  detakBeranda();
  pasangAksi({ lokasi: () => mintaLokasi(), menit(el) { S.set.menit = +el.dataset.m; simpan(); layarBeranda(); }, async pasang() { const p = pemasang; pemasang = null; await p.prompt(); layarBeranda(); } });
}

/* ---------- langit: salat, cuaca, dan lokasi ---------- */
let cobaCuaca = 0, kota = [], cariTeks = '', kabarKota = '';
const daftarKota = () => kabarKota ? `<li>${kabarKota}</li>` : kota.map((k, i) => `<li><button type="button" data-aksi="kota" data-i="${i}"><b>${esc(k.nama)}</b><small>${esc(k.wilayah)}</small></button></li>`).join('');
// segar: layar digambar ulang karena cuaca atau lokasi berubah, jadi pencarian kota yang sedang berjalan dipertahankan
export function layarLangit(segar) {
  if (!segar) { kota = []; cariTeks = ''; kabarKota = ''; }
  const j = jadwal(), b = berikutnya(), c = cuacaKini(), l = S.lok, tz = zona(), d = new Date();
  const masehi = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(d); let hijri = ''; try { hijri = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(d); } catch {}
  app.innerHTML = `<header class="langit rumah"><div class="gambar" data-jenis="beranda"></div><div class="wadah isi-langit"><div class="baris-atas"><a class="ikon" href="#beranda" aria-label="Kembali">${ik('kembali')}</a><h1 tabindex="-1">${tempat() || 'Langit di tempat Anda'}</h1><span class="ikon"></span></div><div class="kabar-langit"></div></div></header>
  <main class="wadah tumpuk ber">
    ${j ? `<section><h2>Waktu salat</h2><p>${masehi}${hijri ? `, ${hijri.replace(/ H$/, '')} H menurut kalender Umm al-Qura` : ''}</p><ol class="daftar-salat">${['subuh', 'terbit', 'zuhur', 'asar', 'magrib', 'isya'].map(k => `<li class="${k === 'terbit' ? 'terbit' : !b.besok && b.k === k ? 'berikut' : j[k] <= Date.now() ? 'lewat' : ''}"><span>${namaSalat(k, j)}</span><span>${!b.besok && b.k === k ? sisa(j[k] - Date.now()).teks + ' lagi' : ''}</span><b>${jamDi(j[k])}</b></li>`).join('')}</ol><p class="ingat">Cara hitung: ${METODE[metode()]}. Dihitung di perangkat ini dari lokasi Anda. Ikuti azan masjid setempat bila berbeda.</p></section>` : ''}
    ${c ? `<section><h2>Cuaca hari ini</h2><div class="cuaca-kini">${ikonCuaca(c.kode, c.siang, 58)}<p><b>${Math.round(c.suhu)}°</b><span>${namaCuaca(c.kode)[0].toUpperCase() + namaCuaca(c.kode).slice(1)}. Terasa ${Math.round(c.rasa)}°. Hari ini ${Math.round(c.min)}° sampai ${Math.round(c.maks)}°.</span></p></div><p>${kalimatHujan(c)} Kelembapan ${Math.round(c.lembap)}%, angin ${Math.round(c.angin)} km/jam.</p>
      <ol class="deret-jam">${jamDepan(c, 12).map(([t, s, p, k, g]) => `<li><span>${t.slice(11, 13)}.00</span>${ikonCuaca(k, g, 28)}<b>${Math.round(s)}°</b><i style="--p:${p || 0}%"></i><small>${p ?? 0}%</small></li>`).join('')}</ol>
      <p class="ingat">Angka persen adalah peluang hujan. ${c.km < 1 ? 'Titik data cuacanya di sekitar Anda.' : `Titik data cuaca terdekat sekitar ${Math.round(c.km)} km dari Anda.`} Diperbarui pukul ${jamDi(c.waktu)}. Data cuaca: <a class="tautan" href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a>, CC BY 4.0.</p></section>` : l ? `<section><h2>Cuaca hari ini</h2><p>${kabarCuaca === 'gagal' ? 'Data cuaca belum bisa diambil. Periksa internet.' : 'Memuat cuaca...'}</p>${kabarCuaca === 'gagal' ? '<button type="button" class="btn" data-aksi="cuaca">Coba lagi</button>' : ''}</section>` : ''}
    <section><h2>Lokasi</h2><p class="kabar-lokasi">${kabarLokasi === 'cari' ? 'Mencari lokasi Anda...' : kabarLokasi || (l ? l.sumber === 'gps' ? `Dari GPS perangkat ini, ketelitian sekitar ${l.akurasi >= 1000 ? koma(l.akurasi / 1000) + ' km' : l.akurasi + ' meter'}.` : `Kota pilihan Anda: ${l.nama}${l.wilayah ? ', ' + l.wilayah : ''}.` : 'Dipakai untuk waktu salat dan cuaca. Lokasi disimpan di HP ini saja.')}</p>
      <div class="aksi"><button type="button" class="btn" data-aksi="lokasi">${l?.sumber === 'gps' ? 'Perbarui lokasi' : 'Pakai lokasi HP'}</button></div>
      <form class="cari-kota"><label for="kota">Atau cari kota</label><div><input id="kota" type="search" autocomplete="off" enterkeyhint="search" placeholder="Bandung" value="${esc(cariTeks)}"><button class="btn kedua">Cari</button></div></form><ul class="hasil-kota">${daftarKota()}</ul>
      <p class="ingat">Untuk nama tempat dan cuaca, koordinat yang dibulatkan ke sekitar 1 kilometer dikirim ke BigDataCloud dan Open-Meteo. Waktu salat dihitung di HP.</p></section></main>`;
  if (kabarCuaca === 'gagal' && navigator.onLine !== false && Date.now() - cobaCuaca > 15000) { cobaCuaca = Date.now(); ambilCuaca(true); }
  const tulis = k => { kabarKota = k; const u = $('.hasil-kota'); if (u) u.innerHTML = daftarKota(); };
  $('#kota').oninput = e => { cariTeks = e.target.value; };
  $('.cari-kota').onsubmit = async e => { e.preventDefault(); const q = (cariTeks = $('#kota').value).trim(); if (q.length < 2) return; kota = []; tulis('Mencari...'); try { kota = await cariKota(q); tulis(kota.length ? '' : 'Kota tidak ditemukan. Coba ejaan lain.'); } catch { tulis('Pencarian butuh internet. Coba lagi.'); } };
  detakBeranda();
  pasangAksi({ lokasi() { document.activeElement?.blur(); mintaLokasi(); }, cuaca: () => ambilCuaca(true).then(segarkan), kota(el) { const k = kota[el.dataset.i]; kota = []; cariTeks = ''; document.activeElement?.blur(); pakaiKota(k); scrollTo(0, 0); },
    pilihKota() { const k = $('#kota'); k.scrollIntoView({ block: 'center' }); k.focus({ preventScroll: true }); } });
}

/* ---------- pengaturan ---------- */
const pilihan = (n, k, isi, kini) => `<div class="pilihan" role="radiogroup" aria-label="${n}">${isi.map(([v, t, s]) => `<label><input type="radio" name="${k}" value="${v}" ${String(v) === String(kini) ? 'checked' : ''}><span>${t}</span><small>${s || ''}</small></label>`).join('')}</div>`;
export function layarAtur() {
  app.innerHTML = `<header class="panggung malam"><div class="wadah">${kepala('Pengaturan')}</div></header><main class="wadah tumpuk">
    <section class="rak"><ul><li><a class="baris-ke" href="#tentang"><span class="nama"><b>Tentang</b><small>Versi ${VERSI}, sejarah versi, dan tombol Reset</small></span>${ik('lanjut', 20)}</a></li></ul></section>
    <section><h2>Waktu belajar per hari</h2>${pilihan('Waktu belajar per hari', 'menit', [[30, '30 menit', 'santai'], [60, '60 menit', 'sesuai target'], [90, '90 menit', 'lebih cepat']], S.set.menit)}</section>
    <section><h2>Ukuran huruf</h2><p>Semua tulisan ikut membesar, termasuk tulisan Arab.</p>${pilihan('Ukuran huruf', 'huruf', UKURAN_HURUF, S.set.huruf || 1)}</section>
    <section><h2>Tampilan</h2>${pilihan('Tampilan', 'tema', [['langit', 'Mengikuti langit', 'terang siang, teduh malam'], ['terang', 'Selalu terang'], ['gelap', 'Selalu teduh']], S.set.tema)}</section>
    <section><h2>Arti per kata</h2><p>Arti harfiah tiap kata, tepat di bawah tulisan Arabnya. Maksud kalimatnya tetap ada di baris bawah. Untuk ayat, pengaturnya ada di halaman ayatnya.</p>${pilihan('Arti per kata', 'perkata', [['ya', 'Tampilkan'], ['tidak', 'Sembunyikan', 'latihan tanpa bantuan']], S.set.perkata ? 'ya' : 'tidak')}</section>
    <section><h2>Cara hitung waktu salat</h2>${pilihan('Cara hitung waktu salat', 'metode', Object.entries(METODE).map(([k, v]) => [k, v, k === 'auto' ? METODE[metode()] : '']), S.set.metode)}</section>
    <section><h2>Qari untuk latihan</h2><p>Di tes, qari diacak supaya telinga Anda tidak terikat satu suara.</p>${pilihan('Qari untuk latihan', 'qari', QARI.map(q => [q.id, q.nama]), S.set.qari)}</section>
    <section><h2>Kecepatan suara</h2>${pilihan('Kecepatan suara', 'laju', [[.75, 'Pelan', '0,75×'], [1, 'Asli', '1×'], [1.25, 'Cepat', '1,25×']], S.set.laju)}</section>
    <section><h2>Dipakai tanpa internet</h2><p>Simpan suara di perangkat ini. Bacaan qari tersimpan paling lama 7 hari sesuai izin Quran Foundation, lalu terhapus sendiri dan bisa disimpan lagi. Suara Al-Mu'aiqly tidak bisa disimpan, karena belum masuk daftar izin simpan dari Quran Foundation. Surat lain disimpan satu per satu, dari halaman suratnya di menu Al-Qur'an.</p><ul class="simpanan">${QARI.filter(q => q.simpan).map(q => `<li><span class="nama"><b>${q.pendek}</b><small>Al-Fatihah, Juz 30, dan ayat contoh, sekitar ${Math.round(q.kb / 1024)} MB${S.set.simpan.includes(q.id) && sampaiKapan(q.id) ? `. Tersimpan sampai ${sampaiKapan(q.id)}` : ''}</small></span><button type="button" class="btn kedua" data-aksi="unduh" data-id="${q.id}">${S.set.simpan.includes(q.id) ? 'Hapus' : 'Simpan'}</button></li>`).join('')}<li><span class="nama"><b>Percakapan, kampus, kajian, dan nahwu</b><small>${ADA.size} kalimat, suara buatan komputer, sekitar ${Math.ceil(UKURAN / 1048576)} MB</small></span><button type="button" class="btn kedua" data-aksi="unduhBuatan">${S.set.simpan.includes('buatan') ? 'Hapus' : 'Simpan'}</button></li><li><span class="nama"><b>${NAMA_KURSUS}</b><small>50 pelajaran, ${JUMLAH_KURSUS.toLocaleString('id-ID')} suara buatan komputer, sekitar ${Math.ceil(UKURAN_KURSUS / 1048576)} MB</small></span><button type="button" class="btn kedua" data-aksi="unduhKursus">${S.set.simpan.includes('kursus') ? 'Hapus' : 'Simpan'}</button></li></ul><p class="kabar-simpan" aria-live="polite"></p></section>
    <section class="untuk-papan"><h2>Pintasan papan ketik</h2><p>Untuk laptop dan komputer.</p>${daftarPintasan()}<label class="saklar">Nyalakan pintasan<input type="checkbox" id="s-pintasan" ${S.set.pintasan === false ? '' : 'checked'}></label></section>
    <section><h2>Pindah perangkat atau pindah alamat</h2><p>Kemajuan Anda tersimpan di perangkat dan alamat ini saja. Simpan cadangannya sebelum pindah, lalu pulihkan di tempat baru. Memulihkan akan mengganti kemajuan yang ada di sini.</p><div class="aksi"><button type="button" class="btn" data-aksi="cadang">Simpan cadangan</button><button type="button" class="btn kedua" data-aksi="pulih">Pulihkan</button><input type="file" id="berkas" accept=".txt,.json,text/plain,application/json" hidden></div><p class="kabar-cadang" aria-live="polite"></p></section>
    <section><h2>Mulai dari awal</h2><p>Menghapus semua hasil latihan, tes, dan kebun kurma di perangkat ini.</p><div class="aksi"><button type="button" class="btn kedua" data-aksi="hapus">Hapus kemajuan</button></div></section></main>`;
  $('#s-pintasan').onchange = e => aturPintasan(e.target.checked);
  for (const k of ['menit', 'tema', 'huruf', 'perkata', 'metode', 'qari', 'laju']) $$(`input[name=${k}]`).forEach(r => r.onchange = () => { S.set[k] = ['menit', 'laju', 'huruf'].includes(k) ? +r.value : k === 'perkata' ? r.value === 'ya' : r.value; if (k === 'perkata') pasangKata(); if (k === 'menit' && S.program.lama) { S.program.menit = S.set.menit; delete S.program.rencana; } simpan(); if (k === 'tema') pasangTema(); if (k === 'huruf') pasangUkuran(); });
  $('#berkas').onchange = async e => { const f = e.target.files[0], k = $('.kabar-cadang'); if (!f) return; if (f.size <= 5e6 && pulihkan(await f.text())) { if (!qariId(S.set.qari)) S.set.qari = 'husary'; if (!METODE[S.set.metode]) S.set.metode = 'auto'; simpan(); pasangTema(); pergi('#beranda'); } else k.textContent = 'Berkas ini bukan cadangan Dengar Paham. Pilih berkas yang namanya diawali cadangan-dengar-paham.'; e.target.value = ''; };
  const kabar = t => { $('.kabar-simpan').textContent = t; };
  const wadahSuara = id => ({ buatan: WADAH_BUATAN, kursus: WADAH_KURSUS })[id] || WADAH, tombolSuara = id => $(({ buatan: '[data-aksi=unduhBuatan]', kursus: '[data-aksi=unduhKursus]' })[id] || `[data-aksi=unduh][data-id=${id}]`);
  const daftarSuara = id => id === 'kursus' ? suaraKursus() : id === 'buatan' ? [...ADA].map(alamatSuara) : bukaKerap().then(D => [...new Set([...SURAT.flatMap(x => x.ayat.map(a => `${x.no}:${a.n}`)), ...Object.keys(D.AYAT_KERAP)])].map(k => alamatAyat(qariId(id), ...k.split(':'))[0]));
  (async () => { for (const id of [...S.set.simpan]) try { const w = await caches.open(wadahSuara(id)), ada = new Set((await w.keys()).map(r => r.url)); if ((await daftarSuara(id)).some(u => !ada.has(new URL(u).href))) { S.set.simpan = S.set.simpan.filter(x => x !== id); simpan(); const b = tombolSuara(id); if (b && !b.disabled) b.textContent = 'Simpan lagi'; } } catch {} })();
  async function unduh(el, id, daftar, wadah, nama) {
    if (S.set.simpan.includes(id)) { try { const w = await caches.open(wadah); for (const u of daftar) await w.delete(u); } catch {} S.set.simpan = S.set.simpan.filter(x => x !== id); simpan(); el.textContent = 'Simpan'; kabar(`${nama} dihapus dari perangkat ini.`); return; }
    el.disabled = true; let n = 0; const sisaD = [...daftar];
    try { const w = await caches.open(wadah); await Promise.all([1, 2, 3, 4].map(async () => { while (sisaD.length) { const u = sisaD.shift(); if (!await w.match(u)) { const r = await fetch(u); if (!r.ok) throw new Error(u); await w.put(u, r); } n++; el.textContent = `${n}/${daftar.length}`; } })); S.set.simpan = [...S.set.simpan, id]; if (qariId(id)) tandaiDisimpan(id); simpan(); navigator.storage?.persist?.(); el.textContent = 'Hapus'; kabar(`${nama} tersimpan${qariId(id) ? ` sampai ${sampaiKapan(id)}` : ''}. Bisa dipakai tanpa internet.`); }
    catch { sisaD.length = 0; el.textContent = 'Lanjutkan'; kabar(`Baru ${n} dari ${daftar.length} suara tersimpan. Periksa internet, lalu ketuk Lanjutkan.`); } el.disabled = false;
  }
  pasangAksi({ async unduh(el) { const q = qariId(el.dataset.id); el.disabled = true; let d = null; try { d = await daftarSuara(q.id); } catch { kabar('Daftar ayatnya belum bisa dimuat. Periksa internet, lalu coba lagi.'); } el.disabled = false; if (d) unduh(el, q.id, d, WADAH, `Suara ${q.pendek}`); },
    unduhBuatan(el) { unduh(el, 'buatan', daftarSuara('buatan'), WADAH_BUATAN, 'Suara percakapan, kampus, kajian, dan nahwu'); },
    async unduhKursus(el) { el.disabled = true; let d = null; try { d = await daftarSuara('kursus'); } catch { kabar('Daftar suaranya belum bisa dimuat. Periksa internet, lalu coba lagi.'); } el.disabled = false; if (d) unduh(el, 'kursus', d, WADAH_KURSUS, `Suara ${NAMA_KURSUS}`); },
    async cadang() {
      const nama = `cadangan-dengar-paham-${tanggal()}.txt`, b = new Blob([cadangan()], { type: 'text/plain' }), k = $('.kabar-cadang');
      try { const f = new File([b], nama, { type: 'text/plain' }); if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: nama }); k.textContent = 'Cadangan sudah dibagikan. Simpan di Drive atau kirim ke diri sendiri.'; return; } } catch (e) { if (e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); k.textContent = `Tersimpan di folder Unduhan: ${nama}`;
    },
    pulih() { $('#berkas').click(); },
    hapus(el) { if (el.dataset.yakin) { hapusSemua(); pergi('#beranda'); } else { el.dataset.yakin = 1; el.textContent = 'Ketuk sekali lagi untuk menghapus'; } } });
}

/* ---------- sumber dan lembar periksa ---------- */
const lembar = {
  'Arti per kata, Al-Fatihah dan Juz 30': () => [SURAT[0], ...SURAT.slice(1).sort((p, q) => p.no - q.no)].map(x => `${x.nama}\n` + x.ayat.map(a => `${a.n}. ` + a.kata.map(k => `${k[0]} = ${k[1]}`).join(' | ')).join('\n')).join('\n\n'),
  'Arti per kata, semua kalimat': async () => lembarKata([...[...TOPIK, ...KEGIATAN].flatMap(t => t.dialog).flatMap(d => d.baris), ...PENGUMUMAN, ...PENGUMUMAN_KAMPUS, ...KELOMPOK.flatMap(k => k.isi), ...JADWAL, ...TANYA.map(q => ({ ar: q.kata.join(' '), arti: q.arti }))].map(x => [x.ar, x.arti]).concat(await kalimatNahwu(), await kalimatKursus())),
  '300 kata tersering dan ayat contohnya': lembarKerap,
  'Percakapan harian': () => TOPIK.map(t => `${t.nama.toUpperCase()}\n` + t.dialog.map(d => `${d.judul}\n` + d.baris.map(b => `${b.siapa === 'J' ? 'Anda' : d.lawan[b.siapa]}: ${b.ar}\n${b.latin}\n${b.arti}`).join('\n')).join('\n\n')).join('\n\n'),
  'Ungkapan kajian': () => KELOMPOK.map(k => `${k.nama}\n` + k.isi.map(u => `${u.ar} (${u.latin}) = ${u.arti}`).join('\n')).join('\n\n') + '\n\nPertanyaan\n' + TANYA.map(q => `${q.kata.join(' ')} = ${q.arti}`).join('\n') + '\n\nJadwal\n' + JADWAL.map(q => `${q.ar} = ${q.arti}`).join('\n'),
  'Al-Hadits, arti per kata 39 hadis': lembarHadis,
  [NAMA_NAHWU]: lembarNahwu,
  [NAMA_KURSUS]: lembarKursus,
  'Percakapan kampus': () => KEGIATAN.flatMap(t => t.dialog).map(d => `${d.judul}\n` + d.baris.map(b => `${b.siapa === 'J' ? 'Anda' : d.lawan[b.siapa]}: ${b.ar} = ${b.arti}`).join('\n')).join('\n\n')
};
export function layarSumber() {
  const S1 = (j, i) => `<li><b>${j}</b>${i}</li>`, T = (u, t) => `<a class="tautan" href="${u}" target="_blank" rel="noopener">${t}</a>`;
  app.innerHTML = `<header class="panggung malam"><div class="wadah">${kepala('Sumber dan lembar periksa')}</div></header><main class="wadah tumpuk">
    <section><h2>Yang masih perlu diperiksa manusia</h2><p>Kirim daftar ini ke ustadz atau penutur asli lewat WhatsApp. Koreksinya bisa langsung dipakai memperbaiki aplikasi.</p><ul class="simpanan">${Object.keys(lembar).map((k, i) => `<li><span class="nama"><b>${k}</b><small>Disusun Claude, belum diperiksa</small></span><button type="button" class="btn kedua" data-aksi="kirim" data-i="${i}">Kirim</button></li>`).join('')}</ul><p class="kabar-simpan" aria-live="polite"></p></section>
    <section><h2>Al-Qur'an</h2><ul class="sumber-daftar">${S1('Teks ayat dan terjemah', `Kementerian Agama Republik Indonesia lewat ${T('https://quranenc.com/', 'QuranEnc.com')}, versi 1.0.1. Tidak diubah.`)}${S1('Bacaan qari', `${QARI.map(q => q.nama).join(', ')}. Diputar langsung dari ${T('https://quran.foundation/', 'Quran Foundation')}, pengelola QuranicAudio dan EveryAyah, dan tidak diunggah ulang. Yang disimpan di perangkat terhapus sesudah 7 hari, mengikuti ${T('https://api-docs.quran.foundation/legal/developer-terms/', 'ketentuannya')}.`)}${S1('Waktu tiap kata', `${T('https://github.com/muslimappuz/quran-word-timings', 'quran-word-timings')}, CC BY 4.0, disesuaikan dengan awal dan ujung bunyi tiap rekaman.`)}${S1('Arti per kata', `Al-Fatihah dan Juz 30 ditulis Claude satu per satu. Untuk 76 surat lain, Claude menulis arti sekitar 4.500 kata dasar, lalu program memilih arti yang cocok dengan terjemah Kementerian Agama di ayat itu dan menyusunnya menurut data tata bahasa ${T('https://corpus.quran.com/', 'Quranic Arabic Corpus')} versi 0.4 karya Kais Dukes, lisensi GNU. Semuanya belum diperiksa ustadz.`)}${S1('Pencarian ayat', `Mencari di terjemah Kementerian Agama, catatan kakinya, dan teks Arabnya, langsung di HP. Kata dasar bahasa Indonesia dihitung dengan ${T('https://github.com/har07/PySastrawi', 'PySastrawi')}, lisensi MIT, dengan kamus dari Kateglo, CC BY-NC-SA 3.0, lalu dikoreksi. Daftarnya dipisah di berkas sendiri. Kata yang sering dipakai dikenali dengan ${T('https://github.com/rspeer/wordfreq', 'wordfreq')}, CC BY-SA 4.0. Akar kata Arab dari ${T('https://corpus.quran.com/', 'Quranic Arabic Corpus')}. Daftar ejaan lain, kata yang artinya dekat, dan nama bagian seperti Ayat Kursi disusun Claude.`)}${S1('Pembagian juz', 'Menurut mushaf Madinah. Di sebagian mushaf Indonesia, awal beberapa juz bergeser satu sampai beberapa ayat.')}${S1('300 kata tersering', `Jumlah dan bentuk katanya dihitung dari ${T('https://corpus.quran.com/', 'Quranic Arabic Corpus')} versi 0.4 karya Kais Dukes, lisensi GNU. Arti dan pengait kata Indonesianya disusun Claude, belum diperiksa ustadz. Yang dihitung kata dasarnya. Awalan yang menempel, seperti <i>wa-</i> dan <i>al-</i>, tidak dihitung sebagai kata tersendiri.`)}</ul></section>
    <section><h2>${NAMA_HADITS}</h2><ul class="sumber-daftar">${S1('Teks, terjemah, derajat, dan penjelasan', `${T('https://hadeethenc.com/id/home', 'HadeethEnc.com')}, Ensiklopedia Hadis Nabi. Tidak diubah. Izinnya membolehkan dipasang di aplikasi lain, asalkan isinya tidak diubah dan sumbernya disebut. Teks 39 hadis pilihan disalin 29 Desember 2026, lalu dicocokkan lagi satu per satu dengan sumbernya. Hadis lain diambil langsung saat dibuka. Isinya ${JUMLAH.toLocaleString('id-ID')} hadis berbahasa Indonesia, 111 di antaranya dari luar enam kitab.`)}${S1('Bacaan', `Rekaman resmi IslamHouse.com yang dibacakan penutur asli, diputar langsung dari sana dan tidak diunggah ulang. ${T('https://islamhouse.com/ar/audios/4458/', 'al-Arba\'in an-Nawawiyyah')} oleh Hamad ad-Duraihim dan Yasir al-Failakawi. ${T('https://islamhouse.com/ar/audios/2808313/', 'Riyadhus Shalihin')} oleh Hamad ad-Duraihim. ${T('https://islamhouse.com/ar/audios/322307/', '\'Umdatul Ahkam')}, ${T('https://islamhouse.com/ar/audios/471703/', 'Bulughul Maram')}, dan ${T('https://islamhouse.com/ar/audios/322425/', 'Kitab at-Tauhid')} oleh Sulaiman asy-Syuwaihi. ${T('https://islamhouse.com/ar/audios/2836697/', 'Ringkasan Sahih al-Bukhari')} dan ${T('https://islamhouse.com/ar/audios/2836728/', 'Ringkasan Sahih Muslim')} karya al-Qurthubi oleh Ahmad as-Suwailim. ${T('https://islamhouse.com/ar/audios/401375/', 'Sahih al-Bukhari')}, ${T('https://islamhouse.com/ar/audios/412882/', 'Sahih Muslim')}, ${T('https://islamhouse.com/ar/audios/419008/', 'Sunan Abu Dawud')}, ${T('https://islamhouse.com/ar/audios/426239/', 'Sunan at-Tirmidzi')}, ${T('https://islamhouse.com/ar/audios/427350/', 'Sunan an-Nasa\'i')}, ${T('https://islamhouse.com/ar/audios/426318/', 'Sunan Ibnu Majah')}, dan ${T('https://islamhouse.com/ar/audios/2805550/', 'al-Muwaththa\' Malik')} oleh pembaca yang namanya tidak ditulis di sana. Semuanya ${SUARA.toLocaleString('id-ID')} hadis. Pembacanya mengikuti kitab itu, jadi lafaz yang berbeda dengan teks HadeethEnc ditulis di bawah penggalnya. Letak dan batas tiap penggal dicari program pengenal suara, jadi kadang bisa meleset satu dua kata.`)}${S1('Kenapa bukan suara komputer', `${T('https://www.islamweb.net/ar/fatwa/495205/', 'Fatwa Islamweb nomor 495205')} menilai suara buatan belum boleh dipakai untuk membaca hadis karena masih sering salah ucap.`)}${S1('Nomor kitab', `Dicocokkan program dengan teks keenam kitab di ${T('https://doi.org/10.5281/zenodo.3082463', 'OpenITI')}. Nomor yang tidak cocok tidak ditampilkan.`)}${S1('Penilaian ulama', 'Penilaian at-Tirmidzi dan an-Nawawi dari kitab mereka sendiri. Perbedaan penilaian diringkas dari Jami\' al-\'Ulum wal-Hikam karya Ibnu Rajab.')}${S1('Arti per kata', 'Semua hadis, 119.364 kata, disusun Claude lalu dicocokkan dengan terjemah HadeethEnc. Artinya harfiah, dan masih mungkin ada yang keliru karena belum diperiksa ustadz. Lembar periksanya ada di bawah tiap daftar tema di <a class="tautan" href="#hadis-jelajah">Jelajahi hadis</a>.')}${S1('Tema dan ringkasan', 'Disusun Claude, belum diperiksa ustadz.')}</ul></section>
    <section><h2>Cara belajarnya</h2><ul class="sumber-daftar">${S1('Ulangan pintar', `Jarak ulangnya dihitung dengan ${T('https://github.com/open-spaced-repetition', 'FSRS-6')} dari Open Spaced Repetition, lisensi MIT, dengan sasaran 90% masih ingat. Gabungan 48 percobaan menunjukkan mengulang berjarak lebih melekat daripada mengulang sekaligus: Kim dan Webb, 2022, jurnal Language Learning.`)}${S1('Latihan telinga', 'Banyak suara, umpan balik langsung, dan tes dengan suara yang belum pernah didengar. Dasarnya gabungan 79 penelitian: Uchihara, Karas, dan Thomson, 2025, jurnal Studies in Second Language Acquisition.')}${S1('Program 30 dan 90 hari', 'Targetnya perkiraan yang disusun Claude, bukan hasil penelitian. Target kata dicoba lewat simulasi dengan penghitung jarak ulangan yang sama: biasanya tercapai kalau bolong paling banyak satu hari dalam sepekan. Hasil yang sebenarnya diukur di Ulangan pintar dan tes pekanan.')}</ul></section>
    <section><h2>Percakapan</h2><ul class="sumber-daftar">${S1('Naskah', `Disusun Claude dalam logat Hijaz. Dua belas dialog memakai naskah Saudi Arabic Basic Course, Urban Hijazi Dialect, karya Margaret K. Omar untuk Foreign Service Institute, 1975, karya pemerintah Amerika Serikat.`)}${S1('Suara', `Semuanya suara buatan komputer, dibuat dengan ${T('https://github.com/supertone-inc/supertonic', 'Supertonic 3')} dari Supertone memakai suara bawaannya, jadi tidak meniru siapa pun. Suara yang sama dipakai di Kajian, Kampus, Nahwu dasar, dan Saudi Arabic Basic Course. Ayat Al-Qur'an tetap dibacakan qari, karena tajwidnya tidak bisa ditiru suara komputer.`)}${S1('Arti per kata', 'Di Percakapan, Kajian, Kampus, Nahwu dasar, dan Saudi Arabic Basic Course, arti di bawah tiap kata disusun Claude. Artinya harfiah, jadi bisa berbeda dari maksud kalimatnya. Contohnya <i>law samaḥt</i>: tiap katanya berarti “kalau kamu izinkan”, maksudnya “permisi”.')}</ul></section>
    <section><h2>${NAMA_NAHWU}</h2><ul class="sumber-daftar">${S1('Aturannya', 'Nahwu fusha klasik yang diajarkan di semua negara Arab, diringkas Claude. Kalimat Kampus dan Kajian juga sudah dicocokkan dengan aturan ini, dan beberapa harakat yang kurang sudah dilengkapi.')}${S1('Standar dan ejaan', '<a class="tautan" href="#nahwu-standar">Lembaga, keputusan ejaan, dan sumbernya</a>.')}${S1('Ujian Hamzah', `${T('https://forms.ksaa.gov.sa/ar/hamza', 'Situs resmi')} King Salman Global Academy for Arabic Language, dibaca Desember 2026.`)}${S1('Ayat', 'Teks dan terjemahnya dari Kementerian Agama RI, dibacakan qari. Tidak pernah memakai suara buatan.')}</ul></section>
    <section><h2>${NAMA_KURSUS}</h2><ul class="sumber-daftar">${S1('Bukunya', `${T('https://archive.org/details/Fsi-SaudiArabicBasicCourse-UrbanHijaziDialect-StudentText', 'Saudi Arabic Basic Course: Urban Hijazi Dialect')} karya Margaret K. Omar, Foreign Service Institute, 1975. Karya pemerintah Amerika Serikat, domain publik.`)}${S1('Yang diubah', 'Isi 50 pelajaran, lampiran, dan kamusnya diringkas dan ditulis ulang Claude dalam bahasa Indonesia, dengan tulisan Arab berharakat. Beberapa nama dan contoh diganti supaya dekat dengan orang Indonesia, dan situasi baru ditambahkan.')}${S1('Zaman sekarang', 'Kata yang sudah berubah sejak 1975 diganti atau diberi catatan, dicocokkan dengan penelitian tahun 2009 sampai 2026. <a class="tautan" href="#sekarang">Lihat daftar dan sumbernya</a>.')}${S1('Suaranya', 'Semuanya suara buatan komputer yang sama dengan menu Kampus. Basmalah dibacakan qari, karena termasuk ayat.')}</ul></section>
    <section><h2>Kajian</h2><ul class="sumber-daftar">${S1('Video', `Kanal YouTube resmi ${T('https://www.youtube.com/@SaudiSunnahTv', 'Saudi Sunnah TV')} milik Saudi Broadcasting Authority, lewat pemutar YouTube.`)}${S1('Batas aplikasi', 'Aplikasi ini melatih telinga dan bahasa. Pertanyaan hukum agama tanyakan kepada ustadz.')}</ul></section>
    <section><h2>Salat dan cuaca</h2><ul class="sumber-daftar">${S1('Waktu salat', `Dihitung dengan pustaka ${T('https://github.com/batoulapps/adhan-js', 'Adhan')}. Hasil cara Kemenag sudah dibandingkan dengan jadwal resmi untuk lima kota dan berbeda paling banyak satu menit.`)}${S1('Cuaca', `${T('https://open-meteo.com/', 'Open-Meteo.com')}, ${T('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}, untuk pemakaian nonkomersial.`)}${S1('Nama tempat', `${T('https://www.bigdatacloud.com/', 'BigDataCloud')} dan GeoNames.`)}</ul></section>
    <section><h2>Privasi</h2><p>Tidak ada akun dan tidak ada iklan. Catatan belajar tinggal di perangkat Anda. Beberapa fitur mengirim data ke layanan lain, misalnya lokasi yang dibulatkan untuk cuaca. <a class="tautan" href="#ketentuan">Baca rinciannya</a>.</p></section>
    <section><h2>Huruf</h2><p>El Messiri, Readex Pro, Amiri Quran, dan Noto Naskh Arabic, lisensi SIL Open Font License.</p></section>
    <section><h2>Teks lisensi</h2><p>Teks lengkap lisensi tiap bahan ada di ${T('https://github.com/worldamazingroadtrips-max/dengar-paham/tree/main/lisensi', 'folder lisensi')}. Bahan dengan lisensi berbeda disimpan di berkas yang terpisah.</p></section></main>`;
  pasangAksi({ async kirim(el) { const k = Object.keys(lembar)[el.dataset.i]; $('.kabar-simpan').textContent = await bagikanTeks(k, `Mohon diperiksa: ${k} (aplikasi Dengar Paham)\n\n${await lembar[k]()}`); } });
}
