// Membaca kecepatan siaran langsung dari datanya: MP3, AAC (ADTS), dan Opus (Ogg). Tidak menyentuh halaman.
const B1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], B2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], SR = [44100, 48000, 32000], SA = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000];
function bingkaiMp3(b, i) {
  if (b[i] !== 255 || (b[i + 1] & 0xE6) !== 0xE2) return null; const v = b[i + 1] >> 3 & 3, k = b[i + 2] >> 4, s = b[i + 2] >> 2 & 3; if (v === 1 || !k || k === 15 || s === 3) return null;
  const kb = (v === 3 ? B1 : B2)[k], hz = SR[s] / (v === 3 ? 1 : v === 2 ? 2 : 4), n = Math.floor((v === 3 ? 144000 : 72000) * kb / hz) + (b[i + 2] >> 1 & 1); return { n, detik: (v === 3 ? 1152 : 576) / hz, hz, mono: b[i + 3] >> 6 === 3, kb };
}
function bingkaiAac(b, i) {
  if (b[i] !== 255 || (b[i + 1] & 0xF6) !== 0xF0) return null; const s = b[i + 2] >> 2 & 15, n = (b[i + 3] & 3) << 11 | b[i + 4] << 3 | b[i + 5] >> 5; if (!SA[s] || n < 8) return null; return { n, detik: 1024 / SA[s], hz: SA[s], mono: ((b[i + 2] & 1) << 2 | b[i + 3] >> 6) === 1, kb: 0 };
}
export function pengukur() {
  let sisa = new Uint8Array(0), jenis = '', baca = null, byte = 0, detik = 0, hz = 0, mono = false, kb = 0, ubah = false, gran0 = -1, granB = 0;
  const ogg = b => { let i = 0; while (i + 27 <= b.length) { if (b[i] !== 79 || b[i + 1] !== 103 || b[i + 2] !== 103 || b[i + 3] !== 83) { i++; continue; } const s = b[i + 26]; if (i + 27 + s > b.length) break; let n = 27 + s; for (let k = 0; k < s; k++) n += b[i + 27 + k]; if (i + n > b.length) break; const g = b[i + 6] + b[i + 7] * 256 + b[i + 8] * 65536 + b[i + 9] * 16777216 + (b[i + 10] + b[i + 11] * 256) * 4294967296; const p = i + 27 + s; if (b[p] === 79 && b[p + 1] === 112 && b[p + 4] === 72) { mono = b[p + 9] === 1; hz = 48000; } else if (g > 0 && g < 2 ** 47) { if (gran0 < 0) gran0 = g; else { byte += n; detik = (g - gran0) / 48000; } } i += n; } return i; };
  return {
    tambah(x) {
      const b = new Uint8Array(sisa.length + x.length); b.set(sisa); b.set(x, sisa.length); let i = 0;
      if (!jenis) { if (b.length < 4000) { sisa = b; return; } for (let k = 0; k < b.length - 6 && !jenis; k++) { if (b[k] === 79 && b[k + 1] === 103 && b[k + 2] === 103 && b[k + 3] === 83) { jenis = 'Opus'; i = k; break; } for (const [j, f] of [['MP3', bingkaiMp3], ['AAC', bingkaiAac]]) { const p = f(b, k), q = p && k + p.n < b.length - 6 && f(b, k + p.n); if (q && q.hz === p.hz) { jenis = j; baca = f; i = k; break; } } } if (!jenis) { sisa = b.slice(-4000); return; } }
      if (jenis === 'Opus') { i = ogg(b.subarray(i)) + i; sisa = b.slice(Math.min(i, b.length)); return; }
      let geser = 0; while (i + 7 < b.length) { const p = baca(b, i); if (!p || hz && p.hz !== hz) { i++; if (++geser > 9000) break; continue; } if (i + p.n > b.length) break; if (kb && p.kb !== kb) ubah = true; kb = p.kb; hz = p.hz; mono = p.mono; byte += p.n; detik += p.detik; i += p.n; } sisa = b.slice(i);
    },
    hasil() { if (!jenis || detik < .4) return null; const r = byte * 8 / detik / 1000; return { jenis, kbps: Math.round(!ubah && kb ? kb : r), hz, mono, ubah, detik }; }
  };
}
