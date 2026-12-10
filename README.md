# Harian

Harian menggabungkan katalog Home Living dan editorial Fashion dalam satu situs Astro statis. Katalog berisi 58 produk, 6 lookbook sumber, 10 panduan belanja, dan 3 koleksi rumah.

## Mulai lokal

Gunakan Node 22.23.4 atau versi kompatibel yang lebih baru, npm, dan Python 3 untuk pemeriksaan artefak. Untuk QA interaktif, pasang Playwright dan Chromium di lingkungan pengujian.

```bash
npm ci
npm run dev
npm run check
npm test
npm run build
npm run test:static
npm run preview
```

Buka `http://localhost:4321/shopee-harian/`. Arahkan `python3 tests/browser.py --base http://localhost:4321/shopee-harian/ --chromium /usr/bin/chromium` ke server preview untuk pengujian browser. Argumen `--axe` menerima lokasi bundle axe-core lokal.

```bash
npm run validate:data
npm run validate:migration -- /path/to/shopeeharian /path/to/shopee-harian-baseline
npm run muse -- validate <proposal-id>
npm run muse -- dry-run <proposal-id>
npm run muse -- preview <proposal-id>
```

Gunakan [kontrak Muse](docs/MUSE-INTEGRATION.md) untuk mengubah snapshot data. [Laporan migrasi](docs/MIGRATION-REPORT.md), [hasil QA](docs/QA-REPORT.md), [deployment](docs/DEPLOYMENT.md), dan [rollback](docs/ROLLBACK.md) mendokumentasikan pekerjaan menjelang cutover.
