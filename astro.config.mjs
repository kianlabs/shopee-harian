import { readdir, rm } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { brand } from './src/config/brand.mjs';
import { publicImagePaths } from './src/config/publication-media.mjs';

const publicationImages = {
  name: 'harian-publication-images',
  hooks: {
    async 'astro:build:done'({dir}) {
      const root = fileURLToPath(dir);
      const imageFiles = await readdir(join(root, 'images'), {recursive: true, withFileTypes: true});
      for (const image of imageFiles) {
        if (image.isDirectory()) continue;
        const path = join(image.parentPath, image.name);
        if (!publicImagePaths.has('/' + relative(root, path))) await rm(path);
      }
    },
  },
};

export default defineConfig({
  site: brand.site,
  base: brand.base,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    publicationImages,
    sitemap({ filter: (page) => !/\/(produk|outfit|kategori|search|compare|favorites|dapur|organizer|kebersihan)(\/|$)/.test(new URL(page).pathname.replace(brand.base, '')) }),
  ],
});
