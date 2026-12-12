# Design system Harian

Beranda membuka edisi dengan bidang teks di kiri dan foto dapur serta inset lookbook di kanan. Kategori dan editorial memakai keluarga serif yang sama, dengan ukuran judul yang turun hingga viewport 320 piksel. Susunan halaman berubah menjadi satu kolom untuk konten panjang pada layar sempit.

| Token | Nilai |
| --- | --- |
| Latar | `--paper #faf7ef`, `--surface #f0eadd` |
| Teks | `--ink #24251d`, `--muted #5c5d50` |
| Aksi | `--olive #3e462c`, fokus `#82501b` |
| Pendukung | `--rule #d7cfc0`, `--accent #dfc58f` |
| Judul | Georgia dengan fallback serif |
| Isi dan kontrol | Font sistem sans-serif |
| Spasi horizontal | `--gutter` 16–64 px |
| Spasi bagian | `--section` 44–100 px |
| Radius, bayangan, animasi | Token `--radius`, `--shadow`, dan `--motion` |
| Breakpoint | 360 px untuk tombol kartu, 680 px untuk grid, 830 px untuk navigasi |

Header, breadcrumbs, kartu produk dan editorial, penampil gambar, CTA, pengungkapan affiliate, serta footer dipakai lintas kategori. Label visual pada gambar AI ikut terbaca pada tautan hero. Foto inset menggunakan bagian atas gambar sebagai titik fokus. Tombol Favorit dan Bandingkan memakai `aria-pressed`, perubahan hasil memakai status, menu seluler mendukung Escape, dan tabel lebar dapat digulir secara lokal.
