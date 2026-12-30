// Bacaan manusia untuk hadis di Jelajahi. Rekamannya milik IslamHouse.com dan diputar dari sana: yang diambil hanya bagian hadis itu.
import { siapkanPotongan, ambilPotongan, mainkan, WADAH } from './suara.js';
import { daftarKata, hitungKata, kataPada, tungguKata } from './hadits-kata.js';
import { REKAMAN, BACAAN, LAFAZ } from '../data/hadis/bacaan.js';

const LEBIH = .6; let peta = null;
const baris = id => { if (!peta) { peta = new Map(); for (const b of BACAAN.split('\n')) if (b) peta.set(+b.slice(0, b.indexOf(' ')), b); } return peta.get(+id); };
const gabung = L => L.length > 1 ? `${L.slice(0, -1).join(', ')}${L.length > 2 ? ',' : ''} dan ${L[L.length - 1]}` : L[0];
// { nama: pembacanya, kitab, n: banyak kata tiap penggal, d: lama tiap penggal dalam sepersepuluh detik (0: tidak dibacakan), baca: { nomor penggal: lafaz yang dibaca }, bagian }
// bagian: letaknya di rekaman, { rek, f: berkas, mulai: detik, d, a dan z: penggal pertama dan terakhirnya, nama: nama simpanannya di HP }.
// Biasanya satu. Hadis yang teksnya gabungan beberapa riwayat punya beberapa bagian, masing-masing dari riwayatnya sendiri.
export function bacaan(id) {
  const b = baris(id); if (!b) return null; const X = b.split(' '), n = [], d = [], bagian = [];
  for (let i = 1; i < X.length; i += 3) {
    const a = n.length, rek = X[i][0]; for (const [, x, y] of X[i + 2].matchAll(/([a-z])(\d+)/g)) { n.push(x.charCodeAt(0) - 96); d.push(+y); }
    bagian.push({ rek, f: +X[i].slice(1), mulai: X[i + 1] / 10, d: d.slice(a), a, z: n.length - 1, nama: `${rek}-${id}${i > 1 ? `-${(i + 2) / 3}` : ''}.mp3` });
  }
  const R = bagian.map(p => REKAMAN[p.rek]), N = [...new Set(R.map(r => r.nama).filter(Boolean))]; return { nama: N.length ? gabung(R.every(r => r.nama) ? N : [...N, 'pembaca lain']) : '', kitab: gabung([...new Set(R.map(r => r.kitab))]), n, d, baca: LAFAZ[id] || null, bagian };
}
const alamat = p => REKAMAN[p.rek].u.replace(/#+/, m => String(p.f + 1).padStart(m.length, '0')), lama = p => p.d.reduce((a, x) => a + x, 0) / 10;
const awal = p => { const R = REKAMAN[p.rek]; return Array.isArray(R.awal) ? R.awal[p.f] : R.awal; }, laju = p => { const R = REKAMAN[p.rek]; return R.lajuLain?.[p.f] || R.laju; };
const bita = p => { const a = awal(p), l = laju(p); return [Math.max(a, Math.floor(a + (p.mulai - LEBIH) * l)), Math.ceil(a + (p.mulai + lama(p) + LEBIH) * l)]; };
const simpanan = p => new URL(`hadis/${p.nama}`, document.baseURI).href;
export const besar = b => b.bagian.reduce((s, p) => { const [a, z] = bita(p); return s + z - a; }, 0);
// hasilnya [alamat bunyi, detik rekaman pada awal bunyi itu]. Kalau potongannya gagal diambil, rekamannya diputar langsung dari situsnya.
const siapkanBagian = p => { const [a, z] = bita(p); return siapkanPotongan(simpanan(p), alamat(p), a, z).then(u => [u, (a - awal(p)) / laju(p)]).catch(e => { if (navigator.onLine === false) throw e; return [alamat(p), 0]; }); };
// penggal yang dibaca di satu bagian, beserta detik awal dan akhirnya di potongan rekamannya. dasar: detik rekaman pada awal potongan itu.
const letakPenggal = (p, dasar) => { let t = p.mulai - dasar; return p.d.map((d, i) => { const a = t; t += d / 10; return { k: i + p.a, a, z: t, ada: d > 2 }; }).filter(x => x.ada); };
// b.teks: kata tiap penggal (kataDibaca), dipasang halaman yang menampilkan hadisnya
export const siapkanBacaan = b => Promise.all(b.bagian.map(async p => { const [u, d] = await siapkanBagian(p); if (b.teks && d) hitungKata(simpanan(p), letakPenggal(p, d), b.teks); return [u, d]; }));
export async function simpanBacaan(b) { const w = await caches.open(WADAH); for (const p of b.bagian) if (!await w.match(simpanan(p))) await w.put(simpanan(p), new Response(await ambilPotongan(alamat(p), ...bita(p)), { headers: { 'Content-Type': 'audio/mpeg' } })); }
export async function hapusBacaan(b) { const w = await caches.open(WADAH); for (const p of b.bagian) await w.delete(simpanan(p)); }
// nama semua bacaan yang ada di HP. Bacaan lama yang rekamannya sudah diganti dibuang. Simpanan 39 hadis pilihan (nomor 1 sampai 42, js/hadits.js) tidak disentuh.
export const tersimpan = async () => {
  const ada = new Set(); try { const w = await caches.open(WADAH); for (const r of await w.keys()) { const m = /\/hadis\/([a-z]-(\d{3,})(?:-\d+)?\.mp3)$/.exec(r.url); if (!m) continue; if (bacaan(m[2])?.bagian.some(p => p.nama === m[1])) ada.add(m[1]); else await w.delete(r); } } catch {} return ada;
};
export const lengkap = (b, ada) => b.bagian.every(p => ada.has(p.nama));
function bunyikanBagian(p, a, z, { tiap, selesai, teks }) {
  const T = [0]; for (const x of p.d) T.push(T[T.length - 1] + x / 10); let dasar = 0, lalu = ''; const kata = t => { const x = teks && kataPada(daftarKata(simpanan(p), letakPenggal(p, dasar), teks), t, a + p.a, z + p.a); return x && [x[1] - p.a, x[2]]; };
  mainkan(siapkanBagian(p).then(async ([u, d]) => { dasar = d; if (teks && d) await tungguKata(hitungKata(simpanan(p), letakPenggal(p, d), teks)); return u; }), () => ({ wajib: !dasar,
    dari: Math.max(0, (p.mulai + T[a] - dasar) * 1000), sampai: (p.mulai + T[z + 1] - dasar) * 1000, selesai,
    tiap: tiap && (t => { if (t === Infinity) return; const c = t / 1000 + dasar - p.mulai + .06, w = kata(t / 1000 + .03); let k = a; while (k < z && T[k + 1] <= c) k++; const [q, i] = w || [k, -1]; if (`${q}.${i}` !== lalu) { lalu = `${q}.${i}`; tiap(q, i); } })
  }));
}
// bunyikan penggal a sampai z, satu bagian sesudah yang lain. tiap(k, i): nomor penggal dan nomor kotak kata yang sedang dibaca
export function bunyikanBacaan(b, a = 0, z = b.n.length - 1, { tiap, selesai } = {}) {
  const L = b.bagian.filter(p => p.z >= a && p.a <= z && b.d.slice(Math.max(a, p.a), Math.min(z, p.z) + 1).some(Boolean));
  const mulai = i => { const p = L[i]; bunyikanBagian(p, Math.max(a, p.a) - p.a, Math.min(z, p.z) - p.a, { teks: b.teks, tiap: tiap && ((k, i) => tiap(k + p.a, i)), selesai: i + 1 < L.length ? () => mulai(i + 1) : selesai }); };
  if (L.length) mulai(0);
}
