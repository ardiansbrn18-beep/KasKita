# Database

```mermaid
erDiagram
  auth_users ||--|| organisasi : memiliki
  organisasi ||--o{ anggota : ""
  organisasi ||--o{ transaksi : ""
  organisasi ||--o{ iuran : ""
  organisasi ||--o{ kegiatan : ""
  organisasi ||--o{ rekening : ""
  organisasi ||--o{ transfer : ""
  organisasi ||--o{ opname : ""
  organisasi ||--o{ pengajuan : ""
  organisasi ||--o{ log_aktivitas : ""
```

- Semua tabel data: PK `(org_id, id)`, kolom `seq` (urutan input), kolom bertipe untuk query, dan `data jsonb` (objek asli aplikasi, sumber kebenaran saat dimuat).
- `organisasi.pengaturan` menyimpan pengaturan iuran/profil; `organisasi.kategori` menyimpan kategori kas.
- `iuran.id` = id anggota, `iuran.status` = array status bulanan.
- Relasi antar entitas (mis. transaksi → rekening) masih berupa id di dalam `data`, belum foreign key. Normalisasi direncanakan setelah logika UI dipisah.
