# Skema konten

Konten dan produk dibangun dari snapshot versi 1 yang sama. Setiap referensi memakai ID produk stabil. [Kontrak snapshot](../muse/schema/site.v1.schema.json)

| Bidang | Isi |
|---|---|
| `id`, `slug`, `title`, `description` | Identitas, URL, judul, dan ringkasan editorial |
| `category`, `type`, `status` | Kategori, jenis konten, dan status penerbitan |
| `author`, `publishedAt`, `updatedAt` | Atribusi dan tanggal sesuai sumber. Konten baru yang diterbitkan melalui Muse membutuhkan atribusi penulis |
| `productIds`, `alternativeIds`, `relatedIds` | Produk inti, produk alternatif, dan konten terkait |
| `sections` | Bagian artikel berupa pasangan judul dan teks. Astro merender teks sebagai teks biasa |
| `occasion`, `style` | Atribut discovery untuk lookbook |
| `hero` | Gambar utama dengan asal, hak penggunaan, bukti, teks alternatif, serta keterangan AI bila berlaku |
| `evidence`, `seo` | Referensi bukti dan judul serta deskripsi SEO opsional |

Lookbook memakai `/lookbooks/<slug>/`, koleksi memakai `/collections/<slug>/`, dan panduan, rekomendasi, perbandingan editorial serta artikel memakai area `/guides/<slug>/`. Produk dan konten terbit hanya dapat merujuk pada record terbit. Lookbook baru memerlukan minimal dua produk Fashion, kesempatan, gaya, dan foto dengan hak penggunaan yang ditinjau. Jangan menebak atribusi entri lama. Perpindahan jalur konten memerlukan perubahan dan pemetaan redirect berbasis review repository.
