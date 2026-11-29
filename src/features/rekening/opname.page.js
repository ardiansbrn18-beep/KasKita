/**
 * Halaman Opname Kas.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
V.opname = () => {
  const L = [...S.opn].sort((a, b) => b.tgl.localeCompare(a.tgl) || b.id.localeCompare(a.id)),
    l = lo();
  $('#pg').innerHTML =
    `<div class="grid g4" style="margin-bottom:16px"><div class="card kpi"><div class="l">Saldo menurut sistem</div><div class="v">${rp(sal())}</div></div><div class="card kpi"><div class="l">Opname terakhir</div><div class="v">${l ? fd(l.tgl) : 'Belum ada'}</div></div><div class="card kpi"><div class="l">Selisih terakhir</div><div class="v ${l && l.sel ? 'out' : ''}">${l ? rp(l.sel) : '-'}</div></div></div>${isB() ? '<div class="bar"><button class="btn p" onclick="fO()">Catat opname</button></div>' : ''}<div class="card"><div class="tw"><table><thead><tr><th>Tanggal</th><th>Rekening</th><th>Dicatat oleh</th><th class="r">Saldo sistem</th><th class="r">Saldo fisik</th><th class="r">Selisih</th><th>Status</th><th>Catatan</th></tr></thead><tbody>${L.map((x) => `<tr><td class="nw">${fd(x.tgl)}</td><td>${esc((S.rek.find((r) => r.id === x.rek) || {}).nama || 'Semua')}</td><td>${esc(x.by)}</td><td class="r">${rp(x.sistem)}</td><td class="r">${rp(x.fisik)}</td><td class="r ${x.sel ? 'out' : 'in'}"><b>${rp(x.sel)}</b></td><td><span class="tag ${x.sel ? 'o' : 'i'}">${x.sel ? 'Selisih' : 'Cocok'}</span></td><td>${esc(x.cat || '-')}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">Belum ada opname. Hitung uang kas fisik lalu klik Catat opname untuk mencocokkannya dengan sistem.</td></tr>'}</tbody></table></div></div>`;
};

function fO() {
  modal(
    'Catat opname kas',
    `<p class="mu" style="margin-bottom:10px">Hitung uang kas yang benar-benar ada, lalu masukkan jumlahnya. Catatan opname tidak dapat diubah atau dihapus.</p><label>Tanggal<input name="tgl" type="date" value="${hari()}"></label><label>Rekening<select name="rk">${S.rek.map((r) => `<option value="${r.id}">${esc(r.nama)}</option>`).join('')}</select></label><label>Saldo fisik (Rp)<input name="fs" type="number" min="0"></label><label>Catatan<input name="ct" placeholder="Misal: dihitung bersama pengurus"></label>`,
    (o) => {
      const d = { tgl: val(o, 'tgl'), rek: val(o, 'rk'), fisik: +val(o, 'fs'), cat: val(o, 'ct') };
      if (!d.tgl || d.tgl > hari() || val(o, 'fs') === '' || !(d.fisik >= 0)) {
        toast('Isi tanggal (tidak di masa depan) dan saldo fisik');
        return false;
      }
      const sis = sr(d.rek, d.tgl);
      S.opn.push({ id: uid(), ...d, sistem: sis, sel: d.fisik - sis, by: who() });
      logA('Opname kas ' + fd(d.tgl) + ': fisik ' + rp(d.fisik) + ', selisih ' + rp(d.fisik - sis));
      save();
      toast('Opname tersimpan');
      V.opname();
    },
    'Simpan opname',
  );
}

Object.assign(globalThis, { fO });
export { fO };
