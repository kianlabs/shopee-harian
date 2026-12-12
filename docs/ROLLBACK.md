# Rollback

Bila masalah terjadi sebelum release, rollback data Muse atau batalkan release dengan meninggalkan branch terpisah. Simpan versi pembanding, bukti dan hasil QA.

Bila masalah terjadi setelah cutover dan pemilik menyetujui rollback, jalankan workflow manual di `main` dengan `publish_production=true` dan `ref_to_build` berisi SHA terakhir yang sehat. Workflow membangun commit itu dengan lockfile miliknya. Jika build historis tidak tersedia, pakai artifact produksi yang telah disimpan lewat proses Pages yang disetujui. Setelah restore, ulangi smoke test URL lama dan baru.

Jika pengalihan Home Living telah aktif, batalkan revisi konfigurasi Vercel yang memasang pengalihan. Jika Muse telah dialihkan, hentikan berkas proposal baru sementara dan pulihkan target yang terakhir dikonfirmasi bersama pemilik. Jangan menjalankan dua workflow publikasi terhadap snapshot yang sama.

Cadangan lokal disimpan di `.harian-evidence/`. Jalankan dari repository untuk memverifikasi cadangan.

```bash
sha256sum -c .harian-evidence/backup.sha256
git bundle verify .harian-evidence/home.bundle
git bundle verify .harian-evidence/fashion.bundle
```

Pulihkan dari bundle menggunakan `git clone <bundle> <direktori-baru>` untuk mempertahankan folder kerja saat ini.
