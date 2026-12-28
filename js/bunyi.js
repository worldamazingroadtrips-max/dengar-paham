// Latihan telinga: membedakan dua bunyi yang mirip lewat banyak suara. Bahannya potongan bacaan enam qari.
// Empat qari untuk latihan. Dua qari dan sebagian kata disimpan khusus untuk tes, supaya yang diukur telinga, bukan hafalan.
import { app, $, $$, S, simpan, ik, acak, kepala, tuntas, pasangAksi, hitungHari, tanggal } from './alat.js';
import { QARI } from '../data/quran.js';
import { qariId, qariSiap, namaSurat, ayatDi, putarPenggal, siapkanAyat, berhenti, sedangMain } from './suara.js';
import { panggung, gantiLaju, layarUsai, bilahNilai, ombak } from './bingkai.js';
import { denganIsi } from './latihan.js';
import { bukaKerap, dataKerap } from './kerap.js';

const UJI = ['maher', 'dosari'], LATIH = QARI.map(q => q.id).filter(q => !UJI.includes(q));
export const LULUS_BUNYI = .85, SESI = 40;
// [kode, huruf a, nama, cara bunyinya, huruf b, nama, cara bunyinya]
export const PASANGAN = [
  ['ha', 'ح', 'ḥa', 'Serak dan hangat, dari tengah tenggorokan', 'ه', 'ha', 'Ringan, seperti h pada hari'],
  ['ain', 'ع', '‘ain', 'Tertekan, dari tengah tenggorokan', 'ء', 'hamzah', 'Hentakan pendek, seperti awal kata anak'],
  ['shad', 'ص', 'shad', 'Tebal, pangkal lidah naik', 'س', 'sin', 'Tipis, seperti s pada satu'],
  ['qaf', 'ق', 'qaf', 'Tebal, dari pangkal lidah paling belakang', 'ك', 'kaf', 'Tipis, seperti k pada kaki'],
  ['tha', 'ط', 'tha', 'Tebal, vokal sesudahnya terdengar berat', 'ت', 'ta', 'Tipis, seperti t pada tiga'],
  ['dhad', 'ض', 'dhad', 'Tebal, sisi lidah menekan geraham', 'د', 'dal', 'Tipis, seperti d pada dua'],
  ['dzal', 'ذ', 'dzal', 'Ujung lidah di ujung gigi, tidak mendesis', 'ز', 'zai', 'Mendesis, seperti z pada zaman'],
  ['tsa', 'ث', 'tsa', 'Ujung lidah di ujung gigi, desisnya lembut', 'س', 'sin', 'Desisnya tajam, seperti s pada satu']
];
const cari = id => PASANGAN.find(p => p[0] === id), catatan = id => S.bunyi[id] = S.bunyi[id] || {};
export const bunyiLulus = () => PASANGAN.filter(p => S.bunyi[p[0]]?.lulus).length;
export function bunyiBerikut() { const p = PASANGAN.find(x => !S.bunyi[x[0]]?.lulus) || PASANGAN[0]; return { nama: `${p[2]} dan ${p[5]}`, ke: `#bunyi-${p[0]}`, id: p[0] }; }
const siapTes = r => r?.sesi >= 3 && r.akhirLatih >= .8, bulat = x => `${Math.round(x * 100)}%`;
const status = r => !r?.awal && r?.awal !== 0 ? 'Belum dimulai' : r.lulus ? `Lulus. Dari ${bulat(r.awal)} menjadi ${bulat(r.tes)}` : r.sesi ? `${r.sesi} kali latihan, terakhir ${bulat(r.akhirLatih)}` : `Tes awal ${bulat(r.awal)}`;

