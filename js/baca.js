// Semua 114 surat: daftarnya, halaman surat panjang, dan halaman baca sambil mendengar dengan arti tiap kata
import { gambar } from './gambar.js';
import { app, $, $$, S, simpan, ik, kepala, tuntas, pasangAksi, pergi, bagikanTeks, asal } from './alat.js';
import { suratNo, qariId, waktu, ujungkan, nyala, turun, kataPada, putarPenggal, siapkanAyat, mainkan, berhenti, sedangMain, alamatAyat, tandaiDisimpan, sampaiKapan, WADAH } from './suara.js';
import { SEMUA_SURAT, infoSurat, bagianSurat, bagianDari, juzDari, akhirJuz, awalJuz, isiJuz, waktuMentah } from './mushaf.js';
import { kendali, gantiLaju } from './bingkai.js';
import { lipat, pasangKata } from './perkata.js';
import { status, pahamPerSurat, pilihQari, saatGantiQari } from './quran.js';

const angkaArab = n => String(n).replace(/\d/g, d => String.fromCharCode(0x660 + +d));
const rentangAyat = ([a, b]) => a === b ? `Ayat ${a}` : `Ayat ${a} sampai ${b}`;
const juzSurat = s => { const a = juzDari(s, 1), b = juzDari(s, infoSurat(s).ayat); return a === b ? `Juz ${a}` : `Juz ${a} sampai ${b}`; };
const JUMLAH_BAGIAN = SEMUA_SURAT.reduce((j, x) => j + x.bagian, 0), JUMLAH_AYAT = SEMUA_SURAT.reduce((j, x) => j + x.ayat, 0);
const ribuan = n => n.toLocaleString('id-ID');

/* ---------- daftar 114 surat, di menu Al-Qur'an ---------- */
const SERING = [['Ayat Kursi', '#baca-2-a255'], ['Yasin', '#surat-36'], ['Al-Kahfi', '#surat-18'], ['Ar-Rahman', '#surat-55'], ['Al-Waqi\'ah', '#surat-56'], ['Al-Mulk', '#surat-67'], ['As-Sajdah', '#surat-32']];
const dibacaPer = () => Object.fromEntries(Object.entries(S.baca).map(([s, l]) => [s, l.length]));
export function daftarSemua() {
  const n = Object.values(dibacaPer()).reduce((j, x) => j + x, 0);
  return `<p class="ket-daftar">Lengkap 114 surat, ${ribuan(JUMLAH_AYAT)} ayat, dibagi menjadi ${JUMLAH_BAGIAN} bagian pendek. ${n ? `<b>${n}</b> bagian sudah Anda selesaikan.` : `Satu bagian sehari selesai dalam sekitar ${Math.round(JUMLAH_BAGIAN / 30.44)} bulan.`}</p>
    <div class="sering geser"><label><span class="tersembunyi">Pilih juz</span><select id="pilih-juz"><option value="">Semua juz</option>${Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}">Juz ${i + 1}</option>`).join('')}</select></label>${SERING.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</div>
    <div class="hasil-surat" aria-live="polite"></div>`;
}
// sesudah Al-Fatihah dan Juz 30 selesai: Juz 29, Juz 28, surat yang sering dibaca, lalu sisanya menurut mushaf
const LANJUTAN = [...isiJuz(29), ...isiJuz(28)].map(x => x[0]).concat(36, 55, 56, 18, 32); for (let s = 2; s <= 57; s++) if (!LANJUTAN.includes(s)) LANJUTAN.push(s);
export function berikutBaca() {
  for (const s of LANJUTAN) { const x = infoSurat(s), sudah = S.baca[s] || []; for (let b = 1; b <= x.bagian; b++) if (!sudah.includes(b)) return { nama: `Baca ${x.nama}${x.bagian > 1 ? `, bagian ${b}` : ''}`, ke: `#baca-${s}-${b}` }; }
  return null;
}
export function pasangJuz() {
  const juz = $('#pilih-juz'), paham = pahamPerSurat(), baca = dibacaPer();
  const baris = (s, dari) => {
    const x = infoSurat(s), p = paham[s] || 0, b = baca[s] || 0, ket = dari ? `${rentangAyat(dari)}${dari[0] === 1 && dari[1] === x.ayat ? ', surat penuh' : ''}` : p ? `${p} dari ${x.ayat} ayat sudah paham` : b ? `${b} dari ${x.bagian} bagian sudah dibaca` : `${x.ayat} ayat, ${juzSurat(s)}`;
    return `<li><a href="${dari && dari[0] > 1 ? `#baca-${s}-a${dari[0]}` : `#surat-${s}`}"><span class="no-surat">${s}</span><span class="nama"><b>${x.nama}</b><small>${ket}</small></span><span class="nama-arab" lang="ar" dir="rtl">${x.arab}</span></a></li>`;
  };
  const tampil = () => {
    const j = +juz.value; let isi = SEMUA_SURAT.map(x => baris(x.no)).join('');
    if (j) { const [a, b] = [awalJuz(j), akhirJuz(j)]; isi = isiJuz(j).map(([s, p, r]) => baris(s, [p, r])).join(''); isi = `<h2>Juz ${j}</h2><p class="ket-daftar">${infoSurat(a[0]).nama} ayat ${a[1]} sampai ${infoSurat(b[0]).nama} ayat ${b[1]}, menurut mushaf Madinah.</p><ul>${isi}</ul>`; } else isi = `<ul>${isi}</ul>`;
    $('.hasil-surat').innerHTML = `<section class="rak">${isi}</section>`;
  };
  juz.onchange = tampil;
  tampil();
}

