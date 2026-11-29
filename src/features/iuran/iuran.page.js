/**
 * Halaman Iuran Anggota.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
V.iuran = () => {
  const P = S.set,
    cols = [...Array(P.jml).keys()],
    n = nd();
  $('#pg').innerHTML =
    `<div class="card"><div class="bar"><input id="sq" placeholder="Cari nama atau NIM" value="${esc(S.sq || '')}" oninput="sq(this.value)"></div><p class="mu" style="margin-bottom:12px">Iuran ${rp(P.nom)} per bulan, periode ${ml(0)}–${ml(P.jml - 1)} ${P.tahun}. ${isB() ? 'Klik kotak untuk menandai lunas; pemasukan tercatat otomatis di Transaksi Kas.' : 'Anda hanya dapat melihat status iuran.'}</p><div class="tw"><table><thead><tr><th>Anggota</th>${cols.map((c) => `<th>${ml(c)}</th>`).join('')}<th class="r">Tunggakan</th></tr></thead><tbody>${
      fl(S.mem)
        .map((m) => {
          const a = S.iur[m.id] || [],
            due = m.aktif === false ? 0 : cols.slice(0, n).filter((k) => !a[k]).length;
          return `<tr><td><b>${esc(m.nama)}</b>${m.aktif === false ? ' <span class="tag">Nonaktif</span>' : ''}<div class="mu">${esc(m.nim)}</div></td>${cols.map((k) => `<td><button class="cb ${a[k] ? 'y' : ''}" ${isB() ? '' : 'disabled'} onclick="ti('${m.id}',${k})" aria-label="${ml(k)} ${a[k] ? 'lunas' : 'belum'}">${a[k] ? '✓' : ''}</button></td>`).join('')}<td class="r ${due ? 'out' : 'in'}">${due && isB() && m.hp ? `<a class="btn s" href="${wa(m, a, cols, n)}" target="_blank" rel="noopener">Ingatkan</a> ` : ''}<b>${m.aktif === false ? 'Nonaktif' : due ? rp(due * P.nom) : 'Lunas'}</b></td></tr>`;
        })
        .join('') || '<tr><td>Belum ada anggota</td></tr>'
    }</tbody></table></div></div>`;
};

function ti(id, k) {
  const a = S.iur[id],
    m = S.mem.find((x) => x.id === id),
    P = S.set;
  if (a[k]) {
    sure(
      'Batalkan status lunas iuran ' +
        ml(k) +
        ' – ' +
        esc(m.nama) +
        '? Transaksi pemasukannya ikut dibatalkan.',
      () => ti0(id, k),
      'Ya, batalkan',
    );
    return;
  }
  let mx = 0;
  while (k + mx < P.jml && !a[k + mx]) mx++;
  modal(
    'Catat iuran – ' + esc(m.nama),
    `<label>Tanggal bayar<input name="tgl" type="date" max="${hari()}" value="${hari()}"></label><label>Jumlah bulan<select name="n">${Array.from({ length: mx }, (_, i) => `<option value="${i + 1}">${i + 1} bulan${i ? ' (' + ml(k) + '–' + ml(k + i) + ')' : ' (' + ml(k) + ')'} · ${rp((i + 1) * P.nom)}</option>`).join('')}</select></label><label>Rekening tujuan<select name="rk">${S.rek.map((r) => `<option value="${r.id}">${esc(r.nama)}</option>`).join('')}</select></label>`,
    (o) => {
      const tg = val(o, 'tgl'),
        n = +val(o, 'n'),
        rk = val(o, 'rk');
      if (!tg) {
        toast('Tanggal bayar wajib diisi');
        return false;
      }
      if (tg > hari()) {
        toast('Tanggal tidak boleh di masa depan');
        return false;
      }
      for (let i = 0; i < n; i++) {
        a[k + i] = 1;
        const t = T(
          tg,
          'masuk',
          'Iuran Anggota',
          'Iuran ' + ml(k + i) + ' – ' + m.nama,
          P.nom,
          'iur:' + id + ':' + (k + i),
        );
        t.rek = rk;
        S.tx.push(t);
      }
      logA('Iuran ' + ml(k) + (n > 1 ? '–' + ml(k + n - 1) : '') + ' lunas – ' + m.nama);
      save();
      toast('Iuran dicatat');
      V.iuran();
    },
    'Catat lunas',
  );
}

function ti0(id, k) {
  const a = S.iur[id],
    m = S.mem.find((x) => x.id === id),
    P = S.set,
    ref = 'iur:' + id + ':' + k,
    mm = ml(k);
  if (a[k]) {
    a[k] = 0;
    const t0 = S.tx.find((x) => x.ref === ref && !x.void);
    if (t0) {
      if (sr(rk(t0)) - t0.jml < 0) {
        toast('Tidak bisa dibatalkan: saldo rekening akan minus');
        a[k] = 1;
        return;
      }
      t0.void = 'Iuran dibatalkan oleh Bendahara';
      t0.ref = '';
    }
    logA('Membatalkan iuran ' + mm + ' – ' + m.nama);
  } else {
    a[k] = 1;
    S.tx.push(T(hari(), 'masuk', 'Iuran Anggota', 'Iuran ' + mm + ' – ' + m.nama, P.nom, ref));
    logA('Iuran ' + mm + ' lunas – ' + m.nama);
  }
  save();
  V.iuran();
}

Object.assign(globalThis, { ti, ti0 });
export { ti, ti0 };
