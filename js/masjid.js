// Masjid Terdekat: data OpenStreetMap lewat Overpass, dicari hanya sesudah diminta
import { app, $, S, simpan, ik, esc, koma, kepala, pasangAksi } from './alat.js';
import { berikutnya, sisa, jamDi, kabarLokasi, mintaLokasi, tempat, rapi } from './langit.js';
import { gambar } from './gambar.js';
import { kiblat, jarakBola, mataAngin } from './hisab.js';
import { mintaDulu } from './kiblat.js';
import { bukaPeta, penanda } from './peta.js';

const F = 'utilitas', KUNCI = 'dengar-paham-masjid', SERVER = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'], RADIUS = [1000, 2000, 5000, 10000], UMUR = 3 * 864e5;
const T = (u, t) => `<a class="tautan" href="${u}" target="_blank" rel="noopener">${t}</a>`;
let data = null, status = '', saring = '', banyak = 12, P = null, tanda = '', urutan = 0;
const radius = () => RADIUS.includes(S.utilitas.radius) ? S.utilitas.radius : 2000, kunciLok = () => S.lok ? `${S.lok.lat.toFixed(3)},${S.lok.lon.toFixed(3)}` : 'kosong ' + kabarLokasi;
export const lupakanMasjid = () => { data = null; try { localStorage.removeItem(KUNCI); } catch {} };
const angkaSah = (x, m) => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= m;
function rapikan(e) { // isi dari luar: hanya angka dan tulisan pendek yang sudah dibersihkan
  const g = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon; if (!angkaSah(lat, 90) || !angkaSah(lon, 180)) return null;
  const nama = rapi(g['name:id'] || g.name || ''), musala = /^(mus(h)?(o|a)l+a|langgar|surau|prayer)/i.test(nama) || g.place_of_worship === 'musalla' || g['building'] === 'prayer_room';
  return [nama, lat, lon, musala ? 1 : 0, rapi([g['addr:street'], g['addr:housenumber']].filter(Boolean).join(' ') || g['addr:full'] || ''), (g.wheelchair === 'yes' ? 'k' : '') + (g['toilets'] === 'yes' ? 't' : '') + (g.female === 'yes' || g['female'] === 'separate' ? 'w' : ''), `${{ node: 'n', way: 'w', relation: 'r' }[e.type] || 'n'}${Math.floor(+e.id) || 0}`];
}
function baca() { if (data) return data; try { const j = JSON.parse(localStorage.getItem(KUNCI)); if (j && angkaSah(j.lat, 90) && angkaSah(j.lon, 180) && RADIUS.includes(j.r) && typeof j.t === 'number' && Array.isArray(j.L)) data = { ...j, L: j.L.filter(x => Array.isArray(x) && angkaSah(x[1], 90) && angkaSah(x[2], 180)).map(x => [rapi(x[0]), x[1], x[2], x[3] ? 1 : 0, rapi(x[4]), String(x[5] || '').replace(/[^ktw]/g, ''), String(x[6] || '').replace(/[^nwr0-9]/g, '')]) }; } catch {} return data; }
const cocok = d => d && S.lok && jarakBola(d.lat, d.lon, S.lok.lat, S.lok.lon) < 1000 && d.r >= radius();
async function cari(paksa) {
  const l = S.lok, r = radius(), no = ++urutan; if (!l) return; if (!paksa && cocok(baca()) && Date.now() - data.t < UMUR) { status = ''; return gambarDaftar(); }
  status = 'muat'; gambarDaftar(); const lat = +l.lat.toFixed(3), lon = +l.lon.toFixed(3), q = `[out:json][timeout:25];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${r + 150},${lat},${lon});out center tags;`;
  for (const u of SERVER) try {
    const x = await fetch(u, { method: 'POST', body: new URLSearchParams({ data: q }), signal: AbortSignal.timeout ? AbortSignal.timeout(28000) : undefined }); if (!x.ok) throw new Error(x.status); const j = await x.json(); if (!Array.isArray(j.elements) || /runtime error/i.test(j.remark || '')) throw 0; if (no !== urutan) return;
    data = { lat, lon, r, t: Date.now(), L: j.elements.map(rapikan).filter(Boolean) }; try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch {} status = ''; return gambarDaftar();
  } catch { if (no !== urutan) return; }
  status = 'gagal'; gambarDaftar();
}
const daftar = () => { const l = S.lok, d = baca(); if (!cocok(d)) return []; const s = saring.trim().toLowerCase(); return d.L.map(x => ({ nama: x[0], lat: x[1], lon: x[2], musala: x[3], jalan: x[4], f: x[5], id: x[6], j: jarakBola(l.lat, l.lon, x[1], x[2]) })).filter(x => x.j <= radius() && (!s || `${x.nama} ${x.jalan}`.toLowerCase().includes(s))).sort((a, b) => a.j - b.j); };
const jauh = m => m < 1000 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${koma(m / 1000)} km`, menit = m => Math.max(1, Math.round(m * 1.3 / 75));
const namaM = x => x.nama ? esc(x.nama) : x.musala ? 'Musala tanpa nama di peta' : 'Masjid tanpa nama di peta';
const rute = x => /iPad|iPhone|Macintosh/.test(navigator.userAgent) ? `https://maps.apple.com/?daddr=${x.lat},${x.lon}` : `https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lon}`;
function kartu(x, i) { const a = kiblat(S.lok.lat, S.lok.lon, x); return `<li id="m-${x.id}" class="${i ? '' : 'pertama'}"><span class="arah-m" aria-hidden="true"><svg viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="22" class="alas-m"/><text x="24" y="9.500">U</text><path d="M24 12l7.500 21L24 28.500 16.500 33z" transform="rotate(${a.toFixed(0)} 24 24)"/></svg></span><div class="nama"><b>${namaM(x)}</b><small>${jauh(x.j)} ke arah ${mataAngin(a).toLowerCase()}${x.j < 2500 ? `, jalan kaki sekitar ${menit(x.j)} menit` : ''}</small>${x.jalan ? `<small>${esc(x.jalan)}</small>` : ''}${x.f ? `<small>${[x.f.includes('w') ? 'Tempat wanita' : '', x.f.includes('t') ? 'Toilet' : '', x.f.includes('k') ? 'Bisa kursi roda' : ''].filter(Boolean).join(', ')}</small>` : ''}</div><a class="btn rute-m" href="${rute(x)}" target="_blank" rel="noopener" aria-label="Rute ke ${namaM(x)}">Rute</a></li>`; }
function gambarDaftar() {
  const e = $('.hasil-m'); if (!e) return; const L = daftar(), d = data, r = radius(), lanjut = RADIUS[RADIUS.indexOf(r) + 1], umur = d ? Math.floor((Date.now() - d.t) / 864e5) : 0;
  const muat = status === 'muat' && !L.length;
  e.innerHTML = muat ? `<div class="muat-m" role="status">${gambar('masjid-u', F)}<p>Mencari masjid di sekitar Anda...</p><i></i><i></i><i></i></div>` : status === 'gagal' && !L.length ? `<div class="kosong-m" role="status"><p><b>Server petanya belum menjawab.</b> Bisa karena sedang ramai atau internet terputus.</p><div class="aksi"><button type="button" class="btn" data-aksi="cari">Coba lagi</button><a class="btn kedua" href="https://www.google.com/maps/search/masjid/@${S.lok.lat.toFixed(4)},${S.lok.lon.toFixed(4)},15z" target="_blank" rel="noopener">Cari di Google Maps</a></div></div>`
    : L.length ? `<h2 tabindex="-1">${L.length} masjid dan musala dalam ${r / 1000} km</h2>${status === 'gagal' ? `<p class="kecil-abu" role="status">Server petanya belum menjawab. Ini daftar ${umur ? `${umur} hari lalu` : 'yang tersimpan'}.</p>` : ''}<ol class="daftar-m">${L.slice(0, banyak).map(kartu).join('')}</ol>${L.length > banyak ? `<div class="aksi"><button type="button" class="btn kedua" data-aksi="lagi">Tampilkan ${Math.min(12, L.length - banyak)} lagi</button></div>` : ''}`
      : cocok(d) ? `<div class="kosong-m" role="status"><p><b>${saring ? `Tidak ada yang cocok dengan “${esc(saring)}”.` : `Belum ada masjid yang tercatat dalam ${r / 1000} km.`}</b></p>${!saring && lanjut ? `<div class="aksi"><button type="button" class="btn" data-aksi="radius" data-r="${lanjut}">Cari sampai ${lanjut / 1000} km</button></div>` : ''}</div>` : '';
  const c = $('.saring-m'); if (c) c.hidden = !(cocok(d) && d.L.length > 6); const p = $('.peta-m'); if (p) p.hidden = !L.length; const m = $('.mulai-m'); if (m) m.hidden = !!(status || cocok(d)); pasangPin(L);
}
function pasangPin(L) { if (!P) return; P.pin?.remove(); P.pin = P.L.layerGroup(L.slice(0, 150).map((x, i) => P.L.marker([x.lat, x.lon], { ...penanda(P.L, `masjid-p ${x.musala ? 'kecil' : ''}`, i < 9 ? `<b>${i + 1}</b>` : '', x.musala ? 26 : 32, x.nama || 'Masjid'), zIndexOffset: 500 - i }).bindPopup(`<b>${namaM(x)}</b><br>${jauh(x.j)}<br><a href="${rute(x)}" target="_blank" rel="noopener">Buka rute</a>`))).addTo(P.p); }

