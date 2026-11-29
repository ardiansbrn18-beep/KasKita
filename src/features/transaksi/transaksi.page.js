/**
 * Halaman Transaksi Kas + tabel.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
V.transaksi = () => {
  $('#pg').innerHTML =
    `<div class="bar"><input id="q" placeholder="Cari keterangan atau kategori" value="${esc(S.q)}" aria-label="Cari"><select id="j"><option value="">Semua jenis</option><option value="masuk">Pemasukan</option><option value="keluar">Pengeluaran</option></select><select id="b"><option value="">Semua bulan</option>${po()}</select><input id="d1" type="date" aria-label="Dari tanggal" value="${S.d1 || ''}" style="flex:none;min-width:0"><input id="d2" type="date" aria-label="Sampai tanggal" value="${S.d2 || ''}" style="flex:none;min-width:0"><button class="btn" id="rf" hidden onclick="S.q=S.j=S.b='';S.d1=S.d2='';S.pg=1;V.transaksi()">Hapus filter</button>${isB() ? '<button class="btn p" onclick="fTx()">Tambah transaksi</button>' : ''}</div><div class="card"><div id="tl"></div></div>`;
  $('#j').value = S.j;
  $('#b').value = S.b;
  $('#q').oninput = (e) => {
    S.q = e.target.value;
    S.pg = 1;
    dTx();
  };
  $('#j').onchange = (e) => {
    S.j = e.target.value;
    S.pg = 1;
    dTx();
  };
  $('#b').onchange = (e) => {
    S.b = e.target.value;
    S.pg = 1;
    dTx();
  };
  $('#d1').onchange = (e) => {
    S.d1 = e.target.value;
    S.pg = 1;
    dTx();
  };
  $('#d2').onchange = (e) => {
    S.d2 = e.target.value;
    S.pg = 1;
    dTx();
  };
  dTx();
};

function dTx() {
  const rf = $('#rf');
  if (rf) rf.hidden = !(S.q || S.j || S.b || S.d1 || S.d2);
  const q = S.q.toLowerCase(),
    L = S.tx
      .filter(
        (x) =>
          (!S.j || x.j === S.j) &&
          (!S.b || x.tgl.slice(0, 7) === S.b) &&
          (!S.d1 || x.tgl >= S.d1) &&
          (!S.d2 || x.tgl <= S.d2) &&
          (!q || (x.ket + x.kat).toLowerCase().includes(q)),
      )
      .sort((a, b) => b.tgl.localeCompare(a.tgl)),
    n = Math.max(1, Math.ceil(L.length / 10));
  if (S.pg > n) S.pg = n;
  const t = tot((x) => L.includes(x));
  $('#tl').innerHTML = L.length
    ? `<div class="tw"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th class="hm2">Kategori</th><th class="hm2">Jenis</th><th class="r amt">Jumlah</th>${isB() ? '<th></th>' : ''}</tr></thead><tbody>${L.slice(
        (S.pg - 1) * 10,
        S.pg * 10,
      )
        .map(
          (x) =>
            `<tr style="${x.void ? 'opacity:.55' : ''}"><td class="nw">${fd(x.tgl)}</td><td><span style="${x.void ? 'text-decoration:line-through' : ''}">${esc(x.ket)}</span><div class="sub"><span class="tag mo">${x.kat}</span>${x.bukti ? `<a href="#" onclick="bk('${x.id}');return false">bukti</a>${x.ver ? ' <span class="tag i">terverifikasi</span>' : ''}` : x.j === 'keluar' && !x.void ? ' <span class="tag">tanpa bukti</span>' : ''}${x.j === 'masuk' && !x.void ? ` <a href="#" onclick="kw('${x.id}');return false">kwitansi</a>` : ''}${x.void ? '<small>Dibatalkan: ' + esc(x.void) + '</small>' : ''}</div></td><td class="hm2"><span class="tag">${x.kat}</span>${S.rek.length > 1 ? `<div class="mu">${esc((S.rek.find((r) => r.id === rk(x)) || {}).nama || '')}</div>` : ''}</td><td class="hm2"><span class="tag ${x.j === 'masuk' ? 'i' : 'o'}">${x.j === 'masuk' ? 'Masuk' : 'Keluar'}</span></td><td class="r amt ${x.j === 'masuk' ? 'in' : 'out'}"><b>${x.j === 'masuk' ? '+' : '−'}${rp(x.jml)}</b></td>${isB() ? `<td class="r ac2">${x.void ? '<span class="mu">dibatalkan</span>' : x.ref && x.ref[0] === 'i' ? '<span class="mu">dari iuran</span>' : `<button class="btn s" onclick="fTx('${x.id}')">Ubah</button> <button class="btn s" onclick="fTx(null,'${x.id}')">Salin</button> <button class="btn s d" onclick="dl('${x.id}')">Batalkan</button>`}</td>` : ''}</tr>`,
        )
        .join(
          '',
        )}</tbody></table></div><div class="pgr"><span class="mu">${L.length} transaksi · masuk ${rp(t.i)} · keluar ${rp(t.o)}</span><button class="btn s" ${S.pg < 2 ? 'disabled' : ''} onclick="S.pg--;dTx()">Sebelumnya</button><span>${S.pg}/${n}</span><button class="btn s" ${S.pg >= n ? 'disabled' : ''} onclick="S.pg++;dTx()">Berikutnya</button></div>`
    : '<div class="empty">Tidak ada transaksi yang cocok. Ubah kata kunci atau filter.</div>';
}

Object.assign(globalThis, { dTx });
export { dTx };
