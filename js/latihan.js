// Dipakai bersama oleh Saudi Arabic Basic Course dan Nahwu dasar: pemutar contoh, dan soal dengar, pilih, lengkapi, susun, dan tanya
import { app, $, $$, S, ik, acak, kepala, tandaiOpsi, pujian, tuntas, pasangAksi } from './alat.js';
import { ucapkan, siapkanUcapan, berhenti, sedangMain, bisaUcap } from './suara.js';
import { panggung, gantiLaju, layarUsai, ombak } from './bingkai.js';
import { arab } from './perkata.js';

export const polos = t => t.replace(/[\u064B-\u0652\u0670]/g, '');
export const ar = (t, k = 'ar-biasa') => `<span class="${k}" lang="ar" dir="rtl">${t}</span>`;
export const penggung = (f, judul, balik, teksPutar, sub = '', ke = '') => `<header class="panggung f-${f}"><div class="wadah"><div class="kepala">${kepala(judul, { balik, ke })}</div>${sub ? `<p class="capaian">${sub}</p>` : ''}<div class="kendali"><button type="button" class="putar" data-aksi="putar" aria-label="Putar suara">${ik('putar', 28)}</button><div class="tengah"><span class="kata-putar">${teksPutar}</span></div><button type="button" class="laju" data-aksi="laju" aria-label="Kecepatan suara">${String(S.set.laju).replace('.', ',')}×</button></div><div class="galat" role="alert" hidden></div></div></header>`;

// kepala halaman langsung tampil, isinya menyusul sesudah berkasnya terbaca
export async function denganIsi(f, judul, balik, janji, lukis) {
  const alamat = location.hash;
  app.innerHTML = `<header class="panggung f-${f}"><div class="wadah"><div class="kepala">${kepala(judul, { balik })}</div></div></header><main class="wadah tumpuk"><p class="ingat">Membuka halaman...</p></main>`; pasangAksi({});
  try { const x = await janji; if (location.hash === alamat) { const fokus = document.activeElement?.tagName === 'H1'; lukis(x); if (fokus) $('h1')?.focus({ preventScroll: true }); } }
  catch (e) { console.error(e); if (location.hash !== alamat) return; $('main').innerHTML = '<p>Halaman ini belum bisa dibuka. Periksa internet, lalu coba lagi.</p><div class="aksi"><button type="button" class="btn" data-aksi="ulang">Coba lagi</button></div>'; pasangAksi({ ulang: () => dispatchEvent(new HashChangeEvent('hashchange')) }); }
}
// berkas isi diambil sekali. Kalau gagal, percobaan berikutnya memakai alamat yang sedikit berbeda supaya tidak terjebak simpanan yang rusak.
const siap = {};
export const berkas = nama => siap[nama] = siap[nama] || import(`../data/${nama}.js`).catch(() => import(`../data/${nama}.js?u=${Date.now()}`)).catch(e => { delete siap[nama]; throw e; });

