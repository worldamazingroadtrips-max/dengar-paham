// Penggerak aplikasi: halaman, waktu latihan, dan pemasangan
import { app, $, $$, S, simpan, kepala, mulaiSimpanan, tambahWaktu, FOKUS, asal } from './alat.js';
import { petaKata, layarQuran, layarSurat, layarAyat, layarTes, layarSimak, layarSalat } from './quran.js';
import { layarBaca, layarSuratLain } from './baca.js';
import { layarCari } from './cari.js';
import { layarPercakapan, layarKampus, layarTopik, layarDialog, layarPraktik, layarPengumuman } from './dialog.js';
import { layarKajian, layarUngkapan, layarJadwal, layarTanya, layarVideo } from './kajian.js';
import { layarBeranda, layarTarget, layarUjian, layarLangit, layarAtur, layarSumber, detakBeranda } from './beranda.js';
import { layarKursus, layarPelajaran, layarPembuka, layarTelinga, layarLampiran, layarKamus, layarSekarang } from './kursus.js';
import { layarNahwu } from './nahwu.js';
import { layarIrab } from './irab.js';
import { layarSharaf } from './sharaf.js';
import { layarRihlah } from './rihlah.js';
import { layarFikih } from './fikih.js';
import { layarMuamalah } from './muamalah.js';
import { layarDoaSemua } from './doa.js';
import { layarAlat, detakUtilitas } from './utilitas.js';
import { layarRadio } from './radio.js';
import { layarHadits, layarSatuHadis } from './hadits.js';
import { layarKerap, layarKata, layarKataBaru } from './kerap.js';
import { layarUlangan } from './ulangan.js';
import { layarBunyi } from './bunyi.js';
import { layarProgram } from './program.js';
import { layarTesPekan } from './tes-pekan.js';
import { layarKetentuan } from './ketentuan.js';
import { layarTentang, versiSiap } from './tentang.js';
import { layarIbadah } from './ibadah.js';
import { mulaiLangit, pasangTema, saatBerubah, METODE } from './langit.js';
import { isiMenu, layarBelajar, layarLainnya, detakMenu } from './hub.js';
import { mulaiPapan, pasangUkuran } from './papan.js';
import { lukis } from './bingkai.js';
import { pasangKata } from './perkata.js';
import { berhenti, stopMikrofon, sedangMain, bersihkanMurottal, qariId, WADAH, WADAH_LAMA } from './suara.js';
import { suratNo, suratPokok, infoSurat, muatSurat } from './mushaf.js';
import { denganIsi } from './latihan.js';

mulaiSimpanan(petaKata);
// pilihan yang tidak dikenal, misalnya dari simpanan yang rusak, kembali ke bawaannya
if (!qariId(S.set.qari)) S.set.qari = 'husary'; if (!METODE[S.set.metode]) S.set.metode = 'auto'; if (!['langit', 'terang', 'gelap'].includes(S.set.tema)) S.set.tema = 'langit'; if (![.75, 1, 1.25].includes(S.set.laju)) S.set.laju = 1; if (![1, 1.12, 1.25].includes(S.set.huruf)) S.set.huruf = 1; if (S.program && ![30, 90].includes(S.program.lama)) S.program = {};
if (S.lok) try { if (!Number.isFinite(S.lok.lat) || !Number.isFinite(S.lok.lon)) throw 0; if (S.lok.tz) new Intl.DateTimeFormat('id', { timeZone: S.lok.tz }); } catch { S.lok = null; S.cuaca = null; }
if (S.cuaca) try { if (typeof S.cuaca.waktu !== 'number') throw 0; new Intl.DateTimeFormat('id', { timeZone: S.cuaca.tz }); } catch { S.cuaca = null; }

