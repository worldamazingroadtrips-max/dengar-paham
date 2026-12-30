// Mencari di seluruh Al-Qur'an: satu kata, beberapa kata, kalimat bebas, tulisan Arab, atau bunyi bacaannya
import { app, $, $$, S, simpan, ik, esc, kepala, pasangAksi, asal } from './alat.js';
import { SEMUA_SURAT, infoSurat, cariSurat, suratMirip, juzDari, awalJuz, akhirJuz, isiJuz } from './mushaf.js';
import { siapkanAyat, mainkan, berhenti, sedangMain } from './suara.js';
import { berkas } from './latihan.js';
import { susunIndeks, cariTerjemah, tandaTerjemah, tandaKataArab, tandaDariArti, cariJulukan, pecahLetak } from './cari-mesin.js';
import { susunArab, cariArab, cariBunyi, adaArab } from './cari-arab.js';

/* ---------- nomor urut ayat, 0 sampai 6235 ---------- */
const AWAL = [0]; for (const x of SEMUA_SURAT) AWAL.push(AWAL[AWAL.length - 1] + x.ayat);
const urut = (s, n) => AWAL[s - 1] + n - 1;
function ayatKe(v) { let s = 1; while (AWAL[s] <= v) s++; return [s, v - AWAL[s - 1] + 1]; }
const namaAyat = (s, a, z = a) => `${infoSurat(s).nama} ayat ${a}${z > a ? ` sampai ${z}` : ''}`;
const ribuan = n => n.toLocaleString('id-ID');

/* ---------- bahan pencarian, diambil saat pertama kali dipakai lalu tersimpan di HP ---------- */
let I = null, R = null, M = null; // I: terjemah, R: tulisan Arab, M: arti per kata
const siap = {}, sekali = (k, f) => siap[k] = siap[k] || f().catch(e => { delete siap[k]; throw e; });
// memberi layar kesempatan bergerak di sela pekerjaan berat
const jeda = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
const siapTeks = () => sekali('teks', async () => { const X = await Promise.all(['terjemah', 'kamus', 'kata-dasar', 'kata-sah'].map(x => berkas(`cari/${x}`))); await jeda(); I = await susunIndeks(Object.assign({}, ...X), jeda); });
const siapArab = () => sekali('arab', async () => { const [a, b] = await Promise.all([berkas('cari/arab'), berkas('cari/akar')]); await jeda(); R = await susunArab({ ...a, ...b }, jeda); });
const siapArti = () => sekali('arti', async () => { M = (await berkas('cari/arti')).KATA.split('\n'); });

/* ---------- keadaan halaman, diingat supaya tombol kembali membawa ke tempat yang sama ---------- */
const K = { q: '', mode: '', lingkup: '', urutan: 'cocok', tampil: 20, y: 0, saring: false };
const LANGKAH = 20;
let H = null, giliran = 0, jam = 0;

