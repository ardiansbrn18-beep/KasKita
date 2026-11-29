/** Router ringan berbasis hash: #/dashboard, #/transaksi, ... (tombol Back/Forward berfungsi). */
const VIEWS = [
  'dashboard',
  'transaksi',
  'iuran',
  'anggota',
  'anggaran',
  'rekening',
  'opname',
  'laporan',
  'pengaturan',
  'audit',
];

export const viewFromHash = () => {
  const v = location.hash.replace(/^#\/?/, '');
  return VIEWS.includes(v) ? v : null;
};

export const syncHash = () => {
  if (S.role && location.hash !== '#/' + S.view) history.replaceState(null, '', '#/' + S.view);
};

export function initRouter() {
  addEventListener('popstate', () => {
    const v = viewFromHash();
    if (v && S.role && canAccess(v) && v !== S.view) {
      Object.assign(S, { view: v, ps: '', pg: 1, sq: '' });
      app();
    }
  });
}

Object.assign(globalThis, { syncHash, viewFromHash });
