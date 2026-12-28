// Tes pekanan: sekitar sepuluh menit, qari acak, tanpa teks. Hasilnya menentukan jatah kata baru dua hari berikutnya.
import { app, $, $$, S, simpan, acak, kepala, tandaiOpsi, pasangAksi, nilaiKotak, tanggal, tuntas } from './alat.js';
import { tambahHari } from './ingat.js';
import { SURAT } from '../data/quran.js';
import { qariId, qariSiap, namaSurat, ayatDi, suratNo, pita, putarPenggal, semuaKata, siapkanAyat, siapkanBaris, bunyikanBaris, berhenti, sedangMain } from './suara.js';
import { panggung, gantiLaju, layarUsai, ombak, bilahNilai } from './bingkai.js';
import { denganIsi } from './latihan.js';
import { arab } from './perkata.js';
import { semuaAyat } from './quran.js';
import { cariUngkapan, bunyiUngkapan, siapkanUngkapan } from './kajian.js';
import { cariDialog, SEMUA } from './dialog.js';
import { KELOMPOK } from '../data/kajian.js';
import { bukaKerap, dataKerap, sudahDipelajari, pengecohKata, contohKe, putarContoh, pitaContoh, hitungRingkas, JUMLAH_KERAP } from './kerap.js';
import { PASANGAN } from './bunyi.js';
import { programAktif } from './program.js';

const BAGIAN = { kata: 'Kata tersering', ayat: 'Arti ayat', susun: 'Menyusun yang terdengar', kalimat: 'Ungkapan dan percakapan', bunyi: 'Bunyi yang mirip' }, LULUS = .8;
const bersih = t => t.replace(/\[\d+\]/g, '');

function susunSoal() {
  const kata = [...Array(JUMLAH_KERAP).keys()].filter(sudahDipelajari), ayat = semuaAyat.filter(a => S.latih[`${a.s}:${a.n}`] >= 5 || (S.paham[`${a.s}:${a.n}`] || []).length), T = [], qari = acak(qariSiap()); let q = 0; const suara = () => qari[q++ % qari.length].id;
  for (const i of acak(kata).slice(0, 12)) { const c = contohKe(i, Math.floor(Math.random() * 8)), id = suara(); T.push({ b: 'kata', i, c, id, opsi: acak([i, ...pengecohKata(i, c)]) }); siapkanAyat(id, c[0], c[1]).catch(() => {}); }
  for (const { s, n } of acak(ayat).slice(0, 6)) { const a = ayatDi(s, n), id = suara(), lain = []; for (const y of [...acak(suratNo(s).ayat), ...acak(SURAT.flatMap(x => x.ayat))]) if (lain.length < 2 && y.arti !== a.arti && !lain.some(z => z.arti === y.arti)) lain.push(y); T.push({ b: 'ayat', s, n, id, a, opsi: acak([a, ...lain]) }); }
  for (const { s, n } of acak(ayat.filter(a => { const k = ayatDi(a.s, a.n).kata; return k.length >= 3 && k.length <= 6 && new Set(k.map(x => x[0])).size === k.length; })).slice(0, 2)) T.push({ b: 'susun', s, n, id: suara(), a: ayatDi(s, n) });
  const U = Object.keys(S.ungkapan).filter(id => cariUngkapan(id) && bunyiUngkapan(cariUngkapan(id))).map(id => ({ w: 'ungkapan', id })), C = Object.keys(S.kalimat).filter(id => { const x = id.lastIndexOf(':'); return !!cariDialog(id.slice(0, x))?.d.baris[+id.slice(x + 1)]; }).map(id => ({ w: 'kalimat', id }));
  for (const { w, id } of acak([...acak(U).slice(0, 3), ...acak(C).slice(0, 3)]).slice(0, 4)) {
    let arti, ar, latin, bunyi, semua;
    if (w === 'ungkapan') { const u = cariUngkapan(id); ({ arti, ar, latin } = u); bunyi = bunyiUngkapan(u); siapkanUngkapan([u]); semua = KELOMPOK.flatMap(k => k.isi.map(x => x.arti)); }
    else { const x = id.lastIndexOf(':'), z = cariDialog(id.slice(0, x)), b = z.d.baris[+id.slice(x + 1)]; ({ arti, ar, latin } = b); bunyi = () => bunyikanBaris(z.d, b); siapkanBaris(z.d, b); semua = SEMUA.filter(t => t.fokus === z.t.fokus).flatMap(t => t.dialog.flatMap(d => d.baris.map(y => y.arti))); }
    T.push({ b: 'kalimat', w, id, arti, ar, latin, bunyi, opsi: acak([arti, ...acak([...new Set(semua)].filter(x => x !== arti)).slice(0, 2)]) });
  }
  const B = PASANGAN.filter(p => S.bunyi[p[0]]?.sesi), Q = qariSiap(['dosari', 'maher']); for (let i = 0; i < 4 && B.length; i++) { const p = B[i % B.length], x = Math.random() < .5 ? 0 : 1, c = acak(dataKerap().BUNYI[p[0]][x ? 'ub' : 'ua'])[0], id = Q[i % Q.length]; T.push({ b: 'bunyi', p, x, c, id }); siapkanAyat(id, c[0], c[1]).catch(() => {}); }
  return T;
}

