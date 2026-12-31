// Mesin Radio Online: mulai cepat, menyambung lagi sendiri, dan mengukur kecepatan siaran
import { S, simpan } from './alat.js';
import { berhenti as hentikanSuara, lepasHp } from './suara.js';
import { RADIO, JUDUL } from '../data/radio.js';
import { pengukur } from './radio-ukur.js';

const suara = new Audio(); suara.preload = 'none';
export const RA = { st: null, keadaan: 'diam', info: null, masuk: 0, pesan: '', judul: {}, sampai: 0, hemat: false, sejak: 0 }; // keadaan: diam, sambung, main, tahan, gagal
let sesi = 0, ukur = null, ukurDulu = null, ganti = null, jaga = 0, hls = null, gagalKe = 0, awal = 0, senyap = 0;
const beri = () => dispatchEvent(new Event('radio')), adaMse = (() => { try { return !!window.MediaSource && MediaSource.isTypeSupported('audio/mpeg'); } catch { return false; } })();
export const cari = id => RADIO.find(r => r.id === id), putarBisa = RADIO.filter(r => r.j !== 'luar');
const tidur = ms => new Promise(r => setTimeout(r, ms));
function catatInfo(h, s) {
  if (s !== sesi || !h) return; const l = RA.info; if (l && l.kbps === h.kbps && l.hz === h.hz && l.jenis === h.jenis) return; RA.info = { jenis: h.jenis, kbps: h.kbps, hz: h.hz, mono: h.mono, ubah: h.ubah };
  if (h.detik > 5 && !RA.hemat) { const u = S.radio.ukur = S.radio.ukur || {}; if (u[RA.st.id] !== h.kbps) { u[RA.st.id] = h.kbps; simpan(); } } beri();
}
function lepas() { clearTimeout(jaga); ganti?.abort(); ganti = null; hls?.destroy(); hls = null; suara.onplaying = suara.onwaiting = suara.onerror = suara.onended = null; try { suara.pause(); } catch {} if (suara.src) { if (suara.src.startsWith('blob:')) URL.revokeObjectURL(suara.src); suara.removeAttribute('src'); suara.load(); } }
export function hentikan(pesan = '') { sesi++; lepas(); RA.keadaan = 'diam'; RA.info = null; RA.pesan = pesan; RA.masuk = 0; clearTimeout(senyap); RA.sampai = 0; if (navigator.mediaSession) navigator.mediaSession.playbackState = 'none'; beri(); }
const alamat = st => RA.hemat && st.hemat ? st.hemat : st.u;

/* Jalan cepat untuk MP3: datanya diambil sendiri, ditahan sampai cukup untuk sekitar dua detik, lalu diputar.
   Pemutar bawaan browser menunggu jauh lebih banyak, jadi baru berbunyi sesudah enam sampai sembilan detik. */