const ada = s => /^\d+$/.test(s) && !!infoSurat(+s), nav = document.querySelector('.nav');
const UTAMA = ['beranda', 'quran', 'hadits', 'percakapan', 'kajian', 'kampus', 'rihlah', 'kursus', 'irab', 'sharaf', 'doa', 'fikih', 'muamalah', 'utilitas', 'radio', 'belajar', 'lainnya'];
// di HP hanya lima menu, dan modul bahasa ada di dalam Belajar. Di layar yang lebih lebar semua modul punya tombol sendiri.
const DI_BELAJAR = ['percakapan', 'kajian', 'kampus', 'rihlah', 'kursus', 'nahwu', 'irab', 'sharaf', 'doa', 'fikih', 'muamalah'], DI_LAINNYA = ['radio', 'kalender', 'kiblat', 'masjid', 'siaran', 'utilitas', 'atur', 'tentang', 'sumber', 'target', 'langit', 'ketentuan', 'ibadah'];
nav.innerHTML = isiMenu(); pasangUkuran();
// lebar isi di layar laptop. luas: daftar dan menu, dua kolom. baca: ayat dan hadis. kolom: bagian mengalir ke dua kolom. Yang lain latihan, tetap satu kolom.
const LUAS = new Set(['', ...UTAMA, 'nahwu', 'irab', 'kerap', 'sumber', 'kamus', 'surat', 'program', 'ungkapan', 'lampiran', 'topik', 'jadwal', 'kalender', 'masjid', 'siaran']);
const lebarnya = (h, a) => h === 'radio' ? '' : h === 'fikih' ? /^#fikih-(uji|(thaharah|salat|zakat|puasa|haji|bacaan|sunah)-)/.test(location.hash) ? '' : 'luas' : h === 'muamalah' ? /^#muamalah-(uji|waris|(keluarga|transaksi|makanan|pengadilan)-)/.test(location.hash) ? '' : 'luas' : h === 'rihlah' ? !a || a === 'paspor' || a === 'kata' ? 'luas' : '' : h === 'doa' ? !a || /^#doa-(adab$|(quran|hadis)(-|$))/.test(location.hash) ? 'luas' : '' : h === 'hadis' ? a === 'lihat' || /^\d+$/.test(a) && !/latih/.test(location.hash) ? 'baca' : ['jelajah', 'tema', 'daftar', 'kitab', 'cari'].includes(a) ? 'luas' : '' : h === 'baca' ? 'baca' : h === 'cari' ? 'luas' : ['atur', 'target', 'ketentuan'].includes(h) ? 'kolom' : h === 'langit' ? h : h === 'nahwu' && a ? '' : h === 'irab' || h === 'sharaf' ? (/^\d/.test(a || '') || ['tes', 'campur', 'uji', 'detektif', 'kupas', 'akar'].includes(a) ? '' : 'luas') : LUAS.has(h) ? 'luas' : '';
let halaman = 'beranda', fokus = null;
function buka() {
  berhenti(); stopMikrofon(); pasangKata();
  let [h, a, ...b] = location.hash.slice(1).split('-'); const sisa = [a, ...b].filter(x => x !== undefined).join('-');
  // alamat dari versi pertama
  if (h === 'ayat' && b.length === 0) { b = [a]; a = '1'; } if (h === 'tes' && (!a || a === 'terlatih')) { b = a ? ['terlatih'] : []; a = '1'; } if (h === 'simak' && !a) a = '1'; if (h === 'suara') h = 'atur'; if (h === 'kata' && a === 'baru') { h = 'katabaru'; a = b[0]; } if (h === 'tes' && a === 'pekan') h = 'tespekan';
  const s = suratAda(a);
  function suratAda(x) { return ada(x) ? +x : 1; }
  // Al-Fatihah dan Juz 30 langsung terbuka. Surat lain diambil dulu, lalu diingat selama aplikasi terbuka.
  const buatSurat = f => { if (suratNo(s)) f(); else denganIsi('quran', infoSurat(s).nama, '#quran', muatSurat(s), f); return 'quran'; };
  const L = {
    quran: () => (layarQuran(), 'quran'), surat: () => buatSurat(() => suratPokok(s) ? layarSurat(s) : layarSuratLain(s)), ayat: () => buatSurat(() => layarAyat(s, Math.min(Math.max(1, +b[0] || 1), infoSurat(s).ayat))), baca: () => buatSurat(() => layarBaca(s, b[0])),
    simak: () => buatSurat(() => layarSimak(s, b[0])), tes: () => a === 'semua' ? (layarTes('semua', b[0]), 'quran') : buatSurat(() => layarTes(s, b[0])), ulang: () => (layarUlangan(), 'quran'), salat: () => (layarSalat(), 'quran'),
    percakapan: () => (layarPercakapan(), 'percakapan'), topik: () => (layarTopik(sisa), sisa.startsWith('kampus') ? 'kampus' : 'percakapan'), dialog: () => (layarDialog(sisa), sisa.startsWith('kampus') ? 'kampus' : 'percakapan'), praktik: () => (layarPraktik(sisa), sisa.startsWith('kampus') ? 'kampus' : 'percakapan'),
    pengumuman: () => (layarPengumuman(a), a), kajian: () => (layarKajian(), 'kajian'), ungkapan: () => (layarUngkapan(a), 'kajian'), jadwal: () => (layarJadwal(), 'kajian'), tanya: () => (layarTanya(), 'kajian'), video: () => (layarVideo(location.hash.slice(7)), 'kajian'), cari: () => (layarCari(location.hash.slice(6)), null),
    kursus: () => (layarKursus(), 'kursus'), pelajaran: () => (layarPelajaran(a, b), 'kursus'), pembuka: () => (layarPembuka(), 'kursus'), telinga: () => (layarTelinga(), 'kursus'), lampiran: () => (layarLampiran(a), 'kursus'), kamus: () => (layarKamus(), 'kursus'), sekarang: () => (layarSekarang(a), 'kursus'),
    hadits: () => (layarHadits(), 'hadits'), hadis: () => (layarSatuHadis(a, b), 'hadits'),
    kerap: () => (layarKerap(a), 'quran'), kata: () => (layarKata(a), 'quran'), katabaru: () => (layarKataBaru(a), 'quran'), ulangan: () => (layarUlangan(), 'quran'), bunyi: () => (layarBunyi(a), 'quran'), program: () => (layarProgram(), null), tespekan: () => (layarTesPekan(), 'quran'),
    belajar: () => (layarBelajar(), 'belajar'), lainnya: () => (layarLainnya(), 'lain'),
    radio: () => (layarRadio(), 'radio'), ibadah: () => (layarIbadah(a), 'utilitas'),
    ...Object.fromEntries(Object.entries(layarAlat).map(([k, f]) => [k, () => (f(a), 'utilitas')])),
    nahwu: () => (layarNahwu(a, b), 'nahwu'), irab: () => (layarIrab(a, b), 'nahwu'), sharaf: () => (layarSharaf(a, b), 'sharaf'), rihlah: () => (layarRihlah(a, b), 'rihlah'), fikih: () => (layarFikih(a, b), 'fikih'), muamalah: () => (layarMuamalah(a, b), 'muamalah'), doa: () => (layarDoaSemua(a, b), 'doa'), kampus: () => (layarKampus(), 'kampus'), target: () => (layarTarget(), null), ujian: () => (layarUjian(a), 'quran'), langit: () => (layarLangit(), null), atur: () => (layarAtur(), null), tentang: () => (layarTentang(), null), ketentuan: () => (layarKetentuan(), null), sumber: () => (layarSumber(), null)
  };
  const kenal = Object.hasOwn(L, h); halaman = kenal ? h : 'beranda'; app.dataset.lebar = lebarnya(kenal ? h : '', a); // lebarnya dulu, supaya gambar langit tahu tinggi yang benar
  try { fokus = kenal ? L[h]() : (layarBeranda(), null); } catch (e) { // satu halaman yang gagal tidak boleh membuat aplikasi kosong
    console.error(e); fokus = null; app.innerHTML = `<header class="panggung malam"><div class="wadah">${kepala('Halaman ini belum bisa dibuka')}</div></header><main class="wadah isi"><p>Muat ulang aplikasinya. Kalau masih sama, ambil ulang berkasnya lewat halaman Tentang. Catatan belajar Anda tidak dihapus.</p><div class="aksi"><a class="btn" href="#tentang">Buka Tentang</a><a class="btn kedua" href="#quran">Al-Qur'an</a></div></main>`;
  }
  const utama = UTAMA.includes(halaman) && !(halaman === 'doa' && ['pagi', 'petang'].includes(a)) && !(halaman === 'fikih' && a === 'bacaan' && ['hanafi', 'maliki', 'syafii', 'hanbali'].includes(b[0])); nav.hidden = !utama; document.body.classList.toggle('ada-nav', utama);
  const induk = halaman === 'beranda' ? 'beranda' : DI_BELAJAR.includes(fokus) ? 'belajar' : DI_LAINNYA.includes(halaman) ? 'lainnya' : '';
  $$('a', nav).forEach(x => { const k = x.dataset.k, y = k === halaman; x.classList.toggle('kini', y); x.classList.toggle('bagiannya', !y && (k === fokus || k === induk || k === 'irab' && fokus === 'nahwu')); y ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); });
  document.title = halaman === 'beranda' ? 'Dengar Paham' : `${$('h1')?.textContent || ''}, Dengar Paham`;
  document.body.dataset.halaman = halaman;
  if (halaman !== 'beranda' && $('.langit .gambar')) lukis(); detakMenu();
  app.className = `f-${fokus || (halaman === 'beranda' ? 'beranda' : 'quran')}`; void app.offsetWidth; app.classList.add('masuk');
  if (h !== 'cari') scrollTo(0, 0); if (h !== 'cari' && h !== 'baca') asal.cari = ''; if (sudahBuka) ($('[data-fokus]') || $('h1'))?.focus({ preventScroll: true }); sudahBuka = true;
}
let sudahBuka = false;
addEventListener('hashchange', buka);
saatBerubah(detik => {
  detakMenu();
  if (halaman === 'beranda') detakBeranda(detik);
  else if (halaman === 'langit') { if (detik) detakBeranda(true); else if (document.activeElement?.id !== 'kota') { const y = scrollY; layarLangit(true); scrollTo(0, y); } }
  else if (Object.hasOwn(layarAlat, halaman)) detakUtilitas(halaman, detik);
  else if (UTAMA.includes(halaman)) lukis(detik);
});
if (window.top !== window.self) throw new Error('Dengar Paham hanya bisa dibuka di halamannya sendiri');
mulaiPapan();
pasangTema(); buka(); mulaiLangit(); // temanya dulu, supaya gambar langit memakai warna yang benar

