/**
 * Logika domain: saldo, total, periode iuran, log aktivitas, profil organisasi.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
const T = (tgl, j, kat, ket, jml, ref) => ({ id: uid(), tgl, j, kat, ket, jml, ref: ref || '' });

const isB = () => S.role === 'bendahara',
  who = () =>
    isB()
      ? 'Bendahara'
      : 'Anggota' + (S.me ? ' ' + (S.mem.find((m) => m.id === S.me) || { nama: '' }).nama : '');

const logA = (a) => {
  S.log.unshift({ t: new Date().toISOString(), u: who(), a });
  S.log = S.log.slice(0, 100);
  save();
};

const tot = (f = () => 1) => {
  let i = 0,
    o = 0;
  S.tx.filter((x) => !x.void && f(x)).forEach((t) => (t.j === 'masuk' ? (i += t.jml) : (o += t.jml)));
  return { i, o, s: i - o };
};

const pers = () => [...new Set(S.tx.map((x) => x.tgl.slice(0, 7)))].sort().reverse(),
  pl = (p) => BLN[+p.slice(5) - 1] + ' ' + p.slice(0, 4),
  po = () =>
    pers()
      .map((p) => `<option value="${p}">${pl(p)}</option>`)
      .join(''),
  awl = () => S.rek.reduce((t, r) => t + (r.awal || 0), 0),
  sal = () => awl() + tot().s,
  rk = (x) => x.rek || S.rek[0].id,
  sr = (id, tg) => {
    const r = S.rek.find((z) => z.id === id);
    let v = r ? r.awal || 0 : 0;
    S.tx.forEach((x) => {
      if (!x.void && rk(x) === id && (!tg || x.tgl <= tg)) v += x.j === 'masuk' ? x.jml : -x.jml;
    });
    S.trf.forEach((t) => {
      if (!t.void && (!tg || t.tgl <= tg)) {
        if (t.ke === id) v += t.jml;
        if (t.dari === id) v -= t.jml;
      }
    });
    return v;
  },
  fl = (a) => {
    const q = (S.sq || '').toLowerCase();
    return q ? a.filter((m) => (m.nama + m.nim).toLowerCase().includes(q)) : a;
  };

const nd = () => {
    const d = new Date(),
      P = S.set;
    return Math.max(0, Math.min(P.jml, (d.getFullYear() - P.tahun) * 12 + d.getMonth() - P.mulai + 1));
  },
  mi = (k) => S.set.mulai + k,
  ml = (k) => BLN[mi(k)];

const hari = () => {
    const d = new Date();
    return (
      d.getFullYear() +
      '-' +
      String(d.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(d.getDate()).padStart(2, '0')
    );
  },
  org = () =>
    Object.assign({ nama: 'Organisasi Mahasiswa', ketua: '', bend: '', nim: '', per: '' }, S.set.org),
  lo = () => [...S.opn].sort((a, b) => b.tgl.localeCompare(a.tgl) || b.id.localeCompare(a.id))[0],
  mk = (t) => (S.role === 'tamu' ? t.split(' – ')[0].replace(/ \(pengajuan .*\)$/, '') : t);

Object.assign(globalThis, {
  T,
  isB,
  who,
  logA,
  tot,
  pers,
  pl,
  po,
  awl,
  sal,
  rk,
  sr,
  fl,
  nd,
  mi,
  ml,
  hari,
  org,
  lo,
  mk,
});
export { T, isB, who, logA, tot, pers, pl, po, awl, sal, rk, sr, fl, nd, mi, ml, hari, org, lo, mk };
