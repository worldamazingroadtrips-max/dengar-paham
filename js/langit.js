// Lokasi, waktu salat, cuaca Open-Meteo, dan langit yang mengikuti keadaan di tempat pengguna
import * as A from './adhan.js';
import { S, simpan, $, tanggal, hariLatihan } from './alat.js';

export const SALAT = ['subuh', 'zuhur', 'asar', 'magrib', 'isya'];
const NAMA = { subuh: 'Subuh', terbit: 'Terbit', zuhur: 'Zuhur', asar: 'Asar', magrib: 'Magrib', isya: 'Isya' };
const MENIT = 6e4;
const tzHp = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta';
export const zona = () => S.lok?.tz || tzHp();
const ZONA = { 'Asia/Jakarta': 'WIB', 'Asia/Pontianak': 'WIB', 'Asia/Makassar': 'WITA', 'Asia/Jayapura': 'WIT', 'Asia/Riyadh': 'waktu Saudi' };
export const labelZona = () => ZONA[zona()] || '';
export const jamDi = (ms, tz = zona()) => new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(ms).replace(':', '.');
function bagianHari(ms, tz = zona()) { const [y, m, d] = new Intl.DateTimeFormat('sv-SE', { timeZone: tz }).format(ms).split('-').map(Number); return { y, m, d, hari: new Date(Date.UTC(y, m - 1, d)).getUTCDay() }; }