async function jalanCepat(st, s) {
  const m = new MediaSource(); suara.src = URL.createObjectURL(m); const mulai = suara.play(); mulai?.catch(e => { if (s === sesi && e.name === 'NotAllowedError') gagal(s, 'Ketuk sekali lagi untuk mendengar.'); });
  await new Promise(r => m.addEventListener('sourceopen', r, { once: true })); if (s !== sesi) return; const b = m.addSourceBuffer('audio/mpeg'); b.mode = 'sequence';
  let tahan = [], n = 0, bantal = 1.7, coba = 0, lepasTahan = false; ukur = pengukur(); ukurDulu = null;
  const selesai = () => new Promise(r => b.updating ? b.addEventListener('updateend', r, { once: true }) : r()), sisa = () => b.buffered.length ? b.buffered.end(b.buffered.length - 1) - suara.currentTime : 0;
  suara.onwaiting = () => { if (s === sesi && RA.keadaan === 'main') { lepasTahan = false; bantal = Math.min(8, bantal + 1.5); RA.keadaan = 'tahan'; beri(); } };
  while (s === sesi) {
    ganti = new AbortController(); const g = ganti; let diam = setTimeout(() => g.abort(), 12000);
    try {
      const r = await fetch(alamat(st), { signal: g.signal, cache: 'no-store' }); if (!r.ok || !r.body) throw new Error(r.status); const d = r.body.getReader();
      while (s === sesi) {
        const { done, value } = await d.read(); if (done || s !== sesi) break; clearTimeout(diam); diam = setTimeout(() => g.abort(), 9000);
        ukur.tambah(value); const h = ukur.hasil(); if (h) catatInfo(h, s); tahan.push(value); n += value.length; const cukup = bantal * (h?.kbps || st.b || 128) * 125;
        if (!lepasTahan && n < cukup) continue; lepasTahan = true; coba = 0;
        const x = new Uint8Array(n); let p = 0; for (const y of tahan) { x.set(y, p); p += y.length; } tahan = []; n = 0;
        await selesai(); if (s !== sesi || m.readyState !== 'open') return; b.appendBuffer(x); await selesai();
        if (b.buffered.length && suara.currentTime < b.buffered.start(0)) suara.currentTime = b.buffered.start(0); if (suara.paused && RA.keadaan !== 'gagal') suara.play().catch(() => {});
        if (b.buffered.length && suara.currentTime - b.buffered.start(0) > 45) { b.remove(0, suara.currentTime - 15); await selesai(); }
      }
    } catch (e) { if (s !== sesi) return; }
    clearTimeout(diam); if (s !== sesi) return; if (++coba > 5) return gagal(s); if (coba > 1 && sisa() < .3) { RA.keadaan = RA.masuk ? 'tahan' : 'sambung'; beri(); } if (coba > 1) await tidur(Math.min(8000, 700 * 2 ** (coba - 2)));
  }
}
// mengukur siaran yang diputar oleh pemutar bawaan, dengan mengintip beberapa detik datanya sekali saja
async function intip(st, s) {
  const c = new AbortController(), batas = setTimeout(() => c.abort(), 7000), p = pengukur(); try { const r = await fetch(alamat(st), { signal: c.signal }), d = r.body.getReader(); while (s === sesi) { const { done, value } = await d.read(); if (done) break; p.tambah(value); const h = p.hasil(); if (h?.detik > 4) break; } } catch {} clearTimeout(batas); c.abort(); const h = p.hasil(); if (h) catatInfo({ ...h, kbps: Math.round(h.kbps / 2) * 2 }, s);
}
async function intipHls(u, s) {
  try {
    const ambil = async x => { const r = await fetch(x); if (!r.ok) throw 0; return r.text(); }; let t = await ambil(u), rata = +(t.match(/AVERAGE-BANDWIDTH=(\d+)/) || t.match(/BANDWIDTH=(\d+)/) || [])[1] || 0;
    if (/#EXT-X-STREAM-INF/.test(t)) { u = new URL(t.split('\n').find(x => x.trim() && !x.startsWith('#')).trim(), u).href; t = await ambil(u); } const L = t.split('\n').map(x => x.trim()), i = L.findLastIndex(x => x.startsWith('#EXTINF')), detik = parseFloat(L[i].slice(8)), seg = L.slice(i + 1).find(x => x && !x.startsWith('#')), b = new Uint8Array(await (await fetch(new URL(seg, u))).arrayBuffer()), p = pengukur(); p.tambah(b); const h = p.hasil();
    catatInfo({ jenis: 'AAC', kbps: h?.kbps || Math.round((rata || b.length * 8 / detik) / 1000), hz: h?.hz || 0, mono: h?.mono, detik: 9 }, s);
  } catch {}
}
async function jalanBiasa(st, s) {
  const u = alamat(st), hlsAsli = st.j === 'hls' && suara.canPlayType('application/vnd.apple.mpegurl');
  if (st.j === 'hls' && !hlsAsli) { const { default: Hls } = await import('../pustaka/hls.light.min.mjs'); if (s !== sesi) return; if (!Hls.isSupported()) return gagal(s, 'Browser ini belum bisa memutar siaran jenis ini.'); hls = new Hls({ enableWorker: false, liveSyncDurationCount: 2, maxBufferLength: 30 }); hls.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) ulang(st, s); }); hls.loadSource(u); hls.attachMedia(suara); }
  else suara.src = u + (st.j === 'asli' ? `${u.includes('?') ? '&' : '?'}t=${Date.now()}` : '');
  suara.onerror = () => ulang(st, s); suara.onended = () => ulang(st, s);
  suara.onwaiting = () => { if (s === sesi && RA.keadaan === 'main') { RA.keadaan = 'tahan'; beri(); clearTimeout(jaga); jaga = setTimeout(() => ulang(st, s), 12000); } };
  suara.play().catch(e => { if (s === sesi && e.name === 'NotAllowedError') gagal(s, 'Ketuk sekali lagi untuk mendengar.'); }); jaga = setTimeout(() => RA.keadaan !== 'main' && ulang(st, s), 15000);
}
function ulang(st, s) { if (s !== sesi) return; if (++gagalKe > 3) return gagal(s); const k = gagalKe; clearTimeout(jaga); RA.keadaan = 'sambung'; beri(); jaga = setTimeout(() => { if (s === sesi) { const n = ++sesi; lepas(); gagalKe = k; pasang(st, n); } }, 600 * 2 ** k); }
function gagal(s, pesan) { if (s !== sesi) return; sesi++; lepas(); RA.keadaan = 'gagal'; RA.pesan = pesan || (navigator.onLine === false ? 'Internet terputus. Sambungkan dulu, lalu putar lagi.' : 'Siarannya belum menjawab. Mungkin radionya sedang tidak mengudara. Coba lagi atau pilih radio lain.'); beri(); }
function pasang(st, s) {
  suara.onplaying = () => { if (s !== sesi) return; clearTimeout(jaga); RA.keadaan = 'main'; gagalKe = 0; if (!RA.masuk) RA.masuk = (performance.now() - awal) / 1000; if (!ukurDulu && !(st.j === 'mp3' && adaMse)) { ukurDulu = s; st.j === 'hls' ? intipHls(alamat(st), s) : intip(st, s); } beri(); kendaliHp(); };
  (st.j === 'mp3' && adaMse ? jalanCepat : jalanBiasa)(st, s).catch(() => gagal(s));
}
export function putar(id, { hemat = !!S.radio.hemat } = {}) {
  const st = cari(id); if (!st || st.j === 'luar') return; hentikanSuara(); lepasHp(); const s = ++sesi, tidurDulu = RA.sampai; lepas(); Object.assign(RA, { st, keadaan: 'sambung', info: null, masuk: 0, pesan: '', hemat: hemat && !!st.hemat, sampai: tidurDulu, sejak: Date.now() });
  awal = performance.now(); gagalKe = 0; ukurDulu = null; suara.volume = volume(); S.radio.akhir = id; simpan(); beri(); pasang(st, s); ambilJudul();
}
export const volume = () => { const v = S.radio.volume; return typeof v === 'number' && v >= 0 && v <= 1 ? v : 1; };
export function aturVolume(v) { S.radio.volume = v; suara.volume = v; simpan(); }
export const geser = arah => { const L = putarBisa, i = L.findIndex(r => r.id === (RA.st?.id || S.radio.akhir)); putar(L[(i + arah + L.length) % L.length].id); };
export const bunyi = () => ['sambung', 'main', 'tahan'].includes(RA.keadaan);
// pengatur waktu tidur: volumenya turun perlahan di sepuluh detik terakhir
export function aturTidur(menit) { clearTimeout(senyap); RA.sampai = menit ? Date.now() + menit * 6e4 : 0; const cek = () => { if (!RA.sampai) return; const s = RA.sampai - Date.now(); if (s <= 0) { hentikan('Pengatur waktu selesai. Semoga istirahat Anda tenang.'); suara.volume = volume(); return; } if (s < 10000) suara.volume = volume() * s / 10000; senyap = setTimeout(cek, s < 10000 ? 250 : Math.min(s - 9900, 30000)); }; if (menit) cek(); else suara.volume = volume(); beri(); }

