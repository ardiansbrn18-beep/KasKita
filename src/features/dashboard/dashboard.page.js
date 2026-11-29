/**
 * Halaman Dashboard.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
V.dashboard = () => {
  if (S.db && !pers().includes(S.db)) S.db = '';
  const f = S.db ? (x) => x.tgl.slice(0, 7) === S.db : () => true,
    t = tot(f),
    m = BLN.map((_, k) =>
      tot((x) => +x.tgl.slice(5, 7) === k + 1 && x.tgl.startsWith('' + S.set.tahun)),
    ).slice(S.set.mulai, S.set.mulai + S.set.jml),
    mx = Math.max(1, ...m.flatMap((a) => [a.i, a.o]));
  const ck = KK.map((k) => [k, tot((x) => x.kat === k && f(x)).o])
      .filter((a) => a[1])
      .sort((a, b) => b[1] - a[1]),
    cm = Math.max(1, ...ck.map((a) => a[1]));
  const ak = S.mem.filter((m) => m.aktif !== false),
    paid = ak.reduce((t, m) => t + (S.iur[m.id] || []).slice(0, nd()).filter(Boolean).length, 0),
    all = ak.length * nd(),
    cs = [...Array(S.set.jml).keys()],
    pn = isB()
      ? ak
          .map((m) => {
            const a = S.iur[m.id] || [];
            return { m, a, u: cs.slice(0, nd()).filter((k) => !a[k]) };
          })
          .filter((z) => z.u.length)
          .sort((x, y) => y.u.length - x.u.length)
          .slice(0, 5)
      : [];
  $('#pg').innerHTML =
    `<div class="hero"><div><div class="hk">Organisasi</div><div class="ho">${esc(org().nama)}</div>${org().per ? `<div class="hp">Kepengurusan ${esc(org().per)}</div>` : ''}</div><div class="hb"><div class="av">${ini(org().bend)}</div><div><div class="hk">Bendahara</div><div class="hn">${esc(org().bend || '-')}</div><div class="hi">NIM ${esc(org().nim || '-')}</div></div></div></div>${S.set.info ? `<div class="card bn" style="border-color:var(--pr)"><span><b>Pengumuman</b><br>${esc(S.set.info).replace(/\n/g, '<br>')}</span></div>` : ''}${
      isB()
        ? (() => {
            const st = [
                [S.mem.length > 0, 'Tambah anggota', "go('anggota')"],
                [!!org().ketua, 'Isi nama Ketua', "go('pengaturan');S.ps='profil';V.pengaturan()"],
                [S.tx.length > 0, 'Catat transaksi pertama', 'fTx()'],
              ],
              dn = st.filter((z) => z[0]).length;
            return dn < st.length
              ? `<div class="card" style="margin-bottom:14px"><b>Langkah awal</b> <span class="mu">${dn} dari ${st.length} selesai</span><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${st.map((z) => `<button class="btn s ${z[0] ? '' : 'p'}" ${z[0] ? 'disabled' : ''} onclick="${z[2]}">${z[0] ? '✓ ' : ''}${z[1]}</button>`).join('')}</div></div>`
              : '';
          })()
        : ''
    }${
      isB()
        ? (() => {
            const lb = S.set.lastBackup,
              dy = lb ? Math.floor((Date.now() - new Date(lb)) / 864e5) : null;
            return dy === null || dy >= 14
              ? `<div class="card bn" style="border-color:var(--wa)"><span><b>${dy === null ? 'Data belum pernah dicadangkan.' : 'Terakhir dicadangkan ' + dy + ' hari lalu.'}</b> Data tersimpan di server (Supabase). Tetap buat cadangan berkala sebagai arsip pribadi.</span><button class="btn p" onclick="cad()">Cadangkan sekarang</button></div>`
              : '';
          })()
        : (() => {
            const m = S.mem.find((z) => z.id === S.me);
            if (!m || m.aktif === false) return '';
            const a = S.iur[m.id] || [],
              u = [...Array(S.set.jml).keys()].slice(0, nd()).filter((k) => !a[k]);
            return u.length
              ? `<div class="card bn" style="border-color:var(--wa)"><span><b>Iuran Anda: ${u.length} bulan belum tercatat</b> (${u.map(ml).join(', ')}) sebesar ${rp(u.length * S.set.nom)}. Hubungi Bendahara untuk pembayaran.</span></div>`
              : `<div class="card bn" style="border-color:var(--pr)"><span><b class="in">Iuran Anda lunas</b> sampai bulan ini. Terima kasih!</span></div>`;
          })()
    }${S.set.min && sal() < S.set.min ? `<div class="card" style="margin-bottom:16px;border-color:var(--wa);color:var(--wa)"><b>Saldo di bawah batas minimum</b> (${rp(S.set.min)}). Saldo saat ini ${rp(sal())}.</div>` : ''}<div class="bar" style="justify-content:flex-end;align-items:center;margin:0 0 12px">${S.db ? '<span class="mu">Grafik tetap menampilkan seluruh bulan.</span>' : ''}<label class="mu" style="display:flex;align-items:center;gap:8px">Tampilkan<select id="db" aria-label="Filter periode dashboard"><option value="">Seluruh periode</option>${po()}</select></label>${isB() ? '<button class="btn p" onclick="fTx()">Tambah transaksi</button>' : ''}</div><div class="grid g4"><div class="card kpi main"><div class="l">Saldo kas saat ini</div><div class="v">${rp(sal())}</div>${awl() ? `<div class="l">termasuk saldo awal ${rp(awl())}</div>` : ''}${S.rek.length > 1 ? `<div class="l" style="margin-top:4px">${S.rek.map((r) => esc(r.nama) + ' ' + rp(sr(r.id))).join(' · ')}</div>` : ''}</div><div class="card kpi"><div class="l">Total pemasukan${S.db ? ' · ' + pl(S.db) : ''}</div><div class="v in">${rp(t.i)}</div></div><div class="card kpi"><div class="l">Total pengeluaran${S.db ? ' · ' + pl(S.db) : ''}</div><div class="v out">${rp(t.o)}</div></div><div class="card kpi"><div class="l">Iuran terbayar</div><div class="v">${all ? Math.min(100, Math.round((paid / all) * 100)) : 0}%</div><div class="mu">${paid} dari ${all} iuran sampai bulan ini</div></div></div>
 <div class="grid g2" style="margin-top:16px"><div class="card"><div id="fc" class="fw"></div></div>
 <div class="card"><h3>Pengeluaran per kategori</h3>${ck.map((a) => `<div class="cat"><span>${a[0]}</span><div><i style="width:${(a[1] / cm) * 100}%"></i></div><b>${rp(a[1])}</b></div>`).join('') || '<div class="empty">Belum ada pengeluaran.</div>'}</div></div>
 <div class="grid ${isB() ? 'g2' : ''}" style="margin-top:16px"><div class="card"><h3>Transaksi terbaru</h3><div class="tw"><table><tbody>${S.tx
   .filter((x) => !x.void && f(x))
   .sort((a, b) => b.tgl.localeCompare(a.tgl))
   .slice(0, 6)
   .map(
     (x) =>
       `<tr><td>${fd(x.tgl)}</td><td>${esc(mk(x.ket))}</td><td><span class="tag">${x.kat}</span></td><td class="r ${x.j === 'masuk' ? 'in' : 'out'}"><b>${x.j === 'masuk' ? '+' : '−'}${rp(x.jml)}</b></td></tr>`,
   )
   .join(
     '',
   )}</tbody></table></div></div>${isB() ? `<div class="card"><h3>Perlu ditagih</h3>${pn.map((z) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(z.m.nama)}</b><div class="mu">${z.u.length} bulan · ${rp(z.u.length * S.set.nom)}</div></span>${z.m.hp ? `<a class="btn s" href="${wa(z.m, z.a, cs, nd())}" target="_blank" rel="noopener">Ingatkan</a>` : ''}</div>`).join('') || '<div class="empty">Semua iuran lunas.</div>'}${pn.length ? `<div class="act" style="margin-top:10px"><button class="btn s" onclick="go('iuran')">Lihat semua</button></div>` : ''}</div>` : ''}</div>`;
  $('#db').value = S.db || '';
  $('#db').onchange = (e) => {
    S.db = e.target.value;
    V.dashboard();
  };
  FM = m;
  flow(m);
};
