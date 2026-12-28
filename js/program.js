// Program 30 dan 90 hari: target angka, daftar latihan tiap hari, posisi terhadap rencana, dan tes pekanan
import { app, $, S, simpan, ik, kepala, pasangAksi, tanggal, hariKe, bulan } from './alat.js';
import { selisih, tambahHari } from './ingat.js';
import { SURAT } from '../data/quran.js';
import { bilahNilai } from './bingkai.js';
import { denganIsi } from './latihan.js';
import { bukaKerap, hitungRingkas, cakupan, persen, JUMLAH_KERAP } from './kerap.js';
import { jumlahUlangan, batasUlangan } from './ulangan.js';
import { bunyiLulus, bunyiBerikut } from './bunyi.js';
import { berikutQuran, ayatPaham, semuaAyat, suratSiapTes } from './quran.js';
import { SEMUA, lulusTopik, berikutDialog } from './dialog.js';
import { berikutKajian, kenalUngkapan } from './kajian.js';
import { nahwuLulus, kartuNahwu } from './nahwu.js';

/* ---------- target angka ---------- */
const UKUR = {
  kata: { nama: 'Kata tersering di Al-Qur\'an', n: () => S.ringkas.kenal || 0, ke: '#kerap', f: 'quran' },
  ayat: { nama: 'Ayat yang dipahami tanpa teks', n: () => SURAT.reduce((j, x) => j + ayatPaham(x.no), 0), ke: '#quran', f: 'quran' },
  topik: { nama: 'Keadaan yang bisa dihadapi', n: () => SEMUA.filter(lulusTopik).length, ke: '#percakapan', f: 'percakapan' },
  ungkapan: { nama: 'Ungkapan kajian', n: () => kenalUngkapan(), ke: '#kajian', f: 'kajian' },
  bunyi: { nama: 'Pasangan bunyi mirip', n: () => bunyiLulus(), ke: '#bunyi', f: 'quran' },
  nahwu: { nama: 'Pelajaran nahwu', n: () => nahwuLulus(), ke: '#nahwu', f: 'nahwu' }
};
// target kata sudah dicoba lewat simulasi dengan penjadwal di ingat.js: tercapai kalau bolong paling banyak kira-kira satu hari sepekan
export const SASARAN = {
  30: { 30: { kata: 120, ayat: 28, topik: 3, ungkapan: 18, bunyi: 2, nahwu: 0 }, 60: { kata: 200, ayat: 58, topik: 6, ungkapan: 35, bunyi: 4, nahwu: 2 }, 90: { kata: 280, ayat: 77, topik: 8, ungkapan: 50, bunyi: 6, nahwu: 5 } },
  90: { 30: { kata: 260, ayat: 77, topik: 9, ungkapan: 50, bunyi: 6, nahwu: 5 }, 60: { kata: 280, ayat: 173, topik: 20, ungkapan: 100, bunyi: 8, nahwu: 10 }, 90: { kata: 280, ayat: 173, topik: 25, ungkapan: 100, bunyi: 8, nahwu: 15 } }
};
const P = () => S.program, target = k => Math.max(SASARAN[P().lama][P().menit][k], P().awal[k] || 0), jepit = (x, a, b) => Math.min(b, Math.max(a, x));
export const programAktif = () => !!P().lama;
export const hariProgram = () => selisih(P().mulai, tanggal()) + 1;
// hasil baru terlihat sesudah diulang atau dites, jadi rencananya mulai naik dari hari kedua, dan untuk ayat dari hari keempat
const seharusnya = (k, h) => { const a = P().awal[k] || 0, m = k === 'ayat' ? 3 : 1; return a + (target(k) - a) * jepit((h - m) / (P().lama - m), 0, 1); };

