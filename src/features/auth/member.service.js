import { supabase } from '../../core/supabase.js';
import { resetData } from '../../core/sync.js';
import { friendlyError } from '../../core/errors.js';
import { viewFromHash } from '../../app/router.js';

const PESAN = {
  DATA_KOSONG: 'Isi kode organisasi, NIM, dan nama lengkap',
  TIDAK_COCOK: 'Data tidak cocok. Periksa kode organisasi, NIM, dan nama sesuai daftar anggota.',
  TERLALU_BANYAK: 'Terlalu banyak percobaan gagal. Coba lagi 15 menit lagi.',
};

/** Masuk sebagai Anggota (baca-saja): data dimuat ke memori, tanpa sesi & tanpa password. */
export async function memberSignIn(kode, nim, nama) {
  const { data, error } = await supabase.rpc('member_login', { p_kode: kode, p_nim: nim, p_nama: nama });
  if (error) {
    const key = Object.keys(PESAN).find((k) => (error.message || '').includes(k));
    throw new Error(key ? PESAN[key] : friendlyError(error));
  }
  if (data.error) throw new Error(PESAN[data.error] || data.error);
  resetData();
  S.set = Object.assign(S.set, data.pengaturan);
  const k = data.kategori;
  if (k && Array.isArray(k.km) && Array.isArray(k.kk)) {
    KM.splice(0, KM.length, ...k.km);
    KK.splice(0, KK.length, ...k.kk);
  }
  for (const key of ['mem', 'tx', 'pro', 'opn', 'rek', 'trf', 'aju', 'iur', 'log']) S[key] = data[key];
  S.me = data.me;
  const me = S.mem.find((m) => m.id === data.me) || {};
  S.user = { id: null, email: null, nama: me.nama || 'Anggota' };
  S.role = 'anggota';
  const v = viewFromHash();
  S.view = v && canAccess(v) ? v : 'dashboard';
  app();
}
