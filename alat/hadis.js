// Alat sementara untuk menyusun modul Al-Hadits: membaca API resmi HadeethEnc dan mengukur rekaman resmi IslamHouse
const K = document.getElementById('k'), P = new URLSearchParams(location.search), A = 'https://hadeethenc.com/api/v1', tulis = t => { K.textContent += '\n' + t; }, dtk = n => n.toFixed(2);
const ambil = async (u, o) => { const t = performance.now(), r = await fetch(u, o), b = await r.text(); return [r.status, Math.round(performance.now() - t), b, r.headers]; };
const kerja = {
  async api() {
    for (const u of ['/languages', '/categories/roots/?language=id', '/hadeeths/list/?language=id&category_id=5&page=1&per_page=3', '/hadeeths/search?language=id&phrase=sabar', '/hadeeths/one/?language=id&id=4709', '/hadeeths/multiple?language=id&ids=4709,66516']) try { const [s, ms, b] = await ambil(A + u); tulis(`\n${u} -> ${s} ${ms} ms ${b.length} huruf\n${b.slice(0, +P.get('n') || 700)}`); } catch (e) { tulis(u + ' GAGAL ' + e); }
  },
  async kunci() { const [s, ms, b] = await ambil(`${A}/hadeeths/one/?language=id&id=${P.get('id')}`), d = JSON.parse(b); for (const k in d) tulis(`${k}: ${typeof d[k] === 'string' ? d[k].length + ' huruf | ' + d[k].slice(0, 160) : JSON.stringify(d[k]).slice(0, 160)}`); },
  async teks() {
    const L = P.get('ids').split(','), F = (P.get('f') || 'title,hadeeth_intro,hadeeth,attribution,grade').split(','); const [s, ms, b] = await ambil(`${A}/hadeeths/multiple?language=${P.get('b') || 'id'}&ids=${L}`), D = JSON.parse(b);
    for (const id of L) { const d = D.find(x => String(x.id) === id); tulis(`\n#${id}`); if (!d) tulis('TIDAK ADA'); else for (const f of F) tulis(`${f}: ${Array.isArray(d[f]) ? JSON.stringify(d[f]) : d[f]}`); }
  },
  async berkas() { for (const u of P.getAll('u')) { try { const r = await fetch(u, { headers: { Range: 'bytes=0-65535' } }); const b = await r.arrayBuffer(); tulis(`${u}\n CORS boleh, ${r.status}, ${b.byteLength} bita, ${r.headers.get('content-range')} ${r.headers.get('content-type')}`); } catch (e) { tulis(`${u}\n CORS tidak boleh: ${e}`); } const a = new Audio(); a.preload = 'metadata'; await new Promise(ya => { const t = setTimeout(ya, 20000); a.onloadedmetadata = a.onerror = () => { clearTimeout(t); ya(); }; a.src = u; }); tulis(` lama ${a.duration} detik, bisa dilompati: ${a.seekable.length ? a.seekable.end(0) : 0}`); a.src = ''; } },
  // mencari jeda panjang di rekaman: dipecah per menit supaya hemat memori, 64 kbps tetap, jadi bita sebanding dengan waktu
  async sunyi() {
    const u = SUARA[P.get('q')], minJeda = +P.get('j') || 1.2, B = await rekaman(u), E = await tenaga(B); const { E: e, langkah, batas } = E; const J = jeda(e, batas, langkah, minJeda);
    tulis(`bita ${B.byteLength} | laju ${B.laju} | bingkai ${e.length} | batas ${dtk(batas)} dB | jeda >= ${minJeda} detik: ${J.length}`); tulis(J.map(([a, b]) => `${dtk(a)}+${dtk(b - a)}`).join(' '));
  },
  async tulis() {
    const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5'); env.allowLocalModels = false; const m = P.get('m') || 'onnx-community/whisper-base'; let t0 = performance.now(); const S = await pipeline('automatic-speech-recognition', m, { dtype: P.get('d') || 'q8', device: 'wasm' }); tulis(`model ${m} siap ${Math.round(performance.now() - t0)} ms`);
    const B = await rekaman(SUARA[P.get('q')]); for (const x of P.get('w').split(',')) { const [a, n] = x.split('+').map(Number); t0 = performance.now(); const pcm = await potong(B, a, n, 16000); const r = await S(pcm, { language: 'arabic', task: 'transcribe' }); tulis(`${dtk(a)}: ${r.text} (${Math.round(performance.now() - t0)} ms)`); }
  }
  ,
  // menulis ucapan dengan waktu tiap kata; beberapa pekerja sekaligus, hasilnya disimpan supaya bisa dilanjutkan
  async ucap() {
    const q = P.get('q'), m = P.get('m') || 'onnx-community/whisper-base_timestamped', d = P.get('d') || 'q8', B = await rekaman(SUARA[q]), { E: e, langkah: L, batas } = await tenaga(B), total = e.length * L, J = jeda(e, batas, L, .25), W = []; let a = +P.get('a') || 0; const akhir = Math.min(total, +P.get('b') || total);
    while (a < akhir - 1) { let b = Math.min(akhir, a + 27); if (b < akhir) { const c = J.filter(([x, y]) => (x + y) / 2 > a + 10 && (x + y) / 2 < a + 27).sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])); if (c.length) b = (c[0][0] + c[0][1]) / 2; } W.push([+a.toFixed(2), +b.toFixed(2)]); a = b; }
    const kunci = `alat-ucap-${q}-${m}`, S = JSON.parse(localStorage.getItem(kunci) || '{}'), antre = W.filter(w => !S[w[0]]), n = +P.get('n') || Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)), T0 = performance.now(), garis = document.createElement('div'); K.append(garis);
    const lapor = x => { garis.textContent = `inti ${navigator.hardwareConcurrency}, pekerja ${n}, jendela ${W.length}, sisa ${antre.length}, ${Math.round((performance.now() - T0) / 1000)} detik ${x || ''}`; }; lapor();
    const kode = `import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5').then(async ({ pipeline, env }) => { env.allowLocalModels = false; env.backends.onnx.wasm.numThreads = 1; const S = await pipeline('automatic-speech-recognition', '${m}', { dtype: '${d}', device: 'wasm' }); onmessage = async e => { try { const r = await S(e.data.pcm, { language: 'arabic', task: 'transcribe', return_timestamps: 'word' }); postMessage({ i: e.data.i, r: r.chunks.map(c => [c.text, c.timestamp[0], c.timestamp[1]]) }); } catch (x) { postMessage({ i: e.data.i, galat: String(x) }); } }; postMessage({ siap: 1 }); }).catch(x => postMessage({ galat: String(x) }))`;
    await Promise.all(Array.from({ length: Math.min(n, antre.length) }, () => new Promise(selesai => {
      const w = new Worker(URL.createObjectURL(new Blob([kode], { type: 'text/javascript' })), { type: 'module' }); let kini = null;
      const lanjut = async () => { kini = antre.shift(); if (!kini) { w.terminate(); return selesai(); } const pcm = await potong(B, kini[0], kini[1] - kini[0], 16000); w.postMessage({ i: kini[0], pcm }, [pcm.buffer]); };
      w.onmessage = e => { if (e.data.siap) return lanjut(); if (e.data.galat) { tulis('galat ' + e.data.i + ' ' + e.data.galat); if (e.data.i === undefined) { w.terminate(); return selesai(); } } else { S[kini[0]] = [kini[1], e.data.r.map(([s, x, y]) => [s.trim(), +(kini[0] + x).toFixed(2), +(kini[0] + (y ?? kini[1] - kini[0])).toFixed(2)])]; try { localStorage.setItem(kunci, JSON.stringify(S)); } catch {} } lapor(); lanjut(); }; w.onerror = e => { tulis('pekerja galat ' + e.message); w.terminate(); selesai(); };
    })));
    lapor('selesai'); if (P.get('lihat')) for (const w of W) if (S[w[0]]) tulis(`[${w[0]}] ` + S[w[0]][1].map(x => `${x[0]}@${x[1].toFixed(1)}`).join(' '));
  },
  // mencocokkan teks hadis (alat/teks.json) dengan kata yang terdengar, lalu mencetak awal dan akhir tiap hadis
  async pasang() {
    const q = P.get('q'), m = P.get('m') || 'onnx-community/whisper-base_timestamped', S = JSON.parse(localStorage.getItem(`alat-ucap-${q}-${m}`) || '{}'), T = await (await fetch('./teks.json?' + Date.now())).json();
    const polos = s => s.normalize('NFC').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\u0621-\u064a]/g, '');
    const D = []; for (const k of Object.keys(S).map(Number).sort((a, b) => a - b)) for (const [s, x, y] of S[k][1]) { const p = polos(s); if (p) D.push([p, x, y, s]); }
    tulis(`kata terdengar ${D.length}, jendela ${Object.keys(S).length}, sampai ${D.length ? D[D.length - 1][2] : 0}`);
    const jarak = (a, b) => { const n = a.length, m = b.length; let r = Array.from({ length: m + 1 }, (_, i) => i); for (let i = 1; i <= n; i++) { const c = [i]; for (let j = 1; j <= m; j++) c[j] = Math.min(r[j] + 1, c[j - 1] + 1, r[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); r = c; } return r[m] / Math.max(n, m, 1); };
    let dari = 0;
    for (const [no, id, teks] of T) { const A = teks.split(/\s+/).map(polos).filter(Boolean), n = A.length;
      // selaraskan seluruh kata hadis dengan sepotong rekaman (tepi rekaman bebas)
      const M = Math.min(D.length, dari + n * 2 + 260), lebar = M - dari; let r = new Float32Array(lebar + 1), jejak = []; for (let i = 1; i <= n; i++) { const c = new Float32Array(lebar + 1), g = new Uint8Array(lebar + 1); c[0] = i; g[0] = 1; for (let j = 1; j <= lebar; j++) { const d = r[j - 1] + 1.6 * Math.min(1, jarak(A[i - 1], D[dari + j - 1][0]) * 1.25), u = r[j] + 1, l = c[j - 1] + 1; if (d <= u && d <= l) { c[j] = d; g[j] = 0; } else if (u <= l) { c[j] = u; g[j] = 1; } else { c[j] = l; g[j] = 2; } } r = c; jejak.push(g); }
      let e = 0; for (let j = 1; j <= lebar; j++) if (r[j] < r[e]) e = j; let i = n, j = e; const kena = []; while (i > 0) { const g = jejak[i - 1][j]; if (g === 0) { kena.push([i - 1, dari + j - 1, jarak(A[i - 1], D[dari + j - 1][0])]); i--; j--; } else if (g === 1) i--; else j--; } kena.reverse();
      const bagus = kena.filter(x => x[2] < .5), w = bagus.length / n, k0 = bagus[0], k1 = bagus[bagus.length - 1];
      if (!k0) { tulis(`${no} TIDAK KETEMU`); continue; }
      const lihat = P.get('rinci'), pra = D.slice(Math.max(0, k0[1] - 5), k0[1]).map(x => x[3]).join(' '), usai = D.slice(k1[1] + 1, k1[1] + 7).map(x => x[3]).join(' ');
      tulis(`${no}|${id}|${Math.round(w * 100)}%|kata ${k0[0] + 1}..${k1[0] + 1}/${n}|${D[k0[1]][1].toFixed(2)}..${D[k1[1]][2].toFixed(2)}` + (lihat ? `|${pra} [${D[k0[1]][3]} … ${D[k1[1]][3]}] ${usai}` : ''));
      if (w > .5) dari = k1[1] + 1; }
  },
  // membandingkan teks yang sudah disimpan (sidik.json) dengan jawaban resmi HadeethEnc
  async periksa() {
    const S = await (await fetch('./sidik.json?' + Date.now())).json(), ids = Object.keys(S); let sama = 0, beda = [];
    const sidik = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode((s || '').replace(/[\u200e\u200f\u202a-\u202e\s]+/g, ''))))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
    for (let i = 0; i < ids.length; i += 1) { const r = await (await fetch(`https://hadeethenc.com/api/v1/hadeeths/one/?language=id&id=${ids[i]}`)).json(); for (const f of Object.keys(S[ids[i]])) (await sidik(r[f])) === S[ids[i]][f] ? sama++ : beda.push([ids[i], f, r[f]]); }
    tulis(`hadis ${ids.length}, sama ${sama}, beda ${beda.length}`); for (const b of beda) tulis(`#${b[0]} ${b[1]}: ${JSON.stringify(b[2])}`);
  },
  // jendela yang waktunya rusak (semua kata menumpuk di satu titik) dikenali ulang dengan potongan lain
  async perbaiki() {
    const q = P.get('q'), S = muatUcap(q), B = await rekaman(SUARA[q]), { E, langkah: L, batas } = await tenaga(B), J = jeda(E, batas, L, .12), daftar = [];
    const paksa = (P.get('w') || '').split(',').filter(Boolean).map(Number);
    for (const k of Object.keys(S).map(Number)) { const [b, W] = S[k]; if (W.length < 4) continue; let sama = 0; for (let i = 1; i < W.length; i++) if (Math.abs(W[i][1] - W[i - 1][1]) < .03) sama++; const lebar = W[W.length - 1][1] - W[0][1]; if (sama > W.length * .3 || lebar < (b - k) * .25 || paksa.some(x => x >= k && x < b)) daftar.push([k, b, sama, W.length]); }
    tulis(`rusak ${daftar.length} dari ${Object.keys(S).length}: ` + daftar.map(d => `${d[0]}(${d[2]}/${d[3]})`).join(' ')); if (P.get('lihat')) return;
    const potongan = []; for (const [a, b] of daftar) { const c = J.filter(([x, y]) => (x + y) / 2 > a + 3 && (x + y) / 2 < b - 3).sort((x, y) => Math.abs((x[0] + x[1]) / 2 - (a + b) / 2) - Math.abs((y[0] + y[1]) / 2 - (a + b) / 2) - 2 * ((x[1] - x[0]) - (y[1] - y[0]))); const t = c.length && b - a > 9 ? (c[0][0] + c[0][1]) / 2 : null; potongan.push(...(t ? [[a, t], [t, b]] : [[Math.max(0, a - .6), b]]).map(x => [a, ...x])); }
    const hasil = {}, dengar = await buatDengar('word');
    for (const [k, a, b] of potongan) { const pcm = await potong(B, a, b - a, 16000), r = await dengar(pcm); (hasil[k] = hasil[k] || []).push(...r.map(([s, x, y]) => [s.trim(), +(a + x).toFixed(2), +(a + (y ?? b - a)).toFixed(2)])); tulis(`${a.toFixed(1)}: ` + r.map(x => x[0].trim() + '@' + (a + x[1]).toFixed(1)).join(' ')); }
    for (const k in hasil) S[k] = [S[k][0], hasil[k]]; localStorage.setItem(`alat-ucap-${q}-${MODEL}`, JSON.stringify(S));
  },
  // pohon tema HadeethEnc dalam bahasa Indonesia: nomor.induk judul (jumlah)
  async kategori() {
    const D = await (await fetch('https://hadeethenc.com/api/v1/categories/list/?language=id')).json(), anak = {}; for (const k of D) (anak[k.parent_id || 0] = anak[k.parent_id || 0] || []).push(k);
    tulis(`${D.length} tema`); if (P.get('induk')) { const k3 = new Set(); const catat = (i, d) => (anak[i] || []).forEach(k => { if (d >= 4) k3.add(k.id); catat(k.id, d + 1); }); catat(0, 1); const G = {}; for (const k of D) if (k3.has(k.id)) (G[k.parent_id] = G[k.parent_id] || []).push(k.id); tulis(Object.entries(G).map(([a, b]) => `${a}>${b.join(',')}`).join(' ')); return; } const sampai = +P.get('d') || 3, min = +P.get('n') || 1, jalan = (i, d) => (anak[i] || []).map(k => (+k.hadeeths_count >= min ? `${d}.${k.id} ${k.title} (${k.hadeeths_count})` : '') + (d < sampai ? ' ' + jalan(k.id, d + 1) : '')).filter(x => x.trim()).join(' ');
    for (const k of anak[0]) tulis(`# ${k.id} ${k.title} ` + jalan(k.id, 2));
  },
  // batas menurut pembaca itu sendiri (A) dan menurut pembaca satunya (B); yang berbeda didengarkan ulang dan dipilih yang paling cocok dengan tulisannya
  async nilai() {
    const q = P.get('q'), l = q === 'd' ? 'f' : 'd', H = await susunPenggal(q, true), G = await susunPenggal(l, true), kunci = `alat-akhir2-${q}`, hanya = (P.get('h') || '').split(',').filter(Boolean).map(Number), simpan = P.get('ulang') && !hanya.length ? {} : JSON.parse(localStorage.getItem(kunci) || '{}'), dengar = await buatDengar(false), T0 = performance.now(), garis = document.createElement('div'); K.append(garis); let n = 0;
    const cocok = async (h, k, [a, b]) => { n++; garis.textContent = `hadis ${h.no}, penggal ${k + 1}, dengar ${n}, ${Math.round((performance.now() - T0) / 1000)} detik`; if (b - a < .2 || b - a > 29) return [0, '']; const mau = h.A.slice(h.Q[k][0], h.Q[k][1] + 1).join(''), r = polos((await dengar(await potong(H.B, Math.max(0, a - .06), b - a + .2, 16000))).map(x => x[0]).join('')); return [+(1 - jarak(mau, r)).toFixed(2), r.slice(0, 90)]; };
    for (let x = 0; x < H.length; x++) { const h = H[x], g = G[x]; if (h.gagal || g.gagal || simpan[h.no] && !hanya.includes(h.no) || hanya.length && !hanya.includes(h.no)) continue;
      Object.assign(h, susunJeda(h, H.E, H.L)); Object.assign(g, susunJeda(g, G.E, G.L)); const m = await petakan(h, g, H.B, G.B), B = susunJeda({ ...h }, H.E, H.L, batasDari(g.X).map(([a, b]) => [m.fd(a), m.fd(b)])), N = h.X.length, A = h.X, akhir = A.map(y => [...y]), skor = [], asal = Array(N + 1).fill('');
      for (let k = 0; k < N; k++) skor.push(await cocok(h, k, A[k]));
      // kelompok batas berurutan yang berbeda
      const beda = k => (k === 0 ? Math.abs(A[0][0] - B.X[0][0]) : k === N ? Math.abs(A[N - 1][1] - B.X[N - 1][1]) : Math.max(Math.abs(A[k - 1][1] - B.X[k - 1][1]), Math.abs(A[k][0] - B.X[k][0]))) > .3; let k = 0;
      while (k <= N) { if (!beda(k)) { k++; continue; } let e = k; while (e < N && beda(e + 1)) e++; const p0 = Math.max(0, k - 1), p1 = Math.min(N - 1, e), Y = []; let sa = 0, sb = 0, w = 0; for (let p = p0; p <= p1; p++) { const y = [p >= k ? B.X[p][0] : A[p][0], p + 1 <= e ? B.X[p][1] : A[p][1]], s = await cocok(h, p, y), b = h.Q[p][1] - h.Q[p][0] + 1; Y.push([p, y, s]); sa += skor[p][0] * b; sb += s[0] * b; w += b; }
        const menang = sb / w > sa / w + .02; for (let c = k; c <= e; c++) asal[c] = `${menang ? 'B' : 'A'}${(sa / w).toFixed(2)}/${(sb / w).toFixed(2)}`; if (menang) for (const [p, y, s] of Y) { akhir[p] = y; skor[p] = s; } k = e + 1; }
      simpan[h.no] = { X: akhir.map(y => y.map(z => +z.toFixed(2))), skor, asal }; const terbaru = JSON.parse(localStorage.getItem(kunci) || '{}'); terbaru[h.no] = simpan[h.no]; localStorage.setItem(kunci, JSON.stringify(terbaru)); }
    garis.textContent += ' selesai';
  },
  // menghaluskan batas di sekitar penggal yang skornya rendah: dicoba jeda lain dan batas menurut kata yang terdengar, lalu didengarkan ulang
  async asah() {
    const q = P.get('q'), kunci = `alat-akhir2-${q}`, simpan = JSON.parse(localStorage.getItem(kunci) || '{}'), T = await (await fetch('./teks.json?' + Date.now())).json(), hanya = (P.get('h') || '').split(',').filter(Boolean).map(Number), min = +P.get('min') || .72, B = await rekaman(SUARA[q]), { E, langkah: L } = await tenaga(B), dengar = await buatDengar(false), T0 = performance.now(), garis = document.createElement('div'); K.append(garis); let n = 0, ubah = 0; tulis(`inti ${navigator.hardwareConcurrency}`);
    const dengarKata = dengar.kata;
    for (const [no, , teks, PG] of T) { const z = simpan[no]; if (!PG || !z || z.asah && !hanya.length || hanya.length && !hanya.includes(no)) continue; const A = teks.split(/\s+/).map(polos).filter(Boolean), N = PG.length, kata = k => A.slice(PG[k], PG[k + 1] ?? A.length), X = z.X, huruf = k => kata(k).join('').length + 1.5;
      const U = [...E.slice(Math.max(0, Math.floor((X[0][0] - 3) / L)), Math.ceil((X[N - 1][1] + 3) / L))].sort((a, b) => a - b), lantai = U[Math.floor(U.length * .03)], batas = lantai + (U[Math.floor(U.length * .6)] - lantai) * .42;
      const sunyi = (a, b) => { const J = []; let s = -1; for (let i = Math.max(0, Math.floor(a / L)); i <= Math.min(E.length - 1, Math.ceil(b / L)); i++) { if (E[i] < batas) { if (s < 0) s = i; } else if (s >= 0) { J.push([s * L, i * L]); s = -1; } } return J.filter(([x, y]) => y - x >= .1); }, lemah = (t, w) => { let x = t, y = 1e9; for (let k = Math.max(1, Math.floor((t - w) / L)); k <= Math.min(E.length - 2, Math.ceil((t + w) / L)); k++) { const v = (E[k - 1] + 2 * E[k] + E[k + 1]) / 4 + Math.abs(k * L - t) * 14; if (v < y) { y = v; x = k * L; } } return x; };
      const cocok = async (k, a, b) => { n++; garis.textContent = `hadis ${no}, batas ${k}, dengar ${n}, diubah ${ubah}, ${Math.round((performance.now() - T0) / 1000)} detik`; if (b - a < .2 || b - a > 29) return [0, '']; const r = polos((await dengar(await potong(B, Math.max(0, a - .06), b - a + .2, 16000))).map(x => x[0]).join('')); return [+(1 - jarak(kata(k).join(''), r)).toFixed(2), r.slice(0, 90)]; };
      for (let k = 0; k + 1 < N; k++) { const s0 = z.skor[k][0], s1 = z.skor[k + 1][0], a = X[k][0], b = X[k + 1][1], kini = [X[k][1], X[k + 1][0]], C = [], rapat = kini[1] - kini[0] < .06; if (rapat ? s0 + s1 > 1.8 : s0 >= min && s1 >= min || s0 + s1 > 1.6) continue; if (b - a < 1 || b - a > 28) continue;
        for (const j of sunyi(a + .25, b - .25)) C.push([...j, Math.min(j[1] - j[0], .6)]);
        try { const W = (await dengarKata(await potong(B, Math.max(0, a - .1), b - a + .3, 16000))).map(([s, x, y]) => [polos(s), a - .1 + x, a - .1 + (y ?? x)]).filter(w => w[0]), M = [...kata(k), ...kata(k + 1)], m = kata(k).length; n++; const D = Array.from({ length: M.length + 1 }, (_, i) => Array.from({ length: W.length + 1 }, (_, j) => i && j ? 0 : i + j)), G = D.map(r => r.map(() => 0)); for (let i = 1; i <= M.length; i++) for (let j = 1; j <= W.length; j++) { const o = [D[i - 1][j - 1] + 1.6 * Math.min(1, jarak(M[i - 1], W[j - 1][0]) * 1.25), D[i - 1][j] + 1, D[i][j - 1] + 1], e = o.indexOf(Math.min(...o)); D[i][j] = o[e]; G[i][j] = e; }
          let i = M.length, j = W.length; const P2 = Array(M.length).fill(null); while (i && j) { const e = G[i][j]; if (!e) { if (jarak(M[i - 1], W[j - 1][0]) < .62) P2[i - 1] = j - 1; i--; j--; } else if (e === 1) i--; else j--; } const u = P2[m - 1] ?? null, v = P2[m] ?? null; if (u !== null || v !== null) { const t = v !== null ? W[v][1] : W[u][2], x = lemah(t, .22); C.push([x, x, .3]); } } catch {}
        if (rapat) { const x = lemah(kini[0] - .4, .12); C.push([x, x, 0]); }
        const cocokLama = Math.log(huruf(k) / huruf(k + 1)), nilai = ([x, y, r]) => { const d = Math.log(Math.max(.05, x - a) / Math.max(.05, b - y)) - cocokLama; return r - Math.abs(d) * .9; }, urut = C.filter(([x, y]) => Math.abs((x + y) / 2 - (kini[0] + kini[1]) / 2) > .12).filter((c, i, S) => S.findIndex(e => Math.abs(e[0] - c[0]) < .08 && Math.abs(e[1] - c[1]) < .08) === i).sort((x, y) => nilai(y) - nilai(x)).slice(0, 3).filter(c => nilai(c) > nilai([...kini, Math.min(kini[1] - kini[0], .6)]) - .9);
        let baik = null, total = s0 + s1; for (const [x, y] of urut) { const p = await cocok(k, a, x), r = await cocok(k + 1, y, b); if (p[0] + r[0] > total + (rapat ? .04 : .1)) { total = p[0] + r[0]; baik = [x, y, p, r]; } if (total > 1.6) break; }
        if (baik) { ubah++; tulis(`${no}.${k + 1}|${k + 2} ${kini.map(dtk).join('-')} jadi ${baik.slice(0, 2).map(dtk).join('-')} skor ${s0},${s1} jadi ${baik[2][0]},${baik[3][0]}`); X[k][1] = +baik[0].toFixed(2); X[k + 1][0] = +baik[1].toFixed(2); z.skor[k] = baik[2]; z.skor[k + 1] = baik[3]; z.asal[k + 1] = 'C'; } }
      z.asah = 1; const terbaru = JSON.parse(localStorage.getItem(kunci)); terbaru[no] = z; localStorage.setItem(kunci, JSON.stringify(terbaru)); }
    garis.textContent += ' selesai';
  },
  // batas tanpa jeda yang jatuh tepat di samping jeda napas dipindahkan ke jeda itu
  async rapikan() {
    const q = P.get('q'), kunci = `alat-akhir2-${q}`, Z = JSON.parse(localStorage.getItem(kunci) || '{}'), T = await (await fetch('./teks.json?' + Date.now())).json(), G = (await (await fetch('./geser.json?' + Date.now())).json())[q] || {}, B = await rekaman(SUARA[q]), { E, langkah: L } = await tenaga(B), dekat = +P.get('dekat') || .45; let n = 0, tanpa = 0, semua = 0;
    for (const [no, , , PG] of T) { const z = Z[no]; if (!PG || !z) continue; const X = z.X, N = X.length, U = [...E.slice(Math.max(0, Math.floor((X[0][0] - 3) / L)), Math.ceil((X[N - 1][1] + 3) / L))].sort((a, b) => a - b), lantai = U[Math.floor(U.length * .03)], batas = lantai + (U[Math.floor(U.length * .6)] - lantai) * .42;
      const sunyi = (a, b) => { const J = []; let s = -1; for (let i = Math.max(0, Math.floor(a / L)); i <= Math.min(E.length - 1, Math.ceil(b / L)); i++) { if (E[i] < batas) { if (s < 0) s = i; } else if (s >= 0) { J.push([s * L, i * L]); s = -1; } } if (s >= 0) J.push([s * L, b]); return J.filter(([x, y]) => y - x >= .2); };
      for (let k = 1; k < N; k++) { semua++; const [a, b] = [X[k - 1][1], X[k][0]]; if (b - a >= .25 || G[no]?.[k] !== undefined) continue; const c = sunyi(a - 3, b + 3).map(j => [Math.max(0, j[0] - b, a - j[1]), j]).filter(([d, j]) => d <= dekat && j[1] - j[0] > b - a + (b - a < .06 ? 0 : .25) && j[0] > X[k - 1][0] + .3 && j[1] < X[k][1] - .3).sort((x, y) => x[0] - y[0])[0]; if (!c) { if (b - a < .06) tanpa++; continue; } n++; tulis(`${no}.${k}|${k + 1} ${dtk(a)} jadi ${c[1].map(dtk).join('-')} (${z.asal[k] || '-'} ${z.skor[k - 1][0]},${z.skor[k][0]})`); X[k - 1][1] = +c[1][0].toFixed(2); X[k][0] = +c[1][1].toFixed(2); } }
    tulis(`batas ${semua}, dipindah ke jeda ${n}, tetap tanpa jeda ${tanpa}`); if (!P.get('coba')) localStorage.setItem(kunci, JSON.stringify(Z));
  },
  // melihat satu jendela rekaman: jeda napas dan kata yang terdengar beserta waktunya
  async lihat() {
    const q = P.get('q'), B = await rekaman(SUARA[q]), dengar = (await buatDengar(false)).kata; for (const x of P.get('w').split(',')) { const [a, n] = x.split('+').map(Number), pcm = await potong(B, a, n, 16000), L = .02, w = 320, E = []; for (let k = 0; k + w <= pcm.length; k += w) { let s = 0; for (let i = k; i < k + w; i++) s += pcm[i] * pcm[i]; E.push(10 * Math.log10(s / w + 1e-10)); }
      const U = [...E].sort((x, y) => x - y), bt = U[Math.floor(U.length * .04)] + (U[Math.floor(U.length * .6)] - U[Math.floor(U.length * .04)]) * .42, J = []; let z = -1; E.forEach((e, i) => { if (e < bt) { if (z < 0) z = i; } else { if (z >= 0 && i - z >= 5) J.push([a + z * L, a + i * L]); z = -1; } });
      tulis(`[${a}+${n}] jeda ${J.map(j => j.map(dtk).join('-')).join(' ')}`); tulis((await dengar(pcm)).map(c => `${c[0].trim()}@${(a + c[1]).toFixed(1)}`).join(' ')); }
  },
  // hasil akhir: yang masih meragukan (skor rendah, atau kedua pembaca tidak sepakat)
  async akhir() {
    const T = await (await fetch('./teks.json?' + Date.now())).json(), Z = { d: JSON.parse(localStorage.getItem('alat-akhir2-d') || '{}'), f: JSON.parse(localStorage.getItem('alat-akhir2-f') || '{}') }, q = P.get('q'), min = +P.get('min') || .6;
    if (P.get('waktu')) { for (const [no, , , PG, ex] of T) if (PG && Z[q][no]) { const o = Z[q][no].X[0][0]; tulis(`${no}:${o.toFixed(2)}:${Z[q][no].X.filter((_, k) => !ex?.includes(k)).map(([a, b]) => `${Math.round((a - o) * 100)}-${Math.round((b - o) * 100)}`).join(',')}`); } return; }
    if (P.get('kata')) { for (const x of P.get('kata').split(',')) { const [no, k] = x.split('.').map(Number), t = T.find(y => y[0] === no), k2 = k - 1 + (t[4] || []).filter(e => e <= k - 1 + 0 && e < k).length; tulis(`${x} ` + ['d', 'f'].map(r => Z[r][no] ? `${r} ${Z[r][no].skor[k2].join(' ')}` : '').join(' | ')); } return; }
    if (P.get('sepakat')) { const BD = await rekaman(SUARA.d), BF = await rekaman(SUARA.f); let total = 0, beda = 0; for (const [no, , , PG] of T) { if (!PG || !Z.d[no] || !Z.f[no]) continue; const D = Z.d[no], F = Z.f[no], m = await petakan(D, F, BD, BF), a = batasDari(D.X), b = batasDari(F.X), L = []; a.forEach(([x, y], k) => { const [u, v] = b[k], t1 = m.fd((u + v) / 2) - (x + y) / 2, t2 = m.df((x + y) / 2) - (u + v) / 2; total++; if (Math.min(Math.abs(t1), Math.abs(t2)) > (+P.get('b') || .5)) { beda++; L.push(`${k}(d${((x + y) / 2).toFixed(1)}${t1 > 0 ? '+' : ''}${t1.toFixed(1)} f${((u + v) / 2).toFixed(1)}${t2 > 0 ? '+' : ''}${t2.toFixed(1)}; ${[D, F].map(z => (z.skor[k - 1]?.[0] ?? '-') + ',' + (z.skor[k]?.[0] ?? '-')).join(' ; ')})`); } }); if (L.length) tulis(`${no}: ${L.join(' ')}`); } tulis(`batas ${total}, beda ${beda}`); return; }
    let n = 0, b = 0, jum = 0; for (const [no, , teks, PG, ex] of T) { const z = Z[q][no]; if (!PG) continue; if (!z) { tulis(`${no} belum`); continue; } const A = teks.split(/\s+/).map(polos).filter(Boolean); z.skor.forEach(([s, r], k) => { n++; jum += s; if (s < min) { b++; tulis(`${no}.${ex?.includes(k) ? 'x' : k + 1 - (ex || []).filter(e => e < k).length} ${s} [${(z.X[k][1] - z.X[k][0]).toFixed(1)}s ${z.X[k].join('-')}] ${z.asal[k]}|${z.asal[k + 1]} mau ${A.slice(PG[k], PG[k + 1] ?? A.length).join(' ')} | ${r.slice(0, 60)}`); } }); } tulis(`penggal ${n}, rata-rata ${(jum / n).toFixed(3)}, di bawah ${min}: ${b}`);
  },
  async penggal() {
    const H = await susunPenggal(P.get('q')), rinci = P.get('rinci');
    for (const h of H) { if (h.gagal) { tulis(`${h.no} GAGAL`); continue; } const o = h.X[0][0]; tulis(`${h.no}:${o.toFixed(2)}:${h.X.map(([a, b]) => `${Math.round((a - o) * 100)}-${Math.round((b - o) * 100)}`).join(',')}` + (rinci ? ` | tanpa jeda ${h.ragu.join(',')} | periksa ${h.salah.join(' ')}` : '')); }
  },
  // mengenali ulang tiap penggal yang sudah dipotong, lalu membandingkannya dengan tulisannya. Batas yang meleset digeser sampai paling cocok.
  async uji() {
    const q = P.get('q'), H = await susunPenggal(q), kunci = `alat-uji-${q}-${P.get('u') || 1}`, simpan = JSON.parse(localStorage.getItem(kunci) || '{}'), B = await rekaman(SUARA[q]), dengar = await buatDengar(false), T0 = performance.now(), garis = document.createElement('div'); K.append(garis); let n = 0;
    const cocok = async (mau, a, b) => { const pcm = await potong(B, a - .06, b - a + .16, 16000), r = polos((await dengar(pcm)).map(x => x[0]).join('')); return [1 - jarak(mau, r), r]; };
    for (const h of H) { if (h.gagal || simpan[h.no]) continue; const hasil = [];
      for (let k = 0; k < h.X.length; k++) { const mau = h.A.slice(h.Q[k][0], h.Q[k][1] + 1).join(''), [a, b] = h.X[k]; let [s, r] = [0, '']; if (b - a > .2 && b - a < 29) [s, r] = await cocok(mau, a, b); hasil.push([+s.toFixed(2), r]); n++; garis.textContent = `hadis ${h.no}, penggal ${n}, ${Math.round((performance.now() - T0) / 1000)} detik`; }
      simpan[h.no] = hasil; localStorage.setItem(kunci, JSON.stringify(simpan)); }
    const buruk = []; for (const h of H) if (simpan[h.no]) simpan[h.no].forEach(([s, r], k) => { if (s < (+P.get('min') || .7)) buruk.push(`${h.no}.${k + 1} ${s} [${(h.X[k][1] - h.X[k][0]).toFixed(1)}s] mau ${h.A.slice(h.Q[k][0], h.Q[k][1] + 1).join(' ')} | dengar ${r}`); });
    tulis(`penggal ${Object.values(simpan).flat().length}, di bawah batas ${buruk.length}`); for (const b of buruk) tulis(b);
  }
};
const MODEL = P.get('m') || 'onnx-community/whisper-base_timestamped', muatUcap = q => JSON.parse(localStorage.getItem(`alat-ucap-${q}-${MODEL}`) || '{}');
const polos = s => s.normalize('NFC').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\u0621-\u064a]/g, '');
const jarak = (a, b) => { const n = a.length, m = b.length; let r = Array.from({ length: m + 1 }, (_, i) => i); for (let i = 1; i <= n; i++) { const c = [i]; for (let j = 1; j <= m; j++) c[j] = Math.min(r[j] + 1, c[j - 1] + 1, r[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); r = c; } return r[m] / Math.max(n, m, 1); };
// Batas penggal dari jeda napas: dipilih rangkaian jeda yang paling cocok dengan panjang tulisannya dan perkiraannya.
// jangkar: perkiraan [akhir penggal sebelumnya, awal penggal berikutnya] tiap batas. Bawaannya dari pengenal suara, yang cenderung terlalu awal.
const CELAH = {}; // sebutan perawi ("rawahu ...") di antara dua penggal sudah ikut di teks.json sebagai penggal tambahan
function susunJeda(h, E, L, jangkar) {
  const n = h.Q.length, huruf = h.Q.map(([a, b]) => h.A.slice(a, b + 1).join('').length + 1.5), K = jangkar || Array.from({ length: n + 1 }, (_, k) => [k ? h.ak[k - 1] : h.aw[0], k < n ? h.aw[k] : h.ak[n - 1]]), lo = jangkar ? -.4 : -.25, hi = jangkar ? .4 : .9, geser0 = jangkar ? [-.12, 0, .12] : [.1, .5, .9];
  const jauh = d => { const x = Math.max(0, d - hi, lo - d) / .6; return Math.min(6, x * x) * .8; }, t0 = Math.max(0, K[0][1] - 9), t1 = K[n][0] + 9;
  const J = h.sunyi(t0, t1).filter(([a, b]) => b - a >= .1), i0 = Math.floor(t0 / L), N = Math.ceil((t1 - t0) / L) + 2, S = new Float32Array(N + 1).fill(1); for (const [a, b] of J) for (let i = Math.round(a / L) - i0; i < Math.round(b / L) - i0; i++) if (i >= 0 && i < N) S[i] = 0; let s = 0; for (let i = 0; i <= N; i++) { const v = S[i]; S[i] = s; s += v * L; }
  const ucap = (x, y) => S[Math.max(0, Math.min(N, Math.round(y / L) - i0))] - S[Math.max(0, Math.min(N, Math.round(x / L) - i0))], hadiah = ([a, b]) => 2.2 * Math.min(b - a, .7) / .7; let laju = Math.max(.03, ucap(K[0][1], K[n][0])) / huruf.reduce((a, b) => a + b), hasil;
  for (let putar = 0; putar < 3; putar++) {
    const C = []; for (let k = 0; k <= n; k++) { const g = h.g?.[k === n ? 'z' : k]; if (g !== undefined) { const v = Array.isArray(g) ? g : [g, g]; C.push([{ a: v[0], b: v[1], c: 0 }]); continue; }
      const [ka, kb] = K[k], e = (ka + kb) / 2, celah = CELAH[h.no]?.includes(k), c = J.filter(([a, b]) => Math.abs((a + b) / 2 - e) < 6).map(j => ({ a: j[0], b: j[1], c: jauh(k === 0 ? j[1] - kb : k === n ? j[0] - ka : (j[0] + j[1]) / 2 - e) - hadiah(j) + (celah ? 3 : 0) }));
      if (k && k < n && (celah || kb - ka > 1.3)) for (let x = 0; x < J.length; x++) for (let y = x + 1; y < J.length; y++) { const u = ucap(J[x][1], J[y][0]); if (u > 9) break; if (u < .4 || Math.abs(J[x][0] - ka) > 5 || Math.abs(J[y][1] - kb) > 5) continue; c.push({ a: J[x][0], b: J[y][1], c: jauh(J[x][0] - ka) + jauh(J[y][1] - kb) - (hadiah(J[x]) + hadiah(J[y])) / 2 + (celah ? 0 : 1.4), celah: 1 }); }
      if (k && k < n || !c.length) for (const d of geser0) { const x = h.lemah(e + d, jangkar ? .1 : .2); c.push({ a: x, b: x, c: 1 + Math.abs(d) * .3 + (celah ? 3 : 0), tanpa: 1 }); } C.push(c); }
    let r = C[0].map(x => ({ c: x.c, dari: null, x })), jejak = [r];
    for (let k = 0; k < n; k++) { const mau = laju * huruf[k]; r = C[k + 1].map(y => { let best = null; for (const p of jejak[k]) { const D = ucap(p.x.b, y.a); if (D < .2 || y.a <= p.x.b) continue; const z = Math.log(D / mau) / .32, c = p.c + Math.min(9, z * z) * .9 + y.c; if (!best || c < best.c) best = { c, dari: p, x: y, z: z * .32 }; } return best || { c: 1e6 + (y.a - K[k + 1][0]) ** 2, dari: jejak[k].reduce((a, b) => a.c < b.c ? a : b), x: y, z: 9 }; }); jejak.push(r); }
    let t = r.reduce((a, b) => a.c < b.c ? a : b); const T = []; while (t) { T.push(t); t = t.dari; } T.reverse(); hasil = { X: h.Q.map((_, k) => [T[k].x.b, T[k + 1].x.a]), z: T.slice(1).map(x => x.z), tanpa: T.map((x, k) => x.x.tanpa ? k : -1).filter(k => k >= 0), celah: T.map((x, k) => x.x.celah ? k : -1).filter(k => k >= 0) };
    const R = hasil.X.map(([a, b], k) => ucap(a, b) / huruf[k]).sort((a, b) => a - b); laju = R[R.length >> 1]; }
  return { ...hasil, laju };
}
// peta waktu antara dua pembaca untuk satu hadis, dari kemiripan bunyinya
async function petakan(D, F, BD, BF) {
  const rent = h => [Math.max(0, h.X[0][0] - 1.5), h.X[h.X.length - 1][1] + 1.5], [da, db] = rent(D), [fa, fb] = rent(F), hop = Math.max(db - da, fb - fa) > 170 ? .04 : .02, { keF, keD, biaya } = dtw(ciri(await potong(BD, da, db - da, 8000), 8000, hop), ciri(await potong(BF, fa, fb - fa, 8000), 8000, hop));
  const jep = (M, i) => M[Math.max(0, Math.min(M.length - 1, Math.round(i)))]; return { biaya, df: t => fa + jep(keF, (t - da) / hop) * hop, fd: t => da + jep(keD, (t - fa) / hop) * hop };
}
const batasDari = X => Array.from({ length: X.length + 1 }, (_, k) => [k ? X[k - 1][1] : X[0][0], k < X.length ? X[k][0] : X[X.length - 1][1]]);
async function buatDengar(kata) { const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5'); env.allowLocalModels = false; const X = await pipeline('automatic-speech-recognition', MODEL, { dtype: 'q8', device: 'wasm' }); const f = kata => async pcm => { const r = await X(pcm, { language: 'arabic', task: 'transcribe', return_timestamps: kata || false }); return kata ? r.chunks.map(c => [c.text, c.timestamp[0], c.timestamp[1]]) : [[r.text, 0, 0]]; }; return Object.assign(f(kata), { kata: f('word') }); }
// mencocokkan teks dengan kata yang terdengar, lalu mencari batas tiap penggal di jeda terdekat
async function susunPenggal(q, semua) {
  const S = muatUcap(q), T = await (await fetch('./teks.json?' + Date.now())).json(), G = await (await fetch('./geser.json?' + Date.now())).json().catch(() => ({})), geser = G[q] || {}, D = [];
  for (const k of Object.keys(S).map(Number).sort((a, b) => a - b)) for (const [s, x, y] of S[k][1]) { const p = polos(s); if (p) D.push([p, x, y, s, k]); }
  const B = await rekaman(SUARA[q]), { E, langkah: L } = await tenaga(B), hanya = semua ? [] : (P.get('h') || '').split(',').filter(Boolean).map(Number), H = []; let dari = 0; Object.assign(H, { B, E, L });
  for (const [no, id, teks, PG] of T) { const A = teks.split(/\s+/).map(polos).filter(Boolean), n = A.length;
    const M = Math.min(D.length, dari + n * 2 + 260), lebar = M - dari; let r = new Float32Array(lebar + 1), jejak = []; for (let i = 1; i <= n; i++) { const c = new Float32Array(lebar + 1), g = new Uint8Array(lebar + 1); c[0] = i; g[0] = 1; for (let j = 1; j <= lebar; j++) { const d = r[j - 1] + 1.6 * Math.min(1, jarak(A[i - 1], D[dari + j - 1][0]) * 1.25), u = r[j] + 1, l = c[j - 1] + 1; if (d <= u && d <= l) { c[j] = d; g[j] = 0; } else if (u <= l) { c[j] = u; g[j] = 1; } else { c[j] = l; g[j] = 2; } } r = c; jejak.push(g); }
    let e = 0; for (let j = 1; j <= lebar; j++) if (r[j] < r[e]) e = j; let i = n, j = e; const K0 = Array(n).fill(null); while (i > 0) { const g = jejak[i - 1][j]; if (g === 0) { const b = jarak(A[i - 1], D[dari + j - 1][0]); if (b < .62) K0[i - 1] = dari + j - 1; i--; j--; } else if (g === 1) i--; else j--; }
    const kena = K0.filter(x => x !== null); if (kena.length < n * .4) { H.push({ no, gagal: 1 }); continue; }
    const akhirD = kena[kena.length - 1]; dari = akhirD + 1; if (!PG || (hanya.length && !hanya.includes(no))) continue;
    const f0 = Math.max(0, Math.floor((D[kena[0]][1] - 3) / L)), f1 = Math.min(E.length, Math.ceil((D[akhirD][2] + 3) / L)), U = [...E.slice(f0, f1)].sort((a, b) => a - b), lantai = U[Math.floor(U.length * .03)], keras = U[Math.floor(U.length * .6)], batas = lantai + (keras - lantai) * (+P.get('k') || .42);
    const sunyi = (a, b) => { const J = []; let z = -1; const i0 = Math.max(0, Math.floor(a / L)), i1 = Math.min(E.length - 1, Math.ceil(b / L)); for (let i = i0; i <= i1; i++) { if (E[i] < batas) { if (z < 0) z = i; } else if (z >= 0) { J.push([z * L, i * L]); z = -1; } } if (z >= 0) J.push([z * L, (i1 + 1) * L]); return J; };
    // titik paling lemah di sekitar perkiraan, dihaluskan tiga bingkai dan sedikit dibebani jaraknya
    const lemah = (t, w) => { let x = t, y = 1e9; for (let k = Math.max(1, Math.floor((t - w) / L)); k <= Math.min(E.length - 2, Math.ceil((t + w) / L)); k++) { const v = (E[k - 1] + 2 * E[k] + E[k + 1]) / 4 + Math.abs(k * L - t) * 14; if (v < y) { y = v; x = k * L; } } return x; };
    const waktuAwal = k => { for (let d = 0; k + d < n; d++) if (K0[k + d] !== null) return D[K0[k + d]][1] - d * .42; return D[akhirD][2]; }, waktuAkhir = k => { for (let d = 0; d <= k; d++) if (K0[k - d] !== null) return D[K0[k - d]][2] + d * .42; return D[kena[0]][1]; };
    const Q = PG.map((a, k) => [a, k + 1 < PG.length ? PG[k + 1] - 1 : n - 1]), X = [], ragu = [], salah = [], g = geser[no] || {}; let kini;
    { const aw = waktuAwal(0), J = sunyi(aw - 1.6, aw + .8).filter(([a, b]) => b - a >= .15); kini = J.length ? J.sort((x, y) => Math.abs(x[1] - aw) - Math.abs(y[1] - aw))[0][1] : aw; if (g[0] !== undefined) kini = g[0][1] ?? g[0]; }
    for (let k = 0; k < Q.length; k++) {
      if (k + 1 < Q.length) { if (g[k + 1] !== undefined) { const [a, b] = [].concat(g[k + 1], g[k + 1]); X.push([kini, a]); kini = Array.isArray(g[k + 1]) ? g[k + 1][1] : b; continue; }
        const p = waktuAkhir(Q[k][1]), s = waktuAwal(Q[k + 1][0]), J = sunyi(Math.min(p, s) - .7, Math.max(p, s) + .5).filter(([a, b]) => b - a >= .08), nilai = ([a, b]) => Math.min(b - a, 1) - Math.min(Math.abs((a + b) / 2 - p), Math.abs((a + b) / 2 - s), Math.abs(b - s)) * 1.3; J.sort((x, y) => nilai(y) - nilai(x));
        if (J.length && nilai(J[0]) > -.35) { X.push([kini, J[0][0]]); kini = J[0][1]; if (J[0][1] - J[0][0] < .12) ragu.push(k + 1); } else { const x = lemah(s, .28); X.push([kini, x]); kini = x; ragu.push(k + 1); } }
      else { const ak = waktuAkhir(Q[k][1]), J = sunyi(ak - .8, ak + 1.6).filter(([a, b]) => b - a >= .15); X.push([kini, g.z ?? (J.length ? J.sort((x, y) => Math.abs(x[0] - ak) - Math.abs(y[0] - ak))[0][0] : ak)]); }
    }
    X.forEach(([a, b], k) => { const m = Q[k][1] - Q[k][0] + 1; if (b - a < .35 || (b - a) / m > 2.2) salah.push(`${k + 1}:${(b - a).toFixed(1)}s/${m}k`); });
    H.push({ no, A, Q, X, ragu, salah, sunyi, lemah, aw: Q.map(z => waktuAwal(z[0])), ak: Q.map(z => waktuAkhir(z[1])), g });
  }
  return H;
}
const SUARA = { d: 'Duraihim', f: 'Failkawy', a: 'AlAnsaree' }; for (const k in SUARA) SUARA[k] = P.get('u') || `https://d1.islamhouse.com/data/ar/ih_sounds/chain_01/Almtoon_Al3lmeeh/AlArb3un_AlNuweh/ar_AlArb3un_AlNuweh_${SUARA[k]}.mp3`;
const bagian = async (u, a, b) => { for (let k = 0; ; k++) try { const r = await fetch(u, { headers: { Range: `bytes=${a}-${b}` } }); if (r.status !== 206 && r.status !== 200) throw new Error('status ' + r.status); const x = await r.arrayBuffer(); return [r.status === 200 ? x.slice(a, b + 1) : x, r.headers.get('content-range')]; } catch (e) { if (k > 4) throw e; await new Promise(y => setTimeout(y, 600 * (k + 1))); } };
async function rekaman(u) { const [b, cr] = await bagian(u, 0, 65535), v = new Uint8Array(b); let i = 0; if (v[0] === 73 && v[1] === 68 && v[2] === 51) i = 10 + (v[6] << 21 | v[7] << 14 | v[8] << 7 | v[9]); if (i > 65000) { tulis('ID3 panjang ' + i); return { u, awal: i, laju: 8000, byteLength: +cr.split('/')[1], ket: 'ID3 ' + i }; } while (!(v[i] === 255 && (v[i + 1] & 224) === 224)) i++; const V1 = (v[i + 1] >> 3 & 3) === 3, br = (V1 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[v[i + 2] >> 4], sr = (V1 ? [44100, 48000, 32000] : [22050, 24000, 16000])[v[i + 2] >> 2 & 3]; return { u, awal: i, laju: br * 125, sr, byteLength: cr ? +cr.split('/')[1] : b.byteLength, ket: `mulai ${i}, ${br} kbps, ${sr} Hz, saluran ${v[i + 3] >> 6}` }; }
async function potong(B, a, n, sr) { const i = Math.max(B.awal, Math.floor(B.awal + (a - .3) * B.laju)), j = Math.min(B.byteLength, Math.ceil(B.awal + (a + n + .3) * B.laju)), x = new OfflineAudioContext(1, 1, sr), [b] = await bagian(B.u, i, j - 1), d = await x.decodeAudioData(b); const lebih = a - (i - B.awal) / B.laju, s = Math.max(0, Math.round(lebih * sr)), c0 = d.getChannelData(0); return c0.slice(s, s + Math.round(n * sr)); }
async function tenaga(B) { tulis(B.ket); const sr = 8000, L = .02, total = (B.byteLength - B.awal) / B.laju, E = new Float32Array(Math.floor(total / L)); const antre = []; for (let t = 0; t < total; t += 60) antre.push(t); await Promise.all([1, 2, 3, 4].map(async () => { while (antre.length) { const t = antre.shift(); const c = await potong(B, t, Math.min(60, total - t), sr), w = sr * L; for (let k = 0; k + w <= c.length; k += w) { let s = 0; for (let q = k; q < k + w; q++) s += c[q] * c[q]; const z = Math.round(t / L + k / w); if (z < E.length) E[z] = 10 * Math.log10(s / w + 1e-10); } } })); const U = [...E].sort((x, y) => x - y), tengah = U[U.length >> 1], bawah = U[Math.floor(U.length * .05)]; return { E, langkah: L, batas: Math.max(bawah + 6, tengah - 22) }; }
// ciri bunyi tiap bingkai: 12 koefisien mel ditambah keras-lirihnya dan perubahannya, dibakukan supaya beda suara orang tidak mengganggu
function ciri(c, sr, hopD) {
  const N = 256, hop = Math.round(sr * hopD), n = Math.max(1, Math.floor((c.length - N) / hop) + 1), M = 22, KO = 12, mel = f => 2595 * Math.log10(1 + f / 700), inv = m => 700 * (10 ** (m / 2595) - 1), lo = mel(90), hi = mel(3800), T = Array.from({ length: M + 2 }, (_, i) => inv(lo + (hi - lo) * i / (M + 1)) * N / sr), jd = Float32Array.from({ length: N }, (_, i) => .54 - .46 * Math.cos(2 * Math.PI * i / (N - 1))), co = Float32Array.from({ length: N / 2 }, (_, i) => Math.cos(2 * Math.PI * i / N)), si = Float32Array.from({ length: N / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / N)), S = Array.from({ length: n }, () => new Float32Array(KO + 1)), re = new Float32Array(N), im = new Float32Array(N), bal = Uint16Array.from({ length: N }, (_, i) => { let r = 0; for (let b = 0; b < 8; b++) r |= (i >> b & 1) << (7 - b); return r; });
  for (let k = 0; k < n; k++) { for (let i = 0; i < N; i++) { const s = c[k * hop + i] || 0, l = i ? c[k * hop + i - 1] || 0 : 0; re[bal[i]] = (s - .95 * l) * jd[i]; im[i] = 0; }
    for (let w = 2; w <= N; w <<= 1) { const h = w >> 1, st = N / w; for (let a = 0; a < N; a += w) for (let j = 0; j < h; j++) { const p = a + j, q = p + h, cr = co[j * st], ci = si[j * st], x = re[q] * cr - im[q] * ci, y = re[q] * ci + im[q] * cr; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } }
    const L = new Float32Array(M); let e = 0; for (let m = 0; m < M; m++) { let s = 0; for (let b = Math.ceil(T[m]); b <= T[m + 2] && b < N / 2; b++) { const g = b < T[m + 1] ? (b - T[m]) / (T[m + 1] - T[m]) : (T[m + 2] - b) / (T[m + 2] - T[m + 1]); s += g * (re[b] * re[b] + im[b] * im[b]); } L[m] = Math.log(s + 1e-6); e += L[m] / M; }
    S[k][0] = e; for (let q = 1; q <= KO; q++) { let s = 0; for (let m = 0; m < M; m++) s += L[m] * Math.cos(Math.PI * q * (m + .5) / M); S[k][q] = s; } }
  const R = new Float32Array(KO + 1), U = new Float32Array(KO + 1); for (let q = 0; q <= KO; q++) { let a = 0, b = 0; for (const v of S) { a += v[q]; b += v[q] * v[q]; } R[q] = a / n; U[q] = Math.sqrt(Math.max(1e-6, b / n - R[q] * R[q])); }
  for (const v of S) for (let q = 0; q <= KO; q++) v[q] = (v[q] - R[q]) / U[q] * (q ? 1 : 1.6);
  return S.map((v, k) => { const w = new Float32Array(2 * (KO + 1)), a = S[Math.max(0, k - 2)], b = S[Math.min(n - 1, k + 2)]; for (let q = 0; q <= KO; q++) { w[q] = v[q]; w[KO + 1 + q] = (b[q] - a[q]) * .45; } return w; });
}
function dtw(V, W) {
  const n = V.length, m = W.length, dim = V[0].length, jej = new Uint8Array(n * m); let r = new Float32Array(m + 1), c = new Float32Array(m + 1); for (let j = 1; j <= m; j++) r[j] = j * .8; const hukum = .12;
  for (let i = 1; i <= n; i++) { c[0] = i * .8; const v = V[i - 1], tengah = i / n * m, l0 = Math.max(1, Math.floor(tengah - m * .3 - 200)), l1 = Math.min(m, Math.ceil(tengah + m * .3 + 200)); for (let j = 1; j <= m; j++) { if (j < l0 || j > l1) { c[j] = 1e9; jej[(i - 1) * m + j - 1] = 0; continue; } const w = W[j - 1]; let s = 0; for (let q = 0; q < dim; q++) { const x = v[q] - w[q]; s += x * x; } s = Math.sqrt(s / dim); const a = r[j - 1] + s * 1.3, b = r[j] + s + hukum, d = c[j - 1] + s + hukum; if (a <= b && a <= d) { c[j] = a; jej[(i - 1) * m + j - 1] = 0; } else if (b <= d) { c[j] = b; jej[(i - 1) * m + j - 1] = 1; } else { c[j] = d; jej[(i - 1) * m + j - 1] = 2; } } [r, c] = [c, r]; }
  const A = new Float32Array(n), An = new Uint16Array(n), B = new Float32Array(m), Bn = new Uint16Array(m); let i = n, j = m; const biaya = r[m] / (n + m); while (i > 0 && j > 0) { A[i - 1] += j - 1; An[i - 1]++; B[j - 1] += i - 1; Bn[j - 1]++; const g = jej[(i - 1) * m + j - 1]; if (g === 0) { i--; j--; } else if (g === 1) i--; else j--; }
  for (let k = 0; k < n; k++) A[k] = An[k] ? A[k] / An[k] : 0; for (let k = 0; k < m; k++) B[k] = Bn[k] ? B[k] / Bn[k] : 0; return { keF: A, keD: B, biaya };
}
function jeda(e, batas, L, min) { const J = []; let a = -1; for (let i = 0; i <= e.length; i++) { if (i < e.length && e[i] < batas) { if (a < 0) a = i; } else { if (a >= 0 && (i - a) * L >= min) J.push([a * L, i * L]); a = -1; } } return J; }
try { await (kerja[P.get('t')] || (() => tulis('tugas?')))(); } catch (e) { tulis('GAGAL ' + (e.stack || e)); }
tulis('SELESAI');
