// Utilitas: Kalender Hijriah, Arah Kiblat, Masjid Terdekat, dan siaran langsung dua masjid suci
import * as A from './adhan.js';
import { app, $, S, ik, koma, kepala, pasangAksi } from './alat.js';
import { berikutnya, sisa, jamDi, zona } from './langit.js';
import { gambar } from './gambar.js';
import { bukaVideo } from './quran.js';
import { kalender, kiblat, mataAngin, adaUmmAlQura, tandaHari, nomorDi, dariNomor } from './hisab.js';
import { layarKalender, kalenderKini, nomorIni, puasaBerikut, dekatHari, masehi, bulanLangit, sesudahMagrib, mendatangRingkas } from './kalender.js';
import { layarKiblat, detakKiblat, kabah } from './kiblat.js';
import { layarMasjid, detakMasjid } from './masjid.js';
import { NAMA_RADIO, kartuRadio } from './radio.js';
import { BULAN_H } from '../data/kalender.js';

const F = 'utilitas'; export const NAMA_UTILITAS = 'Utilitas';
const T = (u, t) => `<a class="tautan" href="${u}" target="_blank" rel="noopener">${t}</a>`;

/* ---------- siaran langsung ---------- */
const SAUDI = 'Asia/Riyadh', KOTA = {
  makkah: { nama: 'Masjidil Haram Live', masjid: 'Masjidil Haram', kota: 'Makkah', id: 'IsJTAdC3-Jw', kanal: 'UCos52azQNBgW63_9uDJoPDA', akun: 'SaudiQuranTv', tv: 'Saudi Quran TV', lat: 21.4225, lon: 39.8262, g: 'makkah-u', f: 'doa', ket: 'Tawaf, salat berjemaah, dan bacaan Al-Qur\'an, 24 jam.', baik: ['Dengarkan bacaan imam saat salat yang dikeraskan: Magrib, Isya, dan Subuh.', 'Tangkap satu kata yang sudah Anda kenal, lalu kata berikutnya.'] },
  madinah: { nama: 'Masjid Nabawi Live', masjid: 'Masjid Nabawi', kota: 'Madinah', id: 'lsOqkXH9reI', kanal: 'UCROKYPep-UuODNwyipe6JMw', akun: 'SaudiSunnahTv', tv: 'Saudi Sunnah TV', lat: 24.4672, lon: 39.6111, g: 'madinah-u', f: 'quran', ket: 'Salat berjemaah dan bacaan hadis, 24 jam.', baik: ['Kanal ini sering membacakan hadis dengan bahasa Arab fusha. Bagus untuk melatih telinga sebelum ikut kajian.', 'Bukalah halaman Kajian untuk mengenali ungkapan yang sering dipakai para syaikh.'] }
};
// waktu salat di dua kota suci: metode Umm al-Qura, Isya 90 menit sesudah Magrib, dan 120 menit di bulan Ramadan
export function jadwalSaudi(k, ms = Date.now()) {
  const c = KOTA[k], n = nomorDi(ms, SAUDI), t = dariNomor(n), p = A.CalculationMethod.UmmAlQura(); p.madhab = A.Madhab.Shafi; if (adaUmmAlQura && tandaHari(n, kalenderKiniSaudi()).includes('ramadan')) p.ishaInterval = 120;
  const x = new A.PrayerTimes(new A.Coordinates(c.lat, c.lon), new Date(t.y, t.m - 1, t.d), p); return { subuh: +x.fajr, zuhur: +x.dhuhr, asar: +x.asr, magrib: +x.maghrib, isya: +x.isha, jumat: t.hari === 5 };
}
let KS = null; const kalenderKiniSaudi = () => KS = KS || kalender();
const NAMA = { subuh: 'Subuh', zuhur: 'Zuhur', asar: 'Asar', magrib: 'Magrib', isya: 'Isya' };
export function salatSaudi(k, kini = Date.now()) { const j = jadwalSaudi(k, kini), x = Object.keys(NAMA).find(s => j[s] > kini); if (x) return { k: x, nama: x === 'zuhur' && j.jumat ? 'Jumat' : NAMA[x], waktu: j[x], j }; return { k: 'subuh', nama: 'Subuh', waktu: jadwalSaudi(k, kini + 864e5).subuh, besok: true, j }; }
// pemandangan sederhana buatan sendiri, bukan foto dan bukan lambang kanal
function layarKota(k) {
  const menara = (x, y, t, c = '#E9DDC3') => `<g transform="translate(${x} ${y})" fill="${c}"><path d="M-5 0v-${t}h10V0z"/><path d="M-9-${t * .55}h18v5H-9zM-8-${t}h16v5H-8z"/><path d="M-3.500-${t}v-${t * .22}h7v${t * .22}z"/><path d="M0-${t * 1.46}q5 ${t * .13} 3.500 ${t * .24}h-7Q-5-${t * 1.33} 0-${t * 1.46}z" fill="#F2BE3A"/></g>`;
  const bint = Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 640}" cy="${12 + (i * 53) % 120}" r="${1 + i % 3 * .5}" fill="#fff" opacity="${.35 + i % 4 * .15}"/>`).join(''), lampu = (n, y, c) => Array.from({ length: n }, (_, i) => `<circle cx="${640 / n * (i + .5)}" cy="${y}" r="2.600" fill="${c}"/>`).join('');
  const lengkung = (y, t, c, d) => Array.from({ length: 16 }, (_, i) => `<path d="M${i * 40 + 6} ${y}v-${t * .55}q0-${t * .4} 14-${t * .5}q14 ${t * .1} 14 ${t * .5}v${t * .55}z" fill="${i % 2 ? c : d}"/>`).join('');
  const isi = k === 'makkah' ? `${menara(70, 236, 128)}${menara(132, 236, 112)}${menara(508, 236, 112)}${menara(570, 236, 128)}<path d="M0 206h640v60H0z" fill="#D8C8A4"/>${lengkung(262, 44, '#7A6239', '#8B7145')}<path d="M0 262h640v98H0z" fill="#EFE6D2"/><g transform="translate(96 -6)">${[190, 150, 112].map((r, i) => `<ellipse cx="320" cy="306" rx="${r}" ry="${r * .24}" fill="none" stroke="#C9B88F" stroke-width="${9 - i}" stroke-dasharray="${3 + i} ${7 - i}" stroke-linecap="round"/>`).join('')}<g transform="translate(320 270)">${kabah(3.4)}</g></g>`
    : `${menara(56, 262, 150)}${menara(166, 252, 132)}${menara(474, 252, 132)}${menara(584, 262, 150)}<path d="M0 214h640v70H0z" fill="#DCCFB2"/><path d="M262 214c-4-40 26-62 58-88 32 26 62 48 58 88z" fill="#1E8A5B"/><path d="M286 214c-3-34 12-56 34-88-6 34-6 58-4 88z" fill="#36B07A" opacity=".7"/><path d="M256 212h128v12H256z" fill="#F0E7D2"/><path d="M320 126v-20" stroke="#F2BE3A" stroke-width="4" stroke-linecap="round"/><path d="M326 88a9 9 0 1 0 3 12 8 8 0 0 1-3-12z" fill="#F2BE3A"/>${lengkung(282, 50, '#6E5B3A', '#816B45')}<path d="M0 282h640v78H0z" fill="#EFE7D6"/>${[70, 200, 440, 570].map(x => `<g transform="translate(${x} 344)"><path d="M-2.500 0v-52h5V0z" fill="#B9A77E"/><path d="M-46-52q46-26 92 0q-23 6-46 6t-46-6z" fill="#FBF6EA"/><path d="M-46-52q46-14 92 0" fill="none" stroke="#D9C48F" stroke-width="2.500"/></g>`).join('')}`;
  return `<svg class="kota-u" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="lk-${k}" x2="0" y2="1"><stop offset="0" stop-color="${k === 'makkah' ? '#0E1D3F' : '#0C2B45'}"/><stop offset=".62" stop-color="${k === 'makkah' ? '#3C4A7E' : '#2F6F80'}"/><stop offset="1" stop-color="#D79A62"/></linearGradient></defs><rect width="640" height="360" fill="url(#lk-${k})"/>${bint}${isi}${lampu(16, k === 'makkah' ? 214 : 226, '#FFE6A3')}</svg>`;
}
export const alamatSiaran = (k, cara) => cara === 2 ? `live_stream?channel=${KOTA[k].kanal}` : `${KOTA[k].id}?rel=0`;
const jamSaudi = () => new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: SAUDI }).format(Date.now()).replaceAll(':', '.');
const deret = k => { const b = salatSaudi(k), sama = zona() === SAUDI; return `<ol class="deret-salat">${Object.keys(NAMA).map(s => `<li class="${!b.besok && b.k === s ? 'berikut' : b.j[s] <= Date.now() ? 'lewat' : ''}"><span>${s === 'zuhur' && b.j.jumat ? 'Jumat' : NAMA[s]}</span><b>${jamDi(b.j[s], SAUDI)}</b>${sama ? '' : `<small>${jamDi(b.j[s])}</small>`}</li>`).join('')}</ol>`; };
const kabarKota = k => { const b = salatSaudi(k), lagi = b.waktu - Date.now(); return `${b.nama} di ${KOTA[k].kota} ${sisa(lagi).teks} lagi`; };
function layarSiaran(k) {
  if (!KOTA[k]) k = 'makkah'; const c = KOTA[k], x = k === 'makkah' ? 'madinah' : 'makkah', tombol = `<button type="button" class="layar-video tonton-u" data-aksi="video" data-src="${alamatSiaran(k, 1)}">${layarKota(k)}<span class="putar-u">${ik('putar', 44)}</span><span class="ket-u">Putar siaran langsung</span></button>`;
  app.innerHTML = `<header class="panggung f-${c.f} kepala-sir"><div class="wadah"><div class="kepala">${kepala(c.nama, { balik: '#utilitas' })}</div><div class="pentas-u" data-kota="${k}">${tombol}</div><p class="kabar-u"><span class="titik-live" aria-hidden="true"></span><span>${c.ket}</span></p></div></header>
  <main class="wadah tumpuk sir-u">
    <p class="penting-h"><b>Siaran ini untuk ditonton dan disimak.</b> Tidak sah salat bermakmum kepada imam lewat televisi, radio, atau internet. ${T('https://islamqa.info/en/answers/50245', 'Fatwa Syaikh Ibnu Utsaimin dan Lajnah Daimah')}</p>
    <section class="jam-u"><h2>Waktu di ${c.kota}</h2><p class="jam-besar"><b>${jamSaudi()}</b></p><p class="lagi-u">${kabarKota(k)}</p>${deret(k)}<p class="kecil-abu">Hitungan metode Umm al-Qura.${zona() === SAUDI ? '' : ' Angka kecil di bawahnya adalah jam di tempat Anda.'} Iqamahnya beberapa menit sesudah azan.</p></section>
    <section><h2>Sambil menyimak</h2><ul class="langkah-u butir-u">${c.baik.map(t => `<li>${t}</li>`).join('')}</ul></section>
    <section class="cadang-u"><h2>Siarannya tidak muncul?</h2><p>Kanal resmi kadang mengganti alamat siarannya. Coba cara kedua, atau buka langsung di YouTube.</p><div class="aksi"><button type="button" class="btn kedua" data-aksi="cara2">Coba cara kedua</button><a class="btn kedua" href="https://www.youtube.com/@${c.akun}/live" target="_blank" rel="noopener">Buka di YouTube ${ik('buka', 18)}</a></div><p class="kecil-abu">Siaran milik kanal resmi ${T(`https://www.youtube.com/@${c.akun}`, c.tv)}, Otoritas Penyiaran Arab Saudi. Diputar lewat pemutar resmi YouTube, dan iklan bila ada berasal dari sana. Memakai banyak kuota internet.</p></section>
    <section class="rak"><ul><li><a href="#siaran-${x}">${gambar(KOTA[x].g, KOTA[x].f)}<span class="nama"><b>${KOTA[x].nama}</b><small>${KOTA[x].ket}</small></span>${ik('lanjut', 20)}</a></li><li><a href="#salat">${gambar('salat', 'kajian')}<span class="nama"><b>Dengar di salat sungguhan</b><small>Latihan menangkap kata dari bacaan imam</small></span>${ik('lanjut', 20)}</a></li></ul></section></main>`;
  pasangAksi({ video: bukaVideo, cara2() { $('.pentas-u').innerHTML = `<button type="button" class="layar-video" data-src="${alamatSiaran(k, 2)}"></button>`; bukaVideo($('.pentas-u button')); $('.pentas-u').scrollIntoView({ block: 'center' }); } });
}

/* ---------- halaman utama ---------- */
const hariIni = () => { if (!adaUmmAlQura) return null; const K = kalenderKini(), n = nomorIni(), m = sesudahMagrib(), h = K.hijri(m ? n + 1 : n); return { K, n, m, h, L: tandaHari(n, K), p: puasaBerikut(n, K) }; };
function jarumKecil(q) { return `<svg viewBox="0 0 120 120" class="mini-kompas" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="rgba(0,0,0,.24)" stroke="rgba(255,255,255,.4)" stroke-width="2"/>${Array.from({ length: 24 }, (_, i) => `<path d="M60 8v${i % 6 ? 5 : 10}" stroke="#fff" stroke-width="${i % 6 ? 1.4 : 3}" stroke-linecap="round" transform="rotate(${i * 15} 60 60)"/>`).join('')}<g transform="rotate(${q.toFixed(1)} 60 60)"><path d="M60 24l9 38H51z" fill="#FFCB4D"/><path d="M60 88l7-26H53z" fill="rgba(255,255,255,.55)"/></g><circle cx="60" cy="60" r="7" fill="#fff"/></svg>`; }
export function layarUtilitas(a) {
  const x = hariIni(), l = S.lok, q = l ? kiblat(l.lat, l.lon) : null, b = berikutnya(), M = salatSaudi('makkah'), N = salatSaudi('madinah'), d = mendatangRingkas();
  app.innerHTML = `<header class="panggung f-${F} kepala-uti"><div class="wadah"><div class="kepala">${kepala(NAMA_UTILITAS, { balik: '#beranda' })}</div>${x ? `<a class="hari-ini-h" href="#kalender">${bulanLangit(x.h.d, 132)}<div><p class="kecil-h">${x.m ? 'Malam ini sudah masuk' : 'Hari ini'}</p><p class="besar-h">${x.h.d} ${BULAN_H[x.h.m - 1]}</p><p class="tahun-h">${x.h.y} H, ${masehi(x.n)}</p><p class="kabar-hari">${x.p ? `${x.p.nama} ${dekatHari(x.p.n - x.n)}` : ''}</p></div></a>` : ''}</div></header>
  <main class="wadah tumpuk"><ul class="ubin-u">
    <li><a href="#kiblat" class="f-utilitas ubin-kib">${jarumKecil(q ?? 295)}<span class="nama"><b>Arah Kiblat</b><small>${q === null ? 'Kompas, matahari, dan peta' : `${koma(q, 1)}°, ${mataAngin(q)}`}</small></span></a></li>
    <li><a href="#kalender" class="f-kajian ubin-kal"><span class="lembar-kal" aria-hidden="true"><i>${x ? BULAN_H[x.h.m - 1] : 'Hijriah'}</i><b>${x ? x.h.d : '1'}</b></span><span class="nama"><b>Kalender Hijriah</b><small>${d ? `${d.nama}, ${dekatHari(d.n - (x?.n || 0))}` : 'Hari puasa dan hari penting'}</small></span></a></li>
    <li><a href="#masjid" class="f-percakapan ubin-mas">${gambar('masjid-u', '', 'besar-u')}<span class="nama"><b>Masjid Terdekat</b><small>${b ? `${b.nama} ${sisa(b.waktu - Date.now()).teks} lagi` : 'Jarak, arah, dan rutenya'}</small></span></a></li>
    <li class="penuh-u"><a href="#radio" class="f-radio ubin-rad">${gambar('radio', '', 'besar-u')}<span class="nama"><b>${NAMA_RADIO}</b><small>${kartuRadio().nama}. ${kartuRadio().ket}</small></span></a></li>
    ${['makkah', 'madinah'].map(k => { const c = KOTA[k], s = k === 'makkah' ? M : N; return `<li class="lebar-u"><a href="#siaran-${k}" class="f-${c.f} ubin-sir">${layarKota(k)}<span class="nama"><b><span class="titik-live" aria-hidden="true"></span>${c.nama}</b><small>${jamDi(Date.now(), SAUDI)} di ${c.kota}. ${s.nama} pukul ${jamDi(s.waktu, SAUDI)}</small></span></a></li>`; }).join('')}</ul>
    <p class="ingat">Tanggal memakai kalender Umm al-Qura, Arab Saudi. Kiblat dan kalender tetap berjalan tanpa internet. Masjid, peta, dan siaran memerlukan internet.</p></main>`;
  pasangAksi({});
}
export function kartuUtilitas() { // ringkasan di Beranda
  const x = hariIni(), l = S.lok, q = l ? kiblat(l.lat, l.lon) : null;
  return `<section class="utilitas-ber f-${F}"><a class="hari-u" href="#kalender">${x ? bulanLangit(x.h.d, 62) : gambar('kalender-u')}<span class="nama"><small>${x?.m ? 'Malam ini' : 'Hari ini'}</small><b>${x ? `${x.h.d} ${BULAN_H[x.h.m - 1]} ${x.h.y}` : 'Kalender Hijriah'}</b><small>${x?.p ? `${x.p.nama} ${dekatHari(x.p.n - x.n)}` : 'Hari puasa dan hari penting'}</small></span>${ik('lanjut', 22)}</a>
    <ul>${[['#kiblat', 'kiblat-u', F, 'Kiblat', q === null ? '' : `${Math.round(q)}°`], ['#masjid', 'masjid-u', 'percakapan', 'Masjid', ''], ['#radio', 'radio', 'radio', 'Radio', ''], ['#siaran-makkah', 'makkah-u', 'doa', 'Makkah', ''], ['#siaran-madinah', 'madinah-u', 'quran', 'Madinah', '']].map(([ke, g, f, t, k]) => `<li><a href="${ke}">${gambar(g, f)}<span>${t}${k ? ` ${k}` : ''}</span></a></li>`).join('')}</ul></section>`;
}
export const layarAlat = { utilitas: layarUtilitas, kalender: layarKalender, kiblat: layarKiblat, masjid: layarMasjid, siaran: layarSiaran };
let menit = 0, hari = 0;
export function detakUtilitas(h, detik) {
  if (h === 'kiblat') return detakKiblat(detik); if (h === 'masjid') return detakMasjid();
  const m = Math.floor(Date.now() / 6e4), n = nomorIni() * 2 + (sesudahMagrib() ? 1 : 0), ganti = m !== menit, gantiHari = n !== hari; menit = m; hari = n;
  if (h === 'siaran') { const k = $('.pentas-u')?.dataset.kota, e = $('.jam-besar b'); if (!k || !e) return; e.textContent = jamSaudi(); if (ganti) { $('.lagi-u').textContent = kabarKota(k); $('.jam-u .deret-salat').outerHTML = deret(k); } return; }
  if (h === 'utilitas' && (ganti || !detik) && !app.contains(document.activeElement?.closest?.('.ubin-u'))) { const y = scrollY; layarUtilitas(); scrollTo(0, y); }
  if (h === 'kalender' && gantiHari && $('.kepala-kal')) { const y = scrollY; layarKalender(); scrollTo(0, y); }
}
