/** Variabel lingkungan (diisi lewat file .env.local, lihat .env.example). */
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const env = {
  SUPABASE_URL: url,
  SUPABASE_ANON_KEY: key,
  isConfigured: Boolean(url && key),
};
