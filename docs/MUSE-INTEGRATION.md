# Integrasi Muse

Muse mengirim proposal data v1 ke `muse/inbox/<id>.json`. Harian memeriksa kontrak JSON, duplikat identitas Shopee, referensi produk, kecocokan affiliate, dan bukti untuk klaim atau aset yang berubah. Operator meninjau diff dan hasil build sebelum menyetujui hash kandidat. [Kontrak proposal v1](../muse/schema/proposal.v1.schema.json) · [Kontrak snapshot v1](../muse/schema/site.v1.schema.json)

## Kontrak

Proposal berisi `version: 1`, `id` yang sama dengan nama file, `proposedAt` dalam format ISO dengan zona waktu, `reason`, dan satu sampai 150 `operations`. Setiap operasi berisi `entity` (`product`, `content`, atau `category`) dan `record` lengkap. Salin record dari snapshot terbaru sebelum mengusulkan perubahan. Harian memakai ID asli untuk pembaruan dan mempertahankan slug, jenis konten, serta identitas produk. Tanggal, penulis, dan atribut baru perlu bukti yang bisa ditinjau. Untuk menarik entri, ajukan status `archived` bersama pembaruan atas semua konten terbit yang masih merujuknya. Status sementara kategori ialah `draft`. Kategori baru bisa terbit setelah ada produk dan konten terbit dalam kategori tersebut.

Verifikasi struktur bekerja lokal dan deterministik. Reviewer harus membuka bukti, memastikan lisensi aset, memeriksa kondisi harga dan varian, serta memeriksa tujuan tautan baru secara manual sebelum memberi persetujuan. Tautan penawaran Shopee wajib memakai akun affiliate hasil migrasi dan mengarah ke ID toko serta produk yang sama. Persetujuan file lokal memiliki batas kepercayaan yang sama dengan akses tulis ke repositori. Dalam integrasi eksternal, berikan Muse kanal proposal dan biarkan akun reviewer mengelola langkah persetujuan serta publikasi.

## Tinjau, setujui, dan terbitkan

Jalankan dari akar repository setelah `npm ci`. Gunakan ID file tanpa ekstensi.

```sh
node scripts/muse.mjs validate proposal-id
node scripts/muse.mjs dry-run proposal-id
node scripts/muse.mjs preview proposal-id
python3 -m http.server 4175 --bind 127.0.0.1 --directory /path/preview/dari-output
node scripts/muse.mjs approve proposal-id --reviewed <sha256-dari-preview>
node scripts/muse.mjs publish proposal-id
npm run build
```

Buka `http://127.0.0.1:4175/shopee-harian/` setelah menjalankan server preview. Perintah preview membangun salinan kerja terisolasi dengan konfigurasi Astro yang sama. Lihat `muse/work/<id>/diff.json` untuk perubahan per record. Nama berkas dan hash proposal, snapshot dasar, kandidat, serta sumber build harus cocok saat penerbitan. Jika salah satunya berubah atau preview dibangun ulang, tinjau dan setujui preview baru.

Publikasi mengganti `src/data/site.json` di workspace lokal. Manifest publikasi `muse/work/publication-manifest.json` menyimpan histori perubahan, persetujuan, dan hash snapshot. Simpan salinan folder `muse/work` pada penyimpanan internal yang dapat diakses reviewer agar histori dan pemulihan tersedia lintas sesi. Untuk mengembalikan publikasi lokal terakhir yang aktif, gunakan `node scripts/muse.mjs rollback` lalu jalankan validasi dan build. Jika proses terhenti di tengah perubahan, proses berikutnya menolak menimpa transaksi tertunda. Pastikan PID di `muse/work/workflow.lock` sudah berhenti sebelum melepas kunci yang tertinggal, lalu jalankan `node scripts/muse.mjs recover`. Jika snapshot telah diedit manual di luar alur sejak publikasi terakhir, cocokkan dulu dengan riwayat sebelum melakukan pemulihan.

## Cutover automation eksternal

Tooling tersedia di branch pengembangan. Integrasi eksternal Muse baru aktif setelah konfigurasi kanal proposal dan izin reviewer diverifikasi. Setelah owner menyetujui cutover, temukan kedua tujuan write pada automation sebelumnya, catat versi dan pilihan rollback, lalu arahkan keluaran Muse ke satu inbox v1 di repository `kianlabs/shopee-harian`. Uji satu proposal di draft dan satu pembaruan dengan data nyata melalui preview nonproduksi. Setelah owner meninjau hasil, gunakan satu jalur penerbitan melalui repository canonical dan hentikan pengiriman ke repository sumber kedua. Untuk memulihkan automation, gunakan konfigurasi tujuan yang dicatat sebelum cutover dengan persetujuan owner.
