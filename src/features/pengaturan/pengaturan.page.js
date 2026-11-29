/**
 * Halaman Pengaturan (profil, iuran, kategori, pengumuman).
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
function ak() {
  const j = $('#kj').value,
    n = $('#kn').value.trim(),
    A = j === 'masuk' ? KM : KK;
  if (!n) {
    toast('Isi nama kategori');
    return;
  }
  if (A.some((k) => k.toLowerCase() === n.toLowerCase())) {
    toast('Kategori sudah ada');
    return;
  }
  A.push(n);
  logA('Menambah kategori ' + j + ': ' + n);
  save();
  V.pengaturan();
}

function hk(j, i) {
  const A = j === 'masuk' ? KM : KK,
    k = A[i];
  if (S.tx.some((x) => x.kat === k && !x.void)) {
    toast('Kategori masih dipakai transaksi, tidak bisa dihapus');
    return;
  }
  A.splice(i, 1);
  logA('Menghapus kategori: ' + k);
  save();
  V.pengaturan();
}

function so() {
  const g = (i) => $('#' + i).value.trim();
  if (!g('po_n')) {
    toast('Nama organisasi wajib diisi');
    return;
  }
  S.set.org = {
    ...org(),
    nama: g('po_n'),
    bend: g('po_b'),
    nim: g('po_i'),
    per: g('po_p'),
    ketua: g('po_k'),
  };
  logA('Memperbarui profil organisasi');
  save();
  toast('Profil disimpan');
  app();
}

V.pengaturan = () => {
  const P = S.set,
    d = isB() ? '' : 'disabled',
    SEC = [
      [
        'profil',
        'Profil organisasi',
        'Nama, Bendahara, periode kepengurusan, kode organisasi',
        IC('<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6M9 11h.01M15 11h.01"/>'),
      ],
      [
        'iuran',
        'Iuran, periode, dan saldo',
        'Nominal iuran, bulan mulai, jumlah bulan, batas saldo minimum',
        IC(
          '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
        ),
      ],
    ].concat(
      isB()
        ? [
            [
              'kategori',
              'Kategori transaksi',
              'Tambah atau hapus kategori pemasukan dan pengeluaran',
              IC(
                '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1"/>',
              ),
            ],
            [
              'info',
              'Pengumuman',
              'Pesan untuk anggota yang tampil di dashboard',
              IC('<path d="m3 11 18-6v14L3 13z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'),
            ],
            [
              'cadangan',
              'Cadangan data',
              'Buat cadangan, pulihkan, atau reset data',
              IC(
                '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
              ),
            ],
          ]
        : [],
    );
  const cur = SEC.find((a) => a[0] === S.ps),
    C = {
      profil: `<div class="card"><div class="fm"><label>Nama organisasi<input id="po_n" value="${esc(org().nama)}" ${d}></label><label>Kode organisasi (bagikan ke anggota)<input value="${esc(org().kode)}" readonly onfocus="this.select()"></label><label>Bendahara<input id="po_b" value="${esc(org().bend)}" ${d}></label><label>NIM Bendahara<input id="po_i" value="${esc(org().nim)}" ${d}></label><label>Ketua<input id="po_k" value="${esc(org().ketua || '')}" ${d}></label><label>Periode kepengurusan (contoh 2026/2027)<input id="po_p" value="${esc(org().per)}" ${d}></label>${isB() ? '<div class="act"><button class="btn p" onclick="so()">Simpan profil</button></div>' : ''}</div></div>`,
      iuran: `<div class="card"><div class="fm"><label>Nominal iuran per bulan (Rp)<input id="sn" type="number" min="0" value="${P.nom}" ${d}></label><label>Bulan mulai<select id="sm" ${d}>${BLN.map((n, i) => `<option value="${i}" ${i === P.mulai ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>Jumlah bulan (1 sampai 12)<input id="sj" type="number" min="1" max="12" value="${P.jml}" ${d}></label><label>Tahun<input id="st" type="number" min="2020" max="2100" value="${P.tahun}" ${d}></label><label>Batas saldo minimum (Rp). Dashboard memberi peringatan jika saldo di bawahnya<input id="sn2" type="number" min="0" value="${P.min || 0}" ${d}></label>${isB() ? '<p class="mu">Nominal baru berlaku untuk pembayaran berikutnya; transaksi yang sudah tercatat tidak berubah. Periode harus berada dalam satu tahun.</p><div class="act"><button class="btn p" onclick="sp()">Simpan pengaturan</button></div>' : '<p class="mu">Hanya Bendahara yang dapat mengubah pengaturan.</p>'}</div></div>`,
      kategori: `<div class="card">${[
        ['masuk', 'Pemasukan', KM],
        ['keluar', 'Pengeluaran', KK],
      ]
        .map(
          ([j, l, A]) =>
            `<p class="mu" style="margin:8px 0 6px">${l}</p><div class="bar" style="margin:0 0 6px">${A.map((k, i) => `<span class="tag">${esc(k)}${k === 'Iuran Anggota' || k === 'Kegiatan' ? '' : ` <a href="#" onclick="hk('${j}',${i});return false" aria-label="Hapus ${esc(k)}">×</a>`}</span>`).join('')}</div>`,
        )
        .join(
          '',
        )}<div class="bar" style="margin:12px 0 0"><select id="kj"><option value="masuk">Pemasukan</option><option value="keluar">Pengeluaran</option></select><input id="kn" placeholder="Nama kategori baru" maxlength="30"><button class="btn p" onclick="ak()">Tambah</button></div></div>`,
      info: `<div class="card"><div class="fm"><label>Isi pengumuman (kosongkan untuk menghapus)<textarea id="pi" maxlength="400" placeholder="Contoh: Iuran dikumpulkan paling lambat tanggal 10 setiap bulan." style="${TA};height:110px">${esc(P.info || '')}</textarea></label><div class="act"><button class="btn p" onclick="spi()">Simpan pengumuman</button></div></div></div>`,
      cadangan: `<div class="card"><p class="mu" style="margin-bottom:12px">Data tersimpan di browser ini. Buat cadangan sebelum ganti perangkat atau membersihkan browser.</p><div class="bar" style="margin:0"><button class="btn" onclick="cad()">Buat cadangan</button><button class="btn" onclick="pul()">Pulihkan</button><button class="btn d" onclick="rst()">Reset data</button></div></div>`,
    };
  $('#pg').innerHTML = cur
    ? `<div class="sw"><div class="sh"><button class="btn s" onclick="S.ps='';V.pengaturan()">${IC('<path d="M19 12H5M12 19l-7-7 7-7"/>')}Kembali</button><h2>${cur[1]}</h2></div>${C[cur[0]]}</div>`
    : `<div class="sw"><div class="grid sg">${SEC.map((a) => `<button class="card sm" onclick="S.ps='${a[0]}';V.pengaturan()"><span class="si">${a[3]}</span><span><b>${a[1]}</b><small>${a[2]}</small></span><span class="sa">${IC('<path d="m9 6 6 6-6 6"/>')}</span></button>`).join('')}</div></div>`;
};

function spi() {
  S.set.info = $('#pi').value.trim();
  logA(S.set.info ? 'Memperbarui pengumuman' : 'Menghapus pengumuman');
  save();
  toast('Pengumuman disimpan');
  V.pengaturan();
}

function sp() {
  const P = S.set,
    n = +$('#sn').value,
    m = +$('#sm').value,
    j = Math.min(12, Math.max(1, +$('#sj').value | 0)),
    t = +$('#st').value,
    aw = P.awal || 0,
    mn = +$('#sn2').value || 0;
  if (!(n >= 0) || !t) {
    toast('Isi nominal dan tahun dengan benar');
    return;
  }
  if (m + j > 12) {
    toast('Periode tidak boleh melewati Desember');
    return;
  }
  S.tx.forEach((x) => {
    if (x.ref && x.ref[0] === 'i') {
      const [, id, k] = x.ref.split(':'),
        nk = t === P.tahun ? P.mulai + +k - m : -1;
      x.ref = nk >= 0 && nk < j ? 'iur:' + id + ':' + nk : '';
    }
  });
  Object.keys(S.iur).forEach((id) => {
    const o = S.iur[id];
    S.iur[id] = Array.from({ length: j }, (_, k) => {
      const q = t === P.tahun ? m + k - P.mulai : -1;
      return q >= 0 && q < o.length ? o[q] : 0;
    });
  });
  S.set = { ...P, nom: n, mulai: m, jml: j, tahun: t, awal: aw, min: mn };
  logA(
    'Mengubah pengaturan: iuran ' +
      rp(n) +
      ', ' +
      BLN[m] +
      ' ' +
      t +
      ', ' +
      j +
      ' bulan, saldo awal ' +
      rp(aw),
  );
  save();
  toast('Pengaturan disimpan');
  V.pengaturan();
}

Object.assign(globalThis, { ak, hk, so, spi, sp });
export { ak, hk, so, spi, sp };
