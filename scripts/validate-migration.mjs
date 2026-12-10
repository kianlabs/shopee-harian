import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const [home, fashion] = process.argv.slice(2);
if (!home || !fashion) throw new Error('Usage: npm run validate:migration -- HOME_CHECKOUT FASHION_CHECKOUT');

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const {products: originalHome} = read(home + '/data/products.json');
const {PRODUCTS: originalFashion} = await import(pathToFileURL(fashion + '/src/data/products.ts'));
const {OUTFITS: originalLooks} = await import(pathToFileURL(fashion + '/src/data/outfits.ts'));
const snapshot = read('src/data/site.json');
const mapping = read('docs/product-mapping.json');
const target = new Map(snapshot.products.map((product) => [product.id, product]));

for (const [original, source] of [[originalHome, 'shopeeharian'], [originalFashion, 'shopee-harian']]) {
  for (const row of original) {
    const id = row.product_id ?? row.id;
    const entries = mapping.filter((map) => map.source === source && map.sourceId === id);
    assert.equal(entries.length, 1, `Missing or ambiguous mapping: ${id}`);
    const result = target.get(entries[0].targetId);
    assert.ok(result, `Unknown product: ${id}`);
    assert.equal(entries[0].to, '/products/' + result.slug + '/');
    assert.ok(result.offers.some(({url}) => url === (row.affiliate_link ?? row.affiliateLink)), `Tracking URL changed: ${id}`);
    assert.ok(result.images.some(({path}) => path === (row.image_url ?? row.image)), `Image reference changed: ${id}`);
  }
}

for (const look of originalLooks) {
  const migrated = snapshot.content.find(({id}) => id === look.id);
  assert.ok(migrated, `Missing lookbook: ${look.id}`);
  assert.equal(migrated.slug, look.slug);
  assert.equal(migrated.hero.path, look.heroImage);
  assert.deepEqual(migrated.productIds, look.products);
  assert.deepEqual(migrated.alternativeIds, look.complementaryProducts);
}
assert.equal(mapping.length, originalHome.length + originalFashion.length);
console.log(`${mapping.length} pemetaan produk dan tautan affiliate identik. ${originalLooks.length} lookbook cocok dengan sumber.`);
