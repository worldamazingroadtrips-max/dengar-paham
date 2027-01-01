// Bacaan Salat, bagian dari Fikih Ibadah: semua versi bacaan di tiap tempat dalam salat, derajat hadisnya, pilihan empat mazhab, dan pendapat ulama.
import { app, $, $$, S, simpan, ik, esc, pasangAksi, pergi } from './alat.js';
import { berkas, denganIsi } from './latihan.js';
import { muatSurat, infoSurat } from './mushaf.js';
import { ayatDi, sedangMain, siapkanAyat } from './suara.js';
import { putarAyat } from './sharaf.js';
import { gantiLaju, kendali } from './bingkai.js';
import { bukaDoa, lengkapi } from './doa.js';
import { bunyikanDoa, hentikanDoa, siapkanDoa, adaSuara, simpanDoa, hapusDoa, tersimpanDoa, besarDoa } from './doa-suara.js';
import { MAZHAB, URUT, jauh, cip, tabel, pilihMazhab, tandaiPilihan, ustadz, ZAMAN } from './fikih-inti.js';

const F = 'fikih', RUTE = { hanafi: 'H', maliki: 'M', syafii: 'S', hanbali: 'B' }, KE = Object.fromEntries(Object.entries(RUTE).map(([a, b]) => [b, a]));
const KELOMPOK = [['Berdiri', ['niat', 'takbir', 'iftitah', 'basmalah', 'fatihah', 'surat']], ['Rukuk sampai sujud', ['rukuk', 'iktidal', 'sujud', 'duduk']], ['Duduk terakhir dan salam', ['tasyahud', 'selawat', 'sebelum-salam', 'salam']], ['Sesudah salat dan yang khusus', ['sesudah', 'qunut', 'tilawah', 'jenazah']]];
export const TANDA = { sahih: ['Sahih', 'Sanadnya kuat dan bisa dipakai sebagai dalil.'], hasan: ['Hasan', 'Sedikit di bawah sahih, tetapi tetap dipakai sebagai dalil.'], sahabat: ['Dari sahabat', 'Ucapan atau amalan sahabat Nabi, sanadnya sahih sampai kepada sahabat itu.'], ayat: ["Dari Al-Qur'an", 'Lafaznya ada di dalam ayat.'], beda: ['Diperselisihkan', 'Ada ulama yang menguatkan dan ada yang melemahkan. Alasannya ditulis di kartunya.'], ulama: ['Dari ulama salaf', "Ucapan tabi'in, bukan sabda Nabi."] };
const data = () => berkas('fikih/bacaan');
const ST = () => S.fikih;