/* ---------- memutar contoh. Satu bunyi = [teks, kode suara, 1 bila berkasnya di suara/kursus/] ---------- */
export const siapkan = (daftar, n = 12) => { (async () => { for (const [t, s, k] of daftar.slice(0, n)) try { await siapkanUcapan(t, s, !!k); } catch { return; } })(); };
// daftar bunyi pada satu halaman: ketuk satu, atau dengar semuanya berurutan. Tombolnya punya data-b = nomor urut.
export function pemutar(daftar) {
  let main = -1, semua = false;
  const nyalakan = i => setTimeout(() => { if (main !== i) return; $$('[data-b]').forEach(e => e.classList.toggle('berbunyi', +e.dataset.b === i)); if (semua) $(`[data-b="${i}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 0);
  const satu = i => { main = i; const [t, s, k] = daftar[i]; ucapkan(t, { suara: s, kursus: !!k, selesai: () => { if (semua && i + 1 < daftar.length) setTimeout(() => { if (semua && main === i) satu(i + 1); }, 450); else semua = false; } }); nyalakan(i); };
  siapkan(daftar);
  return { laju: gantiLaju, bunyi(el) { semua = false; satu(+el.dataset.b); }, putar() { if (semua || sedangMain()) { semua = false; berhenti(); } else { semua = true; satu(0); } }, hentikan() { semua = false; } };
}

/* ---------- menyusun soal ---------- */
// kartu susun kata: awalan yang tertulis sebagai dua kata ("fi al-...") tetap satu kartu, bacaan Latin ikut bila jumlahnya cocok
export function kepingKalimat(a, latin) {
  const A = a.split(' ').filter(t => /[\u0621-\u064A]/.test(t)).map(t => t.replace(/[.،؟?!؛:«»"()…]+/g, '')), K = []; let w = '';
  for (const t of latin.split(' ')) { const b = t.replace(/^["(]+|[.,?!:;")…]+$/g, ''); if (!/[a-z]/i.test(b)) continue; if (/^(w|wu|u|wa)$/.test(b)) { w = b + ' '; continue; } K.push(w + b); w = ''; }
  const dua = t => /(^| )(fi[a-z]*|raḥ)-/.test(t) || /‘abdallah$/.test(t) ? 2 : 1;
  if (K.reduce((j, t) => j + dua(t), 0) !== A.length) return A.map(t => ({ a: t, l: '' }));
  let i = 0; return K.map(t => { const n = dua(t), x = A.slice(i, i + n).join(' '); i += n; return { a: x, l: t }; });
}
export const beda = (x, daftar, n, sama) => { const h = []; for (const y of acak(daftar)) { if (h.length === n) break; if (y.arti !== x.arti && y.ar !== x.ar && !h.some(z => z.arti === y.arti || z.ar === y.ar) && (!sama || sama(y))) h.push(y); } return h; };

/* ---------- satu putaran soal ---------- */
// dengar (pilih arti), pilih (kalimat Arab), isi (lengkapi kalimat), susun (urutkan kata), pasangan (dua bunyi mirip), tanya (pertanyaan teks, boleh dengan kalimat Arab)
// fokus: warna halaman; hitung: porsi harian yang bertambah; kursus: 1 bila suaranya di suara/kursus/
export function ujian(o) {
  const { fokus, hitung, kursus = 0, judul, balik, soal, usai, buat } = o;
  let ke = 0, q = null, betul = 0, beres = false, susun = [], kartu = [], salah = false;
  const ada = () => q.ar && bisaUcap(q.ar, q.s, !!(q.kursus ?? kursus)), suara = () => { if (ada()) ucapkan(q.ar, { suara: q.s, kursus: !!(q.kursus ?? kursus) }); };
  siapkan(soal.filter(x => x.ar).map(x => [x.ar, x.s, x.kursus ?? kursus]), 15);
  app.innerHTML = panggung(fokus, '', '<span class="kata-putar"></span>');
  const putar = teks => { if (teks && !ada()) teks = ''; $('.kendali').hidden = !teks; $('.kata-putar').textContent = teks || ''; };
  const pilihan = (isi, kelas = '') => `<div class="opsi">${isi.map((x, i) => `<button type="button" class="${kelas}" data-aksi="jawab" data-x="${i}">${x}</button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
  const giliran = (label, teks) => `<p class="giliran"><span>${label}</span>${teks}</p>`, besar = (t, arti) => arab(t, { kelas: `besar${polos(t).length > 34 ? ' panjang' : ''}`, tag: 'p', arti });
  const opsiArab = () => pilihan(q.acak.map(x => `${ar(x.ar)}<small>${x.latin}</small>`), 'opsi-arab');
  function tampil() {
    q = soal[ke]; beres = false; salah = false; susun = [];
    $('.kepala').innerHTML = kepala(judul, { balik, ke: `${ke + 1} dari ${soal.length}`, langkah: ke, dari: soal.length });
    if (q.jenis === 'susun') { do kartu = acak(q.keping.map((k, i) => ({ ...k, i }))); while (kartu.every((k, i) => k.i === i)); berhenti(); putar(''); return gambarSusun(); }
    q.acak = acak(q.opsi);
    if (q.jenis === 'dengar') { putar('Dengar lagi'); $('.pentas').innerHTML = ombak(26, ke + 3); $('.isi').innerHTML = `<h2>${q.tanya}</h2>${pilihan(q.acak.map(x => `<span>${x}</span>`))}`; suara(); }
    else if (q.jenis === 'pasangan') { putar('Dengar lagi'); $('.pentas').innerHTML = ombak(26, ke + 3); $('.isi').innerHTML = `<h2>Mana yang Anda dengar?</h2><p>${q.ket}</p>${pilihan(q.acak.map(x => `${ar(x[0])}<small>${x[1]}, ${x[2]}</small>`), 'opsi-arab')}`; suara(); }
    else if (q.jenis === 'pilih') { berhenti(); putar(''); $('.pentas').innerHTML = q.arti ? giliran('Bahasa Arabnya', q.arti) : `<p class="giliran">${q.tanya}</p>`; $('.isi').innerHTML = `<h2${q.arti ? '' : ' class="tersembunyi"'}>${q.arti ? q.perintah || 'Kalimat mana yang tepat?' : 'Pilih jawabannya'}</h2>${opsiArab()}`; }
    else if (q.jenis === 'isi') { berhenti(); putar(''); $('.pentas').innerHTML = giliran('Lengkapi kalimatnya', q.arti) + `<p class="besar rumpang" lang="ar" dir="rtl">${q.isi[0]} <i></i> ${q.isi[1]}</p>`; $('.isi').innerHTML = `<h2>Kata mana yang tepat?</h2>${opsiArab()}`; }
    else if (q.jenis === 'ketuk') { q.acak = q.opsi; putar('Dengar lagi'); $('.pentas').innerHTML = giliran('Ketuk katanya', q.tanya); $('.isi').innerHTML = `<h2>${q.maksud}</h2><div class="opsi ketuk" dir="rtl">${q.opsi.map((x, i) => `<button type="button" data-aksi="jawab" data-x="${i}"><span class="ar-biasa" lang="ar">${x}</span></button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`; suara(); }
    else if (q.ar) { putar('Dengar lagi'); $('.pentas').innerHTML = besar(q.ar, false); $('.isi').innerHTML = `<h2>${q.tanya}</h2>${pilihan(q.acak.map(x => `<span>${x}</span>`))}`; suara(); }
    else { berhenti(); putar(''); $('.pentas').innerHTML = `<p class="giliran">${q.tanya}</p>`; $('.isi').innerHTML = `<h2 class="tersembunyi">Pilih jawabannya</h2>${pilihan(q.acak.map(x => `<span>${x}</span>`))}`; }
  }
  function gambarSusun() {
    $('.pentas').innerHTML = `${giliran('Susun kalimatnya', q.arti)}<div class="susunan" lang="ar" dir="rtl">${q.keping.map((_, i) => susun[i] ? `<button type="button" data-aksi="lepas" data-i="${i}">${susun[i].a}</button>` : '<i></i>').join('')}</div>`;
    $('.isi').innerHTML = `<h2>Ketuk kata sesuai urutannya</h2><p>Mulai dari kanan. Ketuk kata di atas untuk mengembalikannya.</p><div class="kartu-kata" lang="ar" dir="rtl">${kartu.map((k, i) => `<button type="button" data-aksi="ambil" data-i="${i}" ${susun.includes(k) ? 'disabled' : ''}>${k.a}${k.l ? `<small lang="id" dir="ltr">${k.l}</small>` : ''}</button>`).join('')}</div><div class="balasan" aria-live="polite"></div>`;
  }
  const lanjut = () => `<button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < soal.length ? 'Lanjut' : 'Lihat hasil'}</button>`;
  function selesai(tepat) {
    if (beres) return; beres = true; if (tepat) betul++; o.tiap?.(q, tepat);
    if (q.ar) { putar('Dengar lagi'); $('.pentas').innerHTML = `${besar(q.ar, true)}<p class="latin">${q.latin}</p>`; }
    const arti = q.arti || (tepat || q.sebab ? '' : `Jawabannya: ${q.benar}`);
    $('.balasan').innerHTML = `<p class="umpan ${tepat ? 'ya' : 'tidak'}">${tepat ? pujian() : 'Belum tepat.'} ${arti ? `<span>${arti}</span>` : ''}${q.sebab ? `<span class="sebab">${q.sebab}</span>` : ''}</p>${lanjut()}`;
    if (q.ar && (['susun', 'pilih', 'isi'].includes(q.jenis) || !tepat)) suara(); scrollTo({ top: 0, behavior: 'smooth' });
  }
  function akhir() {
    berhenti(); const pohon = tuntas(hitung), u = usai({ betul, dari: soal.length }), lagi = () => ujian({ ...o, soal: buat ? buat() : acak(soal) });
    app.innerHTML = layarUsai({ fokus, judul, balik, pohon, ...u }); if (u.gambar) $('.usai .kepala').insertAdjacentHTML('afterend', u.gambar); pasangAksi({ lagi }); scrollTo(0, 0);
  }
  pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : suara(); },
    jawab(el) { if (beres) return; const x = +el.dataset.x, tepat = q.jenis === 'ketuk' ? x === q.letak : q.acak[x] === q.benar; tandaiOpsi(q.jenis === 'ketuk' ? q.letak : q.acak.indexOf(q.benar), x); selesai(tepat); },
    ambil(el) { if (beres) return; const i = q.keping.findIndex((_, j) => !susun[j]); susun[i] = kartu[el.dataset.i]; gambarSusun(); if (susun.filter(Boolean).length < q.keping.length) return;
      if (susun.every((k, j) => k.a === q.keping[j].a)) { $('.isi .kartu-kata').remove(); $$('.isi>h2,.isi>p').forEach(e => e.remove()); selesai(!salah); } else { salah = true; $$('.susunan button').forEach((b, j) => b.classList.toggle('salah', susun[j].a !== q.keping[j].a)); $('.balasan').innerHTML = `<p class="umpan tidak">Urutannya belum tepat.<span>Ketuk kata yang bertanda untuk mengembalikannya.</span></p><button type="button" class="btn kedua" data-aksi="menyerah">Lihat jawabannya</button>`; } },
    lepas(el) { if (beres) return; delete susun[el.dataset.i]; gambarSusun(); }, menyerah() { $('.isi .kartu-kata').remove(); $$('.isi>h2,.isi>p').forEach(e => e.remove()); selesai(false); },
    lanjut() { ke++; ke < soal.length ? (tampil(), scrollTo(0, 0)) : akhir(); } });
  tampil();
}
