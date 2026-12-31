// Bagan kalimat: tiap kata menjadi satu balok dengan tugas, keadaan, dan tandanya, dihubungkan tali dari kata yang memengaruhi ke kata yang dipengaruhi.
import { $, $$, ik } from './alat.js';

// kode peran: [sebutan mudah, istilah, istilah Arab, jenis kata]
export const PERAN = {
  fm: ['kerja, sudah', "fi'il madhi", 'فِعْلٌ مَاضٍ', 'f'], fu: ['kerja, sedang', "fi'il mudhari'", 'فِعْلٌ مُضَارِعٌ', 'f'], fa: ['perintah', "fi'il amar", 'فِعْلُ أَمْرٍ', 'f'], fmp: ['kerja pasif', "fi'il madhi majhul", 'فِعْلٌ مَاضٍ مَبْنِيٌّ لِلْمَجْهُولِ', 'f'], fup: ['kerja pasif', "fi'il mudhari' majhul", 'فِعْلٌ مُضَارِعٌ مَبْنِيٌّ لِلْمَجْهُولِ', 'f'], fk: ['pengubah', "fi'il naqish", 'فِعْلٌ نَاقِصٌ', 'f'],
  fail: ['pelaku', "fa'il", 'فَاعِلٌ', 'i'], naib: ['wakil pelaku', "naibul fa'il", 'نَائِبُ فَاعِلٍ', 'i'], mub: ['topik', "mubtada'", 'مُبْتَدَأٌ', 'i'], kha: ['kabarnya', 'khabar', 'خَبَرٌ', 'i'],
  ikan: ['topik', 'isim kaana', 'اِسْمُ كَانَ', 'i'], kkan: ['kabarnya', 'khabar kaana', 'خَبَرُ كَانَ', 'i'], iinn: ['topik', 'isim inna', 'اِسْمُ إِنَّ', 'i'], kinn: ['kabarnya', 'khabar inna', 'خَبَرُ إِنَّ', 'i'], ilaa: ['yang ditiadakan', 'isim laa', 'اِسْمُ لَا', 'i'], klaa: ['kabarnya', 'khabar laa', 'خَبَرُ لَا', 'i'],
  mb: ['yang dikenai', "maf'ul bih", 'مَفْعُولٌ بِهِ', 'i'], mb1: ['yang dikenai, 1', "maf'ul bih pertama", 'مَفْعُولٌ بِهِ أَوَّلُ', 'i'], mb2: ['yang dikenai, 2', "maf'ul bih kedua", 'مَفْعُولٌ بِهِ ثَانٍ', 'i'],
  mm: ['penegas', "maf'ul muthlaq", 'مَفْعُولٌ مُطْلَقٌ', 'i'], mf: ['waktu atau tempat', 'zharaf', 'ظَرْفٌ', 'i'], ml: ['alasannya', "maf'ul li ajlih", 'مَفْعُولٌ لِأَجْلِهِ', 'i'], ms: ['bersama', "maf'ul ma'ah", 'مَفْعُولٌ مَعَهُ', 'i'],
  hal: ['keadaannya', 'hal', 'حَالٌ', 'i'], tam: ['penjelas', 'tamyiz', 'تَمْيِيزٌ', 'i'], mus: ['yang dikecualikan', 'mustatsna', 'مُسْتَثْنًى', 'i'], mun: ['yang dipanggil', 'munada', 'مُنَادًى', 'i'],
  maj: ['sesudah huruf jar', 'majrur', 'اِسْمٌ مَجْرُورٌ', 'i'], mil: ['tempat bersandar', 'mudhaf ilaih', 'مُضَافٌ إِلَيْهِ', 'i'], naa: ['sifat', "na'at", 'نَعْتٌ', 'i'], ath: ['sambungan', "ma'thuf", 'مَعْطُوفٌ', 'i'], tau: ['penguat', 'taukid', 'تَوْكِيدٌ', 'i'], bad: ['pengganti', 'badal', 'بَدَلٌ', 'i'],
  hj: ['huruf jar', 'huruf jar', 'حَرْفُ جَرٍّ', 'h'], hk: ['penegas', 'huruf tahqiq', 'حَرْفُ تَحْقِيقٍ', 'h'], hn: ['penashab', 'huruf nashab', 'حَرْفُ نَصْبٍ', 'h'], hz: ['penjazm', 'huruf jazm', 'حَرْفُ جَزْمٍ', 'h'], hf: ['peniada', 'huruf nafi', 'حَرْفُ نَفْيٍ', 'h'], hq: ['kata tanya', 'huruf istifham', 'حَرْفُ اسْتِفْهَامٍ', 'h'], hd: ['pemanggil', "huruf nida'", 'حَرْفُ نِدَاءٍ', 'h'], he: ['pengecuali', "huruf istitsna'", 'حَرْفُ اسْتِثْنَاءٍ', 'h'], hin: ['pengubah', 'saudara inna', 'حَرْفٌ نَاسِخٌ', 'h'], hla: ['peniada jenis', 'laa nafiyah lil jins', 'لَا النَّافِيَةُ لِلْجِنْسِ', 'h'], hat: ['penyambung', "huruf 'athaf", 'حَرْفُ عَطْفٍ', 'h'], hm: ['bersama', "wau ma'iyyah", 'وَاوُ المَعِيَّةِ', 'h'], hs: ['kata syarat', 'huruf syarat', 'حَرْفُ شَرْطٍ', 'h'],
  shi: ['kalimat penyempurna', 'shilah', 'صِلَةُ المَوْصُولِ', 'k'], sya: ['syaratnya', 'jumlah syarat', 'جُمْلَةُ الشَّرْطِ', 'k'], jaw: ['jawabnya', 'jawab syarat', 'جَوَابُ الشَّرْطِ', 'k'], sis: ['sisipan', "jumlah i'tiradhiyyah", 'جُمْلَةٌ اعْتِرَاضِيَّةٌ', 'k'], jsu: ['jawab sumpah', 'jawab qasam', 'جَوَابُ القَسَمِ', 'k'], pak: ['paket', 'jar dan majrur', 'جَارٌّ وَمَجْرُورٌ', 'k'], pen: ['penjelas', 'jumlah mufassirah', 'جُمْلَةٌ مُفَسِّرَةٌ', 'k'], fash: ['pemisah', 'dhamir fashl', 'ضَمِيرُ فَصْلٍ', 'i']
};
export const KEADAAN = { r: ["rafa'", 'مَرْفُوعٌ', 'رَفْعِهِ', 'رَفْعٍ', 1], n: ['nashab', 'مَنْصُوبٌ', 'نَصْبِهِ', 'نَصْبٍ', 2], j: ['jar', 'مَجْرُورٌ', 'جَرِّهِ', 'جَرٍّ', 3], z: ['jazm', 'مَجْزُومٌ', 'جَزْمِهِ', 'جَزْمٍ', 4] };
export const JENIS = { i: 'isim', f: "fi'il", h: 'huruf', k: 'kalimat' };
const TANDA = { d: ['dhammah', 'الضَّمَّةُ'], f: ['fathah', 'الفَتْحَةُ'], k: ['kasrah', 'الكَسْرَةُ'], s: ['sukun', 'السُّكُونُ'], a: ['alif', 'الأَلِفُ'], w: ['wau', 'الوَاوُ'], y: ['ya', 'اليَاءُ'], hn: ['nunnya dibuang', 'حَذْفُ النُّونِ'], hi: ["huruf 'illat dibuang", 'حَذْفُ حَرْفِ العِلَّةِ'], t: ['nunnya tetap', 'ثُبُوتُ النُّونِ'] }, ASLI = { r: 'd', n: 'f', j: 'k', z: 's' };
const KARENA = { mts: 'karena katanya bentuk dua (mutsanna)', jms: 'karena jamak mudzakkar salim', jmt: 'karena jamak muannats salim', gm: 'karena kata ini menolak tanwin dan kasrah', lima: 'karena termasuk lima isim', af5: "karena termasuk lima fi'il", illat: "karena berakhir huruf 'illat", mulhaq: 'karena puluhan mengikuti jamak mudzakkar salim', maqshur: 'tersimpan, karena alif tidak menerima harakat', manqush: 'tersimpan, karena berat diucapkan di atas ya', ya: 'tersimpan, tertutup kasrah di depan ya "-ku"' };
const SEBAB = { fail: "Pelaku selalu rafa'.", naib: "Wakil pelaku selalu rafa'.", mub: "Topik kalimat selalu rafa'.", kha: "Khabar selalu rafa'.", ikan: "Kaana merafa'kan yang pertama.", kkan: 'Kaana menashabkan yang kedua.', iinn: 'Inna menashabkan yang pertama.', kinn: "Inna merafa'kan yang kedua.", ilaa: 'Isim laa menempati nashab.', klaa: "Khabar laa selalu rafa'.", mb: 'Yang dikenai selalu nashab.', mb1: 'Yang dikenai selalu nashab.', mb2: 'Yang dikenai selalu nashab.', mm: 'Mashdar penegas selalu nashab.', mf: 'Keterangan waktu dan tempat selalu nashab.', ml: 'Keterangan alasan selalu nashab.', ms: 'Sesudah wau "bersama" selalu nashab.', hal: 'Hal selalu nashab.', tam: 'Tamyiz di sini nashab.', mus: 'Kalimatnya lengkap dan positif, jadi nashab.', mun: 'Yang dipanggil menempati nashab.', maj: 'Sesudah huruf jar selalu jar.', mil: 'Mudhaf ilaih selalu jar.', naa: 'Mengikuti kata yang diterangkannya.', ath: 'Mengikuti kata sebelum penyambung.', tau: 'Mengikuti kata yang dikuatkannya.', bad: 'Mengikuti kata yang digantikannya.' };

