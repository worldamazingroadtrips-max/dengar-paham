// Ikon besar berwarna untuk menu, modul, dan topik. Semuanya digambar sendiri untuk aplikasi ini.
// Tiga warna di dalam bingkai: gading (badan benda), emas (bagian yang penting), dan warna gelap modulnya (garis).
const W = '#FFFDF4', G = '#FFCB4D', D = 'var(--p2,#17323C)', P = 'rgba(255,255,255,.62)';
const isi = (d, c = W) => `<path d="${d}" fill="${c}"/>`;
const grs = (d, c = W, l = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
const bul = (x, y, r, c = W) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const kot = (x, y, l, t, r = 2, c = W) => `<rect x="${x}" y="${y}" width="${l}" height="${t}" rx="${r}" fill="${c}"/>`;
const bintang = (x, y, r, c = G) => `<path transform="translate(${x} ${y})" fill="${c}" d="${Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - .5), j = i % 2 ? r * .46 : r; return `${i ? 'L' : 'M'}${(Math.cos(a) * j).toFixed(1)} ${(Math.sin(a) * j).toFixed(1)}`; }).join('')}z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`;
const orang = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${bul(0, 0, 6, c)}${isi('M-10.5 20c0-7.5 4.5-11.5 10.5-11.5S10.5 12.5 10.5 20z', c)}</g>`;
const masjid = isi('M9 41V28.5h30V41z') + isi('M24 9c1.5 4 11 6.5 11 14.5 0 2-.6 3.7-1.5 5h-19c-.9-1.3-1.5-3-1.5-5C13 15.5 22.5 13 24 9z') + isi('M19.5 41v-6a4.5 4.5 0 0 1 9 0v6z', G) + kot(4.5, 17, 4.6, 24, 1.6, P) + kot(38.9, 17, 4.6, 24, 1.6, P) + isi('M6.8 9.5l2.7 6.5H4.1zM41.2 9.5l2.7 6.5h-5.4z', G);
const kartuNama = kot(5, 11, 38, 27, 5) + bul(16, 21, 4.4, G) + isi('M8.8 32.5c0-4.3 3-6.3 7.2-6.3s7.2 2 7.2 6.3z', G) + grs('M28.5 20h9M28.5 26h9M28.5 32h5.5', D, 2.6);

const LUKIS = {
  beranda: isi('M6 23.5 21.6 9a3.5 3.5 0 0 1 4.8 0L42 23.5c1.3 1.2.5 3.2-1.2 3.2H39V38a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V26.7H7.2c-1.7 0-2.5-2-1.2-3.2z') + isi('M18.3 42V32a5.7 5.7 0 0 1 11.4 0v10z', G),
  quran: isi('M24 16.5C19.5 13 13 12 6 13v18.5c7-1 13.5 0 18 3.5z') + isi('M24 16.5C28.5 13 35 12 42 13v18.5c-7-1-13.5 0-18 3.5z', '#FFF3D0') + grs('M10.5 19c3.5-.2 6.5.4 9 1.7M10.5 24.5c3.5-.2 6.5.4 9 1.7M37.5 19c-3.5-.2-6.5.4-9 1.7M37.5 24.5c-3.5-.2-6.5.4-9 1.7', D, 2) + grs('M10.5 42 24 35l13.5 7', G, 4) + bintang(24, 7.5, 3.6),
  hadits: kot(7, 32, 34, 9.5, 3) + kot(10, 21.5, 30, 9.5, 3, G) + kot(8, 11, 29, 9.5, 3) + kot(13, 11, 4, 9.5, 0, D) + kot(33, 21.5, 3, 9.5, 0, D) + kot(12, 32, 4, 9.5, 0, D) + grs('M21 15.7h11M16 26.2h12M21 36.7h15', D, 2),
  percakapan: isi('M43 24.5v9.5a4.5 4.5 0 0 1-4.5 4.5H37v5l-6.5-5H22a4.5 4.5 0 0 1-4.5-4.5v-9.5a4.5 4.5 0 0 1 4.5-4.5h16.5a4.5 4.5 0 0 1 4.5 4.5z', G) + isi('M5 12a5 5 0 0 1 5-5h20a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5H18.5L11 34.5V28h-1a5 5 0 0 1-5-5z') + bul(13, 17.5, 2.3, D) + bul(20, 17.5, 2.3, D) + bul(27, 17.5, 2.3, D),
  kajian: grs('M24 3.5v5', W, 2.6) + isi('M16 15.5 21.5 9h5l5.5 6.5z', G) + isi('M14 17h20l4 12-6 9.5H16L10 29z') + isi('M24 20.5c4 3.7 5 6 5 8.3a5 5 0 0 1-10 0c0-2.3 1-4.6 5-8.3z', G) + isi('M24 26.3c1.5 1.4 1.9 2.3 1.9 3.2a1.9 1.9 0 0 1-3.8 0c0-.9.4-1.8 1.9-3.2z', D) + kot(17, 39.5, 14, 4, 2, G),
  kampus: isi('M12 24v9.5c0 3.7 5.5 6.5 12 6.5s12-2.8 12-6.5V24z', '#FFE9BC') + isi('M22.3 9.7a4 4 0 0 1 3.4 0L44 18.2c1.5.7 1.5 2.9 0 3.6l-18.3 8.5a4 4 0 0 1-3.4 0L4 21.8c-1.5-.7-1.5-2.9 0-3.6z') + grs('M24 20l15.5 3.5V33', G, 2.8) + bul(39.5, 35.5, 3.2, G),
  kursus: kot(9, 12, 30, 30, 2) + Array.from({ length: 4 }, (_, i) => kot(9 + i * 8, 7, 6, 7, 1.6)).join('') + [13.5, 26.5].map(x => isi(`M${x} 27v-6.5a4 4 0 0 1 8 0V27z`, G) + kot(x - 1.3, 26.5, 10.6, 2.6, 1.3, D)).join('') + isi('M19 42v-6.5a5 5 0 0 1 10 0V42z', D) + bul(26, 38, 1.1, G),
  nahwu: grs('M8 19.5c0 8.7 6 12 16 12s16-3.3 16-12', W, 5.6) + bul(24, 40.5, 3.4, G) + grs('M19 12.5l11-5.5', G, 4.2),
  sharaf: kot(4.5, 7, 11, 11, 3) + kot(18.5, 4, 11, 11, 3, G) + kot(32.5, 7, 11, 11, 3) + grs('M10 21v3.5M24 18v6.5M38 21v3.5', G, 2.8) + isi('M4 27.500h40v8.500a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7z') + kot(8.5, 31, 8.5, 7.5, 2, D) + kot(19.8, 31, 8.5, 7.5, 2, D) + kot(31, 31, 8.5, 7.5, 2, D),
  belajar: isi('M24 5a14 14 0 0 0-8.6 25c1.7 1.4 2.3 2.7 2.4 4.5h12.4c.1-1.8.7-3.1 2.4-4.5A14 14 0 0 0 24 5z', G) + grs('M24 33v-9m0 0-4.5-4.5M24 24l4.5-4.5', D, 2.4) + kot(17.5, 35.5, 13, 3.4, 1.7) + kot(19.5, 40.2, 9, 3.4, 1.7),
  lainnya: kot(7, 7, 15.5, 15.5, 5) + kot(25.5, 7, 15.5, 15.5, 5, G) + kot(7, 25.5, 15.5, 15.5, 5, P) + kot(25.5, 25.5, 15.5, 15.5, 5),
  kamus: kot(8, 6, 32, 36, 5) + isi('M13 6h-.5A4.5 4.5 0 0 0 8 10.5v27A4.5 4.5 0 0 0 12.5 42h.5z', G) + grs('M18.5 21.5c0 5.5 3 7.5 8.5 7.5s8.5-2 8.5-7.5', D, 3.8) + bul(27, 35, 2.4, D) + isi('M33 6h4v10l-2-1.7-2 1.7z', G),
  cari: `<circle cx="20.5" cy="20.5" r="12" fill="${P}" stroke="${W}" stroke-width="5"/>` + grs('M30.5 30.5 40 40', G, 6.6) + grs('M14.5 19a6.5 6.5 0 0 1 5-4.7', W, 2.6),
  target: bul(22, 26, 17) + bul(22, 26, 11, 'var(--t2,#0B7F60)') + bul(22, 26, 5.6) + grs('M22 26 37 11', G, 3.6) + isi('M35 13V6.5l6-3v5.3l5 .2-3.5 5.7H35z', G),
  atur: [0, 45, 90, 135].map(a => `<rect x="19.5" y="4.5" width="9" height="39" rx="3.4" fill="${W}" transform="rotate(${a} 24 24)"/>`).join('') + bul(24, 24, 14) + bul(24, 24, 7, G) + bul(24, 24, 3, D),
  tentang: bul(24, 24, 18) + bul(24, 15.3, 3, G) + grs('M24 23v10.5', D, 5),
  ulangan: `<rect x="8" y="9" width="23" height="30" rx="5" fill="${P}" transform="rotate(-9 20 24)"/>` + kot(15, 9, 25, 32, 5) + grs('M34 25a6.7 6.7 0 1 1-2-4.7', D, 3) + grs('M32.5 15.5v5h-5', D, 3) + bul(27.3, 25, 2, G),
  program: kot(6, 9, 36, 33, 6) + isi('M6 19v-4a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v4z', G) + grs('M15 5.5v7M33 5.5v7', W, 3.6) + isi('M27 23a8.5 8.5 0 1 0 5.5 13A9.5 9.5 0 0 1 27 23z', D),
  bunyi: grs('M14 21a10 10 0 0 1 20 0c0 8-6.5 8.5-7 14-.3 3.5-2.7 6-6.3 6-3.3 0-5.7-2.2-6-5.3', W, 5) + grs('M20 22a4 4 0 0 1 8 0c0 2.6-1.6 3.6-3.3 5', G, 3.6) + grs('M39.5 14.5c1.7 4 1.7 8.5 0 12.5', G, 3),
  kerap: `<circle cx="16" cy="17" r="9" fill="none" stroke="${W}" stroke-width="5.4"/>` + grs('M22.5 23.5 40 41', W, 5.4) + grs('M33 34l5-5M38 39l4-4', G, 4.6) + bul(16, 17, 3, G),
  sumber: isi('M11 9.5A4.5 4.5 0 0 1 15.5 5H29l9 9v24.5a4.5 4.5 0 0 1-4.5 4.5h-18a4.5 4.5 0 0 1-4.5-4.5z') + isi('M29 5l9 9h-6a3 3 0 0 1-3-3z', G) + grs('M17 20h13M17 26h13', D, 2.6) + bul(30, 35, 4.6, G) + grs('m28 35 1.5 1.5 2.6-2.9', D, 1.8),
  langit: bul(18, 18, 9, G) + grs('M18 3.5v2.5M3.5 18H6M7.7 7.7l1.8 1.8M28.3 7.7l-1.8 1.8', G, 2.8) + isi('M16 40.5a8 8 0 0 1-.5-16 11 11 0 0 1 21-1.5 8.8 8.8 0 0 1 .5 17.5z'),
  tes: kot(9, 8, 30, 35, 5) + kot(17, 4.5, 14, 8, 3.5, G) + grs('m14.5 21 2.3 2.3 4-4.3M14.5 32l2.3 2.3 4-4.3', 'var(--t2,#0B7F60)', 2.8) + grs('M26 22h8M26 33h8', D, 2.8),
  salat: masjid,
  suara: isi('M6 18.5A2.5 2.5 0 0 1 8.5 16H15l9.5-8a1.8 1.8 0 0 1 3 1.4v29.2a1.8 1.8 0 0 1-3 1.4L15 32H8.5A2.5 2.5 0 0 1 6 29.5z') + grs('M33 17.5a9 9 0 0 1 0 13M37.5 12a16.5 16.5 0 0 1 0 24', G, 3.6),
  baca: isi('M24 13C19.5 9.5 13 8.5 6 9.5V36c7-1 13.5 0 18 3.5z') + isi('M24 13C28.5 9.5 35 8.5 42 9.5V36c-7-1-13.5 0-18 3.5z', '#FFF3D0') + grs('M11 17c3-.2 5.7.3 8 1.4M11 23.5c3-.2 5.7.3 8 1.4', D, 2.2) + isi('M31 8.8h6V24l-3-2.7L31 24z', G),
  video: kot(5, 10, 38, 28, 7) + isi('M20 17.6v12.8a1.5 1.5 0 0 0 2.3 1.3l10.2-6.4a1.5 1.5 0 0 0 0-2.6l-10.2-6.4a1.5 1.5 0 0 0-2.3 1.3z', 'var(--t2,#0B7F60)') + grs('M12 43h24', G, 3.4),
  tanya: isi('M6 13a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H26l-9 7.5V35h-5a6 6 0 0 1-6-6z') + grs('M19.5 17.5a4.7 4.7 0 1 1 6.6 4.3c-1.4.6-2.1 1.5-2.1 3', D, 3.4) + bul(24, 29.7, 2.2, G),
  jadwal: bul(24, 25, 17) + grs('M24 15.5V25l6.5 4', D, 3.4) + bul(24, 25, 2.6, G) + grs('M9 9.5 13 6M39 9.5 35 6', G, 3.8),
  // keadaan di jalan
  taksi: kot(19, 7, 10, 6, 2.5, G) + isi('M12.5 16.5A4.5 4.5 0 0 1 16.8 13h14.4a4.5 4.5 0 0 1 4.3 3.5L38 24H10z') + isi('M5 28a5 5 0 0 1 5-5h28a5 5 0 0 1 5 5v8.5H5z') + isi('M14.8 17.5h18.4L35 23H13z', D) + bul(11.5, 29.7, 2.6, G) + bul(36.5, 29.7, 2.6, G) + kot(8, 36, 7, 6, 2.2) + kot(33, 36, 7, 6, 2.2) + kot(19, 29, 10, 3, 1.5, D),
  toko: isi('M9 22h30v18a2.5 2.5 0 0 1-2.5 2.5h-25A2.5 2.5 0 0 1 9 40z') + isi('M10 6.5h28l5 12a5 5 0 0 1-9.5 1.5 5 5 0 0 1-9.5 0 5 5 0 0 1-9.5 0A5 5 0 0 1 5 18.5z', G) + isi('M19.3 6.5h9.4l.8 13a5 5 0 0 1-5.5 3 5 5 0 0 1-5.5-3z') + kot(26, 28, 9, 14.5, 1.5, D) + kot(13, 28, 9, 8, 1.5, G),
  pasar: isi('M6 21h36l-3.6 18a4 4 0 0 1-4 3.2H13.6a4 4 0 0 1-4-3.2z') + grs('M12 21C12 11 17 6 24 6s12 5 12 15', G, 3.8) + grs('M16.5 27.5l1.2 9M24 27.5v9M31.5 27.5l-1.2 9', D, 2.8),
  kenalan: orang(33, 15, 1, G) + orang(16.5, 17.5, 1.12, W),
  sapaan: isi('M14 23V12.5a2.9 2.9 0 0 1 5.8 0V21V8.5a2.9 2.9 0 0 1 5.8 0V21V10a2.9 2.9 0 0 1 5.8 0v13-7.5a2.9 2.9 0 0 1 5.8 0V29c0 8-5 13.5-12 13.5-6 0-9-3-11.5-7.5L8.4 27.5c-1.5-2.9 2.2-5 4-2.7z') + grs('M39 6.5c1.7 1 3 2.3 3.8 4M8 9.5c.7-1.7 1.9-3.1 3.5-4', G, 3),
  bandara: `<g transform="rotate(38 24 24)">${isi('M24 3c2.2 0 3.6 3.3 3.6 7v7.5L43 27v4.5l-15.4-4.3V36l5 3.6v3.6L24 41l-8.6 2.2v-3.6l5-3.6v-8.8L5 31.5V27l15.4-9.5V10c0-3.7 1.4-7 3.6-7z')}${isi('M24 3c2.2 0 3.6 3.3 3.6 7v1.5h-7.2V10c0-3.7 1.4-7 3.6-7z', G)}</g>`,
  kereta: isi('M10 15A9 9 0 0 1 19 6h10a9 9 0 0 1 9 9v16a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5z') + kot(14.5, 12.5, 19, 11, 3, D) + bul(17, 30, 2.5, G) + bul(31, 30, 2.5, G) + grs('M15.5 36.5 11 42.5M32.5 36.5 37 42.5M13.5 40.5h21', G, 3.2),
  hotel: kot(4, 10, 5, 30, 2.5) + isi('M9 24h30a5 5 0 0 1 5 5v5H9z') + kot(39.5, 32, 4.5, 8, 2.2) + bul(15.5, 18.5, 4.4, G) + isi('M22 23.5v-3a4.5 4.5 0 0 1 4.5-4.5h9a4.5 4.5 0 0 1 4.5 4.5v3z', G),
  restoran: isi('M6 29a18 15 0 0 1 36 0z') + kot(3.5, 31, 41, 5, 2.5, G) + bul(24, 11.5, 3, G) + grs('M13.5 25c1.2-3 3.3-5 6-6', 'rgba(23,50,60,.4)', 2.6) + kot(12, 38, 24, 3.5, 1.7),
  arah: kot(22, 5, 4.5, 38, 2.2) + isi('M9 9h22l6.5 5.5L31 20H9a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z', G) + isi('M39 22.5H17L10.5 28l6.5 5.5h22a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z'),
  polisi: isi('M24 4.5 40 10v12.5c0 10-6.5 17-16 21-9.5-4-16-11-16-21V10z') + bintang(24, 23.5, 9),
  raudhah: masjid,
  tersesat: isi('M24 44s-14.5-12-14.5-24a14.5 14.5 0 0 1 29 0C38.5 32 24 44 24 44z') + grs('M19.7 16.2a4.6 4.6 0 1 1 6.4 4.2c-1.4.6-2.1 1.4-2.1 2.9', D, 3.2) + bul(24, 27.7, 2.1, G),
  apotek: kot(6, 13, 36, 29, 6) + grs('M17 12.5V10a3.5 3.5 0 0 1 3.5-3.5h7A3.5 3.5 0 0 1 31 10v2.5', G, 3.8) + kot(20.5, 19, 7, 17, 2, '#E0455E') + kot(15.5, 24, 17, 7, 2, '#E0455E'),
  hilang: kot(5, 15, 32, 25, 5) + grs('M15 14.5V11a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3.5', G, 3.6) + grs('M13 15.5v24', D, 2.4) + `<circle cx="32" cy="29" r="7" fill="${D}" stroke="${G}" stroke-width="3.6"/>` + grs('M37.5 34.5 43 40', G, 4.4),
  pengumuman: isi('M6 19.5A3.5 3.5 0 0 1 9.5 16H17l17-8.5v29L17 28H9.5A3.5 3.5 0 0 1 6 24.5z') + isi('M12 29.5h7.5l2.5 10a2.6 2.6 0 0 1-2.5 3h-3a2.6 2.6 0 0 1-2.5-2z', G) + grs('M39 16.5a8 8 0 0 1 0 11', G, 3.6),
  sekarang: bul(17, 19, 12.5, P) + grs('M17 12v7l-4 3', D, 2.6) + bul(31, 29, 13.5) + grs('M31 21v8l5.5 3', D, 3) + bul(31, 29, 2.2, G),
  // keadaan di kampus
  kartu: kartuNama,
  wawancara: kot(17, 4.5, 14, 23, 7) + grs('M10.5 21.5a13.5 13.5 0 0 0 27 0M24 35.5V42M17 42.5h14', G, 3.8) + grs('M22 12h4M22 17.5h4', D, 2.4),
  asrama: kot(9, 6, 30, 37, 4) + [12, 20.5, 29].map(x => [11.5, 20.5].map(y => kot(x + .8, y, 6, 5.5, 1.5, (x === 20.5) === (y > 15) ? G : D)).join('')).join('') + isi('M19.5 43v-9a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v9z', D),
  kelas: kot(5, 7, 38, 26, 4) + kot(9, 11, 30, 18, 2, D) + grs('M14 21c0 3.5 2.5 4.5 6 4.5s6-1 6-4.5', W, 2.6) + bul(20, 17, 1.5, G) + grs('M31 16v7', G, 2.6) + grs('M16 34 12 43M32 34l4 9', G, 3.4),
  pustaka: kot(6, 8, 9, 33, 2.5) + kot(16.5, 13, 8, 28, 2.5, G) + `<rect x="29" y="9" width="9" height="32" rx="2.5" fill="${W}" transform="rotate(-9 33 25)"/>` + grs('M9 15h3M9 20h3M20 19v14', D, 2.2) + grs('M5 43.5h38', P, 3),
  kantin: isi('M8 19h26v12a11 11 0 0 1-11 11h-4A11 11 0 0 1 8 31z') + grs('M34 22.5h2.5a5 5 0 0 1 0 10H33', G, 3.8) + grs('M15 13.5c-2-2.5 2-4 0-7M23 13.5c-2-2.5 2-4 0-7M30.5 13.5c-2-2.5 2-4 0-7', G, 3) + grs('M14 25v6a5 5 0 0 0 3 4.6', D, 2.6),
  presentasi: kot(5, 8, 38, 25, 4) + kot(3.5, 5.5, 41, 5, 2.5, G) + grs('M24 33v5M24 37l-7 6M24 37l7 6', W, 3.2) + kot(12, 21, 5, 7.5, 1.2, D) + kot(21, 17, 5, 11.5, 1.2, G) + kot(30, 14, 5, 14.5, 1.2, D),
  // ungkapan kajian
  pembuka: isi('M8 43V22C8 12.5 15 8 24 4.5 33 8 40 12.5 40 22v21z') + isi('M14 43V24c0-5.5 4.5-8.5 10-11 5.5 2.5 10 5.5 10 11v19z', D) + isi('M14 43V24c0-5.5 4.5-8.5 10-11v26z', G) + bul(20.5, 29, 1.5, D),
  penghubung: `<g transform="rotate(-40 24 24)" fill="none" stroke-width="5"><rect x="3.5" y="16.5" width="22" height="15" rx="7.5" stroke="${W}"/><path d="M24 31.5a7.5 7.5 0 0 1-1.5-15H37a7.5 7.5 0 0 1 0 15H29" stroke="${G}" stroke-linecap="round"/></g>`,
  hukum: kot(22, 8, 4, 33, 2) + kot(14, 39, 20, 4, 2, G) + bul(24, 8, 3.6, G) + grs('M9 14h30', W, 3.4) + isi('M9 14 3.5 27h11zM39 14l-5.5 13h11z', P) + isi('M3 26.5h12a6 6 0 0 1-12 0zM33 26.5h12a6 6 0 0 1-12 0z', G),
  akidah: isi('M24 42S5 31 5 18.5A10 10 0 0 1 24 14a10 10 0 0 1 19 4.5C43 31 24 42 24 42z') + bintang(24, 23.5, 6.5),
  simpan: isi('M14 34a9 9 0 0 1-1-17.9A12.5 12.5 0 0 1 36.5 18 8.2 8.2 0 0 1 36 34z') + grs('M24 20v18M17.5 32 24 38.5 30.5 32', G, 4.6),
  huruf: grs('M6 38 15.5 11 25 38M9.5 29.5h12', W, 4.6) + grs('M29 38l5.5-15L40 38M31 33h7', G, 3.8),
  tema: isi('M24 5.5a18.5 18.5 0 1 0 18.5 18.5A18.5 18.5 0 0 0 24 5.5z') + isi('M24 10.5a13.5 13.5 0 0 1 0 27z', D) + bintang(31, 24, 4),
  papan: kot(4, 12, 40, 25, 5) + [10, 17, 24, 31].map(x => kot(x, 17, 5, 5, 1.3, D)).join('') + [13, 20, 27, 34].map(x => kot(x - .5, 24, 4.5, 4, 1.2, D)).join('') + kot(15, 30.5, 18, 3.5, 1.6, G),
  cadangan: isi('M7 13a5 5 0 0 1 5-5h20l9 9v18a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5z') + kot(15, 8, 15, 10, 2, G) + kot(14, 25, 20, 15, 2.5, D) + kot(24.5, 10, 3, 6, 1, D),
  hapus: isi('M11 15h26l-2 24a4 4 0 0 1-4 3.7H17a4 4 0 0 1-4-3.7z') + kot(8, 9.5, 32, 5, 2.5, G) + kot(18.5, 5, 11, 6, 2.5, G) + grs('M19.5 21l.7 15M28.5 21l-.7 15', D, 2.8)
};
const SAMA = { 'kampus-kenal': 'kartu', 'kampus-wawancara': 'wawancara', 'kampus-daftar': 'tes', 'kampus-asrama': 'asrama', 'kampus-kelas': 'kelas', 'kampus-teman': 'kenalan', 'kampus-pustaka': 'pustaka', 'kampus-kantin': 'kantin', 'kampus-iqamah': 'kartu', 'kampus-presentasi': 'presentasi', dalil: 'quran', penutup: 'tanya', bicara: 'wawancara' };
export const adaGambar = n => !!LUKIS[SAMA[n] || n];
export const lukisan = (n, u = 48) => `<svg width="${u}" height="${u}" viewBox="0 0 48 48" aria-hidden="true">${LUKIS[SAMA[n] || n] || ''}</svg>`;
// gambar di dalam bingkai lengkung. f: warna modulnya, kosongkan supaya ikut warna halaman
export const gambar = (n, f = '', kelas = '') => `<span class="bingkai ${f ? `f-${f}` : ''} ${kelas}" aria-hidden="true">${lukisan(n)}</span>`;

// gambar besar yang samar di panggung latihan, dipasang sekali sebagai variabel gaya
const lepas = t => t.replace(/var\(--[a-z0-9]+,?([^)]*)\)/g, '#17323C');
for (const n of ['quran', 'hadits', 'percakapan', 'kajian', 'kampus', 'kursus', 'nahwu', 'sharaf'])
  document.documentElement.style.setProperty(`--hias-${n}`, `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${lepas(LUKIS[n])}</svg>`)}")`);
