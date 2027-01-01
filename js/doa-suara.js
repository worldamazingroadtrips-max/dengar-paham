// Suara Modul Do'a. Doa hadis dan dzikir: rekaman bacaan manusia milik IslamHouse.com, diputar dari sana, hanya bagian doanya.
// Doa Al-Qur'an: bacaan qari yang dipilih di Pengaturan. Tidak ada suara buatan komputer di modul ini.
import { S, $, $$ } from './alat.js';
import { siapkanPotongan, ambilPotongan, mainkan, siapkanAyat, putarPenggal, berhenti, sedangMain, WADAH } from './suara.js';
import { REKAMAN } from '../data/hadis/bacaan.js';

const HISN = { nama: 'Hamad ad-Duraihim', kitab: 'Hisnul Muslim', laju: 8000, awal: 48340, u: 'https://d1.islamhouse.com/data/ar/ih_sounds/chain_01/Hisn_Almuslim/Hisn_Almuslim_AlDuraihim/ar_###_Hisn_Almuslim_AlDuraihim.mp3' };
const LEBIH = .5, tiga = n => String(n).padStart(3, '0'), nomor = r => +r.slice(1);
const rek = r => r[0] === 'h' ? HISN : REKAMAN[r[0]], alamat = r => r[0] === 'h' ? HISN.u.replace('###', tiga(nomor(r))) : REKAMAN[r[0]].u.replace(/#+/, m => String(nomor(r) + 1).padStart(m.length, '0'));
const awal = r => { const R = rek(r); return Array.isArray(R.awal) ? R.awal[nomor(r)] : R.awal; }, laju = r => rek(r).lajuLain?.[nomor(r)] || rek(r).laju;
export const pembaca = d => [...new Set((d.f || []).flatMap(f => f[2].map(s => s[0])).map(r => `${rek(r).nama || 'Pembaca IslamHouse.com'}, ${rek(r).kitab}`))];
export const adaSuara = d => !!d.q || d.f.some(f => f[2].length);

// deretan bacaan yang bersambung: { r, a, z, L: [[detik mulai, penggal, kata]] }
function deret(d, p0 = 0, p1 = d.f.length - 1) {
  const D = []; for (let p = p0; p <= p1; p++) for (const [r, i, c, putus] of d.f[p][2]) { // putus: ada kata di rekaman yang dilewati, jadi tidak disambung dengan bagian sebelumnya
    const L = []; let t = c[0]; for (let k = 0; k < c.length - 1; k++) { if (k) t += c[k]; L.push([t / 100, p, i + k]); } const z = (t + c[c.length - 1]) / 100, x = D[D.length - 1];
    if (x && !putus && x.r === r && L[0][0] - x.z < 2.4 && L[0][0] - x.z > -.1) { x.z = z; x.L.push(...L); } else D.push({ r, a: L[0][0], z, L });
  } return D;
}
// satu potongan rekaman untuk satu doa. Kalau bagiannya berjauhan, dibuat beberapa potongan.
const ingat = new Map();
function potongan(d) {
  if (ingat.has(d.id)) return ingat.get(d.id); const P = [];
  for (const x of deret(d)) { const p = P.find(y => y.r === x.r && x.a - y.z < 12 && y.a - x.z < 12); if (p) { p.a = Math.min(p.a, x.a); p.z = Math.max(p.z, x.z); } else P.push({ r: x.r, a: x.a, z: x.z }); }
  P.forEach((p, n) => { const l = laju(p.r), w = awal(p.r); p.dari = Math.max(w, Math.floor(w + (p.a - LEBIH) * l)); p.sampai = Math.ceil(w + (p.z + LEBIH) * l); p.dasar = (p.dari - w) / l; p.nama = new URL(`doa/${d.id}-${p.r}-${n}.mp3`, document.baseURI).href; });
  ingat.set(d.id, P); return P;
}
const ambil = p => siapkanPotongan(p.nama, alamat(p.r), p.dari, p.sampai).then(u => [u, p.dasar]).catch(e => { if (navigator.onLine === false) throw e; return [alamat(p.r), 0]; });
export const siapkanDoa = d => { if (d.q) { for (let n = d.q[1]; n <= d.q[2]; n++) siapkanAyat(S.set.qari, d.q[0], n).catch(() => {}); } else for (const p of potongan(d)) ambil(p).catch(() => {}); };
export const besarDoa = L => L.filter(d => !d.q).reduce((s, d) => s + potongan(d).reduce((a, p) => a + p.sampai - p.dari, 0), 0);
export async function simpanDoa(L, kabar) { const w = await caches.open(WADAH); let n = 0; for (const d of L) { if (!d.q) for (const p of potongan(d)) if (!await w.match(p.nama)) await w.put(p.nama, new Response(await ambilPotongan(alamat(p.r), p.dari, p.sampai), { headers: { 'Content-Type': 'audio/mpeg' } })); kabar?.(++n, L.length); } }
export async function hapusDoa(L) { const w = await caches.open(WADAH); for (const d of L) if (!d.q) for (const p of potongan(d)) await w.delete(p.nama); }
export async function tersimpanDoa(L) { try { const w = await caches.open(WADAH); for (const d of L) if (!d.q) for (const p of potongan(d)) if (!await w.match(p.nama)) return false; return true; } catch { return false; } }

// akar: kartu yang sedang dibunyikan, supaya di halaman yang memuat banyak bacaan hanya kartu itu yang menyala
let giliran = 0, akar = null; const di = () => akar?.isConnected ? akar : undefined; export const hentikanDoa = () => { giliran++; berhenti(); padam(); tutupHenti(); };
export const padam = () => $$('.doa-d .kini').forEach(e => e.classList.remove('kini'));
const nyalakan = (p, i) => { $$('.doa-d [data-p]', di()).forEach(e => { const x = +e.dataset.p === p; if (e.dataset.i === undefined) e.classList.toggle('kini', x); else e.classList.toggle('kini', x && +e.dataset.i === i); }); };
// Tombol Berhenti yang melayang (.bs-henti): muncul kalau bacaannya panjang, hilang saat selesai atau dihentikan.
let jaga = 0; function tutupHenti() { clearInterval(jaga); $('.bs-henti')?.classList.remove('tampak'); }
function bukaHenti() { clearInterval(jaga); const b = $('.bs-henti'); let n = 0, diam = 0; if (b) jaga = setInterval(() => { n++; diam = sedangMain() ? 0 : diam + 1; if (!b.isConnected || diam > 12) return tutupHenti(); if (n > 5) b.classList.add('tampak'); }, 400); }
// Layar mengikuti penggal yang sedang dibaca. Kalau pengguna baru saja menggulir sendiri, layarnya dibiarkan.
// ikut: 'awal' sejak penggal pertama, 'urut' mulai penggal kedua.
let disentuh = 0; for (const e of ['wheel', 'touchmove']) addEventListener(e, () => { disentuh = Date.now(); }, { passive: true });
const dasar = () => { let y = innerHeight; for (const e of $$('.pemutar,.hitung-dz,.nav', document)) { const r = e.getBoundingClientRect(); if (r.height && r.top > innerHeight / 2) y = Math.min(y, r.top); } return y - ($('.bs-henti') ? 76 : 12); };
const letak = p => { const K = $$(`.doa-d .penggal-d[data-p="${p}"] .kt`, di()); if (!K.length) return null; const a = K[0].getBoundingClientRect(), z = K[K.length - 1].getBoundingClientRect(); return { a: a.top, tampak: a.top >= 8 && Math.max(a.bottom, z.bottom) <= dasar() }; };
function ikuti(p) {
  const r = letak(p); if (!r || r.tampak || Date.now() - disentuh < 3500) return;
  scrollTo({ top: Math.max(0, scrollY + r.a - innerHeight * .28), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
// bunyikan penggal p0 sampai p1. tiap(p): dipanggil saat pindah penggal.
export function bunyikanDoa(d, { p0 = 0, p1 = d.f.length - 1, selesai, tiap, kartu = null, ikut = '' } = {}) {
  hentikanDoa(); bukaHenti(); akar = kartu; const g = giliran, usai = () => { padam(); tutupHenti(); selesai?.(); }; let lalu = -1; const pindah = p => { if (p === lalu) return; lalu = p; tiap?.(p); if (ikut === 'awal' || ikut && p !== p0) ikuti(p); };
  if (d.q) { // penggal ayat: [kata, arti, [], surat, ayat, nomor kata pertama, nomor kata terakhir]
    const K = []; for (let p = p0; p <= p1; p++) { const f = d.f[p], x = K[K.length - 1]; if (x && x.n === f[4] && x.z + 1 === f[5]) { x.z = f[6]; x.p1 = p; } else K.push({ s: f[3], n: f[4], a: f[5], z: f[6], p0: p, p1: p }); }
    const jalan = k => { if (g !== giliran) return; const x = K[k]; if (!x) return usai(); pindah(x.p0); const el = $$('.doa-d .kt[data-k]', di()).filter(e => +e.dataset.p >= x.p0 && +e.dataset.p <= x.p1); putarPenggal(S.set.qari, x.s, x.n, [x.a, x.z], () => jalan(k + 1), null, el.map(e => bungkus(e, pindah))); };
    return jalan(0);
  }
  const D = deret(d, p0, p1), P = potongan(d); if (!D.length) return usai();
  const jalan = k => { if (g !== giliran) return; const x = D[k]; if (!x) return usai(); lalu = -1; const p = P.find(y => y.r === x.r && y.a <= x.a + .01 && y.z >= x.z - .01); let dasar = 0, kini = '';
    mainkan(ambil(p).then(([u, b]) => { dasar = b; return u; }), () => ({ wajib: !dasar, dari: Math.max(0, (x.a - dasar - .07) * 1000), sampai: (x.z - dasar + .14) * 1000, selesai: () => jalan(k + 1),
      tiap(t) { if (t === Infinity) return; const c = t / 1000 + dasar + .04; let m = x.L[0]; for (const y of x.L) { if (y[0] > c) break; m = y; } if (kini !== `${m[1]}.${m[2]}`) { kini = `${m[1]}.${m[2]}`; pindah(m[1]); nyalakan(m[1], m[2]); } } })); };
  jalan(0);
}
// putarPenggal menandai kata dengan nomor katanya di ayat (data-k)
const bungkus = (e, pindah) => ({ dataset: { i: e.dataset.k }, style: { setProperty() {} }, classList: { toggle(k, ya) { if (ya) { pindah(+e.dataset.p); $$('.doa-d .penggal-d.kini', di()).forEach(x => x.dataset.p !== e.dataset.p && x.classList.remove('kini')); e.closest('.penggal-d')?.classList.add('kini'); } e.classList.toggle(k, ya); } } });
