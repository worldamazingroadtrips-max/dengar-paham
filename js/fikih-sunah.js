// Salat sunah dan salat jenazah, bagian dari Fikih Ibadah: waktunya di tempat pengguna, tata cara bergambar, bacaan, dalil, dan pilihan empat mazhab.
import { app, $, $$, S, simpan, ik, pasangAksi, pergi } from './alat.js';
import { berkas, denganIsi } from './latihan.js';
import { infoSurat, muatSurat } from './mushaf.js';
import { putarAyat } from './sharaf.js';
import { bukaDoa } from './doa.js';
import { hentikanDoa, siapkanDoa, simpanDoa, hapusDoa, tersimpanDoa, besarDoa } from './doa-suara.js';
import { jadwal, jamDi, metode, tempat, mintaLokasi, kabarLokasi, zona } from './langit.js';
import { kalenderKini, nomorIni, masehi, dekatHari } from './kalender.js';
import { adaUmmAlQura, nomorDi } from './hisab.js';
import { MAZHAB, URUT, jauh, pilihMazhab, tandaiPilihan, ustadz } from './fikih-inti.js';
import { TANDA, bukaRujukan, alamat, taut, daftarRujukan, penilaian, lafaz, tombolBunyi, pilihTampil, muatkan, aksiLafaz, tandaDerajat, kartuVersi, kartuAyat, isiAyat, surat, pendapat, ulama } from './fikih-bacaan.js';

const F = 'fikih', R = `#${F}-sunah`, MENIT = 6e4, HARI = 864e5;
const data = () => berkas('fikih/sunah'), gambar = () => import('./fikih-sunah-gambar.js'), kata = () => S.fikih?.w || 'tidak';
const KELOMPOK = [['Mengiringi salat wajib', ['rawatib', 'fajar', 'antara', 'jumat']], ['Salat malam', ['tahajud', 'witir', 'tarawih']], ['Pagi sampai siang', ['syuruq', 'duha']], ['Hari raya dan kejadian alam', ['id', 'gerhana', 'istiska']], ['Karena ada sebabnya', ['masjid', 'wudu', 'istikharah', 'tobat', 'safar', 'berat']], ['Di Makkah dan Madinah', ['tawaf', 'quba', 'raudah']], ['Untuk yang wafat', ['jenazah', 'gaib']], ['Baca sebelum mengamalkan', ['waktu', 'tanya']]];
// nama salat untuk daftar dan pencarian, dengan ejaan yang biasa dipakai orang
export const SALAT_SUNAH = [['rawatib', 'Salat rawatib', 'qabliyah badiyah qobliyah sunnah muakkad 12 rakaat'], ['fajar', 'Dua rakaat sebelum Subuh', 'qabliyah subuh sunah fajar shubuh'], ['antara', 'Sebelum Asar, Magrib, dan Isya', 'qabliyah ashar maghrib isya'], ['jumat', 'Sunah di hari Jumat', 'qabliyah jumat badiyah jumat'], ['tahajud', 'Salat tahajud', 'qiyamul lail qiyamullail tahajjud malam'], ['witir', 'Salat witir', 'ganjil qunut witir'], ['tarawih', 'Salat tarawih', 'teraweh taraweh ramadan qiyam'], ['syuruq', 'Salat syuruq', 'isyraq israq syuruk'], ['duha', 'Salat duha', 'dhuha awwabin'], ['id', 'Salat Id', 'idul fitri idul adha ied lebaran takbiran hari raya'], ['gerhana', 'Salat gerhana', 'kusuf khusuf matahari bulan'], ['istiska', 'Salat istiska', 'istisqa minta hujan kemarau'], ['masjid', 'Salat masuk masjid', 'tahiyatul tahiyyatul masjid'], ['wudu', 'Salat sesudah wudu', 'syukrul wudu bilal'], ['istikharah', 'Salat istikharah', 'istikhoroh memilih jodoh pekerjaan'], ['tobat', 'Salat tobat', 'taubat ampunan dosa'], ['safar', 'Salat sepulang safar', 'musafir perjalanan'], ['berat', 'Salat saat urusan terasa berat', 'hajat kebutuhan kesulitan'], ['tawaf', 'Dua rakaat sesudah tawaf', 'thawaf maqam ibrahim umrah haji'], ['quba', 'Salat di Masjid Quba', 'madinah pahala umrah'], ['raudah', 'Salat di Raudhah dan Hijr', 'raudah rawdah nabawi hijir ismail'], ['jenazah', 'Salat jenazah', 'mayit mayat meninggal wafat laki-laki perempuan'], ['gaib', 'Salat gaib', 'ghaib kubur'], ['waktu', 'Waktu yang terlarang', 'haram makruh larangan waktu salat sunah'], ['tanya', 'Yang sering ditanyakan', 'tasbih hajat raghaib nisfu syaban bidah ushalli sujud syukur mutlak ihram miqat']];

