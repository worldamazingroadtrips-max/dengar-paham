// Menu utama, halaman Belajar, dan halaman Lainnya
import { app, S, ik, pasangAksi } from './alat.js';
import { gambar } from './gambar.js';
import { kepalaFokus } from './bingkai.js';
import { kartuKursus } from './kursus.js';
import { kartuNahwu } from './nahwu.js';
import { kartuIrab, NAMA_IRAB, irabLulus } from './irab.js';
import { kartuDoa, NAMA_DOA, jumlahHafal } from './doa.js';
import { kartuFikih, NAMA_FIKIH, JUMLAH_FIKIH, fikihDibaca } from './fikih.js';
import { kartuMuamalah, NAMA_MUAMALAH, JUMLAH_MUAMALAH, muamalahDibaca } from './muamalah.js';
import { kartuRihlah, NAMA_RIHLAH, rihlahLulus } from './rihlah.js';
import { kartuSharaf, NAMA_SHARAF, sharafLulus } from './sharaf.js';
import { berikutDialog, lulusTopik } from './dialog.js';
import { kenalUngkapan, jumlahUngkapan } from './kajian.js';
import { TOPIK } from '../data/percakapan.js';
import { KEGIATAN } from '../data/kampus.js';
import { ulanganHariIni } from './ulangan.js';
import { bunyiLulus } from './bunyi.js';
import { berikutnya, sisa, jamDi } from './langit.js';
import { VERSI } from './tentang.js';
import { kalenderKini, nomorIni, tulisH } from './kalender.js';
import { NAMA_RADIO, kartuRadio } from './radio.js';
import { adaUmmAlQura } from './hisab.js';

// kunci, alamat, tulisan, gambar, warna, tempatnya: hp (hanya bilah bawah), lebar (hanya tablet ke atas), kosong (dua-duanya)
// bahasa: di layar sedang yang pendek, modul bahasa digabung ke tombol Belajar supaya ikonnya tetap besar
const MENU = [
  ['beranda', 'Beranda', 'beranda', 'beranda', ''], ['quran', 'Al-Qur\'an', 'quran', 'quran', ''], ['hadits', 'Al-Hadits', 'hadits', 'hadits', ''],
  ['doa', "Do'a", 'doa', 'doa', 'lebar'], ['fikih', '<i class="panjang">Fikih Ibadah</i><i class="singkat">Fikih</i>', 'fikih', 'fikih', 'lebar'], ['muamalah', '<i class="panjang">Fikih Muamalah</i><i class="singkat">Muamalah</i>', 'muamalah', 'muamalah', 'lebar'], ['utilitas', 'Utilitas', 'utilitas', 'utilitas', 'lebar'], ['radio', '<i class="panjang">Radio Online</i><i class="singkat">Radio</i>', 'radio', 'radio', 'lebar'],
  ['belajar', 'Belajar', 'belajar', 'belajar', 'hp'],
  ['percakapan', 'Percakapan', 'percakapan', 'percakapan', 'lebar bahasa'], ['kajian', 'Kajian', 'kajian', 'kajian', 'lebar bahasa'], ['kampus', 'Kampus', 'kampus', 'kampus', 'lebar bahasa'],
  ['rihlah', '<i class="panjang">Rihlah: Kursus Arab</i><i class="singkat">Rihlah</i>', 'rihlah', 'rihlah', 'lebar bahasa'],
  ['kursus', '<i class="panjang">Saudi Basic Course</i><i class="singkat">Saudi Course</i>', 'kursus', 'kursus', 'lebar bahasa'], ['irab', 'Nahwu', 'nahwu', 'nahwu', 'lebar bahasa'], ['sharaf', 'Sharaf', 'sharaf', 'sharaf', 'lebar bahasa'],
  ['ulangan', 'Ulangan pintar', 'ulangan', 'beranda', 'sisi'], ['kamus', 'Kamus', 'kamus', 'kursus', 'sisi'], ['program', 'Program harian', 'program', 'quran', 'sisi'],
  ['lainnya', 'Lainnya', 'lainnya', 'lain', '']
];
export const isiMenu = () => `<a class="merek" href="#beranda" tabindex="-1" aria-hidden="true"><img src="icons/ikon-192.png" alt="" width="44" height="44"><span>Dengar Paham</span></a>${MENU.map(([k, t, g, f, d]) => `<a href="#${k}" data-k="${k}" class="f-${f}${d ? ` di-${d}` : ''}">${gambar(g)}<span>${t}</span></a>`).join('')}<a class="nav-salat" href="#langit" hidden></a>`;
// hitungan mundur salat di kaki menu samping, tampil bila layarnya cukup tinggi
export function detakMenu() {
  const e = document.querySelector('.nav-salat'); if (!e) return; const b = berikutnya(); e.hidden = !b; if (!b) return;
  const t = `<small>Menuju ${b.nama}, ${jamDi(b.waktu)}</small><b>${sisa(b.waktu - Date.now()).teks}</b>`; if (e.dataset.t !== t) { e.innerHTML = t; e.dataset.t = t; }
}

