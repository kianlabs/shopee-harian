import { z } from 'zod';
import { existsSync, realpathSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const text = z.string().trim().min(1).max(16000);
const slug = z.string().max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const id = z.string().max(120).regex(/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/);
const https = z.url({ protocol: /^https$/ }).max(2048).refine((address) => {
  const url = new URL(address);
  return !url.username && !url.password && !url.port;
}, 'URL HTTPS tanpa kredensial atau port khusus');
const date = z.iso.date();
const timestamp = z.iso.datetime({ offset: true });
const status = z.enum(['draft', 'published', 'archived']);
const evidence = z.array(https).min(1).max(30);
const ids = z.array(id).max(100);
const localImage = z.string().max(300).regex(/^\/images\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:avif|webp|jpe?g|png)$/);
const image = z.strictObject({
  path: z.union([localImage, https]),
  source: https,
  rights: z.enum(['pending', 'licensed', 'owned']),
  rightsEvidence: https.optional(),
  alt: text.optional(),
  aiModified: z.boolean().optional(),
});
const offer = z.strictObject({
  url: https,
  marketplace: z.literal('Shopee'),
  merchant: text.optional(),
  verification: z.enum(['unverified', 'verified']),
  verifiedAt: timestamp.optional(),
});
const price = z.strictObject({
  amount: z.number().int().positive().max(1_000_000_000),
  currency: z.literal('IDR'),
  checkedAt: date,
  from: z.boolean().optional(),
});
const common = {
  id,
  slug,
  category: slug,
  status,
  evidence,
  createdAt: timestamp.optional(),
  updatedAt: z.union([date, timestamp]).optional(),
  legacyCategory: slug.optional(),
};
export const productSchema = z.strictObject({
  ...common,
  name: text,
  subcategory: slug,
  comparisonType: slug.nullable(),
  brand: text.optional(),
  description: text.optional(),
  specifications: z.record(z.string().min(1).max(120), text).optional(),
  useCases: z.array(text).max(20).optional(),
  advantages: z.array(text).max(20).optional(),
  limitations: z.array(text).max(20).optional(),
  editorialRecommendation: text.optional(),
  referencePrice: price.nullable(),
  sourceReviews: z.strictObject({ count: z.number().int().nonnegative(), recordedAt: date }).optional(),
  sourceUrl: https,
  images: z.array(image).max(20),
  offers: z.array(offer).max(20),
  verification: z.enum(['source-only', 'unverified', 'verified']),
});
export const contentSchema = z.strictObject({
  ...common,
  type: z.enum(['guide', 'lookbook', 'collection', 'comparison', 'recommendation', 'article']),
  title: text,
  description: text,
  author: text.optional(),
  publishedAt: date.optional(),
  productIds: ids,
  alternativeIds: ids.optional(),
  relatedIds: ids.optional(),
  hero: image.optional(),
  occasion: text.optional(),
  style: text.optional(),
  sections: z.array(z.strictObject({heading: text, text})).max(50).optional(),
  seo: z.strictObject({ title: text.optional(), description: text.optional() }).optional(),
});
const categorySchema = z.strictObject({
  id: slug,
  name: text,
  title: text,
  description: text,
  subcategories: z.record(slug, text),
  status: z.enum(['draft', 'published']),
  evidence,
  image: image.optional(),
});
export const siteSchema = z.strictObject({
  version: z.literal(1),
  products: z.array(productSchema).max(30000),
  content: z.array(contentSchema).max(30000),
  categories: z.record(slug, categorySchema).optional(),
});
export const proposalIdSchema = z.string().min(3).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const operation = z.discriminatedUnion('entity', [
  z.strictObject({ entity: z.literal('product'), record: productSchema }),
  z.strictObject({ entity: z.literal('content'), record: contentSchema }),
  z.strictObject({ entity: z.literal('category'), record: categorySchema }),
]);
export const proposalSchema = z.strictObject({
  version: z.literal(1),
  id: proposalIdSchema,
  reason: text,
  proposedAt: timestamp,
  operations: z.array(operation).min(1).max(150),
});

const builtinCategories = new Map([
  ['home-living', new Set(['dapur', 'organizer', 'kebersihan'])],
  ['fashion', new Set(['atasan', 'dress', 'tas'])],
]);
const protectedAffiliateId = '11369851901';
const categoryViews = new Set(['about', 'favorites', '404', 'search', 'compare', 'guides', 'products',
  'collections', 'lookbooks', 'kategori', 'outfit', 'produk', 'privacy', 'faq', 'disclosure',
  'dapur', 'organizer', 'kebersihan', 'images', 'sitemap-index', 'robots']);
const allowedRemoteImages = new Set(['down-id.img.susercontent.com']);

function sku(address) {
  const url = new URL(address);
  if (url.origin !== 'https://shopee.co.id' || url.search || url.hash || url.username || url.password) return null;
  return /^\/product\/(\d+\/\d+)\/?$/.exec(url.pathname)?.[1] ?? null;
}