export function layarTesPekan() {
  if (!programAktif()) return location.replace('#program');
  return denganIsi('quran', 'Tes pekanan', '#program', bukaKerap(), () => {
    const T = susunSoal();
    if (T.length < 8) { app.innerHTML = layarUsai({ fokus: 'quran', judul: 'Tes pekanan', balik: '#program', pohon: false, besar: 'Bahannya belum cukup', teks: 'Tes ini mengukur yang sudah Anda pelajari. Pelajari dulu beberapa kata dan ayat, lalu kembali ke sini.', tombol: [{ t: 'Pelajari kata baru', ke: '#kata-baru' }, { t: 'Kembali ke program', ke: '#program' }] }); return pasangAksi({}); }
    const N = {}; for (const s of T) (N[s.b] = N[s.b] || [0, 0])[1]++; let ke = 0, q = null, beres = false, nanti = 0, susun = [], kartu = [];
    app.innerHTML = panggung('quran', '', '<div class="qari"><span></span><b></b></div>');
    const dengar = () => q.b === 'kata' ? putarContoh(q.id, q.c) : q.b === 'bunyi' ? putarPenggal(q.id, q.c[0], q.c[1], [q.c[2]], null, q.c[2]) : q.b === 'kalimat' ? q.bunyi() : putarPenggal(q.id, q.s, q.n, semuaKata(q.s, q.n));
    const opsi = (l, dua) => `<div class="opsi ${dua ? 'dua' : ''}">${l.map((x, i) => `<button type="button" data-aksi="jawab" data-x="${i}"><span>${x}</span></button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
    function tanya() {
      q = T[ke]; beres = false; susun = []; clearTimeout(nanti); const K = dataKerap().KERAP, b = T[ke + 1]; if (b?.s) siapkanAyat(b.id, b.s, b.n).catch(() => {});
      $('.kepala').innerHTML = kepala('Tes pekanan', { balik: '#program', ke: `${ke + 1} dari ${T.length}`, langkah: ke, dari: T.length }); $('.qari').innerHTML = q.b === 'kalimat' ? `<b>${q.w === 'ungkapan' ? 'Ungkapan kajian' : 'Kalimat percakapan'}</b>` : `<span>Qari</span><b>${qariId(q.id).pendek}</b>`;
      const I = $('.isi'), E = $('.pentas');
      if (q.b === 'kata') { E.innerHTML = pitaContoh(q.c, { id: q.id }); I.innerHTML = `<h2>Kata yang menyala artinya apa?</h2>${opsi(q.opsi.map(i => K[i][1]), true)}`; }
      else if (q.b === 'ayat') { E.innerHTML = pita(q.s, q.n, { id: q.id }); I.innerHTML = `<h2>Ayat ini artinya apa?</h2>${opsi(q.opsi.map(a => bersih(a.arti)))}`; }
      else if (q.b === 'kalimat') { E.innerHTML = ombak(26, ke + 3); I.innerHTML = `<h2>Apa artinya?</h2>${opsi(q.opsi)}`; }
      else if (q.b === 'bunyi') { E.innerHTML = ombak(18, ke + 2); I.innerHTML = `<h2>Bunyi mana yang Anda dengar?</h2><div class="pilih-huruf">${[[q.p[1], q.p[2]], [q.p[4], q.p[5]]].map(([h, n], x) => `<button type="button" data-aksi="huruf" data-x="${x}"><span lang="ar">${h}</span><small>${n}</small></button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`; }
      else { do kartu = acak(q.a.kata.map((k, i) => ({ a: k[0], i }))); while (kartu.every((k, i) => k.i === i)); gambarSusun(); }
      dengar();
    }
    function gambarSusun() {
      $('.pentas').innerHTML = `<p class="giliran"><span>Susun yang Anda dengar</span></p><div class="susunan ayat-susun" lang="ar" dir="rtl">${q.a.kata.map((_, i) => susun[i] ? `<button type="button" data-aksi="lepas" data-i="${i}">${susun[i].a}</button>` : '<i></i>').join('')}</div>`;
      $('.isi').innerHTML = `<h2>Ketuk kata sesuai urutannya</h2><p>Mulai dari kanan. Putar lagi kalau perlu.</p><div class="kartu-kata ayat-susun" lang="ar" dir="rtl">${kartu.map((k, i) => `<button type="button" data-aksi="ambil" data-i="${i}" ${susun.includes(k) ? 'disabled' : ''}>${k.a}</button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
    }
    function selesai(tepat, pesan = '') {
      if (beres) return; beres = true; if (tepat) N[q.b][0]++; const K = dataKerap().KERAP;
      if (q.b === 'kata') { nilaiKotak(S.kerap, q.i, tepat); $('.pentas').innerHTML = pitaContoh(q.c, { id: q.id, teks: true }); pesan = `${K[q.i][0][0]}: ${K[q.i][1]}`; }
      if (q.b === 'ayat' || q.b === 'susun') { $('.pentas').innerHTML = pita(q.s, q.n, { id: q.id, teks: true }); pesan = q.b === 'susun' ? bersih(q.a.arti) : `${namaSurat(q.s)} ayat ${q.n}`; if (q.b === 'ayat') { const k = `${q.s}:${q.n}`; if (tepat) { S.paham[k] = [...new Set([...(S.paham[k] || []), q.id])]; delete S.ulang[k]; } else S.ulang[k] = 1; $('.opsi').classList.add('ringkas'); } }
      if (q.b === 'kalimat') { nilaiKotak(S[q.w], q.id, tepat); $('.pentas').innerHTML = `${arab(q.ar, { kelas: 'besar', tag: 'p' })}<p class="latin">${q.latin}</p>`; pesan = q.arti; }
      $('.balasan').innerHTML = `<p class="umpan ${tepat ? 'ya' : 'tidak'}">${tepat ? 'Tepat.' : 'Belum tepat.'} <span>${pesan}</span></p><button type="button" class="btn lebar" data-aksi="maju">${ke + 1 < T.length ? 'Lanjut' : 'Lihat hasil'}</button>`; scrollTo({ top: 0, behavior: 'smooth' });
      if (tepat && ke + 1 < T.length) nanti = setTimeout(maju, 1600); else if (!tepat) dengar();
    }
    function maju() { clearTimeout(nanti); ke++; ke < T.length ? (tanya(), scrollTo(0, 0)) : akhir(); }
    function akhir() {
      berhenti(); const b = Object.values(N).reduce((j, x) => j + x[0], 0), n = b / T.length, p = S.program, lulus = n >= LULUS, lama = p.tes[p.tes.length - 1], hasil = { t: tanggal(), n: +n.toFixed(3), ...N };
      if (lama?.t === tanggal()) p.tes.pop(); p.tes.push(hasil); const kk = N.kata, melekat = kk ? kk[0] / kk[1] : 1; if (melekat < LULUS) { p.tahan = tambahHari(tanggal(), 2); delete p.rencana; } else delete p.tahan;
      const belajar = [...Array(JUMLAH_KERAP).keys()].filter(sudahDipelajari).length, tahu = Math.max(0, (melekat - .25) / .75); hitungRingkas(); simpan();
      app.innerHTML = layarUsai({ fokus: 'quran', judul: 'Tes pekanan', balik: '#program', pohon: tuntas('quran'), besar: `${b} dari ${T.length} tepat, ${Math.round(n * 100)}%`, teks: `${lulus ? 'Pekan ini lulus.' : 'Batas lulusnya 80%.'}${kk ? ` Dari ${belajar} kata yang sudah Anda pelajari, kira-kira ${Math.round(belajar * tahu)} benar-benar melekat, sesudah dikurangi kemungkinan menebak.` : ''}${melekat < LULUS ? ' Dua hari ke depan kata baru ditahan dulu, supaya yang lama menguat.' : ''}`, tombol: [{ t: 'Kembali ke program', ke: '#program' }],
        isi: `<h2>Rinciannya</h2><ul class="nilai-fokus nilai-tes">${Object.entries(N).map(([k, [x, y]]) => `<li><span>${BAGIAN[k]}</span>${bilahNilai(x / y)}<b>${x}/${y}</b></li>`).join('')}</ul><p class="ingat">Tesnya mengambil contoh acak, jadi angkanya perkiraan. Bandingkan arahnya dari pekan ke pekan, bukan satu angkanya saja.</p>` }); pasangAksi({}); scrollTo(0, 0);
    }
    addEventListener('hashchange', () => clearTimeout(nanti), { once: true });
    pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : dengar(); }, maju, kata(el) { const w = +el.dataset.i, [s, n] = q.c || [q.s, q.n]; putarPenggal(q.id, s, n, [w], null, w); },
      jawab(el) { if (beres) return; const x = +el.dataset.x, i = q.opsi.indexOf(q.b === 'kata' ? q.i : q.b === 'ayat' ? q.a : q.arti); tandaiOpsi(i, x); selesai(x === i); },
      huruf(el) { if (beres) return; const x = +el.dataset.x; $$('.pilih-huruf button').forEach((e, i) => { e.disabled = true; if (i === q.x) e.classList.add('benar'); else if (i === x) e.classList.add('keliru'); }); const w = ayatDi(q.c[0], q.c[1]).kata[q.c[2]]; $('.pentas').innerHTML = `<p class="kata-telinga" lang="ar" dir="rtl">${w[0]}</p>`; selesai(x === q.x, w[1]); },
      ambil(el) { if (beres) return; const i = q.a.kata.findIndex((_, j) => !susun[j]); susun[i] = kartu[el.dataset.i]; gambarSusun(); if (susun.filter(Boolean).length === q.a.kata.length) { const tepat = susun.every((k, j) => k.a === q.a.kata[j][0]); $('.isi .kartu-kata').remove(); $$('.isi>h2,.isi>p').forEach(e => e.remove()); selesai(tepat); } },
      lepas(el) { if (beres) return; delete susun[el.dataset.i]; gambarSusun(); } });
    tanya();
  });
}
