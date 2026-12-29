// Bacaan manusia untuk hadis di Jelajahi. Rekamannya milik IslamHouse.com dan diputar dari sana: yang diambil hanya bagian hadis itu.
import { siapkanPotongan, ambilPotongan, mainkan, WADAH } from './suara.js';
import { REKAMAN, BACAAN, LAFAZ } from '../data/hadis/bacaan.js';

export { REKAMAN };
const LEBIH = .6; let peta = null;
const baris = id => { if (!peta) { peta = new Map(); for (const b of BACAAN.split('\n')) if (b) peta.set(+b.slice(0, b.indexOf(' ')), b); } return peta.get(+id); };
export const adaBacaan = id => !!baris(id);
// { rek, f: berkas, mulai: detik, n: banyak kata tiap penggal, d: lama tiap penggal dalam sepersepuluh detik, baca: { nomor penggal: lafaz yang dibaca } }
export function bacaan(id) {
  const b = baris(id); if (!b) return null; const [, asal, mulai, p] = b.split(' '), n = [], d = [];
  for (const [, x, y] of p.matchAll(/([a-z])(\d+)/g)) { n.push(x.charCodeAt(0) - 96); d.push(+y); }
  return { id: +id, rek: asal[0], f: +asal.slice(1), mulai: mulai / 10, n, d, baca: LAFAZ[id] || null };
}
const alamat = b => REKAMAN[b.rek].u.replace(/#+/, m => String(b.f + 1).padStart(m.length, '0')), lama = b => b.d.reduce((a, x) => a + x, 0) / 10;
const awal = b => { const R = REKAMAN[b.rek]; return Array.isArray(R.awal) ? R.awal[b.f] : R.awal; }, laju = b => { const R = REKAMAN[b.rek]; return R.lajuLain?.[b.f] || R.laju; };
const bita = b => { const a = awal(b), l = laju(b); return [Math.max(a, Math.floor(a + (b.mulai - LEBIH) * l)), Math.ceil(a + (b.mulai + lama(b) + LEBIH) * l)]; };
const nama = b => new URL(`hadis/${b.rek}-${b.id}.mp3`, document.baseURI).href;
export const besar = b => { const [a, z] = bita(b); return z - a; };
// hasilnya [alamat bunyi, detik rekaman pada awal bunyi itu]. Kalau potongannya gagal diambil, rekamannya diputar langsung dari situsnya.
export const siapkanBacaan = b => { const [a, z] = bita(b); return siapkanPotongan(nama(b), alamat(b), a, z).then(u => [u, (a - awal(b)) / laju(b)]).catch(e => { if (navigator.onLine === false) throw e; return [alamat(b), 0]; }); };
export async function simpanBacaan(b) { const w = await caches.open(WADAH), a = nama(b); if (!await w.match(a)) await w.put(a, new Response(await ambilPotongan(alamat(b), ...bita(b)), { headers: { 'Content-Type': 'audio/mpeg' } })); }
export const hapusBacaan = async b => (await caches.open(WADAH)).delete(nama(b));
export const tersimpan = async () => { try { return new Set((await (await caches.open(WADAH)).keys()).map(r => /\/hadis\/[a-z]-(\d+)\.mp3$/.exec(r.url)?.[1]).filter(Boolean).map(Number)); } catch { return new Set(); } };
// bunyikan penggal a sampai z. tiap(k): nomor penggal yang sedang dibaca
export function bunyikanBacaan(b, a = 0, z = b.n.length - 1, { tiap, selesai } = {}) {
  const T = [0]; for (const x of b.d) T.push(T[T.length - 1] + x / 10); let dasar = 0, lalu = -1;
  mainkan(siapkanBacaan(b).then(([u, d]) => { dasar = d; return u; }), () => ({ wajib: !dasar,
    dari: Math.max(0, (b.mulai + T[a] - dasar) * 1000), sampai: (b.mulai + T[z + 1] - dasar) * 1000, selesai,
    tiap: tiap && (t => { if (t === Infinity) return; const c = t / 1000 + dasar - b.mulai + .06; let k = a; while (k < z && T[k + 1] <= c) k++; if (k !== lalu) { lalu = k; tiap(k); } })
  }));
}
