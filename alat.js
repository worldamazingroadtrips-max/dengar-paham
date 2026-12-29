// Alat sementara untuk menyusun modul Al-Hadits 7.0: melihat keterangan rekaman resmi IslamHouse dan mengukurnya
const K = document.getElementById('k'), P = new URLSearchParams(location.search), tulis = t => { K.textContent += '\n' + t; }, dtk = n => n.toFixed(2);
const IH = 'https://api3.islamhouse.com/v3/paV29H2gm56kvLPy/main/';
const kerja = {
  async item() {
    for (const id of P.get('id').split(',')) try {
      const r = await fetch(`${IH}get-item/${id}/${P.get('b') || 'ar'}/json`), d = await r.json(); tulis(`\n#${id} ${r.status} ${d.title} | ${d.type} | ${(d.prepared_by || []).map(x => `${x.kind}: ${x.title}`).join('; ')}\n${(d.description || '').slice(0, 500)}`);
      const L = d.attachments || []; tulis(`lampiran ${L.length}`); const n = +P.get('n') || 4; for (const a of [...L.slice(0, n), ...(L.length > n + 1 ? L.slice(-1) : [])]) tulis(`${a.order} | ${a.size} | ${a.extension_type} | ${(a.description || '').slice(0, 80)} | ${a.url}`);
    } catch (e) { tulis(`${id} GAGAL ${e}`); }
  },
  async kategori() {
    const MB = x => { const m = /([\d.]+)\s*(KB|MB|GB)/.exec(x || ''); return m ? +m[1] * { KB: .001, MB: 1, GB: 1000 }[m[2]] : 0; }, buang = new RegExp(P.get('x') || 'عطر المجالس'), mau = P.get('c') ? new RegExp(P.get('c')) : null, lihat = new Set();
    for (const id of P.get('id').split(',')) for (let h = +P.get('h') || 1, akhir = 99; h <= akhir; h++) { const r = await fetch(`${IH}get-category-items/${id}/${P.get('j') || 'showall'}/ar/ar/${h}/50/json`); if (!r.ok) { tulis(`${id} hal ${h}: ${r.status}`); break; } const d = await r.json(); akhir = Math.min(+P.get('z') || 40, d.links?.pages_number || d.links?.total_pages || (d.data?.length === 50 ? h + 1 : h));
      for (const x of d.data || []) { if (x.type !== 'audios' || lihat.has(x.id) || buang.test(x.title) || (mau && !mau.test(x.title))) continue; lihat.add(x.id); const L = x.attachments || []; tulis(`${x.id} | ${x.title} | ${(x.prepared_by || []).filter(y => y.kind !== 'source').map(y => y.title).join(', ')} | ${L.length} berkas ${Math.round(L.reduce((a, y) => a + MB(y.size), 0))} MB`); } }
  },
  async mentah() { const r = await fetch(P.get('u')); const t = await r.text(); tulis(`${r.status} ${t.length}\n${t.slice(+P.get('a') || 0, (+P.get('a') || 0) + (+P.get('n') || 1500))}`); }
};
try { await (kerja[P.get('t')] || (() => tulis('tugas?')))(); } catch (e) { tulis('GAGAL ' + (e.stack || e)); }
tulis('SELESAI');
