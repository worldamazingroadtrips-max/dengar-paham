// Arti per kata: tiap kata Arab berdiri di atas artinya. Bisa dimatikan di halamannya sendiri atau di Pengaturan.
import { app, $$, S, simpan } from './alat.js';
import { kunciKata } from './kunci-kata.js';
import { KATA } from '../data/kata/umum.js';

const ISI = { ...KATA }, siap = {}, HURUF = /[\u0621-\u064a]/;
// arti untuk modul besar diambil saat modulnya dibuka. Kalau gagal, kalimatnya tetap tampil tanpa arti per kata.
export const siapkanKata = nama => siap[nama] = siap[nama] || import(`../data/kata/${nama}.js`).then(m => { Object.assign(ISI, m.KATA); }).catch(() => { delete siap[nama]; });

// arti dari naskah yang sudah terbuka (Rihlah): [[kalimat, arti per kata], ...]. Yang sudah ada tidak ditimpa.
export const daftarkanKata = D => { for (const [t, a] of D) { const k = kunciKata(t); if (!ISI[k]) ISI[k] = a; } };

// [[kata-kata Arab, arti], ...]. Dua kata yang artinya menyatu menjadi satu pasangan. null bila kalimatnya belum punya arti per kata.
export function artiKata(teks) {
  const v = ISI[kunciKata(teks)]; if (!v) return null;
  const M = v.split('|'), H = []; let i = 0, tunda = [];
  for (const w of teks.split(/\s+/)) {
    if (!HURUF.test(w)) { if (w && H.length) H[H.length - 1][0].push(w); continue; }
    tunda.push(w); const m = M[i++]; if (m === '+') continue;
    H.push([tunda, m]); tunda = [];
  }
  return i === M.length && !tunda.length ? H : null;
}
// arti yang panjang dipecah dua baris di tempat yang paling seimbang, supaya kolomnya tetap ramping
export const lipat = m => { if (m.length < 14 || !m.includes(' ')) return m; const K = m.split(' '); let p = 1, t = 99; for (let i = 1; i < K.length; i++) { const x = Math.max(K.slice(0, i).join(' ').length, K.slice(i).join(' ').length); if (x < t) { t = x; p = i; } } return `${K.slice(0, p).join(' ')} <br>${K.slice(p).join(' ')}`; };
// kalimat Arab siap tampil. hias: pewarnaan tiap kata, misalnya bunyi akhir di Nahwu dasar
export function arab(teks, { kelas = 'ar-biasa', hias = t => t, tag = 'span', arti = true } = {}) {
  const H = arti && artiKata(teks);
  return `<${tag} class="${kelas}${H ? ' pk' : ''}" lang="ar" dir="rtl">${H ? H.map(([w, m]) => `<span class="kt"><span>${w.map(hias).join(' ')}</span><small lang="id" dir="ltr">${lipat(m)}</small></span>`).join(' ') : hias(teks)}</${tag}>`;
}

// lembar periksa: tiap pasangan kata dan arti disebut sekali, dengan satu contoh kalimatnya
export async function lembarKata(kalimat) {
  await Promise.all([siapkanKata('kursus'), siapkanKata('nahwu')]); const P = new Map();
  for (const [a, arti] of kalimat) for (const [w, m] of artiKata(a) || []) { const k = `${w.join(' ').replace(/[^\u0621-\u0652\u0670\u0671 ]/g, '')} = ${m}`; if (!P.has(k)) P.set(k, `${a} (${arti})`); }
  return `${P.size} pasangan kata dan arti\n\n` + [...P].sort((x, y) => x[0].localeCompare(y[0], 'ar')).map(([k, c]) => `${k}\n   contoh: ${c}`).join('\n');
}

/* ---------- sakelar ---------- */
export const sakelarKata = (sembunyi = false) => `<label class="saklar per-kata" ${sembunyi ? 'hidden' : ''}>Arti per kata<input type="checkbox" data-perkata ${S.set.perkata ? 'checked' : ''}></label>`;
export function pasangKata() { document.documentElement.dataset.perkata = S.set.perkata ? 'ya' : 'tidak'; $$('[data-perkata]', app).forEach(x => { x.checked = S.set.perkata; }); }
app.addEventListener('change', e => { if (e.target.matches('[data-perkata]')) { S.set.perkata = e.target.checked; simpan(); pasangKata(); } });
