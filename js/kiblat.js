// Arah Kiblat: kompas HP, matahari, dan peta. Arahnya dihitung di perangkat ini, dari utara sejati.
import { app, $, S, simpan, ik, koma, kepala, pasangAksi } from './alat.js';
import { zona, labelZona, jamDi, kabarLokasi, mintaLokasi, tempat } from './langit.js';
import { gambar } from './gambar.js';
import { kiblat, geodesik, garisBesar, matahari, saatKiblat, istiwa, mataAngin, selisih, arahSensor, KABAH, nomorDi } from './hisab.js';
import { medan } from './magnet.js';
import { bukaPeta, penanda } from './peta.js';
import { masehi } from './kalender.js';

const F = 'utilitas', mod = a => ((a % 360) + 360) % 360, der = (x, n = 1) => `${koma(x, n)}°`, TEPAT = 3;
const T = (u, t) => `<a class="tautan" href="${u}" target="_blank" rel="noopener">${t}</a>`;
let st = null; // keadaan kompas selama halamannya terbuka
let paksa = false; // sesudah tombol Perbarui ditekan, halaman digambar ulang walaupun titiknya hampir sama
const kunciLok = () => S.lok ? `${S.lok.lat.toFixed(3)},${S.lok.lon.toFixed(3)},${S.lok.nama},${S.lok.tz}` : 'kosong ' + kabarLokasi;

/* ---------- minta lokasi, dipakai juga oleh Masjid Terdekat ---------- */
export const mintaDulu = untuk => `<section class="minta-lok">${gambar('pin-u', F)}<h2>${kabarLokasi === 'cari' ? 'Mencari lokasi Anda...' : 'Di mana Anda sekarang?'}</h2><p>${kabarLokasi === 'cari' ? 'Kalau muncul pertanyaan izin, pilih Izinkan.' : kabarLokasi || untuk}</p><div class="aksi"><button type="button" class="btn" data-aksi="lokasi" ${kabarLokasi === 'cari' ? 'disabled' : ''}>Izinkan lokasi</button><a class="btn kedua" href="#langit">Pilih kota</a></div></section>`;

