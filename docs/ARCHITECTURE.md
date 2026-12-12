# Arsitektur

Repositori utama adalah `kianlabs/shopee-harian`. Astro menghasilkan HTML statis dengan asset bundle yang diberi hash. Browser memuat modul kecil untuk pencarian, favorit, perbandingan, dan analytics. Situs tidak membutuhkan server aplikasi atau database.

| Bagian | Implementasi |
| --- | --- |
| Presentasi | Layout, komponen Astro, dan token di `src/styles/global.css` |
| Produk dan editorial | `src/data/site.json` sebagai satu snapshot atomik. `src/domain/site.ts` mengekspos data terbit dan referensi lintas jenis konten. |
| Affiliate | Offer terpisah dari metadata produk. `BuyButton` meneruskan URL sumber melalui tindakan pengguna. |
| Discovery | Satu halaman pencarian untuk produk, panduan, koleksi, dan lookbook. Filter serta urutan tersimpan dalam URL. |
| Penyimpanan browser | Favorit dan pilihan perbandingan memakai penyimpanan lokal dengan fallback dalam sesi. |
| Analitik | Kontrak event browser bersama dengan metadata yang dibatasi. |
| Muse | Inbox lokal, proposal berversi, validasi, diff, build preview, persetujuan berbasis hash, publikasi snapshot, dan rollback. |
| Publikasi | GitHub Actions menghasilkan artifact preview. GitHub Pages memakai dispatch produksi terpisah dalam workflow yang sama. |

Kategori baru memerlukan produk dan editorial berstatus terbit agar masuk navigasi penemuan dan memiliki rute kategori. Asset lokal mempertahankan URL lama dan turunan WebP untuk ukuran layar. Gambar CDN memakai URL sumber dan fallback halaman jika tidak termuat.

Baseline Astro 5 ditingkatkan ke Astro 7 setelah audit menemukan kerentanan tinggi dan kritis pada dependensi awal. CSS memakai token dan aturan responsif yang sama di halaman statis serta alur interaktif.

Lockfile mematok override `css-what` dan `css-select` dalam SVGO agar versi build mengandung perbaikan advisory CSS. `npm audit` dan build statis diuji ulang setelah pembaruan.
