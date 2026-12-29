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
    const id = P.get('id'), h = +P.get('h') || 1, n = P.get('n') || 100, r = await fetch(`${IH}get-category-items/${id}/showall/ar/ar/${h}/${n}/json`), d = await r.json(); tulis(`${r.status} ${JSON.stringify(d.links || {}).slice(0, 300)}`);
    for (const x of d.data || []) if (x.type === 'audios') tulis(`${x.id} | ${x.title} | ${(x.prepared_by || []).filter(y => y.kind !== 'source').map(y => y.title).join(', ')} | ${(x.attachments || []).length} berkas | ${(x.attachments || [])[0]?.size || ''}`);
  },
  async mentah() { const r = await fetch(P.get('u')); const t = await r.text(); tulis(`${r.status} ${t.length}\n${t.slice(+P.get('a') || 0, (+P.get('a') || 0) + (+P.get('n') || 1500))}`); }
};
try { await (kerja[P.get('t')] || (() => tulis('tugas?')))(); } catch (e) { tulis('GAGAL ' + (e.stack || e)); }
tulis('SELESAI');
