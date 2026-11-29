# Arsitektur

```
index.html → src/app/main.js → boot.js
  core/      config, client Supabase, state (S), logika domain, sinkronisasi data
  features/  satu folder per fitur (page + helper)
  shared/    komponen UI, util, CSS
  app/       shell (layout), router hash, guards, boot
```

## Alur data
1. `boot()` memeriksa sesi Supabase. Ada sesi → `hydrate()` memuat data organisasi milik user ke objek `S`.
2. UI membaca/mengubah `S` seperti prototipe, lalu memanggil `save()`.
3. `core/sync.js` membandingkan `S` dengan snapshot terakhir dan hanya mengirim baris yang berubah/terhapus ke Supabase (debounce 400 ms). Gagal simpan → toast, dicoba lagi pada `save()` berikutnya.
4. Pemetaan state ke tabel ada di `core/entities.js` (murni, dipakai juga oleh `scripts/migrate-localstorage.js`).

## Catatan Fase 1 (utang teknis yang disengaja)
- Logika UI dipindahkan apa adanya dari prototipe. Fungsi didaftarkan ke `globalThis` karena template memakai `onclick="..."` inline. Urutan import di `main.js` penting.
- `no-undef` dimatikan di ESLint karena alasan di atas. Aktifkan lagi saat inline handler diganti event listener.
- Belum dipisah: service per fitur (`*.service.js`), `sidebar.js`, `empty-state.js`. Query database sementara lewat `core/sync.js`. Pemisahan dilakukan bertahap per fitur.
- Gambar bukti transaksi masih disimpan sebagai data URL di kolom `data` (jsonb). Pindahkan ke Supabase Storage bila ukuran data membesar.