/* ---------- rencana hari ini: jatahnya menyesuaikan, naik bila tertinggal dan turun bila sudah di depan ---------- */
function rencana() {
  const p = P(), t = tanggal(); if (p.rencana?.t === t && p.rencana.menit === p.menit) return p.rencana;
  const h = hariProgram(), sisa = Math.max(1, p.lama - h + 1), m = p.menit, dilatih = semuaAyat.filter(a => S.latih[`${a.s}:${a.n}`] >= 5 || (S.paham[`${a.s}:${a.n}`] || []).length).length;
  // kata yang dipelajari dilebihkan 7%, karena di hari mana pun selalu ada sebagian kecil yang sedang lupa
  const kurangKata = Math.min(JUMLAH_KERAP, Math.ceil(target('kata') * 1.07)) - Math.max(S.ringkas.belajar || 0, S.ringkas.kenal || 0), kurangAyat = target('ayat') - dilatih, ditahan = p.tahan >= t;
  const kata = ditahan || kurangKata <= 0 ? 0 : jepit(Math.ceil(kurangKata / Math.max(1, sisa - 2)), Math.min(3, kurangKata), { 30: 6, 60: 10, 90: 14 }[m]);
  // tiga hari terakhir disisakan untuk mengulang ayat yang belum lulus tes
  const ayat = kurangAyat <= 0 ? 1 : jepit(Math.ceil(kurangAyat / Math.max(1, sisa - 3)), 1, { 30: 2, 60: 4, 90: 6 }[m]), kartu = Math.min(jumlahUlangan(), batasUlangan());
  // bergiliran pada program 30 menit, semuanya setiap hari pada program yang lebih panjang
  const gilir = m === 30 ? [['bunyi'], ['percakapan'], ['kajian']][(h - 1) % 3] : m === 60 ? ['bunyi', 'percakapan', h % 3 === 0 ? 'nahwu' : 'kajian'] : ['bunyi', 'percakapan', 'kajian', 'nahwu'];
  const isi = [...(kartu ? ['ulang'] : []), ...(kata ? ['kata'] : []), 'ayat', ...gilir.filter(g => !(g === 'bunyi' && bunyiLulus() >= target('bunyi')) && !(g === 'nahwu' && nahwuLulus() >= 15))];
  return p.rencana = { t, menit: m, isi, jatah: { kata, ayat, percakapan: m === 90 ? 2 : 1 }, kartu };
}
export function daftarHari() {
  const r = rencana(), t = tanggal(), h = hariKe(t), J = r.jatah, q = berikutQuran(), d = berikutDialog('percakapan') || berikutDialog('kampus'), k = berikutKajian(), b = bunyiBerikut(), n = kartuNahwu(), kini = jumlahUlangan(), T = suratSiapTes(), tes = P().tes, beresTes = tes.length > 0 && tes[tes.length - 1].t === t;
  const D = {
    ulang: () => ({ nama: 'Ulangan pintar', ket: kini && (h.u || 0) < r.kartu ? `${Math.min(kini, r.kartu - (h.u || 0))} kartu menunggu` : 'Kartu hari ini selesai', menit: Math.ceil(r.kartu * .2), ke: '#ulangan', beres: !kini || (h.u || 0) >= r.kartu, f: 'quran', ikon: 'tukar' }),
    kata: () => ({ nama: `${J.kata} kata baru`, ket: 'Kata tersering di Al-Qur\'an', menit: Math.ceil(J.kata * .9), ke: '#kata-baru', beres: (h.kb || 0) >= J.kata, f: 'quran', ikon: 'buku' }),
    ayat: () => q && q.kode !== 'tes' ? { nama: `Latih ${J.ayat} ayat`, ket: `Berikutnya ${q.nama} ayat ${q.n}`, menit: J.ayat * 4, ke: q.ke, beres: (h.ay || 0) >= J.ayat, f: 'quran', ikon: 'quran' } : { nama: 'Tes campuran', ket: 'Semua ayat sudah dilatih. Qari acak, tanpa teks', menit: 5, ke: '#tes-semua', beres: (h.ay || 0) >= J.ayat || (h.ts || 0) >= 1, f: 'quran', ikon: 'quran' },
    bunyi: () => ({ nama: 'Latihan telinga', ket: b.nama, menit: 5, ke: b.ke, beres: (h.by || 0) >= 36, f: 'quran', ikon: 'suara' }),
    percakapan: () => ({ nama: J.percakapan > 1 ? `${J.percakapan} percakapan` : 'Satu percakapan', ket: d ? `${d.t.nama}: ${d.d.judul}` : 'Pengumuman bandara dan kereta', menit: J.percakapan * 9, ke: d ? d.ke : '#pengumuman-percakapan', beres: (h.xpercakapan || 0) + (h.xkampus || 0) - (h.nh || 0) >= J.percakapan, f: 'percakapan', ikon: 'percakapan' }),
    kajian: () => ({ nama: 'Ungkapan kajian', ket: k.nama, menit: 6, ke: k.ke, beres: (h.xkajian || 0) >= 1, f: 'kajian', ikon: 'kajian' }),
    nahwu: () => ({ nama: 'Nahwu dasar', ket: n.nama, menit: 10, ke: n.ke, beres: (h.nh || 0) >= 1, f: 'nahwu', ikon: 'nahwu' })
  };
  const L = r.isi.map(x => ({ id: x, ...D[x]() }));
  // ayat yang sudah dilatih langsung dites tanpa teks. Hanya hasil tes ini yang menambah hitungan ayat dipahami.
  if (T && !(h.ts > 0)) L.splice(L.findIndex(x => x.id === 'ayat') + 1, 0, { id: 'tesSurat', nama: `Tes ${T.x.nama} tanpa teks`, ket: `${T.sisa} ayat, qari acak`, menit: Math.max(2, Math.ceil(T.sisa * .35)), ke: `#tes-${T.x.no}-sisa`, beres: false, f: 'quran', ikon: 'bintang' });
  if (waktunyaTes() || beresTes) L.unshift({ id: 'tes', nama: 'Tes pekanan', ket: beresTes ? `Hasilnya ${Math.round(tes[tes.length - 1].n * 100)}%` : 'Sekitar 10 menit, tanpa teks', menit: 10, ke: '#tes-pekan', beres: beresTes, f: 'quran', ikon: 'bintang' });
  return L;
}
export const waktunyaTes = () => { const p = P(), t = tanggal(), akhir = p.tes?.length ? p.tes[p.tes.length - 1].t : p.mulai; return selisih(akhir, t) >= (p.tes?.length ? 7 : 6) || (hariProgram() === p.lama && akhir !== t); };
// catatan hari ini, dipakai kalender bulan dan grafik
export function catatProgram() {
  if (!programAktif()) return null; const L = daftarHari(), f = L.filter(x => x.beres).length / L.length, c = { f: +f.toFixed(2) }; for (const k in UKUR) c[k] = UKUR[k].n();
  if (hariProgram() <= P().lama || !P().catat[tanggal()]) P().catat[tanggal()] = c; simpan(); return { L, f };
}
export function kartuProgram() { const c = catatProgram(); if (!c) return null; const h = hariProgram(), l = c.L.find(x => !x.beres); return { h, lama: P().lama, f: c.f, beres: c.L.filter(x => x.beres).length, dari: c.L.length, l, usai: h > P().lama }; }