/* ---------- rujukan ---------- */
const HD = { B: ['Sahih al-Bukhari', 'bukhari'], M: ['Sahih Muslim', 'muslim'], D: ['Sunan Abi Dawud', 'abudawud'], T: ["Jami' at-Tirmidzi", 'tirmidhi'], N: ["Sunan an-Nasa'i", 'nasai'], I: ['Sunan Ibni Majah', 'ibnmajah'], K: ["Al-Muwaththa', Malik", 'malik'], A: ['Al-Adab al-Mufrad, al-Bukhari', 'adab'] };
export const bukaRujukan = (X, r) => {
  const [a, b, c, e] = r.split('|'); if (!/^[A-Z]/.test(a)) { const [n, no] = X.KITAB[a]; return { n: `${n}${b ? `, ${b}` : ''}`, u: `https://shamela.ws/book/${no}/${c}` }; }
  const k = a[0], n = a.slice(1); return { n: k === 'K' ? `${HD.K[0]}, kitab ${b} hadis ${c}` : `${HD[k][0]} nomor ${n}`, u: k !== 'K' ? `https://sunnah.com/${HD[k][1]}:${n}` : e ? `https://sunnah.com/urn/${e}` : `https://sunnah.com/malik/${b}/${c}`, hadis: k, nilai: (X.NILAI[a] || []).map(([p, d]) => [X.PENILAI[p], X.DERAJAT[d]]) };
};
export const alamat = u => esc(u.replace(/^https:\/\//, ''));
export const taut = (X, L = []) => L.length ? `<p class="fk-kitab">${[...new Set(L)].map(r => bukaRujukan(X, r)).map(r => jauh(r.u, r.n)).join('')}</p>` : '';
const barisRujukan = r => `<li>${jauh(r.u, `<b>${r.n}</b><small>${alamat(r.u)}</small>`, 'bs-alamat')}${r.hadis ? `<span class="bs-penilai">${r.hadis === 'B' || r.hadis === 'M' ? '<i class="t-sahih">Sahih</i>' : (r.nilai || []).map(([p, d]) => `<i class="t-${/lemah|munkar|syadz/.test(d) ? 'beda' : /^(sanadnya )?hasan(?! sahih)/.test(d) ? 'hasan' : 'sahih'}">${p}: ${d}</i>`).join('')}</span>` : ''}</li>`;
const SEDIKIT = 3; export const daftarRujukan = (X, v) => { const R = v.r || []; if (!R.length) return ''; const L = R.map(r => barisRujukan(bukaRujukan(X, r))); return `<div class="bs-rujuk"><h4>Rujukan dan derajatnya</h4><ul>${L.slice(0, SEDIKIT).join('')}</ul>${L.length > SEDIKIT ? `<details><summary>${L.length - SEDIKIT} rujukan lagi</summary><ul>${L.slice(SEDIKIT).join('')}</ul></details>` : ''}</div>`; };
export const penilaian = (X, v) => v.d?.length ? `<div class="bs-rujuk"><h4>Kata ulama tentang derajatnya</h4><ul class="bs-kata-ulama">${v.d.map(([n, d, r]) => { const x = r && bukaRujukan(X, r); return `<li><b>${n}</b><span>${d[0].toUpperCase() + d.slice(1)}.</span>${x ? `<p class="fk-kitab">${jauh(x.u, x.n)}</p>` : ''}</li>`; }).join('')}</ul></div>` : '';

/* ---------- lafaz ---------- */
// bentuknya sama dengan halaman Do'a, jadi kata yang dibaca menyala dengan cara yang sama. data-kata di main memilih teks saja atau arti per kata.
export const lafaz = d => !d.f ? '<p class="ingat bs-kosong">Ayatnya belum bisa dibuka. Periksa internet, lalu buka lagi halaman ini.</p>' : `<div class="doa-d bs-lafaz ${d.q ? 'mushaf' : ''}" lang="ar" dir="rtl">${d.f.map((f, p) => { const W = f[0].split('|'), A = f[1].split('|'); return `<span class="penggal-d" data-aksi="penggal" data-p="${p}"><span class="pk ${d.q ? 'ar' : ''}">${W.map((w, i) => `<span class="kt" data-p="${p}" data-i="${i}"${d.q ? ` data-k="${f[5] + i}"` : ''}><span>${w}</span><small lang="id" dir="ltr">${A[i]}</small></span>`).join(' ')}</span></span>`; }).join(' ')}</div>`;
export const tombolBunyi = (d, t = 'Dengar') => !d.f ? '' : adaSuara(d) ? `<button type="button" class="bs-putar" data-aksi="bunyi"><span class="bulat-kecil">${ik('putar', 20)}${ik('henti', 20)}</span><span>${t}</span></button>` : '<span class="bs-bisu">Belum ada rekaman</span>';
export const pilihTampil = () => `<div class="ruas bs-tampil" role="group" aria-label="Cara menampilkan">${[['tidak', 'Teks saja'], ['ya', 'Arti per kata']].map(([k, t]) => `<button type="button" data-aksi="tampil" data-k="${k}" aria-pressed="${(ST().w || 'tidak') === k}">${t}</button>`).join('')}</div>`;
// bunyi satu kartu: tombolnya berubah jadi henti, dan ketukan kedua menghentikannya
function bunyi(d, kartu, o = {}) {
  const t = $('.bs-putar', kartu), nyala = () => setTimeout(() => { if (sedangMain()) t?.classList.add('berbunyi'); }, 0);
  bunyikanDoa(d, { ikut: 'awal', ...o, kartu, tiap: nyala, selesai() { t?.classList.remove('berbunyi'); o.selesai?.(); } }); setTimeout(() => t?.classList.add('berbunyi'), 0);
}
// teks ayat dimuat dari berkas suratnya. Kalau belum bisa, hanya kartu itu yang kosong, halamannya tetap terbuka.
export const muatkan = async (PETA, I) => { for (const i of I) try { await lengkapi(PETA.get(i)); } catch {} };
export const aksiLafaz = PETA => ({
  laju: gantiLaju,
  bunyi(el) { if (el.classList.contains('berbunyi') && sedangMain()) return hentikanDoa(); const k = el.closest('[data-lafaz]'); bunyi(PETA.get(k.dataset.lafaz), k); },
  penggal(el) { const k = el.closest('[data-lafaz]'), d = PETA.get(k.dataset.lafaz), p = +el.dataset.p; if (adaSuara(d) && (d.q || d.f[p][2].length)) bunyi(d, k, { p0: p, p1: p }); },
  tampil(el) { ST().w = el.dataset.k; simpan(); $('main').dataset.kata = el.dataset.k; $$('.bs-tampil button').forEach(b => b.setAttribute('aria-pressed', b === el)); }
});
export const tandaDerajat = (g, t) => `<span class="bs-tanda t-${g}">${t || TANDA[g][0]}</span>`;

/* ---------- daftar semua tempat ---------- */
// gambarnya menempel di dasar kotak, supaya karpetnya selalu di bawah
const foto = (L, g, m) => L.gambarLangkah('salat', g, m).replace('<svg ', '<svg preserveAspectRatio="xMidYMax meet" ');
const jumlahVersi = B => B.reduce((n, p) => n + p.v.length, 0);
export function layarBacaan(M) {
  denganIsi(F, 'Bacaan salat', `#${F}-salat`, Promise.all([data(), M.lukisan(), bukaDoa()]), ([X, L, PETA]) => {
    const B = X.BACAAN, P = new Map(B.map(p => [p.i, p])), m = M.pilihan(), semua = [...new Set(B.flatMap(p => p.v.map(v => v.l)))].map(i => PETA.get(i)).filter(d => d && !d.q), ayat = [...new Set([...B.flatMap(p => p.q.map(q => q[0])), ...B.flatMap(p => p.v.map(v => PETA.get(v.l)?.q?.[0]))])].filter(s => s > 1 && s < 78);
    app.innerHTML = `${M.kepalaFk('Bacaan salat', `#${F}-salat`, `<p class="istilah-atas" lang="ar" dir="rtl">أَذْكَارُ الصَّلَاةِ</p><p class="capaian">${B.length} tempat, ${jumlahVersi(B)} bacaan. Semuanya dengan hadis, derajat, dan pilihan empat mazhab.</p><div class="fk-hulu">${L.rangkaiSalat(m)}</div>`)}
    <main class="wadah tumpuk"><section><h2>Ikuti dari takbir sampai salam</h2><p class="ingat">Bacaan lengkap dua rakaat menurut satu mazhab, bisa diputar berurutan.</p><ul class="bs-mazhab">${URUT.map(x => `<li><a class="mz-${x}${x === m ? ' terpilih' : ''}" href="#${F}-bacaan-${KE[x]}"><span class="fk-foto">${L.gambarLangkah('salat', 'sedekap', x)}</span><b>${MAZHAB[x][0]}</b><small>${X.URUTAN[x].length} langkah</small></a></li>`).join('')}</ul></section>
      ${KELOMPOK.map(([j, I]) => `<section><h2>${j}</h2><ul class="fk-bab fk-tata-daftar bs-kotak">${I.map(i => P.get(i)).map(p => `<li><a href="#${F}-bacaan-${p.i}"><span class="fk-foto">${foto(L, p.g, m)}</span><span class="nama"><b>${p.j}</b><span class="ar-biasa" lang="ar" dir="rtl">${p.a}</span><small>${p.w}</small><small class="fk-hitung">${p.v.length ? `${p.v.length} bacaan` : p.r ? `${p.r.length} contoh surat` : 'Di dalam hati'}</small></span></a></li>`).join('')}</ul></section>`).join('')}
      <section class="fk-sepakat"><h2>${ik('benar', 22)}Boleh memilih yang mana?</h2><p>Boleh memilih salah satu, asal ada contohnya dari Nabi ﷺ. Lebih baik lagi bergantian di salat yang berbeda, supaya semua sunah diamalkan. Begitu penjelasan Ibnu Taimiyah dan Ibnu 'Utsaimin.</p>${taut(X, X.UMUM.pilih)}</section>
      <section><h2>Arti tanda derajat</h2><dl class="bs-arti-tanda">${Object.entries(TANDA).map(([k, [, t]]) => `<div><dt>${tandaDerajat(k)}</dt><dd>${t}</dd></div>`).join('')}</dl><p class="ingat">Derajat tiap hadis ditulis menurut ulama yang menilainya. Kalau penilaiannya berbeda, semuanya ditampilkan. Hadis al-Bukhari dan Muslim ditandai sahih, karena ulama sepakat menerima kedua kitab itu.</p>${taut(X, X.UMUM.sahihain)}</section>
      <div class="simpan-daftar"><span><b>Tanpa internet</b><small class="bs-kabar" aria-live="polite">Simpan semua rekaman bacaan ini di perangkat, sekitar ${(besarDoa(semua) / 1e6 + 1.9).toFixed(0)} MB. Suara ayat Al-Qur'an disimpan dari halaman suratnya.</small></span><button type="button" class="btn kedua" data-aksi="simpanSuara">Simpan</button></div>
      ${ustadz('Kalau bacaan Anda berbeda dengan yang ada di sini, atau ingin mengganti bacaan yang sudah biasa')}</main>`;
    const kabar = t => { const k = $('.bs-kabar'); if (k) k.textContent = t; }, tombol = t => { const b = $('[data-aksi=simpanSuara]'); if (b) b.textContent = t; }, cek = async () => { if (await tersimpanDoa(semua)) { kabar("Semua rekaman bacaan salat sudah tersimpan di perangkat Anda. Suara ayat Al-Qur'an disimpan dari halaman suratnya."); tombol('Hapus'); return true; } };
    cek(); pasangAksi({ async simpanSuara(el) { el.disabled = true; try { if (await tersimpanDoa(semua)) { await hapusDoa(semua); kabar('Rekamannya sudah dihapus dari perangkat ini.'); tombol('Simpan'); } else { await simpanDoa(semua, (a, b) => kabar(`Menyimpan ${a} dari ${b} bacaan`)); await Promise.all(ayat.map(s => fetch(`data/surat/${s}.js`).then(r => r.arrayBuffer()))); await cek(); } } catch { kabar('Belum berhasil disimpan. Periksa internet, lalu coba lagi.'); } el.disabled = false; } });
  });
}

/* ---------- satu tempat ---------- */
export const kartuVersi = (X, v, d, n, m) => `<li class="bs-versi${v.m?.includes(m) ? ' terpilih' : ''}" id="v-${v.l}" data-lafaz="${v.l}" data-m="${v.m || ''}"><header><span class="bs-no">${n}</span><h3 tabindex="-1">${v.j}${v.s ? `<small>${v.s}</small>` : ''}</h3></header><p class="bs-cip">${tandaDerajat(v.g, v.t)}${[...(v.m || '')].sort((a, b) => URUT.indexOf(a) - URUT.indexOf(b)).map(x => cip(x, 1)).join('')}</p>
  ${lafaz(d)}${d.t ? `<p class="bs-arti">${d.t}</p>` : ''}
  <div class="bs-alat">${tombolBunyi(d)}<a class="bs-hafal" href="#doa-${v.l}-hafal">${ik('buku', 20)}Hafalkan</a></div>
  <dl class="bs-rinci">${v.p ? `<div><dt>Perawi</dt><dd>${v.p}</dd></div>` : ''}${v.x ? `<div><dt>Berapa kali</dt><dd>${v.x}</dd></div>` : ''}</dl>${v.k ? `<p class="bs-ket">${v.k}</p>` : ''}
  ${daftarRujukan(X, v)}${penilaian(X, v)}${v.e ? `<p class="fk-kitab"><a class="tautan" href="#hadis-lihat-${v.e}">Baca hadis lengkap dan artinya</a>${jauh(`https://hadeethenc.com/id/browse/hadith/${v.e}`, `hadeethenc.com/id/browse/hadith/${v.e}`)}</p>` : ''}</li>`;
export const kartuAyat = (X, [s, a, z, t, r]) => `<li class="fk-dalil" data-ayat="${s}:${a}:${z}"><header><span class="fk-jenis">Al-Qur'an</span><b>${infoSurat(s).nama} ayat ${a}${z > a ? ` sampai ${z}` : ''}</b></header><div class="fk-isi"><p class="ingat">Membuka ayatnya...</p></div>${t ? `<p class="fk-maksud"><small>Kaitannya</small>${t}</p>` : ''}${taut(X, r)}<p class="fk-kitab"><a class="tautan" href="#ayat-${s}-${a}">Buka ayat ini di aplikasi</a>${jauh(`https://quran.com/${s}/${a}${z > a ? `-${z}` : ''}`, `quran.com/${s}/${a}${z > a ? `-${z}` : ''}`)}${jauh(`https://quran.kemenag.go.id/quran/per-ayat/surah/${s}?from=${a}&to=${z}`, `quran.kemenag.go.id, surah ${s} ayat ${a}${z > a ? ` sampai ${z}` : ''}`)}</p></li>`;
export async function isiAyat(el) {
  const [s, a, z] = el.dataset.ayat.split(':').map(Number), K = $('.fk-isi', el); try { await muatSurat(s); } catch { K.innerHTML = '<p class="ingat">Ayatnya belum bisa dibuka. Periksa internet, lalu buka lagi halaman ini.</p>'; return; }
  K.innerHTML = Array.from({ length: z - a + 1 }, (_, i) => a + i).map(n => { const y = ayatDi(s, n); return `<button type="button" class="fk-ayat" data-aksi="ayat" data-s="${s}" data-n="${n}" aria-label="Dengar ${infoSurat(s).nama} ayat ${n}"><span class="bulat-kecil">${ik('putar', 20)}</span><span class="ar" lang="ar" dir="rtl">${y.kata.map(k => `<span>${k[0]}</span>`).join(' ')}</span></button><p class="arti-ayat">${z > a ? `<b>${n}.</b> ` : ''}${y.arti.replace(/\[\d+\]/g, '')}</p>`; }).join('');
}
export const surat = (X, R) => `<section><h2>Surat yang dibaca Nabi ﷺ</h2><ul class="bs-surat">${R.map(([w, I, n, r]) => `<li><small>${w}</small>${/, (?!dan )[a-z]/.test(n) ? `<em>${n.split(', ').pop().replace(/^./, c => c.toUpperCase())}</em>` : ''}<p>${I.map(x => { const [s, a] = String(x).split(':').map(Number); return `<a class="bs-buka" href="#${a ? `ayat-${s}-${a}` : `surat-${s}`}">${ik('putar', 16)}${infoSurat(s).nama}${a ? ` ayat ${a}` : ''}</a>`; }).join('')}</p>${`<ul class="bs-rujuk-kecil">${r.map(x => barisRujukan(bukaRujukan(X, x))).join('')}</ul>`}</li>`).join('')}</ul></section>`;
export const pendapat = (X, p, m) => `<section><h2>Menurut empat mazhab</h2>${p.b.length ? tabel(p.b) : ''}<ul class="fk-empat bs-empat">${URUT.filter(x => p.p[x]).map(x => `<li class="fk-pendapat mz-${x}${x === m ? ' terpilih' : ''}" data-m="${x}"><button type="button" data-aksi="mazhab" data-m="${x}"><span class="fk-nama">${MAZHAB[x][0]}</span></button><p>${p.p[x][0]}</p>${taut(X, p.p[x][1])}</li>`).join('')}</ul></section>`;
export const ulama = (X, U) => `<section><h2>Pendapat ulama</h2>${['s', 'k', 'z'].map(z => { const L = U.filter(u => u[0] === z); return L.length ? `<div class="fk-zaman"><h3>${ZAMAN[z][0]}<small>${ZAMAN[z][1]}</small></h3><ul>${L.map(([, n, t, r]) => `<li><b>${n}</b><p>${t}</p>${taut(X, r)}</li>`).join('')}</ul></div>` : ''; }).join('')}</section>`;
function semuaRujukan(X, p) {
  const M = new Map(), t = r => { if (!r) return; const x = bukaRujukan(X, r); if (!M.has(x.u)) M.set(x.u, x); };
  for (const v of p.v) { (v.r || []).forEach(t); (v.d || []).forEach(d => t(d[2])); } for (const q of p.q) { const [s, a, z] = q, u = `https://quran.com/${s}/${a}${z > a ? `-${z}` : ''}`; M.set(u, { u, n: `Al-Qur'an, ${infoSurat(s).nama} ayat ${a}${z > a ? ` sampai ${z}` : ''}`, ayat: 1 }); (q[4] || []).forEach(t); }
  for (const x of p.r || []) x[3].forEach(t); for (const x of URUT) p.p[x]?.[1].forEach(t); for (const u of p.u) u[3].forEach(t); for (const c of p.c || []) c[2].forEach(t);
  const G = [["Al-Qur'an", x => x.ayat], ['Hadis', x => x.hadis], ['Kitab ulama', x => !x.ayat && !x.hadis]], A = [...M.values()];
  return `<details class="fk-sumber bs-sumber"><summary>Semua rujukan halaman ini (${A.length})</summary>${G.map(([j, f]) => { const L = A.filter(f); return L.length ? `<h3>${j}</h3><ul>${L.map(x => `<li>${jauh(x.u, `${x.n}<small>${alamat(x.u)}</small>`)}</li>`).join('')}</ul>` : ''; }).join('')}</details>`;
}
export function layarTempat(M, i) {
  denganIsi(F, 'Bacaan salat', `#${F}-bacaan`, Promise.all([data(), M.lukisan(), bukaDoa()]).then(async ([X, L, PETA]) => { const p = X.BACAAN.find(x => x.i === i); if (p) await muatkan(PETA, p.v.map(v => v.l)); return [X, L, PETA, p]; }), ([X, L, PETA, p]) => {
    if (!p) return pergi(`#${F}-bacaan`); let m = M.pilihan(); const B = X.BACAAN, n = B.indexOf(p), lalu = B[n - 1], nanti = B[n + 1];
    app.innerHTML = `${M.kepalaFk(p.j, `#${F}-bacaan`, `<p class="istilah-atas" lang="ar" dir="rtl">${p.a}</p><p class="bs-kapan">${ik('jam', 20)}<span>${p.w}</span></p>${pilihMazhab(m, 'Tampilkan menurut mazhab')}<div class="fk-bingkai" style="--r:1.579">${L.gambarLangkah('salat', p.g, m)}</div><p class="bs-menurut" aria-live="polite"></p>`, `${n + 1} dari ${B.length}`)}
    <main class="wadah tumpuk bs-halaman" data-kata="${ST().w || 'tidak'}"><section><p class="fk-inti">${p.n}</p></section>
      ${p.r ? surat(X, p.r) : ''}
      ${p.v.length ? `<section><div class="bs-atas"><h2>${p.v.length > 1 ? `${p.v.length} bacaan` : 'Bacaannya'}</h2>${pilihTampil()}</div>${p.v.length > 3 ? `<ol class="bs-lompat">${p.v.map((v, k) => `<li><button type="button" data-aksi="ke" data-l="${v.l}"><span>${k + 1}</span><b>${v.j}</b><i class="t-${v.g}" title="${TANDA[v.g][0]}"></i></button></li>`).join('')}</ol>` : ''}<ol class="bs-daftar">${p.v.map((v, k) => kartuVersi(X, v, PETA.get(v.l), k + 1, m)).join('')}</ol></section>` : ''}
      ${pendapat(X, p, m)}
      ${p.q.length ? `<section><h2>Dalil dari Al-Qur'an</h2><ul class="fk-dalil-dalil">${p.q.map(q => kartuAyat(X, q)).join('')}</ul></section>` : ''}
      ${p.u.length ? ulama(X, p.u) : ''}
      ${p.c?.length ? `<section class="bs-catatan"><h2>Catatan</h2>${p.c.map(([j, t, r]) => `<div><h3>${j}</h3><p>${t}</p>${taut(X, r)}</div>`).join('')}</section>` : ''}
      ${p.l?.length ? `<section class="rak"><h2>Lanjutkan ke</h2><ul>${p.l.map(([t, u]) => `<li><a href="${u}"><span class="nama"><b>${t}</b></span>${ik('lanjut', 20)}</a></li>`).join('')}</ul></section>` : ''}
      ${semuaRujukan(X, p)}${ustadz('Kalau masih ragu bacaan mana yang sebaiknya Anda pakai')}
      <div class="sebelah">${lalu ? `<a href="#${F}-bacaan-${lalu.i}">${ik('kembali', 20)}<span><small>Sebelumnya</small>${lalu.j}</span></a>` : `<a href="#${F}-bacaan">${ik('kembali', 20)}<span><small>Kembali</small>Bacaan salat</span></a>`}${nanti ? `<a href="#${F}-bacaan-${nanti.i}"><span><small>Berikutnya</small>${nanti.j}</span>${ik('lanjut', 20)}</a>` : `<a href="#${F}-salat"><span><small>Kembali</small>Bab Salat</span>${ik('lanjut', 20)}</a>`}</div></main><button type="button" class="bs-henti f-${F}" data-aksi="henti"><span class="bulat-kecil">${ik('henti', 20)}</span>Berhenti</button>`;
    const tampil = (x, gerak) => { m = x; tandaiPilihan(x); const V = p.v.filter(v => v.m?.includes(x)); $('.bs-menurut').innerHTML = V.length ? `<b>${MAZHAB[x][0]}:</b> ${V.slice(0, 3).map(v => `<button type="button" class="tautan" data-aksi="ke" data-l="${v.l}">${v.j}</button>`).join('')}` : `<b>${MAZHAB[x][0]}:</b> ${(p.p[x]?.[0] || '').match(/^.*?\.(?=\s|$)/)?.[0] || ''}`;
      if (gerak) { const el = $('.fk-bingkai'); el.innerHTML = L.gambarLangkah('salat', p.g, x); el.classList.remove('ganti'); void el.offsetWidth; el.classList.add('ganti'); $$('.bs-versi').forEach(e => e.classList.toggle('terpilih', e.dataset.m.includes(x))); $$('.fk-pendapat').forEach(e => e.classList.toggle('terpilih', e.dataset.m === x)); } };
    tampil(m); pasangAksi({ ...aksiLafaz(PETA), mazhab(el) { M.ingatMazhab(el.dataset.m); tampil(el.dataset.m, 1); }, ayat(el) { putarAyat(el); }, henti() { const b = $('.bs-putar.berbunyi'); hentikanDoa(); b?.focus({ preventScroll: true }); },
      ke(el) { const k = $(`#v-${el.dataset.l}`); k.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $('h3', k).focus({ preventScroll: true }); } });
    $$('[data-ayat]').forEach(isiAyat); const d0 = p.v[0] && PETA.get(p.v[0].l); if (d0 && !d0.q) siapkanDoa(d0);
  });
}

/* ---------- urutan satu mazhab ---------- */
const BABAK = { 1: 'Rakaat pertama', 2: 'Rakaat kedua', 3: 'Duduk terakhir', 4: 'Tambahan' };
export function layarUrutan(M, kunci) {
  const m = RUTE[kunci];
  denganIsi(F, MAZHAB[m][0], `#${F}-bacaan`, Promise.all([data(), M.lukisan(), bukaDoa()]).then(async ([X, L, PETA]) => { await muatkan(PETA, X.URUTAN[m].flatMap(s => s[3].map(l => l.split('*')[0]))); return [X, L, PETA]; }), ([X, L, PETA]) => {
    M.ingatMazhab(m); const U = X.URUTAN[m], urut = []; let babak = 0;
    const satu = (l, n, k) => { const [id, x] = l.split('*'), d = PETA.get(id); urut.push({ n, k, d, x: +x || 1 }); if (id === 's-takbir' && n) return `<div class="bs-satu bs-pendek" data-lafaz="${id}" data-k="${n}-${k}">${tombolBunyi(d, 'Takbir')}${lafaz(d)}</div>`; return `<div class="bs-satu" data-lafaz="${id}" data-k="${n}-${k}">${lafaz(d)}${d.t ? `<p class="bs-arti">${d.t}</p>` : ''}<div class="bs-alat">${tombolBunyi(d)}${x ? `<span class="bs-kali">${x} kali</span>` : ''}</div></div>`; };
    const langkah = ([p, g, j, I, t, x, b], n) => `${b !== babak ? `${babak ? '</ol>' : ''}<h2>${BABAK[babak = b]}</h2><ol class="bs-urut">` : ''}<li class="bs-langkah" data-n="${n}"><header><span class="fk-foto">${L.gambarLangkah('salat', g, m)}<i>${n + 1}</i></span><div><h3 tabindex="-1">${j}</h3><p>${t}</p>${x ? `<p class="bs-hitung">${x}</p>` : ''}</div></header>${I.map((l, k) => satu(l, n, k)).join('')}<a class="bs-lain" href="#${F}-bacaan-${p}">${I.length ? 'Versi lain dan dalilnya' : 'Pilih suratnya'}${ik('lanjut', 18)}</a></li>`;
    const isi = U.map(langkah).join('') + '</ol>';
    app.innerHTML = `${M.kepalaFk(`Salat menurut ${MAZHAB[m][0]}`, `#${F}-bacaan`, `<p class="capaian">Bacaan dua rakaat, dari takbir sampai salam.</p><div class="fk-pilih bs-pindah" role="group" aria-label="Pilih mazhab">${URUT.map(x => `<a class="mz-${x}" href="#${F}-bacaan-${KE[x]}"${x === m ? ' aria-current="page"' : ''}><i></i>${MAZHAB[x][1]}</a>`).join('')}</div><div class="fk-bingkai bs-layar" style="--r:2.727">${L.rangkaiSalat(m)}</div>`)}
    <main class="wadah tumpuk bs-halaman" data-kata="${ST().w || 'tidak'}"><section><p class="fk-inti">Ketuk putar di bawah untuk mendengar semuanya berurutan, atau dengarkan satu per satu. Surat sesudah Al-Fatihah Anda pilih sendiri.</p>${pilihTampil()}</section>
      <section>${isi}</section>
      <section class="rak"><h2>Lanjutkan ke</h2><ul><li><a href="#${F}-bacaan-sesudah"><span class="nama"><b>Dzikir sesudah salam</b><small>Istigfar, tasbih, dan Ayat Kursi</small></span>${ik('lanjut', 20)}</a></li><li><a href="#${F}-tata-salat"><span class="nama"><b>Tata cara salat</b><small>Gerakannya langkah demi langkah</small></span>${ik('lanjut', 20)}</a></li></ul></section>
      <p class="ingat">Kitab tiap bacaan ada di halaman masing-masing tempat.</p>${ustadz()}</main>
    <div class="pemutar f-${F} bs-pemutar"><div class="wadah"><div class="galat" role="alert" hidden></div>${kendali('<span class="kata-putar bs-kini">Putar semua dari takbir</span>')}</div></div>`;
    let ke = 0, jalan = false, layar = -1; const tayang = n => { if (n === layar) return; layar = n; const b = $('.bs-layar'); if (!b) return; b.style.setProperty('--r', n < 0 ? 2.727 : 1.579); b.innerHTML = n < 0 ? L.rangkaiSalat(m) : L.gambarLangkah('salat', U[n][1], m); b.classList.remove('ganti'); void b.offsetWidth; b.classList.add('ganti'); }; const judul = t => { const k = $('.bs-kini'); if (k) k.textContent = t; };
    const main = k => { ke = k; const u = urut[k]; $$('.bs-langkah.kini').forEach(e => e.classList.remove('kini')); if (!u) { jalan = false; ke = 0; tayang(-1); judul('Selesai. Putar lagi dari takbir'); return; }
      const el = $(`.bs-satu[data-k="${u.n}-${u.k}"]`), kotak = el.closest('.bs-langkah'); kotak.classList.add('kini'); if (innerWidth >= 900) tayang(u.n); judul(U[u.n][2]); if (urut[k + 1] && !urut[k + 1].d.q) siapkanDoa(urut[k + 1].d); else if (urut[k + 1]?.d.q) siapkanAyat(S.set.qari, 1, 1).catch(() => {});
      const b = el.getBoundingClientRect(); if (b.top < 70 || b.bottom > innerHeight - 130) el.scrollIntoView({ block: b.height > innerHeight - 230 ? 'start' : 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
      if (!u.d.f || !adaSuara(u.d)) return main(k + 1); let sisa = u.x; const sekali = () => bunyi(u.d, el, { ikut: 'urut', selesai() { if (!jalan) return; if (--sisa > 0) return setTimeout(() => jalan && el.isConnected && sekali(), 350); setTimeout(() => jalan && el.isConnected && main(k + 1), 500); } }); sekali(); };
    const A = aksiLafaz(PETA), lepas = f => el => { jalan = false; $$('.bs-langkah.kini').forEach(e => e.classList.remove('kini')); const k = el.closest('.bs-satu')?.dataset.k; if (k) ke = Math.max(0, urut.findIndex(u => `${u.n}-${u.k}` === k)); f(el); judul('Putar semua dari sini'); };
    pasangAksi({ ...A, bunyi: lepas(A.bunyi), penggal: lepas(A.penggal), putar() { if (sedangMain()) { jalan = false; hentikanDoa(); judul('Lanjutkan'); } else { jalan = true; main(ke); } } });
  });
}

export const BACAAN_MAZHAB = RUTE;
// untuk pencarian di Fikih Ibadah dan kartu di bab Salat
export const TEMPAT = [['niat', 'Niat', 'ushalli lafaz niat'], ['takbir', 'Takbiratul ihram', 'takbir allahu akbar'], ['iftitah', 'Doa iftitah', 'istiftah subhanakallahumma wajjahtu kabira'], ['basmalah', "Ta'awuz dan basmalah", 'taawudz audzubillah bismillah'], ['fatihah', 'Al-Fatihah dan amin', 'alfatihah aamiin'], ['surat', 'Surat sesudah Al-Fatihah', 'surah pendek qaf subuh magrib'], ['rukuk', 'Bacaan rukuk', 'ruku tasbih subhana rabbiyal adzim'], ['iktidal', 'Bacaan iktidal', 'itidal sami allahu rabbana lakal hamd bangun rukuk'], ['sujud', 'Bacaan sujud', 'tasbih subhana rabbiyal ala'], ['duduk', 'Duduk di antara dua sujud', 'rabbighfirli warhamni'], ['tasyahud', 'Tasyahud', 'tahiyat tahiyyat attahiyyatu'], ['selawat', 'Selawat', 'shalawat sholawat ibrahimiyah'], ['sebelum-salam', 'Doa sebelum salam', 'dajjal azab kubur'], ['salam', 'Salam', 'assalamualaikum'], ['sesudah', 'Dzikir sesudah salam', 'wirid istigfar tasbih ayat kursi zikir'], ['qunut', 'Bacaan qunut', 'allahummahdini subuh witir nazilah'], ['tilawah', 'Sujud tilawah dan sahwi', 'sajdah syukur'], ['jenazah', 'Bacaan salat jenazah', 'mayat mayit doa jenazah']];
export function rutekan(M, b) { const k = b.join('-'); if (!k) return layarBacaan(M); if (RUTE[k]) return layarUrutan(M, k); return layarTempat(M, k); }
// lembar periksa untuk ustadz: semua versi dengan rujukan lengkapnya
export const lembarBacaan = async () => {
  const [X, PETA] = await Promise.all([data(), bukaDoa()]), R = L => [...new Set(L || [])].map(r => bukaRujukan(X, r)).map(r => `${r.n}${r.nilai?.length ? ` (${r.nilai.map(([p, d]) => `${p}: ${d}`).join(', ')})` : ''} ${r.u}`).join('; '), L = [];
  for (const [n, p] of X.BACAAN.entries()) {
    const V = []; for (const v of p.v) { const d = await lengkapi(PETA.get(v.l)); V.push([`- ${v.j}${v.s ? ` (${v.s})` : ''}. ${v.t || TANDA[v.g][0]}${v.m ? `. Dipakai ${[...v.m].map(x => MAZHAB[x][1]).join(', ')}` : ''}${v.x ? `. ${v.x}` : ''}`, d.f.map(f => f[0].split('|').join(' ')).join(' '), `Arti: ${d.t}`, v.p ? `Perawi: ${v.p}` : '', v.k || '', `Rujukan: ${R(v.r)}`, ...(v.d || []).map(([a, b, r]) => `${a}: ${b} [${R(r ? [r] : [])}]`)].filter(Boolean).join('\n')); }
    L.push([`${n + 1}. ${p.j.toUpperCase()} (${p.a})`, p.n, ...V, ...(p.r || []).map(([w, , s, r]) => `- ${w}: ${s} [${R(r)}]`), ...URUT.filter(m => p.p[m]).map(m => `${MAZHAB[m][0]}: ${p.p[m][0]} [${R(p.p[m][1])}]`), ...p.b.map(r => `- ${r[0]}: ${URUT.map((m, i) => `${MAZHAB[m][1]} ${r[i + 1]}`).join(' | ')}`), ...p.q.map(([s, a, z, k, r]) => `Al-Qur'an ${infoSurat(s).nama} ayat ${a}${z > a ? ` sampai ${z}` : ''}: ${k}${r ? ` [${R(r)}]` : ''}`), ...p.u.map(u => `${u[1]}: ${u[2]} [${R(u[3])}]`), ...(p.c || []).map(c => `${c[0]}: ${c[1]} [${R(c[2])}]`)].join('\n'));
  }
  return L.join('\n\n\n');
};
