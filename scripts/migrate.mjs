import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const [homeDir, fashionDir] = process.argv.slice(2);
if (!homeDir || !fashionDir) throw new Error('Usage: node scripts/migrate.mjs HOME_CHECKOUT FASHION_CHECKOUT');
const homeRepo = 'https://github.com/kianlabs/shopeeharian/blob/d01e7c9eef53aa6b8090bc83565024287b4c90fc';
const fashionRepo = 'https://github.com/kianlabs/shopee-harian/blob/7c2ca95b0b1ca0747059d9ccecacdc1555ff44a5';
const { products: home } = JSON.parse(readFileSync(homeDir + '/data/products.json', 'utf8'));
const { PRODUCTS: fashion } = await import(pathToFileURL(fashionDir + '/src/data/products.ts'));
const { OUTFITS: outfits } = await import(pathToFileURL(fashionDir + '/src/data/outfits.ts'));

const idSlug = (id) => id.toLowerCase();
const fashionType = {
  'gamis-kondangan': 'dress', 'atasan-casual': 'atasan', 'atasan-kantor': 'atasan', tas: 'tas',
};
const homeTypes = [
  ['talenan', /talenan|cutting board/i], ['gelas-ukur', /gelas ukur/i],
  ['stoples', /\bjar\b/i], ['rak-panci', /rak.*panci/i],
  ['keset', /keset/i], ['cermin', /mirror|cermin/i],
  ['pisau', /pisau(?!.*slot)|\bknife\b/i], ['kotak-penyimpanan', /kotak|storage box/i],
  ['pel', /\bmop\b(?! holder)/i], ['sikat', /sikat|brush/i],
  ['lap', /microfiber/i], ['cairan-pembersih', /cleaner|spray|sabun/i],
];
const typeOf = (name, fallback) => homeTypes.find(([, pattern]) => pattern.test(name))?.[0] ?? fallback;
const assets = (path, source, aiModified = false) => [{ path, source, rights: 'pending', ...(aiModified && { aiModified }) }];
const offer = (url, merchant) => [{ url, marketplace: 'Shopee', ...(merchant && { merchant }), verification: 'unverified' }];
const sourceReviews = (row) => row.price_source === 'cek Shopee 17 Nov 2026' && Number.isInteger(row.reviews)
  ? { count: row.reviews, recordedAt: '2026-11-17' }
  : undefined;
const homeProducts = home.map((row) => ({
  id: row.product_id, slug: idSlug(row.product_id), name: row.name,
  category: 'home-living', subcategory: row.category, comparisonType: typeOf(row.name, null),
  referencePrice: row.price_source === 'cek Shopee 17 Nov 2026'
    ? { amount: row.price_min, currency: 'IDR', checkedAt: '2026-11-17', ...(row.price_display.includes('–') && { from: true }) } : null,
  sourceReviews: sourceReviews(row), sourceUrl: row.product_url, images: assets(row.image_url, row.image_url),
  offers: offer(row.affiliate_link), status: 'published', verification: 'source-only',
  evidence: [homeRepo + '/data/products.json'],
}));
const fashionEvidence = {
  'bostanten-emma-bag': { Bahan: 'Kulit sintetis PU', 'Cara pakai': 'Selempang atau bahu' },
  'hody-ayana-bag': { Bahan: 'Kulit sintetis', 'Cara pakai': 'Selempang' },
  'jipclo-kaos-oversized-16s': { Bahan: 'Katun heavyweight 16s', Potongan: 'Oversized boxy' },
  'midun-asria-cardigan': { Motif: 'Bunga', Jenis: 'Cardigan rajut' },
  'alln-cardigan-rajut-totol': { Motif: 'Totol', Jenis: 'Cardigan rajut' },
};
const fashionProducts = fashion.map((row) => ({
  id: row.id, slug: row.id, name: row.name,
  category: 'fashion', subcategory: fashionType[row.category], legacyCategory: row.category,
  comparisonType: row.category === 'atasan-casual' || row.category === 'atasan-kantor'
    ? (/cardigan/i.test(row.name) ? 'cardigan' : null) : fashionType[row.category],
  description: row.description, specifications: fashionEvidence[row.id],
  referencePrice: { amount: row.price, currency: 'IDR', checkedAt: '2026-12-01' },
  sourceUrl: new URL(new URL(row.affiliateLink).searchParams.get('origin_link')).origin +
    new URL(new URL(row.affiliateLink).searchParams.get('origin_link')).pathname,
  images: assets(row.image, fashionRepo + '/public' + row.image, row.isAiModified),
  offers: offer(row.affiliateLink, row.shopName), status: 'published', verification: 'source-only',
  evidence: [fashionRepo + '/src/data/affiliate_links.md', fashionRepo + '/src/data/products.ts'],
}));
const looks = outfits.map((row) => ({
  id: row.id, slug: row.slug, title: row.title, description: row.description,
  category: 'fashion', type: 'lookbook', legacyCategory: row.category,
  occasion: row.occasion, style: ({
    'gamis-kondangan': 'Elegan', 'atasan-kantor': 'Smart casual', 'tas': 'Minimalis',
  })[row.category] ?? (row.slug.includes('etnik') ? 'Etnik modern' : row.slug.includes('korean') ? 'Korean style' : 'Kasual'),
  publishedAt: row.publishedAt, productIds: row.products, alternativeIds: row.complementaryProducts,
  hero: assets(row.heroImage, fashionRepo + '/public' + row.heroImage, row.isAiModified)[0],
  status: 'published', evidence: [fashionRepo + '/src/data/outfits.ts'],
}));

const products = new Map();
const productMapping = [];
const canonicalId = new Map();
for (const product of [...homeProducts, ...fashionProducts]) {
  const existing = products.get(product.sourceUrl);
  if (existing) {
    existing.offers.push(...product.offers.filter((offer) => !existing.offers.some(({url}) => url === offer.url)));
    existing.images.push(...product.images.filter(({path}) => !existing.images.some((image) => image.path === path)));
    existing.evidence = [...new Set([...existing.evidence, ...product.evidence])];
  } else {
    products.set(product.sourceUrl, product);
  }
  const target = existing ?? product;
  canonicalId.set(product.id, target.id);
  productMapping.push({
    source: product.category === 'fashion' ? 'shopee-harian' : 'shopeeharian',
    sourceId: product.id, targetId: target.id, duplicate: Boolean(existing),
    from: product.category === 'fashion' ? '/produk/' + product.slug + '/' : null,
    to: '/products/' + target.slug + '/',
  });
}
const editorial = JSON.parse(readFileSync('scripts/editorial-seed.json', 'utf8'));
const canonicalize = (ids) => [...new Set(ids.map((id) => canonicalId.get(id) ?? id))];
const content = [...looks, ...editorial].map((entry) => ({
  ...entry,
  productIds: canonicalize(entry.productIds),
  ...(entry.alternativeIds && { alternativeIds: canonicalize(entry.alternativeIds) }),
}));
const snapshot = { version: 1, products: [...products.values()], content };
writeFileSync('src/data/site.json', JSON.stringify(snapshot, null, 2) + '\n');
writeFileSync('docs/product-mapping.json', JSON.stringify(productMapping, null, 2) + '\n');
