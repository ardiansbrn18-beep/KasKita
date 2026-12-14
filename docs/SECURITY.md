# Keamanan

## Sudah diterapkan
- Password Bendahara dikelola Supabase Auth (tidak disimpan di aplikasi), termasuk reset password lewat email.
- RLS aktif di semua tabel: hanya pemilik organisasi yang bisa membaca/menulis.
- Login Anggota (kode organisasi + NIM + nama) bersifat baca-saja lewat RPC `member_login`.
- Batas percobaan gagal per 15 menit: 5x per NIM dan 30x per organisasi.
- Nomor HP dan NIM anggota lain tidak dikirim ke akun Anggota.
- Frontend hanya memakai kunci anon.

## Keterbatasan
- Login Anggota tanpa password: siapa pun yang tahu kode, NIM, dan nama bisa masuk.
- Batas per organisasi bisa dipakai orang iseng untuk memblokir sementara login Anggota.
- Log aktivitas ditulis dari aplikasi dan masih bisa diubah/dihapus Bendahara.
- Sebelum dipakai nyata: aktifkan **Confirm email** di Supabase.
