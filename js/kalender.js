// Kalender Hijriah: acuan Umm al-Qura, dengan hari puasa dan hari penting yang ada dalilnya
import { app, $, S, simpan, ik, kepala, pasangAksi } from './alat.js';
import { zona, jadwal, jamDi } from './langit.js';
import { gambar } from './gambar.js';
import { kalender, nomorDi, dariNomor, tandaHari, adaUmmAlQura, URUT_AWAL, URUT_AKHIR, nomorHari } from './hisab.js';
import { BULAN_H, BULAN_AR, HARI, TANDA, JENIS, PER_BULAN, RUJUKAN, DILEWATI } from '../data/kalender.js';

const F = 'utilitas', BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const T = (u, t) => `<a class="tautan" href="${u}" target="_blank" rel="noopener">${t}</a>`;
const setelan = () => { const u = S.utilitas, k = {}; for (const x in u.koreksi || {}) if (/^1[45]\d\d-\d{1,2}$/.test(x) && Math.abs(u.koreksi[x]) === 1) k[x] = u.koreksi[x]; return { acuan: u.acuan === 'indonesia' ? 'indonesia' : 'saudi', koreksi: k }; };
export const kalenderKini = () => { const s = setelan(); return kalender(s.acuan, s.koreksi); };
export const nomorIni = () => nomorDi(Date.now(), zona());
export const masehi = (n, hari = true, tahun = true) => { const t = dariNomor(n); return `${hari ? HARI[t.hari] + ', ' : ''}${t.d} ${BLN[t.m - 1]}${tahun ? ` ${t.y}` : ''}`; };
export const tulisH = h => `${h.d} ${BULAN_H[h.m - 1]} ${h.y}`;
const PUASA = ['wajib', 'khusus', 'putih', 'pekan'], jenisHari = L => L.map(k => TANDA[k].k), siangHari = n => n * 864e5 + 36e6;
export const bolehPuasa = L => jenisHari(L).some(j => PUASA.includes(j));
export function puasaBerikut(dari = nomorIni(), K = kalenderKini()) { for (let n = dari; n < dari + 40; n++) { const L = tandaHari(n, K); if (bolehPuasa(L)) return { n, L, nama: TANDA[L.find(k => PUASA.includes(TANDA[k].k))].j }; } return null; }
export const dekatHari = b => b === 0 ? 'hari ini' : b === 1 ? 'besok' : b === 2 ? 'lusa' : `${b} hari lagi`;
// sesudah magrib, tanggal Hijriah sudah berganti
export function sesudahMagrib() { const j = jadwal(); return !!j && Date.now() >= j.magrib && nomorDi(j.magrib, zona()) === nomorIni(); }

// bulan di langit menurut umur bulan Hijriah. Sabit muda terang di kanan, seperti terlihat dari belahan utara.
export function bulanLangit(d, u = 120, kelas = '') {
  const s = (d - .3) / 29.53, f = (1 - Math.cos(2 * Math.PI * s)) / 2, x = Math.abs(1 - 2 * f) * 46, muda = s < .5;
  return `<svg class="bulan-u ${kelas}" width="${u}" height="${u}" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="57" fill="#FFE9B0" opacity="${(.05 + f * .13).toFixed(2)}"/><circle cx="60" cy="60" r="46" fill="#2A4A63"/><g transform="translate(60 60) scale(${muda ? 1 : -1} 1)"><path d="M0-46a46 46 0 0 1 0 92a${x.toFixed(1)} 46 0 0 ${f < .5 ? 0 : 1} 0-92z" fill="#FFF0C9"/></g><g fill="#0D2638" opacity=".09"><circle cx="46" cy="44" r="11"/><circle cx="70" cy="72" r="14"/><circle cx="74" cy="40" r="6"/><circle cx="40" cy="74" r="7"/></g></svg>`;
}
// bentuk tanda berbeda-beda, supaya tetap terbaca tanpa membedakan warna
const BENTUK = { pekan: '<circle cx="8" cy="8" r="4.500" fill="currentColor"/>', putih: '<circle cx="8" cy="8" r="4.700" fill="none" stroke="currentColor" stroke-width="2.600"/>', khusus: '<path d="m8 1.500 2 4.300 4.700.6-3.500 3.200.9 4.700L8 12l-4.100 2.300.9-4.700L1.300 6.400 6 5.800z" fill="currentColor"/>', wajib: '<path d="M2.500 8.500 6.300 12.200 13.500 4.500" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>', larang: '<path d="m3.500 3.500 9 9m0-9-9 9" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/>', malam: '<path d="M12.500 10A5.500 5.500 0 1 1 6.500 2.500 4.600 4.600 0 0 0 12.500 10z" fill="currentColor"/>', amal: '<path d="M8 14S2 10.200 2 6.200A3.100 3.100 0 0 1 8 5a3.100 3.100 0 0 1 6 1.200C14 10.200 8 14 8 14z" fill="currentColor"/>' };
BENTUK.hindari = BENTUK.larang; const tandaK = (j, u = 16) => `<svg class="tk tk-${j}" width="${u}" height="${u}" viewBox="0 0 16 16" aria-hidden="true">${BENTUK[j]}</svg>`;

