// Hitungan waris menurut empat mazhab, memakai pecahan utuh supaya tidak ada pembulatan.
// Aturannya dari kitab mazhabnya: Al-Qawanin al-Fiqhiyyah hlm. 253-259, Minhaj ath-Thalibin hlm. 180-186, Zad al-Mustaqni' hlm. 149-151, dan Ikhtilaf al-A'immah untuk Al-Hanafiyah.

/* ---------- pecahan ---------- */
const fpb = (a, b) => { a = Math.abs(a); while (b) [a, b] = [b, a % b]; return a || 1; };
export const P = (a, b = 1) => { const k = fpb(a, b); return [a / k, b / k]; };
export const tambah = (a, b) => P(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), kurang = (a, b) => tambah(a, [-b[0], b[1]]), kali = (a, b) => P(a[0] * b[0], a[1] * b[1]), bagi = (a, b) => P(a[0] * b[1], a[1] * b[0]), lebih = (a, b) => a[0] * b[1] - b[0] * a[1];
export const jumlah = L => L.reduce(tambah, [0, 1]), kpk = (a, b) => a / fpb(a, b) * b, terbesar = L => L.reduce((a, b) => lebih(b, a) > 0 ? b : a);

/* ---------- ahli waris: kunci, nama, kelompok, paling banyak, keterangan ---------- */
export const AHLI = [
  ['suami', 'Suami', 'Pasangan', 1], ['istri', 'Istri', 'Pasangan', 4],
  ['ayah', 'Ayah', 'Orang tua', 1], ['ibu', 'Ibu', 'Orang tua', 1], ['kakek', 'Kakek', 'Orang tua', 1, 'Ayah dari ayah'], ['nenekI', 'Nenek dari ibu', 'Orang tua', 1, 'Ibu dari ibu'], ['nenekA', 'Nenek dari ayah', 'Orang tua', 1, 'Ibu dari ayah'],
  ['anakL', 'Anak laki-laki', 'Anak dan cucu', 20], ['anakP', 'Anak perempuan', 'Anak dan cucu', 20], ['cucuL', 'Cucu laki-laki', 'Anak dan cucu', 20, 'Dari anak laki-laki'], ['cucuP', 'Cucu perempuan', 'Anak dan cucu', 20, 'Dari anak laki-laki'],
  ['kandungL', 'Saudara kandung', 'Saudara', 20, 'Laki-laki'], ['kandungP', 'Saudari kandung', 'Saudara', 20, 'Perempuan'], ['seayahL', 'Saudara seayah', 'Saudara', 20, 'Laki-laki, lain ibu'], ['seayahP', 'Saudari seayah', 'Saudara', 20, 'Perempuan, lain ibu'], ['seibu', 'Saudara seibu', 'Saudara', 20, 'Laki-laki atau perempuan'],
  ['ponakanK', 'Keponakan kandung', 'Kerabat lain', 20, 'Anak laki-laki saudara kandung'], ['ponakanA', 'Keponakan seayah', 'Kerabat lain', 20, 'Anak laki-laki saudara seayah'], ['pamanK', 'Paman kandung', 'Kerabat lain', 20, 'Saudara kandung ayah'], ['pamanA', 'Paman seayah', 'Kerabat lain', 20, 'Saudara ayah, lain ibu'], ['sepupuK', 'Sepupu kandung', 'Kerabat lain', 20, 'Anak laki-laki paman kandung'], ['sepupuA', 'Sepupu seayah', 'Kerabat lain', 20, 'Anak laki-laki paman seayah']
];
export const NAMA_AHLI = Object.fromEntries(AHLI.map(([k, n]) => [k, n]));

const JAUH = ['ponakanK', 'ponakanA', 'pamanK', 'pamanA', 'sepupuK', 'sepupuA'];
/* Hitung satu mazhab. J = { kunci: banyaknya }. kas = baitulmal dikelola dengan teratur.
   Hasil: L [{ k, n, f (bagian kelompok), satu (bagian satu orang), cara }], tutup [{ k, oleh }], catatan [kata kunci], aul [dari, menjadi], sisa [pecahan, ke mana] */
