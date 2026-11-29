/**
 * Halaman Anggaran Kegiatan.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
V.anggaran = () => {
  $('#pg').innerHTML =
    `${isB() ? '<div class="bar"><button class="btn p" onclick="fP()">Tambah kegiatan</button></div>' : ''}<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${
      S.pro
        .map((p) => {
          const r = tot((x) => x.pro === p.id).o,
            pc = (r / p.pagu) * 100;
          return `<div class="card"><h3>${esc(p.nama)}</h3><div style="height:10px;background:var(--hv);border-radius:9px;margin-bottom:12px"><i style="display:block;height:10px;border-radius:9px;width:${Math.min(100, pc)}%;background:${pc > 100 ? 'var(--out)' : pc > 80 ? 'var(--wa)' : 'var(--pr)'}"></i></div><p>Terpakai <b>${rp(r)}</b> dari ${rp(p.pagu)} (${Math.round(pc)}%)</p><p class="${p.pagu - r < 0 ? 'out' : 'mu'}">Sisa ${rp(p.pagu - r)}</p>${isB() ? `<div class="act"><button class="btn s" onclick="fP('${p.id}')">Ubah</button></div>` : ''}</div>`;
        })
        .join('') || '<div class="card empty">Belum ada kegiatan.</div>'
    }</div>`;
};

function fP(id) {
  const p = S.pro.find((a) => a.id === id) || { nama: '', pagu: '' };
  modal(
    id ? 'Ubah kegiatan' : 'Tambah kegiatan',
    `<label>Nama kegiatan<input name="n" value="${esc(p.nama)}"></label><label>Anggaran (Rp)<input name="g" type="number" min="1" value="${p.pagu}"></label>`,
    (o) => {
      const d = { nama: val(o, 'n'), pagu: +val(o, 'g') };
      if (!d.nama || !(d.pagu > 0)) {
        toast('Isi nama dan anggaran');
        return false;
      }
      if (id) Object.assign(p, d);
      else S.pro.push({ id: 'p' + uid(), ...d });
      logA('Menyimpan kegiatan: ' + d.nama);
      save();
      V.anggaran();
    },
  );
}

Object.assign(globalThis, { fP });
export { fP };
