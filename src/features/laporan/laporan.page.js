/**
 * Halaman Laporan Transparansi (cetak).
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
V.laporan = () => {
  $('#pg').innerHTML =
    `<div class="bar noprint"><select id="lb" aria-label="Periode"><option value="">Seluruh periode</option>${po()}</select><button class="btn p" onclick="window.print()">Cetak / Simpan PDF</button><button class="btn" onclick="dlX()">Unduh Excel (.xlsx)</button></div><div class="paper">${lapDoc(lapData())}</div><p class="mu noprint" style="text-align:center;margin-top:10px;font-size:12.5px">Untuk PDF: klik Cetak / Simpan PDF, lalu pilih "Simpan sebagai PDF" pada tujuan printer (ukuran A4).</p>`;
  $('#lb').value = S.lb;
  $('#lb').onchange = (e) => {
    S.lb = e.target.value;
    V.laporan();
  };
};

function lapData() {
  const f = (x) => !S.lb || x.tgl.slice(0, 7) === S.lb,
    aw = awl() + (S.lb ? tot((x) => x.tgl.slice(0, 7) < S.lb).s : 0),
    t = tot(f);
  let sd = aw;
  const rows = S.tx
    .filter((x) => !x.void && f(x))
    .sort((a, b) => a.tgl.localeCompare(b.tgl) || a.id.localeCompare(b.id))
    .map((x, i) => {
      sd += x.j === 'masuk' ? x.jml : -x.jml;
      return {
        no: i + 1,
        tgl: x.tgl,
        ket: mk(x.ket),
        kat: x.kat,
        rek: (S.rek.find((r) => r.id === rk(x)) || {}).nama || '-',
        i: x.j === 'masuk' ? x.jml : 0,
        o: x.j === 'keluar' ? x.jml : 0,
        sd,
      };
    });
  const kat = [
    ...KM.map((k) => [k, 'Pemasukan', tot((x) => f(x) && x.kat === k && x.j === 'masuk').i]),
    ...KK.map((k) => [k, 'Pengeluaran', tot((x) => f(x) && x.kat === k && x.j === 'keluar').o]),
  ].filter((a) => a[2]);
  return {
    aw,
    t,
    rows,
    kat,
    ak: aw + t.s,
    rkn: S.rek.map((r) => [r.nama, sr(r.id, S.lb ? S.lb + '-31' : '')]),
    pl: S.lb ? pl(S.lb) : 'Seluruh periode',
    op: lo(),
  };
}

function lapDoc(d) {
  const o = org(),
    R = (n) => (n ? rp(n) : '');
  return `<div class="kop"><b>${esc(o.nama).toUpperCase()}</b><span>LAPORAN KEUANGAN KAS</span><span>Periode: ${d.pl}${o.per ? ' · Kepengurusan ' + esc(o.per) : ''}</span></div>
 <div class="meta"><span>Dicetak: ${fd(hari())}</span><span>Rp = Rupiah</span></div>
 <h4>A. Ringkasan</h4><table class="sum"><tbody><tr><td>Saldo awal</td><td class="r">${rp(d.aw)}</td></tr><tr><td>Total pemasukan</td><td class="r">${rp(d.t.i)}</td></tr><tr><td>Total pengeluaran</td><td class="r">${rp(d.t.o)}</td></tr></tbody><tfoot><tr><td>Saldo akhir</td><td class="r">${rp(d.ak)}</td></tr></tfoot></table>
 <h4>B. Rekap per kategori</h4><table><thead><tr><th>Kategori</th><th>Jenis</th><th>Total</th></tr></thead><tbody>${d.kat.map((a) => `<tr><td>${a[0]}</td><td>${a[1]}</td><td class="r">${rp(a[2])}</td></tr>`).join('') || '<tr><td colspan="3" class="c">Tidak ada transaksi.</td></tr>'}</tbody></table>
 <h4>C. Saldo per rekening${S.lb ? ' (akhir periode)' : ''}</h4><table><thead><tr><th>Rekening</th><th>Saldo</th></tr></thead><tbody>${d.rkn.map((a) => `<tr><td>${esc(a[0])}</td><td class="r">${rp(a[1])}</td></tr>`).join('')}</tbody></table>
 <h4>D. Rincian transaksi</h4><table><thead><tr><th>No</th><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Masuk</th><th>Keluar</th><th>Saldo</th></tr></thead><tbody>${d.rows.map((x) => `<tr><td class="c">${x.no}</td><td style="white-space:nowrap">${fd(x.tgl)}</td><td>${esc(x.ket)}</td><td style="white-space:nowrap">${x.kat}</td><td class="r">${R(x.i)}</td><td class="r">${R(x.o)}</td><td class="r">${rp(x.sd)}</td></tr>`).join('') || '<tr><td colspan="7" class="c">Tidak ada transaksi pada periode ini.</td></tr>'}</tbody><tfoot><tr><td colspan="4" class="r">Total</td><td class="r">${rp(d.t.i)}</td><td class="r">${rp(d.t.o)}</td><td class="r">${rp(d.ak)}</td></tr></tfoot></table>
 <p class="nt">${d.op ? 'Opname kas terakhir: ' + fd(d.op.tgl) + ' (selisih ' + rp(d.op.sel) + '). ' : ''}Transaksi yang dibatalkan tidak dihitung. Rincian dan bukti tiap transaksi dapat diperiksa seluruh anggota di KasKita.</p>
 <div class="sig"><div>Mengetahui,<br>Ketua<i></i><b>${esc(o.ketua || '(____________)')}</b></div><div>${fd(hari())}<br>Bendahara<i></i><b>${esc(o.bend || '(____________)')}</b><br>${o.nim ? 'NIM ' + esc(o.nim) : ''}</div></div>`;
}

Object.assign(globalThis, { lapData, lapDoc });
export { lapData, lapDoc };
