import { createClient } from '@supabase/supabase-js';
import { env } from './config/env.js';

/** Client Supabase tunggal. Bernilai null bila .env.local belum diisi. */
export const supabase = env.isConfigured
  ? createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;
