# Laporan migrasi

## Baseline dan repositori utama

| | Home Living | Fashion |
| --- | --- | --- |
| Sumber | `kianlabs/shopeeharian` | `kianlabs/shopee-harian` |
| Branch dan SHA | `main`, `d01e7c9eef53aa6b8090bc83565024287b4c90fc` | `main`, `7c2ca95b0b1ca0747059d9ccecacdc1555ff44a5` |
| Histori | 10 commit | 4 commit |
| Status awal | Klon baru bersih | Worktree bersih dan sinkron dengan origin |
| Arsitektur | Next.js dengan katalog dan filter client-side, Vercel | Astro static dan Tailwind, GitHub Actions dan GitHub Pages |
| Produk dan tautan | 50 produk, 50 tautan | 8 produk, 8 tautan |
| Kategori sumber | 3 kategori | 9 kategori, 4 berisi produk |
| Halaman baseline | 4 halaman isi dan endpoint metadata | 27 halaman hasil build |
| Konten | Katalog dan intro kategori, 0 panduan dan 0 lookbook | 6 lookbook, 0 panduan |
| Build dan pengujian | Build berhasil. ESLint keluar 139 pada host. Browser baseline diperiksa. | Build berhasil. Tidak ada suite otomatis sumber. Browser baseline diperiksa. |

Astro dipilih karena sudah memiliki rute detail, Pinterest, aset lokal, dan pipeline Pages yang sesuai untuk situs statis. Next.js menyumbang katalog dan perilaku discovery. Git bundle kedua repositori lengkap disimpan sebagai `.harian-evidence/{home,fashion}.bundle` dan diperiksa menggunakan `git bundle verify`. Checksum tersedia di `.harian-evidence/backup.sha256`.

Audit meninjau halaman katalog, metadata, komponen responsive, aset, workflow, dan link. Home Living menampilkan countdown dan promo yang tidak digunakan pada platform baru. Fashion sebelumnya menyembunyikan pengungkapan affiliate. Kedua sumber tidak memiliki provider analitik atau workflow Muse yang terdeteksi di repository. Konfigurasi eksternal berada di luar bukti dari source code.

## Rekonsiliasi data

| Pemeriksaan | Hasil |
| --- | --- |
| Produk sumber dan hasil | 50 Home Living + 8 Fashion → 58 produk |
| Kategori utama dan subkategori terbit | 2 kategori dengan 8 subkategori penelusuran berisi produk |
| Duplikat dan invalid | 0 duplikat identitas marketplace. 0 produk dikeluarkan. |
| Harga | 57 harga referensi dari sumber, termasuk 19 harga mulai. Greenland Tudung Saji dipertahankan dengan harga kosong karena sumber hanya menyebut brief UGC. |
| Tautan affiliate | 58 string sama persis dengan sumber, termasuk tracking ID, sub-ID, dan suffix. Struktur tujuan cocok dengan ID sumber. Status aktif, pengalihan, dan atribusi masih tertunda. |
| Editorial | 6 lookbook sumber dipertahankan. 10 panduan dan 3 koleksi baru. |
| Foto dan visual editorial | 50 URL CDN produk dipertahankan. 8 JPEG produk, 6 JPEG lookbook, dan 5 gambar kategori arsip dari Fashion dipertahankan. 14 foto lokal aktif memiliki dua turunan WebP. Foto suasana dapur baru memiliki tiga ukuran WebP dan label AI. |
| Hak gambar | 64 referensi aktif berasal dari sumber dengan hak tertulis belum diverifikasi. Asal gambar dan status disimpan di snapshot. Enam visual lookbook sumber ditandai AI. |
| Identitas dan URL | `product-mapping.json` memetakan ID sumber dan jalur detail. `url-mapping.json` memetakan halaman Vercel, Pages, dan aset lama. |

Script migrasi memakai URL listing marketplace sebagai identitas duplikat, mempertahankan URL offer mentah, dan menyimpan ID Fashion serta Home Living. Salinan asli termasuk harga promosi, rating, dan metadata lain tetap ada di commit sumber dan backup. Rekonstruksi baseline memakai `node scripts/migrate.mjs <klon-home> <klon-fashion>`. Jalankan perintah itu di worktree terpisah karena ia menulis snapshot awal, sedangkan penambahan harian memakai Muse.

Pemeriksaan referensi menemukan 64 jalur aktif yang unik, sehingga tidak ada sumber gambar aktif yang perlu digabung. Artefak hasil build sekitar 7,5 MiB termasuk JPEG lama yang URL-nya dipertahankan.

Pemeriksaan HTTP HEAD untuk semua 50 URL CDN produk Home Living mengembalikan HTTP 200 dan tipe `image/jpeg`. Hasil ini membuktikan URL dapat dilayani saat audit, sedangkan hak penggunaan tetap menunggu bukti.

Beranda, halaman kategori, dan pencarian kini memakai kelompok penelusuran yang sama. Home Living menampilkan Dapur, Penyimpanan, Organizer, Kebersihan, dan Dekorasi. Fashion menampilkan Atasan, Dress, dan Tas. Kelompok asal tetap tercatat di snapshot; ID dan URL produk dipertahankan. Rincian hak aset dan verifikasi affiliate ada di [Verifikasi sebelum cutover](CUTOVER-VERIFICATION.md).