/* ---------- menandai kata yang cocok ---------- */
const buka = k => `<mark data-k="${Math.min(k, 3)}">`;
// terjemah: bila panjang, dipotong di sekitar kata yang cocok. tanda: [[awal, akhir, warna], ...]
function cuplikTeks(t, tanda, maks = 300) {
  let a = 0, z = t.length;
  if (t.length > maks) {
    // jendela yang memuat kata cocok paling banyak
    const L = maks - 40; let baik = -1; for (const [x] of tanda.length ? tanda : [[0]]) { const p = Math.max(0, Math.min(x - 50, t.length - L)), n = new Set(tanda.filter(y => y[0] >= p && y[1] <= p + L).map(y => y[2])).size * 10 + tanda.filter(y => y[0] >= p && y[1] <= p + L).length; if (n > baik) { baik = n; a = p; } }
    z = Math.min(t.length, a + L); if (a) { const p = t.indexOf(' ', a); a = p >= 0 && p < a + 30 ? p + 1 : a; } if (z < t.length) { const p = t.lastIndexOf(' ', z); z = p > a ? p : z; }
  }
  let o = a ? '... ' : '', p = a; for (const [x, y, k] of tanda) { if (x < p || y > z) continue; o += esc(t.slice(p, x)) + buka(k) + esc(t.slice(x, y)) + '</mark>'; p = y; }
  return (o + esc(t.slice(p, z)).replace(/[\s,;:]+$/, m => z < t.length ? '' : m) + (z < t.length ? ' ...' : '')).replace(/\[\d+\]/g, '');
}
// tulisan Arab: kata yang cocok diberi warna yang sama dengan kata Indonesianya
function cuplikArab(v, tanda, maks = 26) {
  const W = R.baris[v].split(' '); let a = 0, z = W.length;
  if (W.length > maks) { const L = maks - 4; let baik = -1; for (const x of tanda.size ? [...tanda.keys()] : [0]) { const p = Math.max(0, Math.min(x - 5, W.length - L)), T = [...tanda].filter(([i]) => i >= p && i < p + L), n = new Set(T.map(y => y[1])).size * 10 + T.length; if (n > baik) { baik = n; a = p; } } z = Math.min(W.length, a + L); }
  return (a ? '... ' : '') + W.slice(a, z).map((w, i) => tanda.has(a + i) ? `${buka(tanda.get(a + i))}${w}</mark>` : w).join(' ') + (z < W.length ? ' ...' : '');
}
// kata Indonesia yang sepadan dengan kata Arab yang ditandai
function tandaDariArab(v, kata) { if (!M || !I || kata.length > 4) return []; const L = M[v].split('|'); return tandaDariArti(I, v, kata.map(i => L[i] || '')); }
function catatanCocok(h) {
  const j = I.catatanAyat.get(h.v); if (j === undefined || !h.u || !h.u.some(x => x && x.kaki)) return ''; const t = I.catatan[j][1].replace(/\n/g, ' '), cari = new Map(); H.isi.forEach((u, k) => { if (h.u[k]?.kaki) for (const w of u.sama.flatMap(p => p.flat())) if (I.nomor.has(w)) cari.set(I.akarKata[I.nomor.get(w)], k); });
  const T = pecahLetak(t).map(([w, a, z]) => [a, z, cari.get(I.akarKata[I.nomor.get(w)])]).filter(x => x[2] !== undefined); return T.length ? `<p class="catatan-temuan"><b>Di catatan kaki:</b> ${cuplikTeks(t, T, 190)}</p>` : '';
}

/* ---------- satu hasil ---------- */
const isiArab = h => { const T = h.tanda ? new Map(h.tanda.map(i => [i, 0])) : M ? tandaKataArab(I, h, M[h.v].split('|')) : new Map(); return cuplikArab(h.v, T, H.jenis === 'ayat' ? 999 : 26); };
const isiTerjemah = h => cuplikTeks(I.teks[h.v], h.u ? tandaTerjemah(I, h) : tandaDariArab(h.v, h.tanda), H.jenis === 'ayat' ? 9999 : 300);
function kartu(h) {
  const [s, n] = ayatKe(h.v), ke = `#baca-${s}-a${n}`;
  return `<section class="ayat-baca temuan" data-v="${h.v}"><div class="atas-ayat"><button type="button" class="putar-temuan" data-aksi="dengar" data-v="${h.v}" aria-pressed="false" aria-label="Dengar ${esc(namaAyat(s, n))}"><span class="bulat-kecil">${ik('putar', 20)}${ik('henti', 20)}</span></button><a class="nama" href="${ke}"><b>${infoSurat(s).nama} ayat ${n}</b><small>Juz ${juzDari(s, n)}</small></a><a class="tautan" href="${ke}" aria-label="Buka ${esc(namaAyat(s, n))}">Buka</a></div>
    <p class="ar${R ? '' : ' menunggu'}" lang="ar" dir="rtl">${R ? isiArab(h) : ''}</p><p class="terjemah">${isiTerjemah(h)}</p>${catatanCocok(h)}</section>`;
}
// tulisan Arab menyusul bila berkasnya baru selesai diambil
function susulkan() { if (!H) return; for (const e of $$('.temuan')) { const h = H.hasil.find(x => x.v === +e.dataset.v); if (!h) continue; if (R) { const a = $('.ar', e); a.innerHTML = isiArab(h); a.classList.remove('menunggu'); } if (h.tanda && M) $('.terjemah', e).innerHTML = isiTerjemah(h); } }

