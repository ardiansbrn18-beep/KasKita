import { signIn, signUp, sendResetLink, setNewPassword } from './auth.service.js';

/** Panel kiri halaman login (dipertahankan dari prototipe). */
const LEFT_PANEL = () =>
  `<div class="lh"><div class="brand" style="padding:0"><div class="logo">K</div>KasKita</div><div class="lm"><span class="lk">Sistem Informasi Kas Organisasi</span><h2>Kas organisasi yang transparan untuk seluruh anggota</h2><p>Bendahara mencatat, anggota memantau. Setiap pemasukan dan pengeluaran tercatat dan bisa diperiksa kapan saja.</p><ul class="fe">${[
    [
      IC('<path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
      'Tercatat dan bisa diperiksa',
      'Setiap transaksi punya riwayat, pembatalan wajib beralasan.',
    ],
    [
      IC(
        '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
      ),
      'Akses sesuai peran',
      'Bendahara mencatat, anggota hanya melihat.',
    ],
    [
      IC(
        '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
      ),
      'Laporan siap pakai',
      'Cetak langsung, atau ekspor ke Excel dan CSV.',
    ],
  ]
    .map((f) => `<li><span>${f[0]}</span><div><b>${f[1]}</b><small>${f[2]}</small></div></li>`)
    .join('')}</ul></div><div class="lb">© 2026 KasKita</div></div>`;

const FORM = {
  masuk: `<label>Email<input id="a_e" type="email" autocomplete="username"></label><label>Password<input id="a_p" type="password" autocomplete="current-password"></label><button class="btn p" style="width:100%" onclick="loginB()">Masuk sebagai Bendahara</button><p class="mu" style="text-align:center;margin-top:10px"><a href="#" onclick="S.tab='lupa';app();return false">Lupa password?</a></p>`,
  lupa: `<p class="mu">Masukkan email akun Bendahara. Kami kirim link untuk membuat password baru.</p><label>Email<input id="a_e" type="email" autocomplete="username"></label><button class="btn p" style="width:100%" onclick="forgotB()">Kirim link reset</button><p class="mu" style="text-align:center;margin-top:10px"><a href="#" onclick="S.tab='masuk';app();return false">Kembali ke login</a></p>`,
  reset: `<p class="mu">Buat password baru untuk akun Anda.</p><label>Password baru (minimal 6 karakter)<input id="a_p" type="password" autocomplete="new-password"></label><label>Ulangi password baru<input id="a_p2" type="password" autocomplete="new-password"></label><button class="btn p" style="width:100%" onclick="resetB()">Simpan password baru</button>`,
  daftar: `<label>Nama lengkap<input id="a_n"></label><label>Email<input id="a_e" type="email" autocomplete="username"></label><label>Password (minimal 6 karakter)<input id="a_p" type="password" autocomplete="new-password"></label><button class="btn p" style="width:100%" onclick="regB()">Daftar sebagai Bendahara</button>`,
  ang: `<p class="mu">Login Anggota (nama, NIM, dan kode organisasi) sedang disiapkan. Sementara ini, minta Bendahara menampilkan laporan transparansi.</p>`,
};

function auth() {
  const t = FORM[S.tab] ? S.tab : 'masuk';
  const tabs = [
    ['masuk', 'Masuk Bendahara'],
    ['daftar', 'Daftar Bendahara'],
    ['ang', 'Anggota'],
  ];
  const seg =
    t === 'reset' || t === 'lupa'
      ? ''
      : `<div class="seg">${tabs
          .map((a) => `<button class="${t === a[0] ? 'on' : ''}" onclick="S.tab='${a[0]}';app()">${a[1]}</button>`)
          .join('')}</div>`;
  const sub = t === 'reset' ? 'Atur ulang password' : t === 'lupa' ? 'Lupa password' : 'Selamat datang';
  $('#root').innerHTML =
    `<div class="login">${LEFT_PANEL()}<div class="lf"><div class="box"><h3>${sub}</h3>${t === 'masuk' || t === 'daftar' || t === 'ang' ? '<p class="mu lsub">Pilih cara masuk sesuai peran Anda.</p>' : ''}${seg}<div class="fm">${FORM[t]}</div></div></div></div>`;
}

const busy = (on) => document.querySelectorAll('.fm .btn.p').forEach((b) => (b.disabled = on));

async function loginB() {
  const e = gv('a_e').toLowerCase();
  const p = $('#a_p').value;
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
  const n = gv('a_n');
  const e = gv('a_e').toLowerCase();
  const p = $('#a_p').value;
  if (!n || !e || p.length < 6) return toast('Isi semua kolom, password minimal 6 karakter');
  busy(true);
  try {
    if (!(await signUp(n, e, p))) {
      S.tab = 'masuk';
      app();
      toast('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.');
    }
  } catch (err) {
    busy(false);
    toast(err.message);
  }
}

async function forgotB() {
  const e = gv('a_e').toLowerCase();
  if (!e) return toast('Isi email Anda');
  busy(true);
  try {
    await sendResetLink(e);
    S.tab = 'masuk';
    app();
    toast('Jika email terdaftar, link reset sudah dikirim. Cek kotak masuk dan folder spam.');
  } catch (err) {
    busy(false);
    toast(err.message);
  }
}

async function resetB() {
  const p = $('#a_p').value;
  if (p.length < 6) return toast('Password minimal 6 karakter');
  if (p !== $('#a_p2').value) return toast('Kedua password tidak sama');
  busy(true);
  try {
    await setNewPassword(p);
    toast('Password berhasil diubah');
  } catch (err) {
    busy(false);
    toast(err.message);
  }
}

Object.assign(globalThis, { auth, loginB, regB, forgotB, resetB });
