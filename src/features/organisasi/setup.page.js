/**
 * Halaman buat organisasi pertama kali.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
function setup() {
  const a = { nama: (S.user && S.user.nama) || '' };
  $('#root').innerHTML =
    `<div class="login" style="grid-template-columns:1fr"><div class="lf"><div class="box" style="max-width:420px"><div class="brand" style="color:var(--tx);padding:0 0 14px"><div class="logo">K</div>KasKita</div><h3>Buat organisasi</h3><p class="mu" style="margin-bottom:14px">Satu langkah lagi sebelum masuk ke dashboard.</p><div class="fm"><label>Nama organisasi<input id="s_o"></label><label>Nama Bendahara<input id="s_b" value="${esc(a.nama || '')}"></label><label>NIM Bendahara<input id="s_i"></label><label>Periode kepengurusan (contoh 2026/2027)<input id="s_p"></label><label>Iuran per bulan (Rp)<input id="s_n" type="number" min="0" value="20000"></label><label style="display:flex;gap:8px;align-items:center"><input id="s_d" type="checkbox" style="width:auto;margin:0">Isi dengan data contoh (untuk demo)</label><button class="btn p" style="width:100%" onclick="mkOrg()">Buat organisasi</button><button class="btn" style="width:100%;margin-top:8px" onclick="logout()">Keluar</button></div></div></div></div>`;
}

async function mkOrg() {
  const o = gv('s_o'),
    n = +$('#s_n').value;
  if (!o || !gv('s_b') || !gv('s_i')) {
    toast('Isi nama organisasi, nama Bendahara, dan NIM');
    return;
  }
  if (!(n >= 0)) {
    toast('Nominal iuran tidak valid');
    return;
  }
  S.set.nom = n;
  S.set.org = {
    nama: o,
    ketua: '',
    bend: gv('s_b'),
    nim: gv('s_i'),
    per: gv('s_p'),
    kode: (Math.random().toString(36) + '000000').slice(2, 8).toUpperCase(),
  };
  if ($('#s_d').checked) seedD();
  logA('Membuat organisasi: ' + o);
  try {
    await createOrg();
  } catch (e) {
    toast('Gagal membuat organisasi: ' + friendlyError(e));
    return;
  }
  S.view = 'dashboard';
  app();
}

Object.assign(globalThis, { setup, mkOrg });
export { setup, mkOrg };
