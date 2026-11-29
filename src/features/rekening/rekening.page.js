/**
 * Halaman Rekening Kas + transfer antar rekening.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
V.rekening = () => {
  const L = [...S.trf].sort((a, b) => b.tgl.localeCompare(a.tgl) || b.id.localeCompare(a.id)),
    nm = (id) => esc((S.rek.find((r) => r.id === id) || {}).nama || '-');
  $('#pg').innerHTML =
    `${isB() ? '<div class="bar"><button class="btn p" onclick="fR()">Tambah rekening</button><button class="btn" onclick="fT()">Transfer antar rekening</button></div>' : ''}<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr));margin-bottom:16px">${S.rek.map((r) => `<div class="card kpi"><div class="l">${esc(r.nama)} <span class="tag">${esc(r.tipe)}</span></div><div class="v">${rp(sr(r.id))}</div>${isB() ? `<div class="act" style="margin-top:8px"><button class="btn s" onclick="fR('${r.id}')">Ubah</button>${r.id !== S.rek[0].id ? ` <button class="btn s d" onclick="hr('${r.id}')">Hapus</button>` : ''}</div>` : ''}</div>`).join('')}</div><div class="card"><h3>Riwayat transfer</h3><div class="tw"><table><thead><tr><th>Tanggal</th><th>Dari</th><th>Ke</th><th class="r">Jumlah</th><th>Catatan</th>${isB() ? '<th></th>' : ''}</tr></thead><tbody>${L.map((t) => `<tr style="${t.void ? 'opacity:.55' : ''}"><td class="nw">${fd(t.tgl)}</td><td>${nm(t.dari)}</td><td>${nm(t.ke)}</td><td class="r"><b>${rp(t.jml)}</b></td><td>${esc(t.cat || '-')}${t.void ? '<br><small>Dibatalkan: ' + esc(t.void) + '</small>' : ''}</td>${isB() ? `<td class="r">${t.void ? '<span class="mu">dibatalkan</span>' : `<button class="btn s d" onclick="bf('${t.id}')">Batalkan</button>`}</td>` : ''}</tr>`).join('') || '<tr><td colspan="6" class="empty">Belum ada transfer antar rekening.</td></tr>'}</tbody></table></div></div>`;
};

function fR(id) {
  const r = S.rek.find((a) => a.id === id) || { nama: '', tipe: 'Bank', awal: 0 },
    pk = id && (S.tx.some((x) => rk(x) === id) || S.trf.some((t) => t.dari === id || t.ke === id));
  modal(
    id ? 'Ubah rekening' : 'Tambah rekening',
    `<label>Nama rekening<input name="n" value="${esc(r.nama)}" placeholder="Misal: Bank BSI atau DANA"></label><label>Jenis<select name="t">${opt(['Tunai', 'Bank', 'E-wallet'], r.tipe)}</select></label><label>Saldo awal (Rp)<input name="a" type="number" min="0" value="${r.awal || 0}" ${pk ? 'disabled' : ''}></label>${pk ? '<p class="mu">Saldo awal terkunci karena rekening sudah dipakai transaksi.</p>' : ''}`,
    (o) => {
      const n = val(o, 'n');
      if (!n) {
        toast('Nama rekening wajib diisi');
        return false;
      }
      if (S.rek.some((z) => z.nama.toLowerCase() === n.toLowerCase() && z.id !== id)) {
        toast('Nama rekening sudah ada');
        return false;
      }
      const d = { nama: n, tipe: val(o, 't'), awal: pk ? r.awal : Math.max(0, +val(o, 'a') || 0) };
      if (id) Object.assign(r, d);
      else S.rek.push({ id: 'r' + uid(), ...d });
      logA('Menyimpan rekening: ' + n);
      save();
      toast('Rekening disimpan');
      V.rekening();
    },
  );
}

function hr(id) {
  const r = S.rek.find((a) => a.id === id);
  if (S.tx.some((x) => rk(x) === id) || S.trf.some((t) => t.dari === id || t.ke === id) || sr(id) !== 0) {
    toast('Rekening sudah dipakai atau masih bersaldo, tidak bisa dihapus');
    return;
  }
  sure('Hapus rekening ' + esc(r.nama) + '?', () => {
    S.rek = S.rek.filter((a) => a.id !== id);
    logA('Menghapus rekening: ' + r.nama);
    save();
    V.rekening();
  });
}

function fT() {
  if (S.rek.length < 2) {
    toast('Tambah minimal dua rekening untuk transfer');
    return;
  }
  const op = (sel) =>
    S.rek
      .map(
        (r, i) =>
          `<option value="${r.id}" ${i === sel ? 'selected' : ''}>${esc(r.nama)} (${rp(sr(r.id))})</option>`,
      )
      .join('');
  modal(
    'Transfer antar rekening',
    `<label>Tanggal<input name="tgl" type="date" value="${hari()}"></label><label>Dari<select name="d">${op(0)}</select></label><label>Ke<select name="k">${op(1)}</select></label><label>Jumlah (Rp)<input name="j" type="number" min="1"></label><label>Catatan<input name="c" placeholder="Misal: setor kas tunai ke bank"></label>`,
    (o) => {
      const t = {
        id: uid(),
        tgl: val(o, 'tgl'),
        dari: val(o, 'd'),
        ke: val(o, 'k'),
        jml: +val(o, 'j'),
        cat: val(o, 'c'),
      };
      if (!t.tgl || t.tgl > hari() || !(t.jml > 0)) {
        toast('Isi tanggal (tidak di masa depan) dan jumlah');
        return false;
      }
      if (t.dari === t.ke) {
        toast('Rekening asal dan tujuan harus berbeda');
        return false;
      }
      const sd = Math.min(sr(t.dari), sr(t.dari, t.tgl));
      if (t.jml > sd) {
        toast('Saldo rekening asal tidak cukup (' + rp(sd) + ')');
        return false;
      }
      S.trf.push(t);
      logA(
        'Transfer ' +
          rp(t.jml) +
          ' dari ' +
          S.rek.find((r) => r.id === t.dari).nama +
          ' ke ' +
          S.rek.find((r) => r.id === t.ke).nama,
      );
      save();
      toast('Transfer tercatat');
      V.rekening();
    },
    'Catat transfer',
  );
}

function bf(id) {
  const t = S.trf.find((a) => a.id === id);
  modal(
    'Batalkan transfer',
    `<p style="margin-bottom:10px">${rp(t.jml)} · ${fd(t.tgl)}</p><label>Alasan pembatalan<input name="al"></label>`,
    (o) => {
      const a = val(o, 'al');
      if (!a) {
        toast('Alasan wajib diisi');
        return false;
      }
      if (sr(t.ke) - t.jml < 0) {
        toast('Tidak bisa dibatalkan: saldo rekening tujuan akan minus');
        return false;
      }
      t.void = a;
      logA('Membatalkan transfer ' + rp(t.jml) + ' – ' + a);
      save();
      V.rekening();
    },
    'Batalkan transfer',
  );
}

Object.assign(globalThis, { fR, hr, fT, bf });
export { fR, hr, fT, bf };
