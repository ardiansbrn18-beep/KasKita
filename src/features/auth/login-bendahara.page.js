import { signIn, signUp, sendResetLink, setNewPassword } from './auth.service.js';
import { memberSignIn } from './member.service.js';

const EYE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const input = (id, label, type = 'text', attrs = '') =>
  `<div class="lg-f"><label for="${id}">${label}</label><input id="${id}" type="${type}" ${attrs}></div>`;

const pass = (id, label, auto, ph = '') =>
  `<div class="lg-f"><label for="${id}">${label}</label><div class="lg-pw"><input id="${id}" type="password" autocomplete="${auto}" placeholder="${ph}"><button type="button" class="lg-eye" onclick="lgEye(this)" aria-label="Tampilkan password">${EYE}</button></div></div>`;

const CHECK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

const POINTS = [
  ['Catat kas masuk dan keluar', 'Lengkap dengan kwitansi yang siap dicetak.'],
  ['Pantau iuran anggota', 'Lihat siapa yang sudah bayar, kirim pengingat lewat WhatsApp.'],
  ['Laporan yang bisa diperiksa', 'Ekspor ke Excel, dan setiap perubahan tercatat di riwayat.'],
];

const ROWS = [
  ['Iuran bulan November', '+ Rp 850.000', 'in'],
  ['Konsumsi rapat pengurus', '− Rp 180.000', 'out'],
  ['Iuran Rizky Pratama', '+ Rp 50.000', 'in'],
];

const LEFT = `<div class="lg-left">
<div class="lg-brand"><span class="lg-logo">K</span>KasKita</div>
<div class="lg-copy">
  <h2>Kas organisasi yang rapi dan mudah dipantau.</h2>
  <p>Bendahara mencatat, anggota memantau. Setiap rupiah punya riwayat dan bisa diperiksa kapan saja.</p>
  <ul class="lg-points">${POINTS.map(([t, d]) => `<li><i>${CHECK}</i><div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul>
</div>
<div class="lg-demo" aria-hidden="true">
  <div class="lg-demo-top"><span>Saldo kas</span><em>Contoh tampilan</em></div>
  <div class="lg-bal"><small>Rp</small>12.450.000</div>
  <ul class="lg-rows">${ROWS.map(([n, v, k]) => `<li><span>${n}</span><b class="${k}">${v}</b></li>`).join('')}</ul>
</div>
</div>`;

const RIGHT = (view) => `<div class="lg-right"><div class="lg-card" data-view="${view}">
<div class="lg-seg" role="tablist" aria-label="Jenis akun"><i class="lg-pill"></i>
  <button type="button" role="tab" class="t-b" onclick="lgView('masuk')">Bendahara</button>
  <button type="button" role="tab" class="t-a" onclick="lgView('ang')">Anggota</button>
</div>
<div class="lg-stack">

<section class="lg-panel p-masuk">
  <h1>Selamat datang kembali</h1>
  <p class="lg-sub">Masuk untuk mengelola kas organisasi Anda.</p>
  <form onsubmit="loginB();return false" novalidate>
    ${input('l_e', 'Email', 'email', 'autocomplete="username" placeholder="nama@email.com"')}
    ${pass('l_p', 'Password', 'current-password', '••••••••')}
    <div class="lg-row"><button type="button" class="lg-link" onclick="lgView('lupa')">Lupa password?</button></div>
    <button class="lg-btn" type="submit">Masuk sebagai Bendahara</button>
  </form>
  <p class="lg-switch">Belum punya akun? <button type="button" class="lg-link" onclick="lgView('daftar')">Daftar sebagai Bendahara</button></p>
</section>

<section class="lg-panel p-daftar">
  <h1>Buat akun Bendahara</h1>
  <p class="lg-sub">Daftar sekali, lalu kelola kas organisasi Anda.</p>
  <form onsubmit="regB();return false" novalidate>
    ${input('r_n', 'Nama lengkap', 'text', 'autocomplete="name" placeholder="Nama Anda"')}
    ${input('r_e', 'Email', 'email', 'autocomplete="email" placeholder="nama@email.com"')}
    ${pass('r_p', 'Password (minimal 6 karakter)', 'new-password')}
    <button class="lg-btn" type="submit">Buat akun</button>
  </form>
  <p class="lg-note">Setelah mendaftar, Anda perlu masuk dulu dengan akun yang baru dibuat.</p>
  <p class="lg-switch">Sudah punya akun? <button type="button" class="lg-link" onclick="lgView('masuk')">Masuk</button></p>
</section>

<section class="lg-panel p-ang">
  <h1>Masuk sebagai Anggota</h1>
  <p class="lg-sub">Pantau kas dan status iuran Anda secara transparan.</p>
  <form onsubmit="loginM();return false" novalidate>
    ${input('m_k', 'Kode organisasi', 'text', 'autocomplete=\"off\" autocapitalize=\"characters\" placeholder=\"Contoh: AB12CD\"')}
    ${input('m_i', 'NIM', 'text', 'autocomplete=\"off\" inputmode=\"numeric\"')}
    ${input('m_n', 'Nama lengkap', 'text', 'autocomplete=\"name\" placeholder=\"Sesuai daftar anggota\"')}
    <button class="lg-btn" type="submit">Masuk sebagai Anggota</button>
  </form>
  <p class="lg-note">Tanpa password. Minta kode organisasi ke Bendahara. Akses hanya untuk melihat.</p>
