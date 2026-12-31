// Halaman Tentang: versi yang dipakai, tombol reset ke versi terbaru, dan sejarah versi
import { app, $, ik, esc, kepala, pasangAksi } from './alat.js';
import { berhenti } from './suara.js';
import { RIWAYAT } from '../data/versi.js';

export const VERSI = RIWAYAT[0].v;
const TANDA = 'dengar-paham-reset', tgl = (t, bulan = 'short') => new Date(t + 'T12:00').toLocaleDateString('id-ID', { day: 'numeric', month: bulan, year: 'numeric' });
const lebihBaru = (a, b) => { const x = String(a).split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };

/* ---------- versi baru ---------- */
// baru: daftar versi di server yang lebih baru dari yang sedang terbuka. siap: berkasnya sudah ada di HP, tinggal dibuka ulang.
let baru = [], siap = false, sedang = false;
async function periksa() {
  const r = await fetch(`versi.json?t=${Date.now()}`, { cache: 'no-store' }); if (!r.ok) throw new Error(`versi.json ${r.status}`);
  baru = (await r.json()).filter(x => lebihBaru(x.v, VERSI)); return baru.length;
}
export const adaVersiBaru = () => siap || baru.length > 0;
export const kabarVersi = () => adaVersiBaru() ? `<a class="versi-baru" href="#tentang">${ik('segar', 26)}<span class="nama"><b>${baru[0] ? `Versi ${esc(baru[0].v)} sudah terbit` : 'Versi baru sudah terbit'}</b><small>${baru[0] ? `${esc(baru[0].nama)}. Ketuk untuk memasangnya.` : 'Ketuk untuk memasangnya.'}</small></span>${ik('lanjut', 20)}</a>` : '';
// dipanggil saat simpanan aplikasi di HP berganti ke versi yang lebih baru, sedangkan halaman yang terbuka masih yang lama
export async function versiSiap() { siap = true; try { await periksa(); } catch {} dispatchEvent(new Event('versi-baru')); }

