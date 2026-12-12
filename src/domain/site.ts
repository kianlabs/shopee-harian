import data from '../data/site.json';
import { hasPublicationRights } from './media.mjs';
import { withBase } from '../utils/paths';

export interface Media {
  path: string;
  source: string;
  rights: 'pending' | 'licensed' | 'owned';
  rightsEvidence?: string;
  alt?: string;
  aiModified?: boolean;
}
export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  subcategory: string;
  legacyCategory?: string;
  comparisonType: string | null;
  description?: string;
  brand?: string;
  specifications?: Record<string, string>;
  useCases?: string[];
  advantages?: string[];
  limitations?: string[];
  editorialRecommendation?: string;
  referencePrice: {amount: number; currency: 'IDR'; checkedAt?: string; from?: boolean} | null;
  sourceReviews?: {count: number; recordedAt: string};
  sourceUrl: string;
  images: Media[];
  offers: {url: string; merchant?: string; marketplace: string; verification: string}[];
  status: string;
}
export interface Entry {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  type: 'guide' | 'lookbook' | 'collection' | 'comparison' | 'recommendation' | 'article';
  productIds: string[];
  alternativeIds?: string[];
  relatedIds?: string[];
  hero?: Media;
  author?: string;
  publishedAt?: string;
  updatedAt?: string;
  occasion?: string;
  style?: string;
  legacyCategory?: string;
  sections?: {heading: string; text: string}[];
  seo?: {title?: string; description?: string};
  status: string;
}
// Keep the source taxonomy in the snapshot for migration and publication tooling.
const homeBrowseGroups = new Map([
  ['P-1106667928-26554171111', 'dekorasi'],
  ['P-1542975957-42372695695', 'dekorasi'],
  ['P-857136196-25765272260', 'dekorasi'],
  ['P-3417517-24629851778', 'kebersihan'],
  ['P-369346857-27680627689', 'penyimpanan'],
  ['P-1001893000-22342849965', 'penyimpanan'],
  ['P-1001893000-23851220047', 'penyimpanan'],
  ['P-281272694-4851331170', 'penyimpanan'],
]);
export const products = (data.products as Product[])
  .filter(({status}) => status === 'published')
  .map((product) => ({
    ...product,
    images: product.images.filter(hasPublicationRights),
    subcategory: product.category === 'home-living'
      ? homeBrowseGroups.get(product.id) ?? product.subcategory
      : product.subcategory,
  }));
export const entries = (data.content as Entry[])
  .filter(({status}) => status === 'published')
  .map((entry) => ({...entry, hero: hasPublicationRights(entry.hero) ? entry.hero : undefined}));
interface Category {
  name: string;
  title: string;
  description: string;
  subcategories: Record<string, string>;
  image?: Media;
}
const expandedCategories = (data as {categories?: Record<string, Category & {status: string}>}).categories ?? {};
export const categories: Record<string, Category> = {
  ...Object.fromEntries(Object.entries(expandedCategories)
    .filter(([, value]) => value.status === 'published')
    .map(([key, value]) => [key, {...value, image: hasPublicationRights(value.image) ? value.image : undefined}])),
  'home-living': {
    name: 'Home Living', title: 'Ruang yang bekerja untukmu.',
    description: 'Peralatan dapur, penyimpanan, dekorasi, dan perlengkapan bersih-bersih untuk rumah sehari-hari.',
    subcategories: {dapur: 'Dapur', penyimpanan: 'Penyimpanan', organizer: 'Organizer', kebersihan: 'Kebersihan', dekorasi: 'Dekorasi'},
    image: {path:'/images/editorial/ruang-harian.webp', source:'Ilustrasi Harian', rights:'owned', aiModified:true, alt:'Ilustrasi dapur dengan rak kayu dan wadah kaca'} as Media,
  },
  fashion: {
    name: 'Fashion', title: 'Gaya untuk hari-harimu.',
    description: 'Dari gaya kerja hingga kondangan, temukan padu padan dan produk untuk berbagai kesempatan.',
    subcategories: {atasan: 'Atasan', dress: 'Dress', tas: 'Tas'},
    image: entries.find(({id}) => id === 'look-kantor-asria-ayana')?.hero,
  },
};
export const categoryName = (key: string) => categories[key as keyof typeof categories]?.name ?? key;
export function subcategoryName(category: string, key: string) {
  const options: Record<string, string> = categories[category as keyof typeof categories]?.subcategories;
  return options?.[key] ?? key;
}
export const entryLabels = { guide:'Panduan', lookbook:'Lookbook', collection:'Koleksi', comparison:'Perbandingan', recommendation:'Rekomendasi', article:'Artikel' };
export const entryGroups = { guide:'guides', lookbook:'lookbooks', collection:'collections', comparison:'guides', recommendation:'guides', article:'guides' };
export const productHref = (product: Product) => withBase('/products/' + product.slug + '/');
export const entryHref = (entry: Entry) => withBase('/' + entryGroups[entry.type] + '/' + entry.slug + '/');
const byId = new Map(products.map((product) => [product.id, product]));
export const productsFor = (ids: string[]) => ids.flatMap((id) => byId.get(id) ?? []);
export const rupiah = (amount: number) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
}).format(amount);
export const dateLabel = (date: string) => new Intl.DateTimeFormat('id-ID', {
  dateStyle:'long', timeZone:'UTC',
}).format(new Date(date));
export const priceLabel = (price: Product['referencePrice']) =>
  price ? (price.from ? 'Mulai ' : '') + rupiah(price.amount) : 'Cek harga di Shopee';

export function entryBudget(entry: Entry) {
  if (entry.legacyCategory === 'tas') return null;
  const selection = productsFor(entry.productIds);
  return selection.length && selection.every(({referencePrice}) => referencePrice && !referencePrice.from)
    ? selection.reduce((sum, item) => sum + item.referencePrice!.amount, 0) : null;
}

export const comparisonGroup = (product: Product) => product.comparisonType
  ? product.category + ':' + product.comparisonType
  : undefined;
const groupCounts = new Map<string, number>();
for (const product of products) {
  const group = comparisonGroup(product);
  if (group) groupCounts.set(group, (groupCounts.get(group) ?? 0) + 1);
}
export const comparableProducts = products.filter((product) => {
  const group = comparisonGroup(product);
  return group && (groupCounts.get(group) ?? 0) >= 2;
});
export function compareChoice(product: Product) {
  return comparableProducts.includes(product) ? comparisonGroup(product) : undefined;
}
export const activeCategories = Object.entries(categories).filter(([key]) =>
  products.some(({category}) => category === key) && entries.some(({category}) => category === key)
);

export function subcategoryGroups(category: string) {
  return Object.entries(categories[category]?.subcategories ?? {}).flatMap(([key, label]) => {
    const items = products.filter((product) => product.category === category && product.subcategory === key);
    return items.length ? [{key, label, items}] : [];
  });
}

export function categorySearchHref(category: string, subcategory?: string) {
  const filters = new URLSearchParams({category, type: 'product'});
  if (subcategory) filters.set('sub', subcategory);
  return withBase('/search/?' + filters);
}