let lihat = null, pilih = null; // bulan yang tampil dan hari yang dipilih
const nilaiPuasa = (n, L) => { const j = jadwal(siangHari(n)); return j && bolehPuasa(L) ? `<p class="jam-puasa"><span><small>Subuh</small><b>${jamDi(j.subuh)}</b></span><i aria-hidden="true"></i><span><small>Berbuka</small><b>${jamDi(j.magrib)}</b></span></p>` : ''; };
const malamKe = (k, d) => k === 'ganjil' || k === 'sepuluh' ? `Malam ke-${d} dimulai saat magrib sehari sebelumnya. Hidupkan malamnya dengan salat, Al-Qur'an, dan doa.${k === 'ganjil' ? ' Lailatulqadar dicari di malam-malam ganjil, tanpa memastikan salah satunya.' : ''}` : '';
function rincian(n, K) {
  const h = K.hijri(n), L = tandaHari(n, K), kini = nomorIni(), b = n - kini, hari = dariNomor(n).hari, lain = kalender(setelan().acuan === 'saudi' ? 'indonesia' : 'saudi').hijri(n), beda = lain.d !== h.d || lain.m !== h.m;
  const isi = L.map(k => { const t = TANDA[k], tambahan = hari === 6 && ['arafah', 'asyura'].includes(k) ? RUJUKAN.sabtu : null;
    return `<li class="tanda-h th-${t.k}"><span class="cap-u">${tandaK(t.k, 22)}</span><div><h3>${t.j}</h3><small class="jenis-h">${JENIS[t.k][0]}</small><p>${t.t || malamKe(k, h.d)}</p><p class="dalil-h">${t.d}${t.r ? `. ${T(RUJUKAN[t.r][1], RUJUKAN[t.r][0])}` : ''}${tambahan ? `. Boleh dipuasai walaupun jatuh di hari Sabtu: ${T(tambahan[1], tambahan[0].split(': ')[1])}` : ''}</p></div></li>`; }).join('');
  return `<header class="hari-h">${bulanLangit(h.d, 74)}<div><h2 tabindex="-1">${tulisH(h)}</h2><p>${masehi(n)}${Math.abs(b) < 1000 ? `, ${b >= 0 ? dekatHari(b) : b === -1 ? 'kemarin' : `${-b} hari yang lalu`}` : ''}</p>${beda ? `<p class="beda-h">Menurut ${setelan().acuan === 'saudi' ? 'kalender Kemenag Indonesia' : 'Umm al-Qura, Arab Saudi'}: ${tulisH(lain)}</p>` : ''}</div></header>
    ${nilaiPuasa(n, L)}${isi ? `<ul class="daftar-h">${isi}</ul>` : '<p class="kosong-h">Tidak ada puasa atau amalan khusus yang ditetapkan pada tanggal ini. Amal saleh harian tetap berjalan seperti biasa.</p>'}`;
}
const UTAMA_H = [[1, 9, 'Tasu\'a', 'tasua'], [1, 10, 'Asyura', 'asyura'], [8, 1, 'Bulan Syakban', 'pekan'], [9, 1, 'Awal Ramadan', 'ramadan'], [9, 21, 'Sepuluh malam terakhir', 'ganjil'], [10, 1, 'Idul Fitri', 'fitri'], [10, 2, 'Enam hari Syawal dimulai', 'arafah'], [12, 1, 'Sepuluh hari Zulhijah', 'zulhijah'], [12, 9, 'Puasa Arafah', 'arafah'], [12, 10, 'Idul Adha', 'adha'], [12, 11, 'Hari Tasyrik', 'tasyrik']];
function mendatang(K, banyak = 11) {
  const kini = nomorIni(), h = K.hijri(kini), L = []; for (let y = h.y; y <= h.y + 1; y++) for (const [m, d, nama, k] of UTAMA_H) { const n = K.awal(K.urut(y, m)) + d - 1; if (n >= kini) L.push({ n, y, m, d, nama, k }); }
  return L.sort((a, b) => a.n - b.n).slice(0, banyak);
}
export const mendatangRingkas = () => adaUmmAlQura ? mendatang(kalenderKini(), 1)[0] : null;
function kisi(K) {
  const { y, m } = K.dariUrut(lihat), a = K.awal(lihat), p = K.panjang(lihat), kosong = dariNomor(a).hari, kini = nomorIni();
  return `<div class="nama-hari" aria-hidden="true">${HARI.map((x, i) => `<span class="${i === 5 ? 'jumat' : ''}">${x.slice(0, 3)}</span>`).join('')}</div><div class="kisi-h" style="--mulai:${kosong + 1}">${Array.from({ length: p }, (_, i) => {
    const n = a + i, L = tandaHari(n, K), J = [...new Set(jenisHari(L))].filter(j => j !== 'amal'), t = dariNomor(n);
    return `<button type="button" data-aksi="hari" data-n="${n}" class="sel-h ${J[0] ? `sh-${J[0]}` : ''} ${n === kini ? 'kini' : ''}" aria-pressed="${n === pilih}" aria-label="${i + 1} ${BULAN_H[m - 1]}, ${masehi(n)}${L.length ? '. ' + L.map(k => TANDA[k].j).join(', ') : ''}${n === kini ? '. Hari ini' : ''}"><b>${i + 1}</b><small>${t.d}${t.d === 1 || !i ? ` ${BLN[t.m - 1].slice(0, 3)}` : ''}</small><span class="cap-kecil">${J.slice(0, 3).map(j => tandaK(j, 11)).join('')}</span></button>`; }).join('')}</div>`;
}
const legenda = '<ul class="legenda-h">' + ['pekan', 'putih', 'khusus', 'wajib', 'malam', 'larang'].map(j => `<li class="sh-${j}">${tandaK(j, 16)}<span>${JENIS[j][0]}</span></li>`).join('') + '</ul>';
const judulMasehi = (a, z) => { const p = dariNomor(a), q = dariNomor(z); return `${BLN[p.m - 1]}${p.y !== q.y ? ` ${p.y}` : ''}${p.m !== q.m ? ` sampai ${BLN[q.m - 1]}` : ''} ${q.y}`; };

