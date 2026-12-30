// Al-Hadits: 39 hadis al-Arba'in an-Nawawiyyah yang ada di Kutubus Sittah. Matannya dibacakan manusia, dipelajari per penggal, lalu dilatih.
import { gambar } from './gambar.js';
import { app, $, $$, S, simpan, ik, acak, kepala, tandaiOpsi, pujian, tuntas, pasangAksi, pergi, nilaiKotak, bagikanTeks, tanggal } from './alat.js';
import { siapkanPotongan, ambilPotongan, mainkan, berhenti, sedangMain, galat, WADAH } from './suara.js';
import { kepalaFokus, panggung, kendali, gantiLaju, layarUsai, bilahNilai, ombak } from './bingkai.js';
import { denganIsi, berkas } from './latihan.js';
import { lipat, pasangKata } from './perkata.js';
import { kataDibaca, daftarKata, hitungKata, kataPada, tungguKata } from './hadits-kata.js';
import { ambilHadis, halamanHadis } from './hadits-sumber.js';
import { DAFTAR, JUMLAH, SUARA, UKURAN } from '../data/hadis/daftar.js';

export const NAMA_HADITS = 'Al-Hadits';
export const KITAB = { B: ['Sahih al-Bukhari', 'bukhari'], M: ['Sahih Muslim', 'muslim'], D: ['Sunan Abu Dawud', 'abudawud'], T: ['Sunan at-Tirmidzi', 'tirmidhi'], N: ['Sunan an-Nasa\'i', 'nasai'], I: ['Sunan Ibnu Majah', 'ibnmajah'] };
// hadis di luar enam kitab, disebut menurut perawinya seperti di HadeethEnc
export const KITAB_LAIN = { a: 'Ahmad', m: 'Malik', h: 'Ibnu Hibban', z: 'Ibnu Khuzaimah', k: 'al-Hakim', b: 'al-Baihaqi', q: 'ad-Daraquthni', t: 'ath-Thabrani', r: 'ad-Darimi', y: 'Abu Ya\'la', d: 'adh-Dhiya\' al-Maqdisi', s: 'Ibnu Abi Syaibah', i: 'Ibnu Abi \'Ashim', j: 'al-Bazzar', f: 'Abdurrazzaq', g: 'Sa\'id bin Manshur', c: 'al-Khaththabi', e: 'Ibnu Abi Hatim', w: 'Ibnu Jarir ath-Thabari', x: 'adz-Dzahabi', u: 'Abdullah bin Ahmad', n: 'an-Nasa\'i dalam al-Kubra', v: 'Kitab al-Hujjah', o: 'al-Bukhari di luar Sahih-nya', p: 'Ibnu Mandah', l: 'Ibnu Sa\'d' };
let D = null;
export const bukaHadis = async () => D || (D = (await berkas('hadis/arbain')).ARBAIN);
export const hadisNo = n => D?.find(h => h.n === +n);
export const adaHadis = n => DAFTAR.some(h => h[0] === +n);
const paham = n => (S.hadits[n]?.b || 0) >= .8, HURUF = /[\u0621-\u064a]/;
export const hadisPaham = () => DAFTAR.filter(h => paham(h[0])).length;
const berikut = () => DAFTAR.find(h => !paham(h[0])) || null;
export function kartuHadits() { const h = berikut(), n = hadisPaham(); return h ? { nama: `Hadis ${h[0]}: ${h[1]}`, ket: n ? `${n} dari ${DAFTAR.length} hadis sudah dipahami` : 'Dari Kutubus Sittah, dengan bacaan per penggal', ke: `#hadis-${h[0]}` } : { nama: 'Semua hadis sudah dipahami', ket: 'Ulangi lewat tes, atau jelajahi hadis lain', ke: '#hadits' }; }

/* ---------- kitab dan nomor ---------- */
export const rujukan = di => di.split(' ').filter(Boolean).map(x => ({ k: x[0], nama: KITAB[x[0]]?.[0] || KITAB_LAIN[x[0]], lain: !KITAB[x[0]], no: x.slice(1).split(',').filter(Boolean) }));
export const singkat = di => rujukan(di).map(r => r.lain ? r.nama : `${r.nama.replace(/^(Sahih|Sunan) (al-)?/, '')}${r.no.length ? ` ${r.no[0]}` : ''}`).join(', ');
export const sebutRujukan = di => { const l = rujukan(di); return l[0]?.lain ? `Riwayat ${l.length > 1 ? `${l.slice(0, -1).map(r => r.nama).join(', ')} dan ${l[l.length - 1].nama}` : l[0].nama}` : l.map(r => `${r.nama}${r.no.length ? ` ${r.no[0]}` : ''}`).join(', '); };
export const sebutKitab = di => { const l = rujukan(di).map(r => r.nama); return l.length > 1 ? `${l.slice(0, -1).join(', ')} dan ${l[l.length - 1]}` : l[0]; };
const T = (u, t) => `<a class="tautan" href="${u}" target="_blank" rel="noopener">${t}</a>`;