const urai = t => { const muq = t[0] === '~', [k, j] = (muq ? t.slice(1) : t).split(':'); return { muq, k, j }; };
export const tandaDari = (k, t) => { const u = urai(t || ''), kode = u.k || ASLI[k[k.length - 1]]; return { ...u, kode, nama: TANDA[kode]?.[0] || '', arab: TANDA[kode]?.[1] || '', asli: !u.j && !u.muq }; };
// kelas warna: 1 rafa', 2 nashab, 3 jar, 4 jazm, 0 terkunci
export const warna = k => k.length === 1 && k !== 'm' ? KEADAAN[k][4] : 0;
const TITIK = { r: '<path d="M15 6.200a3 3 0 1 0-3 3c1.800 0 3-1.200 3-3 0 3-2 5-5.500 5.600"/>', n: '<path d="M6 9.500 18 5.500"/>', j: '<path d="M6 21 18 17"/>', z: '<circle cx="12" cy="6.500" r="3.200"/>' };
// gambar tanda: garis dasar huruf dengan harakatnya, supaya keadaan terbaca tanpa bergantung pada warna
export const lambang = (k, u = 22) => { const s = k[k.length - 1]; return `<svg class="lambang" width="${u}" height="${u}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M4 13.500h16" stroke-width="2.800"/>${TITIK[s] || '<rect x="8.500" y="4.500" width="7" height="6" rx="1.500"/><path d="M10 4.500V3.400a2 2 0 0 1 4 0v1.100"/>'}</svg>`; };
export const keadaan = k => k === 'm' ? 'terkunci' : k[0] === 'm' ? `tempat ${KEADAAN[k[1]][0]}` : KEADAAN[k][0];
export const cap = k => `<span class="cap-i w${warna(k)}">${lambang(k)}${keadaan(k)}</span>`;

