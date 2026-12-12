# Laporan QA Harian V1

Pengujian 11 Desember 2026 menggunakan Chromium 158 dan Playwright 1.65.3. Browser membuka hasil build statis dari server lokal dengan base path `/shopee-harian/`.

## Baseline dua sumber

| Sumber | Commit | Hasil build | Rute |
| --- | --- | --- | --- |
| Home Living | `d01e7c9eef53aa6b8090bc83565024287b4c90fc` | Next.js 16.4.6 menghasilkan build yang dapat dibuka dengan `next start`. ESLint berhenti dengan kode keluar 139 pada mesin uji. | 4 rute isi |
| Fashion | `7c2ca95b0b1ca0747059d9ccecacdc1555ff44a5` | Build Astro statis berhasil. | 27 halaman |

Kedua beranda mengembalikan HTTP 200. Screenshot baseline 1440px dan 390px telah diperiksa. Baseline Home Living menampilkan hitung mundur, promo, dan katalog, sementara Fashion menampilkan lookbook dengan label ilustrasi AI.

## Build, routing, dan SEO

Build menghasilkan 117 halaman. Pemeriksaan statis menguji 87 URL sitemap, 2.751 referensi internal, 141 kemunculan tautan affiliate, dan kesesuaian URL affiliate di setiap halaman produk dengan snapshot. Tautan internal yang diperiksa mencakup fragmen, aset lokal, canonical, dan tujuan redirect HTML. Pemeriksaan akhir lulus. Browser membuka halaman 404 kustom, tiga jenis URL lama, serta detail produk dan CTA dengan JavaScript dimatikan. URL uji yang tidak tersedia mengembalikan HTTP 404 dan isi halaman kustom lewat Astro Preview.

## Alur browser

Pada 390px dan 1440px, Playwright menguji navigasi keyboard dan fokus, kueri lintas produk dan editorial, filter kategori/subkategori/jenis/rentang harga, urutan harga, pemulihan filter dari URL, hasil kosong, dan reset. Alur editorial mencakup filter dan reset lookbook, Shop the Look, tujuan tautan Pinterest, panduan, serta koleksi. Uji favorit mencakup penambahan dan penghapusan lintas halaman, serta persistensi setelah memuat ulang.

Perbandingan mencakup pemilihan dua tas, penolakan produk dari jenis yang berbeda, tautan affiliate, penghapusan, URL bersama, serta menambah produk ketiga. Uji 390px memeriksa tabel dapat digeser secara horizontal tanpa membuat seluruh halaman ikut meluap.

## Analytics

Playwright menangkap 13 event browser dan memeriksa daftar metadata yang diizinkan. Klik affiliate dan Pinterest diuji dengan mencegah navigasi eksternal, sehingga laporan hanya membuktikan emisi event di browser. Atribusi marketplace, koneksi ke penyedia analytics, dan komisi memerlukan verifikasi tersendiri.

## Visual dan aksesibilitas

Pemeriksaan meliputi 10 rute pada 320, 360, 390, 430, 768, 1024, 1440, dan 1920px, dengan preferensi reduced motion aktif. Seluruh 80 kombinasi rute dan lebar lolos pemeriksaan luapan horizontal halaman dan error JavaScript. Axe menjalankan 20 pemindaian pada 390px dan 1440px tanpa temuan di rangkaian aturan WCAG A/AA yang diuji. Screenshot beranda, Home Living, Fashion, pencarian, produk, panduan, perbandingan, lookbook, koleksi, dan favorit tersedia pada 390px dan 1440px. Screenshot menu seluler diambil pada 390px.

Pemeriksaan awal menemukan perbedaan teks label yang terlihat dengan nama yang dibaca pembaca layar pada dua tautan visual hero. Pemeriksaan browser juga menemukan filter lookbook masih membatasi kartu setelah pengguna menekan reset. Pengujian ulang mengonfirmasi perbaikan kedua temuan, canonical halaman 404, cakupan halaman pengungkapan affiliate di sitemap, dan petunjuk geser tabel pada layar kecil.

Screenshot akhir diperiksa melalui lembar desktop dan seluler. Pemeriksaan mencakup keterbacaan teks, crop foto, posisi menu, hasil pencarian bergambar, serta petunjuk geser pada kolom perbandingan yang melampaui lebar layar. Lembar pemeriksaan tersimpan sebagai `after/contact-desktop.png` dan `after/contact-mobile.png`.

## Lighthouse mobile

Lighthouse 13.6.0 menguji masing-masing beranda lewat server lokal dengan preset seluler. Dua pengukuran akhir Harian dijalankan berurutan sebelum pengujian ulang Playwright pada build yang sama.

