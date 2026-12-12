# Unified Affiliate Platform V1 Implementation Plan

**Goal** — Satukan katalog Home Living dan editorial Fashion di Harian.

**Architecture** — Astro membangun halaman statis dari satu dokumen katalog dan satu dokumen editorial dalam snapshot penerbitan yang sama. Modul browser menangani pencarian, perbandingan, dan favorit. Muse memvalidasi proposal lokal sebelum persetujuan dan publikasi.

**Tech stack** — Astro, TypeScript, CSS, JavaScript browser, Node.js, Chromium.

1. Verifikasi sejarah dan cadangan. Simpan pemetaan ID, sumber, harga, aset, dan tautan mentah.
2. Validasi katalog dan referensi editorial. Bangun halaman kategori, produk, panduan, koleksi, dan lookbook.
3. Uji discovery lintas kategori, harga kosong, kompatibilitas perbandingan, URL filter, dan pemulihan data lokal yang rusak.
4. Uji proposal salah format, duplikat, bukti kurang, persetujuan basi, dan rollback snapshot.
5. Periksa situs statis pada delapan viewport, tautan internal, SEO, dan event. Siapkan build preview, prosedur cutover, dan rollback. Deployment produksi menunggu persetujuan pemilik.
