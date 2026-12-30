// Pintasan papan ketik untuk laptop dan komputer, dan ukuran tulisan
import { $, $$, S, simpan } from './alat.js';

export const UKURAN_HURUF = [[1, 'Biasa'], [1.12, 'Besar'], [1.25, 'Sangat besar']];
export function pasangUkuran() { document.documentElement.style.setProperty('--zum', S.set.huruf || 1); }

const PINTASAN = [['Spasi', 'Putar atau jeda suara'], ['1 sampai 4', 'Pilih jawaban'], ['Enter', 'Periksa atau lanjut'], ['R', 'Ulangi suara'], ['/', 'Cari ayat atau hadis'], ['← →', 'Halaman sebelumnya dan berikutnya'], ['Esc', 'Kembali'], ['?', 'Buka daftar ini']];
export const daftarPintasan = () => `<dl class="pintasan">${PINTASAN.map(([k, t]) => `<div><dt><kbd>${k}</kbd></dt><dd>${t}</dd></div>`).join('')}</dl>`;
function bukaDaftar() {
  let d = document.querySelector('dialog.papan'); if (d?.open) return d.close();
  if (!d) { d = document.createElement('dialog'); d.className = 'papan'; d.setAttribute('aria-label', 'Pintasan papan ketik'); d.innerHTML = `<h2>Pintasan papan ketik</h2>${daftarPintasan()}<button type="button" class="btn">Tutup</button>`; d.querySelector('button').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); }; document.body.append(d); }
  d.showModal();
}
const tampak = e => e && !e.disabled && e.getClientRects().length > 0;
const klik = e => { if (!tampak(e)) return false; e.click(); return true; };
export function mulaiPapan() {
  // nomor pilihan hanya ditulis di alat yang memakai tetikus, karena di HP tidak ada tombol angkanya
  document.documentElement.classList.toggle('ada-tetikus', matchMedia('(hover:hover) and (pointer:fine)').matches);
  addEventListener('keydown', e => {
    if (S.set.pintasan === false || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.repeat) return;
    const t = e.target, k = e.key;
    if (t.closest?.('input,select,textarea,[contenteditable],iframe,dialog')) return;
    const tombol = t.closest?.('button,a,summary') && t !== document.body;
    let ya = false;
    if (k === ' ') { if (tombol && !t.closest('.opsi')) return; ya = klik($('[data-aksi=putar]')) || klik($('[data-aksi=dengar]')); }
    else if (/^[1-4]$/.test(k)) ya = klik($$('.opsi button')[k - 1]) || klik($$('.nilai-ingat button')[k - 1]) || klik($$('.pilih-huruf button')[k - 1]);
    else if (k === 'Enter') { if (tombol) return; ya = klik($('.balasan .btn')) || klik($('main .aksi .btn')) || klik($('.panggung .aksi .btn')); }
    else if (k === 'r' || k === 'R') ya = klik($('[data-aksi=putar]'));
    else if (k === '/') { const i = $('input[type=search]'); if (i) { i.focus(); i.select?.(); } else location.hash = /^#(hadits|hadis)/.test(location.hash) ? '#hadis-jelajah' : '#cari'; ya = true; }
    else if (k === 'ArrowLeft') ya = klik($('.pindah a:first-child') || $('.panah-hadis a[aria-label*=sebelum]'));
    else if (k === 'ArrowRight') ya = klik($('.pindah a:last-child') || $('.panah-hadis a[aria-label*=berikut]'));
    else if (k === 'Escape') { const i = $('main input[type=search], .kolom-cari input'); if (i) { i.focus(); ya = true; } else ya = klik($('.bilah a')); }
    else if (k === '?') { bukaDaftar(); ya = true; }
    if (ya) e.preventDefault();
  });
}
export function aturPintasan(nyala) { S.set.pintasan = nyala; simpan(); }
