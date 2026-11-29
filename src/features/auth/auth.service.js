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

/** Mengembalikan true bila langsung login, false bila perlu konfirmasi email dulu. */
export async function signUp(nama, email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { nama } } });
  if (error) throw new Error(friendlyError(error));
  if (!data.session) return false;
  await enterSession(data.user);
  return true;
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