/* ---------- penggal: [[kata Arab, arti, nomor kata], ...] ---------- */
export function pecah(h) {
  if (h.P) return h.P; const W = [], baru = new Set();
  for (const b of h.ar.split('\n')) { baru.add(W.length); for (const w of b.split(' ')) if (HURUF.test(w)) W.push(w); else if (w && W.length) W[W.length - 1] += ` ${w}`; }
  let i = 0; h.baru = new Set(); h.P = h.kata.split('//').map((p, k) => { if (k && baru.has(i)) h.baru.add(k); const H = []; let tunda = [], a = i; for (const m of p.split('|')) { if (!tunda.length) a = i; tunda.push(W[i++]); if (m === '+') continue; H.push([tunda.join(' '), m, a]); tunda = []; } return H; });
  return h.P;
}
const bersih = w => w.replace(/[«»،؛:.!؟{}"\-]+/g, '').trim(), tulis = P => P.map(x => bersih(x[0])).join(' ');
const jaga = w => w.replace(/&/g, '&amp;').replace(/</g, '&lt;'); // tulisannya datang dari layanan luar
const kataHTML = (P, { sorot = -1, kosong = -1, arti = true } = {}) => P.map(([w, m, i]) => `<span class="kt${i === sorot ? ' sorot' : ''}"><span>${i === kosong ? '<i class="rumpang-kata"></i>' : jaga(w)}</span>${arti ? `<small lang="id" dir="ltr">${lipat(m)}</small>` : ''}</span>`).join(' ');

/* ---------- suara: rekaman IslamHouse.com, diambil hanya bagian hadis itu ---------- */
const R = 'https://d1.islamhouse.com/data/ar/ih_sounds/chain_01/Almtoon_Al3lmeeh/AlArb3un_AlNuweh/ar_AlArb3un_AlNuweh_', LAJU = 8000, LEBIH = .6;
export const PEMBACA = [{ id: 'd', nama: 'Hamad ad-Duraihim', u: R + 'Duraihim.mp3', awal: 16737 }, { id: 'f', nama: 'Yasir al-Failakawi', u: R + 'Failkawy.mp3', awal: 16830 }];
const pembaca = id => PEMBACA.find(p => p.id === id) || PEMBACA[0], kini = () => pembaca(S.set.pembaca).id;
const bita = (h, id) => { const w = h[id], p = pembaca(id); return [Math.max(p.awal, Math.floor(p.awal + (w[0] - LEBIH) * LAJU)), Math.ceil(p.awal + (w[0] + w[w.length - 1] / 100 + LEBIH) * LAJU)]; };
const alamatPotong = (h, id) => new URL(`hadis/${id}-${h.n}.mp3`, document.baseURI).href;
// hasilnya [alamat bunyi, detik rekaman pada awal bunyi itu]. Kalau potongannya gagal diambil, rekamannya diputar langsung dari situsnya.
export const siapkanHadis = (h, id = kini()) => { const [a, z] = bita(h, id), p = pembaca(id); return siapkanPotongan(alamatPotong(h, id), p.u, a, z).then(u => [u, (a - p.awal) / LAJU]).catch(e => { if (navigator.onLine === false) throw e; return [p.u, 0]; }); };
const teksHadis = h => h.teks ||= kataDibaca(pecah(h), h.baca), letakPenggal = (h, id, dasar) => pecah(h).map((_, k) => ({ k, a: h[id][0] + h[id][1 + k * 2] / 100 - dasar, z: h[id][0] + h[id][2 + k * 2] / 100 - dasar })).filter(x => x.z - x.a > .2);
export const siapkanKata = (h, id = kini()) => siapkanHadis(h, id).then(([, d]) => d ? hitungKata(alamatPotong(h, id), letakPenggal(h, id, d), teksHadis(h)) : false);
// bunyikan penggal a sampai b. tiap(k, i): nomor penggal dan nomor kotak kata yang sedang dibaca
export function bunyikanHadis(h, a = 0, b = pecah(h).length - 1, { id = kini(), tiap, selesai } = {}) {
  const w = h[id], mulai = k => w[1 + k * 2], akhir = k => w[2 + k * 2]; let dasar = 0, lalu = '';
  mainkan(siapkanHadis(h, id).then(async ([u, d]) => { dasar = d; if (tiap && d) await tungguKata(hitungKata(alamatPotong(h, id), letakPenggal(h, id, d), teksHadis(h))); return u; }), () => ({ wajib: !dasar,
    dari: Math.max(0, (w[0] + mulai(a) / 100 - dasar - .06) * 1000), sampai: (w[0] + akhir(b) / 100 - dasar + .14) * 1000, selesai,
    tiap: tiap && (t => { if (t === Infinity) return; const c = (t / 1000 + dasar - w[0]) * 100 + 8; let k = a; while (k < b && mulai(k + 1) <= c) k++; const x = kataPada(daftarKata(alamatPotong(h, id), letakPenggal(h, id, dasar), teksHadis(h)), t / 1000 + .03, a, b), [q, i] = x ? [x[1], x[2]] : [k, -1]; if (`${q}.${i}` !== lalu) { lalu = `${q}.${i}`; tiap(q, i); } })
  }));
}
const pilihPembaca = () => `<label class="qari" for="pembaca"><span class="tersembunyi">Pembaca</span><select id="pembaca">${PEMBACA.map(p => `<option value="${p.id}" ${p.id === kini() ? 'selected' : ''}>${p.nama}</option>`).join('')}</select></label>`;
const saatGanti = f => { const e = $('#pembaca'); if (e) e.onchange = () => { berhenti(); S.set.pembaca = e.value; simpan(); f(); }; };

/* ---------- menu Al-Hadits ---------- */
const KELOMPOK = [['Dasar agama', [1, 2, 3, 4, 5, 6, 7, 8]], ['Halal, haram, dan hati-hati', [9, 10, 11, 12, 14, 32, 39]], ['Akhlak', [13, 15, 16, 17, 18, 20, 27, 35]], ['Iman dan amal', [19, 21, 22, 23, 25, 26, 29, 34, 36]], ['Allah berfirman dalam hadis qudsi', [24, 37, 38, 42]], ['Pegangan hidup', [28, 31, 40]]];
export function layarHadits() {
  const n = hadisPaham(), b = berikut(), J = DAFTAR.length, no = Object.fromEntries(DAFTAR.map(h => [h[0], h]));
  const baris = i => { const h = no[i], r = S.hadits[i]; return `<li class="${paham(i) ? 'paham' : r ? 'mulai' : ''}"><a href="#hadis-${i}"><span class="tanda"></span><span class="nama"><b>${h[1]}</b><small>Hadis ${i}. ${singkat(h[2])}</small></span>${r?.b ? `<span class="skor-hadis">${Math.round(r.b * 100)}%</span>` : ik('lanjut', 20)}</a></li>`; };
  app.innerHTML = `${kepalaFokus('hadits', NAMA_HADITS, 'Sabda Nabi &#xFDFA; dari Kutubus Sittah, didengar lalu dipahami.')}
  <main class="wadah tumpuk"><p class="kabar">${n ? `<b>${n}</b> dari ${J} hadis sudah Anda pahami.` : `Mulai dari ${J} hadis pilihan Imam an-Nawawi. Dengar bacaannya per penggal, kenali katanya, lalu latih.`}</p>${bilahNilai(n / J)}
    <div class="aksi">${b ? `<a class="btn" href="#hadis-${b[0]}">${n ? 'Lanjut' : 'Mulai'}: ${b[1]}</a>` : ''}<a class="btn kedua" href="#hadis-tes">Tes campuran</a></div>
    <section class="rak"><h2>Lebih banyak hadis</h2><ul>
      <li><a href="#hadis-jelajah">${gambar('cari')}<span class="nama"><b>Jelajahi dan cari</b><small>${JUMLAH.toLocaleString('id-ID')} hadis dengan arti per kata, ${SUARA.toLocaleString('id-ID')} dibacakan penutur asli</small></span>${ik('lanjut', 20)}</a></li>
      <li><a href="#hadis-kitab">${gambar('hadits')}<span class="nama"><b>Mengenal Kutubus Sittah</b><small>Enam kitab, tingkatannya, dan arti sahih atau hasan</small></span>${ik('lanjut', 20)}</a></li></ul></section>
    <section><h2>Hadis pilihan</h2><p>Dari al-Arba'in an-Nawawiyyah, kitab yang biasa dibaca lebih dulu di banyak halaqah dan pesantren.</p></section>
    ${KELOMPOK.map(([g, l]) => `<section class="kelompok-hadis"><h3>${g}</h3><ol class="daftar">${l.map(baris).join('')}</ol></section>`).join('')}
    <section class="simpan-surat"><h2>Dipakai tanpa internet</h2><p>Tulisan dan artinya tersimpan sendiri setelah dibuka. Suaranya bisa disimpan sekaligus.</p><div class="simpan-baris"><label><span class="tersembunyi">Pembaca yang disimpan</span><select id="simpan-pembaca">${PEMBACA.map(p => `<option value="${p.id}">${p.nama}, sekitar ${UKURAN[p.id]} MB</option>`).join('')}</select></label><button type="button" class="btn kedua" data-aksi="simpanSuara"></button></div><p class="kabar-simpan" aria-live="polite"></p></section>
    <p class="ingat">Tiga hadis al-Arba'in tidak masuk daftar ini karena lafaznya tidak berasal dari Kutubus Sittah: <a class="tautan" href="#hadis-lihat-66510">nomor 30 (ad-Daraquthni)</a>, <a class="tautan" href="#hadis-lihat-66532">nomor 33 (al-Baihaqi)</a>, dan <a class="tautan" href="#hadis-lihat-66535">nomor 41 (kitab al-Hujjah)</a>. Ketuk nomornya untuk membaca dan mendengarnya. Teks, terjemah, dan derajat dari ${T('https://hadeethenc.com/id/home', 'HadeethEnc.com')}. Bacaannya dari ${T('https://islamhouse.com/ar/audios/4458/', 'IslamHouse.com')}.</p></main>`;
  const pilih = $('#simpan-pembaca'), tombol = $('[data-aksi=simpanSuara]'), tandai = () => { tombol.textContent = S.set.simpanHadis.includes(pilih.value) ? 'Hapus' : 'Simpan'; };
  pilih.value = kini(); pilih.onchange = tandai; tandai();
  pasangAksi({ async simpanSuara() {
    const id = pilih.value, p = pembaca(id), kabar = t => { const e = $('.kabar-simpan'); if (e) e.textContent = t; }; tombol.disabled = pilih.disabled = true; let jadi = 0;
    try {
      const L = await bukaHadis(), w = await caches.open(WADAH);
      if (S.set.simpanHadis.includes(id)) { for (const h of L) await w.delete(alamatPotong(h, id)); S.set.simpanHadis = S.set.simpanHadis.filter(x => x !== id); simpan(); kabar(`Suara ${p.nama} dihapus dari perangkat ini.`); }
      else {
        const sisa = [...L]; await Promise.all([1, 2, 3].map(async () => { while (sisa.length) { const h = sisa.shift(), a = alamatPotong(h, id); if (!await w.match(a)) await w.put(a, new Response(await ambilPotongan(p.u, ...bita(h, id)), { headers: { 'Content-Type': 'audio/mpeg' } })); jadi++; tombol.textContent = `${jadi}/${L.length}`; } }));
        S.set.simpanHadis = [...S.set.simpanHadis, id]; simpan(); navigator.storage?.persist?.(); kabar(`Suara ${p.nama} tersimpan. Bisa dipakai tanpa internet.`);
      }
      tandai();
    } catch { kabar(`Baru ${jadi} dari ${JUMLAH_BELAJAR} hadis tersimpan. Periksa internet, lalu ketuk Lanjutkan.`); tombol.textContent = 'Lanjutkan'; }
    tombol.disabled = pilih.disabled = false;
  } });
}
const JUMLAH_BELAJAR = DAFTAR.length;

/* ---------- halaman satu hadis ---------- */
const TAMPILAN = [['perkata', 'Arti per kata'], ['terjemah', 'Terjemah'], ['terus', 'Putar terus']];
// kalimat seperti An-Nawawi berkata, "Hadis hasan." diringkas menjadi satu kata, kalimat aslinya tetap ditampilkan
const capDerajat = d => d.length < 22 ? d : /(^|\W)(ḥasan|hasan)\W/i.test(d) && !/sahih|ṣaḥīḥ|da'?if/i.test(d) ? 'Hasan' : 'Lihat keterangan';
export const kartuRujukan = h => `<section class="rujukan"><div class="derajat"><small>Derajat menurut HadeethEnc</small><b>${jaga(capDerajat(h.derajat))}</b>${capDerajat(h.derajat) === h.derajat ? '' : `<small>${jaga(h.derajat)}</small>`}</div>
  <dl><div><dt>${rujukan(h.di)[0]?.lain ? 'Diriwayatkan' : 'Kitab'}</dt><dd>${rujukan(h.di).map(r => `${r.nama}${r.no.length ? ` no.&nbsp;${r.no.join(' dan&nbsp;')}` : ''}`).join('<br>')}</dd></div>${h.dari ? `<div><dt>Dari sahabat</dt><dd>${jaga(h.dari)}</dd></div>` : ''}${h.nilai ? `<div><dt>Penilaian ulama</dt><dd>${h.nilai.map(([p, n]) => `${p}: ${n}`).join('<br>')}</dd></div>` : ''}<div><dt>Menurut HadeethEnc</dt><dd>${jaga(h.hr)}</dd></div></dl>
  ${h.beda ? `<p class="beda"><b>Penilaiannya berbeda-beda.</b> ${h.beda} <small>Dari Ibnu Rajab, Jami' al-'Ulum wal-Hikam.</small></p>` : ''}${h.catatan ? `<p>${h.catatan}</p>` : ''}${h.harakat ? `<p>Harakat yang tampaknya salah ketik di naskah sumber: ${h.harakat.map(([a, b]) => `<bdi lang="ar" class="ar-biasa">${a}</bdi> dibaca <bdi lang="ar" class="ar-biasa">${b}</bdi>`).join(', ')}.</p>` : ''}
  <p class="tautan-rujukan">${T(halamanHadis(h.id), 'Buka di HadeethEnc.com')}${rujukan(h.di).filter(r => r.no.length).slice(0, 1).map(r => T(`https://sunnah.com/${KITAB[r.k][1]}:${r.no[0]}`, 'Cocokkan di sunnah.com')).join('')}</p></section>`;
export const teksBagikan = (h, judul) => `${judul}\n\n${h.ar}\n\n${h.arti}\n\n${h.di && !rujukan(h.di)[0]?.lain ? rujukan(h.di).map(r => `${r.nama}${r.no.length ? ` no. ${r.no.join(' dan ')}` : ''}`).join(', ') : h.hr.replace(/\.$/, '')}. Derajat: ${h.derajat}.\nTeks dan terjemah: HadeethEnc.com, ${halamanHadis(h.id)}`;
// penjelasan dan faedah diambil dari HadeethEnc saat dibuka, lalu tersimpan di HP
export const lipatPenjelasan = '<details class="lipat penjelasan"><summary>Penjelasan dan faedah ' + ik('lanjut', 18) + '</summary><div class="isi-penjelasan"><p class="ingat">Mengambil dari HadeethEnc.com...</p></div></details>';
const alinea = t => t.split(/\n+/).filter(x => x.trim()).map(x => `<p>${x}</p>`).join(''), aman = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const isiPenjelasan = x => `${x.jelas ? alinea(aman(x.jelas)) : ''}${x.faedah.length ? `<h3>Faedah</h3><ol class="faedah">${x.faedah.map(f => `<li>${aman(f)}</li>`).join('')}</ol>` : ''}<p class="ingat">Penjelasan dan faedah dari HadeethEnc.com, tidak diubah.</p>`;
export function pasangPenjelasan(id) {
  const d = $('.penjelasan'); if (!d) return; let sudah = false;
  d.addEventListener('toggle', async () => { if (!d.open || sudah) return; sudah = true; const isi = $('.isi-penjelasan', d); try { const [x] = await ambilHadis([id]); if (!x) throw 0; isi.innerHTML = isiPenjelasan(x); } catch { sudah = false; isi.innerHTML = '<p>Belum bisa diambil. Periksa internet, lalu buka lagi bagian ini.</p>'; } });
}
/* ---------- membaca satu hadis, dipakai juga oleh halaman Jelajahi ---------- */
let teruskan = '';
// h: { P: penggal, matan: penggal pertama sesudah sanad, baru: penggal yang mengawali baris baru, baca: lafaz yang dibaca bila berbeda, arti, ... }
// o: { judul, balik, ke, atas, bawah, lalu, lanjut, alamat, suara, tombol, usai, ingat, bagi }. suara: { nama, pilih, terbaca(k), diam(k): perlu ditandai tidak dibacakan, bunyikan(a, b, opsi), siapkan() }, atau null bila hadisnya belum punya bacaan
export function layarBacaan(h, o) {
  const P = h.P, s = o.suara, panah = (ke, ikon, t) => ke ? `<a href="${ke}" aria-label="${t}">${ik(ikon)}</a>` : '';
  app.innerHTML = `<header class="panggung f-hadits"><div class="wadah"><div class="kepala">${kepala(o.judul, { balik: o.balik, ke: o.ke })}</div>
    <div class="kepala-hadis"><div>${o.atas ? `<p class="tema-hadis">${o.atas}</p>` : ''}<p class="dari-hadis">${o.bawah}</p></div><div class="panah-hadis">${panah(o.lalu, 'kembali', 'Hadis sebelumnya')}${panah(o.lanjut, 'lanjut', 'Hadis berikutnya')}</div></div></div></header>
  <main class="wadah isi baca hadis${s ? '' : ' tanpa-suara'}"><div class="ruas tampilan" role="group" aria-label="Pilihan tampilan">${TAMPILAN.filter(([k]) => s || k !== 'terus').map(([k, t]) => `<button type="button" data-aksi="tampilan" data-k="${k}">${t}</button>`).join('')}</div>
    <div class="matan">${P.map((p, k) => { const t = `class="penggal${k < h.matan ? ' sanad' : ''}${h.baru.has(k) ? ' riwayat' : ''}"`, isi = `<span class="pk" lang="ar" dir="rtl">${kataHTML(p)}</span>${h.baca?.[k] ? `<span class="dibaca">Dibaca: <bdi lang="ar" dir="rtl">${h.baca[k]}</bdi></span>` : s?.diam?.(k) ? '<span class="dibaca">Tidak dibacakan di rekamannya</span>' : ''}`; return s ? `<button type="button" ${t} data-aksi="penggal" data-k="${k}">${isi}</button>` : `<div ${t}>${isi}</div>`; }).join('')}</div>
    <section class="terjemah-hadis terjemah"><h2 class="kecil">Terjemah</h2>${alinea(aman(h.arti))}</section>
    ${kartuRujukan(h)}${lipatPenjelasan}
    <div class="usai-bagian"><p class="kabar-bagian" aria-live="polite"></p><div class="aksi">${o.tombol}<button type="button" class="btn kedua" data-aksi="bagi">${ik('kirim', 20)}Bagikan</button></div></div>
    <p class="ingat">${o.ingat}</p></main>
  ${s ? `<div class="pemutar f-hadits"><div class="wadah">${kendali(s.pilih)}</div></div>` : ''}`;
  const utama = $('.baca'), kotak = k => $(`.penggal[data-k="${k}"]`); let main = 0, disentuh = 0;
  const tandai = () => { utama.dataset.terjemah = S.set.terjemah ? 'ya' : 'tidak'; $$('.tampilan button').forEach(e => e.setAttribute('aria-pressed', !!S.set[e.dataset.k])); pasangKata(); };
  // seperti di Al-Qur'an: yang menyala hanya kata yang sedang dibaca
  const nyala = (k, i = -1) => { main = k; padam(); const g = kotak(k); if (!g) return; g.classList.add('kini'); if (i === -2) return; const e = g.querySelectorAll('.kt')[i] || g; if (e !== g) e.classList.add('kini'); if (Date.now() - disentuh < 3500) return; const r = e.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 130) scrollTo({ top: Math.max(0, scrollY + r.top - innerHeight * .3), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const padam = () => $$('.matan .kini').forEach(e => e.classList.remove('kini'));
  function utuh(a) {
    disentuh = 0; $('.kabar-bagian').textContent = '';
    s.bunyikan(a, P.length - 1, { tiap: nyala, selesai() { padam(); main = 0; o.usai(); const baru = tuntas('kajian'); if (S.set.terus && o.terus) { teruskan = o.terus; return pergi(o.terus); } $('.kabar-bagian').textContent = `Selesai didengar.${baru ? ' Pohon kurma hari ini sudah tumbuh.' : o.sesudah || ''}`; } }); nyala(a);
  }
  pasangAksi({
    laju: gantiLaju, putar() { if (sedangMain()) { berhenti(); padam(); } else utuh(main); },
    penggal(el) { const k = +el.dataset.k; if (sedangMain() && el.classList.contains('kini')) { berhenti(); return padam(); } if (!s.terbaca(k)) { berhenti(); padam(); return galat(`Penggal ini tidak dibaca di rekaman ${s.nama()}.`); } disentuh = Date.now(); s.bunyikan(k, k, { tiap: nyala, selesai: padam }); nyala(k); },
    tampilan(el) { const k = el.dataset.k; S.set[k] = !S.set[k]; simpan(); tandai(); }, async bagi() { $('.kabar-bagian').textContent = await bagikanTeks(...o.bagi()); }
  });
  for (const k of ['touchmove', 'wheel']) utama.addEventListener(k, () => { disentuh = Date.now(); }, { passive: true });
  saatGanti(() => { padam(); s.siapkan().catch(() => {}); }); tandai(); pasangPenjelasan(h.id); s?.siapkan().catch(() => {});
  if (s && teruskan === o.alamat) { teruskan = ''; setTimeout(() => location.hash === o.alamat && utuh(0), 400); } else teruskan = '';
}
export function layarHadis(n) {
  const h = hadisNo(n), J = DAFTAR.map(x => x[0]), i = J.indexOf(h.n), lalu = J[i - 1], lanjut = J[i + 1]; pecah(h);
  layarBacaan(h, {
    judul: `Hadis ${h.n}`, balik: '#hadits', ke: `${i + 1} dari ${J.length}`, atas: h.tema, bawah: `Dari ${h.dari}`, alamat: `#hadis-${h.n}`, lalu: lalu && `#hadis-${lalu}`, lanjut: lanjut && `#hadis-${lanjut}`, terus: lanjut && `#hadis-${lanjut}`,
    suara: { pilih: pilihPembaca(), nama: () => pembaca(kini()).nama, terbaca: k => terbaca(h, k), bunyikan: (a, b, opsi) => bunyikanHadis(h, a, b, opsi), siapkan: () => siapkanKata(h, kini()) },
    usai() { const r = S.hadits[h.n] = S.hadits[h.n] || {}; r.d = (r.d || 0) + 1; r.t = tanggal(); simpan(); }, sesudah: ' Sekarang coba latih.',
    tombol: `<a class="btn" href="#hadis-${h.n}-latih">Latih hadis ini</a>`, bagi: () => [`Hadis ${h.n}`, teksBagikan(h, `Hadis ${h.n}: ${h.tema}`)],
    ingat: `Ketuk satu penggal untuk mendengarnya. Baris yang redup adalah sanad, yaitu siapa yang meriwayatkan. Arti per kata disusun Claude dan belum diperiksa ustadz.${h.baca ? ' Pembacanya mengikuti kitab al-Arba\'in. Kalau lafaznya sedikit berbeda dengan teks HadeethEnc, bedanya ditulis di bawah penggalnya.' : ''}`
  });
}

/* ---------- menyusun soal ---------- */
const inti = m => m.toLowerCase().replace(/^(dan|maka|lalu|yang|dengan|untuk|kepada|dari|di|sungguh|hendaklah) /g, '').replace(/^(yang|dengan|untuk|kepada|dari|di|hendaklah) /g, '').replace(/(nya|ku|mu| kalian| mereka)$/, '');
const semuaKunci = () => D.flatMap(h => { const P = pecah(h); return h.kunci.map(i => { let k = P.findIndex((p, x) => p.some(w => w[2] === i)); const w = P[k].find(x => x[2] === i); return { h, i, k, ar: bersih(w[0]), arti: w[1] }; }); });
const mirip = (a, b) => { const x = inti(a.arti), y = inti(b.arti); return x === y || x.includes(y) || y.includes(x) || a.ar === b.ar; };
function pengecoh(q, n, dekat) { const h = [], semua = semuaKunci(); for (const y of [...acak(semua.filter(x => x.h === q.h)), ...acak(semua.filter(x => dekat && dekat(x))), ...acak(semua)]) { if (h.length === n) break; if (!mirip(q, y) && !h.some(z => mirip(z, y))) h.push(y); } return h; }
const lama = (h, k, id = kini()) => (h[id][2 + k * 2] - h[id][1 + k * 2]) / 100;
const arabBesar = isi => `<p class="besar panjang pk" lang="ar" dir="rtl">${isi}</p>`;
// ada penggal yang tidak dibaca pembacanya, misalnya sanad hadis 26 di rekaman al-Failakawi. Lamanya nol.
const terbaca = (h, k, id = kini()) => lama(h, k, id) > .3;
// dan ada yang dibaca jauh lebih panjang, misalnya ayat di hadis 29 yang beliau baca sampai selesai. Untuk soal, keduanya memakai rekaman ad-Duraihim.
const wajar = (h, k, id) => terbaca(h, k, id) && lama(h, k, id) / pecah(h)[k].length < 2.6;
const bunyi = (h, a, b = a, id = kini()) => () => bunyikanHadis(h, a, b, { id: wajar(h, a, id) ? id : 'd' });
// soal yang mencocokkan bunyi dengan tulisan hanya memakai penggal yang lafaznya sama persis dengan bacaannya
const persis = (h, k) => !h.baca?.[k];
const penggalMatan = h => pecah(h).map((p, k) => ({ p, k, n: p.length })).filter(x => x.k >= h.matan);
const SOAL = {
  // dengar awal matannya, lalu tebak temanya
  tema(h, id) { const M = penggalMatan(h), a = h.matan; let b = a, t = 0; while (b < M[M.length - 1].k && t < 9) { t += lama(h, b); b++; } return { bunyi: bunyi(h, a, Math.max(a, b - 1), id), tanya: 'Hadis ini tentang apa?', opsi: [h.tema, ...acak(D.filter(x => x !== h)).slice(0, 2).map(x => x.tema)], benar: h.tema, sesudah: `Hadis ${h.n}, dari ${h.dari}.` }; },
  kata(q, id) { const P = pecah(q.h)[q.k]; return { bunyi: bunyi(q.h, q.k, q.k, id), depan: arabBesar(kataHTML(P, { sorot: q.i, arti: false })), balik: arabBesar(kataHTML(P, { sorot: q.i })), tanya: 'Kata yang menyala artinya apa?', opsi: [q.arti, ...pengecoh(q, 2).map(x => x.arti)], benar: q.arti, kartu: `${q.h.n}:${q.i}` }; },
  isi(q, id) { const P = pecah(q.h)[q.k]; return { bunyi: bunyi(q.h, q.k, q.k, id), depan: arabBesar(kataHTML(P, { kosong: q.i, arti: false })), balik: arabBesar(kataHTML(P, { sorot: q.i })), tanya: 'Dengarkan. Kata mana yang hilang?', arab: true, opsi: [q.ar, ...pengecoh(q, 2).map(x => x.ar)], benar: q.ar, sesudah: q.arti, kartu: `${q.h.n}:${q.i}` }; },
  dengar(h, x, id) { const lain = [...acak(penggalMatan(h).filter(y => y.k !== x.k && Math.abs(y.n - x.n) < 3)), ...acak(D.filter(y => y !== h).flatMap(y => penggalMatan(y).filter(z => Math.abs(z.n - x.n) < 2)))], t = tulis(x.p), L = []; for (const y of lain) { const u = tulis(y.p); if (L.length < 2 && bersih(u) !== bersih(t) && !L.includes(u)) L.push(u); } return { bunyi: bunyi(h, x.k, x.k, id), balik: arabBesar(kataHTML(x.p)), tanya: 'Penggal mana yang Anda dengar?', arab: true, opsi: [t, ...L], benar: t }; },
  susun(h, x, id) { return { jenis: 'susun', bunyi: bunyi(h, x.k, x.k, id), balik: arabBesar(kataHTML(x.p)), tanya: 'Susun kata sesuai yang Anda dengar', keping: x.p.map(w => bersih(w[0])) }; },
  kitab(h, id) { const S1 = [...new Set(DAFTAR.map(x => sebutKitab(x[2])))], b = sebutKitab(h.di); return { bunyi: bunyi(h, h.matan, h.matan, id), balik: arabBesar(kataHTML(pecah(h)[h.matan])), tanya: 'Di kitab mana hadis ini?', opsi: [b, ...acak(S1.filter(x => x !== b)).slice(0, 2)], benar: b, sesudah: `Derajatnya: ${capDerajat(h.derajat)}.` }; },
  perawi(h, id) { const N = [...new Set(D.map(x => x.dari))]; return { bunyi: bunyi(h, 0, 0, id), balik: arabBesar(kataHTML(pecah(h)[0])), tanya: 'Siapa sahabat yang meriwayatkannya?', opsi: [h.dari, ...acak(N.filter(x => x !== h.dari)).slice(0, 2)], benar: h.dari }; }
};
function soalHadis(h) {
  const id = kini(), K = acak(semuaKunci().filter(q => q.h === h)), M = penggalMatan(h), enak = acak(M.filter(x => persis(h, x.k) && x.n >= 2 && x.n <= 9 && lama(h, x.k) > 1)), sus = acak(M.filter(x => persis(h, x.k) && x.n >= 3 && x.n <= 6 && new Set(x.p.map(w => bersih(w[0]))).size === x.n));
  const nk = Math.min(K.length, 4), L = [SOAL.tema(h, id), ...K.slice(0, nk).map(q => SOAL.kata(q, id))];
  L.push(...[...K.slice(nk), ...K.slice(0, nk)].filter(q => persis(h, q.k)).slice(0, 2).map(q => SOAL.isi(q, id)));
  if (enak[0]) L.push(SOAL.dengar(h, enak[0], id)); if (sus[0]) L.push(SOAL.susun(h, sus[0], id));
  L.push(Math.random() < .5 ? SOAL.kitab(h, id) : SOAL.perawi(h, id)); return [L[0], ...acak(L.slice(1, -1)), L[L.length - 1]];
}

/* ---------- satu putaran soal ---------- */
function uji({ judul, balik, buat, usai }) {
  const soal = buat(); let ke = 0, q = null, betul = 0, beres = false, susun = [], kartu = [], salah = false;
  app.innerHTML = panggung('hadits', '', '<span class="kata-putar">Dengar lagi</span>');
  const lanjut = () => `<button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < soal.length ? 'Lanjut' : 'Lihat hasil'}</button>`;
  function tampil() {
    q = soal[ke]; beres = false; salah = false; susun = [];
    $('.kepala').innerHTML = kepala(judul, { balik, ke: `${ke + 1} dari ${soal.length}`, langkah: ke, dari: soal.length });
    if (q.jenis === 'susun') { do kartu = acak(q.keping.map((a, i) => ({ a, i }))); while (kartu.every((k, i) => k.i === i)); gambar(); }
    else { q.acak = acak(q.opsi); $('.pentas').innerHTML = q.depan || ombak(26, ke + 3); $('.isi').innerHTML = `<h2>${q.tanya}</h2><div class="opsi">${q.acak.map((o, i) => `<button type="button" class="${q.arab ? 'opsi-arab' : ''}" data-aksi="jawab" data-x="${i}"><span${q.arab ? ' class="ar-biasa" lang="ar" dir="rtl"' : ''}>${o}</span></button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`; }
    $('.kendali').hidden = !q.bunyi; q.bunyi?.();
  }
  function gambar() {
    $('.pentas').innerHTML = `<div class="susunan" lang="ar" dir="rtl">${q.keping.map((_, i) => susun[i] ? `<button type="button" data-aksi="lepas" data-i="${i}">${susun[i].a}</button>` : '<i></i>').join('')}</div>`;
    $('.isi').innerHTML = `<h2>${q.tanya}</h2><p>Mulai dari kanan. Ketuk kata di atas untuk mengembalikannya.</p><div class="kartu-kata" lang="ar" dir="rtl">${kartu.map((k, i) => `<button type="button" data-aksi="ambil" data-i="${i}" ${susun.includes(k) ? 'disabled' : ''}>${k.a}</button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
  }
  function selesai(tepat) {
    if (beres) return; beres = true; if (tepat) betul++; if (q.kartu) nilaiKotak(S.katahadits, q.kartu, tepat);
    if (q.balik) { $('.pentas').innerHTML = q.balik; pasangKata(); }
    $('.balasan').innerHTML = `<p class="umpan ${tepat ? 'ya' : 'tidak'}">${tepat ? pujian() : 'Belum tepat.'} ${q.sesudah ? `<span>${q.sesudah}</span>` : ''}</p>${lanjut()}`;
    if (!tepat || q.jenis === 'susun') q.bunyi?.(); scrollTo({ top: 0, behavior: 'smooth' });
  }
  const tutup = () => { $('.isi .kartu-kata')?.remove(); $$('.isi>h2,.isi>p').forEach(e => e.remove()); };
  function akhir() { berhenti(); const pohon = tuntas('kajian'), u = usai({ betul, dari: soal.length }); app.innerHTML = layarUsai({ fokus: 'hadits', judul, balik, pohon, ...u }); pasangAksi({ lagi: () => uji({ judul, balik, buat, usai }) }); scrollTo(0, 0); }
  pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : q.bunyi?.(); },
    jawab(el) { if (beres) return; const x = +el.dataset.x; tandaiOpsi(q.acak.indexOf(q.benar), x); selesai(q.acak[x] === q.benar); },
    ambil(el) { if (beres) return; const i = q.keping.findIndex((_, j) => !susun[j]); susun[i] = kartu[el.dataset.i]; gambar(); if (susun.filter(Boolean).length < q.keping.length) return;
      if (susun.every((k, j) => k.a === q.keping[j])) { tutup(); selesai(!salah); } else { salah = true; $$('.susunan button').forEach((b, j) => b.classList.toggle('salah', susun[j].a !== q.keping[j])); $('.balasan').innerHTML = '<p class="umpan tidak">Urutannya belum tepat.<span>Ketuk kata yang bertanda untuk mengembalikannya.</span></p><button type="button" class="btn kedua" data-aksi="menyerah">Lihat jawabannya</button>'; } },
    lepas(el) { if (beres) return; delete susun[el.dataset.i]; gambar(); }, menyerah() { tutup(); selesai(false); },
    lanjut() { ke++; ke < soal.length ? (tampil(), scrollTo(0, 0)) : akhir(); } });
  tampil();
}
function latih(n) {
  const h = hadisNo(n), J = DAFTAR.map(x => x[0]), lanjut = DAFTAR[J.indexOf(h.n) + 1];
  uji({ judul: `Latih hadis ${h.n}`, balik: `#hadis-${h.n}`, buat: () => soalHadis(h), usai({ betul, dari }) {
    const r = S.hadits[h.n] = S.hadits[h.n] || {}, f = betul / dari; r.b = Math.max(r.b || 0, +f.toFixed(2)); r.t = tanggal(); simpan();
    return { besar: `${betul} dari ${dari} tepat`, teks: f >= .8 ? `Hadis tentang ${h.tema.toLowerCase()} sudah Anda pahami. Kata-katanya masuk Ulangan pintar, supaya tidak lupa.` : 'Dengar sekali lagi sambil melihat artinya, lalu ulangi latihannya. Tandanya paham: delapan dari sepuluh tepat.', tombol: f >= .8 && lanjut ? [{ t: `Lanjut: ${lanjut[1]}`, ke: `#hadis-${lanjut[0]}` }, { t: 'Ulangi', aksi: 'lagi' }] : [{ t: 'Dengar lagi', ke: `#hadis-${h.n}` }, { t: 'Ulangi', aksi: 'lagi' }] };
  } });
}
/* ---------- latihan untuk hadis di Jelajahi: soalnya disusun sendiri dari arti per katanya ---------- */
// kata yang terlalu umum, nama orang, dan ucapan salawat tidak ditanyakan
const UMUM = new Set('dari|di|dalam|ke|pada|dan|atau|atas|bahwa|tidak|bagi|untuk|dengan|oleh|akan|telah|adalah|maka|lalu|kemudian|yang|apa|siapa|ini|itu|dia|ia|beliau|mereka|kami|kita|aku|engkau|kalian|jika|apabila|ketika|hingga|kecuali|sungguh|sesungguhnya|karena sesungguhnya|wahai|rida|semoga rida|semoga bersalawat|bersalawat|memberi salam|berkata|bersabda|dia berkata|beliau bersabda|berfirman|mendengar|aku mendengar|rasul|nabi|ibnu|bin|binti|abu|ibu|keduanya|darinya|padanya|baginya|kepadanya|dengannya|atasnya|di dalamnya|tentang|seperti|sebagaimana|bersama|antara|sebelum|sesudah|tiada|tidak ada|bukan|ada|secara marfu\'|riwayat|meriwayatkan'.split('|'));
const layak = ([w, m]) => m.length > 2 && !/^('?[A-Z]|(al|as|ar|az|an|ad|at|ats|ath|ash|asy|adh|azh|adz)-)/.test(m) && bersih(w).replace(/[\u064b-\u0652\u0670 ]/g, '').length > 2 && !/^(beliau|dia|aku|mereka)? ?(ber(kata|sabda|firman))/.test(m) && [m, m.replace(/^(dan|maka|lalu|yang) /, ''), inti(m)].every(x => !UMUM.has(x));
const kataSoal = h => { const K = []; h.P.forEach((p, k) => { if (k >= h.matan) for (const w of p) if (layak(w)) { const q = { k, i: w[2], ar: bersih(w[0]), arti: w[1] }; if (!K.some(x => mirip(x, q))) K.push(q); } }); return K; };
export const bisaDilatih = h => kataSoal(h).length > 3;
export function latihLain(h, s, o) {
  const P = h.P, M = P.map((p, k) => ({ p, k, n: p.length })).filter(x => x.k >= h.matan), pas = k => !h.baca?.[k], D1 = s?.d || [], K = kataSoal(h);
  if (K.length < 4) return pergi(o.balik);
  const bunyi = k => s && D1[k] > 2 ? () => s.bunyikan(k, k, {}) : null, lain = q => acak(K.filter(x => x !== q && !mirip(x, q))).slice(0, 2), utuh = (k, x) => arabBesar(kataHTML(P[k], x));
  const J = {
    kata: q => ({ bunyi: bunyi(q.k), depan: utuh(q.k, { sorot: q.i, arti: false }), balik: utuh(q.k, { sorot: q.i }), tanya: 'Kata yang menyala artinya apa?', opsi: [q.arti, ...lain(q).map(x => x.arti)], benar: q.arti }),
    cari: q => ({ bunyi: bunyi(q.k), depan: utuh(q.k, { arti: false }), balik: utuh(q.k, { sorot: q.i }), tanya: `Kata mana yang artinya "${q.arti}"?`, arab: true, opsi: [q.ar, ...lain(q).map(x => x.ar)], benar: q.ar }),
    isi: q => ({ bunyi: bunyi(q.k), depan: utuh(q.k, { kosong: q.i, arti: false }), balik: utuh(q.k, { sorot: q.i }), tanya: 'Dengarkan. Kata mana yang hilang?', arab: true, opsi: [q.ar, ...lain(q).map(x => x.ar)], benar: q.ar, sesudah: q.arti }),
    dengar(x) { const t = tulis(x.p), L = [...new Set(acak(M.filter(y => y.k !== x.k)).map(y => tulis(y.p)))].filter(u => u !== t).slice(0, 2); return { bunyi: bunyi(x.k), balik: utuh(x.k), tanya: 'Penggal mana yang Anda dengar?', arab: true, opsi: [t, ...L], benar: t }; },
    susun: x => ({ jenis: 'susun', bunyi: bunyi(x.k), balik: utuh(x.k), tanya: 'Susun kata sesuai yang Anda dengar', keping: x.p.map(w => bersih(w[0])) })
  };
  const buat = () => {
    const Q = acak(K), L = Q.slice(0, s ? 4 : 5).map(J.kata); L.push(...[...Q.slice(s ? 4 : 5), ...Q].slice(0, s ? 2 : 3).map(J.cari));
    if (s) {
      L.push(...acak(K.filter(q => pas(q.k) && bunyi(q.k))).slice(0, 2).map(J.isi)); const enak = acak(M.filter(x => pas(x.k) && bunyi(x.k) && x.n <= 9)), sus = enak.find(x => x.n >= 3 && x.n <= 6 && new Set(x.p.map(w => bersih(w[0]))).size === x.n);
      if (enak[0] && M.length > 2) L.push(J.dengar(enak[0])); if (sus) L.push(J.susun(sus));
    }
    return [L[0], ...acak(L.slice(1))];
  };
  uji({ judul: 'Latih hadis', balik: o.balik, buat, usai({ betul, dari }) {
    const r = S.hadits[o.id] = S.hadits[o.id] || {}, f = betul / dari; r.b = Math.max(r.b || 0, +f.toFixed(2)); r.t = tanggal(); simpan();
    return { besar: `${betul} dari ${dari} tepat`, teks: f >= .8 ? 'Kata-kata di hadis ini sudah Anda pahami.' : 'Baca sekali lagi sambil melihat artinya, lalu ulangi latihannya. Tandanya paham: delapan dari sepuluh tepat.', tombol: f >= .8 && o.lanjut ? [{ t: 'Hadis berikutnya', ke: o.lanjut }, { t: 'Ulangi', aksi: 'lagi' }] : [{ t: 'Baca lagi', ke: o.balik }, { t: 'Ulangi', aksi: 'lagi' }] };
  } });
}
function tes() {
  const buat = () => {
    const sudah = D.filter(h => S.hadits[h.n]), dari = sudah.length >= 4 ? sudah : [...sudah, ...D.filter(h => !S.hadits[h.n]).slice(0, 6)], H = acak(dari), K = acak(semuaKunci().filter(q => dari.includes(q.h))), I = K.filter(q => persis(q.h, q.k)), suara = i => PEMBACA[i % 2].id, L = [];
    for (let i = 0; L.length < 12; i++) { const h = H[i % H.length], id = suara(i); L.push(i % 4 === 0 ? SOAL.tema(h, id) : i % 4 === 1 && K.length ? SOAL.kata(K.pop(), id) : i % 4 === 2 && I.length ? SOAL.isi(I.shift(), id) : i % 8 === 3 ? SOAL.kitab(h, id) : SOAL.perawi(h, id)); }
    return acak(L);
  };
  uji({ judul: 'Tes campuran', balik: '#hadits', buat, usai({ betul, dari }) { const r = S.dengar.hadits = S.dengar.hadits || {}; r.n = Math.max(r.n || 0, betul / dari); simpan(); return { besar: `${betul} dari ${dari} tepat`, teks: `Soalnya diambil dari hadis yang sudah Anda buka, dengan dua pembaca bergantian. Nilai terbaik Anda ${Math.round(r.n * 100)}%.`, tombol: [{ t: 'Tes lagi', aksi: 'lagi' }, { t: 'Kembali', ke: '#hadits' }] }; } });
}

/* ---------- alamat halaman: #hadis-1, #hadis-1-latih, #hadis-tes, dan halaman jelajah ---------- */
export function layarSatuHadis(a, b, sisa) {
  if (adaHadis(a)) { const h = DAFTAR.find(x => x[0] === +a); return void denganIsi('hadits', `Hadis ${h[0]}`, '#hadits', bukaHadis(), () => b[0] === 'latih' ? latih(h[0]) : layarHadis(h[0])); }
  if (a === 'tes') return void denganIsi('hadits', 'Tes campuran', '#hadits', bukaHadis(), tes);
  if (['jelajah', 'tema', 'daftar', 'lihat', 'latih', 'cari', 'kitab'].includes(a)) return void denganIsi('hadits', a === 'kitab' ? 'Mengenal Kutubus Sittah' : 'Jelajahi hadis', '#hadits', import('./hadits-jelajah.js'), m => m.layarJelajah(a, b, sisa));
  layarHadits();
}

/* ---------- dipakai Ulangan pintar dan lembar periksa ---------- */
export const adaKartuHadis = id => { const [n, i] = id.split(':'); return adaHadis(n) && /^\d+$/.test(i); };
export function kartuHadis(id) {
  const [n, i] = id.split(':').map(Number), h = hadisNo(n), P = h && pecah(h), k = P ? P.findIndex(p => p.some(w => w[2] === i)) : -1; if (k < 0) return null;
  const w = P[k].find(x => x[2] === i), pb = acak(PEMBACA)[0].id;
  return { bunyi: bunyi(h, k, k, pb), tanya: 'Kata yang menyala artinya apa?', depan: arabBesar(kataHTML(P[k], { sorot: i, arti: false })), balik: arabBesar(kataHTML(P[k], { sorot: i })), ar: bersih(w[0]), arti: w[1], dari: `Hadis ${n}, ${h.tema}`, siap: () => siapkanHadis(h, pb).catch(() => {}) };
}
export async function lembarHadis() { const L = await bukaHadis(); return L.map(h => `Hadis ${h.n}: ${h.tema} (${sebutKitab(h.di)})\n${pecah(h).map(p => p.map(w => `${bersih(w[0])} = ${w[1]}`).join(' | ')).join('\n')}`).join('\n\n'); }
