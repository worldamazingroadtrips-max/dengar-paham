// Ibadah sekarang, nanti, dan besok: kartu di atas Beranda dan halaman ibadah satu hari. Semuanya dihitung di perangkat.
import { app, $, S, ik, kepala, pasangAksi } from './alat.js';
import { jadwal, jamDi, sisa, tempat, zona, mintaLokasi, kabarLokasi } from './langit.js';
import { kalenderKini, nomorIni, masehi, tulisH, bolehPuasa, dekatHari, bulanLangit } from './kalender.js';
import { kalender, tandaHari, adaUmmAlQura, nomorDi, dariNomor } from './hisab.js';
import { waktuKini, garisHari, gerhanaDekat } from './fikih-sunah.js';

const MENIT = 6e4, SN = '#fikih-sunah';
/* ---------- ikon, satu gambar untuk satu jenis ibadah ---------- */
const G = (d, l = 2) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`, K = '#FFD873';
const SABIT = `<path d="M15.800 3.600a8.600 8.600 0 1 0 4.800 12.100A7.200 7.200 0 0 1 15.800 3.600z" fill="${K}"/>`, BINTANG = (x, y, r) => `<path d="M${x} ${y - r}l${r * .3} ${r * .7} ${r * .7} ${r * .3}-${r * .7} ${r * .3}-${r * .3} ${r * .7}-${r * .3}-${r * .7}-${r * .7}-${r * .3} ${r * .7}-${r * .3}z" fill="#fff"/>`;
const RUPA = {
  salat: ['#1F9E77', '#0B6A50', `<path d="M12 2.800c-3.800 2.700-6 4.700-6 7.400h12c0-2.700-2.200-4.700-6-7.400z" fill="${K}"/>` + G('M4 20.500V12h16v8.500zM10 20.500v-3a2 2 0 0 1 4 0v3', 1.9)],
  matahari: ['#F59E2C', '#C2590C', `<circle cx="12" cy="12" r="4.500" fill="#FFF1C2"/>` + G('M12 2.800v2M12 19.200v2M2.800 12h2M19.200 12h2M5.500 5.500l1.400 1.400M17.100 17.100l1.400 1.400M18.500 5.500l-1.400 1.400M6.900 17.100l-1.400 1.400')],
  terbit: ['#E07A5F', '#9C3B2A', `<path d="M6.500 16a5.500 5.500 0 0 1 11 0z" fill="${K}"/>` + G('M2.800 19.500h18.400M12 5v2.500M5 9l1.600 1.500M19 9l-1.600 1.500')],
  malam: ['#4A5CC4', '#272F78', SABIT + BINTANG(18, 7, 3)],
  puasa: ['#8257D1', '#4B2A93', G('M3.500 12.500h17a8.500 7.500 0 0 1-17 0zM8 20.500h8') + `<ellipse cx="9" cy="8.800" rx="1.700" ry="2.600" fill="${K}"/><ellipse cx="14" cy="8.300" rx="1.700" ry="2.600" fill="${K}" transform="rotate(20 14 8.300)"/>`],
  doa: ['#2E93C9', '#12597F', G('M11 20.500c-3.800 0-6-2.300-6-5.800V8.500c0-1.800 2.300-1.800 2.300 0V12M13 20.500c3.800 0 6-2.300 6-5.800V8.500c0-1.800-2.300-1.800-2.300 0V12M7.300 12 11 15.500v5M16.700 12 13 15.500v5', 1.8) + BINTANG(12, 6, 3.4)],
  dzikir: ['#C2892B', '#7C5208', `<g fill="#fff">${[[12, 3.6], [16.2, 5.2], [18.6, 8.9], [17.6, 13], [14.3, 15.5], [9.7, 15.5], [6.4, 13], [5.4, 8.9], [7.8, 5.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.700"/>`).join('')}</g>` + `<path d="M12 15.500v5.500" stroke="${K}" stroke-width="2.600" stroke-linecap="round"/>`],
  jumat: ['#17918F', '#075654', `<path d="M12 20s-8-4.900-8-10.700C4 6.500 6 4.800 8.200 4.800c1.700 0 3 .9 3.800 2.400.8-1.500 2.100-2.400 3.800-2.400C18 4.800 20 6.500 20 9.300 20 15.100 12 20 12 20z" fill="${K}"/>`],
  tidur: ['#5B6B8C', '#2F3A55', G('M3 19.500v-10M3 16.500h18v3M21 16.500v-2a3 3 0 0 0-3-3h-7v5') + `<circle cx="7" cy="12.800" r="2" fill="${K}"/>` + G('M15 4h4l-4 4h4', 1.6)],
  raya: ['#C43F6B', '#7C1A40', SABIT + BINTANG(17, 10, 4)],
  tunggu: ['#6F7F86', '#3E4C53', G('M7 3.500h10M7 20.500h10M8 3.500c0 5 8 5 8 8.500s-8 3.500-8 8.500M16 3.500c0 5-8 5-8 8.500s8 3.500 8 8.500', 1.8)]
};
const ikon = (g, u = 46) => `<span class="ib-ikon" style="--i1:${RUPA[g][0]};--i2:${RUPA[g][1]};--u:${u}px"><svg viewBox="0 0 24 24" aria-hidden="true">${RUPA[g][2]}</svg></span>`;

/* ---------- dalil. Hanya hadis sahih, dan yang hasan diberi tahu ---------- */
const KITAB = { B: ['Bukhari', 'bukhari'], M: ['Muslim', 'muslim'], T: ['Tirmidzi', 'tirmidhi'], D: ['Abu Dawud', 'abudawud'] }, DERAJAT = { T747: 'sahih menurut Al-Albani', T761: 'hasan', D1047: 'sahih menurut Al-Albani', D1048: 'sahih menurut Al-Albani' };
const dalil = L => L.map(r => r[0] === 'Q' ? `<a href="#ayat-${r.slice(1)}">QS ${r.slice(1).replace('-', ': ')}</a>` : `<a href="https://sunnah.com/${KITAB[r[0]][1]}:${r.slice(1)}" target="_blank" rel="noopener">${KITAB[r[0]][0]} ${r.slice(1)}${DERAJAT[r] ? `, ${DERAJAT[r]}` : ''}</a>`).join('');

/* ---------- tanda hari. Malam ikut hari sesudahnya ---------- */
// Ramadan, hari raya, dan awal Zulhijah mengikuti negeri tempat tinggal. Di Indonesia dipakai kalender Kementerian Agama, hari lain ikut pilihan pengguna.
const INDONESIA = /^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/;
const kal = n => { const K = kalenderKini(); if (S.utilitas?.acuan === 'indonesia' || !INDONESIA.test(zona())) return K; const N = kalender('indonesia', {}); return [K.hijri(n), N.hijri(n)].some(h => h.m === 9 || h.m === 10 && h.d === 1 || h.m === 12 && h.d <= 16) ? N : K; };
const tanda = n => { try { if (adaUmmAlQura) return tandaHari(n, kal(n)); } catch {} const h = dariNomor(n).hari; return h === 1 ? ['senin'] : h === 4 ? ['kamis'] : h === 5 ? ['jumat'] : []; };
const hijri = n => { try { return adaUmmAlQura ? kal(n).hijri(n) : null; } catch { return null; } };
const PUASA = { ramadan: ['Puasa Ramadan', ['Q2-183']], arafah: ['Puasa Arafah', ['M1162a']], tasua: ["Puasa Tasu'a", []], asyura: ['Puasa Asyura', ['M1162a']], sebelas: ['Puasa 11 Muharram', []], putih: ['Puasa ayyamul bidh', ['B1981', 'T761']], ganti: ['Puasa pengganti 13 Zulhijah', []], senin: ['Puasa Senin', ['M1162e', 'T747']], kamis: ['Puasa Kamis', ['T747']], zulhijah: ['Puasa awal Zulhijah', ['B969']] };
function puasa(n, L = tanda(n)) {
  if (!bolehPuasa(L)) return null; const P = Object.keys(PUASA).filter(k => L.includes(k)), A = P.length > 1 ? P.filter(k => k !== 'zulhijah') : P, h = hijri(n); if (!A.length) return null;
  const nama = A.map((k, i) => i ? PUASA[k][0].replace('Puasa ', '') : PUASA[k][0]).join(' dan '), D = [...new Set(A.flatMap(k => PUASA[k][1]))];
  return { n, nama, wajib: A[0] === 'ramadan', d: D, ket: A[0] === 'ramadan' && h?.d === 1 ? 'Awal Ramadan, perkiraan' : A.includes('putih') && h ? `Tanggal ${h.d} ${tulisH(h).split(' ').slice(1, -1).join(' ')}` : '' };
}
const LARANG = { fitri: 'Idul Fitri', adha: 'Idul Adha', tasyrik: 'Hari Tasyrik', tasyrik13: 'Hari Tasyrik' }, larang = L => LARANG[L.find(k => LARANG[k])] || '';
const cariPuasa = (dari, banyak, rentang = 40) => { const R = []; for (let n = dari; n < dari + rentang && R.length < banyak; n++) { const p = puasa(n); if (p) R.push(p); } return R; };

/* ---------- semua ibadah dari Subuh ke Subuh berikutnya ---------- */
function hariIbadah(w) {
  const { a, b } = w, nA = nomorDi(a.subuh, zona()), A = tanda(nA), B = tanda(nA + 1), pA = puasa(nA, A), pB = puasa(nA + 1, B), raya = A.includes('fitri') || A.includes('adha') ? larang(A) : '', malamJumat = dariNomor(nA + 1).hari === 5, rmd = B.includes('ramadan'), ganjil = B.includes('ganjil'), jm = a.jumat;
  const I = {}, x = (i, g, s, j, dari, usai, t, d, u) => { I[i] = { i, g, s, j, dari, usai, t, d, u }; };
  x('subuh', 'salat', 'Wajib', 'Salat Subuh', a.subuh, a.terbit, 'Dahulukan dua rakaat sunah sebelumnya.', ['M612d', 'M725a'], `${SN}-fajar`);
  x('pagi', 'dzikir', 'Sunah', 'Dzikir pagi', a.subuh, a.terbit, 'Waktu utamanya sebelum matahari terbit.', ['Q20-130', 'B6306'], '#doa-pagi');
  if (raya) x('id', 'raya', 'Sunah', `Salat ${raya}`, w.naik, w.puncak, 'Ikuti pengumuman pemerintah dan jadwal di tempat Anda.', ['B956'], `${SN}-id`);
  x('duha', 'matahari', 'Sunah', 'Salat duha', w.naik, w.puncak, `Dua rakaat atau lebih. Paling utama mulai ${jamDi(w.panas)}.`, ['M720', 'M748a'], `${SN}-duha`);
  if (jm) { x('mandi', 'jumat', 'Sunah', 'Bersiap salat Jumat', a.subuh, a.zuhur, 'Mandi, pakai wewangian, dan datang lebih awal.', ['B883', 'B879'], `${SN}-jumat`); x('zuhur', 'salat', 'Wajib', 'Salat Jumat', a.zuhur, a.asar, 'Wajib bagi laki-laki yang mukim. Yang lain salat Zuhur.', ['Q62-9'], `${SN}-jumat`); }
  else x('zuhur', 'salat', 'Wajib', 'Salat Zuhur', a.zuhur, a.asar, 'Sunahnya empat rakaat sebelum dan dua sesudahnya.', ['M612d', 'B1182'], `${SN}-rawatib`);
  x('asar', 'salat', 'Wajib', 'Salat Asar', a.asar, a.magrib, 'Kerjakan sebelum matahari menguning.', ['M612d'], `${SN}-antara`);
  x('petang', 'dzikir', 'Sunah', 'Dzikir petang', a.asar, a.magrib, 'Waktu utamanya sesudah Asar sampai matahari terbenam.', ['Q20-130', 'B6306'], '#doa-petang');
  if (jm) x('mustajab', 'doa', 'Sunah', 'Waktu doa dikabulkan', Math.max(a.asar, a.magrib - 75 * MENIT), a.magrib, 'Carilah di saat-saat terakhir hari Jumat.', ['B935', 'D1048'], '#doa');
  if (pA) x('berbuka', 'puasa', pA.wajib ? 'Wajib' : 'Sunah', `Berbuka ${pA.nama.toLowerCase().replace(/ (.)/g, (m, c) => ' ' + c.toUpperCase())}`, a.magrib, a.magrib, 'Segerakan berbuka begitu masuk Magrib.', ['B1957'], '#kalender');
  x('magrib', 'salat', 'Wajib', 'Salat Magrib', a.magrib, a.isya, 'Lanjutkan dua rakaat sunah sesudahnya.', ['M612d', 'B937'], `${SN}-rawatib`);
  if (malamJumat) x('selawat', 'jumat', 'Sunah', 'Malam dan hari Jumat: perbanyak selawat', a.magrib, b.magrib, 'Selawat yang mana saja, yang lengkap lebih baik.', ['D1047'], '#kalender');
  x('isya', 'salat', 'Wajib', 'Salat Isya', a.isya, w.tengah, 'Waktu utamanya sampai tengah malam.', ['M612d', 'B937'], `${SN}-rawatib`);
  if (rmd) x('tarawih', 'malam', 'Sunah', ganjil ? 'Tarawih di malam ganjil' : 'Salat tarawih', a.isya, b.subuh, ganjil ? 'Cari Lailatulqadar. Tutup dengan witir.' : 'Kerjakan sesudah Isya, lalu witir.', ganjil ? ['B37', 'B2017'] : ['B37'], `${SN}-tarawih`);
  x('witir', 'tidur', 'Sunah', 'Witir, lalu dzikir tidur', a.isya, b.subuh, 'Witir dulu kalau khawatir tidak bangun. Baca ayat Kursi.', ['M755a', 'B5010'], `${SN}-witir`);
  x('tahajud', 'malam', 'Sunah', 'Salat tahajud', w.akhir, b.subuh, 'Sepertiga malam terakhir, waktu terbaik untuk doa dan istigfar.', ['B1145', 'Q17-79'], `${SN}-tahajud`);
  if (pB) x('sahur', 'puasa', pB.wajib ? 'Wajib' : 'Sunah', `Sahur untuk ${pB.nama.replace('Puasa', 'puasa')}`, w.akhir, b.subuh, 'Ada berkah di dalam sahur. Berhenti saat masuk Subuh.', ['B1923'], '#kalender');
  return { I, nA, A, B, pA, pB, raya, malamJumat, jm, rmd };
}
// satu yang paling tepat untuk saat ini
function utama(w, H) {
  const k = w.kini, { a, b } = w, ada = i => H.I[i], tunggu = (j, t, usai) => ({ i: 'tunggu', g: 'tunggu', s: '', j, dari: k, usai, t, d: ['M831'], u: `${SN}-waktu` });
  switch (w.x) {
    case 'akhir': return H.pB && b.subuh - k <= 60 * MENIT ? ada('sahur') : ada('tahajud');
    case 'fajar': return ada('subuh');
    case 'terbit': return tunggu('Sebentar lagi waktu duha', `Matahari sedang terbit. Salat sunah mulai ${jamDi(w.naik)}.`, w.naik);
    case 'duha': return H.raya ? ada('id') : H.jm && a.zuhur - k <= 75 * MENIT ? ada('mandi') : ada('duha');
    case 'puncak': return H.jm ? ada('mandi') : tunggu('Sebentar lagi Zuhur', 'Matahari di puncak. Bersiaplah untuk salat.', a.zuhur);
    case 'siang': return ada('zuhur');
    case 'sore': return H.pA && a.magrib - k <= 45 * MENIT ? { ...ada('berbuka'), dari: k, t: 'Perbanyak doa sambil menunggu. Segerakan berbuka saat Magrib.' } : ada('mustajab') && k >= ada('mustajab').dari ? ada('mustajab') : ada('asar');
    case 'magrib': return ada('magrib');
    default: return k < a.isya + 75 * MENIT ? ada('isya') : H.rmd ? ada('tarawih') : ada('witir');
  }
}
// pengingat di bawahnya: hari ini, nanti, dan besok, paling banyak tiga
function pengingat(w, H, U) {
  const k = w.kini, { a, b } = w, R = [], malam = k >= a.magrib, pagiButa = nomorIni() > H.nA, siang = !malam;
  const baris = (l, g, j, t, jam, u, alarm) => R.push({ l, g, j, t, jam, u, alarm });
  if (siang && H.pA && U.i !== 'berbuka') baris('Hari ini', 'puasa', H.pA.nama, H.pA.wajib ? 'Berbuka pukul' : 'Bila berpuasa, berbuka pukul', jamDi(a.magrib), '#kalender');
  if (siang && larang(H.A)) baris('Hari ini', 'raya', larang(H.A), 'Tidak boleh berpuasa', '', '#kalender');
  if (w.x === 'fajar' || w.x === 'terbit') H.raya ? baris('Nanti pagi', 'raya', H.I.id.j, 'Mulai', jamDi(w.naik), H.I.id.u) : w.x === 'fajar' && baris('Nanti pagi', 'matahari', 'Salat duha', `Sampai ${jamDi(w.puncak)}`, jamDi(w.naik), H.I.duha.u);
  else if (H.jm && w.x === 'duha' && U.i !== 'mandi') baris('Nanti siang', 'jumat', 'Salat Jumat', 'Mandi dan datang lebih awal', jamDi(a.zuhur), `${SN}-jumat`);
  if (malam && H.malamJumat && !pagiButa) baris('Malam ini', 'jumat', 'Malam Jumat', 'Perbanyak selawat', '', '#ibadah');
  if (U.i !== 'tahajud' && U.i !== 'sahur' && w.x !== 'fajar') baris(pagiButa ? 'Sebentar lagi' : 'Nanti malam', 'malam', 'Salat tahajud', 'Sepertiga terakhir', jamDi(w.akhir), '#ibadah-alarm', 1);
  // besok, atau hari ini bila sudah lewat tengah malam
  const l = pagiButa ? 'Hari ini' : 'Besok', L = larang(H.B);
  if (U.i !== 'sahur') {
    if (H.pB) baris(l, 'puasa', H.pB.nama, H.pB.ket ? `${H.pB.ket}. Sahur sampai` : 'Sahur sampai', jamDi(b.subuh), '#ibadah');
    else if (L) baris(l, 'raya', L, 'Tidak boleh berpuasa. Tanggalnya perkiraan', '', '#kalender');
    else { const [p] = cariPuasa(H.nA + 2, 1); if (p && R.length < 3) { const d = p.n - nomorIni(); baris(d === 1 ? 'Besok' : d === 2 ? 'Lusa' : dekatHari(d), 'puasa', p.nama, p.ket ? `${masehi(p.n, true, false)}. ${p.ket}` : masehi(p.n, true, false), '', '#ibadah'); } }
  }
  if (w.x === 'akhir' && R.length < 3) baris('Nanti pagi', 'matahari', 'Salat duha', 'Sesudah matahari naik', jamDi(b.terbit + (w.naik - a.terbit)), `${SN}-duha`);
  if (R.length > 3) { const i = R.findIndex(r => r.j === 'Malam Jumat' || r.l === 'Nanti siang'); R.splice(i < 0 ? 1 : i, 1); }
  return R;
}
const rentang = (x, kini) => x.i === 'berbuka' ? `Pukul ${jamDi(x.usai)}` : x.i === 'tunggu' ? `Sampai ${jamDi(x.usai)}` : `${jamDi(x.dari)} sampai ${jamDi(x.usai)}`;
const tag = s => s ? `<i class="ib-tag ${s === 'Wajib' ? 'wajib' : ''}">${s}</i>` : '';
const hariTulis = (w, n = nomorIni()) => { const m = w && w.kini >= w.a.magrib && nomorDi(w.a.magrib, zona()) === n, h = hijri(n + (m ? 1 : 0)); return h ? `${bulanLangit(h.d, 26)}<span><b>${tulisH(h)}</b> <small>${masehi(n, true, false)}${m ? `, malam ${masehi(n + 1).split(',')[0]}` : ''}</small></span>` : `<span><b>${masehi(n)}</b></span>`; };
const barisKecil = r => `<li><a href="${r.u}">${ikon(r.g, 38)}<span class="ib-nama"><small>${r.l}</small><b>${r.j}</b><small>${r.t}</small></span>${r.jam ? `<em>${r.jam}</em>` : ''}${r.alarm ? `<span class="ib-alarm">${ik('jam', 16)}Alarm</span>` : ik('lanjut', 18)}</a></li>`;
function isiKartu() {
  const w = S.lok ? waktuKini() : null, atas = `<header class="ib-atas"><a class="ib-hari" href="#kalender">${hariTulis(w)}</a><a class="ib-semua" href="#ibadah">Semua${ik('lanjut', 16)}</a></header>`;
  if (!w) { const n = nomorIni(), P = cariPuasa(n, 2); return `${atas}<div class="ib-kosong"><h2>Ibadah di waktunya</h2><p>${kabarLokasi === 'cari' ? 'Mencari lokasi Anda...' : 'Jam duha, tahajud, dan berbuka dihitung dari tempat Anda.'}</p><p class="bs-alat"><button type="button" class="btn" data-aksi="lokasi">${ik('pin', 18)}Izinkan lokasi</button><a class="tautan" href="#langit">Pilih kota</a></p></div><ul class="ib-nanti">${P.map(p => barisKecil({ l: dekatHari(p.n - n)[0].toUpperCase() + dekatHari(p.n - n).slice(1), g: 'puasa', j: p.nama, t: masehi(p.n, true, false), u: '#ibadah' })).join('')}</ul>`; }
  const H = hariIbadah(w), U = utama(w, H), R = pengingat(w, H, U), lagi = sisa(U.usai - w.kini).teks;
  return `${atas}<a class="ib-utama" href="${U.u}">${ikon(U.g, 62)}<span class="ib-nama"><span class="ib-kini"><i aria-hidden="true"></i>Sekarang${tag(U.s)}</span><h2>${U.j}</h2><b class="ib-jam">${rentang(U, w.kini)}</b></span></a><p class="ib-ket">${U.t}</p><div class="ib-pita">${garisHari(w)}<p class="ib-sisa">${U.i === 'berbuka' ? `${lagi} lagi berbuka` : U.i === 'tunggu' ? `${lagi} lagi` : `Tersisa ${lagi}`}</p></div>${R.length ? `<ul class="ib-nanti">${R.map(barisKecil).join('')}</ul>` : ''}`;
}
export const kartuIbadah = () => `<section class="ibadah-kini" aria-label="Ibadah sekarang dan nanti">${isiKartu()}</section><div class="sn-dekat ib-gerhana"></div>`;
let menitAkhir = '';
export function detakIbadah(paksa) {
  const el = $('.ibadah-kini'); if (!el) return; const m = `${Math.floor(Date.now() / MENIT)}|${S.lok?.lat}|${S.lok?.lon}|${kabarLokasi}|${S.set.metode}`; if (paksa) { menitAkhir = m; gerhanaDekat(); return; } if (m === menitAkhir) return; menitAkhir = m;
  const h = isiKartu(), pegang = el.contains(document.activeElement) ? [...el.querySelectorAll('a,button')].indexOf(document.activeElement) : -1; el.innerHTML = h; if (pegang >= 0) el.querySelectorAll('a,button')[pegang]?.focus({ preventScroll: true });
}

/* ---------- halaman ibadah satu hari, dan alarm ---------- */
const bulat5 = (t, naik) => (naik ? Math.ceil : Math.floor)(t / (5 * MENIT)) * 5 * MENIT;
export function layarIbadah(a) {
  const w = S.lok ? waktuKini() : null, n = nomorIni(), H = w && hariIbadah(w), U = w && utama(w, H), P = cariPuasa(n + 1, 6, 45), acuan = S.utilitas?.acuan === 'indonesia' ? 'Kementerian Agama RI' : 'Umm al-Qura';
  // sebelum Subuh: sisa malam ini dulu, lalu hari yang baru
  const dini = w && n > H.nA, urut = D => Object.values(D.I).sort((x, y) => x.dari - y.dari), M = dini ? urut(H).filter(x => w.kini < x.usai && x.i !== 'selawat') : [], L = w ? urut(dini ? hariIbadah(waktuKini(w.b.subuh + MENIT)) : H) : [], kini = x => w.kini >= x.dari && w.kini < x.usai;
  const satu = x => `<li class="${kini(x) ? 'kini' : w.kini >= x.usai ? 'lewat' : ''}">${ikon(x.g, 44)}<div><h3><a href="${x.u}">${x.j}</a>${tag(x.s)}</h3><p class="ib-jam">${x.i === 'selawat' ? `Mulai ${jamDi(x.dari)}` : x.dari === x.usai ? jamDi(x.dari) : rentang(x)}${kini(x) ? '<i class="ib-lagi">Sekarang</i>' : ''}</p><p>${x.t}</p><p class="ib-dalil">${dalil(x.d)}</p></div></li>`;
  const awal = w && bulat5(w.akhir, 1), dekat = w && bulat5(w.b.subuh - 45 * MENIT);
  app.innerHTML = `<header class="panggung f-utilitas"><div class="wadah"><div class="kepala">${kepala('Ibadah hari ini', { balik: '#beranda' })}</div><p class="ib-hari ib-besar">${hariTulis(w)}</p>${w ? `<p class="sn-tempat ib-tempat">${ik('pin', 18)}<span>${tempat()}</span></p>` : ''}</div></header><main class="wadah tumpuk ib-halaman">
    ${w ? `${M.length ? `<section><h2>Malam ini, sampai Subuh</h2><ol class="ib-daftar">${M.map(satu).join('')}</ol></section>` : ''}<section><h2>${dini ? 'Mulai Subuh nanti' : 'Dari Subuh sampai Subuh'}</h2><ol class="ib-daftar">${L.map(satu).join('')}</ol></section>` : `<section class="ib-kosong"><h2>Jam di tempat Anda</h2><p>${kabarLokasi && kabarLokasi !== 'cari' ? kabarLokasi : 'Izinkan lokasi supaya jamnya sesuai tempat Anda.'}</p><p class="bs-alat"><button type="button" class="btn" data-aksi="lokasi">${ik('pin', 18)}Izinkan lokasi</button><a class="tautan" href="#langit">Pilih kota</a></p></section>`}
    <section id="ib-alarm"><h2 tabindex="-1">Alarm tahajud</h2>${w ? `<div class="ib-pilih"><div>${ikon('malam', 40)}<b>${jamDi(awal)}</b><small>Awal sepertiga malam terakhir</small></div><div>${ikon('puasa', 40)}<b>${jamDi(dekat)}</b><small>45 menit sebelum Subuh, cukup untuk tahajud, witir, dan sahur</small></div></div>` : ''}<ol class="ib-langkah"><li>Buka aplikasi <b>Jam</b> di HP Anda, lalu pilih <b>Alarm</b>.</li><li>Tambah alarm, dan isi ${w ? 'salah satu jam di atas' : 'jam sebelum Subuh'}.</li><li>Pilih ulangi setiap hari, lalu simpan.</li></ol><p class="ingat">Aplikasi ini tidak bisa membunyikan alarm saat tertutup, jadi pakailah alarm HP. Jamnya bergeser pelan-pelan, periksa lagi sebulan sekali.</p></section>
    <section><h2>Puasa berikutnya</h2><ul class="ib-nanti lebar">${P.map(p => { const j = jadwal(p.n * 864e5 + 36e6), d = p.n - n; return `<li>${ikon('puasa', 40)}<span class="ib-nama"><b>${p.nama}</b><small>${masehi(p.n, true, false)}, ${dekatHari(d)}${p.ket ? `. ${p.ket}` : ''}</small>${w && j ? `<small>Sahur sampai ${jamDi(j.subuh)}, berbuka ${jamDi(j.magrib)}</small>` : ''}<span class="ib-dalil">${p.d.length ? dalil(p.d) : '<a href="#kalender">Lihat dalilnya di kalender</a>'}</span></span></li>`; }).join('')}</ul><p class="ingat">Tanggal Hijriah menurut kalender ${acuan}, bisa berbeda sehari.${INDONESIA.test(zona()) && acuan === 'Umm al-Qura' ? ' Ramadan, Idul Fitri, dan awal Zulhijah memakai kalender Kementerian Agama RI, karena mengikuti negeri tempat tinggal.' : ''} Semuanya perkiraan sampai pemerintah mengumumkan.</p><p class="bs-alat"><a class="btn" href="#kalender">${ik('jam', 18)}Pasang pengingat puasa di kalender HP</a></p></section>
    <p class="ingat">Yang dipasang di sini hanya amalan yang berdalil hadis sahih atau hasan. Kalau sedang haid, sakit, atau bepergian, ada keringanannya. Tanyakan kepada ustadz bila ragu.</p></main>`;
  pasangAksi({ lokasi: () => mintaLokasi() });
  if (a === 'alarm') setTimeout(() => { const el = $('#ib-alarm h2'); el?.focus({ preventScroll: true }); $('#ib-alarm')?.scrollIntoView({ block: 'start' }); }, 60);
}