export function layarBunyi(id) {
  const p = cari(id); if (p) return denganIsi('quran', `${p[2]} dan ${p[5]}`, '#bunyi', bukaKerap(), () => layarPasangan(p));
  const n = bunyiLulus();
  app.innerHTML = `<header class="panggung f-quran"><div class="wadah"><div class="kepala">${kepala('Latihan telinga', { balik: S.program.lama ? '#program' : '#quran', ke: `${n} dari ${PASANGAN.length} lulus` })}</div><p class="capaian">Bedakan bunyi yang mirip dari suara enam qari. Cukup lima menit sehari.</p></div></header>
  <main class="wadah isi"><ul class="pasangan-daftar">${PASANGAN.map(x => { const r = S.bunyi[x[0]]; return `<li><a href="#bunyi-${x[0]}"><span class="dua-huruf" lang="ar" dir="rtl"><span>${x[1]}</span><span>${x[4]}</span></span><span class="nama"><b>${x[2]} dan ${x[5]}</b><small>${status(r)}</small></span>${r?.lulus ? ik('benar', 22) : r?.sesi ? bilahNilai(r.akhirLatih, 'pendek') : ik('lanjut', 20)}</a></li>`; }).join('')}</ul>
    <h2>Mengapa ini membantu</h2><p>Tajwid mengajarkan cara mengucapkan. Ini melatih cara mendengarnya. Gabungan 79 penelitian menunjukkan latihan seperti ini menaikkan ketepatan telinga kira-kira 14 poin dari 100, dan hasilnya masih tersisa berbulan-bulan kemudian.</p><p class="ingat">Dari Uchihara, Karas, dan Thomson, 2025, di jurnal Studies in Second Language Acquisition. Penelitiannya tentang bunyi bahasa pada umumnya, bukan khusus bacaan Al-Qur'an. Untuk memperbaiki ucapan, tetap perlu guru tahsin.</p></main>`;
  pasangAksi({});
}
function layarPasangan(p) {
  const [id, a, na, ca, b, nb, cb] = p, r = catatan(id), awal = r.awal === undefined, tes = !awal && siapTes(r);
  app.innerHTML = `<header class="panggung f-quran"><div class="wadah"><div class="kepala">${kepala(`${na} dan ${nb}`, { balik: '#bunyi' })}</div>
    <ul class="banding-huruf">${[[a, na, ca], [b, nb, cb]].map(([h, n, c], x) => `<li><button type="button" data-aksi="contoh" data-x="${x}"><span lang="ar">${h}</span><b>${n}</b><small>${c}</small>${ik('suara', 20)}</button></li>`).join('')}</ul>
    <div class="aksi">${awal ? '<button type="button" class="btn" data-aksi="awal">Mulai dengan tes awal</button>' : tes ? '<button type="button" class="btn" data-aksi="tes">Tes akhir</button><button type="button" class="btn kedua" data-aksi="latih">Latihan lagi</button>' : '<button type="button" class="btn" data-aksi="latih">Latihan 5 menit</button>'}</div><div class="galat" role="alert" hidden></div></div></header>
  <main class="wadah isi">${awal ? '<h2>Ukur dulu telinga Anda</h2><p>Enam belas kata. Benar atau salahnya belum ditampilkan dulu. Hasilnya menjadi pembanding sesudah latihan, jadi tidak perlu bagus.</p>' : `<h2>Kemajuan Anda</h2><ul class="nilai-fokus nilai-bunyi"><li><span>Tes awal</span>${bilahNilai(r.awal)}<b>${bulat(r.awal)}</b></li>${r.sesi ? `<li><span>Latihan terakhir</span>${bilahNilai(r.akhirLatih)}<b>${bulat(r.akhirLatih)}</b></li>` : ''}${r.tes !== undefined ? `<li><span>Tes akhir</span>${bilahNilai(r.tes)}<b>${bulat(r.tes)}</b></li>` : ''}</ul><p class="jarak-atas">${r.lulus ? 'Pasangan ini sudah lulus. Ulangi sesekali supaya tetap tajam.' : tes ? `Sudah cukup untuk tes akhir. Suaranya dua qari yang belum pernah dipakai di latihan. Lulus bila ${bulat(LULUS_BUNYI)} tepat.` : `Tes akhir terbuka sesudah tiga kali latihan, dan latihan terakhirnya 80% tepat.${r.sesi ? ` Anda sudah ${r.sesi} kali.` : ''}`}</p>`}
    <p class="ingat">Ketuk hurufnya untuk mendengar contoh. Semua suara adalah potongan bacaan qari, bukan suara buatan.</p></main>`;
  let ke = [0, 0]; const B = dataKerap().BUNYI[id];
  pasangAksi({ contoh(el) { const x = +el.dataset.x, L = B[x ? 'b' : 'a'], c = L[ke[x]++ % L.length]; putarPenggal(acak(qariSiap(LATIH))[0], c[0], c[1], [c[2]], null, c[2]); setTimeout(() => el.classList.add('berbunyi'), 0); }, awal: () => mulai(p, 'awal'), latih: () => mulai(p, 'latih'), tes: () => mulai(p, 'tes') });
}
// huruf yang dimaksud diberi warna di dalam katanya
const HAMZAH = /[أإئؤء\u0654]/;
function warnai(kata, huruf) { const i = [...kata].findIndex(c => huruf === 'ء' ? HAMZAH.test(c) : c === huruf); const K = [...kata]; if (i < 0) return kata; let j = i + 1; while (j < K.length && /[\u064b-\u0655\u0670\u06d6-\u06ed\u08f0-\u08f2]/.test(K[j])) j++; return `${K.slice(0, i).join('')}<b class="sasaran">${K.slice(i, j).join('')}</b>${K.slice(j).join('')}`; }

