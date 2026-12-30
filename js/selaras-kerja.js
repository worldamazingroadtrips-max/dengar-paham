// Pekerja di belakang layar, supaya halaman tidak tersendat saat rekaman dicocokkan
import { waktuKata } from './selaras.js';
import { MODEL } from './selaras-model.js';
onmessage = e => { const { no, pcm, P } = e.data; let H = null; try { H = waktuKata(pcm, P, MODEL); H = { H: [...H], skor: H.skor }; } catch (x) { H = { galat: String(x) }; } postMessage({ no, ...H }); };
