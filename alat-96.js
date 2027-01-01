// Alat sementara: memeriksa rujukan kitab dan letak bacaan di rekaman
const K = document.getElementById('k'), P = new URLSearchParams(location.search), tulis = t => { K.textContent += '\n' + t; };
const SH = 'https://mcp.shamela.ws'; let sesi = '', no = 0;
async function rpc(method, params, kabar) {
  const h = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }; if (sesi) h['Mcp-Session-Id'] = sesi;
  const r = await fetch(SH, { method: 'POST', headers: h, body: JSON.stringify({ jsonrpc: '2.0', ...(kabar ? {} : { id: ++no }), method, ...(params ? { params } : {}) }) });
  sesi = r.headers.get('mcp-session-id') || sesi; const t = await r.text(); if (kabar) return; if (!r.ok) throw new Error(r.status + ' ' + t.slice(0, 300));
  const d = /^\s*\{/.test(t) ? JSON.parse(t) : JSON.parse(t.split('\n').filter(x => x.startsWith('data:')).pop().slice(5)); if (d.error) throw new Error(JSON.stringify(d.error)); return d.result;
}
async function buka() { const r = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'pemeriksa-rujukan', version: '1' } }); await rpc('notifications/initialized', null, true).catch(() => {}); return r; }
// == bantu ==
const polos = s => s.normalize('NFC').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\u0621-\u064a]/g, '');
const jarak = (a, b) => { if (a === b) return 0; const n = a.length, m = b.length; let r = Array.from({ length: m + 1 }, (_, i) => i); for (let i = 1; i <= n; i++) { const c = [i]; for (let j = 1; j <= m; j++) c[j] = Math.min(r[j] + 1, c[j - 1] + 1, r[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); r = c; } return r[m] / Math.max(n, m, 1); };
const bagian = async (u, a, b) => { for (let k = 0; ; k++) try { const r = await fetch(u, { headers: { Range: `bytes=${a}-${b}` } }); if (r.status !== 206 && r.status !== 200) throw new Error('status ' + r.status); return [await r.arrayBuffer(), r.headers.get('content-range')]; } catch (e) { if (k > 4) throw e; await new Promise(y => setTimeout(y, 700 * (k + 1))); } };
async function rekaman(u) { let [b, cr] = await bagian(u, 0, 65535), v = new Uint8Array(b), i = 0, geser = 0; if (v[0] === 73 && v[1] === 68 && v[2] === 51) i = 10 + (v[6] << 21 | v[7] << 14 | v[8] << 7 | v[9]); if (i > 64000) { geser = i; [b] = await bagian(u, i, i + 65535); v = new Uint8Array(b); i = 0; } while (i < v.length - 4 && !(v[i] === 255 && (v[i + 1] & 224) === 224 && (v[i + 2] >> 4) % 15)) i++; const V1 = (v[i + 1] >> 3 & 3) === 3, br = (V1 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[v[i + 2] >> 4], sr = (V1 ? [44100, 48000, 32000] : [22050, 24000, 16000])[v[i + 2] >> 2 & 3], xing = String.fromCharCode(...v.slice(i, i + 200)).match(/Xing|Info|VBRI/); return { u, awal: geser + i, laju: br * 125, sr, vbr: xing && xing[0] !== 'Info', byteLength: cr ? +cr.split('/')[1] : b.byteLength, ket: `mulai ${geser + i}, ${br} kbps, ${sr} Hz, ${xing ? xing[0] : 'tanpa tanda'}` }; }
async function potong(B, a, n, sr) { const i = Math.max(B.awal, Math.floor(B.awal + (a - .3) * B.laju)), j = Math.min(B.byteLength, Math.ceil(B.awal + (a + n + .3) * B.laju)), x = new OfflineAudioContext(1, 1, sr), [b] = await bagian(B.u, i, j - 1), d = await x.decodeAudioData(b); const lebih = a - (i - B.awal) / B.laju, s = Math.max(0, Math.round(lebih * sr)), c0 = d.getChannelData(0); if (P.get('rata') && d.numberOfChannels > 1) { const c1 = d.getChannelData(1), g = P.get('rata') === '2' ? 0 : .5; for (let q = 0; q < c0.length; q++) c0[q] = g ? (c0[q] + c1[q]) * g : c1[q]; } if (P.get('tajam')) { const k = +P.get('tajam'); let l = 0, e = 0; for (let q = 0; q < c0.length; q++) { const z = c0[q]; c0[q] = z - k * l; l = z; e += c0[q] * c0[q]; } const g = Math.min(20, .08 / Math.sqrt(e / c0.length + 1e-9)); for (let q = 0; q < c0.length; q++) c0[q] = Math.max(-1, Math.min(1, c0[q] * g)); } return c0.slice(s, s + Math.round(n * sr)); }
async function regu(n, hitung) {
  const kode = `import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5').then(async ({ pipeline, env }) => { env.allowLocalModels = false; env.backends.onnx.wasm.numThreads = 1; const S = await pipeline('automatic-speech-recognition', '${MODEL}', { dtype: '${P.get('d') || 'q8'}', device: 'wasm' }); onmessage = async e => { try { const r = await S(e.data.pcm, { language: 'arabic', task: 'transcribe', return_timestamps: 'word' }); postMessage({ r: r.chunks.map(c => [c.text, c.timestamp[0], c.timestamp[1]]) }); } catch (x) { postMessage({ galat: String(x) }); } }; postMessage({ siap: 1 }); }).catch(x => postMessage({ mati: String(x) }))`;
  const url = URL.createObjectURL(new Blob([kode], { type: 'text/javascript' })), nganggur = [], tunggu = []; let hidup = 0;
  for (let k = 0; k < n; k++) { const w = new Worker(url, { type: 'module' }); await new Promise(ya => { w.onmessage = e => { if (e.data.siap) { hidup++; nganggur.push(w); } else tulis('pekerja mati ' + e.data.mati); ya(); }; w.onerror = e => { tulis('pekerja galat ' + e.message); ya(); }; }); }
  if (!hidup) return null; const pinjam = () => nganggur.length ? Promise.resolve(nganggur.pop()) : new Promise(y => tunggu.push(y)), balik = w => { const y = tunggu.shift(); y ? y(w) : nganggur.push(w); };
  return async (pcm, a, lama) => { const w = await pinjam(); return new Promise(ya => { w.onmessage = e => { balik(w); hitung(lama, e.data.galat ? 1 : 0); ya(e.data.galat ? [] : e.data.r.map(([s, x, y]) => [s.trim(), Math.round((a + x) * 100), Math.round((a + (y ?? lama)) * 100)])); }; w.postMessage({ pcm }, [pcm.buffer]); }); };
}
const MODEL = P.get('m') || 'onnx-community/whisper-base_timestamped', dtk = n => n.toFixed(2);
// == usai ==
const tunggu = ms => new Promise(y => setTimeout(y, ms));
const kerja = {
  // letak bacaan di rekaman kitab: dicari dengan pengenal suara, lalu tiap katanya diselaraskan
  async letak() {
    const v = P.get('v'), D = await (await fetch(sumberAlat(`b18-sasaran-${v}.json`))).json(), hanya = (P.get('id') || '').split(',').filter(Boolean), L = D.filter(d => !hanya.length || hanya.includes(d.id)), B = {};
    const { waktuKata } = await import('https://worldamazingroadtrips-max.github.io/dengar-paham/js/selaras.js'), { MODEL: BUNYI } = await import('https://worldamazingroadtrips-max.github.io/dengar-paham/js/selaras-model.js');
    let simpan = {}; try { simpan = JSON.parse(localStorage.getItem('b18') || '{}'); } catch {} if (P.get('ulang')) simpan = {};
    const S = await regu(+P.get('n') || 2, () => {}); tulis(S ? 'siap' : 'tanpa pengenal'); if (!S) return;
    // kecocokan runtun: berapa bagian T yang muncul berurutan di R
    const cocok = (T, R) => { const n = T.length, m = R.length, M = Array.from({ length: n + 1 }, () => new Float32Array(m + 1)), A = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1)); let b = [0, 0, 0]; for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { const a = T[i - 1], c = R[j - 1], s = a === c ? 1 : (jarak(a, c) / Math.max(a.length, c.length) <= .34 ? .7 : -.6), x = M[i - 1][j - 1] + s, y = M[i - 1][j] - .45, z = M[i][j - 1] - .35, w = Math.max(0, x, y, z); M[i][j] = w; A[i][j] = w === 0 ? 0 : w === x ? 1 : w === y ? 2 : 3; if (w > b[0]) b = [w, i, j]; } let [, i, j] = b; const P2 = []; while (i && j && A[i][j]) { const q = A[i][j]; if (q === 1) { P2.push([i - 1, j - 1]); i--; j--; } else if (q === 2) i--; else j--; } return { nilai: b[0] / n, P: P2.reverse() }; };
    const satu = async d => {
      if (simpan[d.id]) return tulis(simpan[d.id]); const R = B[d.u] ||= rekaman(d.u), b = await R, T = [...d.pre, ...d.q, ...d.post], n0 = d.pre.length, n1 = n0 + d.q.length; let baik = null, jejak = [];
      const banyak = Math.max(1, Math.ceil((d.q.length * .62 + 5) / 24)), dengar = async (a, utuh) => { a = Math.max(0, a); const X = []; for (let k = 0; k < (utuh ? banyak : 1); k++) { const s = a + k * 24, Y = (await S(await potong(b, s, 28, 16000), s, 28)).map(x => [polos(x[0]), x[1], x[2]]).filter(x => x[0] && (!k || x[1] >= (s + 2) * 100)); while (k && X.length && X[X.length - 1][1] >= (s + 2) * 100) X.pop(); X.push(...Y); } const c = cocok(T, X.map(x => x[0])), fq = c.P.filter(p => p[0] >= n0 && p[0] < n1).length / d.q.length; c.nilai = c.nilai * .35 + fq * .65; jejak.push(`${Math.round(a)}:${Math.round(c.nilai * 100)}`); if (!baik || c.nilai > baik.nilai) baik = { ...c, X, a }; return c.nilai; };
      for (let k = 0; k <= d.j * 2; k++) { const g = (k + 1 >> 1) * (k % 2 ? 1 : -1) * 23; if (d.t + g < -20) continue; const c = await dengar(d.t - 8 + g); if (c >= .8 && banyak === 1) break; if (c >= .2) { for (let u = 0; u < 2; u++) { const q = baik.P.filter(p => p[0] >= n0 && p[0] < n1), p = q[0] || baik.P[baik.P.length - 1]; if (!p) break; const t0 = baik.X[p[1]][1] / 100 - (p[0] - n0) * .6; await dengar(t0 - 4, true); if (baik.nilai >= .75) break; } if (baik.nilai >= .6) break; } }
      if (!baik || baik.nilai < .5) return tulis(`${d.id} TIDAK KETEMU ${jejak.join(' ')}`);
      // batas bacaan dari kata yang dikenali, lalu kata demi kata diselaraskan dengan bunyinya
      const M = baik.P, Q = M.filter(p => p[0] >= n0 && p[0] < n1), kiri = M.filter(p => p[0] < n0).slice(-3), kanan = M.filter(p => p[0] >= n1).slice(0, 3); if (!Q.length) return tulis(`${d.id} TANPA ISI ${jejak.join(' ')}`);
      const laju = .55; let t0 = baik.X[Q[0][1]][1] / 100 - (Q[0][0] - n0) * laju, t1 = baik.X[Q[Q.length - 1][1]][2] / 100 + (n1 - 1 - Q[Q.length - 1][0]) * laju, a = Math.max(0, t0 - 2.6), z = t1 + 2.4; const pcm = await potong(b, a, z - a, 16000);
      const W = [...d.pw, ...d.w, ...d.sw], H = waktuKata(pcm, [{ w: W, a: 0, z: z - a }], BUNYI), J = H[0].slice(d.pw.length, d.pw.length + d.w.length).map(x => x ? [x[0] + a, x[1] + a] : null), ada = J.filter(Boolean); if (!ada.length) return tulis(`${d.id} SELARAS GAGAL`);
      const s0 = ada[0][0], s1 = ada[ada.length - 1][1], uji = (await S(await potong(b, Math.max(0, s0 - .1), s1 - s0 + .25, 16000), 0, s1 - s0 + .25)).map(x => x[0]).join(' ');
      const baris = `${d.id};${d.r};${Math.round(baik.nilai * 100)};${H.skor.toFixed(2)};${J.map(x => x ? `${Math.round(x[0] * 100)}-${Math.round((x[1] - x[0]) * 100)}` : 'x').join(',')};${uji}`; simpan[d.id] = baris; try { localStorage.setItem('b18', JSON.stringify(simpan)); } catch {} tulis(baris);
    };
    const antre = L.slice(); await Promise.all([0, 1].map(async () => { while (antre.length) { const d = antre.shift(); try { await satu(d); } catch (e) { tulis(`${d.id} GAGAL ${e}`); } } }));
  },
  // akhir letak

  // boleh diambil langsung atau ditampilkan dalam bingkai?
  async jalur() { for (const u of ['https://shamela.ws/book/21713/208', 'https://sunnah.com/bukhari:744', 'https://dorar.net/hadith/sharh/16366', 'https://hadeethenc.com/id/browse/hadith/3104', 'https://binbaz.org.sa/fatwas/2400/x', 'https://islamqa.info/ar/answers/39399']) { try { const r = await fetch(u); tulis(u + ' ' + r.status + ' ' + (await r.text()).length); } catch (e) { tulis(u + ' ' + e); } } },
  // beberapa halaman dalam satu layar. u=alamat dipisah spasi, l,t lebar tinggi tiap bingkai, s skala, y geser
  async bingkai() {
    K.textContent = ''; const L = P.get('u').split(' '), l = +P.get('l') || 600, t = +P.get('t') || 500, s = +P.get('s') || .5, y = +P.get('y') || 0;
    const W = document.createElement('div'); W.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px'; document.body.append(W);
    for (const u of L) { const d = document.createElement('div'); d.style.cssText = `width:${l * s}px;height:${t * s}px;overflow:hidden;position:relative;border:1px solid #999`; const f = document.createElement('iframe'); f.src = u; f.style.cssText = `width:${l}px;height:${t + y}px;border:0;transform-origin:0 0;transform:scale(${s}) translateY(${-y}px)`; d.append(f); W.append(d); }
    await tunggu(+P.get('w') || 6000);
  },
  async shamela() { const a = await buka(); tulis(JSON.stringify(a).slice(0, 1500)); const t = await rpc('tools/list', {}); tulis(JSON.stringify(t, null, 1).slice(0, 9000)); },
};
try { await kerja[P.get('k') || 'shamela'](); tulis('SELESAI'); } catch (e) { tulis('GAGAL ' + (e.stack || e)); }
