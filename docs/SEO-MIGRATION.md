# Migrasi URL dan SEO

`url-mapping.json` mencatat jalur lama dan tujuan Harian. URL berikut menunjuk ke situs GitHub Pages yang sudah dipakai Fashion.

| Kelompok URL lama | Tujuan | Cara kerja |
| --- | --- | --- |
| `/`, `/about/`, `/faq/`, `/privacy/` | Jalur yang sama | Isi diperbarui dan URL dipertahankan |
| `/disclosure/` | Jalur yang sama | Jalur pengungkapan yang historis dipulihkan |
| `/produk/<slug>/` | `/products/<slug>/` | Halaman HTML kompatibilitas |
| `/outfit/<slug>/` | `/lookbooks/<slug>/` | Halaman HTML kompatibilitas |
| `/kategori/<slug>/` | Fashion, filter produk, atau filter lookbook | Pemetaan per slug menurut isi valid yang tersedia |
| Vercel `/` | `/home-living/` | Redirect lintas situs menunggu persetujuan |
| Vercel `/dapur`, `/organizer`, `/kebersihan` | Pencarian produk dengan filter subkategori | Redirect lintas situs menunggu persetujuan |

GitHub Pages menyajikan berkas statis. Jalur kompatibilitas menggunakan meta refresh ke URL internal, canonical tanpa parameter filter, noindex, dan tautan yang dapat dipilih jika pengalihan otomatis tidak berjalan. Respons ini memakai status HTTP 200. Situs utama memakai judul dan deskripsi per halaman, Open Graph, canonical, sitemap XML, data terstruktur berdasarkan fakta, dan halaman 404. URL parameter filter hanya digunakan untuk memulihkan tampilan pencarian.

Vercel dapat menerapkan redirect permanen setelah pemilik menyetujui cutover. Gunakan konfigurasi lama untuk mempertahankan rute dan parameter promosi yang masih dipakai, terbitkan konfigurasi itu setelah smoke test, lalu cek status HTTP dan header Location dari masing-masing jalur. Jika proyek lama sudah tidak dapat dikonfigurasi, gunakan halaman HTML kompatibilitas dengan tautan tujuan apabila akses untuk mengubah konten masih tersedia. Hasil pengalihan aktual perlu diverifikasi setelah penerbitan.

Produk Home Living sebelumnya hanya tampil pada katalog dan halaman kategori. Rekonsiliasi per produk terdapat di `product-mapping.json`. Jalur aset lama disimpan selama aset yang dirujuk tersedia. Kategori Fashion yang dahulu kosong mengarah ke landing Fashion tanpa menerbitkan daftar produk kosong. Saat penerbitan, kirim sitemap GitHub Pages dan amati URL lama serta URL baru pada alat webmaster yang dimiliki pemilik.