export function hitungWaris(J, m, { kas = false } = {}) {
  const j = k => J[k] || 0, H = m === 'H', ayah = j('ayah'), ibu = j('ibu'), tutup = [], catatan = [], F = [], A = [];
  const AL = j('anakL'), AP = j('anakP'), CL = AL ? 0 : j('cucuL'), kL = j('kandungL'), kP = j('kandungP'), sL = j('seayahL'), sP = j('seayahP'), SI = j('seibu');
  const halang = (k, oleh) => { if (j(k)) tutup.push({ k, oleh }); };
  if (AL) { halang('cucuL', 'anak laki-laki'); halang('cucuP', 'anak laki-laki'); } else if (AP > 1 && !CL) halang('cucuP', 'dua anak perempuan');
  const CP = AL || (AP > 1 && !CL) ? 0 : j('cucuP'), turun = AL + AP + CL + CP + j('cucuL') + j('cucuP') > 0, laki = AL || CL, putri = AP + CP > 0, kakek = ayah ? 0 : j('kakek');
  if (ayah) halang('kakek', 'ayah'); if (ibu) { halang('nenekI', 'ibu'); halang('nenekA', 'ibu'); } else if (ayah && m !== 'B') halang('nenekA', 'ayah');
  const nenek = ibu ? 0 : j('nenekI') + (ayah && m !== 'B' ? 0 : j('nenekA')), pasangan = j('suami') || j('istri'), saudara = kL + kP + sL + sP + SI;

  // saudara: siapa yang menutup mereka
  const penutup = AL ? 'anak laki-laki' : CL ? 'cucu laki-laki' : ayah ? 'ayah' : H && kakek ? 'kakek' : '';
  const bersamaKakek = !penutup && kakek && kL + kP + sL + sP > 0; // Maliki, Syafi'i, Hanbali
  if (penutup) for (const k of ['kandungL', 'kandungP', 'seayahL', 'seayahP']) halang(k, penutup);
  const tutupSeibu = AL ? 'anak laki-laki' : turun ? 'anak atau cucu' : ayah ? 'ayah' : kakek ? 'kakek' : ''; if (tutupSeibu) halang('seibu', tutupSeibu);
  const KL = penutup ? 0 : kL, KP = penutup ? 0 : kP, putriBersamaKandung = !KL && KP && putri;
  let SL = penutup ? 0 : sL, SP = penutup ? 0 : sP;
  if (!penutup && !bersamaKakek) { const o = KL ? 'saudara kandung' : putriBersamaKandung ? 'saudari kandung yang mengambil sisa' : ''; if (o) { halang('seayahL', o); halang('seayahP', o); SL = SP = 0; } else if (KP > 1 && !SL && SP) { halang('seayahP', 'dua saudari kandung'); SP = 0; } }

  // bagian yang ditentukan
  const fardu = (k, p, q, cara) => F.push({ k, f: P(p, q), cara });
  if (j('suami')) fardu('suami', 1, turun ? 4 : 2, turun ? 'ada anak atau cucu' : 'tidak ada anak atau cucu'); if (j('istri')) fardu('istri', 1, turun ? 8 : 4, turun ? 'ada anak atau cucu' : 'tidak ada anak atau cucu');
  const umar = ibu && ayah && pasangan && !turun && saudara < 2;
  if (ibu) { if (umar) { const s = kurang([1, 1], F[0].f); F.push({ k: 'ibu', f: kali(s, [1, 3]), cara: '⅓ dari sisa setelah bagian suami atau istri' }); catatan.push('umar'); } else if (turun) fardu('ibu', 1, 6, 'ada anak atau cucu'); else if (saudara > 1) fardu('ibu', 1, 6, 'ada dua saudara atau lebih'); else fardu('ibu', 1, 3, 'tidak ada anak, tidak ada dua saudara'); }
  if (nenek) F.push({ k: 'nenek', f: [1, 6], cara: nenek > 1 ? 'dibagi berdua' : 'menggantikan ibu' });
  if (AP && !AL) fardu('anakP', AP > 1 ? 2 : 1, AP > 1 ? 3 : 2, AP > 1 ? 'dua orang atau lebih' : 'seorang diri');
  if (CP && !CL) AP ? fardu('cucuP', 1, 6, 'melengkapi ⅔ bersama anak perempuan') : fardu('cucuP', CP > 1 ? 2 : 1, CP > 1 ? 3 : 2, 'menggantikan anak perempuan');
  const bapak = ayah ? 'ayah' : kakek && !bersamaKakek ? 'kakek' : ''; if (bapak && turun) fardu(bapak, 1, 6, 'ada anak atau cucu');
  if (SI && !tutupSeibu) fardu('seibu', 1, SI > 1 ? 3 : 6, SI > 1 ? 'dua orang atau lebih, dibagi rata' : 'seorang diri');
  if (!bersamaKakek) {
    if (KP && !KL && !putri) fardu('kandungP', KP > 1 ? 2 : 1, KP > 1 ? 3 : 2, KP > 1 ? 'dua orang atau lebih' : 'seorang diri');
    if (SP && !SL && !putri) KP === 1 ? fardu('seayahP', 1, 6, 'melengkapi ⅔ bersama saudari kandung') : fardu('seayahP', SP > 1 ? 2 : 1, SP > 1 ? 3 : 2, SP > 1 ? 'dua orang atau lebih' : 'seorang diri');
  }

  // kakek bersama saudara menurut Maliki, Syafi'i, dan Hanbali
  if (bersamaKakek) {
    for (const k of JAUH) halang(k, 'kakek');
    const S0 = jumlah(F.map(x => x.f)), R = kurang([1, 1], S0), kepala = 2 * (KL + SL) + KP + SP, hanyaSaudari = KL + SL === 0;
    if (j('suami') && ibu && !turun && hanyaSaudari && saudara === 1) { // Akdariyyah: ibu masih mendapat ⅓, jadi saudarinya harus sendirian
      const k = KP ? 'kandungP' : 'seayahP'; for (const x of F) x.f = x.k === 'suami' ? [1, 3] : [2, 9]; F.push({ k: 'kakek', f: [8, 27], cara: 'digabung dengan bagian saudari, lalu dibagi 2 banding 1' }, { k, f: [4, 27], cara: 'digabung dengan bagian kakek, lalu dibagi 2 banding 1' });
      return selesai(['akdariyyah'], [6, 9], null);
    }
    const gugurMaliki = m === 'M' && j('suami') && ibu && SI > 1 && !turun && (KL || (!KP && SL));
    let G, cara;
    if (gugurMaliki) { G = R; cara = 'mengambil semua sisa'; catatan.push('malikiyyah'); }
    else if (R[0] <= 0) { G = [1, 6]; cara = '⅙ harta'; }
    else { const rata = kali(R, P(2, 2 + kepala)), tiga = kali(R, [1, 3]); G = F.length ? terbesar([rata, tiga, [1, 6]]) : terbesar([rata, tiga]); cara = lebih(G, rata) === 0 ? 'berbagi rata dengan saudara' : lebih(G, tiga) === 0 ? F.length ? '⅓ dari sisa' : '⅓ harta' : '⅙ harta'; catatan.push('kakek'); }
    F.push({ k: 'kakek', f: G, cara });
    const sisa = kurang(R, G), habis = sisa[0] <= 0;
    if (habis) for (const k of ['kandungL', 'kandungP', 'seayahL', 'seayahP']) halang(k, 'kakek, karena hartanya habis');
    else if (KL) { A.push({ L: [['kandungL', KL, 2], ['kandungP', KP, 1]], f: sisa, cara: 'sisa setelah kakek' }); if (SL + SP) { catatan.push('muaddah'); halang('seayahL', 'saudara kandung'); halang('seayahP', 'saudara kandung'); } }
    else if (KP && SL + SP) { const batas = KP > 1 ? [2, 3] : [1, 2], amb = lebih(sisa, batas) > 0 ? batas : sisa, lagi = kurang(sisa, amb); catatan.push('muaddah'); A.push({ L: [['kandungP', KP, 1]], f: amb, cara: 'mengambil sampai genap ' + (KP > 1 ? '⅔' : '½') }); if (lagi[0] > 0) A.push({ L: [['seayahL', SL, 2], ['seayahP', SP, 1]], f: lagi, cara: 'sisa setelah saudara kandung' }); else { halang('seayahL', 'saudari kandung'); halang('seayahP', 'saudari kandung'); } }
    else A.push({ L: KP ? [['kandungP', KP, 1]] : [['seayahL', SL, 2], ['seayahP', SP, 1]], f: sisa, cara: 'sisa setelah kakek' });
    return selesai([], null, null);
  }

  // penerima sisa, yang terdekat lebih dulu
  const urut = [
    [AL, [['anakL', AL, 2], ['anakP', AP, 1]]], [CL, [['cucuL', CL, 2], ['cucuP', CP, 1]]], [bapak && !laki, [[bapak, 1, 1]]],
    [KL || putriBersamaKandung, KL ? [['kandungL', KL, 2], ['kandungP', KP, 1]] : [['kandungP', KP, 1]]], [SL || (SP && putri), SL ? [['seayahL', SL, 2], ['seayahP', SP, 1]] : [['seayahP', SP, 1]]],
    ...JAUH.map(k => [!kakek && j(k), [[k, j(k), 1]]])
  ];
  const ke = urut.findIndex(([ada]) => ada), dapat = ke >= 0 ? urut[ke][1] : null;
  // kerabat yang lebih jauh tertutup oleh penerima sisa yang lebih dekat
  for (const k of JAUH) if (j(k) && !(dapat && dapat[0][0] === k)) halang(k, dapat ? NAMA_AHLI[dapat[0][0]].toLowerCase() : 'kakek');
  const S = jumlah(F.map(x => x.f)), R = kurang([1, 1], S);

  // musytarakah: saudara kandung ikut berbagi sepertiga milik saudara seibu
  if ((m === 'M' || m === 'S') && dapat && dapat[0][0] === 'kandungL' && R[0] <= 0 && j('suami') && (ibu || nenek) && SI > 1 && !tutupSeibu) {
    const x = F.find(f => f.k === 'seibu'), n = SI + KL + KP, satu = bagi(x.f, [n, 1]), c = 'berbagi rata dalam ⅓'; x.f = kali(satu, [SI, 1]); x.cara = c; F.push({ k: 'kandungL', f: kali(satu, [KL, 1]), cara: c }); if (KP) F.push({ k: 'kandungP', f: kali(satu, [KP, 1]), cara: c });
    return selesai(['musytarakah'], null, null);
  }
  if (dapat && R[0] > 0) { A.push({ L: dapat, f: R, cara: F.length ? 'sisa' : 'seluruh harta' }); return selesai([], null, null); }
  if (dapat) { for (const [k, n] of dapat) if (n && !F.some(x => x.k === k)) tutup.push({ k, oleh: 'hartanya habis dibagikan' }); return selesai(R[0] === 0 && dapat[0][0] === 'kandungL' && SI > 1 && j('suami') && (ibu || nenek) ? ['musytarakah'] : [], null, null); }
  if (R[0] > 0) { // tidak ada penerima sisa
    const lain = F.filter(x => x.k !== 'suami' && x.k !== 'istri');
    if (lain.length && (H || m === 'B' || !kas)) { const q = jumlah(lain.map(x => x.f)), pas = jumlah(F.filter(x => !lain.includes(x)).map(x => x.f)), k = bagi(kurang([1, 1], pas), q); for (const x of lain) { x.f = kali(x.f, k); x.cara += ', ditambah sisa harta'; } return selesai([m === 'M' || m === 'S' ? 'raddbaru' : 'radd'], null, null); }
    return selesai([lain.length || !F.length ? 'kas' : 'jauh'], null, [R, kas && (m === 'M' || m === 'S') ? 'baitulmal' : 'kerabat jauh, lalu baitulmal']);
  }
  return selesai([], null, null);

  function selesai(C, aulPasti, sisa) {
    catatan.push(...C); let aul = aulPasti; const q = jumlah(F.map(x => x.f)), penuh = A.length ? null : q;
    if (!aulPasti && penuh && lebih(penuh, [1, 1]) > 0) { const d = F.reduce((a, x) => kpk(a, x.f[1]), 1), n = Math.round(d * penuh[0] / penuh[1]); aul = [d, n]; for (const x of F) x.f = bagi(x.f, penuh); }
    if (aul) catatan.push('aul');
    const M = new Map(), beri = (k, n, f, cara, fr) => { const x = M.get(k); if (x) { x.f = tambah(x.f, f); x.satu = tambah(x.satu, bagi(f, [n, 1])); x.cara = fr === 'sisa' ? `${x.cara}, ditambah sisa` : `${x.cara}, ${cara}`; } else M.set(k, { k, n, f, satu: bagi(f, [n, 1]), cara }); };
    for (const x of F) { if (x.k === 'nenek') { for (const k of ['nenekI', 'nenekA']) if (j(k) && !(k === 'nenekA' && ayah && m !== 'B')) beri(k, 1, bagi(x.f, [nenek, 1]), x.cara); } else beri(x.k, j(x.k), x.f, x.cara); }
    for (const { L, f, cara } of A) { const t = L.reduce((a, [, n, b]) => a + n * b, 0); for (const [k, n, b] of L) if (n) beri(k, n, kali(f, P(n * b, t)), L.filter(x => x[1]).length > 1 ? `${cara}, laki-laki 2 bagian dan perempuan 1 bagian` : cara, 'sisa'); }
    const L = AHLI.map(([k]) => M.get(k)).filter(Boolean), bagianKecil = L.reduce((a, x) => kpk(a, x.satu[1]), sisa ? sisa[0][1] : 1);
    return { L, tutup, catatan: [...new Set(catatan)], aul, sisa, asal: bagianKecil };
  }
}
// dua mazhab dianggap sama bila bagian tiap orangnya sama persis
export const sidikWaris = H => H.L.map(x => `${x.k}:${x.satu.join('/')}`).join(' ') + (H.sisa ? ` sisa:${H.sisa[0].join('/')}` : '');
