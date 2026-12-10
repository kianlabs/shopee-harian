# Analitik dan laporan affiliate

Kedua repository sumber tidak menunjukkan provider analytics yang terpasang di kode yang diaudit. Harian menyediakan kontrak tunggal lewat event `harian:analytics` di `window`. Event tersedia bagi adapter yang dipasang sebelum inisialisasi halaman. Pada kandidat ini event tidak ditransmisikan atau disimpan oleh server.

| Aktivitas | Event |
| --- | --- |
| Halaman | `page_view`, `category_view`, `product_view`, `comparison_view` |
| Discovery | `search`, `filter_applied` |
| Editorial | `lookbook_view`, `buying_guide_view`, `collection_view` |
| Tindakan | `affiliate_click`, `shop_the_look_click`, `favorite_added`, `pinterest_share` |

Payload mengizinkan `productId`, `category`, `contentId`, `pageType`, `ctaPosition`, `marketplace`, dan `campaignSource`. Pencarian mentah, pengenal perangkat, data formulir, dan seluruh URL tidak dikirim. Sumber kampanye hanya diambil dari daftar nilai yang diizinkan. Shop the Look memancarkan event khusus dan event klik affiliate yang sama, sehingga perhitungan total memakai `affiliate_click`.

Untuk mengaitkan klik dengan laporan Shopee, pilih provider setelah persetujuan, lalu agregasikan event menurut ID produk, periode UTC+7, dan posisi CTA. Gunakan `docs/product-mapping.json` untuk menghubungkan ID dengan offer di `src/data/site.json` dan cocokkan `sub_id` yang tersimpan persis dari sumber terhadap laporan Shopee. Klik keluar, transaksi, dan komisi tercatat adalah tiga metrik terpisah. Jika dua offer memakai sub-ID yang sama, lihat agregat pada level sub-ID dan beri catatan tentang atribusi produk.
