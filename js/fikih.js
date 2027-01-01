// Fikih Ibadah: 69 masalah ibadah dalam lima bab, dibandingkan menurut empat mazhab, lengkap dengan kitab dan dalilnya
import { gambar } from './gambar.js';
import { app, $, $$, S, simpan, ik, esc, koma, kepala, pasangAksi, pergi } from './alat.js';
import { berkas, denganIsi, ujian, ar } from './latihan.js';
import { mainkan, berhenti, sedangMain, siapkanAyat, ayatDi, ucapkan, siapkanBerkas, alamatSuara, WADAH_FIKIH } from './suara.js';
import { muatSurat, infoSurat } from './mushaf.js';
import { putarAyat } from './sharaf.js';
import { ambilHadis, halamanHadis } from './hadits-sumber.js';
import { bacaan, siapkanBacaan, bunyikanBacaan } from './hadits-bacaan.js';
import { gantiLaju, bilahNilai } from './bingkai.js';

const F = 'fikih'; export const NAMA_FIKIH = 'Fikih Ibadah', JUMLAH_FIKIH = 69;
// nama mazhab: panjang, pendek, imamnya
export const MAZHAB = { H: ['Al-Hanafiyah', 'Hanafi', 'Abu Hanifah'], M: ['Al-Malikiyah', 'Maliki', 'Malik bin Anas'], S: ["Asy-Syafi'iyah", "Syafi'i", "Asy-Syafi'i"], B: ['Al-Hanabilah', 'Hanbali', 'Ahmad bin Hanbal'] };
const URUT = ['H', 'M', 'S', 'B'], BABNYA = { thaharah: ['Thaharah', 'Bersuci', 'kolam'], salat: ['Salat', 'Cara, waktu, dan jemaahnya', 'salat'], zakat: ['Zakat', 'Harta, kadar, dan penerimanya', 'zakat'], puasa: ['Puasa', 'Niat, pembatal, dan hilal', 'puasa'], haji: ['Haji dan Umrah', 'Dari miqat sampai tawaf wada\'', 'haji'] };
const daftar = () => berkas('fikih/daftar').then(m => m.BAB), isiBab = b => berkas(`fikih/${b}`).then(m => m.SOAL), lukisan = () => import('./fikih-gambar.js');
const C = () => S.fikih.r ||= {}, kunci = (b, i) => `${b}-${i}`, sudah = (b, i) => !!C()[kunci(b, i)], banyak = b => Object.keys(C()).filter(k => !b || k.startsWith(b + '-')).length;
const pilihan = () => URUT.includes(S.fikih.m) ? S.fikih.m : 'H', ingatMazhab = m => { S.fikih.m = m; simpan(); };
export const fikihDibaca = () => Math.min(JUMLAH_FIKIH, banyak());
export const kartuFikih = () => { const n = fikihDibaca(), t = S.fikih.t; return { nama: n ? `${n} dari ${JUMLAH_FIKIH} masalah sudah dibaca` : 'Bandingkan empat mazhab, dengan dalilnya', ket: 'Thaharah, salat, zakat, puasa, haji', ke: t && /^[a-z]+-[a-z-]+$/.test(t) ? `#fikih-${t}` : '#fikih' }; };

