// Peta OpenStreetMap dengan Leaflet. Dimuat hanya sesudah pengguna mengetuknya, dan ubinnya tidak disimpan.
let siap = null;
export function siapkanPeta() {
  return siap = siap || (async () => { if (!document.querySelector('link[data-peta]')) await new Promise((ya, tidak) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'leaflet.css'; l.dataset.peta = '1'; l.onload = ya; l.onerror = tidak; document.head.append(l); }); await import('./leaflet.js'); return globalThis.leaflet; })().catch(e => { siap = null; throw e; });
}
export const penanda = (L, kelas, isi = '', u = 34, judul = '') => ({ icon: L.divIcon({ className: `tanda-peta ${kelas}`, html: isi, iconSize: [u, u], iconAnchor: [u / 2, u / 2] }), title: judul, alt: judul, keyboard: !!judul });
export async function bukaPeta(el, pusat, z = 16) {
  const L = await siapkanPeta(); if (!el.isConnected) return null; el.innerHTML = ''; el.classList.add('terbuka');
  const p = L.map(el, { zoomControl: false, minZoom: 2, worldCopyJump: false, scrollWheelZoom: true }).setView(pusat, z); L.control.zoom({ zoomInTitle: 'Perbesar', zoomOutTitle: 'Perkecil' }).addTo(p);
  p.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  const u = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>' }).addTo(p);
  let gagal = 0; u.on('tileerror', () => { if (++gagal === 4 && el.isConnected) { const s = document.createElement('p'); s.className = 'gagal-peta'; s.textContent = 'Gambar peta belum bisa dimuat. Periksa internetnya. Garis arahnya tetap benar.'; el.append(s); } });
  new ResizeObserver(() => el.isConnected && p.invalidateSize()).observe(el);
  return { L, p };
}
