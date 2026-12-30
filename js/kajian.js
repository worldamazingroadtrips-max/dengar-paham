// Fokus 3: mengenali ungkapan kajian, menangkap jadwal, membuat pertanyaan, lalu menyimak kajian asli
import { gambar } from './gambar.js';
import { app, $, $$, S, simpan, ik, acak, esc, kepala, pujian, tuntas, pasangAksi, nilaiKotak, waktunyaUlang, tanggal } from './alat.js';
import { KELOMPOK, JADWAL, TANYA, VIDEO, GURU } from '../data/kajian.js';
import { ucapkan, siapkanUcapan, berhenti, sedangMain, putarPenggal, semuaKata, adaMikrofon, dengarkan, stopMikrofon, periksaLisan } from './suara.js';
import { kepalaFokus, panggung, gantiLaju, layarUsai, rangkaian, bilahNilai, labelBuatan, KET_SUARA } from './bingkai.js';
import { bukaVideo } from './quran.js';
import { arab, sakelarKata } from './perkata.js';

const kelompok = id => KELOMPOK.find(k => k.id === id), kode = (k, i) => `${k.id}:${i}`;
export const kenalKelompok = k => k.isi.filter((_, i) => (S.ungkapan[kode(k, i)]?.k || 0) > 0).length;
export const kenalUngkapan = (sampai = 9) => KELOMPOK.filter(k => k.bulan <= sampai).reduce((j, k) => j + kenalKelompok(k), 0);
export const jumlahUngkapan = (sampai = 9) => KELOMPOK.filter(k => k.bulan <= sampai).reduce((j, k) => j + k.isi.length, 0);
export function berikutKajian() {
  const k = KELOMPOK.find(x => kenalKelompok(x) < x.isi.length * .8);
  if (k && k.bulan > 1 && !S.dengar.kajian) return { nama: 'Jadwal dan pengumuman', ke: '#jadwal' };
  if (k && k.bulan > 1 && !Object.keys(S.video).length) return { nama: `Menyimak: ${VIDEO[0].judul}`, ke: `#video-${VIDEO[0].id}` };
  return k ? { nama: `Ungkapan ${k.nama.toLowerCase()}`, ke: `#ungkapan-${k.id}` } : { nama: `Menyimak: ${(VIDEO.find(v => !S.video[v.id]) || VIDEO[0]).judul}`, ke: `#video-${(VIDEO.find(v => !S.video[v.id]) || VIDEO[0]).id}` };
}
// Basmalah dan hamdalah adalah ayat Al-Fatihah, jadi dibacakan qari. Yang lain memakai suara buatan komputer.
export const bunyiUngkapan = u => u.qari ? () => putarPenggal(S.set.qari, 1, u.qari, semuaKata(1, u.qari)) : () => ucapkan(u.ar, { suara: 'k' });
export const siapkanUngkapan = isi => { for (const u of isi) if (!u.qari) siapkanUcapan(u.ar, 'k')?.catch(() => {}); };