/* ---------- halaman satu surat di luar Al-Fatihah dan Juz 30 ---------- */
const cuplik = t => { t = t.replace(/\[\d+\]/g, '').replace(/^["“'(]+/, ''); if (t.length <= 64) return t; const p = t.slice(0, 62); return p.slice(0, p.lastIndexOf(' ')).replace(/[,;:.("“]+$/, '') + '...'; };
export function layarSuratLain(s) {
  const x = suratNo(s), B = bagianSurat(s), n = x.ayat.length, kode = x.ayat.map(a => status(s, a.n).kode), p = kode.filter(k => k === 'paham').length, sudah = new Set(S.baca[s] || []);
  const lanjut = S.terakhir[0] === s && !sudah.has(S.terakhir[1]) ? S.terakhir[1] : B.findIndex((_, i) => !sudah.has(i + 1)) + 1 || 1, cari = l => x.ayat.find((a, i) => l.includes(kode[i])), latih = cari(['ulang', 'mulai']) || (kode.some(k => k === 'kenal' || k === 'paham') ? cari(['baru']) : null), satu = B.length === 1;
  app.innerHTML = `<header class="panggung f-quran"><div class="wadah">${kepala(x.nama, { balik: '#quran', ke: `${n} ayat` })}
    <p class="besar" lang="ar" dir="rtl">${x.arab}</p><p class="capaian">${sudah.size >= B.length ? 'Semua ayatnya sudah Anda baca. Masya Allah.' : satu ? 'Surat ini selesai dalam sekali baca.' : `Dibagi menjadi ${B.length} bagian pendek supaya ringan${sudah.size ? `, ${sudah.size} sudah selesai` : ''}.`}${p ? ` ${p} ayat sudah Anda pahami tanpa teks.` : ''}</p>
    ${satu ? '' : `<ol class="peta-bagian" aria-hidden="true">${B.map((_, i) => `<li class="${sudah.has(i + 1) ? 'sudah' : i + 1 === lanjut ? 'kini' : ''}"></li>`).join('')}</ol>`}
    <div class="aksi"><a class="btn" href="#baca-${s}-${lanjut}">Baca ${rentangAyat(B[lanjut - 1]).toLowerCase()}</a>${latih ? `<a class="btn kedua" href="#ayat-${s}-${latih.n}">Latih ayat ${latih.n}</a>` : ''}</div></div></header>
  <main class="wadah tumpuk"><section><h2>${satu ? 'Isinya' : 'Semua bagian'}</h2><p>${juzSurat(s)}. Tiap ayat bisa didengar, dibaca dengan arti tiap kata, lalu dilatih.</p><ol class="daftar">${B.map(([a, b], i) => { const awal = x.ayat.slice(a - 1, b).find(y => y.n > 1 && juzDari(s, y.n) !== juzDari(s, y.n - 1)); return `<li class="${sudah.has(i + 1) ? 'paham' : ''}"><a href="#baca-${s}-${i + 1}"><span class="tanda"></span><span class="nama"><b>${rentangAyat([a, b])}</b><small>${cuplik(x.ayat[a - 1].arti)}</small>${awal ? `<em>Juz ${juzDari(s, awal.n)} mulai di ayat ${awal.n}</em>` : ''}</span>${ik('lanjut', 20)}</a></li>`; }).join('')}</ol></section>
    <section class="simpan-surat"><h2>Dipakai tanpa internet</h2><p>Tulisan dan artinya tersimpan sendiri setelah surat ini dibuka. Suaranya bisa disimpan untuk satu qari, paling lama 7 hari sesuai izin Quran Foundation. Sesudah itu terhapus sendiri, dan bisa disimpan lagi.</p>${pilihQariSimpan(s)}<p class="kabar-simpan" aria-live="polite"></p></section>
    <section><h2>Belum diperiksa ustadz</h2><p>Terjemah tiap ayat dari Kementerian Agama RI. Arti per kata disusun Claude dengan bantuan program, dari data tata bahasa Al-Qur'an dan terjemah itu, jadi masih mungkin ada yang keliru.</p><div class="aksi"><button type="button" class="btn kedua" data-aksi="lembar">Kirim arti per kata ke ustadz</button></div><p class="kabar-lembar" aria-live="polite"></p></section></main>`;
  pasangAksi({ simpanSurat: el => simpanSurat(el, s), async lembar() { $('.kabar-lembar').textContent = await bagikanTeks(`Arti per kata ${x.nama}`, `Mohon diperiksa: arti per kata surat ${x.nama} (aplikasi Dengar Paham)\n\n${lembarSurat(x)}`); } });
  const q = $('#qari-simpan'); if (q) q.onchange = () => tandaiSimpan(s);
}
export const lembarSurat = x => x.ayat.map(a => `${a.n}. ${a.kata.map(k => `${k[0]} = ${k[1]}`).join(' | ')}`).join('\n');
// perkiraan ukuran dari lamanya bacaan
const LAJU_BIT = { husary: 128, sudais: 192, syuraim: 128, dosari: 128, alafasy: 128 };
const ukuranSurat = (s, id) => Math.max(1, Math.round(suratNo(s).ayat.reduce((j, a) => { const P = waktuMentah(s, id, a.n), z = P[P.length - 1]; return j + (z ? z[2] / 100 : a.kata.length * .8) + .6; }, 0) * LAJU_BIT[id] / 8192));
const bisaSimpan = () => Object.keys(LAJU_BIT);
function pilihQariSimpan(s) { const kini = LAJU_BIT[S.set.qari] ? S.set.qari : 'alafasy'; return `<div class="simpan-baris"><label><span class="tersembunyi">Qari yang disimpan</span><select id="qari-simpan">${bisaSimpan().map(id => `<option value="${id}" ${id === kini ? 'selected' : ''}>${qariId(id).pendek}, sekitar ${ukuranSurat(s, id)} MB</option>`).join('')}</select></label><button type="button" class="btn kedua" data-aksi="simpanSurat">${S.set.simpanSurat.includes(`${s}:${kini}`) ? 'Hapus' : 'Simpan'}</button></div>`; }
const tandaiSimpan = s => { $('[data-aksi=simpanSurat]').textContent = S.set.simpanSurat.includes(`${s}:${$('#qari-simpan').value}`) ? 'Hapus' : 'Simpan'; };
async function simpanSurat(el, s) {
  const id = $('#qari-simpan').value, k = `${s}:${id}`, x = suratNo(s), D = x.ayat.map(a => alamatAyat(qariId(id), s, a.n)[0]), kabar = t => { const e = $('.kabar-simpan'); if (e) e.textContent = t; }, nama = `${x.nama}, ${qariId(id).pendek}`;
  if (S.set.simpanSurat.includes(k)) { try { const w = await caches.open(WADAH); for (const u of D) await w.delete(u); } catch {} S.set.simpanSurat = S.set.simpanSurat.filter(y => y !== k); simpan(); tandaiSimpan(s); return kabar(`${nama} dihapus dari perangkat ini.`); }
  const pilih = $('#qari-simpan'); el.disabled = pilih.disabled = true; let n = 0; const sisa = [...D];
  try {
    const w = await caches.open(WADAH);
    await Promise.all([1, 2, 3, 4].map(async () => { while (sisa.length) { const u = sisa.shift(); if (!await w.match(u)) { const r = await fetch(u); if (!r.ok) throw new Error(u); await w.put(u, r); } n++; el.textContent = `${n}/${D.length}`; } }));
    S.set.simpanSurat = [...S.set.simpanSurat, k]; tandaiDisimpan(k); simpan(); navigator.storage?.persist?.(); el.textContent = 'Hapus'; kabar(`${nama} tersimpan sampai ${sampaiKapan(k)}. Bisa dipakai tanpa internet.`);
  } catch { sisa.length = 0; el.textContent = 'Lanjutkan'; kabar(`Baru ${n} dari ${D.length} ayat tersimpan. Periksa internet, lalu ketuk Lanjutkan.`); }
  el.disabled = pilih.disabled = false;
}

