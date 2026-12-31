// Radio Online: daftar radio sunnah dan pemutarnya. Radionya tetap berbunyi saat Anda membuka halaman lain.
import { app, $, $$, S, simpan, ik, esc, koma, kepala, pasangAksi } from './alat.js';
import { gambar } from './gambar.js';
import { ikonRadio } from './radio-ikon.js';
import { RADIO } from '../data/radio.js';
import { RA, putar, hentikan, geser, bunyi, cari, aturVolume, volume, aturTidur, ambilJudul } from './radio-mesin.js';

const F = 'radio'; export const NAMA_RADIO = 'Radio Online', JUMLAH_RADIO = RADIO.length;
const fav = () => Array.isArray(S.radio.fav) ? S.radio.fav.filter(x => typeof x === 'string' && cari(x)) : [], kini = () => RA.st || cari(S.radio.akhir) && cari(S.radio.akhir).j !== 'luar' && cari(S.radio.akhir) || RADIO[0];
const HENTI = '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.500" fill="currentColor"/></svg>', SEBELUM = '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6v12M18.500 6.500v11L9 12z" fill="currentColor" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>', SESUDAH = '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6v12M5.500 6.500v11L15 12z" fill="currentColor" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const bintang = ya => `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z" fill="${ya ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/></svg>`;
const ekual = '<span class="ekual" aria-hidden="true"><i></i><i></i><i></i><i></i></span>', putarKecil = '<span class="putaran-r" aria-hidden="true"></span>';
const kbpsDari = r => S.radio.ukur?.[r.id] || r.b || 0;
export function mutu(i) { const e = i.kbps * (/AAC|Opus/.test(i.jenis) ? 1.5 : 1); return e >= 150 ? [4, 'Sangat jernih'] : e >= 85 ? [3, 'Jernih'] : e >= 56 ? [2, 'Cukup jernih'] : [1, 'Sederhana, hemat kuota']; }
const KEADAAN = { diam: 'Siap diputar', sambung: 'Menyambung...', main: 'Sedang mengudara', tahan: 'Menunggu internet...', gagal: 'Belum tersambung' };
const tempatR = r => [r.k, r.f].filter(Boolean).join(', ');