function validOffer(offer, identity) {
  const url = new URL(offer.url);
  const {searchParams} = url;
  const required = ['origin_link', 'affiliate_id', 'sub_id'];
  const keys = Array.from(searchParams.keys());
  if (url.origin !== 'https://s.shopee.co.id' || url.pathname !== '/an_redir' ||
      url.hash || keys.length !== required.length ||
      required.some((key) => searchParams.getAll(key).length !== 1)) return false;
  if (searchParams.get('affiliate_id') !== protectedAffiliateId ||
      !/^[a-zA-Z0-9_-]+$/.test(searchParams.get('sub_id'))) return false;
  try {
    return identity && sku(searchParams.get('origin_link')) === identity;
  } catch {
    return false;
  }
}

function checkImage(media, label, errors, root) {
  if (media.path.startsWith('/')) {
    const publicRoot = resolve(root, 'public');
    const file = resolve(publicRoot, '.' + media.path);
    if (!existsSync(file) || !realpathSync(file).startsWith(realpathSync(publicRoot) + sep) || !statSync(file).isFile()) {
      errors.push(label + ' memiliki aset lokal yang hilang atau di luar folder public');
    }
  } else if (!allowedRemoteImages.has(new URL(media.path).hostname)) {
    errors.push(label + ' menggunakan host gambar yang belum diizinkan');
  }
}

function unique(values, label, errors) {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value)) errors.push(label + ' duplikat ' + value);
    seen.add(value);
  }
}

function categoryCanPublish(categories, key) {
  return builtinCategories.has(key) || (Object.hasOwn(categories, key) && categories[key]?.status === 'published');
}
function parse(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(result.error.issues.map((issue) => (issue.path.join('.') || 'root') + ' — ' + issue.message).join('\n'));
  }
  return result.data;
}

