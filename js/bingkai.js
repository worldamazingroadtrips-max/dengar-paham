// Kerangka halaman: kepala bergambar langit, panggung latihan, dan pemutar soal pendek
import { app, $, S, simpan, ik, acak, esc, kepala, tandaiOpsi, pujian, tuntas, pohonBaru, pasangAksi } from './alat.js';
import { berikutnya, sisa, pemandangan, jamDi } from './langit.js';
import { sedangMain, berhenti, aturLaju } from './suara.js';
import { arab } from './perkata.js';

export function miniSalat() {
  const b = berikutnya(); if (!b) return '';
  return `${b.nama} ${jamDi(b.waktu)}, ${sisa(b.waktu - Date.now()).teks} lagi`;
}
export const kepalaFokus = (jenis, judul, sub) => `<header class="langit pendek jenis-${jenis}"><div class="gambar" data-jenis="${jenis}"></div><div class="wadah isi-langit"><h1 tabindex="-1">${judul}</h1><p class="sub">${sub}</p><a class="mini-salat" href="#langit">${miniSalat()}</a></div></header>`;
export function lukis(detik) {
  const g = $('.langit .gambar'); if (g && !detik) pemandangan(g, g.dataset.jenis);
  const m = $('.mini-salat'); if (m) { const t = miniSalat(); if (m.textContent !== t) m.textContent = t; }
}
export const panggung = (fokus, atas, tengah = '') => `<header class="panggung f-${fokus}"><div class="wadah"><div class="kepala">${atas}</div><div class="pentas"></div>${kendali(tengah)}</div></header><main class="wadah isi"></main>`;
const teksLaju = () => String(S.set.laju).replace('.', ',') + '×';
export const kendali = tengah => `<div class="kendali"><button type="button" class="putar" data-aksi="putar" aria-label="Putar suara">${ik('putar', 28)}</button><div class="tengah">${tengah}</div><button type="button" class="laju" data-aksi="laju" aria-label="Kecepatan ${teksLaju()}. Ketuk untuk mengubah">${teksLaju()}</button></div><div class="galat" role="alert" hidden></div>`;
export function gantiLaju(el) {
  const urut = [1, .75, 1.25]; S.set.laju = urut[(urut.indexOf(S.set.laju) + 1) % 3]; simpan(); aturLaju(S.set.laju);
  el.textContent = teksLaju(); el.setAttribute('aria-label', `Kecepatan ${teksLaju()}. Ketuk untuk mengubah`);
}
export const ombak = (n = 28, b = 5) => { let s = b * 97; return `<div class="ombak" aria-hidden="true">${Array.from({ length: n }, () => { s = (s * 1103515245 + 12345) % 2147483648; return `<i style="--t:${(.25 + s / 2147483648 * .75).toFixed(2)}"></i>`; }).join('')}</div>`; };
export const KET_SUARA = 'Suara buatan komputer, sementara menunggu rekaman penutur asli.', labelBuatan = `<p class="label-suara">${KET_SUARA}</p>`;

// arti per kata baru ikut tampil sesudah dijawab, supaya jawabannya tidak bocor
const tulisan = (k, arti = false) => k.ayat ? `<p class="ar besar-ayat" lang="ar" dir="rtl">${k.arab}</p>` : arab(k.arab, { kelas: 'besar', tag: 'p', arti });
// Rangkaian soal: dengar atau baca, lalu pilih satu dari tiga atau empat jawaban
// soal: { bunyi(selesai) | null, tanya, opsi[], benar, arab, latin, arti, suaraAsli }
export function rangkaian({ fokus, judul, balik, soal, nilai, usai, catatan = '', petunjuk = '' }) {
  let ke = 0, kini = null, betul = 0, terjawab = false;
  app.innerHTML = panggung(fokus, '', '<span class="kata-putar">Dengar lagi</span>');
  function tampil() {
    kini = soal[ke]; terjawab = false;
    const opsi = kini.opsiAcak = acak(kini.opsi);
    $('.kepala').innerHTML = kepala(judul, { balik, ke: `${ke + 1} dari ${soal.length}`, langkah: ke, dari: soal.length });
    $('.pentas').innerHTML = kini.bunyi ? ombak(26, ke + 3) : tulisan(kini);
    $('.kendali').hidden = !kini.bunyi;
    $('.isi').innerHTML = `<h2>${kini.tanya}</h2><div class="opsi">${opsi.map((o, x) => `<button type="button" data-aksi="jawab" data-x="${x}"><span>${esc(o)}</span></button>`).join('')}</div><div class="balasan" aria-live="polite"></div>${petunjuk && ke === 0 ? `<p class="ingat">${petunjuk}</p>` : ''}`;
    if (kini.bunyi) kini.bunyi();
  }
  function jawab(el) {
    if (terjawab) return; terjawab = true;
    const x = +el.dataset.x, tepat = kini.opsiAcak[x] === kini.benar; if (tepat) betul++;
    nilai && nilai(kini, tepat); tandaiOpsi(kini.opsiAcak.indexOf(kini.benar), x);
    $('.pentas').innerHTML = tulisan(kini, true) + (kini.latin ? `<p class="latin">${kini.latin}</p>` : '');
    $('.balasan').innerHTML = `<p class="umpan ${tepat ? 'ya' : 'tidak'}">${tepat ? pujian() : 'Belum tepat.'} ${kini.arti ? `<span>${kini.arti}</span>` : ''}</p><button type="button" class="btn lebar" data-aksi="lanjut">${ke + 1 < soal.length ? 'Lanjut' : 'Lihat hasil'}</button>`;
    if (!tepat && kini.bunyi) kini.bunyi();
    scrollTo({ top: 0, behavior: 'smooth' });
  }
  function akhir() {
    berhenti(); const pohon = tuntas(fokus), u = usai({ betul, dari: soal.length });
    app.innerHTML = layarUsai({ fokus, judul, balik, pohon, ...u }); pasangAksi({ lagi: () => rangkaian({ fokus, judul, balik, soal: acak(soal), nilai, usai, catatan, petunjuk }), ...u.aksi }); scrollTo(0, 0);
  }
  pasangAksi({ laju: gantiLaju, putar() { sedangMain() ? berhenti() : kini.bunyi && kini.bunyi(); }, jawab, lanjut() { ke++; ke < soal.length ? (tampil(), scrollTo(0, 0)) : akhir(); } });
  tampil();
}
// selama program berjalan, setiap layar hasil punya jalan kembali ke daftar latihan hari ini
const keProgram = (balik, l) => S.program.lama && balik !== '#program' && !l.some(t => t.ke === '#program') ? [...l, { t: 'Kembali ke program', ke: '#program' }] : l;
export const layarUsai = ({ fokus, judul, balik, pohon, besar, teks, tombol = [], isi = '' }) => `<header class="panggung usai f-${fokus}"><div class="wadah"><div class="kepala">${kepala(judul, { balik })}</div><p class="hasil-besar">${besar}</p><p class="hasil-teks">${teks}</p>${pohonBaru(pohon)}<div class="aksi">${keProgram(balik, tombol).map((t, i) => t.aksi ? `<button type="button" class="btn ${i ? 'kedua' : ''}" data-aksi="${t.aksi}">${t.t}</button>` : `<a class="btn ${i ? 'kedua' : ''}" href="${t.ke}">${t.t}</a>`).join('')}</div></div></header><main class="wadah isi">${isi}</main>`;
export const bilahNilai = (f, k = '') => `<span class="nilai ${k}"><i style="width:${Math.round(Math.max(0, Math.min(1, f)) * 100)}%"></i></span>`;
