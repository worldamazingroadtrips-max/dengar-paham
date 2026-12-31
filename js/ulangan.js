// Ulangan pintar: satu antrean harian untuk kata Al-Qur'an, kata hadis, ungkapan kajian, dan kalimat percakapan.
// Yang sulit lebih sering muncul, yang mudah makin jarang. Jaraknya dihitung di ingat.js.
import { app, $, $$, S, acak, kepala, tuntas, pasangAksi, nilaiKotak, hitungHari, hariKe, tanggal } from './alat.js';
import { dugaan, tambahHari } from './ingat.js';
import { qariId, qariSiap, namaSurat, siapkanAyat, siapkanBaris, bunyikanBaris, putarPenggal, berhenti, sedangMain } from './suara.js';
import { panggung, gantiLaju, layarUsai, ombak, KET_SUARA } from './bingkai.js';
import { denganIsi } from './latihan.js';
import { arab } from './perkata.js';
import { semuaKataData, adaGrup } from './quran.js';
import { suratNo, muatSurat } from './mushaf.js';
import { cariUngkapan, bunyiUngkapan, siapkanUngkapan } from './kajian.js';
import { cariDialog } from './dialog.js';
import { bukaHadis, adaKartuHadis, kartuHadis } from './hadits.js';
import { bukaRihlah, adaKartuRihlah, kartuKataRihlah } from './rihlah.js';
import { bukaKerap, dataKerap, contohKe, putarContoh, pitaContoh, hitungRingkas } from './kerap.js';

const NAMA = { kerap: 'Kata tersering', kata: 'Kata dari surat', katahadits: 'Kata dari hadis', katarihlah: 'Kata dari Rihlah', ungkapan: 'Ungkapan kajian', kalimat: 'Kalimat percakapan' }, FOKUS_KARTU = { kerap: 'quran', kata: 'quran', katahadits: 'hadits', katarihlah: 'rihlah', ungkapan: 'kajian', kalimat: 'percakapan' };
// batas kartu sehari menurut waktu belajar, sekitar 12 detik satu kartu
export const batasUlangan = () => ({ 30: 25, 60: 45, 90: 65 })[S.program.menit || S.set.menit] || 45;

/* ---------- antrean ---------- */
const pisah = id => { const x = id.lastIndexOf(':'); return [id.slice(0, x), +id.slice(x + 1)]; };
const ada = { kerap: i => +i < 300, kata: id => adaGrup(id) || !!S.asal[id], katahadits: adaKartuHadis, katarihlah: adaKartuRihlah, ungkapan: id => !!cariUngkapan(id), kalimat: id => { const [d, i] = pisah(id); return !!cariDialog(d)?.d.baris[i]; } };
// semua kartu yang masih ada isinya. Kata dari surat yang sudah menjadi kartu di 300 kata tersering tidak ditanyakan dua kali. k:12 = kartu tersering nomor 12.
function semuaKartu() { const W = new Set(S.ringkas.wakil || []); return Object.keys(NAMA).flatMap(j => Object.keys(S[j]).filter(id => ada[j](id) && !(j === 'kata' && (W.has(id) || (id.startsWith('k:') && S.kerap[id.slice(2)])))).map(id => ({ j, id, r: S[j][id] }))); }
const menunggu = sampai => semuaKartu().filter(x => (x.r.t || '') <= sampai);
export const jumlahUlangan = () => menunggu(tanggal()).length;
// yang ditampilkan sebagai tugas hari ini, tidak lebih dari batas sehari
export const ulanganHariIni = () => Math.min(jumlahUlangan(), Math.max(0, batasUlangan() - (hariKe(tanggal()).u || 0)));
// bila kartunya banyak, 300 kata tersering didahulukan, lalu yang paling lama menunggu
const antreanHariIni = () => acak(menunggu(tanggal())).sort((a, b) => (b.j === 'kerap') - (a.j === 'kerap') || (a.r.t < b.r.t ? -1 : a.r.t > b.r.t ? 1 : 0));

