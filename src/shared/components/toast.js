/**
 * Notifikasi toast.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
const toast = (m) => {
  document.querySelectorAll('.toast').forEach((z) => z.remove());
  const e = document.createElement('div');
  e.className = 'toast';
  e.setAttribute('role', 'status');
  e.textContent = m;
  document.body.appendChild(e);
  setTimeout(() => {
    e.classList.add('out');
    setTimeout(() => e.remove(), 180);
  }, 2200);
};

Object.assign(globalThis, { toast });
export { toast };
