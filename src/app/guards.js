/** Aturan akses halaman. Catatan: ini hanya UX; keamanan sebenarnya ada di RLS database. */
export const canAccess = (view) => S.role === 'bendahara' || view !== 'pengaturan';

Object.assign(globalThis, { canAccess });