/* ---------- menghitung ---------- */
// "sabar di surat Al-Baqarah" dan "sabar juz 30": tempatnya dipisahkan dari kata yang dicari
function pisahTempat(q) {
  const j = q.match(/^(.*\S)\s+(?:(?:di|dalam|pada)\s+)?ju[zs]\s*(\d{1,2})$/i); if (j && +j[2] >= 1 && +j[2] <= 30) return [j[1], 'j' + +j[2]];
  const m = q.match(/^(.*\S)\s+(?:(?:di|dalam|pada)\s+)?(?:surah?t?|qs\.?)\s+(\S.*)$/i); if (m) { const s = suratMirip(m[2], true)[0]; if (s) return [m[1], 's' + s]; } return [q, ''];
}
const rentang = l => { if (!l) return null; if (l === 'dasar') return [[0, 6], [urut(78, 1), 6235]]; const n = +l.slice(1); if (l[0] === 's') return [[AWAL[n - 1], AWAL[n] - 1]]; return [[urut(...awalJuz(n)), urut(...akhirJuz(n))]]; };
const namaTempat = l => !l ? '' : l === 'dasar' ? 'Al-Fatihah dan Juz 30' : l[0] === 's' ? infoSurat(+l.slice(1)).nama : `Juz ${l.slice(1)}`;
function langsung(q) {
  const L = [], h = cariSurat(q);
  if (h.juz) return isiJuz(h.juz).map(([s, a, z]) => ({ ke: a > 1 ? `#baca-${s}-a${a}` : `#surat-${s}`, t: infoSurat(s).nama, k: `Juz ${h.juz}, ayat ${a} sampai ${z}`, ar: infoSurat(s).arab }));
  if (/^\d{1,3}$/.test(q) && infoSurat(+q)) L.push({ s: +q }); else if (adaArab(q)) for (const s of h.surat.slice(0, 2)) L.push({ s }); else if (!h.ayat || h.ayat[0] === 2) for (const s of suratMirip(q).slice(0, 3)) L.push({ s });
  if (I && !adaArab(q)) for (const [t, s, a, z] of cariJulukan(I, q).slice(0, 2)) if (!L.some(x => x.ke === `#baca-${s}-a${a}`)) L.push({ ke: `#baca-${s}-a${a}`, t, k: namaAyat(s, a, z) });
  return L.slice(0, 4).map(x => x.s ? { ke: `#surat-${x.s}`, t: `Surat ${infoSurat(x.s).nama}`, k: `Surat ${x.s}, ${infoSurat(x.s).ayat} ayat`, ar: infoSurat(x.s).arab } : x);
}
// "2:255", "al baqarah 255", dan "juz 30" sudah jelas tempatnya, jadi tidak dicari sebagai kata
const satuAyat = q => { const a = !/kurs/i.test(q) && cariSurat(q).ayat; return a ? { jenis: 'ayat', l: '', takAda: [], betul: [], isi: [], hasil: [{ v: urut(...a), u: [], kelompok: 'persis', skor: 1 }] } : null; };
const hanyaTempat = q => /^[\d\s:.,]+$/.test(q) || !!cariSurat(q).juz;
async function hitung(q) {
  const a = satuAyat(q); if (a) { await siapTeks(); return a; } if (hanyaTempat(q)) return { jenis: 'ayat', l: '', takAda: [], betul: [], isi: [], hasil: [] };
  const [inti, tempat] = pisahTempat(q), l = tempat || K.lingkup, B = rentang(l), boleh = B && (v => B.some(([a, z]) => v >= a && v <= z));
  if (adaArab(inti)) { await Promise.all([siapTeks(), siapArab()]); const h = cariArab(R, inti, boleh); return { jenis: 'arab', satu: h.W.length === 1, l, tempat, takAda: [], betul: [], isi: [], ...h }; }
  await siapTeks(); const h = cariTerjemah(I, inti, boleh), nama = suratMirip(inti, true).length > 0; let hasil = h.hasil, jenis = 'arti'; if (nama && h.betul.length) { hasil = []; h.betul = []; h.takAda = [inti]; } // nama surat bukan salah ketik
  // kata yang tidak dikenal bisa jadi bunyi ayat yang ditulis dengan huruf Latin
  const asing = h.takAda.length + h.betul.length + h.U.filter(u => u.awalan || u.turunan).length * .5;
  if (asing && inti.replace(/[^a-z]/gi, '').length > (nama ? 3 : 5)) { await siapArab(); const b = (await cariBunyi(R, inti, boleh, jeda)).hasil; if (b.length) { const kuat = (h.takAda.length > 0 || h.T.length > 2) && (b[0].mirip >= .9 || asing >= h.T.length * .5); jenis = 'bunyi'; const ada = new Set(b.map(x => x.v)); hasil = kuat ? [...b, ...(asing >= h.T.length * .5 ? [] : hasil.filter(x => !ada.has(x.v)))] : [...hasil, ...b.filter(x => !hasil.some(y => y.v === x.v))]; if (kuat) { h.takAda = []; h.betul = []; } } }
  return { ...h, jenis, satu: h.isi.length === 1, l, tempat, hasil };
}

