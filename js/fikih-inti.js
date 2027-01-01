// Mesin halaman fikih empat mazhab: daftar bab, satu masalah, banding dua mazhab, tata cara, dan uji. Dipakai Fikih Ibadah dan Fikih Muamalah.
import { app, $, $$, S, simpan, ik, esc, koma, kepala, pasangAksi, pergi } from './alat.js';
import { berkas, denganIsi, ujian, ar } from './latihan.js';
import { mainkan, berhenti, sedangMain, siapkanAyat, ayatDi, ucapkan, siapkanBerkas, alamatSuara } from './suara.js';
import { muatSurat, infoSurat } from './mushaf.js';
import { putarAyat } from './sharaf.js';
import { ambilHadis, halamanHadis } from './hadits-sumber.js';
import { bacaan, siapkanBacaan, bunyikanBacaan } from './hadits-bacaan.js';
import { gantiLaju, bilahNilai } from './bingkai.js';

// nama mazhab: panjang, pendek, imamnya
export const MAZHAB = { H: ['Al-Hanafiyah', 'Hanafi', 'Abu Hanifah'], M: ['Al-Malikiyah', 'Maliki', 'Malik bin Anas'], S: ["Asy-Syafi'iyah", "Syafi'i", "Asy-Syafi'i"], B: ['Al-Hanabilah', 'Hanbali', 'Ahmad bin Hanbal'] };
export const URUT = ['H', 'M', 'S', 'B'];

