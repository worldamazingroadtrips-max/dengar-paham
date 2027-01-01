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
const kerja = {
  async shamela() { const a = await buka(); tulis(JSON.stringify(a).slice(0, 1500)); const t = await rpc('tools/list', {}); tulis(JSON.stringify(t, null, 1).slice(0, 9000)); },
};
try { await kerja[P.get('k') || 'shamela'](); tulis('SELESAI'); } catch (e) { tulis('GAGAL ' + (e.stack || e)); }
