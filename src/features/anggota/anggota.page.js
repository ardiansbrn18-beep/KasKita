/**
 * Halaman Data Anggota.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
V.anggota = () => {
  $('#pg').innerHTML =
    `${isB() ? `<div class="card" style="margin-bottom:14px">Kode organisasi: <b style="font-size:18px;letter-spacing:2px">${esc(org().kode)}</b><div class="mu">Bagikan ke anggota. Mereka masuk dengan kode, nama, dan NIM sesuai daftar di bawah.</div></div>` : ''}<div class="bar"><input id="sq" placeholder="Cari nama atau NIM" value="${esc(S.sq || '')}" oninput="sq(this.value)">${isB() ? '<button class="btn" onclick="im()">Impor daftar</button><button class="btn p" onclick="fM()">Tambah anggota</button>' : ''}</div><div class="card"><div class="tw"><table><thead><tr><th>Nama</th><th>NIM</th><th>Jabatan</th>${isB() ? '<th>No. HP</th><th></th>' : ''}</tr></thead><tbody>${
      fl(S.mem)
        .map(
          (m) =>
            `<tr><td><b>${esc(m.nama)}</b>${m.aktif === false ? ' <span class="tag">Nonaktif</span>' : ''}</td><td>${esc(m.nim)}</td><td><span class="tag">${esc(m.jab)}</span></td>${isB() ? `<td>${esc(m.hp || '-')}</td>` : ''}${isB() ? `<td class="r"><button class="btn s" onclick="fM('${m.id}')">Ubah</button> <button class="btn s d" onclick="dm('${m.id}')">Hapus</button></td>` : ''}</tr>`,
        )
        .join('') || '<tr><td class="empty">Belum ada anggota.</td></tr>'
    }</tbody></table></div></div>`;
};

function fM(id) {
  const m = S.mem.find((a) => a.id === id) || { nama: '', nim: '', jab: 'Anggota' };
  modal(
    id ? 'Ubah anggota' : 'Tambah anggota',
    `<label>Nama lengkap<input name="n" value="${esc(m.nama)}"></label><label>NIM<input name="i" value="${esc(m.nim)}"></label><label>Jabatan<input name="j" value="${esc(m.jab)}"></label><label>Nomor HP atau WhatsApp<input name="hp" type="tel" placeholder="08123456789" value="${esc(m.hp || '')}"></label><label>Status<select name="st"><option value="1" ${m.aktif !== false ? 'selected' : ''}>Aktif</option><option value="0" ${m.aktif === false ? 'selected' : ''}>Nonaktif (sudah keluar)</option></select></label>`,
    (o) => {
      const d = {
        nama: val(o, 'n'),
        nim: val(o, 'i'),
        jab: val(o, 'j') || 'Anggota',
        hp: val(o, 'hp'),
        aktif: val(o, 'st') !== '0',
      };
      if (!d.nama || !d.nim) {
        toast('Nama dan NIM wajib diisi');
        return false;
      }
      if (!/^[0-9][0-9.-]{3,19}$/.test(d.nim)) {
        toast('NIM hanya boleh angka (4–20 karakter)');
        return false;
      }
      if (S.mem.some((z) => z.nama.toLowerCase() === d.nama.toLowerCase() && z.id !== id)) {
        toast('Nama sudah terdaftar, tidak boleh dobel');
        return false;
      }
      if (S.mem.some((z) => z.nim === d.nim && z.id !== id)) {
        toast('NIM sudah terdaftar');
        return false;
      }
      if (d.hp && !/^(\+?62|0)8\d{7,12}$/.test(d.hp.replace(/[\s-]/g, ''))) {
        toast('Format nomor HP tidak valid (contoh 08123456789)');
        return false;
      }
      if (id) {
        Object.assign(m, d);
        logA('Mengubah anggota: ' + d.nama);
      } else {
        d.id = 'm' + uid();
        S.mem.push(d);
        S.iur[d.id] = Array(S.set.jml).fill(0);
        logA('Menambah anggota: ' + d.nama);
      }
      save();
      toast('Anggota disimpan');
      V.anggota();
    },
  );
}

function dm(id) {
  const m = S.mem.find((a) => a.id === id);
  if ((S.iur[id] || []).some(Boolean) || S.tx.some((x) => x.ref && x.ref.startsWith('iur:' + id + ':'))) {
    toast('Anggota punya riwayat iuran, tidak bisa dihapus');
    return;
  }
  sure('Hapus anggota ' + esc(m.nama) + '? Riwayat transaksi iuran tetap tersimpan.', () => {
    S.mem = S.mem.filter((a) => a.id !== id);
    delete S.iur[id];
    logA('Menghapus anggota: ' + m.nama);
    save();
    V.anggota();
  });
}

Object.assign(globalThis, { fM, dm });
export { fM, dm };
