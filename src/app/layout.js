/**
 * Shell aplikasi: sidebar, topbar, navigasi, tema, render utama app().
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
const NAV = [
  [
    'dashboard',
    'Dashboard',
    IC(
      '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    ),
  ],
  [
    'transaksi',
    'Transaksi Kas',
    IC('<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>'),
  ],
  ['iuran', 'Iuran Anggota', IC('<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>')],
  [
    'anggota',
    'Data Anggota',
    IC(
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
    ),
  ],
  ['anggaran', 'Anggaran Kegiatan', IC('<path d="M12 3v9h9"/><circle cx="12" cy="12" r="9"/>')],
  [
    'rekening',
    'Rekening Kas',
    IC(
      '<path d="M19 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    ),
  ],
  [
    'opname',
    'Opname Kas',
    IC(
      '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    ),
  ],
  [
    'laporan',
    'Laporan Transparansi',
    IC(
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 18v-3M12 18v-6M16 18v-2"/>',
    ),
  ],
  [
    'pengaturan',
    'Pengaturan',
    IC(
      '<path d="M4 6h9M19 6h1M4 12h3M13 12h7M4 18h11"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    ),
  ],
  ['audit', 'Log Aktivitas', IC('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')],
];

const TT = {
  dashboard: 'Ringkasan Keuangan',
  transaksi: 'Transaksi Kas',
  iuran: 'Iuran Anggota',
  pengaturan: 'Pengaturan',
  anggota: 'Data Anggota',
  anggaran: 'Anggaran Kegiatan',
  opname: 'Opname Kas',
  rekening: 'Rekening Kas',
  laporan: 'Laporan Transparansi Keuangan',
  audit: 'Log Aktivitas',
};

function app() {
  if (!S.role) S._lv = null;
  if (S.role && S._lv !== S.view) {
    S._lv = S.view;
    const h = document.documentElement;
    h.dataset.nav = 1;
    clearTimeout(app.t);
    app.t = setTimeout(() => delete h.dataset.nav, 900);
  }
  if (!S.role) {
    auth();
    return;
  }
  if (isB() && !S.set.org) {
    setup();
    return;
  }
  $('#root').innerHTML =
    `<div class="app"><a class="skip" href="#main" onclick="$('#main').focus();return false">Lompat ke konten</a><aside id="sd"><div class="brand"><div class="logo">K</div>KasKita</div><nav>${NAV.filter(
      (n) => isB() || n[0] !== 'pengaturan',
    )
      .map(
        (n) =>
          `<button class="${S.view === n[0] ? 'on' : ''}" onclick="go('${n[0]}')"><span>${n[2]}</span>${n[1]}</button>`,
      )
      .join(
        '',
      )}</nav></aside><main id="main" tabindex="-1"><div class="top"><button class="btn ham" onclick="$('#sd').classList.toggle('open')">${IC('<path d="M4 6h16M4 12h16M4 18h16"/>')}</button><h1>${TT[S.view]}</h1>${isB() ? '' : '<span class="tag">Hanya baca</span>'}<span class="clk" id="clk">${nowS()}</span><button class="btn s tb" onclick="theme()" title="Ganti tema">${IC('<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/>')}Tema</button><div class="usc"><span class="av s">${ini(isB() ? org().bend : (S.mem.find((m) => m.id === S.me) || {}).nama)}</span><span class="un">${who()}</span></div><button class="btn s d" onclick="logout()">Keluar</button></div><div class="pg" id="pg"></div></main></div>`;
  syncHash();
  V[S.view]();
}

const nowS = () => {
  const d = new Date();
  return (
    d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }) +
    ' · ' +
    d.toLocaleTimeString('id-ID', { hour12: false }).replace(/\./g, ':')
  );
};

setInterval(() => {
  const e = $('#clk');
  if (e) e.textContent = nowS();
}, 1000);

function go(v) {
  S.ps = '';
  S.view = v;
  S.pg = 1;
  S.sq = '';
  if (location.hash !== '#/' + v) history.pushState(null, '', '#/' + v);
  app();
}

function sq(v) {
  S.sq = v;
  V[S.view]();
  const e = $('#sq');
  if (e) {
    e.focus();
    const l = e.value.length;
    e.setSelectionRange(l, l);
  }
}

function theme() {
  const h = document.documentElement,
    d = h.dataset.theme === 'dark';
  h.classList.add('tt');
  setTimeout(() => h.classList.remove('tt'), 400);
  h.dataset.theme = d ? 'light' : 'dark';
  try {
    localStorage.setItem('kk_theme', h.dataset.theme);
  } catch (e) {}
}

Object.assign(globalThis, { NAV, TT, app, nowS, go, sq, theme });
export { NAV, TT, app, nowS, go, sq, theme };
