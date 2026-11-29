/**
 * Ekspor transaksi ke CSV.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
function csv() {
  const r = [['Tanggal', 'Jenis', 'Kategori', 'Kegiatan', 'Keterangan', 'Jumlah', 'Status', 'Rekening']]
    .concat(
      S.tx
        .filter((x) => !S.lb || x.tgl.slice(0, 7) === S.lb)
        .sort((a, b) => a.tgl.localeCompare(b.tgl))
        .map((x) => [
          x.tgl,
          x.j,
          x.kat,
          (S.pro.find((p) => p.id === x.pro) || {}).nama || '',
          x.ket,
          x.jml,
          x.void ? 'Batal' : 'Sah',
          (S.rek.find((r) => r.id === rk(x)) || {}).nama || '',
        ]),
    )
    .map((a) => a.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(','))
    .join('\n');
  modal(
    'Ekspor CSV',
    `<p class="mu" style="margin-bottom:8px">Salin teks ini, tempel ke Excel atau simpan sebagai file .csv.</p><textarea readonly style="width:100%;height:220px;font:12px monospace;background:var(--cd);color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:8px" onfocus="this.select()">${esc(r)}</textarea>`,
    () => {},
    'Tutup',
  );
}

Object.assign(globalThis, { csv });
export { csv };