/* ---------- bagian yang berubah ---------- */
function isiKini() {
  const r = kini(), J = RA.judul[r.id]; return `${ikonRadio(r, 96)}<div><p class="keadaan-r k-${RA.st ? RA.keadaan : 'diam'}"><i aria-hidden="true"></i>${KEADAAN[RA.st ? RA.keadaan : 'diam']}</p><h2>${r.n}</h2><p class="tempat-r">${tempatR(r)}</p></div>${r.ar ? `<p class="arab-r" lang="ar" dir="rtl">${r.ar}</p>` : ''}${J ? `<p class="tayang-r">${J.live ? '<b>Kajian langsung</b> ' : ''}${esc(J.t)}</p>` : ''}`;
}
function isiAngka() {
  const i = RA.info, main = bunyi() && RA.st; if (RA.keadaan === 'gagal' || RA.pesan) return `<p class="pesan-r">${RA.pesan}</p>`;
  if (!main) { const r = kini(), b = kbpsDari(r); return `<p class="ajak-r">${b ? `Siaran ${r.c} sekitar <b>${b} kbps</b>. ` : ''}Ketuk putar, atau pilih radio lain di daftar.</p>`; }
  const m = i && mutu(i), mb = i && i.kbps * .45;
  return `<dl class="angka-r"><div class="besar-r"><dt>Kecepatan</dt><dd>${i ? `<b>${i.kbps}</b> kbps` : '<b class="kosong-r">...</b>'}</dd></div><div><dt>Format</dt><dd>${i ? i.jenis : '...'}</dd></div><div><dt>Suara</dt><dd>${i ? `${i.hz ? `${koma(i.hz / 1000, i.hz % 1000 ? 1 : 0)} kHz` : 'Digital'}` : '...'}<small>${i ? i.mono ? 'mono' : 'stereo' : ''}</small></dd></div><div><dt>Menyala dalam</dt><dd>${RA.masuk ? `${koma(Math.max(.1, RA.masuk))} detik` : '...'}</dd></div></dl>
    ${m ? `<p class="mutu-r"><span class="sinyal s${m[0]}" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>${m[1]}</b><span>${i.ubah ? 'Kecepatannya naik turun. ' : ''}Sekitar ${mb < 10 ? koma(mb) : Math.round(mb)} MB per jam</span></p>` : ''}`;
}
function barisR(r) {
  const J = RA.judul[r.id], b = kbpsDari(r), luar = r.j === 'luar', suka = fav().includes(r.id);
  const isi = `${ikonRadio(r, 68)}<span class="nama"><b>${r.n}</b><small>${tempatR(r)}</small><em class="acara-r">${J ? `${J.live ? '<i>Langsung</i>' : ''}${esc(J.t)}` : ''}</em></span><span class="kanan-r">${luar ? ik('buka', 22) : `${ekual}${putarKecil}<span class="kb-r">${b ? `<b>${b}</b> kbps` : r.c}</span>`}</span>`;
  return `<li class="radio-r" data-r="${r.id}">${luar ? `<a class="pilih-r" href="${r.s}" target="_blank" rel="noopener">${isi}</a>` : `<button type="button" class="pilih-r" data-aksi="pilih" data-id="${r.id}">${isi}</button><button type="button" class="suka-r" data-aksi="suka" data-id="${r.id}" aria-pressed="${suka}" aria-label="${suka ? 'Hapus dari' : 'Masukkan ke'} favorit: ${r.n}">${bintang(suka)}</button>`}</li>`;
}
const PILAH = [['semua', 'Semua'], ['suka', 'Favorit'], ['id', 'Indonesia'], ['sa', 'Arab']];
let pilah = 'semua';
function daftarR() {
  const f = fav(), bag = (j, L, k = '') => L.length ? `<section class="kel-r"><h2>${j}</h2>${k ? `<p>${k}</p>` : ''}<ul>${L.map(barisR).join('')}</ul></section>` : '', L = RADIO.filter(r => r.j !== 'luar'), X = RADIO.filter(r => r.j === 'luar');
  if (pilah === 'suka') return f.length ? bag('Favorit Anda', f.map(cari)) : '<p class="kosong-suka">Belum ada favorit. Ketuk bintang di samping nama radio, lalu radionya muncul di sini dan di urutan paling atas.</p>';
  const atas = pilah === 'semua' ? f : [], id = L.filter(r => r.w === 'id' && !atas.includes(r.id)), sa = L.filter(r => r.w === 'sa' && !atas.includes(r.id)); // yang favorit pindah ke atas, tidak ditulis dua kali
  return (pilah === 'semua' && f.length ? bag('Favorit Anda', f.map(cari)) : '') + (pilah !== 'sa' ? bag('Indonesia', id) : '') + (pilah !== 'id' ? bag('Arab Saudi dan Teluk', sa) : '') + (pilah !== 'sa' ? bag('Dengarkan di situsnya', X, 'Siarannya belum memakai sambungan aman, jadi belum bisa diputar di dalam aplikasi ini.') : '');
}
const ganti = (e, h) => { if (e && e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } };
function tandaiDaftar() { const id = bunyi() ? RA.st.id : '', k = RA.keadaan; $$('.radio-r').forEach(l => { const y = l.dataset.r === id; l.classList.toggle('kini', y); l.classList.toggle('muat', y && k !== 'main'); l.querySelector('.pilih-r').toggleAttribute('aria-current', y); const J = RA.judul[l.dataset.r]; ganti(l.querySelector('.acara-r'), J ? `${J.live ? '<i>Langsung</i>' : ''}${esc(J.t)}` : ''); const b = kbpsDari(cari(l.dataset.r)), e = l.querySelector('.kb-r'); if (e && b) ganti(e, `<b>${b}</b> kbps`); }); }
let hentianDial = '';
function segarkan() {
  gambarApung(); if (document.body.dataset.halaman !== 'radio' || !$('.kini-r')) return; const r = kini(), b = bunyi();
  ganti($('.kini-r'), isiKini()); ganti($('.angka-tempat'), isiAngka()); $('.kepala-rad').classList.toggle('mengudara', RA.keadaan === 'main'); const p = $('.putar-r'); ganti(p, b ? HENTI : ik('putar', 40)); p.setAttribute('aria-label', b ? `Hentikan ${r.n}` : `Putar ${r.n}`); p.classList.toggle('muat', b && RA.keadaan !== 'main');
  const s = $('.suka-kini'), y = fav().includes(r.id); s.setAttribute('aria-pressed', y); ganti(s, `${bintang(y)}<span>Favorit</span>`); s.dataset.id = r.id; const h = $('.hemat-r'); h.hidden = !r.hemat; h.setAttribute('aria-pressed', !!S.radio.hemat);
  const w = $('.situs-r'), dalam = r.s.startsWith('#'); w.href = r.s; dalam ? w.removeAttribute('target') : w.setAttribute('target', '_blank'); ganti(w, `${ik('buka', 22)}<span>${dalam ? 'Tonton' : 'Situs resmi'}</span>`);
  const t = $('#tidur'); if (t && !RA.sampai && t.value !== '0') t.value = '0'; tulisTidur(); $$('.dial-r button').forEach(d => d.setAttribute('aria-pressed', d.dataset.id === r.id));
  if (hentianDial !== r.id) { const d = $('.dial-r'), e = $(`.dial-r [data-id="${r.id}"]`); d.scrollTo({ left: e.offsetLeft + e.offsetWidth / 2 - d.clientWidth / 2, behavior: hentianDial && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'instant' }); hentianDial = r.id; } tandaiDaftar();
}
const tulisTidur = () => { const e = $('.sisa-tidur'); if (e) { const m = Math.ceil((RA.sampai - Date.now()) / 6e4), t = RA.sampai ? `Berhenti ${m} menit lagi` : 'Pengatur waktu'; if (e.textContent !== t) e.textContent = t; } };

