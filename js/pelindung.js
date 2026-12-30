// Aplikasi ini tidak boleh ditampilkan di dalam situs lain, supaya tombolnya tidak bisa ditutupi tampilan palsu (clickjacking).
// GitHub Pages tidak bisa mengirim kepala frame-ancestors, jadi dijaga dari sini, sebelum halaman lain dimuat.
if (window.top !== window.self) {
  document.documentElement.classList.add('dibingkai');
  addEventListener('DOMContentLoaded', () => { const p = document.createElement('p'), a = document.createElement('a'); a.href = location.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Buka Dengar Paham di tab baru'; p.append(a); document.body.replaceChildren(p); });
}