/* ---------- pecahan tampilan ---------- */
const jauh = (u, t, k = 'tautan') => `<a class="${k}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const cip = (m, kecil) => `<span class="fk-cip mz-${m}">${kecil ? MAZHAB[m][1] : MAZHAB[m][0]}</span>`, cipSemua = L => L.map(m => cip(m, 1)).join('');
const gabungNama = L => L.length > 1 ? `${L.slice(0, -1).join(', ')}${L.length > 2 ? ',' : ''} dan ${L[L.length - 1]}` : L[0];
// fardu, rukun, dan syarat sama akibatnya: kalau ditinggalkan, ibadahnya tidak sah. Jadi dihitung sama.
const setara = v => v.replace(/^(rukun|syarat sah|syarat|fardu)\b/, 'fardu'), sel = (r, m) => r[1 + URUT.indexOf(m)];
const kelompok = r => { const G = []; for (const m of URUT) { const v = sel(r, m), g = G.find(x => x.v === v); g ? g.m.push(m) : G.push({ v, m: [m] }); } return G; };
const kompak = r => new Set(r.slice(1).map(setara)).size === 1;
const pilihMazhab = (m, label = 'Pilih mazhab') => `<div class="fk-pilih" role="group" aria-label="${label}">${URUT.map(x => `<button type="button" class="mz-${x}" data-aksi="mazhab" data-m="${x}" aria-pressed="${x === m}"><i></i>${MAZHAB[x][1]}</button>`).join('')}</div>`;
const tandaiPilihan = (m, el = app) => $$('.fk-pilih button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
const ustadz = (t = 'Kalau ada keadaan Anda yang tidak persis sama dengan contoh di sini') => `<p class="ingat fk-ustadz">${t}, tanyakan kepada ustadz yang Anda percaya.</p>`;
const kepalaFk = (judul, balik, isi = '', ke = '') => `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(judul, { balik, ke })}</div>${isi}<div class="galat" role="alert" hidden></div></div></header>`;
const samaDiJudul = B => B.soal.reduce((n, s) => n + s[4].filter(r => !kompak(r)).length, 0);

/* ---------- halaman utama ---------- */
const PINTU = [['banding', 'tukar', 'Bandingkan dua mazhab', 'Pilih dua, lihat apa yang sama dan apa yang berbeda'], ['tata', 'langkah', 'Tata cara langkah demi langkah', 'Wudu, mandi, tayamum, salat, umrah, dan haji menurut mazhab pilihan'], ['hitung', 'timbang', 'Hitung zakat dan fidyah', 'Emas, tabungan, panen, fitrah, dan fidyah'], ['imam', 'imam', 'Empat imam', 'Kapan mereka hidup, dan siapa belajar kepada siapa'], ['adab', 'adab', 'Adab saat berbeda', 'Salat di belakang imam yang berbeda mazhab, dan mengapa ulama berbeda'], ['uji', 'uji', 'Uji pemahaman', 'Dua belas soal dari semua bab']];
const barisSoal = (b, [i, j, , t, T], n) => `<li data-cari="${esc(`${j} ${t} ${T.map(r => r[0]).join(' ')}`.toLowerCase())}"><a href="#fikih-${b}-${i}"><span class="fk-no${sudah(b, i) ? ' sudah' : ''}">${sudah(b, i) ? `${ik('benar', 20)}<span class="tersembunyi">Sudah dibaca</span>` : n}</span><span class="nama"><b>${j}</b><small>${t}</small>${ringkasBeda(T)}</span>${ik('lanjut', 20)}</a></li>`;
// satu baris: siapa bersama siapa pada pertanyaan utamanya
const ringkasBeda = T => { const r = T.find(x => !kompak(x)); if (!r) return '<span class="fk-grup"><em>Keempatnya sama</em></span>'; const G = []; for (const m of URUT) { const v = setara(sel(r, m)), g = G.find(x => x.v === v); g ? g.m.push(m) : G.push({ v, m: [m] }); } return `<span class="fk-grup" aria-label="${esc(`${r[0]}: ${G.map(g => gabungNama(g.m.map(m => MAZHAB[m][1]))).join('; ')}`)}">${G.map(g => `<i>${g.m.map(m => `<u class="mz-${m}">${MAZHAB[m][1]}</u>`).join('')}</i>`).join('')}</span>`; };
function layarUtama() {
  denganIsi(F, NAMA_FIKIH, '#belajar', Promise.all([daftar(), lukisan()]), ([BAB, L]) => {
    const n = fikihDibaca(), lanjut = BAB.flatMap(b => b.soal.map(s => [b.id, ...s])).find(([b, i]) => !sudah(b, i));
    app.innerHTML = `${kepalaFk(NAMA_FIKIH, '#belajar', `<p class="capaian">Hubungan dengan Allah, menurut empat mazhab. Sumbernya satu, alirannya empat.</p><div class="fk-hulu">${L.mataAir()}</div><div class="fk-maju"><p><b>${n}</b> dari ${JUMLAH_FIKIH} masalah sudah dibaca</p>${bilahNilai(n / JUMLAH_FIKIH)}${lanjut ? `<a class="btn" href="#fikih-${lanjut[0]}-${lanjut[1]}">${n ? 'Lanjut' : 'Mulai'}: ${lanjut[2]}</a>` : ''}</div>`)}
    <main class="wadah tumpuk fk-utama"><section><h2>Lima bab</h2><ul class="fk-bab">${BAB.map(b => { const d = banyak(b.id), c = b.soal.length; return `<li><a href="#fikih-${b.id}" class="bab-${b.id}"><span class="fk-foto">${L.sampulBab(b.id)}${L.sampulBab(b.id, 1)}</span><span class="nama"><b>${BABNYA[b.id][0]}</b><span class="ar-biasa" lang="ar" dir="rtl">${b.arab}</span><small>${b.ringkas}</small><small class="fk-hitung">${d ? `${d} dari ${c} dibaca` : `${c} masalah`}</small>${d ? bilahNilai(d / c) : ''}</span></a></li>`; }).join('')}</ul></section>
      <section class="rak"><h2>Alat bantu</h2><ul>${PINTU.map(([k, g, a, c]) => `<li><a href="#fikih-${k}"><span class="fk-ikon">${L.ikonPintu(g)}</span><span class="nama"><b>${a}</b><small>${c}</small></span>${ik('lanjut', 20)}</a></li>`).join('')}</ul></section>
      <section><h2>Cari masalah</h2><label class="kolom-cari fk-cari">${ik('cari', 22)}<input type="search" placeholder="Misalnya qunut, sentuh, perhiasan" aria-label="Cari masalah fikih" autocomplete="off"></label><div class="rak fk-hasil" aria-live="polite"></div></section>
      ${ustadz()}</main>`;
    pasangAksi({}); const masuk = $('.fk-cari input');
    masuk.addEventListener('input', () => { const q = masuk.value.trim().toLowerCase().split(/\s+/).filter(Boolean), H = q.length && q.join('').length > 1 ? BAB.flatMap(b => b.soal.map((s, i) => [b.id, s, i])).filter(([b, s]) => { const t = `${b} ${BABNYA[b][0]} ${s[1]} ${s[3]} ${s[4].map(r => r.join(' ')).join(' ')}`.toLowerCase(); return q.every(k => t.includes(k)); }) : []; $('.fk-hasil').innerHTML = H.length ? `<ul>${H.slice(0, 20).map(([b, s, i]) => barisSoal(b, s, i + 1)).join('')}</ul>` : q.join('').length > 1 ? '<p class="ingat">Belum ada yang cocok. Coba satu kata saja.</p>' : ''; });
  });
}

/* ---------- satu bab ---------- */
function layarBab(b) {
  denganIsi(F, BABNYA[b][0], '#fikih', Promise.all([daftar(), lukisan()]), ([BAB, L]) => {
    const i = BAB.findIndex(x => x.id === b), B = BAB[i], d = banyak(b), lalu = BAB[i - 1], nanti = BAB[i + 1], beda = samaDiJudul(B), semua = B.soal.reduce((n, s) => n + s[4].length, 0);
    app.innerHTML = `${kepalaFk(BABNYA[b][0], '#fikih', `<p class="istilah-atas" lang="ar" dir="rtl">${B.arab}</p><p class="capaian">${B.ringkas}</p><div class="fk-hulu">${L.sampulBab(b, 1)}</div>`, `${i + 1} dari 5`)}
    <main class="wadah tumpuk"><section><p class="kabar"><b>${d}</b> dari ${B.soal.length} masalah sudah dibaca.</p>${bilahNilai(d / B.soal.length)}<p class="ingat">Dari ${semua} hal yang dibandingkan di bab ini, ${semua - beda} sama di keempat mazhab dan ${beda} berbeda. Nama yang berada dalam satu kotak berarti jawabannya sama.</p></section>
      <section class="rak fk-daftar"><h2>${B.soal.length} masalah</h2><ul>${B.soal.map((s, n) => barisSoal(b, s, n + 1)).join('')}</ul></section>
      <div class="aksi"><a class="btn" href="#fikih-uji-${b}">Uji pemahaman bab ini</a></div>${ustadz()}
      <div class="sebelah">${lalu ? `<a href="#fikih-${lalu.id}">${ik('kembali', 20)}<span><small>Bab sebelumnya</small>${BABNYA[lalu.id][0]}</span></a>` : '<span></span>'}${nanti ? `<a href="#fikih-${nanti.id}"><span><small>Bab berikutnya</small>${BABNYA[nanti.id][0]}</span>${ik('lanjut', 20)}</a>` : ''}</div></main>`;
    pasangAksi({});
  });
}

/* ---------- satu masalah ---------- */
const kartuPendapat = (s, m, pilih) => { const [a, u, K] = s.p[m]; return `<li class="fk-pendapat mz-${m}${m === pilih ? ' terpilih' : ''}" data-m="${m}"><button type="button" data-aksi="mazhab" data-m="${m}" data-gulir="1" aria-label="Tampilkan gambar menurut ${MAZHAB[m][0]}"><span class="fk-nama">${MAZHAB[m][0]}</span><b>${a}</b></button><p>${u}</p><p class="fk-kitab">${K.map(([n, l]) => l ? jauh(l, n) : `<span>${n}</span>`).join('')}</p></li>`; };
const tabel = T => `<ul class="fk-banding">${T.map(r => { const G = kelompok(r); return `<li><b>${r[0]}</b>${G.length === 1 ? `<span class="fk-sama"><em>${G[0].v}</em><small>Keempatnya sama</small></span>` : G.map(g => `<span><em>${g.v}</em><span>${cipSemua(g.m)}</span></span>`).join('')}</li>`; }).join('')}</ul>
  <div class="fk-tabel"><table><thead><tr><td></td>${URUT.map(m => `<th scope="col" class="mz-${m}">${MAZHAB[m][0]}</th>`).join('')}</tr></thead><tbody>${T.map(r => `<tr class="${kompak(r) ? 'kompak' : ''}"><th scope="row">${r[0]}</th>${URUT.map(m => `<td class="mz-${m}">${sel(r, m)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const pemakai = w => w === '*' ? '<span class="fk-cip netral">Dipakai bersama</span>' : w === '-' ? '<span class="fk-cip netral">Dipakai pendapat ulama lain</span>' : `<span class="fk-pakai">Dipakai ${cipSemua([...w].sort((a, b) => URUT.indexOf(a) - URUT.indexOf(b)))}</span>`;
const kepalaDalil = (jenis, nama, derajat, w) => `<header><span class="fk-jenis">${jenis}</span><b>${nama}</b>${derajat ? `<span class="fk-derajat">${derajat}</span>` : ''}${pemakai(w)}</header>`;
const maksud = m => m ? `<p class="fk-maksud"><small>Kaitannya</small>${m}</p>` : '';
const DALIL = {
  q: d => `<li class="fk-dalil" data-q="${d.s}:${d.y}">${kepalaDalil("Al-Qur'an", `${infoSurat(d.s).nama} ayat ${d.y}`, '', d.w)}<div class="fk-isi"><p class="ingat">Membuka ayatnya...</p></div>${maksud(d.m)}</li>`,
  h: d => `<li class="fk-dalil" data-h="${d.id}">${kepalaDalil('Hadis', '', '', d.w)}<div class="fk-isi"><p class="ingat">Membuka hadisnya...</p></div>${maksud(d.m)}</li>`,
  x: d => `<li class="fk-dalil">${kepalaDalil('Hadis', d.r, d.g, d.w)}<p class="fk-makna">${d.m}</p><p class="fk-kitab">${jauh(d.u, `Baca di ${new URL(d.u).hostname.replace(/^www\./, '')}`)}</p></li>`
};
const melipat = (isi, panjang) => panjang ? `<div class="fk-lipat">${isi}<button type="button" class="tautan" data-aksi="buka">Selengkapnya</button></div>` : isi;
const rapiArti = t => t.replace(/\[\d+\]/g, '');
async function isiAyat(el) {
  const [s, y] = el.dataset.q.split(':').map(Number); try { await muatSurat(s); } catch { $('.fk-isi', el).innerHTML = `<p class="ingat">Ayatnya belum bisa dibuka. Periksa internet, lalu buka lagi halaman ini.</p>`; return; }
  const a = ayatDi(s, y), n = a.kata.length; $('.fk-isi', el).innerHTML = melipat(`<button type="button" class="fk-ayat" data-aksi="ayat" data-s="${s}" data-n="${y}" aria-label="Dengar ${infoSurat(s).nama} ayat ${y}"><span class="bulat-kecil">${ik('putar', 20)}</span><span class="ar" lang="ar" dir="rtl">${a.kata.map(k => `<span>${k[0]}</span>`).join(' ')}</span></button><p class="arti-ayat">${rapiArti(a.arti)}</p>`, n > 34) + `<p class="fk-kitab"><a class="tautan" href="#ayat-${s}-${y}">Buka ayat ini</a>${jauh(`https://quran.kemenag.go.id/quran/per-ayat/surah/${s}?from=${y}&to=${y}`, "Qur'an Kemenag")}</p>`;
}
async function isiHadis(L) {
  const ids = L.map(e => +e.dataset.h); let H = []; try { H = await ambilHadis(ids); } catch {}
  for (const el of L) { const id = +el.dataset.h, h = H.find(x => x.id === id), b = bacaan(id), kotak = $('.fk-isi', el); if (!h) { kotak.innerHTML = `<p class="ingat">Teks hadisnya belum bisa dibuka. ${jauh(halamanHadis(id), 'Baca di HadeethEnc.com')}</p>`; continue; }
    $('header b', el).textContent = h.hr.replace(/Diriwayatkan oleh /g, '').replace(/ - /g, ', ').replace(/^HR\. /, 'HR. '); $('header b', el).insertAdjacentHTML('afterend', `<span class="fk-derajat">${esc(h.derajat)}</span>`);
    kotak.innerHTML = melipat(`${b ? `<button type="button" class="fk-ayat hadis" data-aksi="hadis" data-id="${id}" aria-label="Dengar bacaan hadisnya"><span class="bulat-kecil">${ik('putar', 20)}</span><span class="ar-biasa" lang="ar" dir="rtl">${esc(h.ar)}</span></button>` : `<p class="ar-biasa fk-hadis" lang="ar" dir="rtl">${esc(h.ar)}</p>`}<p class="arti-ayat">${esc(h.arti)}</p>`, h.arti.length > 330) + `<p class="fk-kitab"><a class="tautan" href="#hadis-lihat-${id}">Buka hadis ini</a>${jauh(halamanHadis(id), 'HadeethEnc.com')}</p>`; }
}
const waqaf = t => t.replace(/[\u064B-\u0650]+(?=\u0651?$)/, ''); // istilah dibaca berhenti, seperti rekamannya
const ZAMAN = { s: ['Salaf', 'Sahabat, tabi\'in, dan imam-imam awal'], k: ['Khalaf', 'Ulama sesudah mereka'], z: ['Masa kini', 'Ulama dan majelis fatwa zaman sekarang'] };
const ulama = U => ['s', 'k', 'z'].map(z => { const L = U.filter(u => u[0] === z); return L.length ? `<div class="fk-zaman"><h3>${ZAMAN[z][0]}<small>${ZAMAN[z][1]}</small></h3><ul>${L.map(([, n, t, k, u]) => `<li><b>${n}</b><p>${t}</p><p class="fk-kitab">${u ? jauh(u, k) : `<span>${k}</span>`}</p></li>`).join('')}</ul></div>` : ''; }).join('');
const semuaSumber = s => { const M = new Map(), t = (n, u) => { if (u && !M.has(u)) M.set(u, n); }; for (const m of URUT) for (const [n, u] of s.p[m][2]) t(n, u); if (s.s[2]) t(...s.s[2]); if (s.x[1]) t(...s.x[1]); for (const u of s.u) t(u[3], u[4]); for (const [u, j] of s.l) t(j, u); return [...M]; };
const rasio = svg => (480 / (+svg.match(/viewBox="0 0 480 (\d+)/)?.[1] || 480)).toFixed(3); // lebar banding tinggi gambar
const BAGIAN_SUARA = ['Pertanyaan', 'H', 'M', 'S', 'B', 'Sebab'];

function layarMasalah(b, i) {
  denganIsi(F, BABNYA[b][0], `#fikih-${b}`, Promise.all([isiBab(b), lukisan(), berkas('fikih/suara').then(m => m.WAKTU).catch(() => ({}))]), ([SOAL, L, WAKTU]) => {
    const n = SOAL.findIndex(x => x.i === i), s = SOAL[n]; if (!s) return pergi(`#fikih-${b}`);
    let m = pilihan(), bagian = -1, jalan = false, gb; const k = kunci(b, i), W = WAKTU[k], lalu = SOAL[n - 1], nanti = SOAL[n + 1], babLanjut = Object.keys(BABNYA)[Object.keys(BABNYA).indexOf(b) + 1]; S.fikih.t = k; simpan();
    app.innerHTML = `${kepalaFk(s.j, `#fikih-${b}`, `<p class="istilah-atas" lang="ar" dir="rtl">${s.a}</p><p class="fk-tanya">${s.t}</p>${pilihMazhab(m)}<div class="fk-bingkai" style="--r:${rasio(gb = L.gambarFikih(b, s, m))}">${gb}</div>
      ${W ? `<div class="fk-dengar"><button type="button" class="putar" data-aksi="putar" aria-label="Dengarkan penjelasan">${ik('putar', 28)}</button><div class="fk-jalur"><span class="fk-judul-dengar">Dengarkan penjelasan</span><span class="fk-rel"><i></i></span></div><button type="button" class="laju" data-aksi="laju" aria-label="Kecepatan suara">${String(S.set.laju).replace('.', ',')}×</button></div>` : ''}`, `${n + 1} dari ${SOAL.length}`)}
    <main class="wadah tumpuk fk-isi-masalah"><section><p class="fk-inti">${s.n}</p><ul class="fk-empat">${URUT.map(x => kartuPendapat(s, x, m)).join('')}</ul><div class="aksi"><button type="button" class="btn kedua" data-aksi="empat">Lihat keempat gambarnya sekaligus</button></div><div class="fk-semua" hidden></div></section>
      <section class="fk-sepakat"><h2>${ik('benar', 22)}Yang disepakati</h2><p>${s.s[0]}</p>${s.s[1] ? `<p class="ingat">${s.s[1]}</p>` : ''}<p class="fk-kitab">${s.s[2] ? jauh(s.s[2][1], s.s[2][0]) : ''}</p></section>
      <section><h2>Bandingkan</h2>${tabel(s.b)}</section>
      <section><h2>Dalilnya</h2><ul class="fk-dalil-dalil">${s.d.map(d => DALIL[d.j](d)).join('')}</ul></section>
      <section class="fk-sebab"><h2>Mengapa berbeda?</h2><p>${s.x[0]}</p>${s.x[1] ? `<p class="fk-kitab">${jauh(s.x[1][1], s.x[1][0])}</p>` : ''}</section>
      ${s.u.length ? `<section><h2>Pendapat ulama</h2>${ulama(s.u)}</section>` : ''}
      <section><h2>Kata kunci</h2><p>Ketuk untuk mendengar.</p><ul class="fk-kata">${s.k.map(([a, l, t], x) => `<li><button type="button" data-aksi="kata" data-x="${x}">${ar(a)}<span class="latin">${l}</span><span>${t}</span></button></li>`).join('')}</ul></section>
      <details class="fk-sumber"><summary>Semua rujukan halaman ini</summary><ul>${semuaSumber(s).map(([u, t]) => `<li>${jauh(u, t)}</li>`).join('')}</ul></details>
      ${ustadz()}
      <div class="sebelah">${lalu ? `<a href="#fikih-${b}-${lalu.i}">${ik('kembali', 20)}<span><small>Sebelumnya</small>${lalu.j}</span></a>` : `<a href="#fikih-${b}">${ik('kembali', 20)}<span><small>Kembali</small>${BABNYA[b][0]}</span></a>`}${nanti ? `<a href="#fikih-${b}-${nanti.i}"><span><small>Berikutnya</small>${nanti.j}</span>${ik('lanjut', 20)}</a>` : babLanjut ? `<a href="#fikih-${babLanjut}"><span><small>Bab berikutnya</small>${BABNYA[babLanjut][0]}</span>${ik('lanjut', 20)}</a>` : '<a href="#fikih-uji"><span><small>Berikutnya</small>Uji pemahaman</span>' + ik('lanjut', 20) + '</a>'}</div></main>`;
    const tampil = (x, ingat = true) => { if (x === m && !ingat) return; m = x; if (ingat) ingatMazhab(x); const el = $('.fk-bingkai'); if (!el) return; el.innerHTML = gb = L.gambarFikih(b, s, x); el.style.setProperty('--r', rasio(gb)); el.classList.remove('ganti'); void el.offsetWidth; el.classList.add('ganti'); tandaiPilihan(x); $$('.fk-pendapat').forEach(e => e.classList.toggle('terpilih', e.dataset.m === x)); };
    const alamat = () => siapkanBerkas(`fikih/${k}`, WADAH_FIKIH);
    const sorotBagian = x => { if (x === bagian) return; bagian = x; const t = BAGIAN_SUARA[x]; $('.fk-judul-dengar').textContent = x === 0 ? 'Pertanyaannya' : x === 5 ? 'Mengapa berbeda' : `Menurut ${MAZHAB[t][0]}`; if (MAZHAB[t]) tampil(t, false); $('.fk-sebab').classList.toggle('sorot', x === 5); };
    const putar = (dari = 0) => { jalan = true; bagian = -1; mainkan(alamat(), { dari: dari * 1000, tiap(t) { if (t === Infinity) return; const d = t / 1000; let x = 0; while (x < 5 && W[x + 1] <= d + .05) x++; sorotBagian(x); const r = $('.fk-rel i'); if (r) r.style.width = `${Math.min(100, d / W[6] * 100).toFixed(1)}%`; }, selesai() { jalan = false; C()[k] = 1; simpan(); const j = $('.fk-judul-dengar'); if (j) { j.textContent = 'Dengarkan lagi'; $('.fk-rel i').style.width = '0'; $('.fk-sebab').classList.remove('sorot'); } } }); };
    pasangAksi({
      mazhab(el) { const x = el.dataset.m; if (jalan && sedangMain() && W) { ingatMazhab(x); putar(W[1 + URUT.indexOf(x)]); } tampil(x); if (el.dataset.gulir && $('.fk-pilih').getBoundingClientRect().bottom < 0) $('.fk-pilih').scrollIntoView({ block: 'start', behavior: 'smooth' }); },
      putar() { if (sedangMain() && jalan) { jalan = false; berhenti(); } else putar(0); }, laju: gantiLaju,
      empat(el) { const x = $('.fk-semua'), buka = x.hidden; if (buka && !x.firstChild) x.innerHTML = URUT.map(y => `<figure class="mz-${y}">${L.gambarFikih(b, s, y)}<figcaption><b>${MAZHAB[y][0]}</b>${s.p[y][0]}</figcaption></figure>`).join(''); x.hidden = !buka; el.textContent = buka ? 'Tutup keempat gambarnya' : 'Lihat keempat gambarnya sekaligus'; },
      ayat(el) { jalan = false; putarAyat(el); }, buka(el) { el.parentElement.classList.add('terbuka'); el.remove(); },
      hadis(el) { jalan = false; if (el.classList.contains('berbunyi') && sedangMain()) return berhenti(); const B = bacaan(+el.dataset.id); bunyikanBacaan(B, 0, B.n.length - 1, {}); setTimeout(() => el.classList.add('berbunyi'), 0); },
      kata(el) { jalan = false; const [a, , , c = 'k'] = s.k[el.dataset.x]; ucapkan(waqaf(a), { suara: c }); setTimeout(() => el.classList.add('berbunyi'), 0); }
    });
    $$('.fk-dalil[data-q]').forEach(isiAyat); const HD = $$('.fk-dalil[data-h]'); if (HD.length) isiHadis(HD);
    const akhir = $('.sebelah'); if (window.IntersectionObserver) { const o = new IntersectionObserver(E => { if (E.some(e => e.isIntersecting) && scrollY > 300) { C()[k] = 1; simpan(); o.disconnect(); } }); o.observe(akhir); }
  });
}

/* ---------- bandingkan dua mazhab ---------- */
const pasangan = (a, b) => URUT.filter(m => m === a || m === b).join('');
function layarBanding() {
  denganIsi(F, 'Bandingkan dua mazhab', '#fikih', Promise.all([daftar(), lukisan()]), ([BAB, L]) => {
    const R = BAB.flatMap(b => b.soal.flatMap(([i, j, , , T]) => T.map(r => ({ b: b.id, i, j, r })))), sama = (p, q, D = R) => D.filter(o => setara(sel(o.r, p)) === setara(sel(o.r, q))).length, P = {};
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) P[URUT[i] + URUT[j]] = [sama(URUT[i], URUT[j]), R.length];
    let [x, y] = Array.isArray(S.fikih.b) && S.fikih.b.length === 2 && S.fikih.b.every(m => URUT.includes(m)) && S.fikih.b[0] !== S.fikih.b[1] ? S.fikih.b : ['S', 'H'], bab = 'thaharah', beda = true;
    const baris2 = (m, ke) => `<div class="fk-pilih fk-dua" role="group" aria-label="Mazhab ${ke ? 'kedua' : 'pertama'}">${URUT.map(z => `<button type="button" class="mz-${z}" data-aksi="pasang" data-ke="${ke}" data-m="${z}" aria-pressed="${z === m}"><i></i>${MAZHAB[z][1]}</button>`).join('')}</div>`;
    app.innerHTML = `${kepalaFk('Bandingkan dua mazhab', '#fikih', `<p class="capaian">Makin tebal garisnya, makin sering jawaban keduanya sama.</p><div class="fk-hulu fk-peta"></div><div class="fk-duo"></div>`)}<main class="wadah tumpuk"><section class="fk-hasil-banding"></section></main>`;
    const isi = () => {
      const D = R.filter(o => !bab || o.b === bab), n = sama(x, y, D), T = beda ? D.filter(o => setara(sel(o.r, x)) !== setara(sel(o.r, y))) : D, G = []; for (const o of T) { const g = G[G.length - 1]; g && g.i === o.i && g.b === o.b ? g.r.push(o.r) : G.push({ ...o, r: [o.r] }); }
      $('.fk-peta').innerHTML = L.petaSama(P, pasangan(x, y)); $('.fk-duo').innerHTML = baris2(x, 0) + baris2(y, 1);
      $('.fk-hasil-banding').innerHTML = `<p class="kabar">${MAZHAB[x][0]} dan ${MAZHAB[y][0]} menjawab sama di <b>${n}</b> dari ${D.length} hal${bab ? ` dalam bab ${BABNYA[bab][0]}` : ''}.</p>${bilahNilai(n / D.length)}<p class="ingat">Angka ini hanya menghitung baris tabel di modul ini. Banyak samanya tidak berarti lebih benar, dan berbeda tidak berarti salah.</p>
        <div class="ruas saring fk-saring">${[...Object.entries(BABNYA).map(([k, v]) => [k, k === 'haji' ? 'Haji' : v[0]]), ['', 'Semua']].map(([k, t]) => `<button type="button" data-aksi="bab" data-b="${k}" aria-pressed="${k === bab}">${t}</button>`).join('')}</div>
        <label class="saklar">Hanya yang berbeda<input type="checkbox" data-aksi="beda" ${beda ? 'checked' : ''}></label>
        <ul class="fk-duo-daftar">${G.map(g => `<li><a href="#fikih-${g.b}-${g.i}">${g.j}${ik('lanjut', 18)}</a><p class="fk-kepala-duo" aria-hidden="true">${cip(x, 1)}${cip(y, 1)}</p>${g.r.map(r => `<div class="${setara(sel(r, x)) === setara(sel(r, y)) ? 'kompak' : ''}"><b>${r[0]}</b><span class="mz-${x}"><span class="tersembunyi">${MAZHAB[x][1]}: </span>${sel(r, x)}</span><span class="mz-${y}"><span class="tersembunyi">${MAZHAB[y][1]}: </span>${sel(r, y)}</span></div>`).join('')}</li>`).join('') || '<li><p>Tidak ada perbedaan di bab ini.</p></li>'}</ul>`;
    };
    isi(); pasangAksi({ pasang(el) { const m = el.dataset.m; if (+el.dataset.ke) { if (m === x) x = y; y = m; } else { if (m === y) y = x; x = m; } S.fikih.b = [x, y]; simpan(); isi(); $(`.fk-duo [data-ke="${el.dataset.ke}"][data-m="${m}"]`)?.focus({ preventScroll: true }); }, bab(el) { bab = el.dataset.b; isi(); }, beda(el) { beda = el.checked; isi(); } });
  });
}

/* ---------- tata cara langkah demi langkah ---------- */
function layarTataDaftar() {
  denganIsi(F, 'Tata cara', '#fikih', Promise.all([berkas('fikih/tata'), lukisan()]), ([{ TATA }, L]) => {
    const G = { wudu: 'tangan', mandi: 'mandi', tayamum: 'tepuk', salat: 'sedekap', haji: 'tawaf' }, m = pilihan();
    app.innerHTML = `${kepalaFk('Tata cara', '#fikih', '<p class="capaian">Pilih ibadahnya, lalu pilih mazhabnya. Gambar dan hukumnya ikut berubah.</p>')}<main class="wadah tumpuk"><ul class="fk-bab fk-tata-daftar">${Object.entries(TATA).map(([k, t]) => `<li><a href="#fikih-tata-${k}"><span class="fk-foto">${L.gambarLangkah(k, G[k], m)}</span><span class="nama"><b>${t.nama}</b><span class="ar-biasa" lang="ar" dir="rtl">${t.arab}</span><small>${t.ringkas}</small><small class="fk-hitung">${t.langkah.length} langkah</small></span></a></li>`).join('')}</ul>${ustadz()}</main>`; pasangAksi({});
  });
}
function layarTata(k) {
  denganIsi(F, 'Tata cara', '#fikih-tata', Promise.all([berkas('fikih/tata'), lukisan(), daftar()]), ([{ TATA }, L, BAB]) => {
    const t = TATA[k]; if (!t) return pergi('#fikih-tata'); let m = pilihan(); const baris = ([b, i, n, nm]) => { const s = BAB.find(x => x.id === b).soal.find(x => x[0] === i), r = s[4][n]; return { r, nm: nm || r[0], ke: `#fikih-${b}-${i}`, j: s[1] }; };
    const hukum = R => R.map(baris).map(({ r, nm, ke }) => `<li><a href="${ke}"><small>${nm}</small><b class="mz-${m}">${sel(r, m)}</b>${kompak(r) ? `<span class="fk-lain">${new Set(r.slice(1)).size === 1 ? 'sama di keempat mazhab' : 'harus ada menurut keempatnya, hanya istilahnya yang berbeda'}</span>` : `<span class="fk-lain">${kelompok(r).filter(g => !g.m.includes(m)).map(g => `${gabungNama(g.m.map(x => MAZHAB[x][1]))}: ${g.v}`).join('. ')}</span>`}</a></li>`).join('');
    app.innerHTML = `${kepalaFk(t.nama, '#fikih-tata', `<p class="istilah-atas" lang="ar" dir="rtl">${t.arab}</p><p class="capaian">${t.ringkas}</p>${pilihMazhab(m, 'Tampilkan menurut mazhab')}`)}<main class="wadah tumpuk"><ol class="fk-tata"></ol><section><h2>Sumber tata caranya</h2><ul class="fk-sumber-tata">${t.dari.map(([n, u]) => `<li>${u[0] === '#' ? `<a class="tautan" href="${u}">${n}</a>` : jauh(u, n)}</li>`).join('')}</ul><p class="ingat">Hukum tiap langkah diambil dari tabel masalahnya. Ketuk hukumnya untuk melihat kitab dan dalilnya.</p></section>${ustadz('Kalau ada langkah yang masih meragukan')}</main>`;
    const isi = () => { $('.fk-tata').innerHTML = t.langkah.map(([j, g, ket, R], n) => `<li><span class="fk-foto">${L.gambarLangkah(k, g, m)}<i>${n + 1}</i></span><div><h3>${j}</h3><p>${ket}</p>${R.length ? `<ul class="fk-hukum">${hukum(R)}</ul>` : ''}</div></li>`).join(''); tandaiPilihan(m); };
    isi(); pasangAksi({ mazhab(el) { m = el.dataset.m; ingatMazhab(m); isi(); } });
  });
}

/* ---------- empat imam ---------- */
const SIYAR = n => `https://shamela.ws/book/10906/${n}`;
const IMAM = [
  ['H', "An-Nu'man bin Tsabit, Abu Hanifah", 'أَبُو حَنِيفَة', 'Lahir 80 H, tumbuh di Kufah, wafat 150 H di Baghdad.', "Belajar kepada Hammad bin Abi Sulaiman dan 'Atha' bin Abi Rabah. Mazhabnya ditulis dua muridnya, Abu Yusuf dan Muhammad bin al-Hasan.", 'Apabila datang hadis yang sahih sanadnya dari Nabi, kami mengambilnya dan tidak melampauinya.', 'Al-Intiqa\', Ibnu \'Abdil Barr, hlm. 144, sanadnya dinilai sahih', 'https://islamqa.info/ar/answers/314907', [['Lahirnya: Siyar A\'lam an-Nubala\', adz-Dzahabi, 6/391', SIYAR(4641)], ['Wafatnya: Siyar 6/403', SIYAR(4653)]], ['Al-Hidayah, al-Marghinani', 'https://shamela.ws/book/11820']],
  ['M', 'Malik bin Anas al-Ashbahi', 'مَالِكُ بْنُ أَنَس', 'Lahir 93 H dan wafat 179 H, keduanya di Madinah.', "Belajar kepada Nafi' dan az-Zuhri. Kitabnya al-Muwaththa', dan beliau memberi perhatian besar pada amalan penduduk Madinah.", 'Aku hanya manusia, bisa benar dan bisa salah. Timbanglah pendapatku dengan Al-Kitab dan Sunah.', 'Dinukil islamqa.info nomor 23280', 'https://islamqa.info/ar/answers/23280', [['Lahirnya: Siyar 8/49', SIYAR(5175)], ['Wafatnya: Siyar 8/130', SIYAR(5256)]], ['Al-Qawanin al-Fiqhiyyah, Ibnu Juzayy', 'https://shamela.ws/book/6193']],
  ['S', "Muhammad bin Idris asy-Syafi'i", 'الشَّافِعِيّ', 'Lahir 150 H di Gaza, tumbuh di Makkah, wafat 204 H di Mesir.', "Belajar kepada Malik di Madinah dan Muhammad bin al-Hasan di Baghdad. Kitabnya ar-Risalah dan al-Umm.", 'Apabila hadis itu sahih, maka itulah mazhabku.', 'Dinukil islamqa.info nomor 128658', 'https://islamqa.info/ar/answers/128658', [['Lahirnya: Siyar 10/10', SIYAR(6259)], ['Wafatnya: Siyar 10/76', SIYAR(6325)]], ['Minhaj ath-Thalibin, an-Nawawi', 'https://shamela.ws/book/12096']],
  ['B', 'Ahmad bin Muhammad bin Hanbal', 'أَحْمَدُ بْنُ حَنْبَل', 'Lahir 164 H dan wafat 241 H di Baghdad.', "Belajar kepada asy-Syafi'i dan Sufyan bin 'Uyainah. Kitab hadisnya al-Musnad. Mazhabnya dihimpun murid-muridnya.", "Jangan bertaklid kepadaku, Malik, asy-Syafi'i, atau ats-Tsauri. Belajarlah sebagaimana kami belajar.", 'Dinukil islamqa.info nomor 23280', 'https://islamqa.info/ar/answers/23280', [['Lahirnya: Siyar 11/179', SIYAR(7118)], ['Wafatnya: Siyar 11/334', SIYAR(7273)]], ["Zad al-Mustaqni', al-Hajjawi", 'https://shamela.ws/book/11230']]
];
const KITAB_BANDING = [["Ikhtilaf al-A'immah al-'Ulama', Ibnu Hubairah (w. 560 H)", 'https://shamela.ws/book/6228', 'Ulama Hanabilah yang merangkum kesepakatan dan perbedaan empat imam.'], ['Bidayatul Mujtahid, Ibnu Rusyd (w. 595 H)', 'https://shamela.ws/book/21739', 'Menjelaskan sebab para ulama berbeda.'], ["Al-Fiqh 'ala al-Madzahib al-Arba'ah, al-Jaziri (w. 1360 H)", 'https://shamela.ws/book/9849', 'Fikih empat mazhab dalam satu kitab.'], ["Al-Mausu'ah al-Fiqhiyyah, dorar.net", 'https://dorar.net/feqhia', 'Ensiklopedia fikih yang menyebut kitab asal setiap pendapat.']];
async function layarImam() {
  denganIsi(F, 'Empat imam', '#fikih', lukisan(), L => {
    app.innerHTML = `${kepalaFk('Empat imam', '#fikih', `<p class="capaian">Mereka hidup berdekatan, dan sebagian belajar kepada yang lain.</p><div class="fk-hulu">${L.garisImam()}</div>`)}<main class="wadah tumpuk"><ul class="fk-imam">${IMAM.map(([m, n, a, hidup, ilmu, kata, dari, u, S2, K]) => `<li class="mz-${m}"><header><span class="ar-biasa" lang="ar" dir="rtl">${a}</span><b>${n}</b>${cip(m)}</header><p>${hidup}</p><p>${ilmu}</p><blockquote>${kata}<cite>${jauh(u, dari)}</cite></blockquote><p class="fk-kitab">${S2.map(([t, l]) => jauh(l, t)).join('')}${jauh(K[1], `Kitab mazhab yang dipakai di sini: ${K[0]}`)}</p></li>`).join('')}</ul>
      <section><h2>Kitab yang merangkum keempatnya</h2><ul class="fk-kitab-daftar">${KITAB_BANDING.map(([n, u, k]) => `<li>${jauh(u, n)}<p>${k}</p></li>`).join('')}</ul></section><p class="ingat">Gambar wajah para imam sengaja tidak ada. Tidak ada gambar mereka yang benar-benar dikenal.</p></main>`; pasangAksi({});
  });
}

/* ---------- adab saat berbeda ---------- */
const ADAB = [
  ['Salat di belakang imam yang berbeda mazhab', 'Sah. Ibnu Taimiyah menukil kesepakatan para sahabat, tabi\'in, dan empat imam. Al-Lajnah ad-Da\'imah juga menyatakan perbedaan di masalah cabang tidak memengaruhi sahnya salat seseorang di belakang yang lain.', [["Majmu' al-Fatawa 23/378, dikutip islamqa.info nomor 148123", 'https://islamqa.info/ar/answers/148123']]],
  ['Imam qunut Subuh, Anda tidak', 'Ikutilah imam. Kata Ibnu Taimiyah, makmum mengikuti imamnya dalam hal yang boleh diijtihadkan: kalau imam qunut, ia ikut qunut, dan kalau imam tidak qunut, ia tidak qunut.', [["Majmu' al-Fatawa 23/115, dikutip islamqa.info nomor 152874", 'https://islamqa.info/ar/answers/152874'], ['Masalahnya di modul ini: doa qunut', '#fikih-salat-qunut']]],
  ['Contoh dari para imam', 'Abu Yusuf, murid Abu Hanifah, salat di belakang Khalifah ar-Rasyid yang baru berbekam dan tidak berwudu lagi, dan beliau tidak mengulang salatnya. Imam Ahmad mewajibkan wudu dari mimisan dan bekam, tetapi berkata: bagaimana aku tidak salat di belakang Sa\'id bin al-Musayyab dan Malik?', [['Dinukil Ibnu Taimiyah, dikutip islamqa.info nomor 147193', 'https://islamqa.info/ar/answers/147193']]],
  ['Mengapa ulama berbeda', 'Tidak ada satu ulama yang menguasai semua ilmu. Ada hadis yang sampai kepada seorang imam dan tidak sampai kepada yang lain. Ada ayat dan hadis yang bisa dipahami lebih dari satu cara. Ada juga perbedaan dalam menilai sahih tidaknya sebuah hadis.', [["Fatawa al-Lajnah ad-Da'imah 2/178, dikutip islamqa.info nomor 128658", 'https://islamqa.info/ar/answers/128658']]],
  ['Bolehkah mengikuti satu mazhab', 'Boleh, terutama bagi yang belum mampu meneliti dalil sendiri. Yang tercela adalah fanatik: tetap memegang pendapat mazhab padahal sudah jelas baginya sunah yang berbeda.', [['islamqa.info nomor 128658', 'https://islamqa.info/ar/answers/128658'], ['islamqa.info nomor 148123', 'https://islamqa.info/ar/answers/148123']]],
  ['Tidak memaksa orang lain', 'Tidak seorang pun boleh mewajibkan semua orang mengikuti satu mazhab. Yang wajib diikuti dalam semua ucapannya hanya Rasulullah.', [["Majmu' al-Fatawa 20/209, dikutip islamqa.info nomor 152874", 'https://islamqa.info/ar/answers/152874']]]
];
function layarAdab() {
  denganIsi(F, 'Adab saat berbeda', '#fikih', lukisan(), L => { app.innerHTML = `${kepalaFk('Adab saat berbeda', '#fikih', `<p class="capaian">Satu saf, empat cara meletakkan tangan. Tahu perbedaannya supaya lapang dada, bukan untuk saling menyalahkan.</p><div class="fk-hulu">${L.satuSaf()}</div>`)}<main class="wadah tumpuk"><ol class="fk-adab">${ADAB.map(([j, t, L]) => `<li><h2>${j}</h2><p>${t}</p><p class="fk-kitab">${L.map(([n, u]) => u[0] === '#' ? `<a class="tautan" href="${u}">${n}</a>` : jauh(u, n)).join('')}</p></li>`).join('')}</ol><p class="ingat">Dalam kitab ada rincian lagi. Menurut al-Jaziri (${jauh('https://shamela.ws/book/9849/374', '1/376')}), Al-Malikiyah dan Al-Hanabilah menilai salat imam menurut mazhab imam, sedangkan Al-Hanafiyah dan Asy-Syafi'iyah mensyaratkannya sah menurut makmum.</p>${ustadz('Kalau di masjid Anda ada perbedaan yang mengganjal')}</main>`; pasangAksi({}); });
}

/* ---------- hitung zakat dan fidyah ---------- */
const rp = n => `Rp${Math.round(n).toLocaleString('id-ID')}`, angkaDari = el => { const t = String(el?.value || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, ''); return Math.min(1e13, parseFloat(t) || 0); }, bil = (n, d = 1) => n.toLocaleString('id-ID', { maximumFractionDigits: d });
const DESIMAL = ['simpan', 'pakai']; // hanya gram emas yang boleh pecahan
const isian = (k, t, sat, h = '') => `<label class="fk-isian"><span>${t}${h ? `<small>${h}</small>` : ''}</span><span><input type="text" inputmode="${DESIMAL.includes(k) ? 'decimal' : 'numeric'}" data-h="${k}" value="${esc(S.fikih.h?.[k] || '')}" autocomplete="off"><em>${sat}</em></span></label>`;
const hasilEmpat = (f) => `<ul class="fk-hasil4">${URUT.map(m => { const [a, b] = f(m); return `<li class="mz-${m}"><small>${MAZHAB[m][0]}</small><b>${a}</b><p>${b}</p></li>`; }).join('')}</ul>`;
const HITUNG = {
  emas: () => { const g = angkaDari($('[data-h=simpan]')), p = angkaDari($('[data-h=pakai]')), u = angkaDari($('[data-h=uang]')), h = angkaDari($('[data-h=harga]')), t = angkaDari($('[data-h=utang]')); if (!h && (u || t) || !(g || p || u)) return '<p class="ingat">Isi harta Anda. Kalau ada uang atau utang, isi juga harga emas per gram hari ini.</p>';
    return hasilEmpat(m => { const utang = m === 'S' ? 0 : t, emas = g + (m === 'H' ? p : 0) + (h ? (u - utang) / h : 0), z = Math.max(0, emas) * .025; return Math.round(emas * 1e6) >= 85e6 ? [h ? rp(z * h) : `${bil(z, 2)} gram emas`, `Hartanya setara ${bil(emas)} gram emas${m === 'H' && p ? ', termasuk yang dipakai' : ''}${m === 'S' && t ? ', utang tidak mengurangi' : ''}.`] : ['Belum sampai nisab', `Setara ${bil(Math.floor(Math.max(0, emas) * 100) / 100, 2)} dari 85 gram emas.`]; }); },
  tani: () => { const k = angkaDari($('[data-h=gabah]')), b = $('[data-h=biaya]')?.checked ? .05 : .1; if (!k) return '<p class="ingat">Isi berat gabah kering sekali panen.</p>'; return hasilEmpat(m => m === 'H' || k >= 653 ? [`${bil(k * b)} kg gabah`, `${b === .1 ? '10%' : '5%'} dari ${bil(k)} kg${m === 'H' ? ', tanpa nisab' : ''}.`] : ['Belum sampai nisab', `${bil(k)} dari 653 kg gabah.`]); },
  fitrah: () => { const n = angkaDari($('[data-h=jiwa]')), h = angkaDari($('[data-h=beras]')); if (!n) return '<p class="ingat">Isi jumlah orang yang Anda tanggung.</p>'; return hasilEmpat(m => [`${bil(n * 2.7)} kg beras`, m === 'H' ? `Boleh diganti uang${h ? `, sekitar ${rp(n * 2.7 * h)}` : ''}. Memakai sha\' menurut Abu Yusuf. Sha\' Abu Hanifah satu setengah kali lebih besar.` : 'Berupa makanan pokok, bukan uang.']); },
  fidyah: () => { const n = angkaDari($('[data-h=hari]')), h = angkaDari($('[data-h=beras2]')), K = { H: [3, 'satu sha\' beras per hari, atau setengah sha\' gandum'], M: [.75, 'satu mudd per hari, hukumnya dianjurkan'], S: [.75, 'satu mudd per hari'], B: [1.5, 'setengah sha\' beras per hari, atau satu mudd gandum'] }; if (!n) return '<p class="ingat">Isi banyaknya hari yang ditinggalkan.</p>'; return hasilEmpat(m => [`${bil(n * K[m][0], 2)} kg beras`, `${K[m][1][0].toUpperCase() + K[m][1].slice(1)}${h ? `, senilai ${rp(n * K[m][0] * h)}` : ''}.`]); }
};
function layarHitung() {
  const kotak = (k, j, isi, kaki) => `<section class="fk-kalku" data-k="${k}"><h2>${j}</h2>${isi}<div class="fk-keluar" aria-live="polite"></div><p class="ingat">${kaki}</p></section>`;
  app.innerHTML = `${kepalaFk('Hitung zakat dan fidyah', '#fikih', '<p class="capaian">Isi angkanya, lihat hasilnya menurut empat mazhab. Angkanya hanya tersimpan di perangkat ini.</p>')}<main class="wadah tumpuk fk-kalkulator">
    ${kotak('emas', 'Emas, uang, dan tabungan', isian('simpan', 'Emas simpanan', 'gram') + isian('pakai', 'Emas yang dipakai sehari-hari', 'gram', 'Perhiasan perempuan yang mubah') + isian('uang', 'Uang dan tabungan', 'Rp', 'Yang sudah genap satu tahun hijriah') + isian('utang', 'Utang yang harus dibayar', 'Rp') + isian('harga', 'Harga emas hari ini', 'Rp/gram'), `Zakatnya 2,5%. Nisabnya 85 gram emas, seperti disebut Ibnu 'Utsaimin dan dipakai Majelis Ulama Indonesia. Ibnu Baz menyebut 92 gram. Kitab dan dalilnya ada di <a class="tautan" href="#fikih-zakat-nisab">nisab</a>, <a class="tautan" href="#fikih-zakat-perhiasan">perhiasan</a>, dan <a class="tautan" href="#fikih-zakat-syarat-zakat">utang</a>.`)}
    ${kotak('tani', 'Hasil panen padi', isian('gabah', 'Gabah kering sekali panen', 'kg') + `<label class="saklar">Diairi dengan pompa atau berbayar<input type="checkbox" data-h="biaya" ${S.fikih.h?.biaya ? 'checked' : ''}></label>`, 'Nisab 653 kg gabah memakai ketentuan Kementerian Agama untuk lima wasaq. Lihat <a class="tautan" href="#fikih-zakat-tani">zakat hasil pertanian</a>.')}
    ${kotak('fitrah', 'Zakat fitrah', isian('jiwa', 'Jumlah orang', 'jiwa') + isian('beras', 'Harga beras', 'Rp/kg', 'Boleh dikosongkan'), 'Satu sha\' dihitung 2,7 kg beras menurut Fatwa MUI Nomor 65 Tahun 2022, yang juga membolehkan uang. Al-Lajnah ad-Da\'imah memakai sekitar 3 kg. Lihat <a class="tautan" href="#fikih-zakat-fitrah">zakat fitrah</a>.')}
    ${kotak('fidyah', 'Fidyah puasa', isian('hari', 'Hari yang ditinggalkan', 'hari') + isian('beras2', 'Harga beras', 'Rp/kg', 'Boleh dikosongkan'), 'Satu mudd dihitung 750 gram, dan satu sha\' sekitar 3 kg. Siapa yang wajib fidyah, dan siapa yang cukup mengganti puasanya, ada di <a class="tautan" href="#fikih-puasa-fidyah">fidyah lansia</a> dan <a class="tautan" href="#fikih-puasa-hamil">ibu hamil dan menyusui</a>.')}
    ${ustadz('Ini hitungan kasar untuk mempermudah. Kalau hartanya banyak jenisnya atau angkanya besar')}</main>`;
  const segar = k => { $(`[data-k=${k}] .fk-keluar`).innerHTML = HITUNG[k](); }; pasangAksi({}); Object.keys(HITUNG).forEach(segar);
  $$('.fk-kalku').forEach(k => k.addEventListener('input', e => { const t = e.target; if (!t.dataset.h) return; if (t.type !== 'checkbox') { const pecahan = DESIMAL.includes(t.dataset.h), akhir = t.value.length - t.selectionEnd; let v = t.value; if (pecahan && e.data === '.') v = `${v.slice(0, t.selectionEnd - 1)},${v.slice(t.selectionEnd)}`; else if (pecahan && /^insertFrom/.test(e.inputType) && /^\d+\.\d{1,2}$/.test(v)) v = v.replace('.', ','); const [a, c] = v.replace(/[^\d,]/g, '').split(','), b = pecahan ? c : undefined; t.value = a ? a.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+$)/g, '.') + (b !== undefined ? ',' + b.slice(0, 2) : '') : ''; const p = Math.max(0, t.value.length - akhir); t.setSelectionRange(p, p); } (S.fikih.h ||= {})[t.dataset.h] = t.type === 'checkbox' ? t.checked : t.value; simpan(); segar(k.dataset.k); }));
}

/* ---------- uji pemahaman ---------- */
const DUAAN = [['H', 'M'], ['H', 'S'], ['H', 'B'], ['M', 'S'], ['M', 'B'], ['S', 'B']], namaDua = L => gabungNama(L.map(m => MAZHAB[m][1]));
const acakkan = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function buatSoal(BAB, bab, n) {
  const H = []; for (const b of BAB) if (!bab || b.id === bab) for (const [, j, , , T] of b.soal) { const Q = []; for (const r of T) { if (kompak(r)) continue; const G = kelompok(r), sebab = G.map(g => `${namaDua(g.m)}: ${g.v}`).join('. ') + '.', dasar = `<span>${j}</span>${r[0]}`; if (G.length >= 3) { const m = acakkan(URUT)[0]; Q.push({ jenis: 'tanya', tanya: `<span>Menurut ${MAZHAB[m][0]}</span>${j}. ${r[0]}?`, opsi: G.map(g => g.v), benar: sel(r, m), sebab }); } const satu = G.filter(g => g.m.length === 1); if (satu.length) { const g = acakkan(satu)[0]; Q.push({ jenis: 'tanya', tanya: `${dasar}: ${g.v}. Mazhab siapa ini?`, opsi: URUT.map(m => MAZHAB[m][0]), benar: MAZHAB[g.m[0]][0], sebab }); } const dua = G.find(g => g.m.length === 2); if (dua) Q.push({ jenis: 'tanya', tanya: `${dasar}: ${dua.v}. Dua mazhab mana?`, opsi: [dua.m, ...acakkan(DUAAN.filter(d => d.join('') !== dua.m.join('') && !G.some(g => g !== dua && g.m.join('') === d.join('') && g.v === dua.v))).slice(0, 3)].map(namaDua), benar: namaDua(dua.m), sebab }); } if (Q.length) H.push(acakkan(Q).slice(0, 2)); }
  const P = acakkan(H); return [...P.map(q => q[0]), ...P.map(q => q[1]).filter(Boolean)].slice(0, n);
}
function layarUji(bab) {
  const judul = bab ? `Uji ${BABNYA[bab][0]}` : 'Uji pemahaman', balik = bab ? `#fikih-${bab}` : '#fikih';
  denganIsi(F, judul, balik, daftar(), BAB => { const buat = () => buatSoal(BAB, bab, bab ? 10 : 12); ujian({ fokus: F, hitung: 'kajian', judul, balik, soal: buat(), buat, usai({ betul, dari }) { const u = betul / dari, k = bab || 'semua', U = S.fikih.u ||= {}; U[k] = Math.max(U[k] || 0, u); simpan(); return { besar: `${betul} dari ${dari} benar`, teks: u >= .8 ? 'Anda sudah bisa membedakan keempatnya.' : u >= .5 ? 'Sudah separuh jalan. Buka lagi tabel perbandingannya, lalu coba sekali lagi.' : 'Wajar, perbedaannya banyak. Pilih satu bab dulu, baca pelan-pelan, lalu uji lagi.', tombol: [{ aksi: 'lagi', t: 'Soal yang lain' }, { ke: balik, t: bab ? `Kembali ke ${BABNYA[bab][0]}` : 'Kembali ke Fikih' }] }; } }); });
}

/* ---------- simpan suara dan lembar periksa ---------- */
export const MB_FIKIH = 26, suaraFikih = () => berkas('fikih/suara').then(m => Object.keys(m.WAKTU).map(k => alamatSuara(`fikih/${k}`)));
export const lembarFikih = async () => {
  const R = K => K.map(([n, u]) => `${n} ${u}`).join('; '), D = { q: d => `Al-Qur'an ${infoSurat(d.s).nama} ayat ${d.y}: ${d.m || 'teksnya di aplikasi'}`, h: d => `Hadis ${halamanHadis(d.id)}: ${d.m}`, x: d => `${d.r}, ${d.g} ${d.u}: ${d.m}` }, L = [];
  for (const b of Object.keys(BABNYA)) for (const [n, s] of (await isiBab(b)).entries()) L.push([`${BABNYA[b][0].toUpperCase()} ${n + 1}. ${s.j} (${s.a})`, s.t, s.n, `Disepakati: ${s.s[0]}${s.s[2] ? ` [${R([s.s[2]])}]` : ''}`, ...URUT.map(m => `${MAZHAB[m][0]}: ${s.p[m][0]}. ${s.p[m][1]} [${R(s.p[m][2])}]`), ...s.b.map(r => `- ${r[0]}: ${URUT.map(m => `${MAZHAB[m][1]} ${sel(r, m)}`).join(' | ')}`), ...s.d.map(d => `Dalil: ${D[d.j](d)}`), `Mengapa berbeda: ${s.x[0]}${s.x[1] ? ` [${R([s.x[1]])}]` : ''}`, ...s.u.map(u => `${u[1]}: ${u[2]} [${u[3]}${u[4] ? ` ${u[4]}` : ''}]`), `Istilah: ${s.k.map(k => `${k[0]} = ${k[2]}`).join('; ')}`].join('\n'));
  return L.join('\n\n\n');
};

/* ---------- pintu masuk ---------- */
export function layarFikih(a, b = []) {
  if (!a) return layarUtama(); const sisa = b.join('-');
  if (BABNYA[a]) return sisa ? layarMasalah(a, sisa) : layarBab(a);
  if (a === 'banding') return layarBanding(); if (a === 'tata') return b[0] ? layarTata(b[0]) : layarTataDaftar(); if (a === 'imam') return layarImam(); if (a === 'adab') return layarAdab(); if (a === 'hitung') return layarHitung(); if (a === 'uji') return layarUji(BABNYA[b[0]] ? b[0] : '');
  layarUtama();
}
