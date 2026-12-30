// Fokus 2 dan 4: percakapan sehari-hari dan percakapan kampus. Pelajari dulu, lalu praktik mendengar dan menjawab.
import { gambar } from './gambar.js';
import { app, $, $$, S, simpan, ik, acak, esc, kepala, tandaiOpsi, pujian, tuntas, pasangAksi, nilaiKotak, tanggal } from './alat.js';
import { TOPIK, PENGUMUMAN } from '../data/percakapan.js';
import { KEGIATAN, PENGUMUMAN_KAMPUS, KAMPUS } from '../data/kampus.js';
import { bunyikanBaris as bunyikan, siapkanDialog, siapkanUcapan, ucapkan, berhenti, sedangMain, adaMikrofon, dengarkan, stopMikrofon, periksaLisan } from './suara.js';
import { NAMA_NAHWU, kartuNahwu } from './nahwu.js';
import { kepalaFokus, panggung, gantiLaju, layarUsai, ombak, rangkaian, bilahNilai, labelBuatan, KET_SUARA } from './bingkai.js';
import { arab, sakelarKata } from './perkata.js';

export const SEMUA = [...TOPIK.map(t => ({ ...t, fokus: 'percakapan' })), ...KEGIATAN.map(t => ({ ...t, fokus: 'kampus' }))];
const cariTopik = id => SEMUA.find(t => t.id === id); export const cariDialog = id => { for (const t of SEMUA) for (const d of t.dialog) if (d.id === id) return { t, d }; return null; };
export const LULUS = .7;
export const nilaiDialog = id => S.dialog[id]?.n || 0;
export const lulusTopik = t => t.dialog.some(d => nilaiDialog(d.id) >= LULUS);
export const topikBulan = (fokus, b) => SEMUA.filter(t => t.fokus === fokus && (b ? t.bulan === b : true));
export function berikutDialog(fokus) {
  for (const t of SEMUA.filter(x => x.fokus === fokus)) { const d = t.dialog.find(x => nilaiDialog(x.id) < LULUS); if (d && !lulusTopik(t)) return { t, d, ke: `#${S.dialog[d.id]?.lihat ? 'praktik' : 'dialog'}-${d.id}` }; }
  for (const t of SEMUA.filter(x => x.fokus === fokus)) for (const d of t.dialog) if (nilaiDialog(d.id) < LULUS) return { t, d, ke: `#dialog-${d.id}` };
  return null;
}
const rumah = f => f === 'kampus' ? '#kampus' : '#percakapan';
const asalSuara = d => d.fsi ? `<p class="label-suara">${KET_SUARA} Naskah kursus FSI 1975.</p>` : labelBuatan;