const SAMBUNG = /[بتثجحخسشصضطظعغفقكلمنهيئ][\u064b-\u0652]*$/;
// bunyi akhir diberi warna keadaannya. U+200D menjaga huruf tetap bersambung.
export function tulisan([inti, ekor, , k, t]) {
  const n = warna(k); if (!n) return inti + ekor;
  const u = urai(t), pola = u.k === 'hi' || u.muq ? /([\u0621-\u064a][\u064b-\u0652]*)$/ : u.j ? /(ونَ|ينَ|انِ|يْنِ|وا|[واي]|[\u0621-\u064a][\u064b-\u0652]+)$/ : /([\u0621-\u064a][\u064b-\u0652]+[اى]?)$/;
  return inti.replace(pola, (_, x, i, s) => { const a = SAMBUNG.test(s.slice(0, i)) && x[0] !== 'ء' ? '\u200d' : '', b = ekor && SAMBUNG.test(x) ? '\u200d' : ''; return `${a}<b class="w${n}">${a}${x}${b}</b>${b}`; }) + ekor;
}

/* ---------- i'rab lengkap satu kata ---------- */
export function irabArab(peran, k, t) {
  const P = PERAN[peran], a = P[2];
  if (P[3] === 'h') return `${a} مَبْنِيٌّ لَا مَحَلَّ لَهُ مِنَ الإِعْرَابِ`; if (k === 'm') return P[3] === 'k' || peran === 'fash' ? `${a} لَا مَحَلَّ لَهَا مِنَ الإِعْرَابِ`.replace('لَهَا', peran === 'fash' || peran === 'jaw' || peran === 'jsu' || peran === 'pak' ? 'لَهُ' : 'لَهَا') : /مَبْنِيٌّ/.test(a) ? a : `${a} مَبْنِيٌّ`;
  if (k[0] === 'm') return `مَبْنِيٌّ فِي مَحَلِّ ${KEADAAN[k[1]][3]}، ${a}`;
  const K = KEADAAN[k], d = tandaDari(k, t); return `${a} ${K[1]} وَعَلَامَةُ ${K[2]} ${d.arab}${d.muq ? ' المُقَدَّرَةُ' : 'dfk'.includes(d.kode) ? ' الظَّاهِرَةُ' : ''}`;
}
const besar = t => t[0].toUpperCase() + t.slice(1);
export const alasan = (peran, k) => PERAN[peran][3] === 'f' && k.length === 1 && k !== 'm' ? { r: "Tidak ada penashab atau penjazm di depannya, jadi rafa'.", n: 'Didahului penashab, jadi nashab.', z: 'Dipengaruhi penjazm, jadi jazm.' }[k] : SEBAB[peran] || '';
export function langkah(peran, k, t) {
  const P = PERAN[peran], d = tandaDari(k, t), L = [['Kata apa?', besar(JENIS[P[3]]), P[3] === 'f' ? `${P[1]}: ${P[0]}` : ''], ['Tugasnya apa?', P[3] === 'h' ? 'Tidak punya kedudukan' : P[3] === 'f' ? besar(P[1]) : besar(P[1]), P[3] === 'i' ? `artinya ${P[0]}` : P[3] === 'h' ? P[1] : '']];
  if (P[3] === 'h') return L; if (k === 'm') return [...L, ['Keadaannya apa?', 'Terkunci (mabni)', 'Bunyi akhirnya tidak pernah berubah.']];
  if (k[0] === 'm') return [...L, ['Keadaannya apa?', `Menempati ${KEADAAN[k[1]][0]}`, `${alasan(peran, k)} Katanya terkunci, jadi hanya tempatnya yang disebut.`]];
  return [...L, ['Keadaannya apa?', besar(KEADAAN[k][0]), alasan(peran, k)], ['Tandanya apa?', besar(d.nama), d.j ? besar(KARENA[d.j]) + '.' : 'Tanda aslinya.']];
}
export const kartuLangkah = (kata, peran, k, t, ket = '') => `<div class="urai-kata"><p class="ar-biasa urai-besar" lang="ar" dir="rtl">${kata}</p><ol class="urutan">${langkah(peran, k, t).map(([q, j, s], i) => `<li><span>${q}</span><b class="${i > 1 ? `t${warna(k)}` : ''}">${j}</b>${s ? `<small>${s}</small>` : ''}</li>`).join('')}</ol>${ket ? `<p>${ket}</p>` : ''}<p class="rumus-irab" lang="ar" dir="rtl">${irabArab(peran, k, t)}</p></div>`;