/* ---------- satu kartu ---------- */
let qariLalu = null;
const qariAcak = (surat = 0) => { const l = qariSiap(undefined, surat), q = acak(l.filter(x => x.id !== qariLalu))[0] || l[0]; qariLalu = q.id; return q.id; };
function kartu({ j, id, r }) {
  if (j === 'kerap') { const c = contohKe(+id, (r.b || 0) + (r.s || 0)), k = dataKerap().KERAP[id]; return { qari: qariAcak(), c, tanya: 'Kata yang menyala artinya apa?', ar: k[0][0], arti: k[1], dari: `${namaSurat(c[0])} ayat ${c[1]}` }; }
  if (j === 'kata' && !adaGrup(id)) { const [s, n, i, ar, arti] = S.asal[id]; return { qari: qariAcak(s), c: [s, n, i], tanya: 'Kata yang menyala artinya apa?', ar, arti, dari: `${namaSurat(s)} ayat ${n}` }; }
  if (j === 'kata') { const k = acak(semuaKataData.filter(x => x.grup === id))[0]; return { qari: qariAcak(), c: [k.s, k.n, k.i], tanya: 'Kata yang menyala artinya apa?', ar: k.ar, arti: k.arti, dari: `${namaSurat(k.s)} ayat ${k.n}` }; }
  if (j === 'katahadits') return kartuHadis(id); if (j === 'katarihlah') return kartuKataRihlah(id);
  if (j === 'ungkapan') { const u = cariUngkapan(id); return { bunyi: bunyiUngkapan(u), tanya: 'Ungkapan ini artinya apa?', ar: u.ar, latin: u.latin, arti: u.arti, siap: () => siapkanUngkapan([u]) }; }
  const [d, i] = pisah(id), x = cariDialog(d), b = x.d.baris[i];
  return { bunyi: () => bunyikanBaris(x.d, b), tanya: `${x.d.lawan[b.siapa]} berkata apa?`, ar: b.ar, latin: b.latin, arti: b.arti, dari: x.d.judul, siap: () => siapkanBaris(x.d, b) };
}
const jarak = n => n === 0 ? 'sebentar lagi' : n === 1 ? 'besok' : n < 30 ? `${n} hari lagi` : n < 60 ? 'sebulan lagi' : `${Math.round(n / 30)} bulan lagi`;

