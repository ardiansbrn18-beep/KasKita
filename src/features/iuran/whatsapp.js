/**
 * Tautan pengingat WhatsApp.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
function wa(m, a, cols, n) {
  let h = (m.hp || '').replace(/\D/g, '');
  if (h[0] === '0') h = '62' + h.slice(1);
  const u = cols.slice(0, n).filter((k) => !a[k]);
  return (
    'https://wa.me/' +
    h +
    '?text=' +
    encodeURIComponent(
      'Halo ' +
        m.nama +
        ', mengingatkan iuran kas organisasi bulan ' +
        u.map(ml).join(', ') +
        ' sebesar ' +
        rp(u.length * S.set.nom) +
        ' belum tercatat. Terima kasih.',
    )
  );
}

Object.assign(globalThis, { wa });
export { wa };