function mulai(p, mode) {
  const [id, a, na, , b, nb] = p, B = dataKerap().BUNYI[id], diuji = mode !== 'latih', jumlah = mode === 'latih' ? SESI : mode === 'awal' ? 16 : 20, qari = qariSiap(diuji ? UJI : LATIH);
  const ambil = (L, n) => { const h = []; while (h.length < n) h.push(...acak(L)); return h.slice(0, n); };
  const soal = acak([...ambil(B[diuji ? 'ua' : 'a'], jumlah / 2).map(c => ({ c, x: 0 })), ...ambil(B[diuji ? 'ub' : 'b'], jumlah / 2).map(c => ({ c, x: 1 }))]);
  // suara berganti-ganti, dan tidak lebih dari tiga huruf yang sama berturut-turut
  for (let i = 3; i < soal.length; i++) if (soal[i].x === soal[i - 1].x && soal[i].x === soal[i - 2].x && soal[i].x === soal[i - 3].x) { const j = soal.findIndex((y, k) => k > i && y.x !== soal[i].x); if (j > 0) [soal[i], soal[j]] = [soal[j], soal[i]]; }
  soal.forEach((s, i) => { s.q = qari[(i + (i / qari.length | 0)) % qari.length]; });
  let ke = 0, betul = 0, beres = false, nanti = 0; const judul = mode === 'awal' ? 'Tes awal' : mode === 'tes' ? 'Tes akhir' : `${na} dan ${nb}`;
  const siapkan = i => { for (const s of soal.slice(i, i + 3)) siapkanAyat(s.q, s.c[0], s.c[1]).catch(() => {}); };
  const dengar = (s = soal[ke]) => putarPenggal(s.q, s.c[0], s.c[1], [s.c[2]], null, s.c[2]);
  app.innerHTML = panggung('quran', '', '<span class="kata-putar">Dengar lagi</span>');
  function tanya() {
    beres = false; clearTimeout(nanti); siapkan(ke + 1); const s = soal[ke];
    $('.kepala').innerHTML = kepala(judul, { balik: `#bunyi-${id}`, ke: `${ke + 1} dari ${jumlah}`, langkah: Math.floor(ke / jumlah * 20), dari: 20 });
    $('.pentas').innerHTML = ombak(18, ke + 2);
    $('.isi').innerHTML = `<h2>Bunyi mana yang Anda dengar?</h2><div class="pilih-huruf">${[[a, na], [b, nb]].map(([h, n], x) => `<button type="button" data-aksi="jawab" data-x="${x}"><span lang="ar">${h}</span><small>${n}</small></button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
    dengar(s);
  }
  function jawab(el) {
    if (beres) return; beres = true; const s = soal[ke], x = +el.dataset.x, tepat = x === s.x; if (tepat) betul++;
    if (diuji) { $$('.pilih-huruf button').forEach(e => { e.disabled = true; }); el.classList.add('dipilih'); nanti = setTimeout(maju, 450); return; }
    const w = ayatDi(s.c[0], s.c[1]).kata[s.c[2]];
    $$('.pilih-huruf button').forEach((e, i) => { e.disabled = true; if (i === s.x) e.classList.add('benar'); else if (i === x) e.classList.add('keliru'); });
    $('.pentas').innerHTML = `<p class="kata-telinga" lang="ar" dir="rtl">${warnai(w[0], s.x ? b : a)}</p><p class="latin">${w[1]}. ${namaSurat(s.c[0])} ayat ${s.c[1]}, ${qariId(s.q).pendek}</p>`;
    if (tepat) { $('.balasan').innerHTML = '<p class="umpan ya">Tepat.</p>'; nanti = setTimeout(maju, 1150); return; }
    const lain = acak(B[s.x ? 'a' : 'b'])[0]; siapkanAyat(s.q, lain[0], lain[1]).catch(() => {});
    $('.balasan').innerHTML = `<p class="umpan tidak">Yang terdengar tadi ${s.x ? nb : na}.<span>Bandingkan dengan suara qari yang sama:</span></p><div class="bandingkan"><button type="button" data-aksi="banding" data-x="${s.x}">${ik('suara', 20)}<span lang="ar">${s.x ? b : a}</span></button><button type="button" data-aksi="banding" data-x="${1 - s.x}">${ik('suara', 20)}<span lang="ar">${s.x ? a : b}</span></button></div><button type="button" class="btn lebar" data-aksi="maju">Lanjut</button>`;
    s.lain = lain; dengar(s);
  }
  function maju() { clearTimeout(nanti); ke++; ke < jumlah ? (tanya(), scrollTo(0, 0)) : akhir(); }
  function akhir() {
    berhenti(); const n = betul / jumlah, r = catatan(id), balik = `#bunyi-${id}`; hitungHari('by', jumlah);
    let besar, teks, tombol;
    if (mode === 'awal') { r.awal = n; r.ta = tanggal(); besar = `Tes awal: ${bulat(n)}`; teks = n >= .9 ? 'Telinga Anda sudah tajam untuk pasangan ini. Tiga latihan pendek cukup untuk memastikannya.' : `Ini pembandingnya. Menebak saja menghasilkan sekitar 50%. Sesudah beberapa kali latihan, tesnya diulang dengan suara yang sama.`; tombol = [{ t: 'Mulai latihan', aksi: 'latih' }, { t: 'Nanti dulu', ke: '#bunyi' }]; }
    else if (mode === 'latih') { r.sesi = (r.sesi || 0) + 1; r.akhirLatih = n; r.t = tanggal(); (r.catat = r.catat || []).push(+n.toFixed(3)); r.catat = r.catat.slice(-12); besar = `${betul} dari ${jumlah} bunyi tepat`; teks = siapTes(r) && !r.lulus ? 'Tes akhir sudah terbuka. Suaranya qari yang belum pernah dipakai di latihan.' : r.lulus ? 'Tetap tajam. Lanjutkan ke pasangan berikutnya.' : 'Lanjutkan besok. Lima menit setiap hari lebih baik daripada setengah jam sekali sepekan.'; tombol = [...(siapTes(r) && !r.lulus ? [{ t: 'Tes akhir', aksi: 'tes' }] : []), { t: 'Selesai untuk hari ini', ke: S.program.lama ? '#program' : '#bunyi' }, ...(siapTes(r) ? [] : [{ t: 'Sekali lagi', aksi: 'latih' }])]; }
    else { r.tes = Math.max(n, r.lulus ? r.tes : 0); const lulus = n >= LULUS_BUNYI; if (lulus) { r.lulus = tanggal(); } besar = lulus ? `Lulus, ${bulat(n)} tepat` : `${bulat(n)} tepat, batas lulusnya ${bulat(LULUS_BUNYI)}`; teks = `Tes awal Anda ${bulat(r.awal)}. ${n > r.awal ? `Naik ${Math.round((n - r.awal) * 100)} poin, diukur dengan dua qari yang tidak pernah dipakai di latihan.` : 'Belum naik. Tambah beberapa kali latihan, lalu ulangi tesnya.'}`; const l = bunyiBerikut(); tombol = lulus ? [{ t: bunyiLulus() < PASANGAN.length ? `Lanjut: ${l.nama}` : 'Selesai', ke: bunyiLulus() < PASANGAN.length ? l.ke : '#bunyi' }, { t: 'Kembali', ke: '#bunyi' }] : [{ t: 'Latihan lagi', aksi: 'latih' }, { t: 'Kembali', ke: '#bunyi' }]; }
    simpan(); app.innerHTML = layarUsai({ fokus: 'quran', judul, balik, pohon: tuntas('quran'), besar, teks, tombol }); pasangAksi({ latih: () => mulai(p, 'latih'), tes: () => mulai(p, 'tes') }); scrollTo(0, 0);
  }
  addEventListener('hashchange', () => clearTimeout(nanti), { once: true });
  pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : dengar(); }, jawab, maju, banding(el) { const s = soal[ke], c = +el.dataset.x === s.x ? s.c : s.lain; putarPenggal(s.q, c[0], c[1], [c[2]], null, c[2]); setTimeout(() => el.classList.add('berbunyi'), 0); } });
  siapkan(0); tanya(); scrollTo(0, 0);
}