export function layarMasjid() {
  const l = S.lok, b = berikutnya(); P = null; banyak = 12; saring = ''; tanda = kunciLok();
  app.innerHTML = `<header class="panggung f-${F} kepala-mas"><div class="wadah"><div class="kepala">${kepala('Masjid Terdekat', { balik: '#utilitas' })}</div>${l ? `<a class="tempat-k" href="#langit">${ik('pin', 18)}<span>${tempat()}</span></a>` : ''}
    <div class="isi-mas">${gambar('masjid-u', F, 'besar-u')}<div>${b ? `<p class="kecil-h">Menuju ${b.nama}, pukul ${jamDi(b.waktu)}</p><p class="besar-h hitung-m">${sisa(b.waktu - Date.now()).teks}</p>` : '<p class="besar-h">Salat berjemaah</p>'}<p>Salat berjemaah lebih utama 27 derajat daripada salat sendirian.</p><small>Bukhari 645, Muslim 650</small></div></div></div></header>
  <main class="wadah tumpuk mas-u">${!l ? mintaDulu('Masjid dicari di sekitar tempat Anda berada.') : `
    <section class="cari-m"><div class="ruas" role="group" aria-label="Jarak pencarian">${RADIUS.map(r => `<button type="button" data-aksi="radius" data-r="${r}" aria-pressed="${r === radius()}">${r / 1000} km</button>`).join('')}</div>
      <div class="mulai-m"><div class="aksi"><button type="button" class="btn" data-aksi="cari">Cari masjid di sekitar saya</button></div><p class="kecil-abu">Titik Anda dibulatkan sampai sekitar 100 meter, lalu dikirim ke server OpenStreetMap di Eropa.</p></div>
      <label class="kolom-cari saring-m" hidden>${ik('cari', 22)}<input type="search" placeholder="Saring nama masjid atau jalan" aria-label="Saring nama masjid atau jalan" autocomplete="off"></label></section>
    <section class="peta-m" hidden><div class="bidang-peta" id="peta-masjid"><button type="button" class="buka-peta" data-aksi="peta">${gambar('masjid-u', F)}<b>Lihat di peta</b><small>Gambar peta diambil dari OpenStreetMap</small></button></div></section>
    <section class="hasil-m" aria-live="polite"></section>
    <p class="ingat">Data dari ${T('https://www.openstreetmap.org/copyright', 'OpenStreetMap contributors')}, dikumpulkan sukarelawan, jadi bisa belum lengkap. Jaraknya garis lurus. Jam buka dan jadwal iqamah tidak tercatat. Masjid Anda belum ada? ${T(`https://www.openstreetmap.org/note/new#map=18/${l.lat.toFixed(4)}/${l.lon.toFixed(4)}`, 'Tambahkan di peta')}.</p>`}</main>`;
  pasangAksi({
    lokasi: () => mintaLokasi(), cari: () => cari(true), lagi() { const n = banyak; banyak += 12; gambarDaftar(); $(`.daftar-m li:nth-child(${n + 1}) a`)?.focus({ preventScroll: true }); },
    radius(el) { S.utilitas.radius = +el.dataset.r; simpan(); banyak = 12; app.querySelectorAll('.cari-m .ruas button').forEach(x => x.setAttribute('aria-pressed', +x.dataset.r === radius())); if (!$('.mulai-m').hidden) return; cari().then(() => P && P.p.fitBounds(P.L.latLng(S.lok.lat, S.lok.lon).toBounds(radius() * 1.6))); },
    async peta(el) { el.disabled = true; $('b', el).textContent = 'Memuat peta...'; try { P = await bukaPeta($('#peta-masjid'), [S.lok.lat, S.lok.lon], 15); if (!P) return; P.L.marker([S.lok.lat, S.lok.lon], { ...penanda(P.L, 'di-sini-p', '', 24, 'Anda di sini'), zIndexOffset: 900 }).addTo(P.p); pasangPin(daftar()); const L = daftar().slice(0, 6); if (L.length) P.p.fitBounds(P.L.latLngBounds([[S.lok.lat, S.lok.lon], ...L.map(x => [x.lat, x.lon])]), { padding: [36, 36], maxZoom: 17 }); } catch { P = null; el.disabled = false; $('b', el).textContent = 'Peta belum bisa dimuat. Coba lagi'; } }
  });
  if (!l) return; $('.saring-m input').addEventListener('input', e => { saring = e.target.value.slice(0, 60); banyak = 12; gambarDaftar(); }); status = ''; gambarDaftar(); if (cocok(baca()) && Date.now() - data.t >= UMUR) cari(true);
}
export function detakMasjid() { if (kunciLok() !== tanda) return layarMasjid(); const b = berikutnya(), e = $('.hitung-m'); if (b && e) { const t = sisa(b.waktu - Date.now()).teks; if (e.textContent !== t) e.textContent = t; } }