export function layarKajian() {
  const n = kenalUngkapan(), total = jumlahUngkapan(), b = berikutKajian();
  app.innerHTML = `${kepalaFokus('kajian', 'Kajian', 'Dari ungkapan yang selalu berulang, sampai menyimak halaqah.')}
  <main class="wadah tumpuk"><p class="kabar"><b>${n}</b> dari ${total} ungkapan kajian sudah Anda kenali.</p>${bilahNilai(n / total)}<div class="aksi"><a class="btn" href="${b.ke}">${b.nama}</a></div>
    ${[1, 2, 3].map(m => `<section class="rak"><h2>Bulan ${m}</h2><ul>${KELOMPOK.filter(k => k.bulan === m).map(k => { const c = kenalKelompok(k); return `<li><a href="#ungkapan-${k.id}">${gambar(k.id)}<span class="nama"><b>${k.nama}</b><small>${c ? `${c} dari ${k.isi.length} sudah dikenali` : k.guna}</small></span>${c ? bilahNilai(c / k.isi.length, 'pendek') : ik('lanjut', 20)}</a></li>`; }).join('')}
      ${m === 1 ? `<li><a class="baris-ke" href="#jadwal">${gambar('jadwal')}<span class="nama"><b>Jadwal dan pengumuman</b><small>Tangkap hari, waktu, dan halaman</small></span>${ik('lanjut', 20)}</a></li>` : m === 2 ? `<li><a class="baris-ke" href="#tanya">${gambar('tanya')}<span class="nama"><b>Membuat pertanyaan</b><small>Susun kalimatnya, lalu ucapkan</small></span>${ik('lanjut', 20)}</a></li><li><a class="baris-ke" href="#nahwu">${gambar('nahwu', 'nahwu')}<span class="nama"><b>Nahwu dasar</b><small>Supaya kalimat syaikh terurai, bukan hanya katanya</small></span>${ik('lanjut', 20)}</a></li><li><a class="baris-ke" href="#hadits">${gambar('hadits', 'hadits')}<span class="nama"><b>Al-Hadits</b><small>Hadis al-Arba'in an-Nawawiyyah, dengan bacaan per penggal</small></span>${ik('lanjut', 20)}</a></li>` : ''}</ul></section>`).join('')}
    <section class="rak"><h2>Menyimak kajian asli</h2><p>Rekaman dari kanal resmi televisi Saudi, direkam di Masjid Nabawi.</p><ul>${VIDEO.map(v => `<li><a href="#video-${v.id}">${gambar('video')}<span class="nama"><b>${v.judul}</b><small>${v.guru}, ${v.menit} menit</small><em>${S.video[v.id] ? `Sudah disimak, ${S.video[v.id].n} ungkapan tertangkap` : v.untuk}</em></span>${ik('lanjut', 20)}</a></li>`).join('')}<li><a href="#salat">${gambar('salat')}<span class="nama"><b>Siaran langsung Masjid Nabawi</b><small>24 jam, termasuk salat dan sebagian halaqah</small></span>${ik('lanjut', 20)}</a></li></ul></section>
    <section><h2>Situs para syaikh</h2><p>Untuk pelajaran lengkap. Pertanyaan hukum tanyakan kepada ustadz, bukan kepada aplikasi ini.</p><ul class="kampus-daftar">${GURU.map(g => g.url ? `<li><a href="${g.url}" target="_blank" rel="noopener"><b>${g.nama}</b><small>${g.ket}</small>${ik('buka', 18)}</a></li>` : `<li><div><b>${g.nama}</b><small>${g.ket}</small></div></li>`).join('')}</ul></section></main>`;
  pasangAksi({});
}

