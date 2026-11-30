import { signIn, signUp, sendResetLink, setNewPassword } from './auth.service.js';

const EYE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const CHEV =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

const input = (id, label, type = 'text', attrs = '') =>
  `<div class="lg-f"><label for="${id}">${label}</label><input id="${id}" type="${type}" ${attrs}></div>`;

const pass = (id, label, auto, ph = '') =>
  `<div class="lg-f"><label for="${id}">${label}</label><div class="lg-pw"><input id="${id}" type="password" autocomplete="${auto}" placeholder="${ph}"><button type="button" class="lg-eye" onclick="lgEye(this)" aria-label="Tampilkan password">${EYE}</button></div></div>`;

const LEFT = `<div class="lg-left"><i class="lg-orb a"></i><i class="lg-orb b"></i><i class="lg-orb c"></i><i class="lg-dots"></i>
<div class="lg-brand"><span class="lg-logo">K</span>KasKita</div>
<div class="lg-copy"><h2>Kas organisasi, tercatat <em>jernih.</em></h2><p>Bendahara mencatat, anggota memantau. Setiap rupiah punya riwayat dan bisa diperiksa kapan saja.</p></div>
<div class="lg-stage" aria-hidden="true">
  <div class="lg-demo"><div class="lg-demo-top"><span>Saldo kas</span><em>Contoh tampilan</em></div>
    <div class="lg-bal"><small>Rp</small><span data-count="12450000">0</span></div>
    <svg class="lg-spark" viewBox="0 0 240 64"><defs><linearGradient id="lgf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2dd4bf" stop-opacity=".35"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></linearGradient></defs><path class="area" d="M0 52C30 48 40 30 70 34S120 50 150 28 210 14 240 8V64H0Z" fill="url(#lgf)"/><path class="line" pathLength="1" d="M0 52C30 48 40 30 70 34S120 50 150 28 210 14 240 8"/></svg>
  </div>
  <div class="lg-chip"><i>✓</i>Iuran bulan ini lunas</div>
</div>
<div class="lg-foot">© 2026 KasKita</div></div>`;

const RIGHT = (view) => `<div class="lg-right"><div class="lg-card" data-view="${view}">
<div class="lg-segw"><div class="lg-segi"><div class="lg-seg"><i class="lg-pill"></i><button type="button" onclick="lgView('masuk')">Bendahara</button><button type="button" onclick="lgView('ang')">Anggota</button></div></div></div>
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
  <div class="lg-or">Belum punya akun?</div>
  <button type="button" class="lg-ghost" id="lg_regbtn" aria-expanded="false" onclick="lgReg()">Daftar sebagai Bendahara${CHEV}</button>
  <div class="lg-acc" id="lg_acc"><div class="lg-acc-in">
    <form onsubmit="regB();return false" novalidate>
      ${input('r_n', 'Nama lengkap', 'text', 'autocomplete="name" placeholder="Nama Anda"')}
      ${input('r_e', 'Email', 'email', 'autocomplete="email" placeholder="nama@email.com"')}
      ${pass('r_p', 'Password (minimal 6 karakter)', 'new-password')}
      <button class="lg-btn" type="submit">Buat akun</button>
      <p class="lg-note">Setelah mendaftar, Anda perlu masuk dulu dengan akun yang baru dibuat.</p>
    </form>
  </div></div>
</section>

<section class="lg-panel p-ang">
  <h1>Masuk sebagai Anggota</h1>
  <p class="lg-sub">Pantau kas dan status iuran Anda secara transparan.</p>
  <span class="lg-badge">Segera hadir</span>
  <form onsubmit="return false">
    ${input('m_n', 'Nama lengkap', 'text', 'disabled')}
    ${input('m_i', 'NIM', 'text', 'disabled')}
    ${input('m_k', 'Kode organisasi', 'text', 'disabled')}
    <button class="lg-btn" type="button" disabled>Masuk sebagai Anggota</button>
  </form>
  <p class="lg-note">Sementara ini, minta Bendahara menampilkan laporan transparansi.</p>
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
</div></div>`;

function countUp() {
  const el = document.querySelector('[data-count]');
  if (!el) return;
  const to = +el.dataset.count;
  const fmt = (n) => n.toLocaleString('id-ID');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void (el.textContent = fmt(to));
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 1500);
    el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 3))));
    if (k < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function auth() {
  const view = ['masuk', 'ang', 'lupa', 'reset'].includes(S.tab) ? S.tab : 'masuk';
  $('#root').innerHTML = `<div class="lgn">${LEFT}${RIGHT(view)}</div>`;
  countUp();
}

const card = () => document.querySelector('.lg-card');
const busy = (on) =>
  document.querySelectorAll('.lg-btn').forEach((b) => {
    if (b.closest('.p-ang')) return;
    b.disabled = on;
    b.classList.toggle('load', on);
  });

function lgView(v) {
  S.tab = v;
  if (!card() || card().dataset.view === v) return;
  if (v !== 'masuk' && $('#lg_acc')?.classList.contains('open')) lgReg(false);
  card().dataset.view = v;
}

function lgReg(force) {
  const acc = $('#lg_acc');
  const open = typeof force === 'boolean' ? force : !acc.classList.contains('open');
  acc.classList.toggle('open', open);
  $('#lg_regbtn').setAttribute('aria-expanded', String(open));
  if (open) setTimeout(() => acc.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 480);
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
    lgReg(false);
    $('#l_e').value = e;
    $('#l_p').value = '';
    $('#l_p').focus();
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

Object.assign(globalThis, { auth, lgView, lgReg, lgEye, loginB, regB, forgotB, resetB });