/* ---------- halaman ---------- */
export function layarProgram() { return denganIsi('quran', programAktif() ? `Program ${P().lama} hari` : 'Program belajar', '#beranda', bukaKerap(), () => { hitungRingkas(); programAktif() ? layarBerjalan() : layarPilih(); }); }

let pilih = { lama: 30, menit: 0 };
const angka = (k, v) => k === 'kata' ? `<b>${v} kata tersering</b>, ${persen(cakupan(i => i < v) * 100)} dari semua kata di Al-Qur'an` : k === 'ayat' ? `<b>${v} ayat</b> dipahami hanya dari suara` : k === 'topik' ? `<b>${v} keadaan</b> di jalan, toko, masjid, dan kampus` : k === 'ungkapan' ? `<b>${v} ungkapan</b> yang berulang di kajian` : k === 'bunyi' ? `<b>${v} pasang bunyi</b> mirip lulus tes telinga` : `<b>${v} pelajaran</b> nahwu`;
function layarPilih() {
  pilih.menit = pilih.menit || S.set.menit; const T = SASARAN[pilih.lama][pilih.menit];
  app.innerHTML = `<header class="panggung malam"><div class="wadah"><div class="kepala">${kepala('Program belajar')}</div><p class="capaian">Pilih lama dan waktu per hari. Setiap hari yang selesai menyalakan satu bulan.</p>
    <div class="ruas" role="group" aria-label="Lama program">${[30, 90].map(x => `<button type="button" data-aksi="lama" data-x="${x}" aria-pressed="${pilih.lama === x}">${x} hari</button>`).join('')}</div>
    <div class="ruas" role="group" aria-label="Waktu per hari">${[30, 60, 90].map(x => `<button type="button" data-aksi="menit" data-x="${x}" aria-pressed="${pilih.menit === x}">${x} menit</button>`).join('')}</div>
    <h2 class="judul-target">Sesudah ${pilih.lama} hari</h2><ul class="target-angka">${Object.keys(T).filter(k => T[k]).map(k => `<li>${angka(k, T[k])}</li>`).join('')}</ul>
    <div class="aksi"><button type="button" class="btn" data-aksi="mulai">Mulai hari ini</button></div></div></header>
  <main class="wadah tumpuk"><section><h2>Isi satu hari</h2><p>Ulangan pintar, beberapa kata baru, beberapa ayat, latihan telinga lima menit, lalu percakapan atau kajian. Ayat yang sudah dilatih dites lagi tanpa teks. Jumlahnya menyesuaikan sendiri: naik sedikit bila Anda tertinggal, turun bila sudah di depan.</p></section>
    <section><h2>Bagaimana hasilnya diukur</h2><p>Sebuah kata baru dihitung dikenal kalau Anda masih ingat di hari lain. Setiap pekan ada tes sepuluh menit dengan qari acak dan tanpa teks. Kalau hasil katanya di bawah 80%, kata baru ditahan dua hari supaya yang lama melekat dulu.</p></section>
    <section><h2>Yang perlu Anda tahu</h2><p>Tidak ada cara ilmiah untuk lancar bahasa Arab dalam 30 hari. Yang bisa dicapai adalah dasar yang jelas angkanya: kata yang paling sering, surat pendek yang dibaca di salat, dan kalimat yang dipakai saat umrah.</p><p>Targetnya perkiraan. Target kata sudah dicoba lewat simulasi: biasanya tercapai kalau Anda bolong paling banyak satu hari dalam sepekan.</p></section></main>`;
  pasangAksi({ lama(el) { pilih.lama = +el.dataset.x; layarPilih(); }, menit(el) { pilih.menit = +el.dataset.x; layarPilih(); }, mulai() { S.set.menit = pilih.menit; const awal = {}; for (const k in UKUR) awal[k] = UKUR[k].n(); S.program = { lama: pilih.lama, menit: pilih.menit, mulai: tanggal(), awal, catat: {}, tes: [] }; simpan(); layarBerjalan(); scrollTo(0, 0); } });
}