/* ---------- acara yang sedang tayang ---------- */
const betulkan = t => { if (!/[\u00D8-\u00DB][\u0080-\u00BF]/.test(t)) return t; try { return decodeURIComponent(escape(t)); } catch { return t.replace(/[\u0080-\u00FF]+/g, ' '); } }; // tulisan Arab yang rusak di server radionya
export function rapikanJudul(t) {
  t = betulkan(String(t || '')).replace(/\uFFFD/g, '').replace(/&amp;/g, 'dan').replace(/[<>"`]/g, '').replace(/\.(mp3|wav|m4a)$/i, '').replace(/_/g, ' ').trim(); const live = /^\W*live\b/i.test(t) && !/^live broadcast$/i.test(t);
  t = t.replace(/^#?\d{1,3}[_ ]+(edit)?\s*(MQ)?\s*[-–]\s*/i, '').replace(/^\W*live\b\W*/i, '').replace(/^\d{6,8}\s*[-–]?\s*/, '').replace(/^[\s\-–|]+|[\s\-–|]+$/g, '').replace(/\s+/g, ' ').slice(0, 110);
  if (!t || /^(live )?broadcast$|unknown|^airtime/i.test(t)) return null; if (/^=*\s*(jeda|iklan|promo|jingle)/i.test(t)) return { t: 'Jeda siaran', live: false }; return { t, live };
}
let judulKapan = 0;
export async function ambilJudul(paksa) {
  if (!paksa && Date.now() - judulKapan < 25000 || document.visibilityState !== 'visible') return; judulKapan = Date.now(); const J = {};
  await Promise.all(Object.entries(JUDUL).map(async ([k, u]) => { try {
    const r = await fetch(u, { signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined }), j = await r.json();
    if (k === 'fajri') { const x = rapikanJudul(j.now_playing?.song?.text || j.now_playing?.song?.title); if (x) { x.live ||= !!j.live?.is_live; J.fajri = x; } return; }
    const L = [j.icestats?.source || []].flat(); for (const st of RADIO) if (st.d?.[0] === k) { const s = L.find(y => String(y.listenurl || '').endsWith('/' + st.d[1])), x = s && rapikanJudul(s.title); if (x) J[st.id] = x; }
  } catch {} })); if (Object.keys(J).length) { RA.judul = J; beri(); kendaliHp(); }
}
function kendaliHp() {
  const m = navigator.mediaSession; if (!m || !window.MediaMetadata || !bunyi() || !RA.st) return; try { m.metadata = new MediaMetadata({ title: RA.st.n, artist: RA.judul[RA.st.id]?.t || RA.st.k, album: 'Radio Online, Dengar Paham', artwork: [{ src: new URL('icons/ikon-512.png', document.baseURI).href, sizes: '512x512', type: 'image/png' }] }); m.playbackState = 'playing';
    const id = RA.st.id; for (const [a, f] of [['play', () => putar(id)], ['pause', () => hentikan()], ['stop', () => hentikan()], ['previoustrack', () => geser(-1)], ['nexttrack', () => geser(1)]]) try { m.setActionHandler(a, f); } catch {} } catch {}
}
// suara lain di aplikasi, mikrofon, dan video selalu didahulukan
addEventListener('suara-lain', () => bunyi() && hentikan());
addEventListener('online', () => { if (RA.keadaan === 'gagal' && RA.st && Date.now() - RA.sejak < 36e5 && RA.masuk) putar(RA.st.id); });