/* ---------- satu kelompok ungkapan ---------- */
export function layarUngkapan(id) {
  const k = kelompok(id); if (!k) return layarKajian(); const c = kenalKelompok(k);
  app.innerHTML = `<header class="panggung f-kajian"><div class="wadah"><div class="kepala">${kepala(`Ungkapan ${k.nama.toLowerCase()}`, { balik: '#kajian', ke: `${c} dari ${k.isi.length}` })}</div><p class="capaian">${k.guna}</p><div class="aksi"><button type="button" class="btn" data-aksi="uji">Uji dengan mendengar</button></div><div class="galat" role="alert" hidden></div></div></header>
  <main class="wadah tumpuk">${sakelarKata()}${labelBuatan}<ol class="ungkapan">${k.isi.map((u, i) => `<li class="${(S.ungkapan[kode(k, i)]?.k || 0) > 0 ? 'kenal' : ''}"><button type="button" data-aksi="dengar" data-i="${i}">${arab(u.ar)}<span class="latin">${u.latin}</span><span class="maksud">${u.arti}</span>${ik('suara', 20)}</button></li>`).join('')}</ol><p class="ingat">${k.isi.some(u => u.qari) ? 'Basmalah dan hamdalah dibacakan qari, karena keduanya ayat Al-Fatihah. ' : ''}Arti ungkapan belum diperiksa ustadz.</p></main>`;
  pasangAksi({ dengar(el) { bunyiUngkapan(k.isi[el.dataset.i])(); setTimeout(() => el.classList.add('berbunyi'), 0); }, uji: () => ujiUngkapan(k) }); siapkanUngkapan(k.isi);
}
export const cariUngkapan = id => { const [k, i] = id.split(':'); return kelompok(k)?.isi[+i]; };
export function soalUngkapan(k, i) {
  const u = k.isi[i], lain = acak([...k.isi, ...KELOMPOK.filter(x => x.bulan <= k.bulan).flatMap(x => x.isi)]).filter((x, j, a) => x.arti !== u.arti && a.findIndex(y => y.arti === x.arti) === j).slice(0, 2);
  return { bunyi: bunyiUngkapan(u), tanya: 'Apa artinya?', opsi: [u.arti, ...lain.map(x => x.arti)], benar: u.arti, arab: u.ar, latin: u.latin, id: kode(k, i), fokus: 'kajian' };
}
function ujiUngkapan(k) {
  const nilai = i => { const r = S.ungkapan[kode(k, i)]; return !r ? 1 : waktunyaUlang(r) ? 0 : 3 + r.k; };
  const pilih = acak(k.isi.map((_, i) => i)).sort((a, b) => nilai(a) - nilai(b)).slice(0, 8);
  rangkaian({ fokus: 'kajian', judul: `Ungkapan ${k.nama.toLowerCase()}`, balik: `#ungkapan-${k.id}`, soal: acak(pilih).map(i => soalUngkapan(k, i)), nilai: (s, t) => nilaiKotak(S.ungkapan, s.id, t),
    usai: ({ betul, dari }) => { const c = kenalKelompok(k); return { besar: `${betul} dari ${dari} ungkapan tepat`, teks: `Anda sudah mengenali ${c} dari ${k.isi.length} ungkapan ${k.nama.toLowerCase()}.`, tombol: c < k.isi.length ? [{ t: 'Delapan ungkapan lagi', aksi: 'terus' }, { t: 'Kembali', ke: '#kajian' }] : [{ t: 'Lanjut', ke: berikutKajian().ke }, { t: 'Kembali', ke: '#kajian' }], aksi: { terus: () => ujiUngkapan(k) } }; } });
}

export function layarJadwal() {
  for (const p of JADWAL) siapkanUcapan(p.ar, 'k')?.catch(() => {});
  rangkaian({ fokus: 'kajian', judul: 'Jadwal dan pengumuman', balik: '#kajian', petunjuk: KET_SUARA, soal: acak(JADWAL).map(p => ({ bunyi: () => ucapkan(p.ar, { suara: 'k' }), tanya: p.tanya, opsi: p.opsi, benar: p.opsi[0], arab: p.ar, arti: p.arti })),
    usai: ({ betul, dari }) => { const r = S.dengar.kajian = S.dengar.kajian || {}; r.n = Math.max(r.n || 0, betul / dari); simpan(); return { besar: `${betul} dari ${dari} pengumuman tertangkap`, teks: 'Kalimat seperti ini terdengar di hampir setiap halaqah.', tombol: [{ t: 'Ulangi', aksi: 'lagi' }, { t: 'Kembali', ke: '#kajian' }] }; } });
}