| Beranda | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home Living lama | 77 | 96 | 100 | 100 | 5,70 dtk | 0,00005 | 51,5 ms |
| Fashion lama | 77 | 95 | 100 | 100 | 6,46 dtk | 0 | 0 ms |
| Harian V1 sebelum optimasi gambar hero | 96 | 100 | 100 | 100 | 2,85 dtk | 0 | 0 ms |
| Harian V1 akhir, pengukuran 1 | 100 | 100 | 100 | 100 | 1,58 dtk | 0 | 8 ms |
| Harian V1 akhir, pengukuran 2 | 100 | 100 | 100 | 100 | 1,88 dtk | 0 | 0 ms |

Pada kedua pengukuran akhir, browser memilih foto hero 820 piksel berukuran 52.508 byte. Keempat sasaran skor Lighthouse, LCP, dan CLS tercapai pada dua pengukuran itu, dengan selisih LCP 0,30 detik. TBT adalah hasil pengujian laboratorium. INP dan Core Web Vitals dari pengguna nyata belum tersedia. Laporan JSON akhir tersimpan sebagai `after/lighthouse-final-1.json` dan `after/lighthouse-final-2.json`.

## Menjalankan ulang

```sh
npm ci
npm run build
npm run test:static
npm run preview -- --host 127.0.0.1 --port 4321
```

Di terminal terpisah, gunakan Python dengan Playwright dan salin lokasi axe yang terpasang ke argumen opsional `--axe`.

```sh
python3 -m venv /tmp/harian-qa
/tmp/harian-qa/bin/pip install playwright
/tmp/harian-qa/bin/python tests/browser.py --chromium /usr/bin/chromium
```

Bukti lokal terdapat di `.harian-evidence/qa/before/` dan `.harian-evidence/qa/after/`. Uji browser dan audit laboratorium dijalankan pada Chromium. Pengujian pembaca layar lintas browser dan pengukuran Core Web Vitals dari pengguna nyata memerlukan sesi tersendiri.

## Revisi navigasi kategori

Build revisi tetap 117 halaman dan 87 URL sitemap. Audit statis memeriksa 2.765 referensi internal serta 141 kemunculan tautan affiliate. Playwright memverifikasi jumlah produk di delapan subkategori, tautan kategori di beranda, filter Dekorasi dan Tas, serta rute lama di layar 390 dan 1440 piksel. Skor Lighthouse di atas berasal dari kandidat sebelum perubahan navigasi kategori.

## Stabilitas halaman pencarian

Pengukuran Lighthouse mobile 11 Desember 2026 pada preview lokal menemukan satu pergeseran letak utama pada pencarian. Formulir yang baru ditampilkan oleh JavaScript mendorong grid hasil ke bawah. Revisi menampilkan formulir saat HTML dirender dan mempertahankan urutan kartu bila hasil sudah berada pada posisi yang tepat.

| Halaman | Performance | Accessibility | LCP | CLS |
| --- | ---: | ---: | ---: | ---: |
| Beranda pada revisi kategori | 100 | 100 | 1,80 dtk | 0 |
| Home Living pada revisi kategori | 100 | 100 | 1,51 dtk | 0 |
| Pencarian sebelum perbaikan | 82 | 99 | 0,75 dtk | 0,370 |
| Pencarian setelah perbaikan | 100 | 100 | 0,75 dtk | 0 |
| Pencarian dengan filter Dekorasi setelah perbaikan | 100 | 100 | 0,75 dtk | 0 |

Hasil laboratorium ada di `.harian-evidence/performance/`. Rute pencarian tetap memakai `noindex, follow` agar URL filter tidak muncul dalam indeks. Regresi browser mencakup formulir yang sudah terlihat sebelum skrip selesai dimuat dan katalog yang tetap tersedia ketika JavaScript dimatikan.

## Kandidat produksi 1.0.0-rc.2

Pengujian ulang 12 Desember 2026 memeriksa 117 halaman, 87 URL sitemap, 2.292 referensi internal, dan 141 kemunculan tautan affiliate. Pemeriksaan artefak memvalidasi bahwa gambar yang masih tertunda tidak ikut dikemas atau direferensikan dalam halaman, termasuk metadata. URL foto produk lama yang disampel mengembalikan 404 dan ilustrasi dapur mengembalikan 200. Rekonsiliasi 58 tautan sumber dan enam lookbook lulus.

Playwright lulus pada 80 kombinasi halaman dan viewport dan axe melaporkan nol temuan dari 20 pemindaian. Dua belas event analitik yang muncul di build tercatat. Berbagi Pinterest untuk lookbook menunggu gambar dengan hak terverifikasi. Artefak produksi memakai kartu teks saat foto produk belum tersedia.

Lighthouse mobile memberi beranda 100 pada Performance, Accessibility, Best Practices, dan SEO, dengan LCP 1,50 detik dan CLS 0. Pencarian mendapat 100 pada tiga kategori pertama, LCP 0,75 detik, dan CLS 0. Pencarian tetap memakai `noindex` untuk mencegah URL filter masuk indeks. Hasil ini berasal dari pengujian laboratorium lokal.