/* ---------- piringan kompas ---------- */
const titikP = (a, r) => [170 + r * Math.sin(a * Math.PI / 180), 170 - r * Math.cos(a * Math.PI / 180)].map(x => x.toFixed(1)).join(' ');
export const kabah = (s = 1) => `<g transform="scale(${s})"><path d="M-13-10 0-15.500 13-10 0-4.500z" fill="#4B5358"/><path d="M-13-10 0-4.500V15.500L-13 9.500z" fill="#15191C"/><path d="M13-10 0-4.500V15.500L13 9.500z" fill="#2A3135"/><path d="M-13-5.500 0 0v3.200L-13-2.300zM13-5.500 0 0v3.200L13-2.300z" fill="#F2BE3A"/><path d="M4.500 13.400V5.600l4.500-1.900v7.800z" fill="#F2BE3A"/></g>`;
const surya = '<circle r="15" fill="#FFCB4D" opacity=".3"/><circle r="8.500" fill="#FFCB4D"/><g stroke="#FFCB4D" stroke-width="2.200" stroke-linecap="round">' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0-11.500V-14.500" transform="rotate(${a})"/>`).join('') + '</g>';
function piringan(q) {
  const garis = Array.from({ length: 72 }, (_, i) => { const a = i * 5, b = a % 90 === 0 ? 15 : a % 30 === 0 ? 12 : a % 10 === 0 ? 8 : 5; return `<path d="M${titikP(a, 148)}L${titikP(a, 148 - b)}" stroke-width="${a % 30 ? 1.2 : 2.4}"/>`; }).join('');
  const angka = [30, 60, 120, 150, 210, 240, 300, 330].map(a => `<text transform="translate(${titikP(a, 122)}) rotate(${a})" dy="4.500">${a}</text>`).join('');
  const mata = [['U', 0], ['T', 90], ['S', 180], ['B', 270]].map(([h, a]) => `<text class="mata ${a ? '' : 'utara'}" transform="translate(${titikP(a, 117)}) rotate(${a})" dy="8">${h}</text>`).join('');
  return `<svg class="kompas-u" viewBox="-6 -10 352 360" role="img" aria-label="Kiblat ${koma(q, 1)} derajat dari utara, ke arah ${mataAngin(q)}"><circle cx="170" cy="170" r="164" class="bibir-k"/><circle cx="170" cy="170" r="150" class="muka-k"/>
    <g class="putaran-k"><g class="garis-k" fill="none">${garis}</g><g class="angka-k">${angka}${mata}</g><path d="M170 170L${titikP(q - TEPAT, 150)}A150 150 0 0 1 ${titikP(q + TEPAT, 150)}z" class="juring-k"/><path d="M170 170L${titikP(q, 128)}" class="jarum-k"/>
      <g class="surya-k" hidden><g class="surya-t">${surya}</g></g><g transform="translate(${titikP(q, 151)}) rotate(${q})"><circle r="24" class="cap-k"/>${kabah(.98)}</g></g>
    <path d="M170-7l13 24h-26z" class="acuan-k"/><circle cx="170" cy="170" r="62" class="pusat-k"/></svg>`;
}
const putarTeks = d => Math.abs(d) <= TEPAT ? 'Menghadap kiblat' : `Putar ${Math.round(Math.abs(d))}° ke ${d > 0 ? 'kanan' : 'kiri'}`;
function gambarKompas() {
  if (!st || !$('.kompas-u')) return; const q = st.q, h = st.arah, hidup = h !== null, d = hidup ? selisih(q, h) : null, tepat = hidup && Math.abs(d) <= (st.tepat ? TEPAT + 1 : TEPAT);
  if (hidup) { st.putar += selisih(-h, mod(st.putar)); $('.putaran-k').style.transform = `rotate(${st.putar.toFixed(2)}deg)`; }
  const wadah = $('.panggung'), teks = hidup ? tepat ? 'Menghadap kiblat' : putarTeks(d) : `${mataAngin(q)}`; wadah.classList.toggle('tepat-k', tepat);
  const t = $('.tengah-ki'), isi = hidup ? `<b>${tepat ? '✓' : `${Math.round(Math.abs(d))}°`}</b><small>${tepat ? 'kiblat' : d > 0 ? 'ke kanan' : 'ke kiri'}</small>` : `<b>${koma(q, 1)}°</b><small>dari utara</small>`; if (t.dataset.h !== isi) { t.innerHTML = isi; t.dataset.h = isi; }
  const p = $('.petunjuk-k'), datar = hidup && !st.ios && st.datar < .35 && st.datar > -.2 ? ' Kamera belakang menunjuk arahnya.' : ''; if (p.textContent !== teks + datar) p.textContent = teks + datar;
  if (tepat && !st.tepat) { try { navigator.vibrate?.(60); } catch {} } st.tepat = tepat;
  const kini = Date.now(); if (hidup && kini - st.umum > 2500) { st.umum = kini; $('.dengar-k').textContent = teks; }
}
function hidupkan() {
  if (st.jalan) return; st.jalan = true;
  const terima = (mentah, info = {}) => { if (!st || !$('.kompas-u')) return matikan(); const h = mod(mentah + st.dekl + st.geser); st.mentah = mod(mentah + st.dekl); Object.assign(st, info); if (st.arah === null) { st.arah = h; st.sejak = Date.now(); kabarKompas(); } else { const b = selisih(h, st.arah); st.arah = mod(st.arah + b * (Math.abs(b) > 12 ? .35 : .14)); st.goyang = st.goyang * .95 + Math.abs(b) * .05; } if (!st.antre) { st.antre = true; requestAnimationFrame(() => { if (!st) return; st.antre = false; gambarKompas(); }); } };
  const layar = () => screen.orientation?.angle ?? (typeof window.orientation === 'number' ? window.orientation : 0);
  const ios = e => { if (typeof e.webkitCompassHeading !== 'number' || e.webkitCompassHeading < 0) return; terima(e.webkitCompassHeading + layar(), { ios: true, akurasi: e.webkitCompassAccuracy }); };
  const lain = e => { if (e.alpha === null || !(e.absolute || e.type === 'deviceorientationabsolute') || typeof e.webkitCompassHeading === 'number') return; const r = arahSensor(e.alpha, e.beta, e.gamma, layar()); terima(r.arah, { datar: r.datar }); };
  addEventListener('deviceorientation', ios); addEventListener('deviceorientationabsolute', lain); const D = 'ondeviceorientationabsolute' in window ? null : lain; if (D) addEventListener('deviceorientation', D);
  st.lepas = () => { removeEventListener('deviceorientation', ios); removeEventListener('deviceorientationabsolute', lain); if (D) removeEventListener('deviceorientation', D); };
  tungguKompas();
}
// Chrome mengirim arah tanpa izin, iPhone baru mengirim sesudah tombolnya ditekan
function tungguKompas() { clearTimeout(st.tunggu); st.tunggu = setTimeout(() => { if (st && st.arah === null && !perluIzin()) { st.tanpa = true; kabarKompas(); } }, 3000); }
const matikan = () => { if (!st) return; st.lepas?.(); clearTimeout(st.tunggu); st = null; };
addEventListener('hashchange', () => { if (!location.hash.startsWith('#kiblat')) matikan(); });
let izinK = false; // izin kompas di iPhone berlaku selama aplikasinya terbuka
const perluIzin = () => !izinK && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
function kabarKompas() {
  const e = $('.nyala-k'); if (!e || !st) return;
  e.innerHTML = st.arah !== null ? '<p>Pegang HP mendatar, lalu putar badan Anda sampai Ka\'bah berada di puncak lingkaran.</p>' : st.ditolak ? '<p>Izin kompas ditolak. Tutup dan buka lagi aplikasinya untuk mencoba lagi, atau pakai cara matahari dan peta di bawah.</p>' : st.tanpa ? '<p>Perangkat ini tidak mengirim arah kompas. Utara berada di puncak lingkaran. Pakai cara matahari atau peta di bawah.</p>' : perluIzin() ? `<button type="button" class="btn" data-aksi="nyala">Nyalakan kompas</button>` : '<p>Menunggu kompas perangkat...</p>';
  const a = $('.akurasi-k'); if (a) a.innerHTML = akurasiKompas();
}
const akurasiKompas = () => { if (st.arah === null) return st.tanpa ? 'Tidak ada kompas di perangkat ini' : 'Belum menyala'; const a = st.akurasi; if (st.ios && a >= 0) return `Galat sekitar ${Math.round(a)}°, menurut perangkat. ${a <= 10 ? 'Baik.' : a <= 20 ? 'Cukup. Gerakkan HP membentuk angka 8.' : 'Kurang baik. Jauhi logam dan gerakkan HP membentuk angka 8.'}`; return `Perangkat ini tidak memberi tahu galatnya. ${st.goyang > 4 ? 'Jarumnya goyah. Jauhi logam dan gerakkan HP membentuk angka 8.' : 'Jarumnya tenang. Tetap cocokkan sekali dengan matahari atau peta.'}`; };

