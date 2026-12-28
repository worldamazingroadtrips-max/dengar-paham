// Alat sementara: mencocokkan panjang rekaman dengan data waktu, dan mengukur jeda bacaan Al-Husary
import { QARI } from '../data/quran.js'; import { muatSurat, waktuMentah, waktuSurat, infoSurat } from '../js/mushaf.js'; import { ukurBunyi } from '../js/ukur.js';
const K = document.getElementById('k'), P = new URLSearchParams(location.search), benih = +(P.get('b') || 1), tiga = n => String(n).padStart(3, '0'); let r = benih * 7919; const acak = n => { r = (r * 1103515245 + 12345) % 2147483648; return r % n; };
const lama = u => new Promise(ya => { const a = new Audio(); a.preload = 'metadata'; const t = setTimeout(() => ya(-2), 25000); a.onloadedmetadata = () => { clearTimeout(t); ya(a.duration); a.src = ''; }; a.onerror = () => { clearTimeout(t); ya(-1); }; a.src = u; });
const tulis = t => { K.textContent += '\n' + t; };
async function panjang() {
  const L = []; for (let s = 2; s <= 77; s++) L.push([s, 1 + acak(infoSurat(s).ayat)]); await Promise.all(L.map(x => muatSurat(x[0])));
  for (const q of QARI) { const A = [...L], H = []; await Promise.all([1, 2, 3, 4, 5, 6].map(async () => { while (A.length) { const [s, n] = A.shift(), W = waktuMentah(s, q.id, n), z = W.length ? W[W.length - 1][2] / 100 : 0; let d = await lama(`${q.url}${tiga(s)}${tiga(n)}.mp3`); if (d < 0 && q.cadangan) d = await lama(`${q.cadangan}${tiga(s)}${tiga(n)}.mp3`); H.push([s, n, d, z]); } }));
    const b = H.filter(h => h[2] > 0), D = b.map(h => h[2] - h[3]).sort((x, y) => x - y), g = H.filter(h => h[2] < 0), j = b.filter(h => h[2] - h[3] < -.3 || h[2] - h[3] > (q.id === 'husary' ? 12 : 2.5));
    tulis(`${q.id}: ${b.length} rekaman, gagal ${g.length} ${g.map(h => h[0] + ':' + h[1]).join(' ')} | rekaman - data: min ${D[0]?.toFixed(2)} tengah ${D[D.length >> 1]?.toFixed(2)} 90% ${D[Math.floor(D.length * .9)]?.toFixed(2)} maks ${D[D.length - 1]?.toFixed(2)} | janggal ${j.map(h => `${h[0]}:${h[1]} ${h[2].toFixed(1)}/${h[3].toFixed(1)}`).join(', ') || '-'}`); }
}
async function husary() {
  const q = QARI[0], A = []; while (A.length < 40) { const s = 2 + acak(76), n = 1 + acak(infoSurat(s).ayat); A.push([s, n]); } let kata = 0, kena0 = 0, kena1 = 0, pendek = 0, ms = [], n0 = 0; const jelek = [];
  await Promise.all([1, 2, 3].map(async () => { while (A.length) { const [s, n] = A.shift(), x = await muatSurat(s); try { const b = await (await fetch(`${q.url}${tiga(s)}${tiga(n)}.mp3`)).arrayBuffer(); if (b.byteLength > 5e6) continue; const t0 = performance.now(), U = await ukurBunyi(b); ms.push(performance.now() - t0); const sebelum = waktuSurat(s, 'husary', n).kata, sesudah = waktuSurat(s, 'husary', n, U).kata, D = U.diam.filter(([a, c]) => c - a >= 45), lewat = W => W.filter(([a, c]) => D.some(([p, r]) => Math.min(c, r) - Math.max(a, p) > 30)).length; n0++; kata += sesudah.length; kena0 += lewat(sebelum); const l = lewat(sesudah); kena1 += l; pendek += sesudah.filter(([a, c]) => c - a < 14).length; if (l) jelek.push(`${s}:${n}(${l})`); } catch (e) { jelek.push(`${s}:${n} ${e.message}`); } } }));
  ms.sort((a, b) => a - b); tulis(`husary diukur: ${n0} ayat, ${kata} kata | kata yang memuat hening: sebelum ${kena0}, sesudah ${kena1} | kata terlalu pendek ${pendek} | lama mengukur tengah ${Math.round(ms[ms.length >> 1])} ms, maks ${Math.round(ms[ms.length - 1])} ms | ${jelek.join(' ')}`);
}
await panjang(); await husary(); tulis('SELESAI');
