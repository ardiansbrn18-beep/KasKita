/**
 * Format rupiah dan tanggal Indonesia.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');

const fd = (d) => {
  const [y, m, t] = d.split('-');
  return +t + ' ' + BLN[m - 1] + ' ' + y;
};

Object.assign(globalThis, { rp, fd });
export { rp, fd };
