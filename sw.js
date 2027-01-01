// Menyimpan kerangka aplikasi supaya tetap terbuka tanpa internet.
// Berkas suara tidak disimpan di sini. js/suara.js menyimpannya sesudah diputar atau saat pengguna menekan "Simpan" di Pengaturan.
const AWALAN = 'dengar-paham-aplikasi-', VERSI = AWALAN + 'a86be497f1';
const ISI = [ "./", "style.css", "leaflet.css", "manifest.webmanifest", "data/arab/indeks.js", "data/arab/isi-1.js", "data/arab/isi-2.js", "data/arab/isi-3.js", "data/ayat.js", "data/daftar-suara.js", "data/doa/hadis.js", "data/doa/quran.js", "data/fikih/bacaan-lafaz.js", "data/fikih/bacaan.js", "data/fikih/daftar.js", "data/fikih/haji.js", "data/fikih/puasa.js", "data/fikih/salat.js", "data/fikih/suara.js", "data/fikih/sunah-lafaz.js", "data/fikih/sunah.js", "data/fikih/tata.js", "data/fikih/thaharah.js", "data/fikih/zakat.js", "data/gerhana.js", "data/hadis/arbain.js", "data/hadis/bacaan.js", "data/hadis/daftar.js", "data/hadis/indeks.js", "data/irab/indeks.js", "data/irab/isi-1.js", "data/irab/isi-2.js", "data/irab/isi-3.js", "data/irab/mesin.js", "data/kajian.js", "data/kalender.js", "data/kampus.js", "data/kata/kursus.js", "data/kata/nahwu.js", "data/kata/umum.js", "data/kerap.js", "data/kursus/bagian-1.js", "data/kursus/bagian-2.js", "data/kursus/bagian-3.js", "data/kursus/bagian-4.js", "data/kursus/bagian-5.js", "data/kursus/indeks.js", "data/kursus/lampiran.js", "data/kursus/pembuka.js", "data/kursus/sekarang.js", "data/kursus/suara.js", "data/muamalah/daftar.js", "data/muamalah/hewan.js", "data/muamalah/keluarga.js", "data/muamalah/makanan.js", "data/muamalah/pengadilan.js", "data/muamalah/suara.js", "data/muamalah/tata.js", "data/muamalah/transaksi.js", "data/nahwu/indeks.js", "data/nahwu/isi.js", "data/nahwu/lain.js", "data/percakapan.js", "data/quran.js", "data/radio.js", "data/sharaf/fiil.js", "data/sharaf/indeks.js", "data/sharaf/isi-1.js", "data/sharaf/isi-2.js", "data/sharaf/isi-3.js", "data/sharaf/keluarga.js", "data/suara.js", "data/surat.js", "data/versi.js", "fonts/amiri-quran.woff2", "fonts/el-messiri.woff2", "fonts/noto-naskh-arabic.woff2", "fonts/readex-pro-titik.woff2", "fonts/readex-pro.woff2", "icons/ikon-180.png", "icons/ikon-192.png", "icons/ikon-512.png", "js/adhan.js", "js/alat.js", "js/app.js", "js/baca.js", "js/beranda.js", "js/bingkai.js", "js/bunyi.js", "js/cari-arab.js", "js/cari-mesin.js", "js/cari.js", "js/dialog.js", "js/doa-suara.js", "js/doa.js", "js/fikih-bacaan.js", "js/fikih-gambar.js", "js/fikih-inti.js", "js/fikih-rupa.js", "js/fikih-sunah-gambar.js", "js/fikih-sunah.js", "js/fikih.js", "js/gambar.js", "js/gerhana.js", "js/hadits-bacaan.js", "js/hadits-isi.js", "js/hadits-jelajah.js", "js/hadits-kata.js", "js/hadits-sumber.js", "js/hadits.js", "js/hisab.js", "js/hub.js", "js/ibadah.js", "js/ingat.js", "js/irab-bagan.js", "js/irab-gambar.js", "js/irab.js", "js/kajian.js", "js/kalender.js", "js/kerap.js", "js/ketentuan.js", "js/kiblat.js", "js/kunci-kata.js", "js/kursus.js", "js/langit.js", "js/latihan.js", "js/leaflet.js", "js/magnet.js", "js/masjid.js", "js/muamalah-alat.js", "js/muamalah-gambar.js", "js/muamalah-ikon.js", "js/muamalah.js", "js/mushaf.js", "js/nahwu.js", "js/papan.js", "js/pelindung.js", "js/perkata.js", "js/peta.js", "js/program.js", "js/quran.js", "js/radio-ikon.js", "js/radio-mesin.js", "js/radio-ukur.js", "js/radio.js", "js/rihlah-adegan.js", "js/rihlah.js", "js/selaras-kerja.js", "js/selaras-model.js", "js/selaras.js", "js/sharaf-gambar.js", "js/sharaf-mesin.js", "js/sharaf-soal.js", "js/sharaf.js", "js/suara.js", "js/tentang.js", "js/tes-pekan.js", "js/ukur.js", "js/ulangan.js", "js/utilitas.js", "js/waris.js" ];
// Isi yang besar disimpan saat pertama kali dibuka, jadi tidak semuanya diunduh di awal:
// surat di luar Al-Fatihah dan Juz 30 beserta bahan pencarian ayat, dan arti per kata hadis.
const LAMBAT = [['dengar-paham-surat-', 'd32253b0f3', ['data/surat/', 'data/cari/']], ['dengar-paham-arti-', 'e50fef0761', ['data/hadis/arti/']]].map(([awalan, versi, jalur]) => ({ awalan, nama: awalan + versi, jalur }));
const AKAR = new URL('./', self.location).pathname, BERKAS = new Set(ISI.map(u => new URL(u, self.location).pathname));
// Aplikasi lain di alamat yang sama bisa menghapus simpanan ini, jadi yang hilang diisi lagi saat ada internet.
let mengisi = null;
const lengkapi = () => mengisi = mengisi || (async () => {
  const c = await caches.open(VERSI), antre = [...ISI];
  await Promise.all([1, 2, 3, 4, 5, 6].map(async () => { while (antre.length) { const u = antre.shift(); if (!await c.match(u)) await c.add(new Request(u, { cache: 'reload' })).catch(() => {}); } }));
})().finally(() => { mengisi = null; });
// Internet sering putus sesaat. Berkas yang gagal dicoba sampai lima kali, delapan berkas sekaligus, supaya satu yang putus tidak membatalkan semuanya.
const jeda = ms => new Promise(r => setTimeout(r, ms));
async function ambil(u) { for (let k = 1; ; k++) try { const r = await fetch(new Request(u, { cache: 'reload' }), AbortSignal.timeout ? { signal: AbortSignal.timeout(45000) } : {}); if (!r.ok) throw new Error(`${u} ${r.status}`); return [u, r.headers.get('Content-Type') || '', await r.arrayBuffer()]; } catch (e) { if (k === 5) throw e; await jeda(500 * k); } }
async function ambilSemua() { const antre = [...ISI], hasil = []; await Promise.all(Array.from({ length: 8 }, async () => { while (antre.length) hasil.push(await ambil(antre.shift())); })); return hasil; }
async function pasangSemua() { const semua = await ambilSemua(), c = await caches.open(VERSI); for (const [u, jenis, isi] of semua) await c.put(u, new Response(isi, { headers: { 'Content-Type': jenis } })); }
self.addEventListener('install', e => e.waitUntil(pasangSemua().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(AWALAN) && k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(pindahLambat)
));
// yang sudah pernah dibuka tetap ada tanpa internet sesudah aplikasinya diperbarui
async function pindahLambat() {
  for (const { awalan, nama } of LAMBAT) for (const k of (await caches.keys()).filter(k => k.startsWith(awalan) && k !== nama)) {
    const lama = await caches.open(k), baru = await caches.open(nama);
    for (const r of await lama.keys()) try { await baru.add(new Request(r.url, { cache: 'reload' })); } catch { const x = await lama.match(r); if (x) await baru.put(r, x); }
    await caches.delete(k);
  }
}
// Tombol Reset di halaman Tentang: semua berkas diambil ulang dari server. Yang lama baru diganti sesudah semuanya terambil.
self.addEventListener('message', e => {
  if (e.data !== 'ambil-ulang') return;
  e.waitUntil((async () => {
    try {
      await pasangSemua();
      for (const { nama } of LAMBAT) { const s = await caches.open(nama); for (const r of await s.keys()) await s.add(new Request(r.url, { cache: 'reload' })).catch(() => {}); }
      e.ports[0].postMessage('beres');
    } catch { e.ports[0].postMessage('gagal'); }
  })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), halaman = u.pathname === AKAR || u.pathname === AKAR + 'index.html';
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const lambat = LAMBAT.find(l => l.jalur.some(j => u.pathname.startsWith(AKAR + j)));
  if (lambat) {
    e.respondWith((async () => { const c = await caches.open(lambat.nama), ada = await c.match(e.request, { ignoreSearch: true }); if (ada) return ada; const r = await fetch(new Request(e.request, { cache: 'no-cache' })); if (r.ok) { const s = r.clone(); e.waitUntil(c.put(u.origin + u.pathname, s).catch(() => {})); } return r; })());
    return;
  }
  if (!(halaman || BERKAS.has(u.pathname))) return;
  e.respondWith((async () => {
    const ada = await (await caches.open(VERSI)).match(halaman ? './' : e.request, { ignoreSearch: true });
    if (ada) return ada;
    e.waitUntil(lengkapi());
    return fetch(e.request);
  })());
});