/* ---------- tampilan hasil ---------- */
const NAMA = {
  persis: h => h.isi[0]?.awalan && h.satu ? [`Kata yang berawalan "${esc(h.isi[0].kata)}"`, 'Berawalan'] : h.jenis === 'arab' ? ['Tulisannya sama', 'Sama'] : h.T?.length === 1 ? [`Kata "${esc(h.betul[0]?.[1] || h.T[0])}"`, 'Persis'] : ['Persis berurutan', 'Persis'],
  semua: h => h.jenis === 'arab' ? h.satu ? [`Satu akar kata, ${(h.akar[0] || '').split('').join(' ')}`, 'Seakar'] : ['Semua katanya ada', 'Semua kata'] : h.satu ? ['Bentuk lain dan padanannya', 'Bentuk lain'] : ['Semua katanya ada, urutannya bebas', 'Semua kata'],
  dekat: h => h.satu && h.jenis !== 'arab' ? ['Kata yang temanya dekat', 'Tema dekat'] : ['Paling mendekati', 'Mendekati'],
  bunyi: () => ['Bunyi bacaannya mirip', 'Bunyi mirip']
};
const daftarHasil = () => { const L = K.mode ? H.hasil.filter(h => h.kelompok === K.mode) : H.hasil; return K.urutan === 'mushaf' ? [...L].sort((a, b) => a.v - b.v) : L; };
function urutKelompok(L) { const U = []; for (const h of L) if (!U.includes(h.kelompok)) U.push(h.kelompok); return U; }
function gambarDaftar() {
  const L = daftarHasil(), U = urutKelompok(H.hasil), judul = !K.mode && K.urutan === 'cocok' && (U.length > 1 || U[0] !== 'persis'); let lalu = '';
  // satu kelompok berkumpul, walaupun nilainya saling menyusul
  const T = judul ? U.flatMap(u => L.filter(h => h.kelompok === u)) : L;
  $('.temuan-semua').innerHTML = T.slice(0, K.tampil).map(h => { const j = judul && h.kelompok !== lalu ? `<h2 class="judul-kelompok">${NAMA[h.kelompok](H)[0]}</h2>` : ''; lalu = h.kelompok; return j + kartu(h); }).join('') + (T.length > K.tampil ? `<div class="lagi-temuan"><p>${ribuan(K.tampil)} dari ${ribuan(T.length)} ayat</p><button type="button" class="btn kedua" data-aksi="lagi">Tampilkan ${Math.min(LANGKAH, T.length - K.tampil)} lagi</button></div>` : '');
  $$('.kelompok-cari button').forEach(e => e.setAttribute('aria-pressed', (e.dataset.k || '') === K.mode));
}
function gambarHasil(q, L) {
  const n = H.hasil.length, U = urutKelompok(H.hasil), jumlah = k => H.hasil.filter(h => h.kelompok === k).length, nota = [], ketikan = u => esc(u.ganti || q.match(new RegExp(u.kata.split(' ').join('[^a-z]+'), 'i'))?.[0] || u.kata);
  for (const [a, b] of H.betul) nota.push(`Kata "${esc(a)}" tidak ada di terjemah ini. Yang dicari: <b>${esc(b)}</b>.`);
  if (H.takAda.length && H.isi.length) nota.push(`Tidak ada di terjemah ini, jadi dilewati: ${H.takAda.map(w => `"${esc(w)}"`).join(', ')}.`);
  const tema = H.isi.filter(u => !u.sama.length); if (n && tema.length) nota.push(`Tidak ada di terjemah ini: ${tema.map(u => `"${ketikan(u)}"`).join(', ')}. Yang dicari kata yang temanya dekat.`);
  if (K.mode && !U.includes(K.mode)) K.mode = '';
  const legenda = H.jenis === 'arti' && H.isi.length > 1 ? `<ul class="kata-dicari" aria-label="Kata yang dicari">${H.isi.map((u, k) => `<li>${buka(k)}${ketikan(u)}</mark></li>`).join('')}</ul>` : '';
  $('.hasil-cari').innerHTML = `${kotakLangsung(L)}
    ${H.jenis === 'ayat' || (!n && !H.l && L.length) ? '' : `<div class="ringkas-cari"><p aria-live="polite">${n ? `<b>${ribuan(n)} ayat</b>${H.l ? ` di ${esc(namaTempat(H.l))}` : ''}` : `Tidak ada ayat yang cocok${H.l ? ` di ${esc(namaTempat(H.l))}` : ''}.`}</p><button type="button" class="tombol-saring" data-aksi="saring" aria-expanded="${K.saring}">${ik('atur', 20)}Saring</button></div>`}
    ${H.jenis === 'ayat' ? '' : saringan()}${legenda}${nota.map(t => `<p class="nota-cari">${t}</p>`).join('')}
    ${U.length > 1 ? `<div class="kelompok-cari geser" role="group" aria-label="Kelompok hasil"><button type="button" data-aksi="kelompok" data-k="">Semua <span>${ribuan(n)}</span></button>${U.map(k => `<button type="button" data-aksi="kelompok" data-k="${k}">${NAMA[k](H)[1]} <span>${ribuan(jumlah(k))}</span></button>`).join('')}</div>` : ''}
    <div class="kata-arabnya" hidden></div><div class="temuan-semua"></div>
    ${n ? `<p class="ingat">Terjemah dari Kementerian Agama RI. ${H.jenis === 'arti' ? 'Kata Arab yang diberi warna dipilih memakai arti per kata, yang belum diperiksa ustadz.' : 'Ketuk Buka untuk membaca ayat lengkap dengan arti tiap kata.'}</p>` : H.jenis === 'ayat' || L.length ? '' : saranKosong()}`;
  gambarDaftar(); if ($('.saring-cari')) pasangSaringan(); kataArabnya();
}
const kotakLangsung = L => L.length ? `<section class="rak langsung"><h2 class="tersembunyi">Langsung ke</h2><ul>${L.map(x => `<li><a href="${x.ke}"><span class="no-surat">${ik('buku', 20)}</span><span class="nama"><b>${x.t}</b><small>${x.k}</small></span>${x.ar ? `<span class="nama-arab" lang="ar" dir="rtl">${x.ar}</span>` : ik('lanjut', 20)}</a></li>`).join('')}</ul></section>` : '';
const saranKosong = () => `<section class="saran-cari"><p>${H.takAda.length ? `Kata ${H.takAda.map(w => `"${esc(w)}"`).join(', ')} tidak dipakai di terjemah Kementerian Agama.` : ''} Coba kata lain yang artinya dekat, kurangi katanya, atau tulis bunyi ayatnya dengan huruf Latin.</p>${H.l && !H.tempat ? '<div class="aksi"><button type="button" class="btn kedua" data-aksi="semuaTempat">Cari di seluruh Al-Qur\'an</button></div>' : ''}</section>`;
const saringan = () => `<div class="saring-cari" ${K.saring ? '' : 'hidden'}><label>Tempat<select id="lingkup" ${H.tempat ? 'disabled' : ''}>${H.tempat ? `<option>${esc(namaTempat(H.tempat))}</option>` : `<option value="">Seluruh Al-Qur'an</option><option value="dasar">Al-Fatihah dan Juz 30</option>${Array.from({ length: 30 }, (_, i) => `<option value="j${i + 1}">Juz ${i + 1}</option>`).join('')}`}</select></label><label>Urutan<select id="urutan"><option value="cocok">Paling cocok</option><option value="mushaf">Urutan mushaf</option></select></label></div>`;
function pasangSaringan() {
  const l = $('#lingkup'), u = $('#urutan'); if (!H.tempat) l.value = K.lingkup; u.value = K.urutan;
  l.onchange = () => { K.lingkup = l.value; K.tampil = LANGKAH; cari(K.q); }; u.onchange = () => { K.urutan = u.value; K.tampil = LANGKAH; gambarDaftar(); };
}
// kata Arab apa yang biasanya berarti kata yang dicari, dihitung dari arti per kata di ayat-ayat yang cocok
function kataArabnya() {
  const e = $('.kata-arabnya'); if (!e || !R || !M || H.jenis !== 'arti' || !H.satu) return; const C = new Map(); let total = 0;
  for (const h of H.hasil) { if (h.kelompok === 'dekat' || total > 500) continue; const m = M[h.v].split('|'), A = tandaKataArab(I, h, m), lihat = new Set(); if (A.size) total++; for (const i of A.keys()) {
    const b = R.bentuk[R.T[R.A[h.v] + i]]; if (!R.akar[b.akar]) continue; const c = C.get(b.akar) || C.set(b.akar, { n: 0, w: new Map() }).get(b.akar); if (!lihat.has(b.akar)) { lihat.add(b.akar); c.n++; }
    // contoh yang ditampilkan: bentuk yang artinya paling pendek, jadi paling dekat dengan kata yang dicari
    const x = c.w.get(b.w) || [0, m[i].length + b.awal * 4]; x[0]++; c.w.set(b.w, x);
  } }
  const L = [...C].sort((a, b) => b[1].n - a[1].n).filter(([, c], i) => !i ? c.n > 1 || total < 4 : c.n >= Math.max(2, total * .12)).slice(0, 3); if (!L.length) return;
  e.innerHTML = `<p>Kata Arabnya</p><ul class="geser">${L.map(([r, c]) => `<li><a href="#cari-${encodeURIComponent(R.akar[r].split('').join(' '))}"><span class="ar" lang="ar" dir="rtl">${[...c.w].sort((a, b) => (a[1][1] - Math.min(6, a[1][0])) - (b[1][1] - Math.min(6, b[1][0])))[0][0]}</span><small>${ribuan(c.n)} ayat</small></a></li>`).join('')}</ul>`; e.hidden = false;
}