export function layarKalender(a) {
  if (!adaUmmAlQura) { app.innerHTML = `<header class="panggung f-${F}"><div class="wadah">${kepala('Kalender Hijriah', { balik: '#utilitas' })}</div></header><main class="wadah isi"><p>Browser ini belum memuat kalender Umm al-Qura. Perbarui browsernya, lalu buka lagi halaman ini.</p></main>`; pasangAksi({}); return; }
  if (a === 'dasar') return layarDasar();
  const K = kalenderKini(), kini = nomorIni(); if (pilih === null || !a) { pilih = kini; lihat = K.hijri(kini).u; }
  gambarKalender();
}
function gambarKalender() {
  const K = kalenderKini(), s = setelan(), kini = nomorIni(), hk = K.hijri(kini), { y, m } = K.dariUrut(lihat), aw = K.awal(lihat), pj = K.panjang(lihat), P = PER_BULAN[m], pb = puasaBerikut(kini, K), malam = sesudahMagrib(), km = `${y}-${m}`, geser = s.koreksi[km] || 0;
  const besok = K.hijri(kini + 1), M = mendatang(K), Klain = kalender(s.acuan === 'saudi' ? 'indonesia' : 'saudi');
  app.innerHTML = `<header class="panggung f-${F} kepala-kal"><div class="wadah"><div class="kepala">${kepala('Kalender Hijriah', { balik: '#utilitas' })}</div>
    <div class="hari-ini-h">${bulanLangit(malam ? besok.d : hk.d, 150)}<div><p class="kecil-h">${malam ? 'Malam ini sudah masuk' : 'Hari ini'}</p><p class="besar-h">${(malam ? besok : hk).d} ${BULAN_H[(malam ? besok : hk).m - 1]}</p><p class="tahun-h"><span lang="ar" dir="rtl">${BULAN_AR[(malam ? besok : hk).m - 1]}</span> ${(malam ? besok : hk).y} H</p><p class="masehi-h">${masehi(kini)}</p></div></div>
    ${pb ? `<button type="button" class="puasa-kini" data-aksi="ke" data-n="${pb.n}">${tandaK(TANDA[pb.L.find(k => PUASA.includes(TANDA[k].k))].k, 24)}<span class="nama"><small>Puasa berikutnya</small><b>${pb.nama}, ${dekatHari(pb.n - kini)}</b><small>${masehi(pb.n, true, false)}</small></span>${ik('lanjut', 22)}</button>` : ''}</div></header>
  <main class="wadah kal-u"><section class="bulan-h" aria-label="Kalender bulan"><div class="ganti-h"><button type="button" data-aksi="geser" data-i="-1" aria-label="Bulan sebelumnya" ${lihat <= URUT_AWAL ? 'disabled' : ''}>${ik('kembali')}</button><div><h2 aria-live="polite">${BULAN_H[m - 1]} ${y}</h2><p>${judulMasehi(aw, aw + pj - 1)}</p></div><button type="button" data-aksi="geser" data-i="1" aria-label="Bulan berikutnya" ${lihat >= URUT_AKHIR - 1 ? 'disabled' : ''}>${ik('lanjut')}</button></div>
      ${kisi(K)}${legenda}${P ? `<p class="pesan-bulan">${P[0]} <small>${P[1]}${P[2] ? `. ${T(RUJUKAN[P[2]][1], RUJUKAN[P[2]][0])}` : ''}</small></p>` : ''}
      ${lihat !== hk.u ? '<div class="aksi"><button type="button" class="btn kedua" data-aksi="kini">Kembali ke hari ini</button></div>' : ''}</section>
    <section class="rinci-h" aria-live="polite">${rincian(pilih, K)}</section>
    <section class="datang-h"><h2>Hari penting berikutnya</h2><ul>${M.map(x => { const n2 = Klain.awal(Klain.urut(x.y, x.m)) + x.d - 1; return `<li><button type="button" data-aksi="ke" data-n="${x.n}" class="th-${TANDA[x.k]?.k || 'pekan'}"><span class="cap-u">${tandaK(TANDA[x.k]?.k || 'pekan', 20)}</span><span class="nama"><b>${x.nama}</b><small>${x.d} ${BULAN_H[x.m - 1]} ${x.y}, ${masehi(x.n)}</small>${n2 !== x.n ? `<small class="beda-h">${s.acuan === 'saudi' ? 'Indonesia, kalender Kemenag' : 'Umm al-Qura'}: ${masehi(n2)}</small>` : ''}</span><span class="lagi-h">${x.n === kini ? 'Hari ini' : `<b>${x.n - kini}</b> hari`}</span></button></li>`; }).join('')}</ul></section>
    <section class="acuan-h"><h2>Acuan tanggal</h2><div class="ruas" role="group" aria-label="Acuan tanggal"><button type="button" data-aksi="acuan" data-a="saudi" aria-pressed="${s.acuan === 'saudi'}">Umm al-Qura, Saudi</button><button type="button" data-aksi="acuan" data-a="indonesia" aria-pressed="${s.acuan === 'indonesia'}">Indonesia, Kemenag</button></div>
      <p>${s.acuan === 'saudi' ? 'Kalender resmi Arab Saudi, dipakai sebagai acuan internasional.' : 'Kalender Hijriah Indonesia 2027. Di luar Januari sampai Desember 2027, tanggalnya kembali memakai Umm al-Qura.'}</p>
      <p class="penting-h"><b>Untuk Ramadan, Idul Fitri, Arafah, dan Idul Adha, ikuti penetapan di negeri tempat Anda tinggal.</b> Di Indonesia lewat sidang isbat Kementerian Agama. ${T(RUJUKAN.negeri[1], 'Fatwa Syaikh Ibnu Utsaimin')}</p>
      <h3>Awal ${BULAN_H[m - 1]} ${y} di negeri saya</h3><div class="ruas tiga" role="group" aria-label="Awal ${BULAN_H[m - 1]} di negeri saya">${[[-1, 'Sehari lebih awal'], [0, 'Sesuai kalender'], [1, 'Sehari sesudahnya']].map(([g, t]) => `<button type="button" data-aksi="koreksi" data-g="${g}" aria-pressed="${geser === g}" ${g && geser !== g && !K.bisaGeser(lihat, g) ? 'disabled' : ''}>${t}</button>`).join('')}</div>${[-1, 1].some(g => geser !== g && !K.bisaGeser(lihat, g)) ? '<small class="kecil-abu">Pilihan yang redup akan membuat bulan sebelumnya 28 atau 31 hari, jadi tidak mungkin.</small>' : ''}</section>
    <section class="ingat-h"><h2>Pengingat di kalender HP</h2><p>Berkasnya berisi jadwal 12 bulan ke depan, dengan pengingat pukul 18.00 sehari sebelumnya. Buka berkasnya, lalu pilih kalender Anda.</p><div class="centang-h">${[['khusus', 'Arafah, Asyura, Ramadan, dan hari raya', true], ['putih', 'Puasa tengah bulan', true], ['pekan', 'Puasa Senin dan Kamis', false]].map(([v, t, c]) => `<label><input type="checkbox" value="${v}" ${c ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div><div class="aksi"><button type="button" class="btn" data-aksi="ics">Buat berkas pengingat</button></div><p class="kabar-ics" role="status"></p></section>
    <section class="ubah-h"><h2>Ubah tanggal</h2><label>Dari tanggal Masehi<input type="date" id="dari-masehi" min="1980-01-01" max="2076-12-31" value="${(t => `${t.y}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`)(dariNomor(pilih))}"></label>
      <fieldset><legend>Dari tanggal Hijriah</legend>${(h => `<select id="h-d" aria-label="Tanggal">${Array.from({ length: 30 }, (_, i) => `<option ${i + 1 === h.d ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><select id="h-m" aria-label="Bulan">${BULAN_H.map((b, i) => `<option value="${i + 1}" ${i + 1 === h.m ? 'selected' : ''}>${b}</option>`).join('')}</select><input id="h-y" type="number" inputmode="numeric" min="1400" max="1499" value="${h.y}" aria-label="Tahun Hijriah">`)(K.hijri(pilih))}<button type="button" class="btn kedua" data-aksi="ubah">Tampilkan</button></fieldset><p class="kabar-ubah" role="status"></p></section>
    <section class="rak"><h2>Supaya tepat</h2><ul><li><a href="#kalender-dasar">${gambar('sumber', F)}<span class="nama"><b>Dasar dan yang tidak dipasang</b><small>Cara menghitung, rujukan, dan hari yang tidak ada dalilnya</small></span>${ik('lanjut', 20)}</a></li></ul></section></main>`;
  const pilihHari = (n, gulung) => { const K = kalenderKini(); pilih = n; lihat = Math.max(URUT_AWAL, Math.min(URUT_AKHIR - 1, K.hijri(n).u)); const y = scrollY; gambarKalender(); scrollTo(0, y); if (gulung) $('.bulan-h').scrollIntoView({ block: 'start' }); };
  $('#dari-masehi').addEventListener('change', e => { const [y, m, d] = e.target.value.split('-').map(Number); if (y >= 1980 && y <= 2076) pilihHari(nomorHari(y, m, d), true); });
  pasangAksi({
    hari(el) { const n = +el.dataset.n; pilih = n; app.querySelectorAll('.sel-h').forEach(x => x.setAttribute('aria-pressed', x === el)); const r = $('.rinci-h'); r.innerHTML = rincian(n, kalenderKini()); if (innerWidth < 900 && r.getBoundingClientRect().top > innerHeight - 160) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
    ke(el) { pilihHari(+el.dataset.n, true); $(`.sel-h[data-n="${pilih}"]`)?.focus({ preventScroll: true }); }, kini() { pilihHari(nomorIni()); },
    geser(el) { const i = +el.dataset.i, Y = scrollY; lihat += i; gambarKalender(); scrollTo(0, Y); $(`[data-aksi=geser][data-i="${i}"]`)?.focus({ preventScroll: true }); },
    acuan(el) { S.utilitas.acuan = el.dataset.a; simpan(); const Y = scrollY; gambarKalender(); scrollTo(0, Y); $(`[data-a="${S.utilitas.acuan}"]`).focus({ preventScroll: true }); },
    koreksi(el) { const g = +el.dataset.g, k = S.utilitas.koreksi = S.utilitas.koreksi || {}; if (g) k[km] = g; else delete k[km]; simpan(); const Y = scrollY; gambarKalender(); scrollTo(0, Y); $(`[data-g="${g}"]`).focus({ preventScroll: true }); },
    ubah() { const K = kalenderKini(), d = +$('#h-d').value, m = +$('#h-m').value, y = +$('#h-y').value, e = $('.kabar-ubah'); if (!(y >= 1400 && y <= 1499)) { e.textContent = 'Isi tahun antara 1400 dan 1499.'; return; } const u = K.urut(y, m); if (d > K.panjang(u)) { e.textContent = `${BULAN_H[m - 1]} ${y} hanya ${K.panjang(u)} hari.`; return; } pilihHari(K.awal(u) + d - 1, true); },
    ics() { const mau = [...app.querySelectorAll('.centang-h input:checked')].map(x => x.value), r = buatIcs(mau); if (!mau.length) { $('.kabar-ics').textContent = 'Pilih dulu yang ingin diingatkan.'; return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r.teks], { type: 'text/calendar' })); a.download = 'puasa-dan-hari-penting.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); $('.kabar-ics').textContent = `Berkas berisi ${r.n} pengingat sudah dibuat. Tanggal Ramadan dan hari raya bisa berubah, jadi cocokkan lagi dengan penetapan pemerintah.`; }
  });
}
const lipat = s => { const L = []; let b = '', w = 0; for (const c of s) { const l = new TextEncoder().encode(c).length; if (w + l > 73) { L.push(b); b = ' '; w = 1; } b += c; w += l; } return [...L, b].join('\r\n'); };
export function buatIcs(mau, dari = nomorIni(), K = kalenderKini()) {
  const st = n => { const t = dariNomor(n); return `${t.y}${String(t.m).padStart(2, '0')}${String(t.d).padStart(2, '0')}`; }, p = t => t.replace(/([,;\\])/g, '\\$1'), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dengar Paham//Kalender Hijriah//ID', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Puasa dan hari penting']; let n = 0;
  const cap = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  for (let x = dari; x < dari + 365; x++) { const h = K.hijri(x), T = tandaHari(x, K), M = [];
    if (mau.includes('khusus')) { if (h.m === 9 && h.d === 1) M.push('Awal Ramadan, perkiraan'); if (h.m === 9 && h.d === 20) M.push('Mulai malam ini: sepuluh malam terakhir'); if (T.includes('fitri')) M.push('Idul Fitri, perkiraan'); if (T.includes('adha')) M.push('Idul Adha'); if (h.m === 12 && h.d === 1) M.push('Sepuluh hari pertama Zulhijah dimulai'); for (const k of ['arafah', 'tasua', 'asyura']) if (T.includes(k)) M.push(TANDA[k].j); if (h.m === 12 && h.d === 11) M.push('Hari Tasyrik, tidak boleh berpuasa'); }
    if (mau.includes('putih') && T.some(k => TANDA[k].k === 'putih')) M.push(`Puasa tengah bulan, ${h.d} ${BULAN_H[h.m - 1]}`); if (mau.includes('pekan') && T.some(k => TANDA[k].k === 'pekan')) M.push(T.includes('senin') ? 'Puasa Senin' : 'Puasa Kamis');
    for (const j of M) { n++; L.push('BEGIN:VEVENT', `UID:${st(x)}-${n}@dengar-paham`, `DTSTAMP:${cap}`, `DTSTART;VALUE=DATE:${st(x)}`, `DTEND;VALUE=DATE:${st(x + 1)}`, lipat(`SUMMARY:${p(j)}`), lipat(`DESCRIPTION:${p(`${tulisH(h)}. Ikuti penetapan di negeri Anda bila berbeda.`)}`), 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', lipat(`DESCRIPTION:${p('Besok: ' + j)}`), 'TRIGGER:-PT6H', 'END:VALARM', 'END:VEVENT'); } }
  L.push('END:VCALENDAR', ''); return { n, teks: L.join('\r\n') };
}
function layarDasar() {
  app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala('Dasar dan yang tidak dipasang', { balik: '#kalender' })}</div><p class="capaian">Hanya hari yang ada dalilnya yang diberi tanda.</p></div></header><main class="wadah tumpuk">
    <section><h2>Sengaja tidak dipasang</h2><ul class="lewat-h">${DILEWATI.map(([a, b, c, u]) => `<li><h3>${a}</h3><p>${b}</p><small>${c}. ${T(u, 'Baca fatwanya')}</small></li>`).join('')}</ul></section>
    <section class="prosa-h"><h2>Cara menghitung tanggal</h2><p>Acuan utamanya kalender Umm al-Qura, kalender resmi Arab Saudi. Pada tanggal 29, bila ijtimak terjadi sebelum matahari terbenam di Makkah dan bulan terbenam sesudah matahari, besoknya tanggal 1. Bila tidak, bulannya digenapkan 30 hari.</p><p>Kalender ini hasil hitungan. Awal Ramadan, Syawal, dan Zulhijah untuk ibadah ditetapkan dengan melihat hilal, jadi bisa berbeda sehari.</p><p>${T('https://webspace.science.uu.nl/~gent0113/islam/ummalqura_rules.htm', 'Aturan Umm al-Qura, R.H. van Gent, Universitas Utrecht')}</p><p>Tanggal Indonesia tahun 2027 diambil dari salinan Kalender Hijriah Indonesia 2027 yang diberitakan media, karena berkas aslinya belum bisa dibuka saat halaman ini dibuat.</p></section>
    <section class="prosa-h"><h2>Bila beberapa hari bertemu</h2><p>Larangan selalu didahulukan. Hari Senin yang bertepatan dengan Idul Fitri, Idul Adha, atau hari Tasyrik tidak diberi tanda puasa. Di bulan Ramadan hanya puasa wajib yang ditandai.</p><p>Para ulama berbeda pendapat tentang mengkhususkan puasa hari Sabtu. Puasa sunnah yang memang jatuh di hari Sabtu dibolehkan. ${T(RUJUKAN.sabtu[1], 'Penjelasannya')}</p></section>
    <section class="prosa-h"><h2>Empat bulan haram</h2><p>Zulkaidah, Zulhijah, Muharram, dan Rajab dimuliakan dalam QS At-Taubah 36 dan Bukhari 4662. Di bulan-bulan itu maksiat lebih berat dosanya. Tidak ada puasa atau salat khusus yang ditetapkan untuk Rajab.</p></section>
    <p class="ingat">Nomor hadis sudah dicocokkan dengan teks kitabnya. Pilihan hari dan ringkasannya disusun Claude dan belum diperiksa ustadz.</p></main>`;
  pasangAksi({});
}
export const lembarKalender = () => ['TANDA HARI', ...Object.values(TANDA).map(t => `${t.j} (${JENIS[t.k][0]})\n${t.t || 'Malam-malam terakhir Ramadan.'}\nDalil: ${t.d}${t.r ? `. ${RUJUKAN[t.r].join(': ')}` : ''}`), 'KETERANGAN BULAN', ...Object.entries(PER_BULAN).map(([m, p]) => `${BULAN_H[m - 1]}: ${p[0]} (${p[1]})`), 'SENGAJA TIDAK DIPASANG', ...DILEWATI.map(d => `${d[0]}: ${d[1]} (${d[2]}, ${d[3]})`)].join('\n\n');
