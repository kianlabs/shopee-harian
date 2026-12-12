import { readFileSync } from 'node:fs';
import { hasPublicationRights } from '../domain/media.mjs';

const readJson = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const site = readJson('../data/site.json');
const variants = readJson('../data/responsive-images.json');

const media = [
  ...site.products.filter(({status}) => status === 'published').flatMap(({images}) => images),
  ...site.content.filter(({status}) => status === 'published').map(({hero}) => hero),
  ...Object.values(site.categories ?? {}).filter(({status}) => status === 'published').map(({image}) => image),
];
const editorialAssets = [
  '/images/editorial/ruang-harian.webp',
  '/images/editorial/ruang-harian-medium.webp',
  '/images/editorial/ruang-harian-small.webp',
];
export const publicImagePaths = new Set(editorialAssets);
for (const image of media.filter(hasPublicationRights)) {
  if (!image.path.startsWith('/images/')) continue;
  publicImagePaths.add(image.path);
  for (const variant of Object.values(variants[image.path] ?? {})) publicImagePaths.add(variant);
}