/* ---------- reset: berkas aplikasi diambil ulang. Kemajuan belajar (localStorage) dan suara yang disimpan tidak disentuh. ---------- */
const tunggu = (ms, janji) => new Promise((ya, tidak) => { const t = setTimeout(() => tidak(new Error('terlalu lama')), ms); janji.then(x => { clearTimeout(t); ya(x); }, e => { clearTimeout(t); tidak(e); }); });
const terpasang = w => new Promise((ya, tidak) => { const lihat = () => { if (w.state === 'activated') ya(); else if (w.state === 'redundant') tidak(new Error('gagal dipasang')); }; w.addEventListener('statechange', lihat); lihat(); });
const ambilUlang = w => new Promise((ya, tidak) => { const c = new MessageChannel(); c.port1.onmessage = e => e.data === 'beres' ? ya() : tidak(new Error('gagal diambil ulang')); w.postMessage('ambil-ulang', [c.port2]); });
async function pasang() {
  const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (!r) return; // tanpa simpanan, membuka ulang saja sudah cukup
  await r.update(); const w = r.installing || r.waiting;
  if (w) await tunggu(180000, terpasang(w)); else if (!siap && r.active) await tunggu(180000, ambilUlang(r.active));
}
async function reset() {
  if (sedang) return; sedang = true; berhenti(); gambarStatus('Mengambil versi terbaru, sekitar 1 MB. Tunggu sebentar.');
  try { await periksa(); await pasang(); } catch (e) { console.warn('Reset belum berhasil:', e.message); sedang = false; gambarStatus('Belum berhasil. Periksa internet, lalu coba lagi. Aplikasinya tetap bisa dipakai seperti biasa.'); $('[data-aksi=reset]')?.focus({ preventScroll: true }); return; }
  try { sessionStorage.setItem(TANDA, VERSI); } catch {}
  location.reload();
}
const daftar = isi => `<ul class="isi-versi">${isi.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
function gambarStatus(teks) {
  const el = $('.status-versi'); if (!el) return;
  el.innerHTML = `${baru[0] ? `<p class="hasil-versi">Versi ${esc(baru[0].v)} sudah terbit</p>${baru.map(x => `<p class="nama-versi">${baru[1] ? `${esc(x.v)} ` : ''}${esc(x.nama)}</p>${daftar(x.isi)}`).join('')}` : ''}${teks ? `<p>${teks}</p>` : ''}
    <div class="aksi"><button type="button" class="btn ${adaVersiBaru() || sedang ? '' : 'kedua'}" data-aksi="reset" ${sedang ? 'disabled' : ''}>${ik('segar', 22)}${sedang ? 'Mengambil...' : `Reset ke versi ${baru[0] ? esc(baru[0].v) : 'terbaru'}`}</button></div>`;
  el.classList.toggle('sedang', sedang);
}

/* ---------- pohon kurma sejarah: tajuknya versi sekarang, satu ruas batang untuk tiap versi, akarnya versi pertama ---------- */
function tajuk() {
  // pelepah: tulang daun melengkung dengan anak daun di dua sisinya
  const P = [[-204, 48], [24, 48], [-184, 60], [4, 60], [-162, 68], [-18, 68], [-140, 68], [-40, 68], [-119, 66], [-61, 66], [-100, 60], [-79, 58]], b = v => v.toFixed(1); let tua = '', muda = '', tulang = '';
  P.forEach(([a, p], i) => {
    const r = a * Math.PI / 180, ex = Math.cos(r) * p, ey = Math.sin(r) * p * .8 + p * .5 * Math.abs(Math.cos(r)) ** .8, cx = Math.cos(r) * p * .62, cy = Math.sin(r) * p * 1.02 - 5; tulang += `M0 0Q${b(cx)} ${b(cy)} ${b(ex)} ${b(ey)}`;
    for (let t = .16; t <= 1.001; t += .07) {
      const x = 2 * (1 - t) * t * cx + t * t * ex, y = 2 * (1 - t) * t * cy + t * t * ey, dx = 2 * (1 - t) * cx + 2 * t * (ex - cx), dy = 2 * (1 - t) * cy + 2 * t * (ey - cy), s = Math.atan2(dy, dx), l = 5 + 11 * Math.sin(Math.PI * Math.min(1, t * .92 + .06)) ** .7;
      for (const k of [-1, 1]) { const q = s + k * .72, d = `M${b(x)} ${b(y)}l${b(Math.cos(q) * l)} ${b(Math.sin(q) * l + 2.5)}`; if ((i + (k > 0)) % 2) muda += d; else tua += d; }
    }
  });
  // satu tandan kurma untuk tiap versi besar
  const n = Math.min(6, RIWAYAT.filter(x => /\.0$/.test(x.v)).length), tandan = Array.from({ length: n }, (_, i) => { const s = i % 2 ? 1 : -1, x = s * (11 + 9 * Math.floor(i / 2)), y = 17 + 5 * (i % 3 === 1) + 3 * Math.floor(i / 2); return `<path d="M0 3Q${s * 9} 4 ${x} ${y - 5}" class="tangkai"/>${[[0, 0], [-3.200, 4], [3.200, 4], [0, 6.500], [-2, 10], [2.200, 10.500], [0, 14]].map(([p, q]) => `<circle cx="${b(x + p)}" cy="${b(y + q)}" r="2.500"/>`).join('')}`; }).join('');
  return `<svg class="tajuk" viewBox="-76 -66 152 104" aria-hidden="true"><path class="pangkal" d="M-10 38L-8 2h16l2 36z"/><path class="daun-tua" d="${tua}"/><path class="daun-muda" d="${muda}"/><path class="tulang" d="${tulang}"/><g class="kurma-buah">${tandan}</g></svg>`;
}
const ruas = (x, i) => `<li${/\.0$/.test(x.v) ? ' class="mayor"' : ''}><details ${i ? '' : 'open'}><summary><span class="angka-v"${x.v.length > 5 ? ' style="font-size:16px"' : ''}>${x.v}</span><span class="nama"><b>${esc(x.nama)}</b><small>${tgl(x.t)}</small>${i ? '' : '<em>Sedang dipakai</em>'}</span>${ik('lanjut', 18)}</summary>${daftar(x.isi)}</details></li>`;

addEventListener('versi-baru', () => { if (!sedang) gambarStatus(baru.length ? '' : 'Versi baru sudah siap dipasang.'); });
export function layarTentang() {
  let dari = null; try { dari = sessionStorage.getItem(TANDA); sessionStorage.removeItem(TANDA); } catch {}
  sedang = false;
  app.innerHTML = `<header class="panggung malam"><div class="wadah"><div class="kepala">${kepala('Tentang')}</div>
      <div class="kartu-aplikasi"><img src="icons/ikon-192.png" width="68" height="68" alt=""><p><b>Dengar Paham</b><span>Versi ${VERSI}, ${tgl(RIWAYAT[0].t, 'long')}</span></p></div>
      <div class="status-versi" aria-live="polite"></div>
      <p class="janji">Reset hanya mengambil ulang berkas aplikasi. Kemajuan belajar, pengaturan, dan suara yang sudah disimpan tetap ada.</p></div></header>
    <main class="wadah tumpuk">
      <section class="sejarah"><h2>Sejarah versi</h2><p>Satu ruas batang untuk tiap versi. Ketuk untuk membaca isinya.</p><div class="pohon-versi">${tajuk()}<ol reversed>${RIWAYAT.map(ruas).join('')}</ol></div></section>
      <section><h2>Tentang aplikasi ini</h2><p class="alinea">Belajar bahasa Arab dengan mendengar dan menjawab: Al-Qur'an lebih dulu, lalu percakapan, kajian, dan kampus. Gratis, tanpa akun, dan tanpa iklan.</p><p class="alinea">Pelajarannya disusun Claude, kecerdasan buatan dari Anthropic, dan belum diperiksa ustadz. Teks ayat dan terjemahnya dari Kementerian Agama RI.</p>
        <ul class="kampus-daftar"><li><a href="#sumber"><b>Sumber, izin, dan lembar periksa</b><small>Asal semua isi, dan daftar yang bisa dikirim ke ustadz</small>${ik('lanjut', 18)}</a></li><li><a href="https://github.com/worldamazingroadtrips-max/dengar-paham" target="_blank" rel="noopener"><b>Berkas aplikasi di GitHub</b><small>Terbuka untuk siapa saja</small>${ik('buka', 18)}</a></li><li><a href="#ketentuan"><b>Ketentuan dan privasi</b><small>Penyangkalan, data Anda, dan hak cipta</small>${ik('lanjut', 18)}</a></li></ul></section></main>`;
  gambarStatus(dari ? dari === VERSI ? 'Selesai. Semua berkas aplikasi sudah diambil ulang.' : `Selesai. Versi ${VERSI} sudah terpasang.` : adaVersiBaru() ? '' : 'Memeriksa versi terbaru...');
  pasangAksi({ reset });
  if (!dari) periksa().then(n => { if (!sedang) gambarStatus(n ? '' : siap ? 'Versi baru sudah siap dipasang.' : 'Ini sudah versi terbaru.'); }, () => { if (!sedang) gambarStatus(adaVersiBaru() ? '' : 'Versi terbaru belum bisa diperiksa. Sambungkan internet, lalu coba lagi.'); });
}
