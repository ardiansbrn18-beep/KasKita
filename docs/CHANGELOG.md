# Changelog

## 0.2.1
- Perbaikan: batas percobaan login Anggota kini tersimpan (migrasi 0006).
- NIM anggota lain disembunyikan dari akun Anggota.

## 0.2.0 — Fase 2
- Login Anggota tanpa password (RPC `member_login`, baca-saja, tanpa nomor HP, anti brute-force 5x/15 menit).
- Migrasi 0005 + tes pgTAP `member_login.test.sql`.

## 0.1.0 — Fase 1
- Port prototipe satu-file menjadi proyek Vite modular.
- Database Supabase (4 migrasi) + RLS per pemilik organisasi.
- Login/daftar Bendahara via Supabase Auth; sinkronisasi data otomatis.
- Router hash, tes unit, CI, konfigurasi VS Code.