/* ---------- waktu di tempat pengguna ---------- */
// Batasnya: matahari naik sekitar 15 menit sesudah terbit, dan tengah hari sekitar 10 menit sebelum Zuhur (Ibnu 'Utsaimin). Jam terbit cara Kemenag dimajukan 3 menit, jadi ditambah lagi.
export function waktuKini(kini = Date.now()) {
  const j = jadwal(kini); if (!j) return null; const dini = kini < j.subuh, a = dini ? jadwal(kini - HARI) : j, b = dini ? j : jadwal(kini + HARI), lama = b.subuh - a.magrib;
  const w = { a, b, kini, naik: a.terbit + (metode() === 'kemenag' ? 18 : 15) * MENIT, panas: a.terbit + (a.magrib - a.terbit) / 4, puncak: a.zuhur - 10 * MENIT, tengah: a.magrib + lama / 2, akhir: b.subuh - lama / 3 };
  w.R = [['fajar', a.subuh, a.terbit], ['terbit', a.terbit, w.naik], ['duha', w.naik, w.puncak], ['puncak', w.puncak, a.zuhur], ['siang', a.zuhur, a.asar], ['sore', a.asar, a.magrib], ['magrib', a.magrib, a.isya], ['malam', a.isya, Math.max(a.isya, w.akhir)], ['akhir', Math.max(a.isya, w.akhir), b.subuh]].filter(r => r[2] > r[1]);
  const r = w.R.find(x => kini < x[2]) || w.R[0]; w.x = r[0]; w.dari = r[1]; w.sampai = r[2]; return w;
}
const ramadan = () => { try { return adaUmmAlQura && kalenderKini().hijri(nomorIni()).m === 9; } catch { return false; } };
const hariRaya = () => { try { const h = adaUmmAlQura && kalenderKini().hijri(nomorIni()); return h && h.m === 10 && h.d === 1 ? 'Idul Fitri' : h && h.m === 12 && h.d === 10 ? 'Idul Adha' : ''; } catch { return ''; } };
const KINI = {
  fajar: w => ['Waktu sunah Fajar', 'Dua rakaat sebelum salat Subuh. Sesudah salat Subuh, tunggu sampai matahari naik.', ['fajar', hariRaya() ? 'id' : 'waktu'], 'hati'],
  terbit: () => ['Tunggu sebentar', 'Matahari sedang terbit. Jangan salat sunah dulu, isi dengan dzikir pagi.', ['syuruq', 'waktu'], 'jangan'],
  duha: w => hariRaya() ? ['Waktu salat Id', `Menurut kalender di aplikasi ini, hari ini ${hariRaya()}. Ikuti pengumuman pemerintah setempat.`, ['id', 'duha'], 'utama'] : w.kini < w.panas ? ['Waktu duha', `Sudah boleh salat duha. Yang paling utama mulai sekitar ${jamDi(w.panas)}, saat panas terasa.`, ['duha', 'syuruq'], 'baik'] : ['Waktu duha yang paling utama', 'Matahari mulai terasa panas. Kerjakan dua rakaat atau lebih.', ['duha', w.a.jumat ? 'jumat' : 'istikharah'], 'utama'],
  puncak: () => ['Tunggu sampai Zuhur', 'Matahari tepat di puncak. Hanya sekitar sepuluh menit.', ['waktu', 'rawatib'], 'jangan'],
  siang: w => w.a.jumat ? ['Hari Jumat', 'Sesudah salat Jumat ada sunah dua atau empat rakaat.', ['jumat', 'masjid'], 'baik'] : ['Boleh salat sunah', 'Ada sunah sebelum dan sesudah Zuhur, dan boleh salat sunah apa saja.', ['rawatib', 'istikharah'], 'baik'],
  sore: () => ['Sore, menjelang Magrib', 'Sebelum salat Asar boleh dua atau empat rakaat. Sesudah salat Asar, tunggu sampai Magrib.', ['antara', 'waktu'], 'hati'],
  magrib: () => ['Sesudah Magrib', 'Dua rakaat sesudah Magrib, lalu boleh salat sunah apa saja sampai Isya.', ['rawatib', 'antara'], 'baik'],
  malam: w => ramadan() ? ['Waktu tarawih', 'Kerjakan sesudah salat Isya, lalu tutup dengan witir.', ['tarawih', 'witir'], 'utama', 1] : ['Waktu salat malam', `Kalau khawatir tidak terbangun, witirlah sebelum tidur. Yang paling utama mulai pukul ${jamDi(w.akhir)}.`, ['witir', 'tahajud'], 'baik', 1],
  akhir: () => ['Sepertiga malam terakhir', 'Waktu yang paling utama untuk tahajud, witir, doa, dan istigfar.', ['tahajud', 'witir'], 'utama']
};
const RUAS = { fajar: 'Sunah Fajar', terbit: 'Matahari terbit', duha: 'Duha', puncak: 'Tengah hari', siang: 'Siang', sore: 'Sesudah Asar', magrib: 'Magrib', malam: 'Malam', akhir: 'Sepertiga akhir' };
const NAMA = Object.fromEntries(SALAT_SUNAH.map(([i, n]) => [i, n]));
const jarak = (a, b) => a === b ? jamDi(a) : `${jamDi(a)} sampai ${jamDi(b)}`;
export const garisHari = w => `<div class="sn-garis" role="img" aria-label="Sekarang: ${RUAS[w.x]}">${w.R.map(([k, a, z]) => `<i class="g-${k}" style="flex-grow:${Math.round((z - a) / MENIT)}">${k === w.x ? `<b style="left:${Math.min(100, Math.max(0, (w.kini - a) / (z - a) * 100)).toFixed(0)}%"></b>` : ''}</i>`).join('')}</div><div class="sn-jam" aria-hidden="true">${[['subuh', w.a.subuh], ['zuhur', w.a.zuhur], ['magrib', w.a.magrib], ['subuh', w.b.subuh]].map(([n, t], i, A) => `<span style="left:${((t - A[0][1]) / (A[3][1] - A[0][1]) * 100).toFixed(1)}%">${n[0].toUpperCase() + n.slice(1)}</span>`).join('')}</div>`;
const mintaLok = (t = 'Waktunya dihitung dari letak matahari di tempat Anda.') => `<div class="sn-lokasi"><p>${kabarLokasi === 'cari' ? 'Mencari lokasi Anda...' : kabarLokasi || t}</p><p class="bs-alat"><button type="button" class="btn" data-aksi="lokasi">${ik('pin', 20)}Izinkan lokasi</button><a class="tautan" href="#langit">Pilih kota</a></p></div>`;
function kartuKini() {
  const w = waktuKini(); if (!w) return `<h2>Sekarang salat apa?</h2>${mintaLok()}`; const [j, t, I, n, subuh] = KINI[w.x](w);
  return `<p class="sn-tempat">${ik('pin', 18)}<span>${tempat()}, pukul ${jamDi(w.kini)}</span></p><h2>${j}</h2><p>${t}</p>${garisHari(w)}<p class="sn-sampai n-${n}">${ik('jam', 20)}<span>Sampai ${subuh ? `Subuh, pukul ${jamDi(w.b.subuh)}` : `pukul ${jamDi(w.sampai)}`}</span></p><ul class="sn-saran">${I.map(i => `<li><a href="${R}-${i}">${NAMA[i]}${ik('lanjut', 18)}</a></li>`).join('')}</ul>`;
}
/* baris waktu untuk satu halaman: [nama, jam, keterangan, sedang berlangsung] */
const diAntara = (w, a, z) => w.kini >= a && w.kini < z;
function berikutId(w) {
  if (!adaUmmAlQura) return []; const K = kalenderKini(), n = nomorIni(), h = K.hijri(n), L = []; for (let y = h.y; y <= h.y + 1; y++) for (const [m, d, nama] of [[10, 1, 'Idul Fitri'], [12, 10, 'Idul Adha']]) { const k = K.awal(K.urut(y, m)) + d - 1; if (k >= n) L.push([k, nama]); }
  return L.sort((a, b) => a[0] - b[0]).slice(0, 2).map(([k, nama]) => { const j = jadwal(k * HARI + 36e6), g = (metode() === 'kemenag' ? 18 : 15) * MENIT; return [`${nama}, ${masehi(k)}`, j ? jarak(j.terbit + g, j.zuhur - 10 * MENIT) : dekatHari(k - n), j ? dekatHari(k - n) : '', k === n]; });
}
const JADWAL = {
  rawatib: w => [['Dua sebelum Subuh', jarak(w.a.subuh, w.a.terbit), '', w.x === 'fajar'], ['Empat sebelum Zuhur, dua sesudahnya', jarak(w.a.zuhur, w.a.asar), w.a.jumat ? 'Hari ini Jumat, lihat sunah Jumat' : '', w.x === 'siang'], ['Dua sesudah Magrib', jarak(w.a.magrib, w.a.isya), '', w.x === 'magrib'], ['Dua sesudah Isya', `mulai ${jamDi(w.a.isya)}`, 'Sesudah salat Isya, sebelum witir', w.x === 'malam' || w.x === 'akhir']],
  fajar: w => [['Sebelum salat Subuh', jarak(w.a.subuh, w.a.terbit), '', w.x === 'fajar'], ['Kalau terlewat', `mulai ${jamDi(w.naik)}`, 'Sesudah matahari naik', false]],
  antara: w => [['Sebelum Asar', `mulai ${jamDi(w.a.asar)}`, 'Dua atau empat rakaat', w.x === 'sore'], ['Sebelum Magrib', `mulai ${jamDi(w.a.magrib)}`, 'Di antara azan dan iqamah', w.x === 'magrib'], ['Sebelum Isya', `mulai ${jamDi(w.a.isya)}`, 'Di antara azan dan iqamah', false]],
  jumat(w) { let n = nomorDi(w.kini, zona()); while ((n + 4) % 7 !== 5) n++; if (n === nomorDi(w.kini, zona()) && w.kini > w.a.asar) n += 7; const j = jadwal(n * HARI + 36e6), g = (metode() === 'kemenag' ? 18 : 15) * MENIT; return [[n === nomorDi(w.kini, zona()) ? 'Hari ini' : 'Jumat berikutnya', masehi(n, false), '', false], ['Salat sunah sebelum khotbah', `mulai ${jamDi(j.terbit + g)}`, 'Semampunya, dua rakaat dua rakaat', false], ['Masuk waktu Jumat', jamDi(j.zuhur), '', false]]; },
  malam: w => [['Mulai sesudah salat Isya', jamDi(w.a.isya), '', w.x === 'malam' && w.kini < w.tengah], ['Tengah malam', jamDi(w.tengah), '', w.x === 'malam' && w.kini >= w.tengah], ['Sepertiga malam terakhir', jarak(w.akhir, w.b.subuh), 'Waktu yang paling utama', w.x === 'akhir'], ['Berakhir saat azan Subuh', jamDi(w.b.subuh), '', false]],
  syuruq: w => [['Matahari terbit', jamDi(w.a.terbit), 'Tunggu dulu sambil berdzikir', w.x === 'terbit'], ['Boleh salat', `mulai ${jamDi(w.naik)}`, 'Sekitar seperempat jam sesudah terbit', w.x === 'duha']],
  duha: w => [['Mulai', jamDi(w.naik), 'Sesudah matahari naik', w.x === 'duha' && w.kini < w.panas], ['Paling utama', `mulai ${jamDi(w.panas)}`, 'Sesudah lewat seperempat siang', w.x === 'duha' && w.kini >= w.panas], ['Berakhir', jamDi(w.puncak), 'Sekitar sepuluh menit sebelum Zuhur', false]],
  id: w => berikutId(w),
  larang: w => [['Sesudah salat Subuh', jarak(w.a.subuh, w.a.terbit), 'Kecuali dua rakaat sebelum Subuh', w.x === 'fajar'], ['Matahari terbit', jarak(w.a.terbit, w.naik), 'Waktu singkat, paling ketat', w.x === 'terbit'], ['Tengah hari', jarak(w.puncak, w.a.zuhur), 'Waktu singkat, paling ketat', w.x === 'puncak'], ['Sesudah salat Asar', jarak(w.a.asar, w.a.magrib), 'Dihitung dari salat Asar Anda', w.x === 'sore'], ['Matahari terbenam', jarak(w.a.magrib - 15 * MENIT, w.a.magrib), 'Waktu singkat, paling ketat', w.kini > w.a.magrib - 15 * MENIT && w.x === 'sore']]
}; JADWAL.tahajud = JADWAL.witir = JADWAL.malam;
JADWAL.tarawih = w => { const L = JADWAL.malam(w); if (!adaUmmAlQura || ramadan()) return L; const K = kalenderKini(), n = nomorIni(), h = K.hijri(n); let k = K.awal(K.urut(h.y, 9)); if (k < n) k = K.awal(K.urut(h.y + 1, 9)); return [['Ramadan berikutnya', masehi(k), `${dekatHari(k - n)}, mulai malam sebelumnya`, false], ...L.slice(0, 1), L[3]]; };
const KAKI = { id: 'Tanggalnya menurut kalender di aplikasi ini. Ikuti pengumuman pemerintah setempat.', gerhana: '', tarawih: 'Tanggalnya menurut kalender di aplikasi ini. Ikuti pengumuman pemerintah setempat.' };
const LARANG = { fajar: 'Sesudah salat Subuh', terbit: 'Saat matahari terbit', puncak: 'Saat tengah hari', sore: 'Sesudah salat Asar' };
// salat yang tidak terikat jam: boleh sekarang atau tunggu dulu, menurut mazhab yang dipilih
function boleh(p, w, m) {
  const x = LARANG[w.x], singkat = w.x === 'terbit' || w.x === 'puncak' || w.x === 'sore' && w.kini > w.a.magrib - 15 * MENIT, tunggu = w.x === 'fajar' ? w.naik : w.sampai, jz = p.g === 'jenazah' || p.g === 'gaib';
  if (!x || jz && !singkat) return ['baik', 'Sekarang boleh', jz && x ? 'Sesudah Subuh dan sesudah Asar, salat jenazah tetap boleh.' : 'Bukan waktu yang terlarang.'];
  if (p.J === 'sebab' && (m === 'S' || p.i === 'tawaf' && m === 'B')) return ['baik', 'Sekarang boleh', `${x}, salat sunah biasa dihindari. Yang ini ada sebabnya, jadi tetap boleh menurut ${MAZHAB[m][0]}.`];
  return ['jangan', `Tunggu sampai pukul ${jamDi(tunggu)}`, `${x} termasuk waktu yang dihindari${p.J === 'sebab' ? ` menurut ${MAZHAB[m][0]}` : ''}${w.x === 'fajar' || w.x === 'sore' ? '. Kalau Anda belum salat wajibnya, masih boleh' : ''}.`];
}
const malamDi = ms => { const j = jadwal(ms), a = ms < j.terbit ? jadwal(ms - HARI) : j, b = ms < j.terbit ? j : jadwal(ms + HARI); return ms >= j.terbit && ms < j.magrib ? (ms - j.terbit < j.magrib - ms ? [jadwal(ms - HARI).magrib, j.terbit] : [j.magrib, jadwal(ms + HARI).terbit]) : [a.magrib, b.terbit]; };
const carikanGerhana = async n => (await import('./gerhana.js')).gerhanaBerikut(Date.now(), S.lok.lat, S.lok.lon, malamDi, n);
// di halaman daftar: kabar gerhana yang sedang atau segera terlihat, paling awal tiga hari sebelumnya
export async function gerhanaDekat() {
  const el = $('.sn-dekat'); if (!el || !S.lok) return; let g; try { [g] = await carikanGerhana(1); } catch { return; } const kini = Date.now(); if (!el.isConnected) return;
  el.innerHTML = !g || g.mulai - kini > 3 * HARI ? '' : `<a href="${R}-gerhana"><span><b>${kini >= g.mulai ? `Sedang ada gerhana ${g.jenis}` : `Gerhana ${g.jenis}, ${masehi(nomorDi(g.mulai, zona()))}`}</b><small>Terlihat dari ${tempat()} pukul ${jarak(g.mulai, g.usai)}. Siapkan salat gerhana.</small></span>${ik('lanjut', 20)}</a>`;
}
async function gerhana() {
  if (!S.lok) return mintaLok('Gerhana berikutnya bisa dihitung dari tempat Anda.');
  const L = await carikanGerhana(3), kini = Date.now(); if (!L.length) return '<p class="ingat">Tidak ada gerhana yang terlihat dari tempat Anda sampai tahun 2045.</p>';
  return barisWaktu(L.map(g => [`Gerhana ${g.jenis} ${g.total}`, jarak(g.mulai, g.usai), `${masehi(nomorDi(g.mulai, zona()))}. ${g.total === 'sebagian' && g.besar ? `Tertutup ${Math.max(1, Math.round(g.besar * 100))}% dari garis tengahnya. ` : ''}${g.terbit ? 'Sudah mulai sebelum terbit. ' : ''}${g.terbenam ? 'Terbenam sebelum selesai. ' : ''}Puncaknya pukul ${jamDi(g.puncak)}.`, kini >= g.mulai && kini < g.usai]), 'Salatnya dikerjakan selama gerhana terlihat. Kalau mendung dan tidak terlihat, tidak ada salat gerhana. Jangan menatap matahari langsung.');
}
const barisWaktu = (L, kaki = '') => `<ul class="sn-waktu">${L.map(([n, j, k, y]) => `<li class="${j.length > 12 ? 'rentang' : ''}${y ? ' kini' : ''}"><span><b>${n}</b>${k ? `<small>${k}</small>` : ''}</span><em>${j}</em>${y ? '<i>Sekarang</i>' : ''}</li>`).join('')}</ul>${kaki ? `<p class="ingat">${kaki}</p>` : ''}`;
function kartuWaktu(p, m) {
  if (!p.J || p.J === 'istiska') return ''; const w = waktuKini(), atas = j => `<h2>${ik('jam', 22)}${j}</h2>`, lok = w ? `<p class="sn-tempat">${ik('pin', 18)}<span>${tempat()}</span></p>` : '';
  if (p.J === 'gerhana') return `${atas('Gerhana berikutnya')}${lok}<div class="sn-gerhana"><p class="ingat">Menghitung...</p></div>`;
  if (!w) return `${atas('Jam di tempat Anda')}${mintaLok()}`;
  if (p.J === 'sebab' || p.J === 'bebas') { const [n, j, t] = boleh(p, w, m); return `${atas('Kalau dikerjakan sekarang')}${lok}<p class="sn-boleh n-${n}"><b>${j}</b><span>${t}</span></p>`; }
  return `${atas(p.J === 'id' ? 'Hari raya berikutnya' : 'Jam hari ini')}${lok}${barisWaktu(JADWAL[p.J](w), KAKI[p.J] || '')}`;
}