/* ---------- halaman utama percakapan dan kampus ---------- */
const barisTopik = t => { const n = Math.max(...t.dialog.map(d => nilaiDialog(d.id))); return `<li><a href="${t.dialog.length > 1 ? '#topik-' + t.id : '#dialog-' + t.dialog[0].id}">${gambar(t.id)}<span class="nama"><b>${t.nama}</b><small>${n >= LULUS ? 'Sudah bisa ' + t.bisa : t.bisa[0].toUpperCase() + t.bisa.slice(1)}</small></span>${n ? bilahNilai(n, 'pendek') : ik('lanjut', 20)}</a></li>`; };
export function layarPercakapan() {
  const b = berikutDialog('percakapan'), lulus = TOPIK.filter(lulusTopik).length;
  app.innerHTML = `${kepalaFokus('percakapan', 'Percakapan', 'Mendengar dan menjawab di jalan, toko, bandara, dan masjid.')}
  <main class="wadah tumpuk"><p class="kabar"><b>${lulus}</b> dari ${TOPIK.length} keadaan sudah bisa Anda hadapi.</p>${bilahNilai(lulus / TOPIK.length)}
    <div class="aksi">${b ? `<a class="btn" href="${b.ke}">${b.t.nama}: ${b.d.judul}</a>` : ''}</div>
    ${[1, 2, 3].map(m => `<section class="rak"><h2>Bulan ${m}</h2><ul>${topikBulan('percakapan', m).map(barisTopik).join('')}</ul></section>`).join('')}
    <section class="rak"><h2>Latihan telinga</h2><ul><li><a class="baris-ke" href="#pengumuman-percakapan">${gambar('pengumuman')}<span class="nama"><b>Pengumuman bandara dan kereta</b><small>Bahasa Arab resmi, bicara lebih cepat</small></span>${ik('lanjut', 20)}</a></li><li><a class="baris-ke" href="#sekarang">${gambar('sekarang')}<span class="nama"><b>Dulu dan sekarang, Jeddah dan Riyadh</b><small>Kata yang berubah sejak 1975, dan beda logat dua kota</small></span>${ik('lanjut', 20)}</a></li></ul></section>
    <p class="ingat">Dialognya disusun Claude dalam logat Hijaz dan belum diperiksa penutur asli. Dua belas di antaranya memakai naskah kursus FSI tahun 1975, jadi sebagian harga dan barangnya sudah kuno.</p></main>`;
  pasangAksi({});
}
export function layarKampus() {
  const N = kartuNahwu(), b = berikutDialog('kampus'), lulus = KEGIATAN.filter(lulusTopik).length;
  app.innerHTML = `${kepalaFokus('kampus', 'Kampus', 'Fusha untuk kuliah, dan logat untuk berteman.')}
  <main class="wadah tumpuk"><p class="kabar"><b>${lulus}</b> dari ${KEGIATAN.length} keadaan di kampus sudah bisa Anda hadapi.</p>${bilahNilai(lulus / KEGIATAN.length)}
    <div class="aksi">${b ? `<a class="btn" href="${b.ke}">${b.d.judul}</a>` : ''}</div><p class="tips">Kuliah, wawancara, dan pengumuman memakai fusha. Di kantin, di asrama, dan antar teman, orang Saudi memakai logat, jadi tiga keadaan itu punya dua versi. Akhir kalimatnya ditulis dalam bentuk berhenti, misalnya <i>al-maktabah</i>. Di tengah kalimat, bunyi akhirnya dibaca: <i>al-maktabatu</i>.</p>
    <a class="nahwu-kini f-nahwu" href="${N.ke}">${gambar('nahwu')}<span class="nama"><small>${NAMA_NAHWU}</small><b>${N.nama}</b><small>${N.ket}</small></span>${ik('lanjut', 20)}</a>
    ${[[1, 'Bulan 1'], [2, 'Bulan 2'], [3, 'Bulan 3'], [4, 'Bulan 4 sampai 6']].map(([m, j]) => `<section class="rak"><h2>${j}</h2><ul>${KEGIATAN.filter(t => m === 4 ? t.bulan >= 4 : t.bulan === m).map(t => barisTopik({ ...t, fokus: 'kampus' })).join('')}</ul></section>`).join('')}
    <section class="rak"><h2>Latihan telinga</h2><ul><li><a class="baris-ke" href="#pengumuman-kampus">${gambar('pengumuman')}<span class="nama"><b>Pengumuman dosen dan kampus</b><small>Ruang, jadwal ujian, dan tugas</small></span>${ik('lanjut', 20)}</a></li></ul></section>
    <section class="rak"><h2>Menuju kuliah</h2><ul><li><a class="baris-ke" href="#nahwu-hamzah">${gambar('tes')}<span class="nama"><b>Ujian Hamzah</b><small>Ujian resmi bahasa Arab dari Arab Saudi, dan cara menyiapkannya</small></span>${ik('lanjut', 20)}</a></li></ul></section>
    <section><h2>Sembilan kampus tujuan</h2><p>Ringkasan program bahasanya. Syarat dan jadwal bisa berubah, jadi baca lagi di situs resminya.</p><ul class="kampus-daftar">${KAMPUS.map(k => `<li><a href="${k.url}" target="_blank" rel="noopener"><b>${k.nama}</b><small>${k.program}</small>${ik('buka', 18)}</a></li>`).join('')}</ul></section></main>`;
  pasangAksi({});
}
export function layarTopik(id) {
  const t = cariTopik(id); if (!t) return layarPercakapan();
  app.innerHTML = `<header class="panggung f-${t.fokus}"><div class="wadah">${kepala(t.nama, { balik: rumah(t.fokus) })}<p class="capaian">Sesudah ini Anda bisa ${t.bisa}.</p></div></header>
  <main class="wadah tumpuk">${t.dialog.map(d => { const n = nilaiDialog(d.id); return `<section class="pilih-dialog"><h2>${d.judul}</h2><p>${d.tempat}</p>${asalSuara(d)}<div class="aksi"><a class="btn ${S.dialog[d.id]?.lihat ? 'kedua' : ''}" href="#dialog-${d.id}">Pelajari</a><a class="btn ${S.dialog[d.id]?.lihat ? '' : 'kedua'}" href="#praktik-${d.id}">Praktik</a></div>${n ? `<p class="hasil-dialog">${bilahNilai(n)}<span>Hasil terbaik ${Math.round(n * 100)}%</span></p>` : ''}</section>`; }).join('')}
    ${t.catatan ? `<p class="tips">${t.catatan}</p>` : ''}</main>`;
  pasangAksi({});
}