export function layarUlangan() {
  const balik = S.program.lama ? '#program' : '#beranda';
  // kata dari surat di luar Juz 30 membutuhkan isi suratnya. Kalau belum bisa diambil, kartunya ditunda.
  const suratAsal = x => x.j === 'kata' && !adaGrup(x.id) ? S.asal[x.id][0] : 0, siap = Promise.all([bukaKerap(), Object.keys(S.katahadits).length ? bukaHadis().catch(() => {}) : 0, Object.keys(S.katarihlah).length ? bukaRihlah().catch(() => {}) : 0]).then(() => Promise.allSettled([...new Set(antreanHariIni().slice(0, batasUlangan()).map(suratAsal).filter(Boolean))].map(muatSurat)));
  return denganIsi('quran', 'Ulangan pintar', balik, siap, () => {
    hitungRingkas(); const semua = antreanHariIni().filter(x => (!suratAsal(x) || suratNo(suratAsal(x))) && (x.j !== 'katahadits' || kartuHadis(x.id))), antre = acak(semua.slice(0, batasUlangan())).map(x => ({ ...x, lagi: 0 })), sisa = semua.length - antre.length;
    if (!antre.length) return kosong(balik);
    let ke = 0, q = null, k = null, ingat = 0, dinilai = 0; const total = antre.length;
    const siapkan = x => { if (!x || x.k) return; x.k = kartu(x); if (x.k.c) siapkanAyat(x.k.qari, x.k.c[0], x.k.c[1]).catch(() => {}); else x.k.siap(); };
    const dengar = hanya => { if (k.c) putarContoh(k.qari, k.c, hanya); else k.bunyi(); };
    app.innerHTML = panggung('quran', '', '<div class="qari"><span></span><b></b></div>');
    function tanya() {
      q = antre[ke]; siapkan(q); k = q.k; q.buka = false; const f = FOKUS_KARTU[q.j]; $('.panggung').className = `panggung f-${f}`; app.className = `f-${f} masuk`;
      $('.kepala').innerHTML = kepala('Ulangan pintar', { balik, ke: `${ke + 1} dari ${antre.length}`, langkah: Math.min(ke, total), dari: Math.min(antre.length, 24) }); if (antre.length > 24) $$('.langkah i').forEach((e, i) => e.classList.toggle('sudah', i < ke / antre.length * 24));
      $('.qari').innerHTML = k.c ? `<span>Qari</span><b>${qariId(k.qari).pendek}</b>` : `<b>${NAMA[q.j]}</b>`; 
      $('.pentas').innerHTML = k.c ? pitaContoh(k.c, { id: k.qari }) : k.depan || ombak(26, ke + 3);
      $('.isi').innerHTML = `<h2>${k.tanya}</h2><p>Jawab di dalam hati, lalu cocokkan.</p><button type="button" class="btn lebar" data-aksi="buka">Lihat artinya</button>${k.c ? '<button type="button" class="tautan" data-aksi="satuKata">Dengar kata ini saja</button>' : ''}`;
      dengar(); siapkan(antre[ke + 1]);
    }
    function buka() {
      if (q.buka) return; q.buka = true; const d = dugaan(S[q.j][q.id], tanggal());
      $('.pentas').innerHTML = k.c ? pitaContoh(k.c, { id: k.qari, teks: true }) : k.balik || `${arab(k.ar, { kelas: 'besar', tag: 'p' })}${k.latin ? `<p class="latin">${k.latin}</p>` : ''}`;
      $('.isi').innerHTML = `<p class="arti-kartu">${k.c || k.depan ? `<bdi lang="ar">${k.ar}</bdi> ` : ''}${k.arti}</p>${k.dari ? `<p class="dari-kartu">${k.dari}</p>` : ''}<h2 class="kecil">Tadi Anda ingat?</h2><div class="nilai-ingat" role="group" aria-label="Seberapa ingat">${[['Lupa', 1], ['Ragu', 2], ['Ingat', 3]].map(([t, g]) => `<button type="button" class="g${g}" data-aksi="nilai" data-g="${g}"><b>${t}</b><small>${jarak(d[g - 1])}</small></button>`).join('')}</div>${q.j === 'ungkapan' || q.j === 'kalimat' ? `<p class="ingat">${KET_SUARA}</p>` : ''}`;
      scrollTo({ top: 0, behavior: 'smooth' }); $('.nilai-ingat button:last-child').focus({ preventScroll: true });
    }
    function nilai(el) {
      const g = +el.dataset.g; nilaiKotak(S[q.j], q.id, g);
      if (!q.lagi) { dinilai++; if (g > 1) ingat++; hitungHari('u'); if (g > 1) hitungHari('ub'); }
      if (g === 1 && q.lagi < 3) antre.splice(Math.min(antre.length, ke + 5), 0, { j: q.j, id: q.id, r: S[q.j][q.id], lagi: q.lagi + 1 });
      ke++; if (ke < antre.length) { tanya(); scrollTo(0, 0); } else akhir();
    }
    function akhir() {
      berhenti(); hitungRingkas(); app.className = 'f-quran masuk';
      app.innerHTML = layarUsai({ fokus: 'quran', judul: 'Ulangan pintar', balik, pohon: tuntas('quran'), besar: `${ingat} dari ${dinilai} kartu masih Anda ingat`, teks: dinilai - ingat > dinilai * .25 ? 'Yang lupa ditanyakan lagi hari ini dan besok. Sampai yang lupa berkurang, tahan dulu kata barunya.' : 'Yang masih ingat muncul makin jarang, yang lupa muncul lagi besok.', tombol: [...(sisa > 0 ? [{ t: `${Math.min(sisa, batasUlangan())} kartu lagi`, aksi: 'terus' }] : []), { t: S.program.lama ? 'Kembali ke program' : 'Selesai', ke: balik }], isi: minggu() }); pasangAksi({ terus: layarUlangan }); scrollTo(0, 0);
    }
    pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : dengar(); }, satuKata: () => dengar(true), kata(el) { const w = +el.dataset.i; putarPenggal(k.qari, k.c[0], k.c[1], [w], null, w); }, buka, nilai });
    tanya();
  });
}
function kosong(balik) {
  const n = semuaKartu().length;
  app.innerHTML = layarUsai({ fokus: 'quran', judul: 'Ulangan pintar', balik, pohon: false, besar: n ? 'Tidak ada yang perlu diulang sekarang' : 'Belum ada yang bisa diulang', teks: n ? 'Kartu berikutnya muncul tepat sebelum Anda mulai lupa.' : 'Kata, ungkapan, dan kalimat yang sudah Anda latih akan masuk ke sini sendiri, lalu ditanyakan lagi tepat sebelum Anda lupa.', tombol: [{ t: 'Pelajari kata baru', ke: '#kata-baru' }, { t: 'Kembali', ke: balik }], isi: n ? minggu() : '' }); pasangAksi({});
}
// tujuh hari ke depan: satu batang per hari
function minggu() {
  const kini = tanggal(), A = semuaKartu(), H = Array.from({ length: 7 }, (_, i) => { const t = tambahHari(kini, i); return { t, n: A.filter(({ r }) => i === 0 ? (r.t || '') <= t : r.t === t).length }; }), m = Math.max(1, ...H.map(h => h.n));
  return `<section><h2>Kartu tujuh hari ke depan</h2><ul class="deret-ulang">${H.map((h, i) => `<li><span>${i === 0 ? 'Hari ini' : i === 1 ? 'Besok' : new Date(`${h.t}T12:00:00`).toLocaleDateString('id-ID', { weekday: 'long' })}</span><i style="--n:${(h.n / m).toFixed(3)}"></i><b>${h.n}</b></li>`).join('')}</ul></section>`;
}
