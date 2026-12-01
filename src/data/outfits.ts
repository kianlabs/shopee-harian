import type { ProductCategory } from './products';

export interface Outfit {
  id: string;
  title: string; // contoh: 'Look Kondangan Elegan: Qadija Dress + Emma Bag'
  slug: string;
  category: ProductCategory; // salah satu dari 9 kategori di Bagian 5
  heroImage: string; // foto lookbook 1000x1500 (rasio 2:3)
  description: string;
  products: string[]; // array product ID utama (2-5 produk)
  complementaryProducts: string[]; // array product ID pelengkap (2-4 produk)
  occasion: string; // contoh: 'Kondangan', 'Daily', 'Kantor'
  publishedAt: string; // format ISO YYYY-MM-DD
  isAiModified?: boolean; // true untuk foto try-on model AI Mbak Nara
}

export const OUTFITS: Outfit[] = [
  {
    id: 'look-kondangan-qadija-emma',
    title: 'Look Kondangan Elegan: Qadija Dress + Emma Bag',
    slug: 'dress-kondangan-elegan-emma-bag',
    category: 'gamis-kondangan',
    heroImage: '/images/lookbook/dress-kondangan-elegan-emma-bag.jpg',
    description:
      'Paduan gamis kondangan ADIBABYARA QADIJA yang jatuh anggun dengan Bostanten Emma Bag berdesain minimalis. Tampilan rapi untuk resepsi siang maupun malam tanpa terlihat berlebihan.',
    products: ['adibabyara-qadija-dress', 'bostanten-emma-bag'],
    complementaryProducts: ['hody-ayana-bag', 'midun-asria-cardigan'],
    occasion: 'Kondangan',
    publishedAt: '2026-12-01',
    isAiModified: true,
  },
  {
    id: 'look-kantor-asria-ayana',
    title: 'Smart Casual Kantor: Asria Flowers Cardigan + Ayana Bag',
    slug: 'smart-casual-kantor-korean-cardigan',
    category: 'atasan-kantor',
    heroImage: '/images/lookbook/smart-casual-kantor-korean-cardigan.jpg',
    description:
      'Gaya kerja ala Korean style memadukan Midun.project Asria Flowers Cardigan yang rapi dengan Hody AYANA Bag. Nyaman dipakai dari jam kantor sampai makan malam bersama rekan kerja.',
    products: ['midun-asria-cardigan', 'hody-ayana-bag'],
    complementaryProducts: ['bostanten-emma-bag', 'hiza-keyko-tunic'],
    occasion: 'Kantor',
    publishedAt: '2026-11-30',
    isAiModified: true,
  },
  {
    id: 'look-daily-jipclo-emma',
    title: 'Hangout Santai: Kaos Oversized JipClo + Emma Bag',
    slug: 'streetwear-oversized-hangout-harian',
    category: 'atasan-casual',
    heroImage: '/images/lookbook/streetwear-oversized-hangout-harian.jpg',
    description:
      'Kombinasi effortless untuk aktivitas harian memakai JipClo Kaos Polos Oversized Heavyweight 16s yang berstruktur tebal dipadukan dengan Bostanten Emma Bag agar tetap terlihat rapi.',
    products: ['jipclo-kaos-oversized-16s', 'bostanten-emma-bag'],
    complementaryProducts: ['alln-cardigan-rajut-totol', 'hody-ayana-bag'],
    occasion: 'Daily',
    publishedAt: '2026-11-29',
    isAiModified: true,
  },
  {
    id: 'look-etnik-keyko-ayana',
    title: 'Etnik Modern Harian: Keyko Tunic + Ayana Bag',
    slug: 'etnik-modern-keyko-tunic-daily',
    category: 'atasan-casual',
    heroImage: '/images/lookbook/etnik-modern-keyko-tunic-daily.jpg',
    description:
      'Tampilan sopan dan segar dengan HIZA Keyko Tunic bermotif etnik halus yang dipasangkan bersama Hody AYANA Bag. Cocok untuk kunjungan keluarga, arisan, atau kegiatan kasual rapi.',
    products: ['hiza-keyko-tunic', 'hody-ayana-bag'],
    complementaryProducts: ['bostanten-emma-bag', 'adibabyara-qadija-dress'],
    occasion: 'Daily',
    publishedAt: '2026-11-28',
    isAiModified: true,
  },
  {
    id: 'look-cafe-livia-alln',
    title: 'Korean Cafe Look: Livia Renda Blouse + Totol Cardigan',
    slug: 'korean-cafe-look-livia-blouse',
    category: 'atasan-casual',
    heroImage: '/images/lookbook/korean-cafe-look-livia-blouse.jpg',
    description:
      'Layering manis ala kafe Korea dengan JDF LIVIA Top Renda motif kotak dan ALLN Knitwear Cardigan Rajut Motif Totol, dilengkapi Bostanten Emma Bag untuk detail yang seimbang.',
    products: ['jdf-livia-top-renda', 'alln-cardigan-rajut-totol', 'bostanten-emma-bag'],
    complementaryProducts: ['hody-ayana-bag', 'jipclo-kaos-oversized-16s'],
    occasion: 'Hangout',
    publishedAt: '2026-11-27',
    isAiModified: true,
  },
  {
    id: 'look-tas-minimalis-harian',
    title: 'Pilihan Tas Minimalis: Emma Bag & Ayana Bag untuk Harian',
    slug: 'tas-minimalis-daily-ke-kantor',
    category: 'tas',
    heroImage: '/images/lookbook/tas-minimalis-daily-ke-kantor.jpg',
    description:
      'Dua rekomendasi tas selempang minimalis berbahan kulit sintetis halus yang serbaguna untuk menemani outfit kerja, kuliah, hingga acara akhir pekan.',
    products: ['bostanten-emma-bag', 'hody-ayana-bag'],
    complementaryProducts: ['midun-asria-cardigan', 'jipclo-kaos-oversized-16s'],
    occasion: 'Daily & Kantor',
    publishedAt: '2026-11-26',
    isAiModified: true,
  },
  // TAMBAHKAN OUTFIT BARU DI SINI — cukup tambah satu objek baru mengikuti format di atas
];

export function getOutfitBySlug(slug: string): Outfit | undefined {
  return OUTFITS.find((outfit) => outfit.slug === slug);
}

export function getOutfitsByCategory(category: ProductCategory): Outfit[] {
  return OUTFITS.filter((outfit) => outfit.category === category);
}

export function getRelatedOutfits(outfit: Outfit, limit = 3): Outfit[] {
  const sameCategory = OUTFITS.filter(
    (item) => item.category === outfit.category && item.id !== outfit.id
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const fallback = OUTFITS.filter(
    (item) => item.id !== outfit.id && !sameCategory.some((c) => c.id === item.id)
  );
  return [...sameCategory, ...fallback].slice(0, limit);
}