</section>

<section class="lg-panel p-lupa">
  <button type="button" class="lg-link lg-back" onclick="lgView('masuk')">← Kembali ke login</button>
  <h1>Lupa password?</h1>
  <p class="lg-sub">Masukkan email akun Bendahara. Kami kirim link untuk membuat password baru.</p>
  <form onsubmit="forgotB();return false" novalidate>
    ${input('f_e', 'Email', 'email', 'autocomplete="username" placeholder="nama@email.com"')}
    <button class="lg-btn" type="submit">Kirim link reset</button>
  </form>
</section>

<section class="lg-panel p-reset">
  <h1>Buat password baru</h1>
  <p class="lg-sub">Pilih password baru untuk akun Anda.</p>
  <form onsubmit="resetB();return false" novalidate>
    ${pass('n_p', 'Password baru (minimal 6 karakter)', 'new-password')}
    ${pass('n_p2', 'Ulangi password baru', 'new-password')}
    <button class="lg-btn" type="submit">Simpan password baru</button>
  </form>
</section>
</div>
<p class="lg-copy-r">© 2026 KasKita</p>
</div></div>`;

function auth() {
  const view = ['masuk', 'daftar', 'ang', 'lupa', 'reset'].includes(S.tab) ? S.tab : 'masuk';
  $('#root').innerHTML = `<div class="lgn">${LEFT}${RIGHT(view)}</div>`;
}

const card = () => document.querySelector('.lg-card');
const busy = (on) =>
  document.querySelectorAll('.lg-btn').forEach((b) => {
    b.disabled = on;
    b.classList.toggle('load', on);
  });

const FIRST_FIELD = { masuk: 'l_e', daftar: 'r_n', ang: 'm_k', lupa: 'f_e', reset: 'n_p' };

/** Pindah tampilan di tempat yang sama: masuk, daftar, ang, lupa, atau reset. */
function lgView(v, focus = true) {
  S.tab = v;
  const c = card();
  if (!c || c.dataset.view === v) return;
  c.dataset.view = v;
  const first = FIRST_FIELD[v];
  if (focus && first) setTimeout(() => $('#' + first)?.focus({ preventScroll: true }), 60);
}

function lgEye(btn) {
  const i = btn.parentElement.querySelector('input');
  i.type = i.type === 'password' ? 'text' : 'password';
}

async function loginB() {
  const e = gv('l_e').toLowerCase();
  const p = $('#l_p').value;
  if (!e || !p) return toast('Isi email dan password');
  busy(true);
  try {
    await signIn(e, p);
  } catch (err) {
    busy(false);
    toast(err.message);
  }
}

async function loginM() {
  const k = gv('m_k').toUpperCase();
  const i = gv('m_i');
  const n = gv('m_n');
  if (!k || !i || !n) return toast('Isi kode organisasi, NIM, dan nama lengkap');
  busy(true);
  try {
    await memberSignIn(k, i, n);
  } catch (err) {
    busy(false);
    toast(err.message);
  }
}

async function regB() {
  const n = gv('r_n');
  const e = gv('r_e').toLowerCase();
  const p = $('#r_p').value;
  if (!n || !e || p.length < 6) return toast('Isi semua kolom, password minimal 6 karakter');
  busy(true);
  try {
    const langsungAktif = await signUp(n, e, p);
    busy(false);
    $('#r_p').value = '';
    $('#r_n').value = '';
    $('#r_e').value = '';
    lgView('masuk', false);
    $('#l_e').value = e;
    $('#l_p').value = '';
    setTimeout(() => $('#l_p')?.focus({ preventScroll: true }), 60);
    toast(
      langsungAktif
        ? 'Akun berhasil dibuat. Silakan masuk dengan akun Anda.'
        : 'Akun dibuat. Cek email untuk konfirmasi, lalu masuk.',
    );
  } catch (err) {
    busy(false);
    toast(err.message);
  }
}

async function forgotB() {
  const e = gv('f_e').toLowerCase();
  if (!e) return toast('Isi email Anda');
  busy(true);
  try {
    await sendResetLink(e);
    busy(false);
    lgView('masuk');
    toast('Jika email terdaftar, link reset sudah dikirim. Cek kotak masuk dan folder spam.');
  } catch (err) {
    busy(false);
    toast(err.message);
  }
}

async function resetB() {
  const p = $('#n_p').value;
  if (p.length < 6) return toast('Password minimal 6 karakter');
  if (p !== $('#n_p2').value) return toast('Kedua password tidak sama');
  busy(true);
  try {
    await setNewPassword(p);
    toast('Password berhasil diubah');
  } catch (err) {
    busy(false);
    toast(err.message);
  }
}

Object.assign(globalThis, { auth, lgView, lgEye, loginB, loginM, regB, forgotB, resetB });
