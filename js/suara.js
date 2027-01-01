// Suara: bacaan qari untuk ayat (dipotong per kata), suara buatan komputer untuk yang lain, dan mikrofon
import { app, $, S, ik, simpan } from './alat.js';
import { QARI, WAKTU, ULANG } from '../data/quran.js';
import { suratNo, infoSurat, waktuSurat } from './mushaf.js';
import { ukurBunyi } from './ukur.js';
import { namaSuara, suaraBaris } from '../data/suara.js';
import { ADA } from '../data/daftar-suara.js';

export const qariId = id => QARI.find(q => q.id === id);
export { suratNo };
// tanpa internet, latihan yang mengacak qari hanya memakai qari yang suaranya tersimpan di HP. Surat di luar Juz 30 disimpan satu per satu (surat).
export const qariSiap = (l = QARI, surat = 0) => { if (navigator.onLine !== false) return l; const s = l.filter(q => S.set.simpan.includes(q.id || q) && !surat || S.set.simpanSurat.includes(`${surat}:${q.id || q}`)); return s.length ? s : l; };
// ayat contoh untuk 300 kata tersering berasal dari data/kerap.js, dipasang oleh kerap.js
let contoh = null;
export const pasangContoh = d => { contoh = d; };
export const ayatDi = (s, n) => suratNo(s)?.ayat[n - 1] || contoh?.AYAT_KERAP[`${s}:${n}`];
export const namaSurat = s => infoSurat(s)?.nama || '';
const tiga = n => String(n).padStart(3, '0');
export const alamatAyat = (q, s, n) => [q.url, q.cadangan].filter(Boolean).map(u => `${u}${tiga(s)}${tiga(n)}.mp3`);
// waktu tiap kata dalam milidetik. urut = semua potongan menurut waktunya, termasuk bagian yang dibaca ulang oleh qari: [kata, mulai, selesai]
// ukuran = hasil mengukur rekamannya di HP ini, untuk surat di luar Juz 30. kasar = ujung kata terakhirnya masih perkiraan.
const hitungan = new Map(), ukuran = new Map();
export function waktu(id, s, n) {
  const kunci = `${id}:${s}:${n}`; if (hitungan.has(kunci)) return hitungan.get(kunci);
  const w = WAKTU[id][s]?.[n - 1] || contoh?.WAKTU_KERAP[id][`${s}:${n}`], h = [];
  if (w) {
    const u = ULANG[id][`${s}:${n}`] || []; for (let i = 0; i < w.length; i += 2) h.push([w[i] * 10, w[i + 1] * 10]);
    h.urut = h.map(([x, y], k) => [k, x, y]); for (let i = 0; i < u.length; i += 3) h.urut.push([u[i], u[i + 1] * 10, u[i + 2] * 10]);
  } else { const U = ukuran.get(kunci), H = waktuSurat(s, id, n, U); for (const [x, y] of H.kata) h.push([x * 10, y * 10]); h.urut = H.urut.map(([k, x, y]) => [k, x * 10, y * 10]); h.kasar = !U; }
  h.urut.sort((p, q) => p[1] - q[1]); hitungan.set(kunci, h); return h;
}
// ujung kata terakhir yang masih perkiraan digeser ke ujung rekamannya
export function ujungkan(w, lama) { const k = w.length - 1, z = w.urut[w.urut.length - 1]; if (w.kasar && lama > 0 && z[0] === k && lama - z[2] < 4000) { z[2] = Math.max(z[2], lama - 90); w[k][1] = Math.max(w[k][1], z[2]); } return w; }
// potongan yang sedang dibaca pada waktu t
export function kataPada(w, t) { let z = null; for (const y of w.urut) { if (y[1] > t) break; z = y; } return z; }
// dari kata a sampai kata b tanpa terputus. Kalau qari mengulang, dipilih putaran yang sambung.
function rentang(w, a, b) {
  const u = w.urut; let p = null, beda = Infinity;
  for (let i = 0; i + b - a < u.length; i++) { let sambung = true; for (let k = a; k <= b && sambung; k++) sambung = u[i + k - a][0] === k; if (!sambung) continue; const x = u[i][1], y = u[i + b - a][2], d = Math.abs(x - w[a][0]) + Math.abs(y - w[b][1]); if (d < beda) { beda = d; p = [x, y]; } }
  return p || [Math.min(w[a][0], w[b][0]), w[b][1]];
}

