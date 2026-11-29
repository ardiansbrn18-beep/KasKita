/**
 * Konstanta global: nama bulan, kategori kas default.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  KM = ['Iuran Anggota', 'Donasi', 'Sponsor', 'Lainnya'],
  KK = ['Kegiatan', 'Konsumsi', 'Perlengkapan', 'Transportasi', 'Operasional'],
  NOM = 20000;

Object.assign(globalThis, { BLN, KM, KK, NOM });
export { BLN, KM, KK, NOM };