/* ---------- bagan ---------- */
// R: daftar bagan di halaman ini, D: daftar bunyi untuk pemutar
const balok = (k, i, g) => `<button type="button" class="balok w${warna(k[3])}" data-aksi="kata" data-g="${g}" data-i="${i}" aria-pressed="false"><span class="tugas" dir="ltr">${PERAN[k[2]][0]}</span><span class="ar-biasa" lang="ar" dir="rtl">${tulisan(k)}</span><span class="status" dir="ltr">${lambang(k[3], 18)}<span>${keadaan(k[3])}</span></span><span class="arti" lang="id" dir="ltr">${k[5]}</span></button>`;
export function bagan(b, R, D, { arti = true } = {}) {
  const g = R.push(b) - 1, n = D.push([b.t, b.s]) - 1, H = []; let i = 0;
  while (i < b.k.length) { const q = b.b?.find(x => x[0] === i); if (!q) { H.push(balok(b.k[i], i, g)); i++; continue; } let s = ''; for (; i <= q[1]; i++) s += balok(b.k[i], i, g); H.push(`<span class="paket w${q[3][0] === 'm' && q[3][1] ? KEADAAN[q[3][1]][4] : 0}"><span class="isi-paket">${s}</span><span class="nama-paket" dir="ltr">${q[4].startsWith(PERAN[q[2]][0]) ? q[4] : `${PERAN[q[2]][0]}: ${q[4]}`}${q[3][1] ? `, tempat ${KEADAAN[q[3][1]][0]}` : ''}</span></span>`); }
  return `<figure class="bagan" data-g="${g}"><div class="kalimat-i" dir="rtl" style="--naik:${Math.max(0, ...(b.h || []).map(([a, z]) => Math.abs(z - a)))}">${H.join('')}<svg class="tali" aria-hidden="true"></svg></div>${arti ? `<figcaption><button type="button" class="dengar-bagan" data-aksi="bunyi" data-b="${n}" aria-label="Dengar kalimat ini">${ik('putar', 20)}</button><span><b>${b.a}</b><span class="latin">${b.l}</span></span><button type="button" class="tutup-tanda" data-aksi="tutup" data-g="${g}" aria-pressed="false">Uji diri</button></figcaption>` : ''}<div class="rincian" aria-live="polite" hidden></div></figure>`;
}
// tali digambar sesudah letak balok diketahui. Bila dua kata tidak sebaris, talinya tidak digambar.
export function gambarTali(R, akar = document) {
  for (const f of $$('.bagan', akar)) {
    const b = R[f.dataset.g], K = $('.kalimat-i', f), svg = $('.tali', f), B = $$('.balok', f); if (!K || !B.length) continue; const T = b.h || []; K.classList.toggle('bertali', T.length > 0);
    const o = K.getBoundingClientRect(); if (!o.width) continue; const pos = B.map(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2 - o.left, y: r.top - o.top, d: r.bottom - o.top }; }), sebaris = ([a, z]) => Math.abs(pos[a].d - pos[z].d) < 14, dasar = Math.min(...pos.map(p => p.d)), susun = pos.some(p => p.d - dasar > 40), diAtas = T.some(x => sebaris(x) && pos[x[0]].d - dasar < 14);
    // baris kedua dan seterusnya: talinya dibuat pendek, dan jarak antarbarisnya dilebarkan
    const gaya = `${susun ? 's' : ''}${susun && !diAtas ? 'k' : ''}`; if ((K.dataset.susun || '') !== gaya) { K.dataset.susun = gaya; return gambarTali(R, akar); }
    svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`); const keluar = {}, letak = [];
    svg.innerHTML = T.filter(sebaris).map(([a, z, ket]) => {
      const n = keluar[a] = (keluar[a] || 0) + 1, geser = (pos[z].x < pos[a].x ? -1 : 1) * n * 5, x1 = pos[a].x + geser, x2 = pos[z].x, y = Math.min(pos[a].y, pos[z].y) - 3, jauh = Math.abs(z - a), t = y - 6 - (susun ? 1 + (jauh - 1) * .55 : jauh) * 26, w = warna(b.k[z][3]), xt = x2 + (x1 - x2) * .42;
      let yt = y + (t - y) * .75 - 4; const l2 = ket.length * 3.6 + 3; for (let n = 0; n < 4 && letak.some(q => Math.abs(q[0] - xt) < q[2] + l2 && Math.abs(q[1] - yt) < 13); n++) yt -= 13; letak.push([xt, yt, l2]);
      return `<g class="w${w}"><path d="M${x1.toFixed(1)} ${(pos[a].y - 3).toFixed(1)}C${x1.toFixed(1)} ${t} ${x2.toFixed(1)} ${t} ${x2.toFixed(1)} ${(pos[z].y - 5).toFixed(1)}"/><path d="M${(x2 - 4).toFixed(1)} ${(pos[z].y - 11).toFixed(1)}l4 6 4-6"/><text x="${xt.toFixed(1)}" y="${yt.toFixed(1)}">${ket}</text></g>`; }).join('');
  }
}
export function bukaKata(el, R) {
  const f = el.closest('.bagan'), b = R[f.dataset.g], r = $('.rincian', f), sudah = el.getAttribute('aria-pressed') === 'true'; $$('.balok', f).forEach(e => e.setAttribute('aria-pressed', 'false')); el.classList.add('terbuka');
  if (sudah) { r.hidden = true; return; } const k = b.k[el.dataset.i]; el.setAttribute('aria-pressed', 'true'); r.innerHTML = kartuLangkah(tulisan(k), k[2], k[3], k[4]); r.hidden = false;
}