const namaHari = t => new Date(`${t}T12:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' });
function kalender() {
  const p = P(), h = hariProgram(), u = p.lama === 30 ? 27 : 17;
  return `<ol class="kalender-bulan h${p.lama}" aria-label="Kalender program">${Array.from({ length: p.lama }, (_, i) => { const t = tambahHari(p.mulai, i), c = p.catat[t], f = c ? c.f : 0; return `<li class="${i + 1 === h ? 'kini' : i + 1 > h ? 'nanti' : ''}"><span class="tersembunyi">Hari ${i + 1}, ${i + 1 > h ? 'belum' : `${Math.round(f * 100)}% selesai`}</span>${bulan(f, u)}</li>`; }).join('')}</ol>`;
}
function layarBerjalan() {
  const p = P(), h = hariProgram(), usai = h > p.lama, { L, f } = catatProgram(), l = L.find(x => !x.beres), menit = L.reduce((j, x) => j + (x.beres ? 0 : x.menit), 0), beres = L.filter(x => x.beres).length;
  const K = Object.keys(UKUR).filter(k => target(k) > 0);
  app.innerHTML = `<header class="panggung malam"><div class="wadah"><div class="kepala">${kepala(`Program ${p.lama} hari`, { ke: usai ? 'Selesai' : `Hari ${h} dari ${p.lama}` })}</div>${kalender()}
    <p class="hasil-teks">${usai ? `Program ${p.lama} hari sudah lewat. Lihat hasilnya di bawah, lalu lanjutkan.` : f === 1 ? 'Semua latihan hari ini selesai. Bulan hari ini purnama.' : beres ? `${beres} dari ${L.length} latihan hari ini selesai. Bulan hari ini belum purnama.` : `${L.length} latihan hari ini, sekitar ${menit} menit.`}</p>
    <div class="aksi">${usai ? '<button type="button" class="btn" data-aksi="baru">Mulai program berikutnya</button>' : l ? `<a class="btn" href="${l.ke}">${beres ? 'Lanjut' : 'Mulai'}: ${l.nama.toLowerCase()}</a>` : '<a class="btn" href="#kerap">Lihat peta kata</a>'}</div></div></header>
  <main class="wadah tumpuk">${usai ? '' : `<section><h2>Latihan hari ini</h2><ol class="tangga tangga-hari">${L.map(x => `<li class="f-${x.f} ${x.beres ? 'beres' : ''}"><a href="${x.ke}"><span class="bulatan">${ik(x.beres ? 'benar' : x.ikon, 22)}</span><span class="nama"><b>${x.nama}</b><small>${x.ket}</small></span>${x.beres || !x.menit ? '' : `<span class="lama">${x.menit} menit</span>`}</a></li>`).join('')}</ol>${p.tahan >= tanggal() ? `<p class="ingat">Kata baru ditahan sampai ${namaHari(p.tahan)}, supaya kata yang lama menguat dulu.</p>` : ''}</section>`}
    <section><h2>Posisi Anda</h2><ul class="posisi">${K.map(k => { const u = UKUR[k], n = u.n(), t = target(k), s = usai ? t : Math.round(seharusnya(k, h)), d = n - s; return `<li class="f-${u.f}"><a href="${u.ke}"><span class="nama"><b>${u.nama}</b><small>${d >= 0 ? usai ? 'Target tercapai' : d ? `${d} di depan rencana` : 'Sesuai rencana' : usai ? `Kurang ${-d} dari target` : `Kurang ${-d} dari rencana hari ini`}</small></span><span class="skor"><b>${n}</b> dari ${t}</span><span class="takar"><i style="width:${Math.min(100, n / t * 100).toFixed(1)}%"></i>${usai ? '' : `<em style="left:${Math.min(100, s / t * 100).toFixed(1)}%"></em>`}</span></a></li>`; }).join('')}</ul>${usai ? '' : '<p class="ingat">Garis tegak kecil menandai rencana untuk hari ini.</p>'}</section>
    ${grafik()}
    <section><h2>Tes pekanan</h2>${p.tes.length ? `<ul class="daftar-tes">${p.tes.map((t, i) => `<li><span class="nama"><b>Tes ke-${i + 1}</b><small>${namaHari(t.t)}${t.kata ? `, kata ${t.kata[0]} dari ${t.kata[1]}` : ''}</small></span>${bilahNilai(t.n, 'pendek')}<b>${Math.round(t.n * 100)}%</b></li>`).join('')}</ul>` : '<p>Belum ada tes. Tes pertama muncul di hari ke-7.</p>'}<div class="aksi"><a class="btn ${waktunyaTes() ? '' : 'kedua'}" href="#tes-pekan">${waktunyaTes() ? 'Kerjakan tes pekan ini' : 'Tes sekarang'}</a></div></section>
    <section><h2>Atur program</h2><p>Waktu per hari</p><div class="ruas" role="group" aria-label="Waktu per hari">${[30, 60, 90].map(x => `<button type="button" data-aksi="menit" data-x="${x}" aria-pressed="${p.menit === x}">${x} menit</button>`).join('')}</div><p class="ingat">Targetnya ikut berubah. Yang sudah dikerjakan tetap tersimpan.</p><button type="button" class="tautan" data-aksi="henti">Hentikan program ini</button></section></main>`;
  let yakin = false;
  pasangAksi({ menit(el) { p.menit = S.set.menit = +el.dataset.x; delete p.rencana; simpan(); const y = scrollY; layarBerjalan(); scrollTo(0, y); }, baru() { S.program = {}; pilih = { lama: 90, menit: S.set.menit }; simpan(); layarPilih(); scrollTo(0, 0); },
    henti(el) { if (!yakin) { yakin = true; el.textContent = 'Ketuk sekali lagi untuk menghentikan. Hasil latihan tidak dihapus.'; return; } S.program = {}; simpan(); layarPilih(); scrollTo(0, 0); } });
  pasangGrafik();
}

/* ---------- grafik: kata yang dikenal dari hari ke hari, dibandingkan dengan rencana ---------- */
const G = { l: 350, t: 188, kiri: 34, kanan: 12, atas: 25, bawah: 26 };
function titik() { const p = P(), h = Math.min(hariProgram(), p.lama), D = []; let n = p.awal.kata || 0; for (let i = 1; i <= h; i++) { const c = p.catat[tambahHari(p.mulai, i - 1)]; if (c) n = c.kata; D.push(n); } return D; }
function grafik() {
  const p = P(), D = titik(), t = target('kata'); if (D.length < 2) return '<section><h2>Kata yang dikenal dari hari ke hari</h2><p>Garisnya mulai terlihat besok, sesudah ulangan pertama.</p></section>';
  const maks = Math.max(t, ...D), langkah = maks > 200 ? 100 : 50, atas = Math.ceil(maks / langkah) * langkah, x = i => G.kiri + (i - 1) / (p.lama - 1) * (G.l - G.kiri - G.kanan), y = v => G.t - G.bawah - v / atas * (G.t - G.atas - G.bawah);
  const garis = D.map((v, i) => `${i ? 'L' : 'M'}${x(i + 1).toFixed(1)} ${y(v).toFixed(1)}`).join(''), h = D.length, akhir = D[h - 1], tanda = p.lama === 30 ? [1, 10, 20, 30] : [1, 30, 60, 90];
  // angka di ujung garis ditaruh di sisi yang tidak menabrak kedua garis
  const lebar = String(akhir).length * 8.6, sekat = (a, m) => { const i = Math.floor(jepit(m, 0, a.length - 1)), j = Math.min(a.length - 1, i + 1); return a[i] + (a[j] - a[i]) * (m - i); }, hari = u => 1 + (u - G.kiri) / (G.l - G.kiri - G.kanan) * (p.lama - 1);
  const bebas = ([u, v, a]) => { const x0 = a === 'middle' ? u - lebar / 2 : a === 'end' ? u - lebar : u, x1 = x0 + lebar, y0 = v - 12; if (x1 > G.l || v > G.t - G.bawah || y0 < 0) return false;
    for (let q = x0; q <= x1; q += 2) { const d = hari(q), r = y((p.awal.kata || 0) + (t - (p.awal.kata || 0)) * (d - 1) / (p.lama - 1)); if (r > y0 - 3 && r < v + 3) return false; if (d >= 1 && d <= h) { const z = y(sekat(D, d - 1)); if (z > y0 - 2 && z < v + 2) return false; } } return true; };
  const X = x(h), Y = y(akhir), tempat = [[X, Y - 11, 'middle'], [X, Y + 23, 'middle'], [X + 11, Y + 5, 'start'], [X + 6, Y - 11, 'end'], [X + 6, Y + 25, 'end'], [X + 6, Y - 22, 'end']], [lx, ly, la] = tempat.find(bebas) || tempat[3];
  return `<section class="kotak-grafik"><h2>Kata yang dikenal dari hari ke hari</h2><p class="legenda"><span><i class="kunci-anda"></i>Anda</span><span><i class="kunci-rencana"></i>Rencana, ${t} kata di hari ke-${p.lama}</span></p>
    <div class="grafik"><svg viewBox="0 0 ${G.l} ${G.t}" role="img" aria-label="Hari ke-${h}: ${akhir} kata dikenal, rencananya ${Math.round(seharusnya('kata', h))}">
      ${Array.from({ length: atas / langkah + 1 }, (_, i) => i * langkah).map(v => `<line class="kisi" x1="${G.kiri}" x2="${G.l - G.kanan}" y1="${y(v)}" y2="${y(v)}"/><text class="sumbu" x="${G.kiri - 7}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${tanda.map(d => `<text class="sumbu" x="${x(d)}" y="${G.t - 6}" text-anchor="${d === 1 ? 'start' : d === p.lama ? 'end' : 'middle'}">${d === 1 ? 'Hari 1' : d}</text>`).join('')}
      <path class="garis-rencana" d="M${x(1)} ${y(p.awal.kata || 0)}L${x(p.lama)} ${y(t)}"/><path class="garis-anda" d="${garis}"/><circle class="ujung" cx="${x(h).toFixed(1)}" cy="${y(akhir).toFixed(1)}" r="5"/><text class="nilai-ujung" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${la}">${akhir}</text>
      <line class="penunjuk" x1="0" x2="0" y1="${G.atas}" y2="${G.t - G.bawah}" hidden/></svg><div class="kabar-grafik" hidden></div></div>
    <details class="lipat"><summary>Lihat angkanya ${ik('lanjut', 18)}</summary><table class="tabel-angka"><thead><tr><th>Hari</th><th>Anda</th><th>Rencana</th></tr></thead><tbody>${D.map((v, i) => [i + 1, v, Math.round(seharusnya('kata', i + 1))]).filter((r, i) => i === D.length - 1 || (i + 1) % (p.lama === 30 ? 3 : 7) === 0 || i === 0).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></details></section>`;
}
function pasangGrafik() {
  const svg = $('.grafik svg'); if (!svg) return; const D = titik(), p = P(), pen = $('.penunjuk'), k = $('.kabar-grafik'), n = D.length;
  const tunjuk = e => { const r = svg.getBoundingClientRect(), i = jepit(Math.round(((e.clientX - r.left) / r.width * G.l - G.kiri) / (G.l - G.kiri - G.kanan) * (p.lama - 1)), 0, n - 1), x = G.kiri + i / (p.lama - 1) * (G.l - G.kiri - G.kanan);
    pen.setAttribute('x1', x); pen.setAttribute('x2', x); pen.removeAttribute('hidden'); k.hidden = false; k.innerHTML = `<b>${D[i]}</b> kata dikenal<br><span>Hari ${i + 1}, rencana ${Math.round(seharusnya('kata', i + 1))}</span>`; k.style.left = `${jepit(x / G.l * 100, 22, 78)}%`; };
  svg.addEventListener('pointerdown', tunjuk); svg.addEventListener('pointermove', tunjuk); svg.addEventListener('pointerleave', () => { pen.setAttribute('hidden', ''); k.hidden = true; });
}
