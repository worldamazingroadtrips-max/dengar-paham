// Alat bersama: ikon, penyimpanan kemajuan, dan pembantu tampilan
import { catat, dikenal } from './ingat.js';
export const app = document.getElementById('app');
export const $ = (s, el = app) => el.querySelector(s);
export const $$ = (s, el = app) => [...el.querySelectorAll(s)];

const g = (d, l = 2) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
const IKON = {
  putar: '<path d="M8 5.1v13.8a1 1 0 0 0 1.53.85l11-6.9a1 1 0 0 0 0-1.7l-11-6.9A1 1 0 0 0 8 5.1z" fill="currentColor"/>',
  henti: '<rect x="6" y="5" width="4.5" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.2" fill="currentColor"/>',
  kembali: g('M14.500 5.500 8 12l6.500 6.500', 2.2), lanjut: g('M9.500 5.500 16 12l-6.500 6.500', 2.2),
  benar: g('m5 12.800 4.600 4.600L19.400 7', 2.6), keliru: g('m6.500 6.500 11 11m0-11-11 11', 2.6),
  suara: '<path d="M4 9.500v5h3.400l4.600 4v-13l-4.600 4z" fill="currentColor"/>' + g('M15.500 9a4.200 4.200 0 0 1 0 6m2.600-8.600a8 8 0 0 1 0 11.200'),
  mikrofon: '<rect x="9" y="3" width="6" height="11.500" rx="3" fill="currentColor"/>' + g('M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3'),
  pin: g('M12 21s6.500-5.700 6.500-11a6.500 6.500 0 0 0-13 0c0 5.300 6.500 11 6.500 11z') + '<circle cx="12" cy="10" r="2.200" fill="currentColor"/>',
  atur: g('M4 7h9m5 0h2M4 17h3m5 0h8') + '<circle cx="15.500" cy="7" r="2.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9.500" cy="17" r="2.500" fill="none" stroke="currentColor" stroke-width="2"/>',
  // enam halaman utama
  beranda: g('M3.500 19.500c4-3.300 13-3.300 17 0M12 17V9m0 0c-1.200-2.600-3.700-3.300-5.500-2.400M12 9c1.200-2.600 3.700-3.300 5.500-2.400M12 9c-2.300-.6-4.300.6-5 2.600M12 9c2.300-.6 4.300.6 5 2.600M12 9c-.3-2 .2-3.700 0-5', 1.8),
  quran: g('M12 7.500C10 5.800 7 5.300 3.500 5.700V15c3.500-.4 6.500.1 8.500 1.800 2-1.700 5-2.200 8.500-1.800V5.700C17 5.300 14 5.800 12 7.500zm0 0v9.300M7.500 19.500l4.500-2.700 4.500 2.700', 1.8),
  hadits: g('M5 5.500h2.800V19H5zM7.800 7.200h3V19h-3zM10.800 5h2.700v14h-2.700zM14.200 6.700l2.800-.8 3.300 12.300-2.800.8zM3.500 19h17', 1.700),
  percakapan: g('M4 6.500h10.500v7H9L5.800 16v-2.500H4zM17.500 9.500H20v7h-1.800V19L15 16.500h-4', 1.8),
  kajian: '<circle cx="12" cy="6.500" r="2.300" fill="currentColor"/><circle cx="4.600" cy="11.500" r="1.700" fill="currentColor"/><circle cx="19.400" cy="11.500" r="1.700" fill="currentColor"/><circle cx="6.800" cy="16.500" r="1.700" fill="currentColor"/><circle cx="17.200" cy="16.500" r="1.700" fill="currentColor"/><circle cx="12" cy="18.500" r="1.700" fill="currentColor"/>',
  kampus: g('M4 20V10c0-3.800 3.400-6.500 8-6.500s8 2.700 8 6.500v10M4 20h16M8.500 20v-6.500a3.500 3.500 0 0 1 7 0V20', 1.8),
  kursus: g('M6 20V9.500C6 5.900 8.700 3.500 12 3.500s6 2.400 6 6V20M4 20h16M6 11h12M6 15.500h12M12 3.500V20', 1.8),
  nahwu: g('M4 10.500c0 4.200 3.400 6 8 6s8-1.800 8-6', 2) + g('M9.500 6.800l5-2.600', 2) + '<circle cx="12" cy="20.200" r="1.500" fill="currentColor"/>',
  tentang: '<circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="8.200" r="1.300" fill="currentColor"/>' + g('M12 11.500v5'), segar: g('M19.500 12a7.500 7.500 0 1 1-2.300-5.400M17.700 3.200v3.900h-3.900', 2.2),
  tukar: g('M5 8.500h12M13.500 5l3.500 3.500-3.500 3.500M19 15.500H7M10.500 12 7 15.500l3.500 3.500'), buku: g('M6 4.500h10.500A1.500 1.500 0 0 1 18 6v13.500H7.500A1.500 1.500 0 0 1 6 18zM6 18a1.500 1.500 0 0 1 1.500-1.500H18M9.500 8.500h5M9.500 12h3.500'), bintang: g('m12 4 2.300 5 5.400.6-4 3.700 1.100 5.400L12 16l-4.800 2.700 1.100-5.400-4-3.700 5.400-.6z'),
  jam: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/>' + g('M12 7.500V12l3 2'),
  buka: g('M9 5H5v14h14v-4M13 4.500h6.500V11M19 5l-8.500 8.500'),
  kirim: g('M12 4v11M7.500 8.500 12 4l4.500 4.500M5 14v5.500h14V14'),
  tambah: g('M12 5.500v13M5.500 12h13', 2.6), kurang: g('M5.500 12h13', 2.6), turun: g('M12 5v13M6.500 12.500 12 18l5.500-5.500', 2.4), seru: g('M12 5v9.500M12 19h.01', 3), titik: '<circle cx="6" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="18" cy="12" r="2" fill="currentColor"/>',
  cari: '<circle cx="10.800" cy="10.800" r="6.300" fill="none" stroke="currentColor" stroke-width="2.200"/>' + g('m15.600 15.600 4.400 4.400', 2.4)
};
export const ik = (n, u = 24) => `<svg width="${u}" height="${u}" viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`;

