/**
 * Kwitansi transaksi.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
function kw(id) {
  const x = S.tx.find((a) => a.id === id),
    no = 'KW-' + x.tgl.replace(/-/g, '') + '-' + x.id.slice(0, 4).toUpperCase(),
    nm = x.ket.split(' – ')[1] || '-',
    bd = org().bend || (S.mem.find((m) => m.jab === 'Bendahara') || {}).nama || '';
  modal(
    'Kwitansi',
    `<div style="border:1px solid var(--bd);border-radius:8px;padding:16px;font-size:13.5px;line-height:1.7"><div class="mu">${esc(org().nama)}</div><b style="font-size:16px">KWITANSI</b><div class="mu">${no}</div><table style="min-width:0;margin:10px 0"><tr><td class="mu">Tanggal</td><td>${fd(x.tgl)}</td></tr><tr><td class="mu">Diterima dari</td><td>${esc(nm)}</td></tr><tr><td class="mu">Untuk</td><td>${esc(x.ket)}</td></tr><tr><td class="mu">Jumlah</td><td><b>${rp(x.jml)}</b></td></tr><tr><td class="mu">Terbilang</td><td><i>${tb(x.jml)}</i></td></tr></table><p style="margin-top:16px">Bendahara,</p><p style="margin-top:34px"><b>${esc(bd) || '________________'}</b></p></div>`,
    () => {
      document.body.classList.add('pk');
      window.print();
      document.body.classList.remove('pk');
      return false;
    },
    'Cetak',
  );
}

Object.assign(globalThis, { kw });
export { kw };
