/** Terjemahkan pesan error Supabase/jaringan ke bahasa Indonesia yang ramah. */
const MAP = [
  [/invalid login credentials/i, 'Email atau password salah'],
  [/email not confirmed/i, 'Email belum dikonfirmasi. Cek kotak masuk Anda'],
  [/already registered|already been registered/i, 'Email sudah terdaftar'],
  [/password should be at least/i, 'Password terlalu pendek'],
  [/rate limit|too many/i, 'Terlalu banyak percobaan, coba lagi sebentar lagi'],
  [/failed to fetch|networkerror|network request/i, 'Tidak bisa terhubung ke server'],
  [/row-level security|permission denied/i, 'Akses ditolak oleh aturan keamanan database'],
  [/duplicate key/i, 'Data dengan kunci yang sama sudah ada'],
];

export function friendlyError(err) {
  const msg = (err && (err.message || err.error_description)) || String(err || 'Terjadi kesalahan');
  const hit = MAP.find(([re]) => re.test(msg));
  return hit ? hit[1] : msg;
}

globalThis.friendlyError = friendlyError;
