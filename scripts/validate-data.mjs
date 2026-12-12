import { readFileSync } from 'node:fs';
import { validateSite } from './muse-schema.mjs';

try {
  const site = validateSite(JSON.parse(readFileSync('src/data/site.json', 'utf8')));
  console.log(`Valid: ${site.products.length} produk, ${site.content.length} konten, skema v${site.version}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
