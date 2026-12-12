# Skema produk

`src/data/site.json` menyimpan produk dan konten editorial dalam satu snapshot versi 1. Skema mendukung draf, terbit, dan arsip. Build memvalidasi ID, slug, SKU marketplace, koleksi gambar, referensi bukti, dan penawaran. [Kontrak snapshot](../muse/schema/site.v1.schema.json)

| Bidang | Isi |
|---|---|
| `id`, `slug`, `name` | ID stabil lintas snapshot, segmen URL huruf kecil, nama produk |
| `category`, `subcategory`, `comparisonType` | ID kategori/subkategori dan jenis produk yang dapat dibandingkan. Isi jenis dengan `null` bila data kompatibilitas kurang |
| `brand`, `description`, `specifications` | Metadata opsional dari bukti sumber |
| `useCases`, `advantages`, `limitations`, `editorialRecommendation` | Pertimbangan yang boleh ditampilkan bila sumber mendukung |
| `referencePrice` | `amount` bilangan bulat IDR, `checkedAt` tanggal cek dari sumber, opsi `from` untuk harga mulai. Harga tanpa bukti cek bernilai `null` |
| `sourceReviews` | Jumlah ulasan historis dan tanggal catat sumber, bila tersedia |
| `images[]` | Jalur gambar, URL asal, status hak penggunaan, tautan bukti hak, teks alternatif, serta label AI jika aset dibuat atau dimodifikasi AI |
| `sourceUrl` | URL listing Shopee yang memuat ID toko dan produk. Pasangan ID menjadi dasar identitas marketplace untuk deduplikasi |
| `offers[]` | Tautan affiliate asli, marketplace, toko bila diketahui, status verifikasi, dan timestamp cek bila terverifikasi |
| `verification`, `evidence[]` | Status verifikasi produk dan tautan bukti yang digunakan editor |
| `createdAt`, `updatedAt`, `status` | Tanggal yang didukung sumber dan status penerbitan |

Penawaran terbit yang baru atau berubah memerlukan catatan verifikasi manual. Tautan hasil migrasi mempertahankan string asli dan status `unverified` sampai diperiksa. Skema menyimpan beberapa penawaran pada satu produk. Versi 1 memvalidasi penawaran aktif Shopee. Aktifkan marketplace lain melalui perubahan kontrak dan setelah asal serta tautan affiliatenya dapat diverifikasi.

Gambar warisan dengan status `pending` disimpan dalam snapshot untuk peninjauan migrasi. Aset baru dalam proposal terbit membutuhkan status `licensed` atau `owned`, bukti hak, dan teks alternatif. Reviewer memeriksa hak aset yang sudah ada sebelum cutover.
