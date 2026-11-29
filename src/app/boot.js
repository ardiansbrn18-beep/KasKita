import { env } from '../core/config/env.js';
import { supabase, RECOVERY_LINK, LINK_ERROR } from '../core/supabase.js';
import { resetData } from '../core/sync.js';
import { enterSession } from '../features/auth/auth.service.js';
import { initRouter } from './router.js';

const ENV_ERROR = `<div style="max-width:520px;margin:12vh auto;padding:24px;font:14px/1.6 system-ui;color:#10182b">
<h2 style="margin-bottom:8px">Konfigurasi Supabase belum diisi</h2>
<p>Salin <code>.env.example</code> menjadi <code>.env.local</code>, isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code>
(Supabase Dashboard → Project Settings → API), lalu restart <code>npm run dev</code>.</p></div>`;

export async function boot() {
  if (!env.isConfigured) {
    document.getElementById('root').innerHTML = ENV_ERROR;
    return;
  }
  initRouter();
  try {
    const { data } = await supabase.auth.getSession();
    if (RECOVERY_LINK && data.session) {
      // Dibuka dari link reset password: tampilkan form password baru, jangan langsung masuk.
      S.tab = 'reset';
      app();
    } else if (data.session) await enterSession(data.session.user);
    else {
      if (LINK_ERROR) S.tab = 'lupa';
      app();
      if (LINK_ERROR) toast('Link tidak valid atau sudah kedaluwarsa. Minta link baru.');
    }
  } catch (err) {
    app();
    toast('Gagal memuat data: ' + friendlyError(err));
  }
  // Sesi berakhir / logout dari tab lain. Callback ini sengaja sinkron (aturan supabase-js).
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT' && S.role) {
      resetData();
      S.role = null;
      S.user = null;
      app();
    }
  });
}
