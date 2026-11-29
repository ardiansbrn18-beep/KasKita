/**
 * Pemetaan state aplikasi (S.*) ke tabel Supabase.
 * Setiap baris punya kolom bertipe (untuk query/laporan) + kolom `data` (jsonb)
 * berisi objek asli sebagai sumber kebenaran saat dimuat ulang.
 * Modul ini murni (tanpa DOM/globals) agar bisa dipakai skrip Node & tes.
 */
const int = (v) => Math.round(Number(v) || 0);
const txt = (v) => (v == null ? null : String(v));

export const ENTITIES = [
  { key: 'mem', table: 'anggota', cols: (x) => ({ nama: txt(x.nama), nim: txt(x.nim) }) },
  {
    key: 'tx',
    table: 'transaksi',
    cols: (x) => ({
      tgl: x.tgl,
      jenis: txt(x.j),
      kategori: txt(x.kat),
      jumlah: int(x.jml),
      batal: !!x.void,
    }),
  },
  { key: 'pro', table: 'kegiatan', cols: (x) => ({ nama: txt(x.nama), pagu: int(x.pagu) }) },
  { key: 'opn', table: 'opname', cols: (x) => ({ tgl: x.tgl || null }) },
  {
    key: 'rek',
    table: 'rekening',
    cols: (x) => ({ nama: txt(x.nama), tipe: txt(x.tipe), saldo_awal: int(x.awal) }),
  },
  {
    key: 'trf',
    table: 'transfer',
    cols: (x) => ({ tgl: x.tgl, jumlah: int(x.jml), batal: !!x.void }),
  },
  { key: 'aju', table: 'pengajuan', cols: () => ({}) },
  {
    key: 'iur',
    table: 'iuran',
    list: (S) => Object.entries(S.iur || {}).map(([id, status]) => ({ id, status })),
    cols: (x) => ({ status: x.status || [] }),
  },
  {
    key: 'log',
    table: 'log_aktivitas',
    id: (x) => `${x.t}#${x.u}#${x.a}`.slice(0, 200),
    cols: (x) => ({ waktu: x.t, pengguna: txt(x.u), aksi: txt(x.a) }),
  },
];

export const listOf = (e, S) => (e.list ? e.list(S) : S[e.key] || []);
export const idOf = (e, x) => String(e.id ? e.id(x) : x.id);
export const toRow = (e, orgId, x) => ({ org_id: orgId, id: idOf(e, x), data: x, ...e.cols(x) });
