import type { ProductCategory } from './products';

export interface CategoryMeta {
  slug: ProductCategory;
  name: string;
  shortName: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  keywords: string;
  image: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: 'gamis-kondangan',
    name: 'Gamis & Dress Kondangan / Elegan',
    shortName: 'Gamis Kondangan',
    seoTitle: 'Gamis & Dress Kondangan Elegan Pilihan Shopee',
    seoDescription:
      'Inspirasi gamis kondangan, dress kondangan, dan gamis pesta elegan untuk wanita Indonesia. Cek harga dan detail produk langsung di Shopee.',
    intro:
      'Koleksi gamis kondangan dan dress pesta dengan potongan anggun untuk acara formal, resepsi, maupun hari raya. Semua pilihan dikurasi dari toko Shopee terpercaya dengan ulasan pembeli yang baik.',
    keywords: 'gamis kondangan, dress kondangan, gamis pesta',
    image: '/images/products/adibabyara-qadija-dress.jpg',
  },
  {
    slug: 'gamis-daily',
    name: 'Gamis & Dress Daily / Casual',
    shortName: 'Gamis Daily',
    seoTitle: 'Gamis & Dress Daily Casual Nyaman di Shopee',
    seoDescription:
      'Kurasi gamis daily, dress casual, dan gamis santai berbahan adem untuk aktivitas harian. Langsung cek harga terbaru di Shopee.',
    intro:
      'Pilihan gamis daily dan dress santai berbahan adem yang nyaman dipakai seharian untuk aktivitas kasual, jalan santai, atau silaturahmi keluarga.',
    keywords: 'gamis daily, dress casual, gamis santai',
    image: '/images/lookbook/kategori-gamis-daily.jpg',
  },
  {
    slug: 'atasan-casual',
    name: 'Atasan Casual',
    shortName: 'Atasan Casual',
    seoTitle: 'Atasan Casual & Blouse Wanita Pilihan Shopee',
    seoDescription:
      'Inspirasi atasan casual wanita, kaos oversized, cardigan rajut, dan blouse casual pilihan Shopee Harian untuk gaya harian yang rapi.',
    intro:
      'Pilihan atasan casual wanita mulai dari kaos oversized heavyweight, tunik etnik, cardigan rajut, hingga blouse renda yang mudah dipadupadankan untuk kuliah maupun hangout.',
    keywords: 'atasan casual wanita, blouse casual',
    image: '/images/products/jipclo-kaos-oversized-16s.jpg',
  },
  {
    slug: 'atasan-kantor',
    name: 'Atasan Kantor / Korean / Formal',
    shortName: 'Atasan Kantor',
    seoTitle: 'Blouse Kantor & Atasan Korean Formal di Shopee',
    seoDescription:
      'Rekomendasi blouse kantor, atasan korean, dan cardigan formal rapi untuk kerja dan meeting. Cek harga dan rating asli di Shopee.',
    intro:
      'Kurasi blouse kantor, cardigan ala Korean style, dan atasan formal yang rapi namun tetap nyaman dipakai sepanjang jam kerja hingga acara semi-formal.',
    keywords: 'blouse kantor, atasan korean, blouse formal',
    image: '/images/products/midun-asria-cardigan.jpg',
  },
  {
    slug: 'one-set',
    name: 'One Set',
    shortName: 'One Set',
    seoTitle: 'One Set & Setelan Wanita Praktis di Shopee',
    seoDescription:
      'Inspirasi one set wanita dan setelan serasi yang praktis tanpa ribet padu padan. Cek ketersediaan dan harga terbaru langsung di Shopee.',
    intro:
      'Setelan one set wanita dengan potongan rapi dan warna harmonis untuk kamu yang ingin tampil serasi dalam sekejap tanpa bingung memadukan atasan dan bawahan.',
    keywords: 'one set wanita, setelan wanita',
    image: '/images/lookbook/kategori-one-set.jpg',
  },
  {
    slug: 'bawahan',
    name: 'Bawahan Rok & Celana',
    shortName: 'Rok & Celana',
    seoTitle: 'Rok & Celana Wanita Highwaist Pilihan Shopee',
    seoDescription:
      'Pilihan rok wanita dan celana wanita potongan rapi yang mudah dipadukan dengan atasan kasual maupun kantor. Cek harga langsung di Shopee.',
    intro:
      'Rekomendasi rok midi, rok plisket, dan celana kulot berpotongan rapi yang serasi dipadukan dengan berbagai atasan casual maupun blouse kantor.',
    keywords: 'rok wanita, celana wanita',
    image: '/images/lookbook/kategori-bawahan.jpg',
  },
  {
    slug: 'tas',
    name: 'Tas Wanita',
    shortName: 'Tas Wanita',
    seoTitle: 'Tas Wanita & Tas Selempang Minimalis di Shopee',
    seoDescription:
      'Kurasi tas wanita, tas selempang, dan shoulder bag kulit sintetis yang awet dan elegan untuk harian hingga kondangan di Shopee.',
    intro:
      'Koleksi tas wanita mulai dari sling bag hingga shoulder bag berdesain minimalis yang muat kebutuhan harian sekaligus mempercantik tampilan outfit.',
    keywords: 'tas wanita, tas selempang',
    image: '/images/products/bostanten-emma-bag.jpg',
  },
  {
    slug: 'sepatu',
    name: 'Sepatu & Sandal Wanita',
    shortName: 'Sepatu & Sandal',
    seoTitle: 'Sepatu & Sandal Wanita Nyaman di Shopee',
    seoDescription:
      'Kurasi sepatu wanita, flat shoes, mules, dan sandal wanita yang empuk dan serasi untuk aktivitas kerja, hangout, dan kondangan.',
    intro:
      'Pilihan sepatu flat, mules, dan sandal wanita dengan sol nyaman untuk menemani langkah dari aktivitas harian hingga acara spesial.',
    keywords: 'sepatu wanita, sandal wanita',
    image: '/images/lookbook/kategori-sepatu.jpg',
  },
  {
    slug: 'hijab',
    name: 'Hijab',
    shortName: 'Hijab',
    seoTitle: 'Hijab Segi Empat & Pashmina Pilihan Shopee',
    seoDescription:
      'Rekomendasi hijab segi empat dan hijab pashmina berbahan ringan, mudah dibentuk, dan cocok untuk berbagai warna outfit harian.',
    intro:
      'Pilihan hijab segi empat dan pashmina berbahan ringan yang tegak di dahi dan mudah dipadukan dengan warna-warna outfit editorial harian.',
    keywords: 'hijab segi empat, hijab pashmina',
    image: '/images/lookbook/kategori-hijab.jpg',
  },
];

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}
