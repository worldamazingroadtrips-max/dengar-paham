// Kata mana yang sedang dibaca di rekaman hadis. Waktu tiap katanya dihitung di perangkat ini dari rekamannya (js/selaras.js).
// Selama belum selesai dihitung, atau bila rekamannya diputar langsung dari situsnya, dipakai perkiraan dari panjang bunyi tiap kata.
import { bunyiKata } from './selaras.js';
import { bitaPotongan } from './suara.js';

const AR = /[\u0621-\u064a\ufdfa]/, rangka = w => w.replace(/[^\u0621-\u064a]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '');
const beda = (a, b) => { let r = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(r[j] + 1, c[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = c; } return r[b.length] / Math.max(1, a.length, b.length); };
// Untuk tiap penggal: kata yang dibaca dan nomor kotak katanya di layar. P: penggal di layar, baca: { nomor penggal: lafaz yang dibaca } bila berbeda dengan yang tertulis.
export const kataDibaca = (P, baca) => P.map((p, k) => {
  const T = p.flatMap(([ar], i) => ar.split(' ').filter(w => AR.test(w)).map(w => [w, i])); if (!baca?.[k]) return T;
  const R = baca[k].split(' ').filter(w => AR.test(w)), a = T.map(x => rangka(x[0])), b = R.map(rangka), n = a.length, m = b.length, F = Array.from({ length: n + 1 }, () => new Float32Array(m + 1)), J = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { if (!i && !j) continue; let s = Infinity, x = 0; if (i && F[i - 1][j] + .55 < s) { s = F[i - 1][j] + .55; x = 1; } if (j && F[i][j - 1] + .55 < s) { s = F[i][j - 1] + .55; x = 2; } if (i && j) { const d = beda(a[i - 1], b[j - 1]), c = F[i - 1][j - 1] + (d > .55 ? 2 : d); if (c <= s) { s = c; x = 3; } } F[i][j] = s; J[i][j] = x; }
  const H = []; for (let i = n, j = m; j;) { const x = J[i][j]; if (x === 1) i--; else if (x === 2) { j--; H.push([R[j], -1]); } else { i--; j--; H.push([a[i] === b[j] ? T[i][0] : R[j], T[i][1]]); } } return H.reverse();
});

let pekerja = null, nomor = 0; const tunggu = new Map(), hasil = new Map();
const kirim = (pcm, P) => new Promise((ya, tidak) => {
  if (!pekerja) { pekerja = new Worker(new URL('./selaras-kerja.js', import.meta.url), { type: 'module' }); pekerja.onmessage = e => { const f = tunggu.get(e.data.no); tunggu.delete(e.data.no); f?.(e.data); }; pekerja.onerror = () => { for (const f of tunggu.values()) f({ galat: 'pekerja' }); tunggu.clear(); pekerja = null; }; }
  const no = ++nomor; tunggu.set(no, d => d.galat ? tidak(new Error(d.galat)) : ya(d)); pekerja.postMessage({ no, pcm, P }, [pcm.buffer]);
});
// B: penggal yang dibaca di potongan rekaman ini, { k: nomornya, a dan z: detik awal dan akhirnya }. T: kata tiap penggal dari kataDibaca.
// Hasil dan perkiraannya sama bentuknya: [detik mulai, nomor penggal, nomor kotak kata], berurutan.
const kira = (B, T) => B.flatMap(({ k, a, z }) => { const L = T[k].map(([w], i) => bunyiKata(w, !i, i === T[k].length - 1).reduce((s, [b]) => s + (b > 30 && b < 34 ? 2 : 1), 0)), j = L.reduce((s, x) => s + x, 0) || 1; let c = 0; return T[k].map(([, i], n) => { const t = a + (z - a) * c / j; c += L[n]; return [t, k, i]; }); });
export function daftarKata(nama, B, T) { return hasil.get(nama) || kira(B, T); }
const berjalan = new Map();
// sebelum bunyi, tunggu hitungannya sebentar supaya kotaknya tepat sejak kata pertama. Kalau lama, suaranya tetap jalan dengan perkiraan.
export const tungguKata = janji => Promise.race([janji, new Promise(r => setTimeout(r, 1500))]).catch(() => {});
export function hitungKata(nama, B, T) {
  if (hasil.has(nama)) return Promise.resolve(true); if (berjalan.has(nama)) return berjalan.get(nama);
  const isi = bitaPotongan(nama); if (!isi || !window.Worker) return Promise.resolve(false);
  const janji = (async () => {
    const C = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 16000), pcm = (await C.decodeAudioData(isi.slice(0))).getChannelData(0).slice(), ada = B.filter(({ k }) => T[k].length);
    const { H, skor, asing } = await kirim(pcm, ada.map(({ k, a, z }) => ({ w: T[k].map(x => x[0]), a, z }))), duga = kira(ada, T), L = []; let c = 0;
    ada.forEach(({ k }, j) => T[k].forEach(([, i], n) => { const x = H[j][n], d = duga[c++]; L.push([x ? x[0] : d[0], k, i]); }));
    for (let n = 1; n < L.length; n++) if (L[n][0] < L[n - 1][0]) L[n][0] = L[n - 1][0];
    // ucapan yang tidak tertulis di layar: selama itu tidak ada kotak yang menyala
    for (const [a, z] of asing) { let n = L.findIndex(x => x[0] >= z - .1); if (n < 0) n = L.length; const l = L[n - 1]; if (l && a > l[0]) L.splice(n, 0, [a, l[1], -2]); }
    if (hasil.size > 80) hasil.delete(hasil.keys().next().value); hasil.set(nama, L); L.skor = skor; return true;
  })().catch(() => false).finally(() => berjalan.delete(nama));
  berjalan.set(nama, janji); return janji;
}
// kata yang sedang dibaca pada detik t. Kata yang dibaca tetapi tidak tertulis di layar tidak menyalakan kotak lain.
export function kataPada(L, t, a, z) { let h = null; for (const x of L) { if (x[1] < a || x[1] > z || x[2] === -1) continue; if (h && x[0] > t) break; if (!h && x[2] < 0) continue; h = x; } return h; }