/* ---------- halaman kosong: contoh dan pencarian terakhir ---------- */
const CONTOH = [['sabar', 'Satu kata'], ['yatim miskin', 'Beberapa kata, urutannya bebas'], ['jangan putus asa dari rahmat Allah', 'Kalimat bebas'], ['الصبر', 'Tulisan Arab, tanpa harakat pun bisa'], ['fabiayyi ala irobbikuma', 'Bunyi ayat, ditulis seperti terdengar'], ['Yasin', 'Nama surat, atau ayat seperti 2:255']];
function gambarKosong() {
  $('.hasil-cari').innerHTML = `${S.cari.length ? `<section class="terakhir-cari"><div class="ringkas-cari"><h2>Terakhir dicari</h2><button type="button" class="tombol-saring" data-aksi="lupakan">Hapus</button></div><div class="geser">${S.cari.map(q => `<button type="button" class="pil" data-aksi="contoh" data-q="${esc(q)}" dir="auto">${esc(q)}</button>`).join('')}</div></section>` : ''}
    <section class="rak contoh-cari"><h2>Yang bisa dicari</h2><ul>${CONTOH.map(([q, t]) => `<li><button type="button" class="baris-contoh" data-aksi="contoh" data-q="${esc(q)}"><span class="nama"><b dir="auto">${esc(q)}</b><small>${t}</small></span>${ik('cari', 20)}</button></li>`).join('')}</ul></section>
    <p class="ingat">Dicari di semua 6.236 ayat. Sesudah dipakai sekali, pencarian ini jalan tanpa internet.</p>`;
}

