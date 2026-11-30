import { supabase } from '../../core/supabase.js';
import { hydrate, resetData, flushNow } from '../../core/sync.js';
import { friendlyError } from '../../core/errors.js';
import { viewFromHash } from '../../app/router.js';
import { canAccess } from '../../app/guards.js';

/** Setelah login/restore sesi: muat data organisasi lalu tampilkan aplikasi. */
export async function enterSession(user) {
  S.user = {
    id: user.id,
    email: user.email,
    nama: (user.user_metadata && user.user_metadata.nama) || user.email,
  };
  await hydrate(user.id);
  S.role = 'bendahara';
  const v = viewFromHash();
  S.view = v && canAccess(v) ? v : 'dashboard';
  app();
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(friendlyError(error));
  await enterSession(data.user);
}

/**
 * Daftar akun baru TANPA masuk otomatis ke aplikasi: user wajib login manual sesudahnya.
 * Mengembalikan true bila akun langsung aktif (konfirmasi email mati), false bila perlu konfirmasi email.
 */
export async function signUp(nama, email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { nama } } });
  if (error) throw new Error(friendlyError(error));
  if (data.session) {
    await supabase.auth.signOut();
    return true;
  }
  return false;
}

/** Kirim link reset password ke email. Selalu sukses di sisi UI agar email terdaftar tidak bisa ditebak. */
export async function sendResetLink(email) {
  const redirectTo = location.origin + location.pathname;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw new Error(friendlyError(error));
}

/** Dipanggil setelah user membuka link reset (sesi recovery sudah aktif). */
export async function setNewPassword(password) {
  const { data, error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(friendlyError(error));
  history.replaceState(null, '', location.pathname);
  await enterSession(data.user);
}

export async function logout() {
  try {
    await flushNow();
    await supabase.auth.signOut();
  } finally {
    resetData();
    S.role = null;
    S.user = null;
    S.tab = 'masuk';
    history.replaceState(null, '', location.pathname);
    app();
  }
}

Object.assign(globalThis, { logout });
