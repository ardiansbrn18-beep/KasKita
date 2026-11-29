/**
 * Angka ke kalimat terbilang (untuk kwitansi).
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
const tb = (n) => {
  const s = [
      '',
      'satu',
      'dua',
      'tiga',
      'empat',
      'lima',
      'enam',
      'tujuh',
      'delapan',
      'sembilan',
      'sepuluh',
      'sebelas',
    ],
    f = (n) =>
      n < 12
        ? s[n]
        : n < 20
          ? f(n - 10) + ' belas'
          : n < 100
            ? f(Math.floor(n / 10)) + ' puluh' + (n % 10 ? ' ' + f(n % 10) : '')
            : n < 200
              ? 'seratus' + (n % 100 ? ' ' + f(n % 100) : '')
              : n < 1000
                ? f(Math.floor(n / 100)) + ' ratus' + (n % 100 ? ' ' + f(n % 100) : '')
                : n < 2000
                  ? 'seribu' + (n % 1000 ? ' ' + f(n % 1000) : '')
                  : n < 1e6
                    ? f(Math.floor(n / 1000)) + ' ribu' + (n % 1000 ? ' ' + f(n % 1000) : '')
                    : n < 1e9
                      ? f(Math.floor(n / 1e6)) + ' juta' + (n % 1e6 ? ' ' + f(n % 1e6) : '')
                      : f(Math.floor(n / 1e9)) + ' miliar' + (n % 1e9 ? ' ' + f(n % 1e9) : '');
  return n ? f(Math.round(n)) + ' rupiah' : 'nol rupiah';
};

Object.assign(globalThis, { tb });
export { tb };