/* ---------- menjalankan pencarian ---------- */
const rapi = q => q.replace(/\s+/g, ' ').trim();
function ingat(q) { q = rapi(q); if (q.length < 2) return; S.cari = [q, ...S.cari.filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 8); simpan(); }
async function cari(mentah, { kembali = false } = {}) {
  const q = rapi(mentah), g = ++giliran; if (sedangMain()) berhenti(); if (!kembali) { K.y = 0; K.tampil = LANGKAH; if (q !== K.q) K.mode = ''; } K.q = q;
  const alamat = q ? `#cari-${encodeURIComponent(q)}` : '#cari'; if (location.hash !== alamat) history.replaceState(null, '', alamat);
  if (!q) { H = null; return gambarKosong(); }
  if (!I || (adaArab(q) && !R)) $('.hasil-cari').innerHTML = `${kotakLangsung(langsung(q))}<p class="menyiapkan" role="status"><span class="putaran" aria-hidden="true"></span>Menyiapkan pencarian. Cukup sekali ini.</p>`;
  let h; try { h = await hitung(q); } catch (e) {
    if (g !== giliran || !$('.hasil-cari')) return; console.error(e); H = null; $('.hasil-cari').innerHTML = `${kotakLangsung(langsung(q))}<section class="saran-cari"><p>${navigator.onLine === false ? 'Pencarian kata perlu internet sekali saja, untuk mengambil bahannya.' : 'Bahan pencarian belum bisa diambil.'} Nama surat dan nomor ayat tetap bisa dicari.</p><div class="aksi"><button type="button" class="btn" data-aksi="ulang">Coba lagi</button></div></section>`; return;
  }
  if (g !== giliran || !$('.hasil-cari')) return; H = h; gambarHasil(q, langsung(q)); if (kembali && K.y) scrollTo(0, K.y);
  // tulisan Arab dan warnanya menyusul, supaya hasil pertama tidak menunggu
  if (!R || !M) { const susul = async f => { try { await f(); } catch { return; } if (g === giliran && $('.temuan-semua')) { susulkan(); kataArabnya(); } }; susul(siapArab); susul(siapArti); }
}
export function layarCari(kode = '') {
  let q = ''; try { q = rapi(decodeURIComponent(kode)); } catch {} const kembali = !!q && q === K.q; if (!kembali) Object.assign(K, { mode: '', tampil: LANGKAH, y: 0 }); asal.cari = '';
  app.innerHTML = `<header class="panggung f-quran kepala-cari"><div class="wadah">${kepala('Cari di Al-Qur\'an', { balik: '#quran' })}
    <form role="search" class="kolom-cari">${ik('cari', 22)}<label><span class="tersembunyi">Kata, kalimat, surat, atau ayat</span><input type="search" id="kata-cari" value="${esc(q)}" placeholder="Kata, kalimat, atau ayat" dir="auto" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="search" ${q ? '' : 'data-fokus'}></label><button type="button" class="bersihkan" data-aksi="bersihkan" aria-label="Hapus tulisan" ${q ? '' : 'hidden'}>${ik('keliru', 20)}</button></form></div></header>
  <main class="wadah isi"><div class="galat" role="alert" hidden></div><div class="hasil-cari"></div></main>`;
  const kotak = $('#kata-cari'), hapus = $('.bersihkan'), kini = () => { hapus.hidden = !kotak.value; };
  kotak.oninput = () => { kini(); clearTimeout(jam); jam = setTimeout(() => kotak.isConnected && location.hash.startsWith('#cari') && cari(kotak.value), I ? 160 : 260); };
  $('.kolom-cari').onsubmit = e => { e.preventDefault(); clearTimeout(jam); kotak.blur(); ingat(kotak.value); if (rapi(kotak.value) !== K.q || !H) cari(kotak.value); };
  const isi = q => { kotak.value = q; kini(); clearTimeout(jam); cari(q); };
  pasangAksi({
    bersihkan() { isi(''); kotak.focus(); }, contoh(el) { isi(el.dataset.q); ingat(el.dataset.q); scrollTo(0, 0); }, lupakan() { S.cari = []; simpan(); gambarKosong(); }, ulang: () => cari(K.q),
    saring(el) { K.saring = !K.saring; $('.saring-cari').hidden = !K.saring; el.setAttribute('aria-expanded', K.saring); }, semuaTempat() { K.lingkup = ''; cari(K.q); },
    kelompok(el) { K.mode = el.dataset.k; K.tampil = LANGKAH; if (sedangMain()) berhenti(); gambarDaftar(); }, lagi() { const n = K.tampil; K.tampil += LANGKAH; gambarDaftar(); $$('.temuan .nama')[n]?.focus({ preventScroll: true }); },
    dengar(el) { const e = el.closest('.temuan'), v = +el.dataset.v; ingat(K.q); if (e.classList.contains('berbunyi')) return berhenti(); mainkan(siapkanAyat(S.set.qari, ...ayatKe(v)), {}); e.classList.add('berbunyi'); el.setAttribute('aria-pressed', 'true'); }
  });
  // sebelum pindah ke ayat, tempat ini diingat
  $('main').addEventListener('click', e => { const a = e.target.closest('a[href^="#baca-"], a[href^="#surat-"]'); if (a) { K.y = scrollY; asal.cari = location.hash; ingat(K.q); } }, true);
  siapTeks().catch(() => {}); cari(q, { kembali });
}
// kolom di menu Al-Qur'an. Halaman pencarian dibuka di dalam ketukan itu juga, supaya papan ketik langsung muncul.
export const kolomCari = () => `<button type="button" class="kolom-cari" data-aksi="cari">${ik('cari', 22)}<span>Cari kata, kalimat, atau ayat</span></button>`;
export const bukaCari = () => { history.pushState(null, '', '#cari'); dispatchEvent(new HashChangeEvent('hashchange')); };