/* ---------- matahari ---------- */
const kini = () => Date.now(), awalHari = tz => { const n = nomorDi(kini(), tz); let a = n * 864e5; for (let i = 0; i < 3; i++) { const s = new Intl.DateTimeFormat('sv-SE', { timeZone: tz, dateStyle: 'short', timeStyle: 'medium' }).format(a).replace(' ', 'T') + 'Z'; a -= Date.parse(s) - n * 864e5; } return a; };
export function saatIstiwa(lat, lon, jumlah = 2, dari = kini()) {
  const y = new Date(dari).getUTCFullYear(), L = []; for (const t of [y, y + 1, y + 2]) for (const atas of [true, false]) for (const x of istiwa(t, atas)) { const s = matahari(x.ms, lat, lon); if (x.ms > dari && s.tinggi > 3) L.push({ ...x, atas, tinggi: s.tinggi }); }
  return L.sort((a, b) => a.ms - b.ms).slice(0, jumlah);
}
function langitKecil(q, s) { // langit dari utara ke utara, dengan matahari dan kiblat menurut arahnya
  const x = a => 20 + mod(a) / 360 * 320, y = t => 112 - Math.max(-12, t) / 90 * 96;
  return `<svg class="langit-k" viewBox="0 0 360 146" aria-hidden="true"><defs><linearGradient id="lk" x2="0" y2="1"><stop offset="0" stop-color="${s.tinggi > 0 ? '#2F86B5' : '#101F3D'}"/><stop offset="1" stop-color="${s.tinggi > 0 ? '#BFE3EC' : '#33507A'}"/></linearGradient></defs><rect width="360" height="112" fill="url(#lk)"/><path d="M0 112h360v34H0z" fill="#17434B"/><path d="M${x(q)} 14V112" stroke="#FFCB4D" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/><path d="M${x(q + 180)} 40V112" stroke="#fff" stroke-width="1.500" stroke-dasharray="2 5" stroke-linecap="round" opacity=".7"/><g transform="translate(${x(q)} 104)">${kabah(.9)}</g>${s.tinggi > -12 ? `<g transform="translate(${x(s.az)} ${y(s.tinggi)})" ${s.tinggi < -.8 ? 'opacity=".35"' : ''}>${surya}</g>` : ''}<g font-size="13" font-weight="600" fill="#fff" text-anchor="middle">${[['U', 0], ['T', 90], ['S', 180], ['B', 270], ['U', 359.99]].map(([h, a]) => `<text x="${x(a)}" y="136">${h}</text>`).join('')}</g></svg>`;
}
const waktuPanjang = (ms, tz) => `${masehi(nomorDi(ms, tz))}, pukul ${jamDi(ms + 3e4, tz)} ${labelZona()}`;
function kartuMatahari(q) {
  const { lat, lon } = S.lok, tz = zona(), s = matahari(kini(), lat, lon), a = awalHari(tz), L = saatKiblat(a, a + 864e5, lat, lon), I = saatIstiwa(lat, lon), d = selisih(q, s.az), siang = s.tinggi > 0, sr = I[0];
  return `<h2>Dengan matahari</h2><p>Cara paling tepat, karena matahari tidak terganggu logam.</p>${langitKecil(q, s)}
    <p class="kini-m">${siang ? `Matahari sekarang di <b>${der(s.az)}</b>, ${mataAngin(s.az)}, setinggi ${Math.round(s.tinggi)}°. Kiblat berada <b>${Math.round(Math.abs(d))}° di ${d > 0 ? 'kanan' : 'kiri'}</b> matahari.` : 'Matahari sedang di bawah cakrawala.'}</p>
    ${st.arah !== null && siang && s.tinggi < 70 ? `<div class="setara-k"><p><b>Tepatkan kompas dengan matahari.</b> Pegang HP mendatar dengan sisi atasnya ke arah matahari, sampai bayangan HP jatuh lurus ke arah Anda. Jangan menatap matahari.</p><div class="aksi"><button type="button" class="btn kedua" data-aksi="setara">Sudah lurus, tepatkan</button>${st.geser ? '<button type="button" class="btn kedua" data-aksi="batalSetara">Batalkan</button>' : ''}</div><p role="status">${st.geser ? `Kompas digeser ${der(Math.abs(st.geser))} sampai halaman ini ditutup.` : ''}</p></div>` : ''}
    <h3>Bayangan kiblat hari ini</h3>${L.length ? `<ul class="saat-m">${L.map(x => `<li class="${x.ms < kini() ? 'lewat' : ''}"><b>${jamDi(x.ms, tz)}</b><span>${x.jenis === 'depan' ? 'Matahari tepat di arah kiblat. Menghadaplah ke matahari, atau ke arah yang berlawanan dengan bayangan.' : 'Matahari tepat di belakang Anda. Arah kiblat searah dengan bayangan.'}</span></li>`).join('')}</ul>` : '<p>Hari ini matahari tidak melewati garis kiblat dari tempat Anda.</p>'}
    ${sr ? `<h3>Matahari tepat ${sr.atas ? 'di atas' : 'di bawah'} Ka'bah</h3><div class="istiwa-k"><p><b>${waktuPanjang(sr.ms, tz)}</b></p><p>${sr.atas ? 'Saat itu semua bayangan di bumi membelakangi kiblat. Tegakkan tongkat, lalu tarik garis dari ujung bayangan ke tongkatnya. Itulah arah kiblat.' : 'Di tempat Anda matahari terbenam saat berada tepat di atas Ka\'bah. Gantinya waktu ini: bayangan tongkat langsung menunjuk ke kiblat.'} Selisih satu dua menit dan sehari sebelum atau sesudahnya masih sangat dekat.</p>${I[1] ? `<p>Berikutnya: ${waktuPanjang(I[1].ms, tz)}${I[1].atas !== sr.atas ? ', dengan cara sebaliknya' : ''}.</p>` : ''}</div>` : ''}`;
}