/* ---------- membuat pertanyaan: susun kata, lalu ucapkan ---------- */
export function layarTanya() {
  const antre = acak(TANYA).slice(0, 5); for (const q of antre) siapkanUcapan(q.kata.join(' '))?.catch(() => {});
  let ke = 0, susun = [], kartu = [], beres = false, betul = 0;
  app.innerHTML = panggung('kajian', '', '<span class="kata-putar">Dengar kalimatnya</span>');
  function tampil() {
    const q = antre[ke]; susun = []; beres = false; do kartu = acak(q.kata.map((w, i) => ({ w, i }))); while (kartu.every((x, i) => x.i === i));
    $('.kepala').innerHTML = kepala('Membuat pertanyaan', { balik: '#kajian', ke: `${ke + 1} dari ${antre.length}`, langkah: ke, dari: antre.length }); $('.kendali').hidden = true; gambar();
  }
  function gambar() {
    const q = antre[ke];
    $('.pentas').innerHTML = `<p class="giliran"><span>Tanyakan kepada syaikh</span>${q.arti}</p><div class="susunan" lang="ar" dir="rtl">${q.kata.map((_, i) => susun[i] ? `<button type="button" data-aksi="lepas" data-i="${i}">${susun[i].w}</button>` : '<i></i>').join('')}</div>`;
    $('.isi').innerHTML = `<h2>Ketuk kata sesuai urutannya</h2><p>Mulai dari kanan. Ketuk kata di atas untuk mengembalikannya.</p><div class="kartu-kata" lang="ar" dir="rtl">${kartu.map((x, i) => `<button type="button" data-aksi="ambil" data-i="${i}" ${susun.includes(x) ? 'disabled' : ''}>${x.w}</button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
  }
  function cek() {
    const q = antre[ke], tepat = susun.every((x, i) => x.w === q.kata[i]);
    if (!tepat) { $('.balasan').innerHTML = '<p class="umpan tidak">Urutannya belum tepat. Kembalikan kata yang salah, lalu coba lagi.</p>'; $$('.susunan button').forEach((b, i) => b.classList.toggle('salah', susun[i].w !== q.kata[i])); return; }
    beres = true; betul++; $('.kendali').hidden = false; const kalimat = q.kata.join(' ');
    $('.pentas').innerHTML = `${arab(kalimat, { kelas: 'besar', tag: 'p' })}<p class="latin">${q.latin}</p>`;
    $('.isi').innerHTML = `<p class="umpan ya">${pujian()} <span>${q.arti}</span></p>${adaMikrofon() ? `<div class="bicara"><button type="button" class="mik" data-aksi="mik" aria-label="Mulai bicara">${ik('mikrofon', 34)}</button><p class="dengar-teks" aria-live="polite">Sekarang ucapkan dengan suara Anda.</p></div>` : '<p>Sekarang ucapkan tiga kali dengan suara Anda.</p>'}<button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < antre.length ? 'Pertanyaan berikutnya' : 'Selesai'}</button>${labelBuatan}`;
    ucapkan(kalimat);
  }
  pasangAksi({
    laju: gantiLaju, putar() { sedangMain() ? berhenti() : ucapkan(antre[ke].kata.join(' ')); },
    ambil(el) { if (beres) return; const i = antre[ke].kata.findIndex((_, j) => !susun[j]); susun[i] = kartu[el.dataset.i]; gambar(); if (susun.filter(Boolean).length === antre[ke].kata.length) cek(); },
    lepas(el) { if (beres) return; delete susun[el.dataset.i]; gambar(); },
    mik(el) { const t = $('.dengar-teks'); if (el.classList.contains('hidup')) { stopMikrofon(); el.classList.remove('hidup'); return; } el.classList.add('hidup'); t.textContent = 'Mendengarkan...'; dengarkan({ gagal: p => { el.classList.remove('hidup'); t.textContent = p; }, selesai: h => { el.classList.remove('hidup'); const r = periksaLisan(antre[ke].kata.join(' '), h); t.innerHTML = r.lulus ? `Terdengar jelas: <bdi lang="ar" class="ar-biasa">${esc(r.teks)}</bdi>` : `Terdengar: <bdi lang="ar" class="ar-biasa">${esc(h[0])}</bdi>. Dengar contohnya, lalu coba lagi.`; } }); },
    lanjut() { stopMikrofon(); ke++; if (ke < antre.length) { tampil(); scrollTo(0, 0); } else { berhenti(); const r = S.dengar.tanya = S.dengar.tanya || {}; r.n = (r.n || 0) + betul; simpan(); app.innerHTML = layarUsai({ fokus: 'kajian', judul: 'Membuat pertanyaan', balik: '#kajian', pohon: tuntas('kajian'), besar: `${betul} pertanyaan sudah Anda susun dan ucapkan`, teks: 'Di halaqah, pertanyaan biasanya ditulis di kertas. Awali dengan aḥsanallaahu ilaikum.', tombol: [{ t: 'Lima pertanyaan lagi', ke: '#tanya' }, { t: 'Kembali', ke: '#kajian' }] }); pasangAksi({}); scrollTo(0, 0); } }
  });
  tampil();
}

