import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { brand } from './src/config/brand.mjs';

export default defineConfig({
  site: brand.site,
  base: brand.base,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({ filter: (page) => !/\/(produk|outfit|kategori|search|compare|favorites|dapur|organizer|kebersihan)(\/|$)/.test(new URL(page).pathname.replace(brand.base, '')) }),
  ],
});
