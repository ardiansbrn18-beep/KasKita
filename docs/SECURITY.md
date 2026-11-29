# Keamanan

## Sudah (Fase 1)
- Password dikelola Supabase Auth (tidak disimpan di aplikasi).
- RLS aktif di semua tabel: hanya pemilik organisasi (`organisasi.owner_id = auth.uid()`) yang bisa membaca/menulis. Dibuktikan oleh `supabase/tests/rls.test.sql`.
- Frontend hanya memakai kunci **anon**. Jangan pernah menaruh service role key di `.env.local` / kode frontend.

## Belum (WAJIB sebelum dipakai nyata)
1. **Login Anggota tanpa password** (nama + NIM + kode organisasi): lewat Edge Function `member-login` dengan rate limit; akun anggota hanya-baca dan hanya melihat data sesuai kebijakan. Risiko: siapa pun yang tahu ketiga data itu bisa masuk.
2. **Reset password Bendahara**: halaman `forgot-password` + `reset-password` (`supabase.auth.resetPasswordForEmail`, event `PASSWORD_RECOVERY`). Atur Redirect URL di dashboard Supabase.
3. Nyalakan **Confirm email** di produksi, dan jadikan `log_aktivitas` append-only lewat trigger.
