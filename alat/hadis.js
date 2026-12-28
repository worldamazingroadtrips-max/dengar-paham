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
  async berkas() { for (const u of P.getAll('u')) { try { const r = await fetch(u, { headers: { Range: 'bytes=0-65535' } }); const b = await r.arrayBuffer(); tulis(`${u}\n CORS boleh, ${r.status}, ${b.byteLength} bita, ${r.headers.get('content-range')} ${r.headers.get('content-type')}`); } catch (e) { tulis(`${u}\n CORS tidak boleh: ${e}`); } const a = new Audio(); a.preload = 'metadata'; await new Promise(ya => { const t = setTimeout(ya, 20000); a.onloadedmetadata = a.onerror = () => { clearTimeout(t); ya(); }; a.src = u; }); tulis(` lama ${a.duration} detik, bisa dilompati: ${a.seekable.length ? a.seekable.end(0) : 0}`); a.src = ''; } }
};
try { await (kerja[P.get('t')] || (() => tulis('tugas?')))(); } catch (e) { tulis('GAGAL ' + (e.stack || e)); }
tulis('SELESAI');
