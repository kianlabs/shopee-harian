# Verifikasi sebelum cutover

Audit awal 11 Desember 2026. Kandidat produksi memakai aset yang haknya siap dipublikasikan. Verifikasi kanal Shopee dan persetujuan cutover masih tertunda. Sumber yang diperiksa mencakup kedua histori Git, snapshot Harian, catatan produk lokal, dan sumber resmi Shopee. Pemeriksaan ini berlaku untuk kandidat saat audit.

## Hak gambar

| Aset sumber | Jumlah | Hasil |
| --- | ---: | --- |
| Foto produk Home Living | 50 | URL cocok dengan sumber. Pemeriksaan CDN sebelumnya mendapat HTTP 200 untuk semua URL. Bukti izin per aset untuk situs Harian belum ditemukan. |
| Foto produk Fashion | 8 | Berkas lokal cocok dengan baseline Fashion. Foto ALLN juga mirip dengan visual yang dipublikasikan akun terkait. Temuan itu memberi jejak pemakaian, sementara asal bahan dan hak publikasi belum bisa dikonfirmasi. |
| Visual lookbook Fashion | 6 | Ditandai sebagai visual yang dimodifikasi dengan AI. Bukti hak atas bahan sumber dan hasil akhir belum ditemukan. |
| Foto kategori Fashion lama | 5 | Dipertahankan di URL aset lama. Hak publikasi belum bisa dikonfirmasi. |

Totalnya **64 aset sumber aktif dan 5 aset arsip masih berstatus tertunda**. Versi WebP mengikuti status foto asal. Seluruh aset sumber tersebut dikeluarkan dari build produksi, termasuk jalur lama dan metadata. Ilustrasi dapur editorial dibuat untuk Harian dalam proyek ini dan diberi label AI. Ilustrasi itu berada di luar inventaris gambar sumber.

Ketentuan Affiliate memberi lisensi terbatas atas tautan peserta. Bukti yang ditelusuri tidak menunjukkan bahwa foto katalog atau kandidat turunan WebP disediakan untuk publikasi di situs Harian. Untuk setiap aset atau kelompok aset yang tercakup jelas, bukti yang bisa diperiksa berupa catatan penyerahan dari program untuk media yang disetujui, izin pemegang hak yang mencakup penggunaan di situs, atau catatan pembuatan aset milik sendiri. Simpan bukti privat di tempat yang dapat diakses pemilik dan gunakan referensi yang sesuai saat memperbarui status katalog. Jika bukti tetap tidak tersedia, gunakan pengganti yang haknya jelas atau keluarkan aset tersebut dari artefak produksi, termasuk dari metadata berbagi dan rute aset lama. [Ketentuan Affiliate Shopee](https://help.shopee.co.id/portal/4/article/71217-Syarat-dan-Ketentuan-Program-Afiliasi-Shopee-untuk-Individu) · [Syarat Layanan Shopee](https://help.shopee.co.id/portal/4/article/71187-Syarat-Layanan-Shopee)

## Tautan affiliate Shopee

- **58/58** URL identik dengan baseline, termasuk parameter dan suffix. **58/58** pasangan ID toko dan produk pada tujuan yang tertanam cocok dengan URL listing di katalog. Semua memakai satu ID affiliate yang konsisten dengan sumber dan 58 sub-ID unik.
- Arsip lokal XTRA mencatat ke-58 listing berdasarkan pasangan ID toko dan produk, dengan tanggal historis 23 November untuk Home Living dan 28 November untuk Fashion. Arsip tersebut hanya memberi konteks status promosi historis.
- Penelusuran publik untuk tiga sampel belum memberi konfirmasi status listing saat ini. Status aktif, respons pengalihan, dan atribusi komisi **tetap belum terverifikasi** untuk semua penawaran. Audit tidak membuka URL pelacakan atau membuat pesanan uji.
- Konfirmasi operasional memerlukan pemeriksaan daftar listing atau generator tautan dalam akun Shopee pemilik, konfirmasi kanal situs yang terdaftar, serta pencocokan dengan bukti klik, pesanan tervalidasi, atau laporan komisi yang sudah ada. [Kelayakan link komisi](https://help.shopee.co.id/portal/10/article/123989-%5BShopee-Affiliate-Program%5D-Bagaimana-cara-memastikan-link-produk-yang-saya-share-akan-mendapatkan-Komisi-Affiliate) · [Laporan Performa Affiliate](https://help.shopee.co.id/portal/4/article/123077-%5BShopee-Affiliate-Program%5D-Apa-itu-Laporan-Performa-Shopee-Affiliate-dan-bagaimana-cara-membaca-Laporan-Performa)

Pemetaan seluruh ID dan URL ada di [product-mapping.json](product-mapping.json). Bukti lokal per aset ada di `.harian-evidence/home-image-rights.json` dan `.harian-evidence/fashion-image-rights.json`. Pemeriksaan tautan ada di `.harian-evidence/affiliate/link-dispositions.csv`. Direktori bukti berada di luar repository.