/* waktu latihan: dihitung saat halaman latihan terbuka dan masih dipakai atau berbunyi */
let sentuh = Date.now(); for (const k of ['pointerdown', 'keydown', 'scroll']) addEventListener(k, () => { sentuh = Date.now(); }, { passive: true });
// latihan di Rihlah dan Saudi Arabic Basic Course masuk porsi Percakapan, Nahwu dasar masuk porsi Kampus, Al-Hadits dan Fikih masuk porsi Kajian
setInterval(() => { const f = { kursus: 'percakapan', rihlah: 'percakapan', nahwu: 'kampus', hadits: 'kajian', fikih: 'kajian', muamalah: 'kajian' }[fokus] || fokus; if (sedangMain()) sentuh = Date.now(); if (FOKUS[f] && !UTAMA.includes(halaman) && document.visibilityState === 'visible' && (Date.now() - sentuh < 60000 || $('iframe.video'))) tambahWaktu(f, 5); }, 5000);

// suara lama diganti suara baru di versi 5.2, jadi simpanannya di HP dihapus supaya tidak memakan tempat
if (S.set.simpan.includes('asli')) { S.set.simpan = S.set.simpan.filter(x => x !== 'asli'); simpan(); }
bersihkanMurottal(); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && bersihkanMurottal());
if (window.caches) for (const n of WADAH_LAMA) caches.delete(n).catch(() => {});
/* suara Al-Mu'aiqly yang dulu tersimpan dihapus: qari ini belum masuk daftar izin simpan */
if (window.caches) caches.open(WADAH).then(async w => { for (const r of await w.keys()) if (r.url.includes('MaherAlMuaiqly')) await w.delete(r); }).catch(() => {});
// simpanan aplikasi berganti selagi halaman lama terbuka = versi baru sudah siap dipakai. Pemasangan pertama tidak dihitung.
if (navigator.serviceWorker?.controller) navigator.serviceWorker.addEventListener('controllerchange', versiSiap);
if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
  const cek = () => document.visibilityState === 'visible' && r.update().catch(() => {}); // aplikasi yang lama terbuka tetap dapat versi baru
  cek(); document.addEventListener('visibilitychange', cek);
}).catch(() => {}));
