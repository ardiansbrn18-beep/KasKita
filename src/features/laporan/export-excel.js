/**
 * Ekspor laporan ke Excel (.xlsx).
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
import XLSX from 'xlsx-js-style';
globalThis.XLSX = XLSX;

const xs = (o = {}) =>
    Object.assign(
      { font: { name: 'Calibri', sz: 11 }, alignment: { vertical: 'center', wrapText: true } },
      o,
    ),
  BD = {
    top: { style: 'thin', color: { rgb: 'C9D1DA' } },
    bottom: { style: 'thin', color: { rgb: 'C9D1DA' } },
    left: { style: 'thin', color: { rgb: 'C9D1DA' } },
    right: { style: 'thin', color: { rgb: 'C9D1DA' } },
  },
  RPF = '"Rp" #,##0;[Red]-"Rp" #,##0;"-"';

const sH = xs({
    font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 },
    fill: { fgColor: { rgb: '0F766E' } },
    alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
    border: BD,
  }),
  sB = xs({ border: BD }),
  sM = xs({ border: BD, numFmt: RPF, alignment: { horizontal: 'right', vertical: 'center' } }),
  sT = xs({
    font: { bold: true, sz: 11 },
    fill: { fgColor: { rgb: 'E3F1EF' } },
    border: BD,
    numFmt: RPF,
    alignment: { horizontal: 'right', vertical: 'center' },
  }),
  sTL = xs({ font: { bold: true }, fill: { fgColor: { rgb: 'E3F1EF' } }, border: BD }),
  sS = xs({
    font: { bold: true, color: { rgb: '0B5A54' }, sz: 12 },
    border: { bottom: { style: 'medium', color: { rgb: '0F766E' } } },
  });

const xd = (t) => {
  const [y, m, d] = t.split('-');
  return Date.UTC(y, m - 1, d) / 864e5 + 25569;
};

function xlsBook() {
  const d = lapData(),
    o = org(),
    wb = XLSX.utils.book_new(),
    W = (ws, rows, cols, mg) => {
      ws['!cols'] = cols.map((w) => ({ wch: w }));
      if (mg) ws['!merges'] = mg;
      return ws;
    },
    kop = (n, w) => [
      [
        {
          v: o.nama.toUpperCase(),
          s: xs({
            font: { bold: true, sz: 16, color: { rgb: '0E1B2C' } },
            alignment: { horizontal: 'center' },
          }),
        },
      ],
      [{ v: n, s: xs({ font: { bold: true, sz: 12 }, alignment: { horizontal: 'center' } }) }],
      [
        {
          v: 'Periode: ' + d.pl + (o.per ? ' · Kepengurusan ' + o.per : ''),
          s: xs({ font: { color: { rgb: '475569' } }, alignment: { horizontal: 'center' } }),
        },
      ],
      [],
    ],
    km = (w) => [0, 1, 2].map((r) => ({ s: { r, c: 0 }, e: { r, c: w - 1 } }));
  let r1 = kop('LAPORAN KEUANGAN KAS');
  const L = (a, v, s) =>
    r1.push([
      { v: a, s: sB },
      { v, t: 'n', s: s || sM },
    ]);
  r1.push([
    { v: 'A. Ringkasan', s: sS },
    { v: '', s: sS },
  ]);
  L('Saldo awal', d.aw);
  L('Total pemasukan', d.t.i);
  L('Total pengeluaran', d.t.o);
  r1.push([
    { v: 'Saldo akhir', s: sTL },
    { v: d.ak, t: 'n', s: sT },
  ]);
  r1.push([]);
  r1.push([
    { v: 'B. Rekap per kategori', s: sS },
    { v: '', s: sS },
    { v: '', s: sS },
  ]);
  r1.push([
    { v: 'Kategori', s: sH },
    { v: 'Total', s: sH },
    { v: 'Jenis', s: sH },
  ]);
  d.kat.forEach((a) =>
    r1.push([
      { v: a[0], s: sB },
      { v: a[2], t: 'n', s: sM },
      { v: a[1], s: sB },
    ]),
  );
  r1.push([]);
  r1.push([
    { v: 'C. Saldo per rekening', s: sS },
    { v: '', s: sS },
  ]);
  d.rkn.forEach((a) => L(a[0], a[1]));
  r1.push([]);
  r1.push([
    {
      v: 'Dicetak: ' + fd(hari()) + ' · Bendahara: ' + (o.bend || '-'),
      s: xs({ font: { italic: true, color: { rgb: '475569' } } }),
    },
  ]);
  const w1 = XLSX.utils.aoa_to_sheet(r1);
  W(w1, r1, [44, 22, 16], km(3));
  XLSX.utils.book_append_sheet(wb, w1, 'Ringkasan');
  const hd = ['No', 'Tanggal', 'Keterangan', 'Kategori', 'Rekening', 'Masuk', 'Keluar', 'Saldo'],
    r2 = kop('RINCIAN TRANSAKSI KAS'),
    h0 = r2.length;
  r2.push(hd.map((v) => ({ v, s: sH })));
  r2.push([
    { v: '', s: sB },
    { v: '', s: sB },
    { v: 'Saldo awal', s: xs({ border: BD, font: { italic: true } }) },
    { v: '', s: sB },
    { v: '', s: sB },
    { v: '', s: sB },
    { v: '', s: sB },
    { v: d.aw, t: 'n', s: sM },
  ]);
  d.rows.forEach((x) =>
    r2.push([
      { v: x.no, t: 'n', s: xs({ border: BD, alignment: { horizontal: 'center' } }) },
      {
        v: xd(x.tgl),
        t: 'n',
        s: xs({ border: BD, numFmt: 'dd mmm yyyy', alignment: { horizontal: 'center' } }),
      },
      { v: x.ket, s: sB },
      { v: x.kat, s: sB },
      { v: x.rek, s: sB },
      { v: x.i || 0, t: 'n', s: sM },
      { v: x.o || 0, t: 'n', s: sM },
      { v: x.sd, t: 'n', s: sM },
    ]),
  );
  const a = h0 + 3,
    b = h0 + 2 + d.rows.length;
  r2.push([
    { v: '', s: sTL },
    { v: '', s: sTL },
    { v: 'TOTAL', s: sTL },
    { v: '', s: sTL },
    { v: '', s: sTL },
    { v: d.t.i, t: 'n', f: d.rows.length ? `SUM(F${a}:F${b})` : undefined, s: sT },
    { v: d.t.o, t: 'n', f: d.rows.length ? `SUM(G${a}:G${b})` : undefined, s: sT },
    { v: d.ak, t: 'n', s: sT },
  ]);
  const w2 = XLSX.utils.aoa_to_sheet(r2);
  W(w2, r2, [6, 14, 46, 16, 18, 16, 16, 17], km(8));
  w2['!autofilter'] = { ref: `A${h0 + 1}:H${b}` };
  XLSX.utils.book_append_sheet(wb, w2, 'Transaksi');
  const P = S.set,
    cols = [...Array(P.jml).keys()],
    n = nd(),
    r3 = kop('REKAP IURAN ANGGOTA · Rp ' + P.nom.toLocaleString('id-ID') + ' / bulan');
  r3[1][0].v = 'REKAP IURAN ANGGOTA';
  r3[2][0].v = 'Iuran Rp ' + P.nom.toLocaleString('id-ID') + ' per bulan · per ' + fd(hari());
  r3.push(
    ['NIM', 'Nama', 'Jabatan', ...cols.map(ml), 'Total dibayar', 'Tunggakan'].map((v) => ({ v, s: sH })),
  );
  const G = xs({
      border: BD,
      alignment: { horizontal: 'center' },
      font: { color: { rgb: '166534' }, bold: true },
      fill: { fgColor: { rgb: 'DCFCE7' } },
    }),
    Rr = xs({
      border: BD,
      alignment: { horizontal: 'center' },
      font: { color: { rgb: '991B1B' }, bold: true },
      fill: { fgColor: { rgb: 'FEE2E2' } },
    }),
    Z = xs({ border: BD, alignment: { horizontal: 'center' }, font: { color: { rgb: '94A3B8' } } });
  let tp = 0,
    tu = 0;
  S.mem.forEach((m) => {
    const u = S.iur[m.id] || [],
      pd = cols.filter((k) => u[k]).length,
      tg = m.aktif === false ? 0 : cols.filter((k) => k < n && !u[k]).length;
    tp += pd * P.nom;
    tu += tg * P.nom;
    r3.push([
      { v: m.nim, s: sB },
      { v: m.nama, s: sB },
      { v: m.jab || '', s: sB },
      ...cols.map((k) => (u[k] ? { v: 'Lunas', s: G } : k < n ? { v: 'Belum', s: Rr } : { v: '-', s: Z })),
      { v: pd * P.nom, t: 'n', s: sM },
      { v: tg * P.nom, t: 'n', s: sM },
    ]);
  });
  r3.push([
    { v: '', s: sTL },
    { v: 'TOTAL', s: sTL },
    { v: '', s: sTL },
    ...cols.map(() => ({ v: '', s: sTL })),
    { v: tp, t: 'n', s: sT },
    { v: tu, t: 'n', s: sT },
  ]);
  const w3 = XLSX.utils.aoa_to_sheet(r3);
  W(w3, r3, [12, 26, 18, ...cols.map(() => 10), 18, 16], km(5 + P.jml));
  XLSX.utils.book_append_sheet(wb, w3, 'Iuran');
  return wb;
}

async function dlX() {
  if (!window.XLSX) {
    toast('Pustaka Excel gagal dimuat. Periksa koneksi internet.');
    return;
  }
  try {
    const wb = xlsBook(),
      fn =
        'Laporan-Kas-' +
        org()
          .nama.replace(/[^\w]+/g, '-')
          .replace(/^-|-$/g, '') +
        '-' +
        (S.lb || 'Semua-Periode') +
        '.xlsx',
      data = new Uint8Array(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }));
    let dl = null;
    if (dl) {
      await dl.save({ filename: fn, data });
      toast('File Excel siap');
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    );
    a.download = fn;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('File Excel diunduh');
    logA('Mengunduh laporan Excel');
  } catch (e) {
    if (!e || e.code !== 'declined') toast('Gagal membuat file Excel');
  }
}

Object.assign(globalThis, { xs, BD, RPF, sH, sB, sM, sT, sTL, sS, xd, xlsBook, dlX });
export { xs, BD, RPF, sH, sB, sM, sT, sTL, sS, xd, xlsBook, dlX };