/* ---------- ketinggian ---------- */
async function ambilTinggi() {
  const l = S.lok, k = `${l.lat.toFixed(3)},${l.lon.toFixed(3)}`, u = S.utilitas; if (u.tinggi?.k === k) return;
  try { const [a, b] = k.split(','), r = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${a}&longitude=${b}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined }), j = await r.json(), m = j.elevation?.[0]; if (!Number.isFinite(m)) throw 0; u.tinggi = { k, m: Math.round(m) }; simpan(); } catch { if (u.tinggi?.k !== k) u.tinggi = { k: '', m: null }; }
  const e = $('.tinggi-k'); if (e && st) e.innerHTML = tulisTinggi();
}
const tulisTinggi = () => { const t = S.utilitas.tinggi, l = S.lok, k = `${l.lat.toFixed(3)},${l.lon.toFixed(3)}`, g = Number.isFinite(l.tinggi) ? `<small>GPS perangkat: ${Math.round(l.tinggi)} m${l.galatTinggi ? `, galat sekitar ${Math.round(l.galatTinggi)} m` : ''}</small>` : ''; return `${t?.k === k ? `${t.m.toLocaleString('id-ID')} meter di atas permukaan laut` : t && t.k === '' ? 'Belum bisa dimuat tanpa internet' : 'Memuat...'}${g}`; };
const tampakSudut = (x, a, b) => `${koma(Math.abs(x), 5)}° ${x >= 0 ? a : b}`;

