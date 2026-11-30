import { createClient } from '@supabase/supabase-js';
import { env } from './config/env.js';

/** True bila halaman dibuka dari link reset password (harus dibaca sebelum client membersihkan hash URL). */
export const RECOVERY_LINK = /type=recovery/.test(location.hash);
export const LINK_ERROR = /error_code=|error_description=/.test(location.hash)
  ? decodeURIComponent((location.hash.match(/error_description=([^&]+)/) || ['', ''])[1].replace(/\+/g, ' '))
  : '';

/** Client Supabase tunggal. Bernilai null bila .env.local belum diisi. */
export const supabase = env.isConfigured
  ? createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;