/* ---------- daftar semua salat ---------- */
const dasarkan = s => s.replace('<svg ', '<svg preserveAspectRatio="xMidYMax slice" ');
const semuaLafaz = (X, PETA) => [...new Set(X.SUNAH.flatMap(p => [...p.v.map(v => v.l), ...p.S.flatMap(s => s[4] || []), ...(p.x || []).flatMap(x => x[3])]))].map(i => PETA.get(i)).filter(d => d && !d.q && d.f?.some(f => f[2].length));
export function layarDaftarSunah(M) {
  denganIsi(F, 'Salat sunah', `#${F}-salat`, Promise.all([data(), gambar(), bukaDoa()]), ([X, L, PETA]) => {
    const P = new Map(X.SUNAH.map(p => [p.i, p])), semua = semuaLafaz(X, PETA), nH = X.SUNAH.reduce((n, p) => n + p.d.length, 0);
    app.innerHTML = `${M.kepalaFk('Salat sunah', `#${F}-salat`, `<p class="istilah-atas" lang="ar" dir="rtl">صَلَاةُ التَّطَوُّعِ</p><p class="capaian">Dari rawatib sampai salat jenazah: waktunya, tata caranya, bacaannya, dan ${nH} hadis dengan derajatnya.</p><div class="fk-hulu">${L.pitaSehari()}</div>`)}
    <main class="wadah tumpuk"><section class="sn-kini">${kartuKini()}</section><div class="sn-dekat"></div>
      ${KELOMPOK.map(([j, I]) => `<section><h2>${j}</h2><ul class="fk-bab fk-tata-daftar bs-kotak sn-kotak">${I.map(i => P.get(i)).map(p => `<li><a href="${R}-${p.i}"><span class="fk-foto">${dasarkan(L.pemandangan(p.g))}</span><span class="nama"><b>${p.j}</b><span class="ar-biasa" lang="ar" dir="rtl">${p.a}</span><small>${p.w}</small><small class="fk-hitung">${p.h}</small></span></a></li>`).join('')}</ul></section>`).join('')}
      <section class="fk-sepakat"><h2>${ik('benar', 22)}Mulai dari mana?</h2><p>Pilih satu yang paling ringan, lalu rutinkan: <a class="tautan" href="${R}-fajar">dua rakaat sebelum Subuh</a>, <a class="tautan" href="${R}-witir">witir walau satu rakaat</a>, atau <a class="tautan" href="${R}-duha">dua rakaat duha</a>. Amal yang paling dicintai Allah adalah yang paling rutin, walaupun sedikit.</p>${taut(X, ['B6464', 'M783b'])}</section>
      <section><h2>Arti tanda derajat</h2><dl class="bs-arti-tanda">${Object.entries(TANDA).map(([k, [, t]]) => `<div><dt>${tandaDerajat(k)}</dt><dd>${t}</dd></div>`).join('')}</dl></section>
      <div class="simpan-daftar"><span><b>Tanpa internet</b><small class="bs-kabar" aria-live="polite">Simpan semua rekaman doa dan teks ayatnya, sekitar ${(besarDoa(semua) / 1e6).toFixed(0)} MB.</small></span><button type="button" class="btn kedua" data-aksi="simpanSuara">Simpan</button></div>
      ${ustadz('Kalau kebiasaan di masjid Anda berbeda dengan yang ada di sini')}</main>`;
    const kabar = t => { const k = $('.bs-kabar'); if (k) k.textContent = t; }, tombol = t => { const b = $('[data-aksi=simpanSuara]'); if (b) b.textContent = t; }, cek = async () => { if (await tersimpanDoa(semua)) { kabar('Semua rekaman doa dan ayatnya sudah tersimpan di perangkat Anda.'); tombol('Hapus'); return true; } };
    cek(); hidup('.sn-kini', kartuKini); gerhanaDekat(); $('.sn-kini').addEventListener('segar', gerhanaDekat);
    pasangAksi({ lokasi: cariLokasi, async simpanSuara(el) { el.disabled = true; try { if (await tersimpanDoa(semua)) { await hapusDoa(semua); kabar('Rekamannya sudah dihapus dari perangkat ini.'); tombol('Simpan'); } else { await simpanDoa(semua, (a, b) => kabar(`Menyimpan ${a} dari ${b} doa`)); await Promise.allSettled([...new Set(X.SUNAH.flatMap(p => p.q.map(q => q[0])))].map(muatSurat)); await cek(); } } catch { kabar('Belum berhasil disimpan. Periksa internet, lalu coba lagi.'); } el.disabled = false; } });
  });
}
// kartu waktu diperbarui tiap setengah menit selama halamannya terbuka, dan segera sesudah lokasi didapat
let jaga = 0, lama = '';
function hidup(pilih, isi) { clearInterval(jaga); const el = $(pilih); if (!el) return; const baru = () => { if (!el.isConnected) return clearInterval(jaga); const h = isi(); if (h !== lama) { lama = h; el.innerHTML = h; el.dispatchEvent(new Event('segar')); } }; lama = isi(); jaga = setInterval(baru, 3e4); hidup.segar = baru; }
function cariLokasi() { const a = S.lok?.waktu, t0 = Date.now(); mintaLokasi(); hidup.segar?.(); const t = setInterval(() => { if (S.lok?.waktu !== a || kabarLokasi && kabarLokasi !== 'cari' || Date.now() - t0 > 3e4) { clearInterval(t); hidup.segar?.(); } }, 400); }

/* ---------- satu salat ---------- */
// bagan rakaat: tiap lambang punya tulisan, jadi tidak hanya mengandalkan warna
const KEPING = { t: ['takbir', 'takbiratul ihram'], z: ['', 'takbir tambahan'], f: ['baca', 'Al-Fatihah dan surat'], k: ['rukuk', 'rukuk'], j: ['sujud', 'sujud'], d: ['duduk', 'tasyahud lalu berdiri lagi'], s: ['salam', 'salam'], r: ['', 'satu rakaat'] };
const bagan = (X, B) => `<ul class="sn-bagan">${B.map(([n, pola, , r]) => { let k = 0; return `<li><b>${n}</b><span class="sn-pola">${pola.split(' ').map(x => `<i class="k-${x}" title="${KEPING[x][1]}">${x === 'r' || x === 'z' ? ++k : KEPING[x][0]}</i>`).join('')}</span>${taut(X, r)}</li>`; }).join('')}</ul>${[...new Set(B.flatMap(b => b[1].split(' ')))].some(x => x === 'z') ? '<p class="ingat"><i class="sn-contoh k-z">1</i> takbir tambahan. <i class="sn-contoh k-f">baca</i> Al-Fatihah dan surat.</p>' : ''}`;
const keVideo = '<button type="button" class="bs-putar" data-aksi="lompat" data-k="video"><span class="bulat-kecil">' + ik('putar', 20) + '</span><span>Dengar di video</span></button>', bunyi = d => d.id === 's-takbir-id' ? keVideo : tombolBunyi(d);
const punya = (m, x) => !x || x.includes(m), satuLafaz = d => `<div class="bs-satu" data-lafaz="${d.id}">${lafaz(d)}${d.t ? `<p class="bs-arti">${d.t}</p>` : ''}<div class="bs-alat">${bunyi(d)}</div></div>`;
const langkah = (X, L, PETA, p, m) => `<ol class="bs-urut sn-langkah">${p.S.filter(s => punya(m, s[0])).map(([, g, j, t, I = [], r = []], n) => `<li class="bs-langkah"><header><span class="fk-foto">${L.langkahSunah(g, m)}<i>${n + 1}</i></span><div><h3>${j}</h3>${t ? `<p>${t}</p>` : ''}</div></header>${I.map(l => PETA.get(l)).filter(Boolean).map(d => `<details class="sn-lafaz"><summary>${ik('buku', 20)}<span>${d.j}</span></summary>${satuLafaz(d)}</details>`).join('')}${taut(X, r)}</li>`).join('')}</ol>`;
const hadis = (X, d) => `<li class="fk-dalil sn-hadis"><header><span class="fk-jenis">Hadis</span>${tandaDerajat(d.g, d.s)}</header><p class="ar-biasa fk-hadis" lang="ar" dir="rtl">${d.a.replace(/صلى الله عليه وسلم/g, 'ﷺ')}</p><p class="arti-ayat">${d.t}</p>${d.p ? `<p class="sn-perawi">Dari ${d.p}</p>` : ''}${d.k ? `<p class="fk-maksud"><small>Kaitannya</small>${d.k}</p>` : ''}${daftarRujukan(X, d)}${penilaian(X, d)}${d.e ? `<p class="fk-kitab"><a class="tautan" href="#hadis-lihat-${d.e}">Dengar dan baca hadis lengkapnya</a></p>` : ''}</li>`;
const jenisJenazah = (X, L, PETA, p, m, k) => { const [, n, T, I, a, b, r] = p.x.find(x => x[0] === k), d = PETA.get(I[0]), i = URUT.indexOf(m), t = T[i] === 'sama' ? p.x[0][2][i] : T[i]; return `<div class="fk-bingkai" style="--r:1.6">${L.letakImam(k, t, m)}</div><dl class="bs-rinci sn-beda"><div><dt>Letak imam</dt><dd>Sejajar ${t === 'tengah' ? 'tengah badan' : t} menurut ${MAZHAB[m][0]}.</dd></div><div><dt>${k === 'anak' ? 'Penjelasan' : 'Dalilnya'}</dt><dd>${a}</dd></div><div><dt>Doanya</dt><dd>${b}</dd></div></dl><div class="bs-satu" data-lafaz="${d.id}">${lafaz(d)}<p class="bs-arti">${d.t}</p><div class="bs-alat">${tombolBunyi(d)}${k === 'perempuan' ? '<span class="sn-kecil">Rekaman yang ada hanya versi laki-laki. Dengarkan itu untuk iramanya, lalu ganti "hu" menjadi "ha".</span>' : ''}</div></div>${taut(X, r)}`; };
const VIDEO = { id: ['fVD3ZHTJdDs', "Takbir hari raya, muazin Masjidil Haram Syaikh Muhammad Basa'd", "Kanal Syu'un al-A'immah wal-Mu'adzdzinin di YouTube"] };
const video = i => VIDEO[i] ? `<section class="sn-video" id="sn-video"><h2>Dengar takbirnya</h2><div class="sn-putar"><button type="button" data-aksi="video" data-v="${VIDEO[i][0]}"><span class="bulat-kecil">${ik('putar', 24)}</span><span><b>${VIDEO[i][1]}</b><small>${VIDEO[i][2]}. Diputar dari YouTube, perlu internet.</small></span></button></div></section>` : '';
const catatan = (X, C, j) => `<section class="bs-catatan" id="sn-catatan"><h2>${j}</h2>${C.map(([n, t, r]) => `<div><h3>${n}</h3><p>${t}</p>${taut(X, r)}</div>`).join('')}</section>`;
function semuaRujukan(X, p) {
  const Z = new Map(), t = r => { if (!r) return; const x = bukaRujukan(X, r); if (!Z.has(x.u)) Z.set(x.u, x); }, tt = L => (L || []).forEach(t);
  p.d.forEach(d => { tt(d.r); (d.d || []).forEach(x => t(x[2])); }); p.v.forEach(v => { tt(v.r); (v.d || []).forEach(x => t(x[2])); }); p.K.forEach(k => tt(k[2])); (p.B || []).forEach(b => tt(b[3])); p.S.forEach(s => tt(s[5])); (p.x || []).forEach(x => tt(x[6]));
  for (const [s, a, z, , r] of p.q) { const u = `https://quran.com/${s}/${a}${z > a ? `-${z}` : ''}`; Z.set(u, { u, n: `Al-Qur'an, ${infoSurat(s).nama} ayat ${a}${z > a ? ` sampai ${z}` : ''}`, ayat: 1 }); tt(r); }
  (p.r || []).forEach(x => tt(x[3])); URUT.forEach(m => tt(p.p[m]?.[1])); p.u.forEach(u => tt(u[3])); (p.c || []).forEach(c => tt(c[2]));
  const A = [...Z.values()], G = [["Al-Qur'an", x => x.ayat], ['Hadis', x => x.hadis], ['Kitab ulama', x => !x.ayat && !x.hadis]];
  return `<details class="fk-sumber bs-sumber"><summary>Semua rujukan halaman ini (${A.length})</summary>${G.map(([j, f]) => { const L = A.filter(f); return L.length ? `<h3>${j}</h3><ul>${L.map(x => `<li>${jauh(x.u, `${x.n}<small>${alamat(x.u)}</small>`)}</li>`).join('')}</ul>` : ''; }).join('')}</details>`;
}
export function layarSunah(M, i) {
  denganIsi(F, 'Salat sunah', R, Promise.all([data(), gambar(), bukaDoa()]).then(async ([X, L, PETA]) => { const p = X.SUNAH.find(x => x.i === i); if (p) await muatkan(PETA, [...new Set([...p.v.map(v => v.l), ...p.S.flatMap(s => s[4] || []), ...(p.x || []).flatMap(x => x[3])])].filter(l => PETA.has(l))); return [X, L, PETA, p]; }), ([X, L, PETA, p]) => {
    if (!p) return pergi(R); let m = M.pilihan(), jenis = 'laki'; const B = X.SUNAH, n = B.indexOf(p), lalu = B[n - 1], nanti = B[n + 1], khusus = p.b.length || URUT.some(x => p.p[x]), tanya = p.i === 'tanya', waktu = kartuWaktu(p, m);
    const LOMPAT = [['cara', p.S.length && (p.i === 'waktu' ? 'Lima waktunya' : 'Tata cara')], ['baca', p.v.length && 'Bacaan dan doa'], ['dalil', p.d.length && 'Dalil'], ['mazhab', khusus && 'Empat mazhab'], ['ulama', p.u.length && 'Ulama'], ['catatan', p.c?.length && !tanya && 'Tanya jawab']].filter(x => x[1]);
    app.innerHTML = `${M.kepalaFk(p.j, R, `<p class="istilah-atas" lang="ar" dir="rtl">${p.a}</p><p class="bs-kapan">${ik('jam', 20)}<span>${p.w}</span></p>${khusus ? pilihMazhab(m, 'Tampilkan menurut mazhab') : ''}<div class="fk-bingkai" style="--r:1.579">${L.pemandangan(p.g)}</div>`, `${n + 1} dari ${B.length}`)}
    <main class="wadah tumpuk bs-halaman sn-halaman" data-kata="${kata()}"><section><p class="sn-hukum"><span>${p.h}</span></p><p class="fk-inti">${p.n}</p>${LOMPAT.length > 2 ? `<nav class="sn-lompat" aria-label="Bagian halaman ini">${LOMPAT.map(([k, t]) => `<button type="button" data-aksi="lompat" data-k="${k}">${t}</button>`).join('')}</nav>` : ''}</section>
      ${waktu ? `<section class="sn-kartu-waktu">${waktu}</section>` : ''}
      ${p.K.length ? `<dl class="sn-fakta">${p.K.map(([a, b, r]) => `<div><dt>${a}</dt><dd>${b}${taut(X, r)}</dd></div>`).join('')}</dl>` : ''}
      ${p.x ? `<section id="sn-jenis"><h2>Laki-laki, perempuan, atau anak</h2><p class="ingat">Gambarnya dilihat dari atas. Letak imam ikut berubah menurut mazhab yang Anda pilih.</p><div class="ruas sn-jenis" role="group" aria-label="Siapa yang wafat">${p.x.map(x => `<button type="button" data-aksi="jenis" data-k="${x[0]}" aria-pressed="${x[0] === jenis}">${x[1].replace('Jenazah ', '').replace(/^./, c => c.toUpperCase()).replace(' kecil', '')}</button>`).join('')}</div><div class="sn-isi-jenis"></div></section>` : ''}
      ${p.S.length ? `<section id="sn-cara"><div class="bs-atas"><h2>${p.i === 'waktu' ? 'Lima waktunya' : 'Tata caranya'}</h2>${p.S.some(s => s[4]?.length) || p.v.length ? pilihTampil() : ''}</div><div class="sn-isi-langkah"></div></section>` : ''}
      ${p.B ? '<section id="sn-rakaat"><h2>Susunan rakaatnya</h2><div class="sn-isi-bagan"></div></section>' : ''}
      ${p.r ? surat(X, p.r) : ''}
      ${p.v.length ? `<section id="sn-baca"><h2>${p.v.length > 1 ? `${p.v.length} bacaan dan doa` : 'Bacaannya'}</h2><ol class="bs-daftar">${p.v.map((v, k) => kartuVersi(X, v, PETA.get(v.l), k + 1, m)).join('')}</ol></section>` : ''}
      ${video(p.i)}
      ${p.d.length ? `<section id="sn-dalil"><h2>Dalil dari hadis</h2><ul class="fk-dalil-dalil">${p.d.map(d => hadis(X, d)).join('')}</ul></section>` : ''}
      ${p.q.length ? `<section${p.d.length ? '' : ' id="sn-dalil"'}><h2>Dalil dari Al-Qur'an</h2><ul class="fk-dalil-dalil">${p.q.map(q => kartuAyat(X, q)).join('')}</ul></section>` : ''}
      ${khusus ? pendapat(X, p, m).replace('<section>', '<section id="sn-mazhab">') : ''}
      ${p.u.length ? ulama(X, p.u).replace('<section><h2>Pendapat ulama</h2>', '<section id="sn-ulama"><h2>Amalan sahabat dan pendapat ulama</h2>') : ''}
      ${p.c?.length ? catatan(X, p.c, tanya ? 'Apa kata ulama' : 'Yang sering ditanyakan') : ''}
      ${p.l?.length ? `<section class="rak"><h2>Lanjutkan ke</h2><ul>${p.l.map(([t, u]) => `<li><a href="${u}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener"'}><span class="nama"><b>${t}</b></span>${ik('lanjut', 20)}</a></li>`).join('')}</ul></section>` : ''}
      ${semuaRujukan(X, p)}${ustadz(tanya ? 'Kalau salat ini biasa dikerjakan di tempat Anda dan Anda masih ragu' : 'Kalau masih ragu cara mana yang sebaiknya Anda pakai')}
      <div class="sebelah">${lalu ? `<a href="${R}-${lalu.i}">${ik('kembali', 20)}<span><small>Sebelumnya</small>${lalu.j}</span></a>` : `<a href="${R}">${ik('kembali', 20)}<span><small>Kembali</small>Semua salat sunah</span></a>`}${nanti ? `<a href="${R}-${nanti.i}"><span><small>Berikutnya</small>${nanti.j}</span>${ik('lanjut', 20)}</a>` : `<a href="${R}"><span><small>Kembali</small>Semua salat sunah</span>${ik('lanjut', 20)}</a>`}</div></main><button type="button" class="bs-henti f-${F}" data-aksi="henti"><span class="bulat-kecil">${ik('henti', 20)}</span>Berhenti</button>`;
    const isi = (q, h) => { const el = $(q); if (el) el.innerHTML = h; };
    const tampil = gerak => { hentikanDoa(); tandaiPilihan(m); isi('.sn-isi-langkah', langkah(X, L, PETA, p, m)); if (p.B) { const b = p.B.filter(x => punya(m, x[2])); isi('.sn-isi-bagan', b.length ? bagan(X, b) : ''); } if (p.x) isi('.sn-isi-jenis', jenisJenazah(X, L, PETA, p, m, jenis)); if (gerak) { $$('.bs-versi').forEach(e => e.classList.toggle('terpilih', e.dataset.m.includes(m))); $$('.fk-pendapat').forEach(e => e.classList.toggle('terpilih', e.dataset.m === m)); hidup.segar?.(); } };
    const bisu = $('#v-s-takbir-id .bs-bisu'); if (bisu) bisu.outerHTML = keVideo;
    tampil(); if (waktu) hidup('.sn-kartu-waktu', () => kartuWaktu(p, m)); const isiGerhana = () => { const g = $('.sn-gerhana'); if (g) gerhana().then(h => { if (g.isConnected) g.innerHTML = h; }).catch(() => { g.innerHTML = '<p class="ingat">Belum bisa dihitung. Buka lagi halaman ini saat ada internet.</p>'; }); }; if (p.J === 'gerhana') { isiGerhana(); $('.sn-kartu-waktu')?.addEventListener('segar', isiGerhana); }
    pasangAksi({ ...aksiLafaz(PETA), lokasi: cariLokasi, mazhab(el) { M.ingatMazhab(m = el.dataset.m); tampil(1); }, jenis(el) { hentikanDoa(); jenis = el.dataset.k; $$('.sn-jenis button').forEach(b => b.setAttribute('aria-pressed', b === el)); isi('.sn-isi-jenis', jenisJenazah(X, L, PETA, p, m, jenis)); }, ayat(el) { putarAyat(el); }, henti() { const b = $('.bs-putar.berbunyi'); hentikanDoa(); b?.focus({ preventScroll: true }); },
      lompat(el) { const k = $(`#sn-${el.dataset.k}`), h = k && $('h2', k); if (!h) return; h.tabIndex = -1; k.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); },
      video(el) { hentikanDoa(); el.closest('.sn-putar').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${el.dataset.v}?autoplay=1&rel=0" title="${VIDEO[p.i][1]}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; } });
    $$('[data-ayat]').forEach(isiAyat); const d0 = p.v.map(v => PETA.get(v.l)).find(d => d && !d.q && d.f?.some(f => f[2].length)); if (d0) siapkanDoa(d0);
  });
}
export const rutekanSunah = (M, b) => b.length ? layarSunah(M, b.join('-')) : layarDaftarSunah(M);

// lembar periksa untuk ustadz: semua salat dengan rujukan lengkapnya
export const lembarSunah = async () => {
  const [X, PETA] = await Promise.all([data(), bukaDoa()]), T = L => [...new Set(L || [])].map(r => bukaRujukan(X, r)).map(r => `${r.n}${r.nilai?.length ? ` (${r.nilai.map(([p, d]) => `${p}: ${d}`).join(', ')})` : ''} ${r.u}`).join('; '), k = r => r?.length ? ` [${T(r)}]` : '', nm = m => m ? ` (${[...m].map(x => MAZHAB[x][1]).join(', ')})` : '';
  return X.SUNAH.map((p, n) => [`${n + 1}. ${p.j.toUpperCase()} (${p.a})`, `Hukum: ${p.h}. Waktu: ${p.w}.`, p.n, ...p.K.map(([a, b, r]) => `${a}: ${b}${k(r)}`), ...(p.B || []).map(([a, b, m, r]) => `Susunan ${a}${nm(m)}: ${b.split(' ').map(x => KEPING[x][1]).join(', ')}${k(r)}`), ...(p.x || []).map(x => `${x[1]}: ${x[4]} ${x[5]} Menurut mazhab: ${URUT.map((m, i) => `${MAZHAB[m][1]} ${x[2][i]}`).join(', ')}${k(x[6])}`), ...p.S.map(([m, , j, t, , r], i) => `Langkah ${i + 1}${nm(m)}. ${j}. ${t}${k(r)}`), ...p.v.map(v => { const d = PETA.get(v.l); return `- ${v.j}${v.s ? ` (${v.s})` : ''}. ${v.t}${v.p ? `. Perawi: ${v.p}` : ''}\n${d?.f ? d.f.map(f => f[0].split('|').join(' ')).join(' ') : ''}\nArti: ${d?.t || ''}${v.k ? `\n${v.k}` : ''}${k(v.r)}`; }), ...(p.r || []).map(([w, , s, r]) => `Surat, ${w}: ${s}${k(r)}`), ...p.d.map(d => `Hadis ${d.p}. ${d.s}\n${d.a}\nArti: ${d.t}${d.k ? `\n${d.k}` : ''}${k(d.r)}`), ...p.q.map(([s, a, z, t, r]) => `Al-Qur'an ${infoSurat(s).nama} ayat ${a}${z > a ? ` sampai ${z}` : ''}: ${t}${k(r)}`), ...p.b.map(r => `- ${r[0]}: ${URUT.map((m, i) => `${MAZHAB[m][1]} ${r[i + 1]}`).join(' | ')}`), ...URUT.filter(m => p.p[m]).map(m => `${MAZHAB[m][0]}: ${p.p[m][0]}${k(p.p[m][1])}`), ...p.u.map(u => `${u[1]}: ${u[2]}${k(u[3])}`), ...(p.c || []).map(c => `${c[0]}: ${c[1]}${k(c[2])}`)].join('\n')).join('\n\n\n');
};