/* ---------- menyimak kajian asli sambil menandai ungkapan ---------- */
export function layarVideo(id) {
  const v = VIDEO.find(x => x.id === id); if (!v) return layarKajian(); const lama = S.video[id] || {}, hitung = {};
  const kenal = KELOMPOK.flatMap(k => k.isi.map((u, i) => ({ u, n: S.ungkapan[kode(k, i)]?.k || 0 }))).filter(x => x.u.ar.length < 22), chip = [...acak(kenal.filter(x => x.n > 0)).slice(0, 9), ...acak(kenal.filter(x => !x.n)).slice(0, 12)].slice(0, 12);
  app.innerHTML = `<header class="panggung f-kajian"><div class="wadah">${kepala(v.judul, { balik: '#kajian' })}<p class="capaian">${v.guru}, sekitar ${v.menit} menit. Mulai dari tiga menit pertama saja.</p></div></header>
  <main class="wadah tumpuk"><button type="button" class="layar-video" data-aksi="video" data-src="${id}?rel=0&hl=ar">${ik('putar', 40)}<span>Putar dari YouTube</span></button>
    <section><h2>Ketuk setiap kali ungkapan ini terdengar</h2><div class="tangkap">${chip.map((x, i) => `<button type="button" data-aksi="tangkap" data-i="${i}"><span class="ar-biasa" lang="ar" dir="rtl">${x.u.ar}</span><small>${x.u.arti}</small><b hidden>0</b></button>`).join('')}</div></section>
    <section><h2>Sesudah menyimak</h2><label class="tulis">Topiknya tentang apa?<textarea id="topik" rows="2" maxlength="400">${esc(lama.topik || '')}</textarea></label><label class="tulis">Tiga hal yang Anda tangkap<textarea id="tiga" rows="3" maxlength="800">${esc(lama.tiga || '')}</textarea></label><button type="button" class="btn lebar" data-aksi="usai">Simpan dan selesai</button><p class="ingat">Catatan ini hanya tersimpan di HP Anda. Cocokkan dengan teman atau ustadz.</p></section></main>`;
  pasangAksi({ video: bukaVideo, tangkap(el) { const i = el.dataset.i; hitung[i] = (hitung[i] || 0) + 1; const b = $('b', el); b.hidden = false; b.textContent = hitung[i]; el.classList.add('kena'); },
    usai() { const n = Object.keys(hitung).length; S.video[id] = { n: Math.max(lama.n || 0, n), topik: $('#topik').value.trim(), tiga: $('#tiga').value.trim(), t: tanggal() }; simpan(); app.innerHTML = layarUsai({ fokus: 'kajian', judul: v.judul, balik: '#kajian', pohon: tuntas('kajian'), besar: n ? `${n} ungkapan tertangkap` : 'Catatan Anda tersimpan', teks: 'Simak video yang sama lagi besok. Yang tertangkap biasanya bertambah.', tombol: [{ t: 'Kembali ke kajian', ke: '#kajian' }] }); pasangAksi({}); scrollTo(0, 0); } });
}
