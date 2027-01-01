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
const tunggu = ms => new Promise(y => setTimeout(y, ms));
const kerja = {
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