// WADAH_LAMA: simpanan suara sebelum versi 5.2, dihapus saat aplikasi dibuka (app.js)
export const WADAH = 'suara-dengar-paham', WADAH_BUATAN = 'suara-buatan-2', WADAH_KURSUS = 'suara-kursus-2', WADAH_FIKIH = 'suara-fikih-1', WADAH_MUAMALAH = 'suara-muamalah-1', WADAH_LAMA = ['suara-penutur-asli', 'suara-buatan', 'suara-kursus'];
// Quran Foundation membolehkan bacaan qari disimpan di perangkat paling lama satu pekan, kecuali bagi pengembang yang terdaftar.
// kunci: nama qari (Al-Fatihah, Juz 30, dan ayat contoh) atau "surat:qari". Hadis IslamHouse dan suara buatan komputer tidak termasuk.
const PEKAN = 7 * 864e5; const catatan = () => (S.set.simpanKapan ||= {}), qariTersimpan = () => [...S.set.simpan.filter(x => QARI.some(q => q.id === x)), ...S.set.simpanSurat];
export const tandaiDisimpan = k => { catatan()[k] = Date.now(); };
export const sampaiKapan = k => { const t = catatan()[k]; return t ? new Date(t + PEKAN).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' }) : ''; };
export async function bersihkanMurottal() {
  const C = catatan(), ada = qariTersimpan(); let ubah = false;
  for (const k of ada) if (!C[k] || C[k] > Date.now()) { C[k] = Date.now(); ubah = true; } for (const k in C) if (!ada.includes(k)) { delete C[k]; ubah = true; }
  const basi = ada.filter(k => Date.now() - C[k] >= PEKAN); if (basi.length && window.caches) try {
    const w = await caches.open(WADAH), sisa = S.set.simpanSurat.filter(k => !basi.includes(k));
    for (const r of await w.keys()) { const q = QARI.find(x => [x.url, x.cadangan].some(u => u && r.url.startsWith(u))), s = +(r.url.match(/(\d{3})\d{3}\.mp3$/) || [])[1]; if (!q || !s || sisa.includes(`${s}:${q.id}`)) continue; if (basi.includes(`${s}:${q.id}`) || basi.includes(q.id)) await w.delete(r); }
    S.set.simpan = S.set.simpan.filter(k => !basi.includes(k)); S.set.simpanSurat = sisa; for (const k of basi) delete C[k]; ubah = true;
  } catch {}
  if (ubah) simpan(); return basi;
}
const audio = new Audio(); audio.preload = 'auto';
const siap = new Map();
let sesi = 0, bingkai = 0, cekWaktu = null;

// Kalau sebuah situs diam saja, jangan menunggu tanpa batas: coba alamat berikutnya
async function jemput(a, ms) { const c = new AbortController(), j = setTimeout(() => c.abort(), ms); try { return await fetch(a, { signal: c.signal }); } finally { clearTimeout(j); } }
const batas = (janji, ms) => Promise.race([janji, new Promise((_, tidak) => setTimeout(tidak, ms, new Error('terlalu lama')))]);
// Ambil satu berkas ke memori supaya langsung berbunyi dan bisa dipotong tepat. Yang disimpan di memori paling banyak 60 berkas terakhir.
function ambil(kunci, alamat, wadah, simpanSendiri, olah) {
  if (siap.has(kunci)) { const j = siap.get(kunci); siap.delete(kunci); siap.set(kunci, j); }
  else {
    const janji = (async () => {
      let isi = null, w = null;
      try { w = await caches.open(wadah); for (const a of alamat) { isi = await w.match(a); if (isi) break; } } catch {}
      for (const a of alamat) {
        if (isi) break;
        try { const r = await jemput(a, a === alamat[alamat.length - 1] ? 20000 : 8000); if (r.ok) { isi = r; if (simpanSendiri && w) w.put(a, r.clone()).catch(() => {}); } } catch {}
      }
      if (!isi) throw new Error('suara tidak bisa dimuat');
      const b = await batas(isi.arrayBuffer(), 60000); if (olah) await olah(b); return URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }));
    })();
    siap.set(kunci, janji); janji.catch(() => siap.delete(kunci));
    if (siap.size > 60) { const [k, j] = siap.entries().next().value; siap.delete(k); j.then(u => u !== audio.src && URL.revokeObjectURL(u)).catch(() => {}); }
  }
  return siap.get(kunci);
}
// Sepotong rekaman panjang, misalnya satu hadis dari rekaman 50 menit: hanya bita yang perlu yang diambil. nama = alamat tiruan untuk simpanannya di HP.
export async function ambilPotongan(alamat, dari, sampai) {
  const c = new AbortController(), j = setTimeout(() => c.abort(), 25000);
  try { const r = await fetch(alamat, { signal: c.signal, headers: { Range: `bytes=${dari}-${sampai}` } }); if (r.status !== 206) { c.abort(); throw new Error('situsnya tidak memberi potongan'); } return await r.arrayBuffer(); } finally { clearTimeout(j); }
}
// isi potongannya diingat, supaya waktu tiap katanya bisa dihitung (js/hadits-kata.js)
const isiPotongan = new Map(); export const bitaPotongan = nama => isiPotongan.get(nama);
export function siapkanPotongan(nama, alamat, dari, sampai) {
  if (!siap.has(nama)) {
    const janji = (async () => {
      let b = null; try { const r = await (await caches.open(WADAH)).match(nama); if (r) b = await r.arrayBuffer(); } catch {}
      b = b || await ambilPotongan(alamat, dari, sampai); if (isiPotongan.size > 12) isiPotongan.delete(isiPotongan.keys().next().value); isiPotongan.set(nama, b);
      return URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }));
    })();
    siap.set(nama, janji); janji.catch(() => siap.delete(nama));
  }
  return siap.get(nama);
}
// Al-Husary memberi jeda di tengah ayat supaya bisa ditirukan. Di luar Juz 30 jedanya diukur dari rekamannya di sini, supaya kata yang menyala tepat.
const ukur = (kunci, b) => b.byteLength > 5e6 ? null : Promise.race([ukurBunyi(b.slice(0)).then(U => { if (U) { ukuran.set(kunci, U); hitungan.delete(kunci); } }).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
export const siapkanAyat = (id, s, n) => { const k = `${id}:${s}:${n}`, perlu = id === 'husary' && !WAKTU[id][s] && !contoh?.WAKTU_KERAP[id][`${s}:${n}`]; return ambil(k, alamatAyat(qariId(id), s, n), WADAH, false, perlu && !ukuran.has(k) ? b => ukur(k, b) : null); };

function tandai(mode) {
  document.body.classList.toggle('bunyi', mode === 'main');
  const main = mode === 'main' || mode === 'muat';
  for (const b of app.querySelectorAll('.putar')) {
    b.innerHTML = ik(main ? 'henti' : 'putar', b.dataset.u || 28);
    b.setAttribute('aria-label', main ? 'Hentikan suara' : 'Putar suara');
    b.setAttribute('aria-busy', mode === 'muat');
  }
  if (!main) for (const b of app.querySelectorAll('.berbunyi')) { b.classList.remove('berbunyi'); b.querySelector('.putar-temuan')?.setAttribute('aria-pressed', 'false'); }
}
export function galat(pesan) { const g = $('.galat'); if (g) { g.textContent = pesan || ''; g.hidden = !pesan; } }
export function berhenti() {
  sesi++; cancelAnimationFrame(bingkai); cekWaktu = null;
  if (!audio.paused) audio.pause();
  if (window.speechSynthesis) speechSynthesis.cancel();
  bicara = null; tandai('diam');
}
let bicara = null;
export const sedangMain = () => cekWaktu !== null || bicara !== null || $('.putar')?.getAttribute('aria-busy') === 'true';

// opsi: { dari, sampai, laju, tiap, selesai, gagal, wajib }, atau fungsi yang dipanggil sesudah rekamannya siap dengan panjang rekaman itu
// tombol putar dan jeda di layar kunci, earbud, dan papan ketik bermedia
let hpSiap = false; export const lepasHp = () => { hpSiap = false; }, suaraLain = () => dispatchEvent(new Event('suara-lain')); // radio berhenti bila ada suara lain
function kendaliHp() {
  const m = navigator.mediaSession; if (!m || !window.MediaMetadata) return;
  try {
    m.metadata = new MediaMetadata({ title: document.title.replace(/, Dengar Paham$/, ''), artist: 'Dengar Paham', artwork: [{ src: new URL('icons/ikon-512.png', document.baseURI).href, sizes: '512x512', type: 'image/png' }] });
    if (hpSiap) return; hpSiap = true;
    const tombol = () => app.querySelector('[data-aksi=putar]');
    m.setActionHandler('pause', () => { const t = tombol(); if (t && sedangMain()) t.click(); else berhenti(); });
    m.setActionHandler('play', () => { const t = tombol(); if (t && !sedangMain()) t.click(); });
  } catch {}
}
export async function mainkan(janjiUrl, opsi = {}) {
  berhenti(); suaraLain(); galat('');
  const s = sesi, nanti = typeof opsi === 'function'; let o = nanti ? {} : opsi; tandai('muat');
  try {
    const u = await janjiUrl; if (s !== sesi) return;
    if (audio.src !== u) {
      audio.src = u; audio.load();
      await Promise.race([new Promise((ya, tidak) => { audio.onloadedmetadata = ya; audio.onerror = tidak; }), new Promise(r => setTimeout(r, 2500))]);
      if (s !== sesi) return;
    }
    if (nanti) o = opsi((audio.duration || 0) * 1000);
    if (o.wajib && audio.readyState < 1) { await Promise.race([new Promise((ya, tidak) => { audio.onloadedmetadata = ya; audio.onerror = tidak; }), new Promise(r => setTimeout(r, 20000))]); if (s !== sesi) return; }
    audio.playbackRate = o.laju || S.set.laju; audio.currentTime = (o.dari || 0) / 1000;
    // wajib: rekaman panjang yang diputar langsung dari situsnya. Kalau tidak bisa melompat ke bagiannya, lebih baik gagal daripada membunyikan bagian lain.
    if (o.wajib) { const r = audio.seekable; if (!r.length || r.end(r.length - 1) * 1000 < o.dari) throw new Error('tidak bisa melompat ke bagiannya'); }
    await audio.play();
  } catch (e) {
    if (s !== sesi || e?.name === 'AbortError') return;
    const nyala = [...app.querySelectorAll('.berbunyi')]; tandai('diam');
    if (e?.name === 'NotAllowedError') return galat('Ketuk tombol putar untuk mendengar.');
    if (o.gagal && o.gagal()) { for (const b of nyala) b.classList.add('berbunyi'); return; }
    galat(navigator.onLine === false ? 'Tidak ada internet. Sambungkan dulu, lalu ketuk putar lagi.' : 'Suara tidak bisa dimuat. Periksa internet, lalu ketuk putar lagi.');
    return;
  }
  if (s !== sesi) { audio.pause(); return; }
  kendaliHp();
  const { sampai = Infinity, tiap, selesai } = o; tandai('main');
  cekWaktu = () => {
    if (s !== sesi) return;
    const t = audio.currentTime * 1000;
    if (audio.ended || t >= sampai) { cekWaktu = null; cancelAnimationFrame(bingkai); audio.pause(); tandai('diam'); tiap && tiap(Infinity); selesai && selesai(); }
    else tiap && tiap(t);
  };
  const gerak = () => { if (s === sesi && cekWaktu) { cekWaktu(); bingkai = requestAnimationFrame(gerak); } };
  gerak();
}
// requestAnimationFrame berhenti saat layar mati, jadi dua kejadian ini ikut memeriksa waktu
for (const k of ['timeupdate', 'ended']) audio.addEventListener(k, () => cekWaktu && cekWaktu());
export function aturLaju(l) { audio.playbackRate = l; }

// iPhone hanya mengizinkan suara dari pemutar yang pernah dibunyikan lewat ketukan, jadi bunyikan hening sekali
document.addEventListener('click', () => {
  if (audio.src) return;
  const n = 400, d = new DataView(new ArrayBuffer(44 + n)), tulis = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
  tulis(0, 'RIFF'); d.setUint32(4, 36 + n, true); tulis(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); tulis(36, 'data'); d.setUint32(40, n, true);
  for (let i = 0; i < n; i++) d.setUint8(44 + i, 128);
  audio.src = URL.createObjectURL(new Blob([d], { type: 'audio/wav' })); audio.play().catch(() => {});
}, { capture: true, once: true });

/* ---------- pita bacaan: lebar garis = lama kata itu dibaca ---------- */
const lama = w => w[1] - w[0];
// kata yang tandanya turun jauh ke bawah: hamzah bawah, kasratain di huruf bertasydid, dan mim kecil di bawah
export const turun = t => /\u0655|\u08f2\u0651|\u0651\u08f2|\u0650\u06ed/.test(t);
// baris: hanya satu baris. potong: beberapa baris saja, untuk ayat panjang
export function pita(s, n, { id = S.set.qari, teks = false, sorot = null, baris = null, potong = null } = {}) {
  const w = waktu(id, s, n), a = ayatDi(s, n), rs = baris !== null ? [a.baris[baris]] : potong ? potong.map(i => a.baris[i]) : a.baris;
  const pj = rs.map(r => r.reduce((j, i) => j + lama(w[i]), 0)), maks = Math.max(...pj);
  return `<div class="pita ${teks ? '' : 'polos'}" dir="rtl">${rs.map((r, k) => `<div class="baris ${teks && r.some(i => turun(a.kata[i][0])) ? 'dalam' : ''}" style="--l:${(pj[k] / maks).toFixed(3)}">${r.map(i => {
    const kd = a.kata[i], d = `data-i="${i}" style="--d:${Math.round(lama(w[i]) / 10)}"`;
    return teks ? `<button type="button" class="kata ${sorot === i ? 'pilih' : ''}" data-aksi="kata" ${d}><span class="ar" lang="ar">${kd[0]}</span><span class="garis"></span><span class="arti" dir="ltr">${kd[1]}</span></button>`
      : `<span class="kata ${sorot === null ? '' : sorot === i ? 'sorot' : 'redup'}" ${d}><span class="garis"></span></span>`;
  }).join('')}</div>`).join('')}</div>`;
}
export function nyala(w, hanya = null, el = [...app.querySelectorAll('.pentas .kata')]) {
  return t => { const [c, x, y] = kataPada(w, t) || [-1, 0, 1]; el.forEach(e => {
    const i = +e.dataset.i, p = hanya !== null && hanya !== i ? 0 : i === c ? Math.max(0, Math.min(1, (t - x) / (y - x))) : i < c ? 1 : 0;
    e.style.setProperty('--p', p.toFixed(3)); e.classList.toggle('kini', p > 0 && p < 1);
  }); };
}
export function putarPenggal(id, s, n, daftarKata, selesai, hanya = null, el) {
  const a = daftarKata[0], b = daftarKata[daftarKata.length - 1];
  mainkan(siapkanAyat(id, s, n), lama => { const w = ujungkan(waktu(id, s, n), lama), [x, y] = rentang(w, a, b); return { dari: Math.max(0, x - 60), sampai: w.kasar && b === w.length - 1 ? Infinity : y + (hanya === null ? 180 : 70), tiap: nyala(w, hanya, el), selesai }; });
}
export const semuaKata = (s, n) => ayatDi(s, n).kata.map((_, i) => i);

/* ---------- suara buatan komputer: semua percakapan, ungkapan, kata, dan pelajaran. Ayat tetap dibacakan qari. ---------- */
export const alamatSuara = nama => new URL(`suara/${nama}.mp3`, document.baseURI).href;
export const alamatKursus = nama => alamatSuara('kursus/' + nama);
// satu rekaman penjelasan utuh, misalnya penjelasan satu masalah fikih
export const siapkanBerkas = (nama, wadah) => { const u = alamatSuara(nama); return ambil(u, [u], wadah, true); };
// kursus: kalimat dari modul Saudi Arabic Basic Course, semuanya punya berkas di suara/kursus/
export function siapkanUcapan(teks, kode = 'j', kursus = false) {
  const n = namaSuara(kode, teks); if (kursus) { const u = alamatKursus(n); return ambil(u, [u], WADAH_KURSUS, true); }
  if (!ADA.has(n)) return null;
  const u = alamatSuara(n); return ambil(u, [u], WADAH_BUATAN, true);
}
// ada berkas suaranya, atau HP punya suara Arab bawaan
export const bisaUcap = (teks, kode = 'j', kursus = false) => kursus || ADA.has(namaSuara(kode, teks)) || !!suaraArab;
export function ucapkan(teks, { suara = 'j', selesai, kursus = false } = {}) {
  const janji = siapkanUcapan(teks, suara, kursus);
  if (janji) mainkan(janji, { selesai, gagal: () => suaraHP(teks, selesai) });
  else if (!suaraHP(teks, selesai)) { berhenti(); galat('Kalimat ini belum punya suara.'); }
}
// Ambil suara satu dialog lebih dulu, supaya tiap baris langsung berbunyi saat diketuk
export async function siapkanDialog(d) {
  for (const b of d.baris) try { await siapkanUcapan(b.ar, suaraBaris(d, b), d.kursus); } catch { return; }
}
export const siapkanBaris = (d, b) => { siapkanUcapan(b.ar, suaraBaris(d, b), d.kursus)?.catch(() => {}); };
export const bunyikanBaris = (d, b, selesai) => ucapkan(b.ar, { suara: suaraBaris(d, b), selesai, kursus: d.kursus });

// Cadangan terakhir: suara Arab bawaan HP, bila ada
let suaraArab = null;
const cariSuara = () => { const v = window.speechSynthesis?.getVoices() || []; suaraArab = v.find(x => /^ar[-_]SA/i.test(x.lang)) || v.find(x => /^ar/i.test(x.lang)) || null; };
if (window.speechSynthesis) { cariSuara(); speechSynthesis.addEventListener?.('voiceschanged', cariSuara); }
function suaraHP(teks, selesai) {
 suaraLain();  if (!window.speechSynthesis) return false; cariSuara(); if (!suaraArab) return false;
  berhenti(); galat('');
  const s = sesi, u = new SpeechSynthesisUtterance(teks.replace(/\.\.\./g, ' ').replace(/[«»]/g, ''));
  u.lang = suaraArab.lang; u.voice = suaraArab; u.rate = .85 * S.set.laju; bicara = u;
  let mulai = false;
  const beres = () => { if (s !== sesi || bicara !== u) return; bicara = null; clearTimeout(jaga); tandai('diam'); selesai && selesai(); };
  const macet = () => { if (s !== sesi || bicara !== u) return; bicara = null; clearTimeout(jaga); speechSynthesis.cancel(); tandai('diam'); galat('Suara tidak bisa dimuat. Periksa internet, lalu ketuk putar lagi.'); };
  const jaga = setTimeout(() => { if (!mulai) macet(); }, 4000);
  u.onstart = () => { mulai = true; }; u.onend = beres; u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') macet(); };
  tandai('main'); speechSynthesis.speak(u); return true;
}

/* ---------- mikrofon ---------- */
const Pengenal = window.SpeechRecognition || window.webkitSpeechRecognition;
export const adaMikrofon = () => !!Pengenal;
let rekam = null;
export function stopMikrofon() { if (rekam) { const r = rekam; rekam = null; try { r.abort(); } catch {} } }
export function dengarkan({ sementara, selesai, gagal }) {
  berhenti(); suaraLain(); stopMikrofon();
  const r = rekam = new Pengenal(); let ada = false;
  r.lang = 'ar-SA'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
  r.onresult = e => {
    if (rekam !== r) return;
    const h = e.results[e.results.length - 1], pilihan = [...h].map(x => x.transcript);
    if (h.isFinal) { ada = true; rekam = null; selesai(pilihan); } else sementara && sementara(pilihan[0]);
  };
  r.onerror = e => {
    if (rekam !== r) return; rekam = null; ada = true;
    gagal(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Izin mikrofon belum diberikan. Izinkan di setelan browser, atau pilih jawaban saja.'
      : e.error === 'no-speech' ? 'Belum terdengar suara. Ketuk mikrofon, lalu bicara.' : e.error === 'network' ? 'Pengenal suara butuh internet.' : 'Suara belum dikenali. Coba sekali lagi.');
  };
  r.onend = () => { if (rekam === r) { rekam = null; if (!ada) gagal('Belum terdengar suara. Ketuk mikrofon, lalu bicara.'); } };
  try { r.start(); } catch { rekam = null; gagal('Mikrofon belum siap. Coba sekali lagi.'); }
}

/* ---------- mencocokkan jawaban lisan: cukup kata kuncinya ---------- */
const SAMA = [['فين', 'وين', 'اين'], ['ابغي', 'ابغا', 'ابي', 'اريد', 'ابغه', 'بغيت'], ['مويه', 'مويا', 'ماء', 'مياه', 'مايه'], ['ايش', 'وش', 'ماذا', 'اش', 'شو'],
  ['دحين', 'الان', 'الحين', 'ذحين'], ['ايوه', 'ايوا', 'نعم', 'ايه', 'اي'], ['لا', 'لاء', 'لأ'], ['طيب', 'تمام', 'حسنا', 'اوكي', 'زين'], ['اديني', 'اعطيني', 'اعطني', 'عطني', 'ادني'],
  ['هادا', 'هذا', 'هاذا', 'هدا'], ['هذي', 'هذه', 'هادي'], ['مو', 'مش', 'ليس', 'موب', 'مب'], ['كم', 'بكم', 'كام', 'بكام'], ['جوال', 'هاتف', 'موبايل', 'تلفون'], ['قدام', 'امام', 'جدام'],
  ['اسمي', 'انا'], ['تفضل', 'اتفضل'], ['غاليه', 'غالي'], ['راسي', 'رأسي'], ['شنطه', 'شنطتي', 'حقيبه', 'حقيبتي'], ['قول', 'قل'], ['معليش', 'معلش', 'معليه'],
  ['شاهي', 'شاي'], ['كويس', 'جيد', 'كويسه'], ['بكره', 'بكرا', 'غدا'], ['عشان', 'علشان', 'لان'], ['شويه', 'شوي', 'قليل', 'قليلا'], ['ليش', 'ليه', 'لماذا'], ['متي', 'امتي', 'متا'], ['يلا', 'يالله', 'هيا'], ['مشكور', 'شكرا', 'اشكرك', 'مشكوره'], ['هنا', 'هنه']];
const ANGKA = { واحد: 1, واحده: 1, وحده: 1, اثنين: 2, اتنين: 2, ثنتين: 2, اثنان: 2, ثلاثه: 3, تلاته: 3, ثلاث: 3, تلات: 3, اربعه: 4, اربع: 4, خمسه: 5, خمس: 5, سته: 6, ست: 6, سبعه: 7, سبع: 7, ثمانيه: 8, تمنيه: 8, ثمان: 8, تسعه: 9, تسع: 9,
  عشره: 10, عشر: 10, اتنعش: 12, اثنعش: 12, اطنعش: 12, طنعش: 12, خمستاشر: 15, خمسطعش: 15, خمستعش: 15, عشرين: 20, عشرون: 20, ثلاثين: 30, تلاتين: 30, ثلاثون: 30, اربعين: 40, خمسين: 50, ستين: 60, سبعين: 70, ثمانين: 80, تسعين: 90, ميه: 100, مئه: 100, مائه: 100, سبعميه: 700, سبعمئه: 700 };
const BUANG = new Set(['يا', 'في', 'من', 'علي', 'و', 'لو', 'سمحت', 'فضلك', 'ان', 'شاء', 'عند', 'الي', 'احمد', 'محمد', 'جاكرتا', 'ما', 'مع', 'رقم']);
const baku = s => s.normalize('NFC').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[^\u0621-\u064A0-9 ]/g, ' ').trim();
const pecah = n => n > 100 && n % 100 ? [n, n - n % 100, ...pecah(n % 100)] : n > 20 && n < 100 && n % 10 ? [n, n % 10, n - n % 10] : [n];
function token(s) {
  return baku(s).split(/\s+/).filter(Boolean).flatMap(t => {
    if (/^\d+$/.test(t)) return pecah(+t).map(String);
    let k = t; if (k.length > 3 && k[0] === 'و') k = k.slice(1);
    k = k.replace(/^(بال|وال|لل|ال)(?=.{2})/, '');
    if (ANGKA[k]) return [String(ANGKA[k])];
    const b = k.length > 3 && /^[بل]/.test(k) && ANGKA[k.slice(1)]; if (b) return [String(b)];
    const g = SAMA.find(x => x.includes(k)); return [g ? g[0] : k];
  });
}
function beda(a, b) { const m = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = m[0]; m[0] = i; for (let j = 1; j <= b.length; j++) { const q = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } } return m[b.length]; }
// logat Hijaz menulis تلاتة dan هادا, sedangkan pengenal suara sering menulis ثلاثة dan هذا
const logat = s => s.replace(/ث/g, 'ت').replace(/ذ/g, 'د').replace(/ظ/g, 'ض');
const mirip = (a, b) => a === b || logat(a) === logat(b) || (!/\d/.test(a + b) && Math.min(a.length, b.length) >= 4 && beda(a, b) <= (Math.max(a.length, b.length) >= 7 ? 2 : 1));
export function periksaLisan(contoh, pilihan) {
  let kunci = token(contoh).filter(t => !BUANG.has(t)); if (!kunci.length) kunci = token(contoh);
  kunci = [...new Set(kunci)];
  let baik = { nilai: -1 };
  for (const p of pilihan) { const t = token(p), kena = kunci.filter(k => t.some(x => mirip(k, x))).length, nilai = kena / kunci.length; if (nilai > baik.nilai) baik = { nilai, teks: p, kena, dari: kunci.length }; }
  return { ...baik, lulus: baik.nilai >= .5 };
}