export function validateSite(document, root = process.cwd()) {
  const site = parse(siteSchema, document);
  const errors = [];
  unique([...site.products, ...site.content].map(({id}) => id.toLowerCase()), 'ID katalog', errors);
  unique(site.products.map(({slug}) => slug), 'Slug produk', errors);
  const section = (type) => ['lookbook', 'collection'].includes(type) ? type : 'guides';
  unique(site.content.map(({slug, type}) => section(type) + '/' + slug), 'URL konten', errors);
  unique(site.products.map(({sourceUrl}) => sku(sourceUrl)).filter(Boolean), 'Identitas Shopee', errors);
  const categories = site.categories ?? {};
  const byProduct = new Map(site.products.map((row) => [row.id, row]));
  const byContent = new Map(site.content.map((row) => [row.id, row]));

  for (const [key, category] of Object.entries(categories)) {
    if (category.id !== key || builtinCategories.has(key) || categoryViews.has(key)) {
      errors.push('Kategori baru tidak valid atau memakai jalur yang sudah ada: ' + key);
    }
    if (category.image) checkImage(category.image, key, errors, root);
    if (category.status === 'published' &&
        (!site.products.some((item) => item.category === key && item.status === 'published') ||
         !site.content.some((item) => item.category === key && item.status === 'published'))) {
      errors.push(key + ' memerlukan produk dan konten terbit');
    }
  }

  for (const product of site.products) {
    const identity = sku(product.sourceUrl);
    const localSubcategories = builtinCategories.get(product.category);
    const custom = Object.hasOwn(categories, product.category) ? categories[product.category] : undefined;
    if (!(localSubcategories?.has(product.subcategory) || (custom && Object.hasOwn(custom.subcategories, product.subcategory)))) {
      errors.push(product.id + ' tidak memiliki kategori dan subkategori valid');
    }
    if (product.status === 'published' && (!categoryCanPublish(categories, product.category) || !product.offers.length)) {
      errors.push(product.id + ' memerlukan kategori terbit dan penawaran');
    }
    if (!identity) errors.push(product.id + ' memerlukan URL produk Shopee yang dapat dicocokkan');
    for (const entry of product.offers) {
      if (!validOffer(entry, identity)) errors.push(product.id + ' memiliki penawaran yang tidak cocok dengan identitas produk atau akun affiliate');
      if (entry.verification === 'verified' && !entry.verifiedAt) errors.push(product.id + ' memerlukan waktu verifikasi penawaran');
    }
    unique(product.offers.map(({url}) => url), product.id + ' tautan', errors);
    unique(product.images.map(({path}) => path), product.id + ' gambar', errors);
    for (const media of product.images) checkImage(media, product.id, errors, root);
  }
  for (const entry of site.content) {
    if (!(builtinCategories.has(entry.category) || Object.hasOwn(categories, entry.category)) ||
        (entry.status === 'published' && !categoryCanPublish(categories, entry.category))) {
      errors.push(entry.id + ' merujuk kategori yang tidak tersedia');
    }
    if (entry.status === 'published' && !entry.publishedAt) errors.push(entry.id + ' memerlukan tanggal terbit');
    if (entry.status === 'published' && ['collection', 'lookbook'].includes(entry.type) && !entry.productIds.length) {
      errors.push(entry.id + ' memerlukan referensi produk');
    }
    for (const [field, list] of [['productIds', entry.productIds], ['alternativeIds', entry.alternativeIds ?? []], ['relatedIds', entry.relatedIds ?? []]]) {
      unique(list, entry.id + ' ' + field, errors);
      const registry = field === 'relatedIds' ? byContent : byProduct;
      for (const value of list) {
        const related = registry.get(value);
        if (!related || value === entry.id || (entry.status === 'published' && related.status !== 'published')) {
          errors.push(entry.id + ' memiliki referensi tidak valid: ' + value);
        } else if (entry.type === 'lookbook' && field !== 'relatedIds' && related.category !== 'fashion') {
          errors.push(entry.id + ' memiliki referensi produk non-Fashion: ' + value);
        }
      }
    }
    if (entry.hero) checkImage(entry.hero, entry.id, errors, root);
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return site;
}

function imagesFor(record) {
  return record?.images ?? [record?.hero ?? record?.image].filter(Boolean);
}

function checkChange(previous, record) {
  if (previous?.slug && (previous.slug !== record.slug || previous.type !== record.type)) {
    throw new Error(record.id + ' tidak boleh berpindah jalur publik melalui Muse');
  }
  if (previous?.sourceUrl && sku(previous.sourceUrl) !== sku(record.sourceUrl)) {
    throw new Error(record.id + ' tidak boleh berpindah identitas produk');
  }
  if (record.status !== 'published') return;
  const fields = ['name', 'description', 'referencePrice', 'sourceReviews', 'sourceUrl', 'offers', 'images', 'hero', 'image',
    'specifications', 'brand', 'useCases', 'advantages', 'limitations', 'sections', 'productIds', 'alternativeIds'];
  if (previous && fields.some((field) => !isDeepStrictEqual(previous[field], record[field])) &&
      !record.evidence.some((link) => !previous.evidence.includes(link))) {
    throw new Error(record.id + ' memerlukan referensi bukti baru untuk fakta atau aset yang berubah');
  }
  if (record.type && previous?.status !== 'published' && !record.author) {
    throw new Error(record.id + ' memerlukan atribusi penulis untuk penerbitan konten baru');
  }
  if (record.type === 'lookbook' && previous?.status !== 'published' &&
      (record.productIds.length < 2 || !record.hero || !record.occasion || !record.style)) {
    throw new Error(record.id + ' memerlukan foto, minimal dua produk, kesempatan dan gaya');
  }
  if (record.referencePrice && !isDeepStrictEqual(previous?.referencePrice, record.referencePrice) &&
      previous?.referencePrice?.checkedAt > record.referencePrice.checkedAt) {
    throw new Error(record.id + ' tanggal cek harga lebih lama dari catatan yang ada');
  }
  for (const media of imagesFor(record)) {
    const unchangedPublished = previous?.status === 'published' &&
      imagesFor(previous).some((entry) => isDeepStrictEqual(entry, media));
    if (!unchangedPublished && (media.rights === 'pending' || !media.rightsEvidence || !media.alt)) {
      throw new Error(record.id + ' memerlukan bukti hak penggunaan dan teks alternatif untuk aset baru');
    }
  }
  for (const entry of record.offers ?? []) {
    const unchangedPublished = previous?.status === 'published' &&
      previous.offers.some((row) => isDeepStrictEqual(row, entry));
    if (!unchangedPublished && entry.verification !== 'verified') {
      throw new Error(record.id + ' memerlukan verifikasi manual untuk penawaran baru atau berubah');
    }
  }
}

export function applyProposal(current, document, root = process.cwd()) {
  const proposal = parse(proposalSchema, document);
  const candidate = structuredClone(current);
  const diff = [];
  const seen = new Set();
  for (const {entity, record} of proposal.operations) {
    const key = entity + ':' + record.id;
    if (seen.has(key)) throw new Error('Operasi duplikat ' + key);
    seen.add(key);
    let before;
    if (entity === 'category') {
      if (builtinCategories.has(record.id) || categoryViews.has(record.id)) throw new Error('Kategori dicadangkan: ' + record.id);
      candidate.categories ??= {};
      before = Object.hasOwn(candidate.categories, record.id) ? candidate.categories[record.id] : undefined;
      candidate.categories[record.id] = record;
    } else {
      const list = entity === 'product' ? candidate.products : candidate.content;
      const index = list.findIndex(({id}) => id === record.id);
      before = list[index];
      if (index < 0) list.push(record);
      else list[index] = record;
    }
    checkChange(before, record);
    if (!isDeepStrictEqual(before, record)) {
      diff.push({entity, id:record.id, before:before ?? null, after:record,
        fields: [...new Set([...Object.keys(before ?? {}), ...Object.keys(record)])]
          .filter((field) => !isDeepStrictEqual(before?.[field], record[field]))});
    }
  }
  if (!diff.length) throw new Error('Proposal tidak mengubah data');
  return {proposal, diff, candidate:validateSite(candidate, root)};
}