export const acak = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const koma = (x, n = 1) => x.toFixed(n).replace('.', ',');
export const tanggal = (d = new Date()) => d.toLocaleDateString('sv-SE');
export const mundurHari = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - n); return tanggal(d); };

/* ---------- empat fokus ---------- */
export const FOKUS = {
  quran: { nama: 'Al-Qur\'an', porsi: .45 },
  percakapan: { nama: 'Percakapan', porsi: .25 },
  kajian: { nama: 'Kajian', porsi: .2 },
  kampus: { nama: 'Kampus', porsi: .1 }
};

/* ---------- kemajuan, disimpan di HP ini saja ---------- */
const KUNCI = 'dengar-paham-v2', LAMA = 'dengar-paham-v1';
const bawaan = () => ({
  set: { qari: 'husary', laju: 1, arti: true, ayat: true, tema: 'langit', menit: 60, metode: 'auto', lihat: 'arti', perkata: true, jawab: 'lisan', simpan: [], simpanSurat: [], simpanHadis: [], pembaca: 'd', terjemah: true, terus: false },
  mulai: '', lok: null, cuaca: null,
  latih: {}, paham: {}, ulang: {},      // per ayat, kunci "surat:ayat"
  potong: {},                           // ayat panjang yang sedang dilatih sepotong-sepotong: potongan berikutnya
  baca: {}, terakhir: [],               // baca: bagian yang sudah selesai dibaca per surat; terakhir: [surat, bagian]
  asal: {},                             // kata dari surat di luar Juz 30 yang pernah diuji: [surat, ayat, kata, Arab, arti]
  kata: {},                             // per kelompok kata: { b, s, k: kotak, t: tanggal ulang }
  dialog: {}, ungkapan: {}, dengar: {}, // dialog: nilai terbaik; ungkapan: kotak; dengar: latihan pendek yang lulus
  video: {}, hari: {}, ujian: {},
  kursus: {},                           // Saudi Arabic Basic Course, per nomor pelajaran: langkah yang dibuka dan nilai terbaik
  hadits: {},                           // Al-Hadits, per nomor hadis: nilai latihan terbaik (b) dan berapa kali selesai didengar (d)
  katahadits: {},                       // kata dari hadis, kunci "nomor hadis:nomor kata": catatan ulangan pintar
  doa: {},                              // Do'a: u catatan hafalan per doa, z dzikir hari ini
  radio: {},                            // Radio Online: favorit, radio terakhir, volume, hemat kuota, dan kbps yang pernah terukur
  utilitas: {},                         // Utilitas: acuan dan koreksi kalender, jarak cari masjid, ketinggian terakhir
  fikih: {},                            // Fikih Ibadah: r masalah yang sudah dibaca, t yang terakhir, m mazhab pilihan, b pasangan banding, h isian hitungan, u nilai uji terbaik
  muamalah: {},                         // Fikih Muamalah: sama seperti fikih, ditambah w isian kalkulator waris (l yang wafat, j ahli waris, h harta, kas baitulmal)
  rihlah: {},                           // Rihlah, per nomor pelajaran: langkah yang selesai, nilai terbaik (u), tanggal cap (t)
  katarihlah: {},                       // kata Rihlah, kunci "pelajaran:nomor kata": catatan ulangan pintar
  sharaf: {},                           // Sharaf Bergambar: sama seperti irab
  irab: {},                             // Nahwu Bergambar: nilai terbaik per pelajaran, dan jumlah salah per pelajaran
  nahwu: {},                            // Nahwu dasar, per nomor pelajaran: nilai latihan terbaik
  kerap: {},                            // 300 kata tersering, per nomor kata: catatan ulangan pintar
  kalimat: {},                          // kalimat percakapan yang sudah dipraktikkan, kunci "dialog:baris"
  bunyi: {},                            // latihan telinga, per pasangan bunyi: nilai awal, latihan, dan nilai akhir
  ringkas: {},                          // hitungan terakhir 300 kata, supaya Beranda tidak perlu membuka datanya
  cari: [],                             // pencarian terakhir di Al-Qur'an, paling banyak delapan
  program: {}                           // program 30 atau 90 hari: mulai, lama, tes pekanan, dan catatan harian
});
// Isi dari luar (berkas cadangan, atau simpanan browser yang dipakai bersama alamat lain) hanya boleh berupa angka, tulisan pendek, dan daftar. Tanda < dan > dibuang supaya tidak pernah menjadi kode halaman.
const TERLARANG = new Set(['__proto__', 'constructor', 'prototype']), polosan = t => t.replace(/[<>]/g, '');
function jinak(x, d = 0) {
  if (typeof x === 'number') return Number.isFinite(x) ? x : 0; if (typeof x === 'string') return polosan(x).slice(0, 4000); if (typeof x === 'boolean' || x === null) return x; if (typeof x !== 'object' || d > 7) return null;
  if (Array.isArray(x)) return x.slice(0, 20000).map(y => jinak(y, d + 1)); const o = {}; for (const k of Object.keys(x).slice(0, 50000)) if (!TERLARANG.has(k) && k.length < 200 && !/[<>"&]/.test(k)) o[k] = jinak(x[k], d + 1); return o;
}
// pilihan yang jenisnya tidak cocok dengan bawaannya diabaikan
const pilihanSah = (awal, s) => { const o = {}; for (const k in s || {}) if (awal[k] === undefined ? ['string', 'number', 'boolean', 'object'].includes(typeof s[k]) : typeof awal[k] === typeof s[k] && Array.isArray(awal[k]) === Array.isArray(s[k])) o[k] = typeof s[k] === 'string' ? s[k].replace(/["&]/g, '').slice(0, 60) : s[k]; return o; };
const gabung = (a, j) => { for (const k in a) if (j && j[k] !== undefined && j[k] !== null) a[k] = k === 'set' ? { ...a.set, ...j.set } : j[k]; return a; };
export let S = bawaan();
export const adaKemajuan = () => Object.keys(S.latih).length + Object.keys(S.hari).length > 0;
export function simpan() { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch {} }
export function mulaiSimpanan(petaKata) {
  let j = null, l = null;
  try { j = JSON.parse(localStorage.getItem(KUNCI)); } catch {}
  if (j && typeof j === 'object') { S = rapikanIsi(jinak(j)); return; }
  try { l = JSON.parse(localStorage.getItem(LAMA)); } catch {}
  S = bawaan();
  if (!l) return;
  // Pindahkan kemajuan versi pertama (Al-Fatihah = surat 1)
  if (l.set) Object.assign(S.set, { qari: l.set.qari || 'husary', laju: l.set.laju || 1, arti: l.set.arti !== false, ayat: l.set.ayat !== false });
  for (const n in l.latih || {}) S.latih['1:' + n] = l.latih[n];
  for (const n in l.paham || {}) S.paham['1:' + n] = l.paham[n];
  for (const n in l.ulang || {}) S.ulang['1:' + n] = 1;
  for (const arti in l.kata || {}) if (petaKata[arti]) { const k = l.kata[arti]; S.kata[petaKata[arti]] = { b: k.b || 0, s: k.s || 0, k: k.b ? 1 : 0, t: tanggal() }; }
  for (const h in l.dengar || {}) S.hari[h] = { quran: Math.round(l.dengar[h]), n: l.dengar[h] > 60 ? 1 : 0 };
  S.mulai = Object.keys(S.hari).sort()[0] || '';
  simpan();
}
// tiap bagian harus sejenis dengan bawaannya; yang tidak cocok dibuang, sisanya tetap terpakai
function rapikanIsi(j) { const a = bawaan(), p = {}; for (const k in a) { const x = j[k]; if (x === undefined || x === null) continue; if (a[k] !== null && (typeof x !== typeof a[k] || Array.isArray(x) !== Array.isArray(a[k]))) continue; p[k] = k === 'set' ? pilihanSah(a.set, x) : x; } return gabung(a, p); }
export const cadangan = () => JSON.stringify({ aplikasi: 'dengar-paham', versi: 2, tanggal: tanggal(), isi: { ...S, cuaca: null, lok: null } });
export function pulihkan(teks) {
  let j; try { if (teks.length > 5e6) return false; j = JSON.parse(teks); } catch { return false; }
  if (j?.aplikasi !== 'dengar-paham' || typeof j.isi !== 'object' || !j.isi) return false;
  const { lok, cuaca } = S, { simpan: simpanan, simpanSurat, simpanHadis, simpanKapan } = S.set, awal = bawaan();
  for (const k in awal) if (j.isi[k] && typeof j.isi[k] !== typeof (awal[k] ?? {})) return false;
  S = rapikanIsi(jinak(j.isi)); Object.assign(S, { lok, cuaca }); Object.assign(S.set, { simpan: simpanan, simpanSurat, simpanHadis, simpanKapan }); simpan(); return true;
}
export function hapusSemua() { const { set, lok, cuaca } = S; S = bawaan(); Object.assign(S, { set, lok, cuaca }); simpan(); try { localStorage.removeItem(LAMA); localStorage.removeItem('dengar-paham-masjid'); } catch {} }

/* ---------- waktu latihan dan kebun kurma ---------- */
export const hariKe = d => S.hari[d] || {};
const cukup = h => !!h && ((h.n || 0) > 0 || Object.keys(FOKUS).reduce((j, f) => j + (h[f] || 0), 0) >= 180);
export const hariLatihan = () => Object.keys(S.hari).filter(d => cukup(S.hari[d])).sort();
export function rutin() { let n = 0, i = cukup(S.hari[tanggal()]) ? 0 : 1; while (cukup(S.hari[mundurHari(i)])) { n++; i++; } return n; }
export const bulanKe = () => S.mulai ? Math.floor((Date.parse(tanggal()) - Date.parse(S.mulai)) / 864e5 / 30.44) + 1 : 1;
export function tambahWaktu(fokus, detik) {
  const t = tanggal(), h = S.hari[t] = S.hari[t] || {};
  h[fokus] = (h[fokus] || 0) + detik; if (!S.mulai) S.mulai = t; simpan();
}
// Dipanggil saat satu latihan tuntas. Mengembalikan true bila ini yang pertama hari ini (pohon baru tumbuh).
export function tuntas(fokus) {
  const t = tanggal(), h = S.hari[t] = S.hari[t] || {}, baru = !cukup(h) || !h.tumbuh;
  h.n = (h.n || 0) + 1; h.tumbuh = 1; h['x' + fokus] = (h['x' + fokus] || 0) + 1; if (!S.mulai) S.mulai = t; simpan();
  return baru;
}
// Ulangan berjarak: jaraknya dihitung dari ingatan tiap kata (ingat.js). benar: true, false, atau 1 lupa, 2 ragu, 3 ingat
export function nilaiKotak(wadah, id, benar) {
  const r = wadah[id] = wadah[id] || { b: 0, s: 0, k: 0 }, dulu = dikenal(r);
  catat(r, benar === true ? 3 : benar === false ? 1 : benar, tanggal()); simpan(); return !dulu && dikenal(r);
}
// hitungan kecil per hari, dipakai daftar latihan hari ini di Program
export function hitungHari(apa, n = 1) { const t = tanggal(), h = S.hari[t] = S.hari[t] || {}; h[apa] = (h[apa] || 0) + n; simpan(); }
export const waktunyaUlang = r => !!r && (r.t || '') <= tanggal();

/* ---------- bulan sabit sampai purnama: bagian terang = bagian target yang tercapai ---------- */
export function bulan(f, u = 44, kelas = '') {
  f = Math.max(0, Math.min(1, f)); const r = 20, x = Math.abs(1 - 2 * f) * r;
  const terang = f <= .001 ? '' : f >= .999 ? `<circle cx="24" cy="24" r="${r}" class="terang"/>`
    : `<path class="terang" d="M24 4a${r} ${r} 0 0 1 0 40a${x.toFixed(2)} ${r} 0 0 ${f < .5 ? 0 : 1} 0-40z"/>`;
  return `<svg class="bulan ${kelas}" width="${u}" height="${u}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="${r}" class="alas"/>${terang}</svg>`;
}

/* ---------- ketukan ---------- */
let A = {};
export const pasangAksi = o => { A = o; };
app.addEventListener('click', e => {
  const el = e.target.closest('[data-aksi]');
  if (el && !el.disabled && A[el.dataset.aksi]) A[el.dataset.aksi](el, e);
});
// kirim teks sebagai berkas lewat WhatsApp dan lainnya. Kalau tidak bisa, teksnya disalin.
export async function bagikanTeks(judul, teks) {
  try { const f = new File([teks], `${judul.replace(/[^\w ]/g, '')}.txt`, { type: 'text/plain' }); if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: judul }); return ''; } } catch (e) { if (e.name === 'AbortError') return ''; }
  try { await navigator.clipboard.writeText(teks); return `${judul} sudah disalin. Tempel di WhatsApp.`; } catch { return 'Belum bisa menyalin di browser ini.'; }
}
// pencarian yang harus dituju tombol kembali di halaman baca, bila ayatnya dibuka dari hasil pencarian
export const asal = { cari: '' };
export const pergi = h => { if (location.hash === h) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; };

/* ---------- potongan tampilan ---------- */
export const kepala = (judul, { balik = '#beranda', ke = '', langkah = 0, dari = 0 } = {}) =>
  `<div class="bilah"><a href="${balik}" aria-label="Kembali">${ik('kembali')}</a><h1 tabindex="-1">${judul}</h1><span class="ke">${ke}</span></div>` +
  (dari ? `<div class="langkah" role="img" aria-label="Langkah ${langkah} dari ${dari}">${Array.from({ length: dari }, (_, i) => `<i class="${i < langkah ? 'sudah' : ''}"></i>`).join('')}</div>` : '');
export function tandaiOpsi(benar, dipilih) {
  $$('.opsi button').forEach((b, x) => {
    b.disabled = true;
    if (x === benar) { b.classList.add('benar'); b.insertAdjacentHTML('beforeend', ik('benar', 20)); }
    else if (x === dipilih) { b.classList.add('keliru'); b.insertAdjacentHTML('beforeend', ik('keliru', 20)); }
  });
}
const PUJI = ['Masya Allah, tepat.', 'Benar.', 'Tepat sekali.', 'Barakallahu fiik, benar.', 'Betul.'];
let puji = 0;
export const pujian = () => PUJI[puji++ % PUJI.length];
export const pohonBaru = ya => ya ? `<p class="tumbuh">${kurma(34)}<span>Satu pohon kurma tumbuh di kebun Anda hari ini.</span></p>` : '';
export const kurma = (u = 40) => `<svg width="${u}" height="${u}" viewBox="0 0 48 48" aria-hidden="true"><path d="M23 46c1-9 .5-17 1.500-25" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><g fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M24.500 20C20 12 13 10 7 13"/><path d="M24.500 20C29 12 36 10 42 13"/><path d="M24.500 20C17 17 10 20 7 26"/><path d="M24.500 20C32 17 39 20 42 26"/><path d="M24.500 20C22 13 22 7 25 3"/><path d="M24.500 20c-5 1-8 5-8 10"/><path d="M24.500 20c5 1 8 5 8 10"/></g></svg>`;