/* ---------- pecahan tampilan ---------- */
export const jauh = (u, t, k = 'tautan') => `<a class="${k}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
export const cip = (m, kecil) => `<span class="fk-cip mz-${m}">${kecil ? MAZHAB[m][1] : MAZHAB[m][0]}</span>`, cipSemua = L => L.map(m => cip(m, 1)).join('');
export const gabungNama = L => L.length > 1 ? `${L.slice(0, -1).join(', ')}${L.length > 2 ? ',' : ''} dan ${L[L.length - 1]}` : L[0];
// fardu, rukun, dan syarat sama akibatnya: kalau ditinggalkan, ibadahnya tidak sah. Jadi dihitung sama.
export const setara = v => v.replace(/^(rukun|syarat sah|syarat|fardu)\b/, 'fardu'), sel = (r, m) => r[1 + URUT.indexOf(m)];
export const kelompok = r => { const G = []; for (const m of URUT) { const v = sel(r, m), g = G.find(x => x.v === v); g ? g.m.push(m) : G.push({ v, m: [m] }); } return G; };
export const kompak = r => new Set(r.slice(1).map(setara)).size === 1;
export const pilihMazhab = (m, label = 'Pilih mazhab') => `<div class="fk-pilih" role="group" aria-label="${label}">${URUT.map(x => `<button type="button" class="mz-${x}" data-aksi="mazhab" data-m="${x}" aria-pressed="${x === m}"><i></i>${MAZHAB[x][1]}</button>`).join('')}</div>`;
export const tandaiPilihan = (m, el = app) => $$('.fk-pilih button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
export const ustadz = (t = 'Kalau ada keadaan Anda yang tidak persis sama dengan contoh di sini') => `<p class="ingat fk-ustadz">${t}, tanyakan kepada ustadz yang Anda percaya.</p>`;
/* ---------- isian angka: titik ribuan dipasang sendiri ---------- */
export const rp = n => `Rp${Math.round(n).toLocaleString('id-ID')}`, angkaDari = v => { const t = String((v?.value ?? v) || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, ''); return Math.min(1e13, parseFloat(t) || 0); };
export const isianAngka = (k, t, sat, nilai = '', h = '', pecahan = false) => `<label class="fk-isian"><span>${t}${h ? `<small>${h}</small>` : ''}</span><span><input type="text" inputmode="${pecahan ? 'decimal' : 'numeric'}" data-h="${k}" value="${esc(nilai)}" autocomplete="off"><em>${sat}</em></span></label>`;
export function rapikanAngka(t, e, pecahan) {
  const akhir = t.value.length - t.selectionEnd; let v = t.value; if (pecahan && e.data === '.') v = `${v.slice(0, t.selectionEnd - 1)},${v.slice(t.selectionEnd)}`; else if (pecahan && /^insertFrom/.test(e.inputType) && /^\d+\.\d{1,2}$/.test(v)) v = v.replace('.', ',');
  const [a, c] = v.replace(/[^\d,]/g, '').split(','), b = pecahan ? c : undefined; t.value = a ? a.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+$)/g, '.') + (b !== undefined ? ',' + b.slice(0, 2) : '') : ''; const p = Math.max(0, t.value.length - akhir); t.setSelectionRange(p, p);
}
const samaDiJudul = B => B.soal.reduce((n, s) => n + s[4].filter(r => !kompak(r)).length, 0);
/* ---------- satu masalah ---------- */
const kartuPendapat = (s, m, pilih) => { const [a, u, K] = s.p[m]; return `<li class="fk-pendapat mz-${m}${m === pilih ? ' terpilih' : ''}" data-m="${m}"><button type="button" data-aksi="mazhab" data-m="${m}" data-gulir="1" aria-label="Tampilkan gambar menurut ${MAZHAB[m][0]}"><span class="fk-nama">${MAZHAB[m][0]}</span><b>${a}</b></button><p>${u}</p><p class="fk-kitab">${K.map(([n, l]) => l ? jauh(l, n) : `<span>${n}</span>`).join('')}</p></li>`; };
export const tabel = T => `<ul class="fk-banding">${T.map(r => { const G = kelompok(r); return `<li><b>${r[0]}</b>${G.length === 1 ? `<span class="fk-sama"><em>${G[0].v}</em><small>Keempatnya sama</small></span>` : G.map(g => `<span><em>${g.v}</em><span>${cipSemua(g.m)}</span></span>`).join('')}</li>`; }).join('')}</ul>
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
export const waqaf = t => t.replace(/[\u064B-\u0650]+(?=\u0651?$)/, ''); // istilah dibaca berhenti, seperti rekamannya
export const ZAMAN = { s: ['Salaf', 'Sahabat, tabi\'in, dan imam-imam awal'], k: ['Khalaf', 'Ulama sesudah mereka'], z: ['Masa kini', 'Ulama dan majelis fatwa zaman sekarang'] };
const ulama = U => ['s', 'k', 'z'].map(z => { const L = U.filter(u => u[0] === z); return L.length ? `<div class="fk-zaman"><h3>${ZAMAN[z][0]}<small>${ZAMAN[z][1]}</small></h3><ul>${L.map(([, n, t, k, u]) => `<li><b>${n}</b><p>${t}</p><p class="fk-kitab">${u ? jauh(u, k) : `<span>${k}</span>`}</p></li>`).join('')}</ul></div>` : ''; }).join('');
const semuaSumber = s => { const M = new Map(), t = (n, u) => { if (u && !M.has(u)) M.set(u, n); }; for (const m of URUT) for (const [n, u] of s.p[m][2]) t(n, u); if (s.s[2]) t(...s.s[2]); if (s.x[1]) t(...s.x[1]); for (const u of s.u) t(u[3], u[4]); for (const [u, j] of s.l) t(j, u); for (const [, , r, u] of s.o || []) t(r, u); return [...M]; };
const NEGARA = { ID: ['Indonesia', 'linear-gradient(#CE1126 50%,#fff 50%)'], SA: ['Arab Saudi', '#165D31'] };
const aturan = O => `<ul class="fk-aturan">${O.map(([n, t, r, u]) => `<li><span class="fk-negara"><i style="background:${NEGARA[n][1]}"></i>${NEGARA[n][0]}</span><p>${t}</p><p class="fk-kitab">${jauh(u, r)}</p></li>`).join('')}</ul>`;
const rasio = svg => (480 / (+svg.match(/viewBox="0 0 480 (\d+)/)?.[1] || 480)).toFixed(3); // lebar banding tinggi gambar
const BAGIAN_SUARA = ['Pertanyaan', 'H', 'M', 'S', 'B', 'Sebab'];


/* ---------- pencarian: ejaan disamakan, imbuhan dilepas bila perlu ---------- */
const samakan = t => t.toLowerCase().replace(/['’‘`"“”]/g, '').replace(/\bsh?[ao]lah?t\b|\bsh?olat\b/g, 'salat').replace(/\bwud(?:h|l)?u\b/g, 'wudu').replace(/\bashar\b/g, 'asar').replace(/ramadhan/g, 'ramadan').replace(/tayammum/g, 'tayamum').replace(/\bth?ala[qk]\b/g, 'talak').replace(/\bkhulu\b/g, 'khuluk').replace(/\bq[ao]dh?[ao]\b/g, 'qada').replace(/\bhutang\b/g, 'utang').replace(/\bsh?af\b/g, 'saf').replace(/\bqashar\b/g, 'qasar').replace(/jemaah/g, 'jamaah').replace(/[^a-z0-9-]+/g, ' ').trim();
const AWALAN = ['meng', 'meny', 'men', 'mem', 'me', 'peng', 'pen', 'pem', 'pe', 'ber', 'di', 'ter', 'ke', 'se'];
const bentuk = k => { const x = k.replace(/(?:nya|kan|an|i)$/, ''), B = [k, x]; for (const z of [k, x]) for (const w of AWALAN) if (z.startsWith(w)) B.push(z.slice(w.length)); return [...new Set(B)].filter((z, i) => !i || z.length > 3); };
// nilai kecocokan: 0 bila ada kata yang tidak ditemukan; judul lebih berat daripada pertanyaan dan isi tabel
// kata pendek harus cocok dari awal katanya, supaya "asi" tidak menemukan "wasiat"
const muat = (t, z) => z.length < 5 ? new RegExp(`(?:^| )(?:${AWALAN.join('|')})?${z}`).test(t) : t.includes(z), cocok = (Q, judul, tanya, isi) => { let n = 0; for (const k of Q) { const B = bentuk(k), b = B.findIndex(z => [judul, tanya, isi].some(t => muat(t, z))); if (b < 0) return 0; n += (muat(judul, B[b]) ? 9 : muat(tanya, B[b]) ? 5 : 2) - (b ? 1 : 0); } return n; };

/* K: ruang (nama alamat, data, suara), nama, jumlah, bab { id: [nama, ket] }, hulu(L), capaian, pintu, cari, lukisan, wadah, gambarnya(L), ingat { bab: kalimat }, tata { kunci: gambar sampul }, singkat { bab: nama pendek }, sesudah (masalah bab terakhir) */
export function modulFikih(K) {
  const F = K.ruang, BABNYA = K.bab, JUMLAH = K.jumlah, KUNCI = Object.keys(BABNYA), lukisan = K.lukisan, ST = () => S[F] ||= {};
  const SIN = K.sinonim || {};
  const daftar = () => berkas(`${F}/daftar`).then(m => m.BAB), isiBab = b => berkas(`${F}/${b}`).then(m => m.SOAL);
  const C = () => ST().r ||= {}, kunci = (b, i) => `${b}-${i}`, sudah = (b, i) => !!C()[kunci(b, i)], banyak = b => Object.keys(C()).filter(k => !b || k.startsWith(b + '-')).length;
  const pilihan = () => URUT.includes(ST().m) ? ST().m : 'H', ingatMazhab = m => { ST().m = m; simpan(); }, dibaca = () => Math.min(JUMLAH, banyak());
  const kartu = () => { const n = dibaca(), t = ST().t; return { nama: n ? `${n} dari ${JUMLAH} masalah sudah dibaca` : K.ajak, ket: K.ket, ke: t && /^[a-z]+-[a-z-]+$/.test(t) ? `#${F}-${t}` : `#${F}` }; };
const kepalaFk = (judul, balik, isi = '', ke = '') => `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${kepala(judul, { balik, ke })}</div>${isi}<div class="galat" role="alert" hidden></div></div></header>`;
/* ---------- halaman utama ---------- */
const barisSoal = (b, [i, j, , t, T], n) => `<li data-cari="${esc(`${j} ${t} ${T.map(r => r[0]).join(' ')}`.toLowerCase())}"><a href="#${F}-${b}-${i}"><span class="fk-no${sudah(b, i) ? ' sudah' : ''}">${sudah(b, i) ? `${ik('benar', 20)}<span class="tersembunyi">Sudah dibaca</span>` : n}</span><span class="nama"><b>${j}</b><small>${t}</small>${ringkasBeda(T)}</span>${ik('lanjut', 20)}</a></li>`;
// satu baris: siapa bersama siapa pada pertanyaan utamanya
const ringkasBeda = T => { const r = T.find(x => !kompak(x)); if (!r) return '<span class="fk-grup"><em>Keempatnya sama</em></span>'; const G = []; for (const m of URUT) { const v = setara(sel(r, m)), g = G.find(x => x.v === v); g ? g.m.push(m) : G.push({ v, m: [m] }); } return `<span class="fk-grup" aria-label="${esc(`${r[0]}: ${G.map(g => gabungNama(g.m.map(m => MAZHAB[m][1]))).join('; ')}`)}">${G.map(g => `<i>${g.m.map(m => `<u class="mz-${m}">${MAZHAB[m][1]}</u>`).join('')}</i>`).join('')}</span>`; };
function layarUtama() {
  denganIsi(F, K.nama, '#belajar', Promise.all([daftar(), lukisan()]), ([BAB, L]) => {
    const barisPintu = ([k, g, a, c]) => `<li><a href="${k[0] === '#' ? k : `#${F}-${k}`}"><span class="fk-ikon">${L.ikonPintu(g)}</span><span class="nama"><b>${a}</b><small>${c}</small></span>${ik('lanjut', 20)}</a></li>`;
    const n = dibaca(), lanjut = BAB.flatMap(b => b.soal.map(s => [b.id, ...s])).find(([b, i]) => !sudah(b, i));
    app.innerHTML = `${kepalaFk(K.nama, '#belajar', `<p class="capaian">${K.capaian}</p><div class="fk-hulu">${K.hulu(L)}</div><div class="fk-maju"><p><b>${n}</b> dari ${JUMLAH} masalah sudah dibaca</p>${bilahNilai(n / JUMLAH)}${lanjut ? `<a class="btn" href="#${F}-${lanjut[0]}-${lanjut[1]}">${n ? 'Lanjut' : 'Mulai'}: ${lanjut[2]}</a>` : ''}</div>`)}
    <main class="wadah tumpuk fk-utama"><section><h2>${K.judulBab}</h2><ul class="fk-bab">${BAB.map(b => { const d = banyak(b.id), c = b.soal.length; return `<li><a href="#${F}-${b.id}" class="bab-${b.id}"><span class="fk-foto">${L.sampulBab(b.id)}${L.sampulBab(b.id, 1, 1)}</span><span class="nama"><b>${BABNYA[b.id][0]}</b><span class="ar-biasa" lang="ar" dir="rtl">${b.arab}</span><small>${b.ringkas}</small><small class="fk-hitung">${d ? `${d} dari ${c} dibaca` : `${c} masalah`}</small>${d ? bilahNilai(d / c) : ''}</span></a></li>`; }).join('')}</ul></section>
      <section class="rak"><h2>Alat bantu</h2><ul>${K.pintu.map(barisPintu).join('')}</ul></section>
      <section><h2>Cari masalah</h2><label class="kolom-cari fk-cari">${ik('cari', 22)}<input type="search" placeholder="${K.cari}" aria-label="Cari masalah fikih" autocomplete="off"></label><div class="rak fk-hasil" aria-live="polite"></div></section>
      ${ustadz()}</main>`;
    pasangAksi({}); const masuk = $('.fk-cari input');
    const semua = BAB.flatMap(b => b.soal.map((s, i) => [samakan(s[1]), samakan(`${s[3]} ${SIN[`${b.id}-${s[0]}`] || ''}`), samakan(`${BABNYA[b.id][0]} ${s[4].map(r => r.join(' ')).join(' ')}`), () => barisSoal(b.id, s, i + 1)])), alat = [...K.pintu, ...(K.lain || [])].map(p => [samakan(p[2]), samakan(SIN[p[0].split('-').pop()] || p[4] || ''), samakan(p[3]), () => barisPintu(p)]);
    masuk.addEventListener('input', () => { const q = samakan(masuk.value).split(' ').filter(Boolean), isi = q.join('').length > 1, H = isi ? [...semua, ...alat].map(x => [cocok(q, x[0], x[1], x[2]), x[3]]).filter(x => x[0]).sort((a, b) => b[0] - a[0]) : []; $('.fk-hasil').innerHTML = H.length ? `<ul>${H.slice(0, 20).map(x => x[1]()).join('')}</ul>` : isi ? '<p class="ingat">Belum ada yang cocok. Coba satu kata saja.</p>' : ''; });
  });
}

/* ---------- satu bab ---------- */
function layarBab(b) {
  denganIsi(F, BABNYA[b][0], `#${F}`, Promise.all([daftar(), lukisan()]), ([BAB, L]) => {
    const i = BAB.findIndex(x => x.id === b), B = BAB[i], d = banyak(b), lalu = BAB[i - 1], nanti = BAB[i + 1], beda = samaDiJudul(B), semua = B.soal.reduce((n, s) => n + s[4].length, 0);
    app.innerHTML = `${kepalaFk(BABNYA[b][0], `#${F}`, `<p class="istilah-atas" lang="ar" dir="rtl">${B.arab}</p><p class="capaian">${B.ringkas}</p><div class="fk-hulu">${L.sampulBab(b, 1)}</div>`, `${i + 1} dari ${BAB.length}`)}
    <main class="wadah tumpuk"><section><p class="kabar"><b>${d}</b> dari ${B.soal.length} masalah sudah dibaca.</p>${bilahNilai(d / B.soal.length)}<p class="ingat">Dari ${semua} hal yang dibandingkan di bab ini, ${semua - beda} sama di keempat mazhab dan ${beda} berbeda. Nama yang berada dalam satu kotak berarti jawabannya sama.</p>${K.ingat?.[b] ? `<p class="fk-penting">${ik('tentang', 24)}<span>${K.ingat[b]}</span></p>` : ''}</section>
      ${K.sisip?.[b]?.(L, pilihan()) || ''}
      <section class="rak fk-daftar"><h2>${B.soal.length} masalah</h2><ul>${B.soal.map((s, n) => barisSoal(b, s, n + 1)).join('')}</ul></section>
      <div class="aksi"><a class="btn" href="#${F}-uji-${b}">Uji pemahaman bab ini</a></div>${ustadz()}
      <div class="sebelah">${lalu ? `<a href="#${F}-${lalu.id}">${ik('kembali', 20)}<span><small>Bab sebelumnya</small>${BABNYA[lalu.id][0]}</span></a>` : '<span></span>'}${nanti ? `<a href="#${F}-${nanti.id}"><span><small>Bab berikutnya</small>${BABNYA[nanti.id][0]}</span>${ik('lanjut', 20)}</a>` : ''}</div></main>`;
    pasangAksi({});
  });
}

function layarMasalah(b, i) {
  denganIsi(F, BABNYA[b][0], `#${F}-${b}`, Promise.all([isiBab(b), lukisan(), berkas(`${F}/suara`).then(m => m.WAKTU).catch(() => ({}))]), ([SOAL, L, WAKTU]) => {
    const n = SOAL.findIndex(x => x.i === i), s = SOAL[n]; if (!s) return pergi(`#${F}-${b}`);
    let m = pilihan(), bagian = -1, jalan = false, gb; const k = kunci(b, i), W = WAKTU[k], lalu = SOAL[n - 1], nanti = SOAL[n + 1], babLanjut = Object.keys(BABNYA)[Object.keys(BABNYA).indexOf(b) + 1]; ST().t = k; simpan();
    app.innerHTML = `${kepalaFk(s.j, `#${F}-${b}`, `<p class="istilah-atas" lang="ar" dir="rtl">${s.a}</p><p class="fk-tanya">${s.t}</p>${pilihMazhab(m)}<div class="fk-bingkai" style="--r:${rasio(gb = K.gambar(L, b, s, m))}">${gb}</div>
      ${W ? `<div class="fk-dengar"><button type="button" class="putar" data-aksi="putar" aria-label="Dengarkan penjelasan">${ik('putar', 28)}</button><div class="fk-jalur"><span class="fk-judul-dengar">Dengarkan penjelasan</span><span class="fk-rel"><i></i></span></div><button type="button" class="laju" data-aksi="laju" aria-label="Kecepatan suara">${String(S.set.laju).replace('.', ',')}×</button></div>` : ''}`, `${n + 1} dari ${SOAL.length}`)}
    <main class="wadah tumpuk fk-isi-masalah"><section><p class="fk-inti">${s.n}</p><ul class="fk-empat">${URUT.map(x => kartuPendapat(s, x, m)).join('')}</ul><div class="aksi"><button type="button" class="btn kedua" data-aksi="empat">Lihat keempat gambarnya sekaligus</button></div><div class="fk-semua" hidden></div></section>
      ${K.ingat?.[b] ? `<p class="fk-penting">${ik('tentang', 24)}<span>${K.ingat[b]}</span></p>` : ''}
      <section class="fk-sepakat"><h2>${ik('benar', 22)}Yang disepakati</h2><p>${s.s[0]}</p>${s.s[1] ? `<p class="ingat">${s.s[1]}</p>` : ''}<p class="fk-kitab">${s.s[2] ? jauh(s.s[2][1], s.s[2][0]) : ''}</p></section>
      <section><h2>Bandingkan</h2>${tabel(s.b)}${K.terkait?.[k] ? `<p class="fk-terkait">${(Array.isArray(K.terkait[k][0]) ? K.terkait[k] : [K.terkait[k]]).map(([u, t]) => `<a class="tautan" href="#${F}-${u}">${t}</a>`).join('')}</p>` : ''}</section>
      <section><h2>Dalilnya</h2><ul class="fk-dalil-dalil">${s.d.map(d => DALIL[d.j](d)).join('')}</ul></section>
      <section class="fk-sebab"><h2>Mengapa berbeda?</h2><p>${s.x[0]}</p>${s.x[1] ? `<p class="fk-kitab">${jauh(s.x[1][1], s.x[1][0])}</p>` : ''}</section>
      ${s.u.length ? `<section><h2>Pendapat ulama</h2>${ulama(s.u)}</section>` : ''}
      ${s.o?.length ? `<section><h2>Aturan yang berlaku sekarang</h2><p class="ingat">Undang-undang bisa berubah. Periksa lagi sebelum dipakai.</p>${aturan(s.o)}</section>` : ''}
      <section><h2>Kata kunci</h2><p>Ketuk untuk mendengar.</p><ul class="fk-kata">${s.k.map(([a, l, t], x) => `<li><button type="button" data-aksi="kata" data-x="${x}">${ar(a)}<span class="latin">${l}</span><span>${t}</span></button></li>`).join('')}</ul></section>
      <details class="fk-sumber"><summary>Semua rujukan halaman ini</summary><ul>${semuaSumber(s).map(([u, t]) => `<li>${jauh(u, t)}</li>`).join('')}</ul></details>
      ${ustadz()}
      <div class="sebelah">${lalu ? `<a href="#${F}-${b}-${lalu.i}">${ik('kembali', 20)}<span><small>Sebelumnya</small>${lalu.j}</span></a>` : `<a href="#${F}-${b}">${ik('kembali', 20)}<span><small>Kembali</small>${BABNYA[b][0]}</span></a>`}${nanti ? `<a href="#${F}-${b}-${nanti.i}"><span><small>Berikutnya</small>${nanti.j}</span>${ik('lanjut', 20)}</a>` : babLanjut ? `<a href="#${F}-${babLanjut}"><span><small>Bab berikutnya</small>${BABNYA[babLanjut][0]}</span>${ik('lanjut', 20)}</a>` : `<a href="#${F}-uji"><span><small>Berikutnya</small>Uji pemahaman</span>${ik('lanjut', 20)}</a>`}</div></main>`;
    const tampil = (x, ingat = true) => { if (x === m && !ingat) return; m = x; if (ingat) ingatMazhab(x); const el = $('.fk-bingkai'); if (!el) return; el.innerHTML = gb = K.gambar(L, b, s, x); el.style.setProperty('--r', rasio(gb)); el.classList.remove('ganti'); void el.offsetWidth; el.classList.add('ganti'); tandaiPilihan(x); $$('.fk-pendapat').forEach(e => e.classList.toggle('terpilih', e.dataset.m === x)); };
    const alamat = () => siapkanBerkas(`${F}/${k}`, K.wadah);
    const sorotBagian = x => { if (x === bagian) return; bagian = x; const t = BAGIAN_SUARA[x]; $('.fk-judul-dengar').textContent = x === 0 ? 'Pertanyaannya' : x === 5 ? 'Mengapa berbeda' : `Menurut ${MAZHAB[t][0]}`; if (MAZHAB[t]) tampil(t, false); $('.fk-sebab').classList.toggle('sorot', x === 5); };
    const putar = (dari = 0) => { jalan = true; bagian = -1; mainkan(alamat(), { dari: dari * 1000, tiap(t) { if (t === Infinity) return; const d = t / 1000; let x = 0; while (x < 5 && W[x + 1] <= d + .05) x++; sorotBagian(x); const r = $('.fk-rel i'); if (r) r.style.width = `${Math.min(100, d / W[6] * 100).toFixed(1)}%`; }, selesai() { jalan = false; C()[k] = 1; simpan(); const j = $('.fk-judul-dengar'); if (j) { j.textContent = 'Dengarkan lagi'; $('.fk-rel i').style.width = '0'; $('.fk-sebab').classList.remove('sorot'); } } }); };
    pasangAksi({
      mazhab(el) { const x = el.dataset.m; if (jalan && sedangMain() && W) { ingatMazhab(x); putar(W[1 + URUT.indexOf(x)]); } tampil(x); if (el.dataset.gulir && $('.fk-pilih').getBoundingClientRect().bottom < 0) $('.fk-pilih').scrollIntoView({ block: 'start', behavior: 'smooth' }); },
      putar() { if (sedangMain() && jalan) { jalan = false; berhenti(); } else putar(0); }, laju: gantiLaju,
      empat(el) { const x = $('.fk-semua'), buka = x.hidden; if (buka && !x.firstChild) x.innerHTML = URUT.map(y => `<figure class="mz-${y}">${K.gambar(L, b, s, y)}<figcaption><b>${MAZHAB[y][0]}</b>${s.p[y][0]}</figcaption></figure>`).join(''); x.hidden = !buka; el.textContent = buka ? 'Tutup keempat gambarnya' : 'Lihat keempat gambarnya sekaligus'; },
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
  denganIsi(F, 'Bandingkan dua mazhab', `#${F}`, Promise.all([daftar(), lukisan()]), ([BAB, L]) => {
    const R = BAB.flatMap(b => b.soal.flatMap(([i, j, , , T]) => T.map(r => ({ b: b.id, i, j, r })))), sama = (p, q, D = R) => D.filter(o => setara(sel(o.r, p)) === setara(sel(o.r, q))).length, P = {};
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) P[URUT[i] + URUT[j]] = [sama(URUT[i], URUT[j]), R.length];
    let [x, y] = Array.isArray(ST().b) && ST().b.length === 2 && ST().b.every(m => URUT.includes(m)) && ST().b[0] !== ST().b[1] ? ST().b : ['S', 'H'], bab = KUNCI[0], beda = true;
    const baris2 = (m, ke) => `<div class="fk-pilih fk-dua" role="group" aria-label="Mazhab ${ke ? 'kedua' : 'pertama'}">${URUT.map(z => `<button type="button" class="mz-${z}" data-aksi="pasang" data-ke="${ke}" data-m="${z}" aria-pressed="${z === m}"><i></i>${MAZHAB[z][1]}</button>`).join('')}</div>`;
    app.innerHTML = `${kepalaFk('Bandingkan dua mazhab', `#${F}`, `<p class="capaian">Makin tebal garisnya, makin sering jawaban keduanya sama.</p><div class="fk-hulu fk-peta"></div><div class="fk-duo"></div>`)}<main class="wadah tumpuk"><section class="fk-hasil-banding"></section></main>`;
    const isi = () => {
      const D = R.filter(o => !bab || o.b === bab), n = sama(x, y, D), T = beda ? D.filter(o => setara(sel(o.r, x)) !== setara(sel(o.r, y))) : D, G = []; for (const o of T) { const g = G[G.length - 1]; g && g.i === o.i && g.b === o.b ? g.r.push(o.r) : G.push({ ...o, r: [o.r] }); }
      $('.fk-peta').innerHTML = L.petaSama(P, pasangan(x, y)); $('.fk-duo').innerHTML = baris2(x, 0) + baris2(y, 1);
      $('.fk-hasil-banding').innerHTML = `<p class="kabar">${MAZHAB[x][0]} dan ${MAZHAB[y][0]} menjawab sama di <b>${n}</b> dari ${D.length} hal${bab ? ` dalam bab ${BABNYA[bab][0]}` : ''}.</p>${bilahNilai(n / D.length)}<p class="ingat">Angka ini hanya menghitung baris tabel di modul ini. Banyak samanya tidak berarti lebih benar, dan berbeda tidak berarti salah.</p>
        <div class="ruas saring fk-saring">${[...Object.entries(BABNYA).map(([k, v]) => [k, K.singkat?.[k] || v[0]]), ['', 'Semua']].map(([k, t]) => `<button type="button" data-aksi="bab" data-b="${k}" aria-pressed="${k === bab}">${t}</button>`).join('')}</div>
        <label class="saklar">Hanya yang berbeda<input type="checkbox" data-aksi="beda" ${beda ? 'checked' : ''}></label>
        <ul class="fk-duo-daftar">${G.map(g => `<li><a href="#${F}-${g.b}-${g.i}">${g.j}${ik('lanjut', 18)}</a><p class="fk-kepala-duo" aria-hidden="true">${cip(x, 1)}${cip(y, 1)}</p>${g.r.map(r => `<div class="${setara(sel(r, x)) === setara(sel(r, y)) ? 'kompak' : ''}"><b>${r[0]}</b><span class="mz-${x}"><span class="tersembunyi">${MAZHAB[x][1]}: </span>${sel(r, x)}</span><span class="mz-${y}"><span class="tersembunyi">${MAZHAB[y][1]}: </span>${sel(r, y)}</span></div>`).join('')}</li>`).join('') || '<li><p>Tidak ada perbedaan di bab ini.</p></li>'}</ul>`;
    };
    isi(); pasangAksi({ pasang(el) { const m = el.dataset.m; if (+el.dataset.ke) { if (m === x) x = y; y = m; } else { if (m === y) y = x; x = m; } ST().b = [x, y]; simpan(); isi(); $(`.fk-duo [data-ke="${el.dataset.ke}"][data-m="${m}"]`)?.focus({ preventScroll: true }); }, bab(el) { bab = el.dataset.b; isi(); }, beda(el) { beda = el.checked; isi(); } });
  });
}

/* ---------- tata cara langkah demi langkah ---------- */
function layarTataDaftar() {
  denganIsi(F, 'Tata cara', `#${F}`, Promise.all([berkas(`${F}/tata`), lukisan()]), ([{ TATA }, L]) => {
    const G = K.tata, m = pilihan(), langkah = (k, kelas, nama = G[k]) => L.gambarLangkah(k, nama, m).replace('class="fk-gb"', `class="fk-gb ${kelas}"`), foto = k => langkah(k, 'luas-f') + (L.sampulTata ? L.sampulTata(k) : langkah(k, 'sempit-f', K.tataSempit?.[k]?.[1]).replace('0 0 300 190"', `${K.tataSempit?.[k]?.[0] ?? 83} 0 134 190" preserveAspectRatio="xMidYMax slice"`));
    app.innerHTML = `${kepalaFk('Tata cara', `#${F}`, `<p class="capaian">${K.tataAjak}</p>`)}<main class="wadah tumpuk"><ul class="fk-bab fk-tata-daftar">${Object.entries(TATA).map(([k, t]) => `<li><a href="#${F}-tata-${k}"><span class="fk-foto">${foto(k)}</span><span class="nama"><b>${t.nama}</b><span class="ar-biasa" lang="ar" dir="rtl">${t.arab}</span><small>${t.ringkas}</small><small class="fk-hitung">${t.langkah.length} langkah</small></span></a></li>`).join('')}</ul>${ustadz()}</main>`; pasangAksi({});
  });
}
function layarTata(k) {
  denganIsi(F, 'Tata cara', `#${F}-tata`, Promise.all([berkas(`${F}/tata`), lukisan(), daftar()]), ([{ TATA }, L, BAB]) => {
    const t = TATA[k]; if (!t) return pergi(`#${F}-tata`); let m = pilihan(); const baris = ([b, i, n, nm]) => { const s = BAB.find(x => x.id === b).soal.find(x => x[0] === i), r = s[4][n]; return { r, nm: nm || r[0], ke: `#${F}-${b}-${i}`, j: s[1] }; };
    const hukum = R => R.map(baris).map(({ r, nm, ke }) => `<li><a href="${ke}"><small>${nm}</small><b class="mz-${m}">${sel(r, m)}</b>${kompak(r) ? `<span class="fk-lain">${new Set(r.slice(1)).size === 1 ? 'sama di keempat mazhab' : 'harus ada menurut keempatnya, hanya istilahnya yang berbeda'}</span>` : `<span class="fk-lain">${kelompok(r).filter(g => !g.m.includes(m)).map(g => `${gabungNama(g.m.map(x => MAZHAB[x][1]))}: ${g.v}`).join('. ')}</span>`}</a></li>`).join('');
    app.innerHTML = `${kepalaFk(t.nama, `#${F}-tata`, `<p class="istilah-atas" lang="ar" dir="rtl">${t.arab}</p><p class="capaian">${t.ringkas}</p>${pilihMazhab(m, 'Tampilkan menurut mazhab')}`)}<main class="wadah tumpuk">${K.tataSisip?.[k] || ''}<ol class="fk-tata"></ol><section><h2>Sumber tata caranya</h2><ul class="fk-sumber-tata">${t.dari.map(([n, u]) => `<li>${u[0] === '#' ? `<a class="tautan" href="${u}">${n}</a>` : jauh(u, n)}</li>`).join('')}</ul><p class="ingat">Hukum tiap langkah diambil dari tabel masalahnya. Ketuk hukumnya untuk melihat kitab dan dalilnya.</p></section>${ustadz('Kalau ada langkah yang masih meragukan')}</main>`;
    const isi = () => { $('.fk-tata').innerHTML = t.langkah.map(([j, g, ket, R], n) => `<li><span class="fk-foto">${L.gambarLangkah(k, g, m)}<i>${n + 1}</i></span><div><h3>${j}</h3><p>${ket}</p>${R.length ? `<ul class="fk-hukum">${hukum(R)}</ul>` : ''}</div></li>`).join(''); tandaiPilihan(m); };
    isi(); pasangAksi({ mazhab(el) { m = el.dataset.m; ingatMazhab(m); isi(); } });
  });
}

/* ---------- uji pemahaman ---------- */
const DUAAN = [['H', 'M'], ['H', 'S'], ['H', 'B'], ['M', 'S'], ['M', 'B'], ['S', 'B']], namaDua = L => gabungNama(L.map(m => MAZHAB[m][1]));
const acakkan = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function buatSoal(BAB, bab, n) {
  const H = []; for (const b of BAB) if (!bab || b.id === bab) for (const [, j, , , T] of b.soal) { const Q = []; for (const r of T) { if (kompak(r)) continue; const G = kelompok(r), sebab = G.map(g => `${namaDua(g.m)}: ${g.v}`).join('. ') + '.', dasar = `<span>${j}</span>${r[0]}`; if (G.length >= 3) { const m = acakkan(URUT)[0]; Q.push({ jenis: 'tanya', tanya: `<span>Menurut ${MAZHAB[m][0]}</span>${j}. ${r[0]}?`, opsi: G.map(g => g.v), benar: sel(r, m), sebab }); } const satu = G.filter(g => g.m.length === 1); if (satu.length) { const g = acakkan(satu)[0]; Q.push({ jenis: 'tanya', tanya: `${dasar}: ${g.v}. Mazhab siapa ini?`, opsi: URUT.map(m => MAZHAB[m][0]), benar: MAZHAB[g.m[0]][0], sebab }); } const dua = G.find(g => g.m.length === 2); if (dua) Q.push({ jenis: 'tanya', tanya: `${dasar}: ${dua.v}. Dua mazhab mana?`, opsi: [dua.m, ...acakkan(DUAAN.filter(d => d.join('') !== dua.m.join('') && !G.some(g => g !== dua && g.m.join('') === d.join('') && g.v === dua.v))).slice(0, 3)].map(namaDua), benar: namaDua(dua.m), sebab }); } if (Q.length) H.push(acakkan(Q).slice(0, 2)); }
  const P = acakkan(H); return [...P.map(q => q[0]), ...P.map(q => q[1]).filter(Boolean)].slice(0, n);
}
function layarUji(bab) {
  const judul = bab ? `Uji ${BABNYA[bab][0]}` : 'Uji pemahaman', balik = bab ? `#${F}-${bab}` : `#${F}`;
  denganIsi(F, judul, balik, daftar(), BAB => { const buat = () => buatSoal(BAB, bab, bab ? 10 : 12); ujian({ fokus: F, hitung: 'kajian', judul, balik, soal: buat(), buat, usai({ betul, dari }) { const u = betul / dari, k = bab || 'semua', U = ST().u ||= {}; U[k] = Math.max(U[k] || 0, u); simpan(); return { besar: `${betul} dari ${dari} benar`, teks: u >= .8 ? 'Anda sudah bisa membedakan keempatnya.' : u >= .5 ? 'Sudah separuh jalan. Buka lagi tabel perbandingannya, lalu coba sekali lagi.' : 'Wajar, perbedaannya banyak. Pilih satu bab dulu, baca pelan-pelan, lalu uji lagi.', tombol: [{ aksi: 'lagi', t: 'Soal yang lain' }, { ke: balik, t: bab ? `Kembali ke ${BABNYA[bab][0]}` : K.kembali }] }; } }); });
}

/* ---------- lembar periksa ---------- */
const lembar = async () => {
  const R = A => A.map(([n, u]) => `${n} ${u}`).join('; '), D = { q: d => `Al-Qur'an ${infoSurat(d.s).nama} ayat ${d.y}: ${d.m || 'teksnya di aplikasi'}`, h: d => `Hadis ${halamanHadis(d.id)}: ${d.m}`, x: d => `${d.r}, ${d.g} ${d.u}: ${d.m}` }, L = [];
  for (const b of KUNCI) for (const [n, s] of (await isiBab(b)).entries()) L.push([`${BABNYA[b][0].toUpperCase()} ${n + 1}. ${s.j} (${s.a})`, s.t, s.n, `Disepakati: ${s.s[0]}${s.s[2] ? ` [${R([s.s[2]])}]` : ''}`, ...URUT.map(m => `${MAZHAB[m][0]}: ${s.p[m][0]}. ${s.p[m][1]} [${R(s.p[m][2])}]`), ...s.b.map(r => `- ${r[0]}: ${URUT.map(m => `${MAZHAB[m][1]} ${sel(r, m)}`).join(' | ')}`), ...s.d.map(d => `Dalil: ${D[d.j](d)}`), `Mengapa berbeda: ${s.x[0]}${s.x[1] ? ` [${R([s.x[1]])}]` : ''}`, ...s.u.map(u => `${u[1]}: ${u[2]} [${u[3]}${u[4] ? ` ${u[4]}` : ''}]`), ...(s.o || []).map(([n, t, r, u]) => `Aturan ${NEGARA[n][0]}: ${t} [${r} ${u}]`), `Istilah: ${s.k.map(k => `${k[0]} = ${k[2]}`).join('; ')}`].join('\n'));
  return L.join('\n\n\n');
};
  const suara = () => berkas(`${F}/suara`).then(m => Object.keys(m.WAKTU).map(k => alamatSuara(`${F}/${k}`)));
  return { layarUtama, layarBab, layarMasalah, layarBanding, layarTataDaftar, layarTata, layarUji, kepalaFk, pilihan, ingatMazhab, daftar, isiBab, lukisan, dibaca, kartu, suara, lembar, ST };
}