export const petak = ({ ke, g, f, nama, ket, kecil = '', nilai }) => `<li><a class="petak f-${f}" href="${ke}">${gambar(g)}<span class="nama">${kecil ? `<small>${kecil}</small>` : ''}<b>${nama}</b><small>${ket}</small>${nilai ? `<span class="nilai"><i style="width:${Math.round(nilai * 100)}%"></i></span>` : ''}</span>${ik('lanjut', 22)}</a></li>`;
export function layarBelajar() {
  const k = kartuKursus(), n = kartuNahwu(), p = berikutDialog('percakapan'), c = berikutDialog('kampus'), lp = TOPIK.filter(lulusTopik).length, lk = KEGIATAN.filter(lulusTopik).length, u = kenalUngkapan(), ju = jumlahUngkapan(), g = ulanganHariIni(), t = bunyiLulus();
  app.innerHTML = `${kepalaFokus('kursus', 'Belajar', 'Pilih yang ingin Anda kuasai hari ini.')}
  <main class="wadah tumpuk"><section><h2>Doa dan fikih</h2><ul class="deret-petak">
    ${petak({ ke: '#doa', g: 'doa', f: 'doa', nama: NAMA_DOA, ket: kartuDoa().nama, nilai: jumlahHafal() / 194 })}
    ${petak({ ke: '#fikih', g: 'fikih', f: 'fikih', nama: NAMA_FIKIH, ket: kartuFikih().nama, nilai: fikihDibaca() / JUMLAH_FIKIH })}
    ${petak({ ke: '#muamalah', g: 'muamalah', f: 'muamalah', nama: NAMA_MUAMALAH, ket: kartuMuamalah().nama, nilai: muamalahDibaca() / JUMLAH_MUAMALAH })}</ul></section>
  <section><h2>Bahasa untuk dipakai</h2><ul class="deret-petak">
    ${petak({ ke: '#rihlah', g: 'rihlah', f: 'rihlah', nama: NAMA_RIHLAH, ket: kartuRihlah().nama, nilai: rihlahLulus() / 36 })}
    ${petak({ ke: '#percakapan', g: 'percakapan', f: 'percakapan', nama: 'Percakapan', ket: p ? `Berikutnya: ${p.t.nama}` : 'Semua keadaan sudah bisa', nilai: lp / TOPIK.length })}
    ${petak({ ke: '#kajian', g: 'kajian', f: 'kajian', nama: 'Kajian', ket: `${u} dari ${ju} ungkapan sudah dikenali`, nilai: u / ju })}
    ${petak({ ke: '#kampus', g: 'kampus', f: 'kampus', nama: 'Kampus', ket: c ? `Berikutnya: ${c.t.nama}` : 'Semua keadaan sudah bisa', nilai: lk / KEGIATAN.length })}
    ${petak({ ke: '#kursus', g: 'kursus', f: 'kursus', nama: 'Saudi Arabic Basic Course', ket: k.nama })}
    ${petak({ ke: '#irab', g: 'nahwu', f: 'nahwu', nama: NAMA_IRAB, ket: kartuIrab().nama, nilai: irabLulus() / 42 })}
    ${petak({ ke: '#sharaf', g: 'sharaf', f: 'sharaf', nama: NAMA_SHARAF, ket: kartuSharaf().nama, nilai: sharafLulus() / 42 })}
    ${petak({ ke: '#nahwu', g: 'nahwu', f: 'nahwu', nama: 'Nahwu dasar', ket: n.nama })}</ul></section>
    <section><h2>Kata dan telinga</h2><ul class="deret-petak">
    ${petak({ ke: '#ulangan', g: 'ulangan', f: 'beranda', nama: 'Ulangan pintar', ket: g ? `${g} kartu menunggu` : 'Kartu muncul tepat sebelum Anda lupa' })}
    ${petak({ ke: '#kerap', g: 'kerap', f: 'quran', nama: '300 kata tersering', ket: 'Membuka 75% kata Al-Qur\'an', nilai: (S.ringkas.persen || 0) / 100 })}
    ${petak({ ke: '#bunyi', g: 'bunyi', f: 'hadits', nama: 'Latihan telinga', ket: t ? `${t} pasang bunyi sudah lulus` : 'Membedakan bunyi yang mirip' })}
    ${petak({ ke: '#kamus', g: 'kamus', f: 'kursus', nama: 'Kamus', ket: 'Cari dari Indonesia, Latin, atau Arab' })}</ul></section></main>`;
  pasangAksi({});
}
export function layarLainnya() {
  app.innerHTML = `${kepalaFokus('percakapan', 'Lainnya', 'Kiblat, kalender, target, pengaturan, dan sumber.')}
  <main class="wadah tumpuk"><section><h2>Utilitas</h2><ul class="deret-petak">
    ${petak({ ke: '#radio', g: 'radio', f: 'radio', nama: NAMA_RADIO, ket: kartuRadio().nama })}
    ${petak({ ke: '#kiblat', g: 'kiblat-u', f: 'utilitas', nama: 'Arah Kiblat', ket: 'Kompas, matahari, dan peta' })}
    ${petak({ ke: '#kalender', g: 'kalender-u', f: 'kajian', nama: 'Kalender Hijriah', ket: adaUmmAlQura ? `Hari ini ${tulisH(kalenderKini().hijri(nomorIni()))}` : 'Hari puasa dan hari penting' })}
    ${petak({ ke: '#masjid', g: 'masjid-u', f: 'percakapan', nama: 'Masjid Terdekat', ket: 'Jarak, arah, dan rutenya' })}
    ${petak({ ke: '#siaran-makkah', g: 'makkah-u', f: 'doa', nama: 'Masjidil Haram Live', ket: 'Siaran resmi 24 jam' })}
    ${petak({ ke: '#siaran-madinah', g: 'madinah-u', f: 'quran', nama: 'Masjid Nabawi Live', ket: 'Siaran resmi 24 jam' })}</ul></section>
    <section><h2>Rencana Anda</h2><ul class="deret-petak">
    ${petak({ ke: '#program', g: 'program', f: 'quran', nama: 'Program 30 dan 90 hari', ket: 'Latihan harian dan tes setiap pekan' })}
    ${petak({ ke: '#target', g: 'target', f: 'percakapan', nama: 'Target bulanan', ket: 'Bulan apa bisa apa' })}
    ${petak({ ke: '#langit', g: 'langit', f: 'beranda', nama: 'Waktu salat dan cuaca', ket: 'Hitung mundur, lokasi, dan ramalan jam demi jam' })}</ul></section>
    <section><h2>Alat</h2><ul class="deret-petak">
    ${petak({ ke: '#cari', g: 'cari', f: 'quran', nama: 'Cari ayat', ket: 'Dengan satu kata, beberapa kata, atau kalimat bebas' })}
    ${petak({ ke: '#hadis-jelajah', g: 'hadits', f: 'hadits', nama: 'Jelajahi hadis', ket: 'Menurut kitab, tema, atau kata' })}
    ${petak({ ke: '#kamus', g: 'kamus', f: 'kursus', nama: 'Kamus', ket: 'Cari dari Indonesia, Latin, atau Arab' })}
    ${petak({ ke: '#salat', g: 'salat', f: 'kajian', nama: 'Dengar di salat sungguhan', ket: 'Latihan menangkap kata dari bacaan imam' })}</ul></section>
    <section><h2>Aplikasi</h2><ul class="deret-petak">
    ${petak({ ke: '#atur', g: 'atur', f: 'lain', nama: 'Pengaturan', ket: 'Ukuran huruf, tema, qari, dan simpan suara' })}
    ${petak({ ke: '#tentang', g: 'tentang', f: 'percakapan', nama: 'Tentang', ket: `Versi ${VERSI} dan sejarahnya` })}
    ${petak({ ke: '#sumber', g: 'sumber', f: 'kampus', nama: 'Sumber dan izin', ket: 'Asal bahan, dan lembar periksa untuk ustadz' })}
    ${petak({ ke: '#ketentuan', g: 'hukum', f: 'hadits', nama: 'Ketentuan dan privasi', ket: 'Penyangkalan, data Anda, dan hak cipta' })}</ul></section></main>`;
  pasangAksi({});
}