export function layarRadio() {
  hentianDial = ''; const D = RADIO.filter(r => r.j !== 'luar'), bisaVolume = !/iPad|iPhone|iPod/.test(navigator.userAgent);
  app.innerHTML = `<header class="panggung f-${F} kepala-rad"><div class="wadah"><div class="kepala">${kepala(NAMA_RADIO, { balik: '#utilitas' })}</div>
    <div class="kaca-r"><div class="dial-r" role="group" aria-label="Putaran radio">${D.map(r => `<button type="button" data-aksi="pilih" data-id="${r.id}"><span>${r.n.replace(/^Radio /, '')}</span></button>`).join('')}</div><i class="jarum-r" aria-hidden="true"></i></div>
    <div class="kini-r" aria-live="polite"></div><div class="angka-tempat"></div>
    <div class="kendali-r"><button type="button" data-aksi="mundur" aria-label="Radio sebelumnya">${SEBELUM}</button><button type="button" class="putar-r" data-aksi="putar"></button><button type="button" data-aksi="maju" aria-label="Radio berikutnya">${SESUDAH}</button></div>
    ${bisaVolume ? `<label class="volume-r">${ik('suara', 24)}<span class="tersembunyi">Volume</span><input type="range" min="0" max="100" step="5" value="${Math.round(volume() * 100)}"></label>` : ''}
    <div class="alat-r"><button type="button" class="suka-kini" data-aksi="suka"></button><label class="tidur-r">${ik('jam', 22)}<span class="sisa-tidur">Pengatur waktu</span><select id="tidur" aria-label="Pengatur waktu tidur">${[[0, 'Mati'], [15, '15 menit'], [30, '30 menit'], [45, '45 menit'], [60, '1 jam'], [90, '1,5 jam']].map(([m, t]) => `<option value="${m}">${t}</option>`).join('')}</select></label><button type="button" class="hemat-r" data-aksi="hemat"><b>32</b><span>Hemat kuota</span></button><a class="situs-r" rel="noopener" href="#radio"></a></div></div></header>
  <main class="wadah tumpuk daftar-rad"><div class="ruas pilah-r" role="group" aria-label="Pilih daftar">${PILAH.map(([k, t]) => `<button type="button" data-aksi="pilah" data-k="${k}" aria-pressed="${k === pilah}">${t}</button>`).join('')}</div><div class="isi-rad">${daftarR()}</div>
    <p class="ingat">Siaran milik tiap radio dan diputar langsung dari servernya, tanpa direkam. Nama acara dibaca dari server radionya, jadi bisa kosong atau terlambat. Gambar di daftar dibuat untuk aplikasi ini, bukan logo resminya. Untuk hukum agama, tetap tanyakan kepada ustadz.</p></main>`;
  pasangAksi({
    pilih(el) { const id = el.dataset.id; if (bunyi() && RA.st.id === id && el.closest('.radio-r')) return hentikan(); putar(id); }, putar() { bunyi() ? hentikan() : putar(kini().id); }, mundur: () => geser(-1), maju: () => geser(1),
    suka(el) { const id = el.dataset.id, f = fav(); S.radio.fav = f.includes(id) ? f.filter(x => x !== id) : [...f, id]; simpan(); const Y = scrollY, dalam = el.classList.contains('suka-r'); $('.isi-rad').innerHTML = daftarR(); segarkan(); scrollTo(0, Y); if (dalam) $(`.suka-r[data-id="${id}"]`)?.focus({ preventScroll: true }); },
    hemat() { S.radio.hemat = !S.radio.hemat; simpan(); if (bunyi() && RA.st.hemat) putar(RA.st.id); else segarkan(); }, pilah(el) { pilah = el.dataset.k; $$('.pilah-r button').forEach(x => x.setAttribute('aria-pressed', x === el)); $('.isi-rad').innerHTML = daftarR(); tandaiDaftar(); }
  });
  $('#tidur').value = '0'; $('#tidur').addEventListener('change', e => aturTidur(+e.target.value)); $('.volume-r input')?.addEventListener('input', e => aturVolume(+e.target.value / 100));
  new IntersectionObserver((E, o) => { if (!E[0].target.isConnected) return o.disconnect(); lihatKendali = E[0].isIntersecting; gambarApung(); }).observe($('.putar-r')); lihatKendali = true; segarkan(); ambilJudul(true);
}

