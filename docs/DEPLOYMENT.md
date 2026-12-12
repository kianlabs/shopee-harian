# Deployment

Target produksi kandidat adalah proyek GitHub Pages yang sudah ada di `https://kianlabs.github.io/shopee-harian/`. Konfigurasi origin dan base path ada di `src/config/brand.mjs`. Build tidak memerlukan API key atau integrasi berbayar.

## Preview dan persiapan

1. Jalankan `npm ci`, `npm run check`, `npm test`, `npm run build`, dan `npm run test:static`.
2. Jalankan preview lokal dan suite browser. GitHub Actions mengunggah artifact `harian-preview` pada branch kandidat dan pull request.
3. Tinjau [hasil verifikasi affiliate dan kebijakan publikasi gambar](CUTOVER-VERIFICATION.md) bersama pemilik. Build dapat diterbitkan menggunakan kartu teks selama bukti hak gambar belum tersedia. Konfirmasi kanal Shopee dan tinjau sample tautan sebelum mengalihkan trafik.
4. Simpan SHA terakhir yang melayani produksi, Git bundle, dan salinan aset build untuk rollback.

## Cutover setelah persetujuan pemilik

1. Tinjau PR dan gabungkan melalui repository. Workflow baru memerlukan dispatch produksi dari `main` dengan `publish_production=true`, melalui environment `github-pages`.
2. Verifikasi status halaman beranda, kategori, produk, panduan, lookbook, koleksi, pencarian, perbandingan dan favorit. Uji path lama Fashion dan 404 di host yang sebenarnya.
3. Jalankan uji klik affiliate secara manual dan tinjau laporan Shopee. Jika provider analytics sudah disetujui, verifikasi event klik dan penerimaan provider.
4. Terapkan 301 pada empat URL lama Home Living setelah verifikasi GitHub Pages. Konfigurasi yang disiapkan ada di `docs/vercel-redirects.pending.json`. Konfirmasi status, header Location, dan parameter kampanye.
5. Alihkan Muse eksternal setelah pemilik mengizinkan. Jalankan satu proposal uji hingga preview dan persetujuan lokal. Simpan sumber lama untuk rollback.

[GitHub Pages publication source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Vercel redirects](https://vercel.com/docs/project-configuration/vercel-json#redirects)

## Aset publik

Build Astro menyaring gambar berdasarkan hak yang tercatat dan memeriksa daftar aset saat menyiapkan direktori distribusi. Aset berstatus `pending` disimpan di sumber, namun tidak masuk HTML, metadata, tombol Pinterest, atau arsip build. Kandidat ini memuat ilustrasi dapur Harian dalam tiga ukuran. Foto baru dapat muncul kembali setelah data mencatat hak milik atau lisensi dengan bukti yang dapat diperiksa.
