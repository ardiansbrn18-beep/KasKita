// Urutan import penting: setiap modul mendaftarkan fungsinya ke globalThis (lihat catatan Fase 1).
import '../shared/styles/variables.css';
import '../shared/styles/base.css';
import '../shared/styles/layout.css';
import '../shared/styles/components.css';
import '../shared/styles/responsive.css';
import '../shared/styles/polish.css';
import '../shared/styles/report.css';
import '../shared/styles/print.css';
import '../shared/styles/login.css';

// core
import '../core/config/constants.js';
import '../core/store.js';
import '../core/errors.js';
import '../shared/utils/dom.js';
import '../shared/utils/format.js';
import '../shared/utils/terbilang.js';
import '../shared/components/icons.js';
import '../shared/components/toast.js';
import '../shared/components/modal.js';
import '../core/domain.js';
import '../core/sync.js';

// app shell
import './guards.js';
import './router.js';
import './layout.js';

// fitur
import '../features/auth/auth.service.js';
import '../features/auth/login-bendahara.page.js';
import '../features/organisasi/demo-data.js';
import '../features/organisasi/setup.page.js';
import '../features/dashboard/dashboard.page.js';
import '../features/dashboard/chart.js';
import '../features/transaksi/transaksi.page.js';
import '../features/transaksi/form.js';
import '../features/transaksi/kwitansi.js';
import '../features/iuran/iuran.page.js';
import '../features/iuran/whatsapp.js';
import '../features/anggota/anggota.page.js';
import '../features/anggota/import.js';
import '../features/kegiatan/kegiatan.page.js';
import '../features/rekening/rekening.page.js';
import '../features/rekening/opname.page.js';
import '../features/pengaturan/pengaturan.page.js';
import '../features/pengaturan/cadangan.js';
import '../features/laporan/laporan.page.js';
import '../features/laporan/export-excel.js';
import '../features/laporan/export-csv.js';
import '../features/log/log.page.js';

import { boot } from './boot.js';

boot();