export function layarKiblat() {
  matikan(); const judul = kepala('Arah Kiblat', { balik: '#utilitas' }), l = S.lok; tanda = kunciLok();
  if (!l) { app.innerHTML = `<header class="panggung f-${F}"><div class="wadah"><div class="kepala">${judul}</div><div class="tanpa-lok">${piringan(295)}</div></div></header><main class="wadah tumpuk">${mintaDulu('Arah kiblat dihitung dari tempat Anda berdiri. Hitungannya di perangkat ini.')}</main>`; pasangAksi({ lokasi: () => mintaLokasi() }); return; }
  const q = kiblat(l.lat, l.lon), g = geodesik(l.lat, l.lon), dekat = g && g.jarak < 3000, M = medan(l.lat, l.lon, (S.utilitas.tinggi?.m || 0) / 1000), gps = l.sumber === 'gps';
  st = { q, dekl: M.deklinasi, arah: null, putar: 0, geser: 0, goyang: 0, umum: 0, tepat: false };
  app.innerHTML = `<header class="panggung f-${F} kepala-kib"><div class="wadah"><div class="kepala">${judul}</div><a class="tempat-k" href="#langit">${ik('pin', 18)}<span>${tempat()}</span></a>
    <div class="badan-k">${piringan(q)}<div class="tengah-ki"></div></div><p class="petunjuk-k"></p><p class="dengar-k tersembunyi" role="status"></p><div class="nyala-k"></div></div></header>
  <main class="wadah tumpuk">
    ${dekat ? '<p class="penting-h"><b>Anda sangat dekat dengan Ka\'bah.</b> Di dalam Masjidil Haram, yang melihat Ka\'bah wajib menghadap bangunannya langsung. Ikuti Ka\'bah yang terlihat, saf, dan penanda di masjid, bukan kompas.</p>' : ''}
    <ul class="angka-u"><li><b>${der(q, 2)}</b><small>dari utara sejati</small></li><li><b>${mataAngin(q)}</b><small>arah mata angin</small></li><li><b>${g ? (g.jarak < 1e5 ? koma(g.jarak / 1000, 1) : Math.round(g.jarak / 1000).toLocaleString('id-ID')) : '-'} km</b><small>ke Ka'bah</small></li></ul>
    <section class="mata-k">${kartuMatahari(q)}</section>
    <section class="peta-ki"><h2>Dengan peta</h2><p>Garis emas menunjuk ke Ka'bah. Cocokkan dengan dinding rumah, jalan, atau masjid di sekitar Anda.</p><div class="bidang-peta" id="peta-kiblat"><button type="button" class="buka-peta" data-aksi="peta">${gambar('kiblat-u', F)}<b>Buka peta</b><small>Gambar peta diambil dari OpenStreetMap</small></button></div><div class="aksi alat-peta" hidden><button type="button" class="btn kedua" data-aksi="dekat">Bangunan saya</button><button type="button" class="btn kedua" data-aksi="jauh">Sampai Ka'bah</button></div><p class="kecil-abu ket-peta-u" hidden>Ketuk peta untuk memindahkan titik, misalnya ke sudut ruang salat Anda. <span role="status"></span></p></section>
    <section class="rinci-k"><h2>Angka lengkap</h2><dl>
      <div><dt>Titik Anda</dt><dd>${tampakSudut(l.lat, 'LU', 'LS')}, ${tampakSudut(l.lon, 'BT', 'BB')}<small>${gps ? `Dari GPS, galat sekitar ${l.akurasi || '?'} meter` : 'Titik tengah kota yang Anda pilih. Untuk hasil terbaik, pakai GPS.'}</small><button type="button" class="btn kedua kecil-b" data-aksi="lokasi">Perbarui dengan GPS</button></dd></div>
      <div><dt>Kiblat</dt><dd>${der(q, 2)}, ${mataAngin(q)}<small>Dari barat ${q >= 270 ? 'ke utara' : 'ke selatan'} ${der(Math.abs(q - 270), 2)}</small></dd></div>
      <div><dt>Di kompas jarum</dt><dd>${der(mod(q - M.deklinasi), 1)}<small>Kompas biasa menunjuk utara magnet. Di tempat Anda selisihnya ${der(Math.abs(M.deklinasi), 2)} ke ${M.deklinasi >= 0 ? 'timur' : 'barat'}. Aplikasi ini sudah memperhitungkannya.</small></dd></div>
      <div><dt>Ketinggian</dt><dd class="tinggi-k">${tulisTinggi()}</dd></div>
      <div><dt>Kompas perangkat</dt><dd class="akurasi-k">${akurasiKompas()}</dd></div>
      ${g ? `<div><dt>Hitungan pembanding</dt><dd>${der(g.arah, 2)}<small>Bila bumi dihitung agak pepat (WGS84). Selisihnya ${der(Math.abs(selisih(g.arah, q)), 2)}, tidak berpengaruh untuk salat.</small></dd></div>` : ''}</dl><p class="kecil-abu">Ketinggian tidak mengubah arah kiblat. Angkanya untuk pengetahuan, dan dipakai sedikit untuk menghitung medan magnet.</p></section>
    <section><h2>Supaya kompas tepat</h2><ol class="langkah-u"><li>Lepas casing bermagnet, dan jauhi mobil, laptop, pengeras suara, serta besi tulangan.</li><li>Gerakkan HP membentuk angka 8 beberapa kali.</li><li>Letakkan mendatar, tunggu jarumnya tenang, lalu bandingkan di dua tempat yang berjarak satu meter.</li><li>Kalau hasilnya berbeda jauh, percayai matahari dan peta.</li></ol></section>
    <section class="prosa-h"><h2>Seberapa tepat yang diperlukan</h2><p>Yang jauh dari Ka'bah wajib menghadap ke arahnya, dan tidak harus tepat ke bangunannya. Melenceng sedikit tidak membatalkan salat. Rasulullah ﷺ bersabda kepada penduduk Madinah bahwa kiblat berada di antara timur dan barat.</p><p class="dalil-h">Tirmidzi 342, Ibnu Majah 1011. ${T('https://islamqa.info/en/answers/42574', 'Penjelasan Syaikh Ibnu Utsaimin dan Lajnah Daimah')}</p><p>Di masjid, ikuti arah mihrabnya. Bila ragu, tanyakan kepada pengurusnya.</p></section></main>`;
  let P = null; const gambarTitik = (lat, lon) => { const { L, p } = P, a = kiblat(lat, lon); P.garis?.remove(); P.titik?.remove(); P.garis = L.layerGroup([L.polyline(garisBesar({ lat, lon }, KABAH), { color: '#3A2700', weight: 8, opacity: .55, interactive: false }), L.polyline(garisBesar({ lat, lon }, KABAH), { color: '#FFC53D', weight: 4.5, interactive: false })]).addTo(p); P.titik = L.marker([lat, lon], penanda(L, 'saya-p', `<i style="transform:rotate(${a.toFixed(1)}deg)"></i>`, 44, 'Titik Anda')).addTo(p); P.di = [lat, lon]; $('.ket-peta-u span').textContent = `Dari titik ini ${der(a, 2)}.`; };
  pasangAksi({
    lokasi(el) { paksa = true; el.textContent = 'Mencari...'; el.disabled = true; mintaLokasi(); }, async nyala() { try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') throw 0; izinK = true; hidupkan(); tungguKompas(); $('.nyala-k').innerHTML = '<p>Menunggu kompas perangkat...</p>'; } catch { st.ditolak = true; kabarKompas(); } },
    setara() { const s = matahari(kini(), l.lat, l.lon); st.geser = selisih(s.az, st.mentah); st.arah = s.az; $('.mata-k').innerHTML = kartuMatahari(q); gambarKompas(); }, batalSetara() { st.geser = 0; $('.mata-k').innerHTML = kartuMatahari(q); },
    async peta(el) { el.disabled = true; $('b', el).textContent = 'Memuat peta...'; try { P = await bukaPeta($('#peta-kiblat'), [l.lat, l.lon], gps ? 18 : 14); if (!P) return; P.L.marker([KABAH.lat, KABAH.lon], penanda(P.L, 'kabah-p', `<svg viewBox="-16 -18 32 36" width="34" height="38">${kabah()}</svg>`, 38, 'Ka\'bah')).addTo(P.p); $('.alat-peta').hidden = $('.ket-peta-u').hidden = false; gambarTitik(l.lat, l.lon); P.p.on('click', e => gambarTitik(e.latlng.lat, e.latlng.wrap().lng)); } catch { el.disabled = false; $('b', el).textContent = 'Peta belum bisa dimuat. Coba lagi'; } },
    dekat() { P?.p.setView(P.di, 18); }, jauh() { P?.p.fitBounds(P.L.polyline(garisBesar({ lat: P.di[0], lon: P.di[1] }, KABAH)).getBounds(), { padding: [30, 30] }); }
  });
  gambarKompas(); kabarKompas(); detakKiblat(true); ambilTinggi(); hidupkan();
}
let tanda = '', menitTerakhir = 0;
export function detakKiblat(detik) {
  if (!detik || kunciLok() !== tanda) { if (kunciLok() !== tanda || paksa && kabarLokasi !== 'cari') { const y = scrollY; paksa = false; layarKiblat(); scrollTo(0, y); if (kabarLokasi && S.lok) { const e = $('[data-aksi=lokasi]'); e?.insertAdjacentHTML('afterend', `<small role="status">${kabarLokasi}</small>`); } } return; }
  if (!st || !S.lok) return; const s = matahari(kini(), S.lok.lat, S.lok.lon), e = $('.surya-k');
  if (e) { if (s.tinggi > -1) { e.removeAttribute('hidden'); const r = 146 - Math.max(0, s.tinggi) / 90 * 62; $('.surya-t', e).setAttribute('transform', `translate(${titikP(s.az, Math.max(84, r))})`); } else e.setAttribute('hidden', ''); }
  const a = $('.akurasi-k'); if (a) { const t = akurasiKompas(); if (a.innerHTML !== t) a.innerHTML = t; }
  const m = Math.floor(kini() / 6e4) + (st.arah !== null ? .5 : 0); if (m !== menitTerakhir && !$('.mata-k')?.contains(document.activeElement)) { menitTerakhir = m; const x = $('.mata-k'); if (x) x.innerHTML = kartuMatahari(st.q); }
}