/* ---------- pemutar kecil yang ikut ke semua halaman ---------- */
let apung = null, lihatKendali = true;
function gambarApung() {
  const h = document.body.dataset.halaman, tampil = !!RA.st && (bunyi() || RA.keadaan === 'gagal') && !(h === 'radio' && lihatKendali);
  if (!apung) { if (!tampil) return; apung = document.createElement('aside'); apung.className = `radio-apung f-${F}`; apung.setAttribute('aria-label', 'Radio yang sedang diputar'); document.body.append(apung); apung.addEventListener('click', e => { const a = e.target.closest('[data-r]')?.dataset.r; if (a === 'henti') bunyi() ? hentikan() : putar(RA.st.id); else if (a === 'maju') geser(1); }); }
  apung.hidden = !tampil; document.body.classList.toggle('ada-radio', tampil); if (!tampil) return; const r = RA.st, k = RA.keadaan, J = RA.judul[r.id];
  ganti(apung, `<a href="#radio" class="ke-radio">${ikonRadio(r, 46)}<span class="nama"><b>${r.n}</b><small>${k === 'main' ? J ? esc(J.t) : `${r.k}${RA.info ? `, ${RA.info.kbps} kbps` : ''}` : KEADAAN[k]}</small></span></a><button type="button" data-r="henti" aria-label="${bunyi() ? 'Hentikan radio' : 'Putar lagi'}">${bunyi() ? HENTI : ik('putar', 30)}</button><button type="button" data-r="maju" aria-label="Radio berikutnya">${SESUDAH}</button>`);
}
addEventListener('radio', segarkan); addEventListener('hashchange', () => { lihatKendali = location.hash === '#radio'; gambarApung(); });
setInterval(() => { if (bunyi() || document.body.dataset.halaman === 'radio') ambilJudul(); if (RA.sampai) tulisTidur(); }, 30000);
export const radioKini = () => bunyi() ? RA.st : null;
export const kartuRadio = () => { const r = kini(); return { nama: bunyi() ? `${r.n} sedang diputar` : `${JUMLAH_RADIO} radio sunnah`, ket: 'Indonesia, Arab Saudi, dan Teluk, 24 jam' }; };
