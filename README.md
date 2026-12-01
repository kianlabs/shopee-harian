# Shopee Harian (`https://kianlabs.github.io/shopee-harian/`)

Editorial lookbook **Shop the Look** untuk inspirasi outfit perempuan Indonesia dengan tautan affiliate Shopee terverifikasi. Dibangun menggunakan **Astro (static output)** dan **Tailwind CSS** untuk kecepatan maksimal di trafik mobile Pinterest (`@215kyan`), dan di-host gratis di **GitHub Pages**.

- **URL Live:** https://kianlabs.github.io/shopee-harian/
- **Repository:** https://github.com/kianlabs/shopee-harian

---

## Menjalankan Secara Lokal

Pastikan Node.js (v20+) dan npm sudah terpasang.

```bash
# 1. Install dependensi
npm install

# 2. Jalankan server pengembangan lokal (otomatis di /shopee-harian/)
npm run dev

# 3. Build situs statis ke folder dist/
npm run build

# 4. Preview hasil build statis secara lokal
npm run preview
```

---

## Cara Menambah Produk Baru

Semua halaman (Homepage, Kategori, Outfit, dan Produk) membaca data dari file terpusat — **tidak perlu mengedit file `.astro` mana pun**.

1. Letakkan foto produk rasio `2:3` (`1000x1500`, JPG/WebP) di `public/images/products/<slug-produk>.jpg`.
2. Buka `src/data/products.ts` dan tambahkan satu objek baru di dalam array `PRODUCTS` tepat di atas komentar `// TAMBAHKAN PRODUK BARU DI SINI`:

```ts
{
  id: 'nama-slug-unik',
  name: 'Nama Produk Lengkap',
  price: 125000,
  originalPrice: 175000, // opsional
  rating: 4.9,
  soldCount: '1rb+ terjual', // opsional
  category: 'atasan-casual', // salah satu dari 9 kategori resmi
  image: '/images/products/nama-slug-unik.jpg',
  affiliateLink: 'https://s.shopee.co.id/an_redir?origin_link=...',
  shopName: 'Nama Toko Shopee',
  description: 'Deskripsi singkat produk 2-3 kalimat.',
  isFeatured: false,
  isNew: true,
  isBestSeller: false,
},
```

3. (Opsional) Jika ingin membuat lookbook outfit baru, tambahkan satu objek ke `src/data/outfits.ts` dan letakkan foto lookbook `1000x1500` di `public/images/lookbook/<slug-outfit>.jpg`.
4. Catat sumber link di `src/data/affiliate_links.md`, jalankan `npm run build` untuk verifikasi, lalu commit & push ke branch `main`.

---

## Deploy Otomatis ke GitHub Pages (Gratis)

Project ini menggunakan GitHub Pages gratis pada URL `https://kianlabs.github.io/shopee-harian/` (`base: '/shopee-harian'` di `astro.config.mjs`) tanpa custom domain.

- Setiap `git push origin main` akan memicu workflow `.github/workflows/deploy.yml` secara otomatis untuk menjalankan `npm ci`, `npm run build`, dan deploy folder `dist/` ke GitHub Pages.
- Pastikan di GitHub **Settings → Pages → Build and deployment**, sumber (**Source**) diatur ke **GitHub Actions**.

---

## Cara Klaim Situs di Pinterest (`@215kyan`)

1. Buka **Pinterest → Settings → Claimed accounts → Websites → Claim** dan masukkan `https://kianlabs.github.io/shopee-harian/`.
2. Pilih salah satu metode verifikasi:
   - **Meta tag HTML:** Salin kode verifikasi dari Pinterest, lalu ganti nilai `PASTE_KODE_VERIFIKASI_PINTEREST_DI_SINI` pada tag `<meta name="p:domain_verify" ... />` di `src/layouts/BaseLayout.astro`.
   - **File HTML:** Ganti nama dan isi file `public/pinterest-XXXXX.html` sesuai file verifikasi yang diberikan Pinterest.
3. Jalankan `npm run build`, commit & push ke `main`, tunggu workflow GitHub Pages selesai, lalu klik **Verify** di Pinterest.
