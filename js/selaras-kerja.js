// Pekerja di belakang layar, supaya halaman tidak tersendat saat rekaman dicocokkan
import { waktuKata, HARGA } from './selaras.js';
import { MODEL } from './selaras-model.js';
onmessage = e => { const { no, pcm, P } = e.data; let H = null; try { H = waktuKata(pcm, P, MODEL);
  // kalau lebih dari sepertiganya dianggap ucapan asing, dugaan itu tidak bisa dipercaya: hitung lagi tanpa dugaan itu
  if (H.asing.reduce((n, [a, z]) => n + z - a, 0) > P.reduce((n, p) => n + p.z - p.a, 0) / 3) { const simpan = [...HARGA]; HARGA[0] = HARGA[1] = 1e9; try { H = waktuKata(pcm, P, MODEL); } finally { HARGA[0] = simpan[0]; HARGA[1] = simpan[1]; } }
  H = { H: [...H], skor: H.skor, asing: H.asing }; } catch (x) { H = { galat: String(x) }; } postMessage({ no, ...H }); };