/* ---------- waktu salat, dihitung di HP ---------- */
export const METODE = { auto: 'Otomatis menurut negara', kemenag: 'Kementerian Agama RI', saudi: 'Umm al-Qura, Arab Saudi', nusantara: 'Malaysia, Singapura, Brunei', dunia: 'Liga Muslim Dunia', isna: 'Amerika Utara (ISNA)' };
export function metode() {
  if (S.set.metode !== 'auto') return S.set.metode;
  const z = zona();
  if (/^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/.test(z)) return 'kemenag';
  if (z === 'Asia/Riyadh') return 'saudi';
  if (/^Asia\/(Kuala_Lumpur|Kuching|Singapore|Brunei)$/.test(z)) return 'nusantara';
  if (/^America\//.test(z)) return 'isna';
  return 'dunia';
}
const naik = (t, g = 0) => Math.ceil((t.getTime() + g * MENIT) / MENIT) * MENIT, dekat = (t, g = 0) => Math.round((t.getTime() + g * MENIT) / MENIT) * MENIT;
const ramadan = ms => { try { return +new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', { month: 'numeric', timeZone: zona() }).format(ms) === 9; } catch { return false; } };
const cache = new Map();
export function jadwal(ms = Date.now(), lok = S.lok) {
  if (!lok) return null;
  const { y, m, d, hari } = bagianHari(ms), cara = metode(), k = [y, m, d, cara, lok.lat, lok.lon].join();
  if (cache.has(k)) return cache.get(k);
  let p;
  if (cara === 'saudi') p = A.CalculationMethod.UmmAlQura();
  else if (cara === 'dunia') p = A.CalculationMethod.MuslimWorldLeague();
  else if (cara === 'isna') p = A.CalculationMethod.NorthAmerica();
  else { p = A.CalculationMethod.Other(); p.fajrAngle = cara === 'nusantara' && /Kuala|Kuching/.test(zona()) ? 18 : 20; p.ishaAngle = 18; }
  p.madhab = A.Madhab.Shafi; p.rounding = A.Rounding.None;
  const t = new A.PrayerTimes(new A.Coordinates(lok.lat, lok.lon), new Date(y, m - 1, d), p);
  let h;
  if (cara === 'kemenag') h = { subuh: naik(t.fajr, 2), terbit: dekat(t.sunrise, -3), zuhur: naik(t.dhuhr, 3), asar: naik(t.asr, 2), magrib: naik(t.maghrib, 3), isya: naik(t.isha, 2) };
  else if (cara === 'nusantara') h = { subuh: naik(t.fajr), terbit: dekat(t.sunrise), zuhur: naik(t.dhuhr, 1), asar: naik(t.asr), magrib: naik(t.maghrib), isya: naik(t.isha) };
  else h = { subuh: dekat(t.fajr), terbit: dekat(t.sunrise), zuhur: dekat(t.dhuhr), asar: dekat(t.asr), magrib: dekat(t.maghrib), isya: dekat(t.isha) };
  if (cara === 'saudi' && ramadan(h.zuhur)) h.isya = h.magrib + 120 * MENIT;
  h.jumat = hari === 5; if (cache.size > 40) cache.clear(); cache.set(k, h); return h;
}
export const namaSalat = (k, j) => k === 'zuhur' && j?.jumat ? 'Jumat' : NAMA[k];
export function berikutnya(kini = Date.now()) {
  const j = jadwal(kini); if (!j) return null;
  const k = SALAT.find(x => j[x] > kini), besok = k ? null : jadwal(kini + 864e5);
  const lalu = [...SALAT].reverse().find(x => j[x] <= kini);
  return { k: k || 'subuh', waktu: k ? j[k] : besok.subuh, nama: k ? namaSalat(k, j) : 'Subuh', besok: !k, baru: lalu && kini - j[lalu] < 15 * MENIT ? namaSalat(lalu, j) : '', j };
}
export function sisa(ms) {
  const m = Math.max(0, Math.ceil(ms / MENIT)), h = Math.floor(m / 60), n = m % 60;
  return { m, teks: m === 0 ? 'sekarang' : [h ? `${h} jam` : '', n ? `${n} menit` : ''].filter(Boolean).join(' ') };
}

/* ---------- cuaca dari Open-Meteo ---------- */
const KODE = { 0: 'cerah', 1: 'umumnya cerah', 2: 'berawan sebagian', 3: 'mendung', 45: 'berkabut', 48: 'berkabut', 51: 'gerimis tipis', 53: 'gerimis', 55: 'gerimis rapat', 56: 'gerimis dingin', 57: 'gerimis dingin', 61: 'hujan ringan', 63: 'hujan', 65: 'hujan lebat', 66: 'hujan dingin', 67: 'hujan dingin', 71: 'salju ringan', 73: 'salju', 75: 'salju lebat', 77: 'butiran salju', 80: 'hujan sebentar', 81: 'hujan sebentar', 82: 'hujan deras sebentar', 85: 'hujan salju', 86: 'hujan salju', 95: 'hujan petir', 96: 'hujan petir', 99: 'hujan petir' };
export const namaCuaca = k => KODE[k] || 'berawan';
const jenisCuaca = k => k <= 1 ? 'cerah' : k === 2 ? 'sebagian' : k === 3 ? 'awan' : k <= 48 ? 'kabut' : k >= 95 ? 'petir' : 'hujan';
export function ikonCuaca(k, siang = true, u = 26) {
  const j = jenisCuaca(k), awan = 'M7.500 18.500h9.300a3.700 3.700 0 0 0 .5-7.370 5.200 5.200 0 0 0-9.900-1.300A4.400 4.400 0 0 0 7.500 18.500z';
  const surya = (x, y, r) => siang ? `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--madu)"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const q = a * Math.PI / 180; return `<path d="M${(x + Math.cos(q) * (r + 1.7)).toFixed(1)} ${(y + Math.sin(q) * (r + 1.7)).toFixed(1)}L${(x + Math.cos(q) * (r + 3.4)).toFixed(1)} ${(y + Math.sin(q) * (r + 3.4)).toFixed(1)}" stroke="var(--madu)" stroke-width="1.700" stroke-linecap="round"/>`; }).join('')}` : `<path d="M${x + r * .9} ${y + r * .55}A${r} ${r} 0 1 1 ${x - r * .2} ${y - r}a${r * .8} ${r * .8} 0 0 0 ${r * 1.1} ${r * 1.55}z" fill="var(--madu)"/>`;
  const a = (g = '') => `<path d="${awan}" transform="${g}" fill="currentColor" opacity=".92"/>`, tetes = [8.5, 12.5, 16.5].map(x => `M${x} 20.500l-1 2.300`).join('');
  const isi = j === 'cerah' ? surya(12, 12, siang ? 4.6 : 7.500) : j === 'sebagian' ? surya(8.5, 8.5, 3.4) + a('translate(2.500 1.500) scale(.92)') : j === 'awan' ? a() : j === 'kabut' ? a('translate(0 -4)') + '<path d="M5 17.500h14M7 21h10" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>'
    : a('translate(0 -2.500)') + (j === 'petir' ? '<path d="m12.800 15.500-2.300 3.700h2.600l-1.300 3.300" fill="none" stroke="var(--madu)" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>' : `<path d="${tetes}" stroke="var(--air)" stroke-width="1.900" stroke-linecap="round"/>`);
  return `<svg width="${u}" height="${u}" viewBox="0 0 24 24" aria-hidden="true">${isi}</svg>`;
}
const jauh = (a, b, c, d) => { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const bulat = x => Math.round(x * 100) / 100; // sekitar 1 km: cukup untuk cuaca dan nama tempat, tanpa menunjuk rumah
export const rapi = t => String(t || '').replace(/[<>&"'`]/g, '').slice(0, 60); // nama tempat dari layanan luar tidak boleh membawa kode
async function ambilJson(u, kali = 2) { for (let i = 0; ; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined }); if (!r.ok) throw new Error(r.status); return await r.json(); } catch (e) { if (i >= kali) throw e; await new Promise(z => setTimeout(z, 1200 * (i + 1))); } } }
let sedangCuaca = null;
export let kabarCuaca = '';
export function ambilCuaca(paksa) {
  const l = S.lok; if (!l) return Promise.resolve();
  const c = S.cuaca, dekat = c && jauh(c.lat, c.lon, l.lat, l.lon) < 2;
  if (!paksa && dekat && Date.now() - c.waktu < 20 * MENIT) return Promise.resolve();
  if (sedangCuaca) return sedangCuaca;
  if (c && !dekat) S.cuaca = null;
  kabarCuaca = 'muat';
  return sedangCuaca = (async () => {
    try {
      const j = await ambilJson(`https://api.open-meteo.com/v1/forecast?latitude=${bulat(l.lat)}&longitude=${bulat(l.lon)}&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=2`);
      const k = j.current;
      S.cuaca = { waktu: Date.now(), lat: l.lat, lon: l.lon, km: jauh(l.lat, l.lon, j.latitude, j.longitude), tz: j.timezone, suhu: k.temperature_2m, rasa: k.apparent_temperature, lembap: k.relative_humidity_2m, siang: k.is_day, hujan: k.precipitation, kode: k.weather_code, awan: k.cloud_cover, angin: k.wind_speed_10m, jamKini: k.time,
        maks: j.daily.temperature_2m_max[0], min: j.daily.temperature_2m_min[0], jam: j.hourly.time.map((t, i) => [t, j.hourly.temperature_2m[i], j.hourly.precipitation_probability[i], j.hourly.weather_code[i], j.hourly.is_day[i]]) };
      kabarCuaca = '';
    } catch { kabarCuaca = 'gagal'; }
    sedangCuaca = null; simpan(); segarkan();
  })();
}
// Cuaca lama (lebih dari 6 jam) tidak ditampilkan sebagai keadaan sekarang
export const cuacaKini = () => S.cuaca && Date.now() - S.cuaca.waktu < 6 * 60 * MENIT ? S.cuaca : null;
export function jamDepan(c = cuacaKini(), n = 24) {
  if (!c) return [];
  const kini = new Intl.DateTimeFormat('sv-SE', { timeZone: c.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).format(Date.now()).replace(' ', 'T').slice(0, 13);
  return c.jam.filter(x => x[0].slice(0, 13) >= kini).slice(0, n);
}
export function peluangHujan(c = cuacaKini()) {
  if (!c) return null;
  const hari = jamDepan(c, 1)[0]?.[0].slice(0, 10); let sisaHari = jamDepan(c).filter(x => x[0].slice(0, 10) === hari && x[2] !== null);
  if (sisaHari.length < 5) sisaHari = jamDepan(c, 8).filter(x => x[2] !== null); // menjelang tengah malam: lihat sampai pagi
  if (!sisaHari.length) return null;
  const m = sisaHari.reduce((a, b) => b[2] > a[2] ? b : a); return { p: m[2], jam: m[0].slice(11, 13) };
}
export function kalimatHujan(c = cuacaKini()) {
  const p = peluangHujan(c); if (!p) return '';
  const kini = jamDepan(c, 1)[0]?.[0].slice(11, 13);
  if (p.p < 15) return `Peluang hujan ${+kini >= 18 ? 'malam' : 'hari'} ini kecil.`;
  return `Peluang hujan ${p.p}%${p.jam === kini ? ' jam ini' : `, terbesar sekitar pukul ${p.jam}.00`}.`;
}

/* ---------- lokasi ---------- */
export let kabarLokasi = '';
async function namaiLokasi() {
  const l = S.lok; if (!l || l.sumber !== 'gps') return;
  try {
    const j = await ambilJson(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${bulat(l.lat)}&longitude=${bulat(l.lon)}&localityLanguage=id`, 1);
    const adm = (j.localityInfo?.administrative || []), lv = n => adm.find(x => x.adminLevel === n)?.name;
    const dekat = lv(7) || lv(6) || j.locality || j.city, luas = lv(5) || j.city || j.principalSubdivision;
    if (dekat) { l.nama = rapi(dekat); l.wilayah = rapi(luas && luas !== dekat ? luas : j.principalSubdivision !== dekat ? j.principalSubdivision : ''); simpan(); segarkan(); }
  } catch {}
}
export function mintaLokasi(diam) {
  if (!navigator.geolocation) { kabarLokasi = 'Perangkat ini tidak memberi lokasi. Pilih kota saja.'; segarkan(); return; }
  if (!diam) { kabarLokasi = 'cari'; segarkan(); }
  navigator.geolocation.getCurrentPosition(p => {
    const { latitude: lat, longitude: lon, accuracy, altitude, altitudeAccuracy } = p.coords, geser = !S.lok || jauh(S.lok.lat, S.lok.lon, lat, lon) > .3;
    S.lok = { ...(geser ? { nama: 'Lokasi Anda', wilayah: '' } : S.lok), lat, lon, akurasi: Math.round(accuracy), tinggi: altitude, galatTinggi: altitudeAccuracy, tz: tzHp(), sumber: 'gps', waktu: Date.now() };
    kabarLokasi = ''; simpan(); segarkan(); if (geser || S.lok.nama === 'Lokasi Anda') namaiLokasi(); ambilCuaca();
  }, e => { if (diam) return; kabarLokasi = e.code === 1 ? 'Izin lokasi ditolak. Izinkan di setelan browser, atau pilih kota.' : 'Lokasi belum didapat. Nyalakan GPS lalu coba lagi, atau pilih kota.'; segarkan(); },
  { enableHighAccuracy: true, timeout: 15000, maximumAge: diam ? 10 * MENIT : 0 });
}
export async function cariKota(q) {
  const j = await ambilJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=id&format=json`, 1);
  return (j.results || []).map(r => ({ lat: r.latitude, lon: r.longitude, nama: rapi(r.name), wilayah: rapi([r.admin1 !== r.name ? r.admin1 : '', r.country].filter(Boolean).join(', ')), tz: r.timezone }));
}
export function pakaiKota(k) { S.lok = { ...k, sumber: 'kota', waktu: Date.now() }; S.cuaca = null; kabarLokasi = ''; simpan(); segarkan(); ambilCuaca(true); }

/* ---------- warna langit ---------- */
const WARNA = { malam: ['#0B1B2E', '#13303F', '#21505A'], fajar: ['#22385A', '#65698E', '#E5A892'], terbit: ['#7FA9C6', '#EACBB0', '#F9E5C2'], pagi: ['#93C5DA', '#C3DFE4', '#ECF2E4'], siang: ['#86BDD8', '#BADCE5', '#E9F2E8'], asar: ['#94BCCD', '#D3DBCB', '#F6E2B9'], magrib: ['#53628F', '#C78A92', '#F7B77F'], senja: ['#24375B', '#6A5B82', '#CB8F80'] };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const campur = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
const terang = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
function perkiraan(kini) { const d = new Date(kini), n = (h, m) => new Date(d).setHours(h, m, 0, 0); return { subuh: n(4, 30), terbit: n(5, 45), zuhur: n(12, 0), asar: n(15, 15), magrib: n(18, 0), isya: n(19, 10) }; }
export function suasana(kini = Date.now()) {
  const j = jadwal(kini) || perkiraan(kini), c = cuacaKini(), M = MENIT;
  const titik = [[j.subuh - 25 * M, 'malam'], [j.subuh + 25 * M, 'fajar'], [j.terbit + 12 * M, 'terbit'], [j.terbit + 90 * M, 'pagi'], [j.zuhur, 'siang'], [j.asar - 20 * M, 'siang'], [j.magrib - 55 * M, 'asar'], [j.magrib + 3 * M, 'magrib'], [j.magrib + 28 * M, 'senja'], [j.isya + 10 * M, 'malam']];
  let w = WARNA.malam;
  for (let i = 1; i < titik.length; i++) if (kini >= titik[i - 1][0] && kini < titik[i][0]) { const t = (kini - titik[i - 1][0]) / (titik[i][0] - titik[i - 1][0]); w = WARNA[titik[i - 1][1]].map((a, k) => campur(a, WARNA[titik[i][1]][k], t)); }
  const siang = kini >= j.terbit && kini < j.magrib, awan = c ? c.awan / 100 : .25, k = Math.max(0, awan - .35) * .75;
  w = w.map((a, i) => campur(a, siang ? ['#9FB4BC', '#C3CFD1', '#E3E8E1'][i] : ['#121F2B', '#1D2F3A', '#2F4750'][i], k));
  const p = siang ? (kini - j.terbit) / (j.magrib - j.terbit) : kini >= j.magrib ? (kini - j.magrib) / (j.subuh + 864e5 + 75 * M - j.magrib) : 1 - (j.terbit - kini) / (j.terbit + 864e5 - j.magrib);
  const gelap = kini < j.terbit - 15 * M || kini > j.magrib + 20 * M;
  return { w, siang, gelap, posisi: Math.max(.02, Math.min(.98, p)), awan, jenis: c ? jenisCuaca(c.kode) : 'cerah', bintang: siang ? 0 : Math.max(0, 1 - awan * .8) * (kini > j.magrib + 15 * M || kini < j.subuh + 20 * M ? 1 : .3), tulisGelap: terang(campur(w[0], w[1], .4)) > .3 };
}
export function pasangTema() {
  const g = S.set.tema === 'gelap' || (S.set.tema === 'langit' && suasana().gelap);
  document.documentElement.dataset.tema = g ? 'gelap' : 'terang';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', suasana().w[0]);
}
const usiaBulan = () => { const d = (Date.now() / 864e5 - 10962.76) / 29.530588853; return d - Math.floor(d); }; // 0 bulan baru, 0,5 purnama

/* ---------- gambar pemandangan ---------- */
const acakTetap = b => { let s = b * 2654435761 >>> 0; return () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9E3779B9 >>> 0) / 4294967296); };
const garisBukit = (W, y, a, f, p) => x => y + Math.sin(x / W * Math.PI * 2 * f + p) * a + Math.sin(x / W * Math.PI * 2 * f * 2.3 + p * 2) * a * .35;
const bukit = (W, H, g, isi) => { let d = `M0 ${H}`; for (let x = 0; x <= W + 8; x += 8) d += `L${x} ${g(x).toFixed(1)}`; return `<path d="${d}L${W} ${H}z" fill="${isi}"/>`; };
function pohon(x, y, s, r, batang, daun, tumbuh) {
  const m = (r() - .5) * 9, t = 44 + r() * 10, daunan = [-168, -142, -112, -84, -58, -30, -8, 14, -190].map((a, i) => { const b = (a + (r() - .5) * 12) * Math.PI / 180, p = 23 + r() * 5, ex = Math.cos(b) * p, ey = Math.sin(b) * p * .72 + p * .42, cx = Math.cos(b) * p * .62, cy = Math.sin(b) * p * .95 - 4; return `<path d="M0 0Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${(cx * .8).toFixed(1)} ${(cy + 7).toFixed(1)} 0 0z" fill="${i % 2 ? daun[0] : daun[1]}"/>`; }).join('');
  return `<g transform="translate(${x.toFixed(1)} ${(y + 3).toFixed(1)}) scale(${s.toFixed(2)})"><g class="${tumbuh ? 'pohon-baru' : ''}"><path d="M-2.600 0Q${(m * .4 - 1).toFixed(1)} ${-t * .5} ${(m - 1.4).toFixed(1)} ${-t}h2.800Q${(m * .4 + 3).toFixed(1)} ${-t * .5} 3 0z" fill="${batang}"/><g transform="translate(${m.toFixed(1)} ${-t})">${daunan}</g></g></g>`;
}
const kubah = (x, y, r, c) => `<path d="M${x - r} ${y}C${x - r * 1.12} ${y - r * .75} ${x - r * .35} ${y - r * 1.05} ${x} ${y - r * 1.55}C${x + r * .35} ${y - r * 1.05} ${x + r * 1.12} ${y - r * .75} ${x + r} ${y}z" fill="${c}"/>`;
const menara = (x, y, t, c) => `<path d="M${x - 3.4} ${y}l.6 ${-t * .62}h-1.600v-3h8.800v3h-1.600l.6 ${t * .62}zM${x - 1.900} ${y - t * .62 - 3}v${-t * .22}h3.800v${t * .22}z" fill="${c}"/>${kubah(x, y - t * .84 - 3, 2.6, c)}`;
const lengkung = (x, y, l, t, c) => `<path d="M${x} ${y}v${-t * .55}q0 ${-t * .35} ${l / 2} ${-t * .45}q${l / 2} ${t * .1} ${l / 2} ${t * .45}v${t * .55}z" fill="${c}"/>`;
const BANGUNAN = {
  beranda: (x, y, c, n) => `${menara(x + 34, y, 74, c)}<path d="M${x - 24} ${y + 4}v-20h48v20z" fill="${c}"/>${kubah(x, y - 16, 15, c)}${[-15, 0, 15].map(q => lengkung(x + q - 3, y - 1, 6, 10, n)).join('')}`,
  quran: (x, y, c, n) => `${menara(x - 58, y, 92, c)}${menara(x + 58, y, 92, c)}<path d="M${x - 46} ${y + 4}v-28h92v28z" fill="${c}"/>${kubah(x, y - 24, 22, c)}${kubah(x - 32, y - 24, 9, c)}${kubah(x + 32, y - 24, 9, c)}${[-36, -18, 0, 18, 36].map(q => lengkung(x + q - 4.5, y, 9, 16, n)).join('')}`,
  percakapan: (x, y, c, n) => [[-78, 26, 40], [-50, 30, 58], [-18, 24, 46], [8, 34, 66], [44, 26, 50]].map(([q, l, t], i) => `<path d="M${x + q} ${y + 6}v${-t}h${l}v${t}z" fill="${c}"/>${Array.from({ length: Math.floor(t / 17) }, (_, b) => [0, 1].map(k => `<rect x="${x + q + 5 + k * (l / 2 - 1)}" y="${y - t + 14 + b * 16}" width="${l / 2 - 8}" height="8" rx="1" fill="${n}" opacity="${(i + b + k) % 3 ? 1 : .35}"/>`).join('')).join('')}`).join('') + `<path d="M${x - 84} ${y - 2}q80-9 162 0v5q-82-8-162 0z" fill="${c}"/>`,
  // enam kitab berdiri di atas bukit, satu untuk tiap kitab dari Kutubus Sittah
  hadits: (x, y, c, n) => `${[[-80, 27, 84], [-52, 25, 76], [-26, 22, 62], [-3, 24, 68], [22, 21, 57], [44, 20, 50]].map(([q, l, t], i) => `<path d="M${x + q} ${y + 8}v${-t - 2}q0-4 4-4h${l - 8}q4 0 4 4v${t + 2}z" fill="${c}"/><path d="M${x + q + 5} ${y + 13 - t}h${l - 10}M${x + q + 5} ${y + 18 - t}h${l - 10}" stroke="${n}" stroke-width="1.600" stroke-linecap="round"/><g transform="translate(${x + q + l / 2} ${y + 33 - t * .92})"><path d="M0-7 4.200 0 0 7-4.200 0z" fill="${n}" opacity="${i % 3 === 2 ? .45 : 1}"/></g>${t > 60 ? `<path d="M${x + q + 6} ${y - 6}h${l - 12}" stroke="${n}" stroke-width="1.600" stroke-linecap="round" opacity=".6"/>` : ''}`).join('')}<path d="M${x + 68} ${y + 8}l9.500-47q.5-2.500 3-2l10.500 2.100q2.500.5 2 3l-9.500 45z" fill="${c}" opacity=".85"/>`,
  kajian: (x, y, c, n) => `<path d="M${x - 84} ${y + 6}v-52h168v52z" fill="${c}"/>${[0, 1, 2, 3].map(q => lengkung(x - 77 + q * 40, y + 6, 34, 44, n)).join('')}${[0, 1, 2, 3].map(q => `<path d="M${x - 60 + q * 40} ${y - 36}v10" stroke="${c}" stroke-width="1.200"/><circle cx="${x - 60 + q * 40}" cy="${y - 24}" r="2.600" fill="${c}"/>`).join('')}`,
  kampus: (x, y, c, n) => `<path d="M${x - 84} ${y + 6}v-30h52v30zM${x + 32} ${y + 6}v-30h52v30z" fill="${c}"/><path d="M${x - 34} ${y + 6}v-46q0-26 34-34q34 8 34 34v46z" fill="${c}"/>${lengkung(x - 19, y + 6, 38, 56, n)}${[-74, -58, -44, 42, 56, 70].map(q => `<rect x="${x + q}" y="${y - 14}" width="7" height="11" rx="3" fill="${n}"/>`).join('')}`,
  // rumah tua Jeddah dengan jendela kayu berukir
  kursus: (x, y, c, n) => [[-84, 38, 58], [-42, 48, 84], [10, 38, 66], [52, 32, 46]].map(([q, l, t], i) => `<path d="M${x + q} ${y + 6}v${-t}h${l}v${t}z" fill="${c}"/>${Array.from({ length: Math.ceil(l / 8) }, (_, k) => `<rect x="${x + q + k * 8}" y="${y + 2 - t}" width="4.500" height="5" fill="${c}"/>`).join('')}${Array.from({ length: Math.floor((t - 8) / 22) }, (_, b) => Array.from({ length: l > 40 ? 3 : 2 }, (_, k) => { const w = l / (l > 40 ? 3 : 2); return `<g opacity="${(i * 2 + b + k) % 3 ? 1 : .35}">${lengkung(x + q + k * w + w / 2 - 4, y + 28 - t + b * 22, 8, 15, n)}</g>`; }).join('')).join('')}`).join('')
};
export function pemandangan(el, jenis = 'beranda') {
  if (!el) return;
  const W = el.clientWidth, H = el.clientHeight, s = suasana(), malam = !s.tulisGelap, gelap = document.documentElement.dataset.tema === 'gelap', r = acakTetap(7);
  if (!W || !H) return;
  const dasar = getComputedStyle(document.documentElement).getPropertyValue('--dasar').trim() || '#F3F6F1';
  const jauhWarna = malam ? campur(s.w[1], '#17353F', .5) : campur(s.w[2], '#5E9A86', .3), tengah = malam ? campur(s.w[1], '#112B34', .74) : campur(s.w[2], '#3F7F6C', .52), gedung = malam ? campur(tengah, '#4C717C', .34) : tengah, lampu = s.siang ? campur(s.w[2], '#FFFFFF', .35) : '#F3C76C';
  const b1 = garisBukit(W, H - 74, 11, .8, 1.2), b2 = garisBukit(W, H - 50, 9, 1.1, 3.6), b3 = garisBukit(W, H - 22, 7, .9, .4);
  const bx = W * (.1 + .8 * s.posisi), by = H - 48 - Math.sin(Math.PI * s.posisi) * (jenis === 'beranda' ? Math.min(120, H * .34) : 34), pudar = Math.max(.15, 1 - Math.max(0, s.awan - .5) * 1.5);
  let isi = `<defs><radialGradient id="pijar"><stop offset="0" stop-color="${s.siang ? '#FFF1C4' : '#DCE9EE'}" stop-opacity=".85"/><stop offset="1" stop-color="${s.siang ? '#FFE3A0' : '#DCE9EE'}" stop-opacity="0"/></radialGradient></defs>`;
  if (s.bintang > .05) isi += `<g opacity="${s.bintang.toFixed(2)}" fill="#F4F1DE">${Array.from({ length: Math.round(W / 9) }, () => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * (H - 90)).toFixed(0)}" r="${(.5 + r() * .9).toFixed(1)}" opacity="${(.35 + r() * .65).toFixed(2)}"${r() > .72 ? ' class="kelip"' : ''}/>`).join('')}</g>`;
  isi += `<g opacity="${pudar.toFixed(2)}"><circle cx="${bx}" cy="${by}" r="${s.siang ? 62 : 42}" fill="url(#pijar)"/>`;
  if (s.siang) isi += `<circle cx="${bx}" cy="${by}" r="17" fill="#FFE9AE"/>`;
  else { const u = usiaBulan(), f = (1 - Math.cos(u * 2 * Math.PI)) / 2, x = Math.abs(1 - 2 * f) * 13, kanan = u < .5; isi += `<g transform="translate(${bx} ${by}) rotate(${kanan ? 24 : -24}) scale(${kanan ? 1 : -1} 1)"><circle r="13" fill="#F6EFD8" opacity=".12"/><path d="M0-13a13 13 0 0 1 0 26a${x.toFixed(1)} 13 0 0 ${f < .5 ? 0 : 1} 0-26z" fill="#F6EFD8"/></g>`; }
  isi += '</g>';
  const nAwan = Math.round(s.awan * Math.min(7, W / 80) + (s.awan > .1 ? 1 : 0));
  for (let i = 0; i < nAwan; i++) { const x = ((i + .5) / nAwan + (r() - .5) * .12) * W, y = H - 112 - r() * Math.min(70, H * .2), z = .7 + r() * .8; isi += `<g class="awan" style="animation-delay:${-Math.round(r() * 60)}s" opacity="${malam ? .16 : .62}"><path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${z.toFixed(2)})" d="M-34 8a9 9 0 0 1 3-17 14 14 0 0 1 25-7 16 16 0 0 1 27 6 9.500 9.500 0 0 1 9 18z" fill="${malam ? '#C8D8DE' : '#FFFFFF'}"/></g>`; }
  isi += bukit(W, H, b1, jauhWarna);
  const mx = jenis === 'beranda' ? W * .76 : W > 620 ? W * .7 : W - 104; isi += BANGUNAN[jenis](mx, b2(mx) + 3, gedung, lampu) + bukit(W, H, b2, tengah);
  // kebun kurma: satu pohon untuk tiap hari latihan
  if (jenis === 'beranda') {
    const h = hariLatihan(), n = Math.min(h.length, Math.round(W / 15)), hariIni = h[h.length - 1] === tanggal(), batang = gelap ? '#5B4733' : '#6B5A41', daun = gelap ? ['#1F6B58', '#2F8F73'] : ['#3E7A5E', '#53936F'];
    // pohon lama mundur ke bukit belakang, pohon baru berdiri di depan
    const depan = Math.min(n, Math.max(5, Math.round(W / 44))), tempatX = i => W * (.05 + .9 * ((.31 + i * .618034) % 1));
    const letak = Array.from({ length: n }, (_, i) => { const d = i >= n - depan; return { i, d, x: tempatX(i), s: d ? .72 + ((i * .37) % 1) * .42 : .4 + ((i * .37) % 1) * .14 }; });
    const tanam = l => l.map(p => pohon(p.x, p.d ? b3(p.x) : b2(p.x) + 6, p.s, acakTetap(p.i + 11), p.d ? batang : campur(batang, tengah, .45), p.d ? daun : daun.map(c => campur(c, tengah, .42)), hariIni && p.i === n - 1)).join('');
    isi += tanam(letak.filter(p => !p.d)) + tanam(letak.filter(p => p.d).sort((p, q) => p.s - q.s));
    if (!hariIni) { const x = tempatX(n), y = b3(x) + 2; isi += `<g class="tunas" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 0V-13" stroke="${gelap ? '#6FC3A7' : '#3E7A5E'}" stroke-width="2.400" stroke-linecap="round"/><path d="M0-10Q-9-17-11-9-5-5 0-10zM0-13Q8-21 11-13 6-8 0-13z" fill="${gelap ? '#6FC3A7' : '#4F9A72'}"/></g>`; }
  }
  isi += bukit(W, H, b3, dasar);
  const hujan = s.jenis === 'hujan' || s.jenis === 'petir';
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${isi}</svg>${hujan ? `<i class="rintik ${malam ? 'malam' : ''}"></i>` : ''}`;
  el.parentElement.style.background = `linear-gradient(${s.w[0]},${s.w[1]} 48%,${s.w[2]} 86%)`;
  el.parentElement.classList.toggle('tulis-gelap', s.tulisGelap);
}

/* ---------- penyegaran ---------- */
let gambar = null;
export function saatBerubah(f) { gambar = f; }
export function segarkan() { pasangTema(); gambar && gambar(); }
export function mulaiLangit() {
  pasangTema();
  setInterval(() => { if (document.visibilityState === 'visible') gambar && gambar(true); }, 1000);
  setInterval(() => { if (document.visibilityState === 'visible') { const d = document.documentElement.dataset, t = d.tema; pasangTema(); if (d.tema !== t && gambar) gambar(); ambilCuaca(); } }, 5 * MENIT);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { segarkan(); lokasiDiam(); ambilCuaca(); } });
  addEventListener('online', () => ambilCuaca(kabarCuaca === 'gagal'));
  // digambar ulang bila ukuran langitnya berubah, misalnya jendela dibesarkan atau tablet diputar
  let tunggu = 0; addEventListener('resize', () => { clearTimeout(tunggu); tunggu = setTimeout(() => { const e = document.querySelector('.langit .gambar'), s = e?.querySelector('svg'); if (gambar && (!e || !s || +s.getAttribute('width') !== e.clientWidth || +s.getAttribute('height') !== e.clientHeight)) gambar(); }, 60); });
  lokasiDiam(); ambilCuaca();
}
// Bila izin lokasi sudah pernah diberikan, ikuti perpindahan pengguna tanpa bertanya lagi
async function lokasiDiam() {
  if (S.lok?.sumber !== 'gps' || Date.now() - S.lok.waktu < 15 * MENIT) return;
  try { if ((await navigator.permissions.query({ name: 'geolocation' })).state === 'granted') mintaLokasi(true); } catch {}
}
export const tempat = () => !S.lok ? '' : S.lok.sumber === 'gps' && S.lok.nama === 'Lokasi Anda' ? 'Lokasi Anda' : [S.lok.nama, S.lok.sumber === 'gps' ? S.lok.wilayah : ''].filter(Boolean).join(', ');
