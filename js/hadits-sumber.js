// Mengambil hadis dari HadeethEnc.com lewat API resminya, lalu menyimpannya di HP supaya bisa dibuka lagi tanpa internet
const API = 'https://hadeethenc.com/api/v1/hadeeths/', WADAH = 'hadis-dengar-paham', BASI = 30 * 864e5, ingat = new Map();
const kunci = id => new URL(`hadis/${id}.json`, document.baseURI).href;
const wadah = async () => { try { return await caches.open(WADAH); } catch { return null; } };
async function tanya(alamat, ms = 15000) {
  const c = new AbortController(), j = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(API + alamat, { signal: c.signal }); if (r.status === 204 || r.status === 404) return []; if (!r.ok) throw new Error(`HadeethEnc menjawab ${r.status}`); return await r.json(); } finally { clearTimeout(j); }
}
// yang dipakai saja. Teksnya tidak diubah, hanya baris baru dan nomor urut faedahnya yang dirapikan.
const rapi = h => ({ id: +h.id, judul: h.title, ar: h.hadeeth_ar || '', arti: h.hadeeth, hr: h.attribution, derajat: h.grade, jelas: (h.explanation || '').replace(/\r/g, '').trim(), faedah: (h.hints || []).map(x => x.replace(/\r/g, '').replace(/^\s*\d+\s*[-.)]\s*/, '').trim()).filter(Boolean), t: Date.now() });

// ids: nomor hadis di HadeethEnc. Yang sudah tersimpan langsung dipakai, dan diperbarui sesudah 30 hari.
// Kalau sebagian saja yang bisa dibaca (tanpa internet), hasilnya ditandai kurang: true.
export async function ambilHadis(ids) {
  const w = await wadah(), perlu = [], lama = new Map(); let kurang = false;
  for (const id of ids) {
    if (ingat.has(id)) continue;
    let x = null; try { const r = await w?.match(kunci(id)); if (r) x = await r.json(); } catch {}
    if (x && Date.now() - x.t < BASI) ingat.set(id, x); else { if (x) lama.set(id, x); perlu.push(id); }
  }
  if (perlu.length) {
    try {
      const l = await tanya(`multiple?language=id&ids=${perlu.join(',')}`);
      for (const h of l) { const x = rapi(h); if (!x.arti) continue; ingat.set(x.id, x); w?.put(kunci(x.id), new Response(JSON.stringify(x), { headers: { 'Content-Type': 'application/json' } })).catch(() => {}); }
    } catch (e) { for (const [id, x] of lama) ingat.set(id, x); if (!ids.some(id => ingat.has(id))) throw e; kurang = ids.some(id => !ingat.has(id)); }
  }
  return Object.assign(ids.map(id => ingat.get(id)).filter(Boolean), { kurang });
}
// hadis yang memuat kata yang dicari, menurut mesin pencari HadeethEnc: [{ id, judul }]
const hasilCari = new Map();
export async function cariHadis(teks) {
  const k = teks.trim().toLowerCase(); if (hasilCari.has(k)) return hasilCari.get(k);
  const l = await tanya(`search?language=id&phrase=${encodeURIComponent(k)}`, 20000), h = (Array.isArray(l) ? l : l?.data || []).map(x => ({ id: +x.id, judul: x.title })).filter(x => x.id && x.judul);
  hasilCari.set(k, h); return h;
}
export const halamanHadis = id => `https://hadeethenc.com/id/browse/hadith/${id}`;
