/**
 * Data contoh untuk demo (opsional saat buat organisasi).
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
function seed() {
  const N = [
    ['Rizky Pratama', '2201001', 'Ketua'],
    ['Siti Nurhaliza', '2201002', 'Sekretaris'],
    ['Aulia Rahman', '2201003', 'Bendahara'],
    ['Dewi Lestari', '2201004', 'Koord. Acara'],
    ['Muhammad Fajar', '2201005', 'Koord. Humas'],
    ['Putri Maharani', '2201006', 'Anggota'],
    ['Teuku Iqbal', '2201007', 'Anggota'],
    ['Cut Nabila', '2201008', 'Anggota'],
  ];
  S.mem = N.map((n, i) => ({ id: 'm' + i, nama: n[0], nim: n[1], jab: n[2] }));
  S.mem.forEach((m, i) => {
    S.iur[m.id] = [0, 0, 0, 0, 0, 0];
    for (let k = 0; k < (i % 3 === 2 ? 4 : 5); k++) {
      S.iur[m.id][k] = 1;
      S.tx.push(
        T(
          '2026-' + String(7 + k).padStart(2, '0') + '-05',
          'masuk',
          'Iuran Anggota',
          'Iuran ' + BLN[6 + k] + ' – ' + m.nama,
          NOM,
          'iur:' + m.id + ':' + k,
        ),
      );
    }
  });
  [
    ['2026-07-10', 'masuk', 'Sponsor', 'Sponsor orientasi – Toko Buku Aceh', 750000],
    ['2026-07-20', 'keluar', 'Kegiatan', 'Spanduk dan cetak banner orientasi', 320000],
    ['2026-08-12', 'keluar', 'Konsumsi', 'Konsumsi rapat kerja', 185000],
    ['2026-08-25', 'masuk', 'Donasi', 'Donasi alumni', 500000],
    ['2026-09-03', 'keluar', 'Perlengkapan', 'ATK sekretariat', 140000],
    ['2026-09-18', 'keluar', 'Transportasi', 'Transport studi banding', 400000],
    ['2026-10-09', 'masuk', 'Sponsor', 'Sponsor seminar – Kopi Nusantara', 1000000],
    ['2026-10-09', 'keluar', 'Kegiatan', 'Honor pemateri seminar teknologi', 600000],
    ['2026-11-07', 'keluar', 'Operasional', 'Langganan domain organisasi', 180000],
    ['2026-11-15', 'keluar', 'Konsumsi', 'Konsumsi rapat evaluasi', 125000],
  ].forEach((a) => S.tx.push(T(...a)));
  S.log = [{ t: new Date().toISOString(), u: 'Sistem', a: 'Data awal dimuat' }];
  save();
}

function seedD() {
  seed();
  S.pro = [
    { id: 'p1', nama: 'Orientasi Anggota Baru', pagu: 1000000 },
    { id: 'p2', nama: 'Seminar Teknologi', pagu: 1500000 },
    { id: 'p3', nama: 'Rapat dan Operasional', pagu: 800000 },
  ];
  S.tx.forEach((x) => {
    if (x.j === 'keluar' && !x.pro)
      x.pro = /orientasi/i.test(x.ket)
        ? 'p1'
        : /seminar/i.test(x.ket)
          ? 'p2'
          : /rapat|domain/i.test(x.ket)
            ? 'p3'
            : '';
  });
  save();
}

Object.assign(globalThis, { seed, seedD });
export { seed, seedD };
