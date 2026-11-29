/**
 * Impor anggota dari Excel/teks.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
function im() {
  modal(
    'Impor anggota',
    `<p class="mu" style="margin-bottom:8px">Tempel dari Excel atau ketik satu anggota per baris: <b>Nama, NIM, Jabatan, No. HP</b> (jabatan dan HP boleh dikosongkan). Nama dan NIM yang sudah ada dilewati.</p><textarea name="im" placeholder="Budi Santoso, 2201010&#10;Sari Dewi, 2201011, Sekretaris" style="${TA}"></textarea>`,
    (o) => {
      const L = val(o, 'im')
        .split(/\r?\n/)
        .map((l) => l.split(/\t|;|,/).map((z) => z.trim()))
        .filter((r) => r[0]);
      if (!L.length) {
        toast('Daftar masih kosong');
        return false;
      }
      if (/^nama/i.test(L[0][0])) L.shift();
      let ok = 0,
        sk = 0;
      L.forEach((r) => {
        const [n, i, j, h] = r;
        if (!n || !i || S.mem.some((z) => z.nim === i || z.nama.toLowerCase() === n.toLowerCase())) {
          sk++;
          return;
        }
        const id = 'm' + uid();
        S.mem.push({ id, nama: n, nim: i, jab: j || 'Anggota', hp: h || '' });
        S.iur[id] = Array(S.set.jml).fill(0);
        ok++;
      });
      if (!ok) {
        toast('Tidak ada yang ditambahkan (' + sk + ' dilewati: nama/NIM kosong atau sudah ada)');
        return false;
      }
      logA('Impor anggota: ' + ok + ' ditambahkan');
      save();
      toast(ok + ' anggota ditambahkan' + (sk ? ', ' + sk + ' dilewati' : ''));
      V.anggota();
    },
    'Impor',
  );
}

Object.assign(globalThis, { im });
export { im };
