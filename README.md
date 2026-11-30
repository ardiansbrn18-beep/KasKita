# KasKita

Sistem informasi kas organisasi mahasiswa. Stack: **Vite + JavaScript (ES Modules) + Supabase** (Auth, Postgres, RLS).

## Menjalankan di VS Code

1. Buka folder ini di VS Code, terima saran instal ekstensi (Prettier, ESLint, Supabase).
2. Buat proyek di [supabase.com](https://supabase.com), lalu jalankan SQL di `supabase/migrations/` **berurutan** (0001 → 0004) lewat *SQL Editor*, atau `npx supabase link` lalu `npm run db:push`.
3. Dev saja: di *Authentication → Providers → Email*, matikan **Confirm email** agar bisa langsung login setelah daftar.
4. Isi `.env.local` dengan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (Project Settings → API, pakai kunci **anon/public**, bukan service role).
5. Di terminal:

```bash
npm install
npm run format     # rapikan kode hasil porting (sekali saja)
npm run dev        # http://localhost:5173
```

Perintah lain: `npm test` (unit test), `npm run lint`, `npm run build`, `npm run test:e2e`, `npm run db:test` (tes RLS).
Commit `package-lock.json` setelah `npm install` agar CI (`npm ci`) berjalan.

## Status

**Fase 1 (selesai):** semua fitur prototipe berjalan di atas Supabase, login Bendahara (email + password) lewat Supabase Auth, data per-organisasi dilindungi RLS.

**Fase 2:** login Anggota tanpa password (kode organisasi + NIM + nama, baca-saja, migrasi `0005_member_login.sql`) dan reset password Bendahara sudah selesai. Belum: tes RLS lanjutan. Lihat `docs/SECURITY.md`.

Dokumentasi: `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/SECURITY.md`, `docs/CHANGELOG.md`.
