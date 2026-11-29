/**
 * Form transaksi, bukti, pembatalan.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
function img(f, cb) {
  const r = new FileReader();
  r.onload = () => {
    const i = new Image();
    i.onload = () => {
      const k = Math.min(1, 700 / i.width),
        c = document.createElement('canvas');
      c.width = i.width * k;
      c.height = i.height * k;
      c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', 0.6));
    };
    i.src = r.result;
  };
  r.readAsDataURL(f);
}

function fTx(id, cp) {
  const x = S.tx.find((a) => a.id === (id || cp)) || {
    tgl: hari(),
    j: 'masuk',
    kat: 'Donasi',
    ket: '',
    jml: '',
    pro: '',
  };
  modal(
    id ? 'Ubah transaksi' : cp ? 'Salin transaksi' : 'Tambah transaksi',
    `<label>Tanggal<input name="tgl" type="date" value="${cp ? hari() : x.tgl}"></label><label>Jenis<select name="j" onchange="this.closest('.fm').querySelector('[name=kat]').innerHTML=(this.value==='masuk'?KM:KK).map(k=>'<option>'+k+'</option>').join('')">${['masuk', 'keluar'].map((v) => `<option value="${v}" ${v === x.j ? 'selected' : ''}>${v === 'masuk' ? 'Pemasukan' : 'Pengeluaran'}</option>`).join('')}</select></label><label>Kategori<select name="kat">${opt(x.j === 'masuk' ? KM : KK, x.kat)}</select></label><label>Keterangan<input name="ket" value="${esc(x.ket)}"></label><label>Jumlah (Rp)<input name="jml" inputmode="numeric" autocomplete="off" placeholder="0" value="${x.jml ? (+x.jml).toLocaleString('id-ID') : ''}" oninput="this.value=this.value.replace(/\\D/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.')"></label><label>Rekening<select name="rk">${S.rek.map((r) => `<option value="${r.id}" ${r.id === (x.rek || S.rek[0].id) ? 'selected' : ''}>${esc(r.nama)}</option>`).join('')}</select></label><label>Kegiatan (untuk pengeluaran)<select name="pro"><option value="">Tanpa kegiatan</option>${S.pro.map((p) => `<option value="${p.id}" ${p.id === x.pro ? 'selected' : ''}>${esc(p.nama)}</option>`).join('')}</select></label><label>Bukti atau nota (foto)<input name="bk" type="file" accept="image/*"></label>`,
    (o) => {
      const d = {
        tgl: val(o, 'tgl'),
        j: val(o, 'j'),
        kat: val(o, 'kat'),
        ket: val(o, 'ket'),
        jml: +String(val(o, 'jml')).replace(/\D/g, ''),
        pro: val(o, 'pro'),
        rek: val(o, 'rk'),
      };
      if (!d.tgl || !d.ket || !(d.jml > 0)) {
        toast('Lengkapi tanggal, keterangan, dan jumlah');
        return false;
      }
      if (d.jml > 9999999999) {
        toast('Jumlah maksimal Rp 9.999.999.999');
        return false;
      }
      if (d.tgl > hari()) {
        toast('Tanggal tidak boleh di masa depan');
        return false;
      }
      if (d.j === 'masuk') d.pro = '';
      const ns =
        sal() - (id && !x.void ? (x.j === 'masuk' ? x.jml : -x.jml) : 0) + (d.j === 'masuk' ? d.jml : -d.jml);
      if (ns < 0) {
        toast('Saldo kas akan minus (' + rp(ns) + '). Periksa jumlah atau jenis transaksi.');
        return false;
      }
      const ef = id && !x.void ? (x.j === 'masuk' ? x.jml : -x.jml) : 0,
        orr = id ? rk(x) : d.rek;
      if (id && !x.void && orr !== d.rek && sr(orr) - ef < 0) {
        toast('Saldo rekening asal akan minus');
        return false;
      }
      const rs = sr(d.rek) - (orr === d.rek ? ef : 0) + (d.j === 'masuk' ? d.jml : -d.jml);
      if (rs < 0) {
        toast('Saldo rekening akan minus (' + rp(rs) + ')');
        return false;
      }
      const fin = (b) => {
        if (b) {
          d.bukti = b;
          d.ver = 0;
        }
        if (id) {
          Object.assign(x, d);
          logA('Mengubah transaksi: ' + d.ket);
        } else {
          S.tx.push({ id: uid(), ref: '', ...d });
          logA('Menambah transaksi: ' + d.ket + ' (' + rp(d.jml) + ')');
        }
        save();
        toast('Transaksi disimpan');
        if ($('#tl')) dTx();
        else V[S.view]();
      };
      const f = o.querySelector('[name=bk]').files[0];
      f ? img(f, fin) : fin();
    },
  );
}

function bk(id) {
  const x = S.tx.find((a) => a.id === id);
  modal(
    'Bukti transaksi',
    `<img src="${x.bukti}" alt="Bukti transaksi" style="width:100%;border-radius:8px"><p class="mu" style="margin-top:8px">${esc(x.ket)} · ${rp(x.jml)}</p>`,
    () => {},
    'Tutup',
  );
}

function dl(id) {
  const x = S.tx.find((a) => a.id === id);
  modal(
    'Batalkan transaksi',
    `<p style="margin-bottom:10px">${esc(x.ket)} · ${rp(x.jml)}</p><label>Alasan pembatalan<input name="al"></label>`,
    (o) => {
      const a = val(o, 'al');
      if (!a) {
        toast('Alasan wajib diisi');
        return false;
      }
      if (x.j === 'masuk' && sr(rk(x)) - x.jml < 0) {
        toast('Tidak bisa dibatalkan: saldo rekening akan minus');
        return false;
      }
      x.void = a;
      if (x.ref && x.ref[0] === 'a') {
        const q = S.aju.find((z) => z.id === x.ref.slice(4));
        if (q) q.st = 'batal';
      }
      logA('Membatalkan transaksi: ' + x.ket + ' – ' + a);
      save();
      dTx();
    },
    'Batalkan transaksi',
  );
}

Object.assign(globalThis, { img, fTx, bk, dl });
export { img, fTx, bk, dl };