/* ---------- baca sambil mendengar ---------- */
const TAMPILAN = [['perkata', 'Arti per kata'], ['terjemah', 'Terjemah'], ['terus', 'Putar terus']];
let teruskan = 0; // bagian yang harus langsung berbunyi saat dibuka, karena "Putar terus" menyala
export function layarBaca(s, alamat = '') {
  s = +s; const x = suratNo(s), B = bagianSurat(s), J = x.ayat.length, tuju = /^a\d+$/.test(alamat) ? Math.min(Math.max(1, +alamat.slice(1)), J) : 0;
  const b = tuju ? bagianDari(s, tuju) : Math.min(Math.max(1, +alamat || 1), B.length), [aw, ak] = B[b - 1], id = () => S.set.qari, basmalah = aw === 1 && s !== 1 && s !== 9 ? suratNo(1).ayat[0] : null, lanjut = b < B.length;
  S.terakhir = [s, b]; simpan();
  const kataAyat = (a, no) => `<p class="ar pk" lang="ar" dir="rtl">${a.kata.map((k, i) => `<span class="kt${turun(k[0]) ? ' dalam' : ''}" data-aksi="kata" data-n="${no}" data-i="${i}"><span>${k[0]}</span><small lang="id" dir="ltr">${lipat(k[1])}</small></span>`).join(' ')}${no ? ` <span class="nomor-ayat" aria-hidden="true">\u06dd${angkaArab(no)}</span>` : ''}</p>`;
  app.innerHTML = `<header class="panggung f-quran"><div class="wadah"><div class="kepala">${kepala(x.nama, { balik: asal.cari || `#surat-${s}`, ke: `Juz ${juzDari(s, aw)}` })}</div>
    ${B.length > 1 ? `<div class="pindah">${b > 1 ? `<a href="#baca-${s}-${b - 1}" aria-label="Bagian sebelumnya">${ik('kembali')}</a>` : '<span></span>'}<label><span class="tersembunyi">Pilih bagian</span><select id="bagian">${B.map((r, i) => `<option value="${i + 1}" ${i + 1 === b ? 'selected' : ''}>${rentangAyat(r)}</option>`).join('')}</select></label>${lanjut ? `<a href="#baca-${s}-${b + 1}" aria-label="Bagian berikutnya">${ik('lanjut')}</a>` : '<span></span>'}</div>` : ''}</div></header>
  <main class="wadah isi baca dua-panel"><div class="kolom-baca"><div class="ruas tampilan" role="group" aria-label="Pilihan tampilan">${TAMPILAN.map(([k, t]) => `<button type="button" data-aksi="tampilan" data-k="${k}">${t}</button>`).join('')}</div>
    ${basmalah ? `<section class="ayat-baca basmalah" id="a0">${kataAyat(basmalah, 0)}</section>` : ''}
    ${x.ayat.slice(aw - 1, ak).map(a => `<section class="ayat-baca" id="a${a.n}"><div class="atas-ayat"><button type="button" data-aksi="ayat" data-n="${a.n}" aria-label="Dengar mulai ayat ${a.n}"><span class="bulat-kecil">${ik('putar', 20)}</span><b>Ayat ${a.n}</b></button><a class="tautan" href="#ayat-${s}-${a.n}" aria-label="Latih ayat ${a.n}">Latih</a></div>${kataAyat(a, a.n)}<p class="terjemah">${a.arti}</p>${a.catatan ? `<details class="lipat"><summary>Catatan kaki ${ik('lanjut', 18)}</summary><p class="catatan-kaki">${a.catatan}</p></details>` : ''}</section>`).join('')}
    <div class="usai-bagian"><p class="kabar-bagian" aria-live="polite"></p><div class="aksi">${lanjut ? `<a class="btn" href="#baca-${s}-${b + 1}" data-aksi="tandaiBaca">Lanjut ke ${rentangAyat(B[b]).toLowerCase()}</a>` : `<a class="btn" href="#surat-${s}" data-aksi="tandaiBaca">Selesai membaca ${x.nama}</a>`}</div></div>
    </div><aside class="panel-baca"><section class="kata-kini"><h2>Kata yang dibaca</h2><div class="isi-kata"><p class="redup">Putar suaranya, atau pilih satu kata. Artinya tampil besar di sini.</p></div></section>
    <section class="loncat-ayat"><h2>Pindah ke ayat</h2><div class="loncat">${x.ayat.slice(aw - 1, ak).map(a => `<button type="button" data-aksi="keAyat" data-n="${a.n}">${a.n}</button>`).join('')}</div></section>
    <section class="rak"><h2>Latih ${B.length > 1 ? 'bagian ini' : 'surat ini'}</h2><ul><li><a href="#ayat-${s}-${(x.ayat.slice(aw - 1, ak).find(a => ['ulang', 'mulai', 'baru'].includes(status(s, a.n).kode)) || x.ayat[aw - 1]).n}"><span class="nama"><b>Latih per ayat</b><small>Dengar, kenali katanya, lalu uji</small></span>${ik('lanjut', 20)}</a></li><li><a href="#simak-${s}-${b}"><span class="nama"><b>Simak tanpa teks</b><small>Arti tiap kata muncul saat dibaca qari</small></span>${ik('lanjut', 20)}</a></li><li><a href="#tes-${s}-b${b}"><span class="nama"><b>Tes tanpa teks</b><small>${Math.min(20, ak - aw + 1)} soal, qari acak</small></span>${ik('lanjut', 20)}</a></li></ul></section>
    <p class="ingat">Ketuk kata mana saja untuk mendengarnya. Terjemah dari Kementerian Agama RI. Arti per kata disusun Claude, belum diperiksa ustadz.</p></aside></main>
  <div class="pemutar f-quran"><div class="wadah">${kendali(pilihQari())}</div></div>`;
  const kotak = n => $(`#a${n}`), kataDi = n => $$('.kt', kotak(n)), utama = $('.baca');
  let main = tuju || aw, disentuh = 0;
  const tandai = () => { utama.dataset.terjemah = S.set.terjemah ? 'ya' : 'tidak'; $$('.tampilan button').forEach(e => e.setAttribute('aria-pressed', !!S.set[e.dataset.k])); pasangKata(); };
  // halaman mengikuti kata yang sedang dibaca, kecuali baru saja digeser sendiri
  const geser = (e, tengah) => { if (!e || Date.now() - disentuh < 3500) return; const r = e.getBoundingClientRect(), bawah = innerHeight - 124; if (tengah ? r.top < 8 || r.bottom > bawah : true) scrollTo({ top: Math.max(0, scrollY + r.top - (tengah ? innerHeight * .28 : 14)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  // panel di kanan, hanya tampak di layar lebar: kata yang sedang dibaca, besar
  const tampilKata = (n, i) => { const k = (n ? x.ayat[n - 1] : basmalah).kata[i], e = $('.isi-kata'); if (k && e) e.innerHTML = `<p class="ar" lang="ar" dir="rtl">${k[0]}</p><p class="arti-besar">${k[1]}</p><small>${n ? `Ayat ${n}, kata ke-${i + 1}` : 'Basmalah'}</small>`; };
  const nyalakan = n => { $$('.ayat-baca.berbunyi').forEach(e => e.classList.remove('berbunyi')); kotak(n).classList.add('berbunyi'); };
  function selesaiBagian() {
    catatBaca(s, b); const baru = tuntas('quran'); main = aw;
    if (S.set.terus && lanjut) { teruskan = b + 1; return pergi(`#baca-${s}-${b + 1}`); }
    $('.kabar-bagian').textContent = `${lanjut ? 'Bagian ini' : x.nama} selesai.${baru ? ' Pohon kurma hari ini sudah tumbuh.' : ''}`; $('.usai-bagian').scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function putarAyat(n) {
    const bas = n === 0, el = kataDi(n), sm = bas ? [1, 1] : [s, n]; if (!bas) main = n; if (n < ak) siapkanAyat(id(), s, bas ? 1 : n + 1).catch(() => {});
    mainkan(siapkanAyat(id(), ...sm), lama => {
      const w = ujungkan(waktu(id(), ...sm), lama), sinar = nyala(w, null, el); let akhir = -1;
      return { dari: Math.max(0, w[0][0] - 60), tiap(t) { sinar(t); const i = (kataPada(w, t) || [-1])[0]; if (t !== Infinity && i >= 0 && i !== akhir) { akhir = i; geser(el[i], true); tampilKata(n, i); } }, selesai() { el.forEach(e => e.classList.remove('kini')); bas ? putarAyat(1) : n < ak ? putarAyat(n + 1) : selesaiBagian(); } };
    });
    nyalakan(n); geser(kotak(n), false);
  }
  const mulai = n => { disentuh = 0; $('.kabar-bagian').textContent = ''; putarAyat(n === 1 && basmalah ? 0 : n); };
  pasangAksi({
    laju: gantiLaju, putar() { sedangMain() ? berhenti() : mulai(main); },
    ayat(el) { const n = +el.dataset.n; sedangMain() && kotak(n).classList.contains('berbunyi') ? berhenti() : mulai(n); },
    kata(el) { const n = +el.dataset.n, i = +el.dataset.i, sm = n ? [s, n] : [1, 1]; if (n) main = n; tampilKata(n, i); putarPenggal(id(), ...sm, [i], () => el.classList.remove('kini'), i, kataDi(n)); },
    keAyat(el) { disentuh = Date.now(); main = +el.dataset.n; const e = kotak(main); $$('.dituju').forEach(y => y.classList.remove('dituju')); e.classList.add('dituju'); e.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
    tampilan(el) { const k = el.dataset.k; S.set[k] = !S.set[k]; simpan(); tandai(); }, tandaiBaca() { catatBaca(s, b); }
  });
  $('#bagian')?.addEventListener('change', e => pergi(`#baca-${s}-${e.target.value}`));
  for (const k of ['touchmove', 'wheel']) utama.addEventListener(k, () => { disentuh = Date.now(); }, { passive: true });
  saatGantiQari(() => siapkanAyat(id(), s, main).catch(() => {})); tandai(); siapkanAyat(id(), ...(basmalah && !tuju ? [1, 1] : [s, main])).catch(() => {});
  if (teruskan === b && !tuju) { teruskan = 0; setTimeout(() => location.hash === `#baca-${s}-${b}` && mulai(aw), 350); } else teruskan = 0;
  if (tuju) setTimeout(() => { const e = kotak(tuju); if (e) { e.scrollIntoView({ block: 'start' }); e.classList.add('dituju'); } }, 60);
}
const catatBaca = (s, b) => { const l = S.baca[s] = S.baca[s] || []; if (!l.includes(b)) l.push(b); simpan(); };