/* ---------- pelajari: dengar tiap baris ---------- */
// x: percakapan dari modul lain (kursus.js) membawa alamat kembali, tombol, dan cara menyimpan hasilnya sendiri
export function layarDialog(id, x = cariDialog(id)) {
  if (!x) return layarPercakapan();
  const { t, d } = x, balik = x.balik || (t.dialog.length > 1 ? '#topik-' + t.id : rumah(t.fokus)); let main = -1, semua = false;
  if (x.sebelum) x.sebelum(); else { (S.dialog[id] = S.dialog[id] || {}).lihat = 1; simpan(); } siapkanDialog(d);
  app.innerHTML = `<header class="panggung f-${t.fokus}"><div class="wadah"><div class="kepala">${kepala(d.judul, { balik })}</div><p class="capaian">${d.tempat}</p><div class="kendali"><button type="button" class="putar" data-aksi="putar" aria-label="Putar suara">${ik('putar', 28)}</button><div class="tengah"><span class="kata-putar">Dengar semua</span></div><button type="button" class="laju" data-aksi="laju">${String(S.set.laju).replace('.', ',')}×</button></div><div class="galat" role="alert" hidden></div></div></header>
  <main class="wadah tumpuk"><div class="ruas" role="group" aria-label="Yang ditampilkan">${[['suara', 'Suara saja'], ['baca', 'Bacaan'], ['arti', 'Bacaan dan arti']].map(([k, n]) => `<button type="button" data-aksi="lihat" data-k="${k}">${n}</button>`).join('')}</div>${sakelarKata()}${asalSuara(d)}
    <ol class="obrolan">${d.baris.map((b, i) => `<li class="${b.siapa === 'J' ? 'saya' : ''}"><button type="button" class="gelembung" data-aksi="baris" data-i="${i}"><span class="siapa">${b.siapa === 'J' ? 'Anda' : d.lawan[b.siapa]}</span>${arab(b.ar)}<span class="latin">${b.latin}</span><span class="maksud">${b.arti}</span>${ombak(16, i + 2)}</button></li>`).join('')}</ol>
    <div><a class="btn lebar" href="${x.tombol?.ke || '#praktik-' + id}">${x.tombol?.t || 'Praktik sekarang'}</a>${x.kedua ? `<a class="btn kedua lebar" href="${x.kedua.ke}">${x.kedua.t}</a>` : ''}</div>${t.catatan ? `<p class="tips">${t.catatan}</p>` : ''}</main>`;
  const obrolan = $('.obrolan'), lihat = k => { S.set.lihat = k; simpan(); obrolan.dataset.lihat = k; $('.per-kata').hidden = k !== 'arti'; $$('.ruas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
  const bunyi = i => { main = i; bunyikan(d, d.baris[i], () => { if (semua && i + 1 < d.baris.length) setTimeout(() => { if (semua && main === i) bunyi(i + 1); }, 420); else semua = false; }); setTimeout(() => { $$('.gelembung').forEach((g, k) => g.classList.toggle('berbunyi', k === i)); if (semua) $$('.gelembung')[i]?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 0); };
  pasangAksi({ laju: gantiLaju, putar() { if (sedangMain() || semua) { semua = false; berhenti(); } else { semua = true; bunyi(0); } }, baris(el) { semua = false; bunyi(+el.dataset.i); }, lihat: el => lihat(el.dataset.k) });
  lihat(S.set.lihat || 'arti');
}

/* ---------- praktik: dengar lawan bicara, lalu jawab ---------- */
export function layarPraktik(id, x = cariDialog(id)) {
  if (!x) return layarPercakapan();
  const { t, d } = x, balik = x.balik || (t.dialog.length > 1 ? '#topik-' + t.id : rumah(t.fokus)), N = d.baris.length; let ke = 0, betul = 0, lisan = 0, opsi = [], beres = false, coba = 0;
  // pilihan jawaban diambil dari gaya bahasa yang sama: fusha dengan fusha, logat dengan logat
  const segaya = z => !!z.santai === !!d.santai, luar = x.luar || SEMUA.filter(y => y.fokus === (d.santai ? 'percakapan' : t.fokus)).flatMap(y => y.dialog.filter(z => !z.santai).flatMap(z => z.baris)), dekat = x.dekat || t.dialog.filter(segaya).flatMap(z => z.baris);
  siapkanDialog(d);
  app.innerHTML = panggung(t.fokus, '', '<span class="kata-putar"></span>');
  const kini = () => d.baris[ke], maju = `<button type="button" class="btn lebar" data-aksi="lanjut">${'Lanjut'}</button>`;
  function pengecoh(b, sifat) { const h = []; for (const y of [...acak(dekat), ...acak(luar)]) if (h.length < 2 && (y.siapa === 'J') === (b.siapa === 'J') && y[sifat] !== b[sifat] && y.arti !== b.arti && !h.some(z => z[sifat] === y[sifat] || z.arti === y.arti)) h.push(y); return acak([b, ...h]); }
  function atas() { $('.kepala').innerHTML = kepala(d.judul, { balik, ke: `${ke + 1} dari ${N}`, langkah: ke, dari: N }); }
  const buka = b => `${arab(b.ar, { kelas: 'besar', tag: 'p' })}<p class="latin">${b.latin}</p>`;
  function tampil() {
    beres = false; coba = 0; atas(); const b = kini();
    if (b.siapa !== 'J') {
      $('.kendali').hidden = false; $('.kata-putar').textContent = `${d.lawan[b.siapa]} berbicara`; $('.pentas').innerHTML = ombak(26, ke + 4); opsi = pengecoh(b, 'arti');
      $('.isi').innerHTML = `${ke === 0 ? `<p class="soal-ke">${d.tempat}</p>` : ''}<h2>Apa maksudnya?</h2><div class="opsi">${opsi.map((o, i) => `<button type="button" data-aksi="maksud" data-x="${i}"><span>${o.arti}</span></button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
      bunyikan(d, b);
    } else giliran();
  }
  function giliran() {
    const b = kini(), lalu = d.baris[ke - 1]; berhenti(); $('.kendali').hidden = true; opsi = opsi.length && opsi.includes(b) ? opsi : pengecoh(b, 'ar');
    $('.pentas').innerHTML = `${lalu && lalu.siapa !== 'J' ? `<p class="lalu"><span>${d.lawan[lalu.siapa]}</span>${lalu.arti}</p>` : ke === 0 ? `<p class="lalu"><span>Tempat</span>${d.tempat}</p>` : ''}<p class="giliran"><span>Giliran Anda</span>${b.arti}</p>`;
    const pakaiMik = adaMikrofon() && S.set.jawab === 'lisan';
    $('.isi').innerHTML = `${adaMikrofon() ? `<div class="ruas" role="group" aria-label="Cara menjawab"><button type="button" data-aksi="cara" data-k="lisan" aria-pressed="${pakaiMik}">Jawab dengan suara</button><button type="button" data-aksi="cara" data-k="pilih" aria-pressed="${!pakaiMik}">Pilih jawaban</button></div>` : ''}
      ${pakaiMik ? `<div class="bicara"><button type="button" class="mik" data-aksi="mik" aria-label="Mulai bicara">${ik('mikrofon', 34)}</button><p class="dengar-teks" aria-live="polite">Ketuk, lalu ucapkan jawabannya dalam bahasa Arab.</p><button type="button" class="tautan" data-aksi="contoh">Dengar contohnya dulu</button></div>`
        : `<h2 class="kecil">Kalimat mana yang tepat?</h2><div class="opsi">${opsi.map((o, i) => `<button type="button" class="opsi-arab" data-aksi="pilih" data-x="${i}"><span lang="ar" dir="rtl" class="ar-biasa">${o.ar}</span><small>${o.latin}</small></button>`).join('')}</div>`}<div class="balasan" aria-live="polite"></div>`;
  }
  function selesaiBaris(tepat, pesan) {
    if (beres) return; beres = true; if (tepat) betul++; const b = kini(); if (!x.nilai && b.siapa !== 'J' && b.arti.length > 5) nilaiKotak(S.kalimat, `${id}:${ke}`, tepat); $$('.isi .bicara, .isi .ruas').forEach(e => e.remove());
    $('.kendali').hidden = false; $('.kata-putar').textContent = b.siapa === 'J' ? 'Dengar contoh jawaban' : 'Dengar lagi'; $('.pentas').innerHTML = buka(b);
    $('.balasan').innerHTML = `<p class="umpan ${tepat ? 'ya' : 'tidak'}">${pesan} <span>${b.arti}</span></p>${maju}`; scrollTo({ top: 0, behavior: 'smooth' });
    if (b.siapa === 'J' || !tepat) bunyikan(d, b);
  }
  function akhir() {
    berhenti(); stopMikrofon(); const n = betul / N; if (x.nilai) x.nilai(n); else { const r = S.dialog[id] = S.dialog[id] || {}; r.n = Math.max(r.n || 0, n); r.t = tanggal(); if (lisan) r.lisan = (r.lisan || 0) + lisan; simpan(); }
    const pohon = tuntas(t.waktu || t.fokus), lulus = n >= LULUS, b = x.nilai ? null : berikutDialog(t.fokus);
    app.innerHTML = layarUsai({ fokus: t.fokus, judul: d.judul, balik, pohon, besar: lulus ? x.besar || `Anda bisa ${t.bisa}` : `${betul} dari ${N} giliran sudah tepat`, teks: lulus ? `${betul} dari ${N} giliran tepat${lisan ? `, ${lisan} di antaranya dengan suara Anda` : ''}.` : 'Dengarkan lagi dialognya, lalu ulangi. Setiap putaran akan terasa lebih mudah.', tombol: lulus ? [...(x.tombol || (b ? [{ t: `${b.t.nama}: ${b.d.judul}`, ke: b.ke }] : [])), { t: 'Ulangi', aksi: 'lagi' }] : [{ t: 'Ulangi praktik', aksi: 'lagi' }, { t: 'Pelajari lagi', ke: x.pelajari || `#dialog-${id}` }] });
    pasangAksi({ lagi: () => layarPraktik(id, x) }); scrollTo(0, 0);
  }
  pasangAksi({
    laju: gantiLaju, putar() { sedangMain() ? berhenti() : bunyikan(d, kini()); },
    maksud(el) { if (beres) return; const i = +el.dataset.x, tepat = opsi[i] === kini(); tandaiOpsi(opsi.indexOf(kini()), i); selesaiBaris(tepat, tepat ? pujian() : 'Belum tepat.'); },
    pilih(el) { if (beres) return; const i = +el.dataset.x, tepat = opsi[i] === kini(); tandaiOpsi(opsi.indexOf(kini()), i); selesaiBaris(tepat, tepat ? pujian() : 'Belum tepat.'); },
    cara(el) { stopMikrofon(); S.set.jawab = el.dataset.k; simpan(); if (!beres) giliran(); }, contoh() { bunyikan(d, kini()); },
    mik(el) {
      if (beres) return; const teks = $('.dengar-teks'); if (el.classList.contains('hidup')) { stopMikrofon(); el.classList.remove('hidup'); teks.textContent = 'Ketuk, lalu ucapkan jawabannya dalam bahasa Arab.'; return; }
      el.classList.add('hidup'); teks.textContent = 'Mendengarkan...';
      dengarkan({ sementara: s => { teks.innerHTML = `<span lang="ar" dir="rtl" class="ar-biasa">${esc(s)}</span>`; }, gagal: p => { el.classList.remove('hidup'); teks.textContent = p; },
        selesai: h => { el.classList.remove('hidup'); const r = periksaLisan(kini().ar, h); if (r.lulus) { lisan++; return selesaiBaris(true, `Terdengar jelas: <bdi lang="ar">${esc(r.teks)}</bdi>.`); }
          coba++; teks.innerHTML = `Terdengar: <bdi lang="ar" class="ar-biasa">${esc(r.teks || h[0])}</bdi><br>Baru ${r.kena} dari ${r.dari} kata kunci. ${coba < 2 ? 'Coba sekali lagi.' : ''}`; if (coba >= 2 && !$('[data-aksi=menyerah]')) $('.bicara').insertAdjacentHTML('beforeend', '<button type="button" class="btn kedua" data-aksi="menyerah">Lihat jawabannya</button>'); } });
    },
    menyerah() { stopMikrofon(); selesaiBaris(false, 'Ini jawabannya. Tirukan sekali.'); },
    lanjut() { opsi = []; ke++; ke < N ? (tampil(), scrollTo(0, 0)) : akhir(); }
  });
  tampil();
}

/* ---------- pengumuman ---------- */
export function layarPengumuman(f) {
  const isi = f === 'kampus' ? PENGUMUMAN_KAMPUS : PENGUMUMAN, balik = rumah(f), suara = f === 'kampus' ? 'm' : 'u';
  for (const p of isi) siapkanUcapan(p.ar, suara)?.catch(() => {});
  rangkaian({ fokus: f, judul: f === 'kampus' ? 'Pengumuman kampus' : 'Pengumuman', balik, petunjuk: KET_SUARA, soal: acak(isi).map(p => ({ bunyi: () => ucapkan(p.ar, { suara }), tanya: p.tanya, opsi: p.opsi, benar: p.opsi[0], arab: p.ar, arti: p.arti })),
    usai: ({ betul, dari }) => { const r = S.dengar[f] = S.dengar[f] || {}; r.n = Math.max(r.n || 0, betul / dari); simpan(); return { besar: `${betul} dari ${dari} pengumuman tertangkap`, teks: betul === dari ? 'Coba lagi dengan kecepatan 1,25×.' : 'Ulangi sampai semuanya tertangkap tanpa melihat teks.', tombol: [{ t: 'Ulangi', aksi: 'lagi' }, { t: 'Kembali', ke: balik }] }; } });
}
