// Suara buatan komputer untuk kalimat yang belum punya rekaman penutur asli. Berkasnya ada di folder suara/.
// Kode suara: j = Anda, m n = laki-laki, p q = perempuan, t = bapak tua, a = anak, k = kajian, u = pengumuman
export const VERSI_SUARA = 1;
const PERAN = {
  'taksi-1': { D: 'm' }, 'taksi-2': { D: 'n' }, 'taksi-3': { D: 'm' }, 'toko-1': { D: 'p' }, 'pasar-1': { D: 't', E: 'n' }, 'kenalan-1': { D: 'n' }, 'sapaan-1': { D: 't' }, 'sapaan-2': { D: 'n', E: 'a' },
  'bandara-1': { D: 'm' }, 'kereta-1': { D: 'q' }, 'hotel-1': { D: 'p' }, 'hotel-2': { D: 'n' }, 'restoran-1': { D: 'n', E: 'm' }, 'arah-1': { D: 'm' }, 'polisi-1': { D: 'm' }, 'raudhah-1': { D: 'n' },
  'tersesat-1': { D: 'm' }, 'apotek-1': { D: 'q' }, 'hilang-1': { D: 'n' },
  'kampus-kenal-1': { D: 'n' }, 'kampus-wawancara-1': { D: 'm' }, 'kampus-daftar-1': { D: 'n' }, 'kampus-asrama-1': { D: 'm' }, 'kampus-asrama-2': { D: 'm' }, 'kampus-teman-2': { D: 'n' }, 'kampus-kantin-2': { D: 'n' }, 'kampus-kelas-1': { D: 'm' }, 'kampus-teman-1': { D: 'n' },
  'kampus-pustaka-1': { D: 'm' }, 'kampus-kantin-1': { D: 'n' }, 'kampus-iqamah-1': { D: 'm' }, 'kampus-presentasi-1': { D: 'm' },
  // cadangan bila rekaman penutur asli tidak bisa dimuat
  'taksi-asli': { D: 'm' }, 'toko-asli': { D: 'n' }, 'pasar-asli': { J: 'p', D: 'm' }, 'kenalan-asli': { D: 'n' }, 'kenalan-asli-2': { D: 'm' }, 'sapaan-asli': { D: 'n' }, 'bandara-asli': { D: 'm' },
  'kereta-asli': { D: 'n' }, 'hotel-asli': { D: 'n' }, 'restoran-asli': { D: 'm' }, 'arah-asli': { D: 'm' }, 'apotek-asli': { D: 'n' }
};
export const suaraBaris = (d, b) => d.suara?.[b.siapa] || PERAN[d.id]?.[b.siapa] || (b.siapa === 'J' ? 'j' : 'm');
// Nama berkas dihitung dari isi kalimat, jadi kalimat yang diubah tidak pernah memakai rekaman lama
export function namaSuara(kode, teks) {
  // tanwin gaya Mushaf (di atas huruf, sebelum alif) dan gaya lama (di atas alif) dihitung sebagai tulisan yang sama
  let a = 0xdeadbeef, b = 0x41c6ce57; const s = `${VERSI_SUARA}|${kode}|${teks.replace(/\u064b(\u0651?)ا/g, '$1ا\u064b')}`;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
