export type ProductCategory =
  | 'gamis-kondangan'
  | 'gamis-daily'
  | 'atasan-casual'
  | 'atasan-kantor'
  | 'one-set'
  | 'bawahan'
  | 'tas'
  | 'sepatu'
  | 'hijab';

export interface Product {
  id: string; // slug unik, contoh: 'jipclo-kaos-oversized-16s'
  name: string;
  price: number; // harga dalam Rupiah (tanpa titik/koma)
  originalPrice?: number; // harga coret bila ada diskon
  rating: number; // contoh: 4.9
  soldCount?: string; // contoh: '2rb+ terjual'
  category: ProductCategory;
  image: string; // path lokal, contoh: '/images/products/jipclo-kaos-oversized-16s.jpg'
  affiliateLink: string; // link affiliate Shopee terverifikasi
  shopName?: string;
  description?: string;
  isFeatured?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  isAiModified?: boolean;
}

export const PRODUCTS: Product[] = [
  {
    id: 'jipclo-kaos-oversized-16s',
    name: 'JipClo Kaos Polos Oversized Heavyweight 16s',
    price: 98000,
    originalPrice: 119000,
    rating: 4.9,
    category: 'atasan-casual',
    image: '/images/products/jipclo-kaos-oversized-16s.jpg',
    affiliateLink:
      'https://s.shopee.co.id/an_redir?origin_link=https%3A%2F%2Fshopee.co.id%2Fproduct%2F42390193%2F9900462321?&affiliate_id=11369851901&sub_id=threadsfashionjipclo16s20261128',
    shopName: 'Jipclo Official Shop',
    description:
      'Kaos polos oversized berbahan katun heavyweight 16s yang tebal, adem, dan jatuh rapi dengan potongan boxy cut. Mudah dipadukan dengan celana kulot atau rok midi untuk tampilan harian minimalis.',
    isFeatured: true,
    isBestSeller: true,
  },
  {
    id: 'bostanten-emma-bag',
    name: 'Bostanten Emma Bag',
    price: 165999,
    rating: 4.9,
    category: 'tas',
    image: '/images/products/bostanten-emma-bag.jpg',
    affiliateLink:
      'https://s.shopee.co.id/an_redir?origin_link=https%3A%2F%2Fshopee.co.id%2Fproduct%2F482802246%2F28652377885?&affiliate_id=11369851901&sub_id=threadsfashionbostantenemma20261128',
    shopName: 'Bostanten Official Shop',
    description:
      'Tas wanita multifungsi dari kulit sintetis PU yang dapat dipakai sebagai sling bag maupun shoulder bag. Desainnya ringkas dan bersih sehingga cocok untuk outfit kasual hingga acara kondangan.',
    isFeatured: true,
    isBestSeller: true,
  },
  {
    id: 'hody-ayana-bag',
    name: 'Hody AYANA Bag',
    price: 134000,
    originalPrice: 229000,
    rating: 4.9,
    category: 'tas',
    image: '/images/products/hody-ayana-bag.jpg',
    affiliateLink:
      'https://s.shopee.co.id/an_redir?origin_link=https%3A%2F%2Fshopee.co.id%2Fproduct%2F218087753%2F19089153931?&affiliate_id=11369851901&sub_id=threadsfashionhodyayana20261128',
    shopName: 'Hody Official Shop',
    description:
      'Tas selempang lokal berbahan kulit sintetis halus dengan siluet modern yang ringan dibawa seharian. Pilihan aman untuk melengkapi gaya smart casual kantor maupun jalan santai.',
    isFeatured: true,
    isBestSeller: true,
  },
  {
    id: 'midun-asria-cardigan',
    name: 'Midun.project Asria Flowers Cardigan',
    price: 161099,
    rating: 4.9,
    category: 'atasan-kantor',
    image: '/images/products/midun-asria-cardigan.jpg',
    affiliateLink:
      'https://s.shopee.co.id/an_redir?origin_link=https%3A%2F%2Fshopee.co.id%2Fproduct%2F41922859%2F41662355950?&affiliate_id=11369851901&sub_id=threadsfashionmidunasria20261128',
    shopName: 'Midun.project Official',
    description:
      'Cardigan rajut motif bunga bernuansa Korean style dengan detail rapi yang memberi kesan feminin dan profesional. Nyaman dijadikan outer kantor maupun atasan utama dengan kancing penuh.',
    isFeatured: true,
    isNew: true,
    isBestSeller: true,
  },
  {
    id: 'hiza-keyko-tunic',
    name: 'HIZA Keyko Tunic (Blouse Etnik)',
    price: 129630,
    rating: 4.8,
    category: 'atasan-casual',
    image: '/images/products/hiza-keyko-tunic.jpg',
    affiliateLink:
      'https://s.shopee.co.id/an_redir?origin_link=https%3A%2F%2Fshopee.co.id%2Fproduct%2F33239640%2F29630523349?&affiliate_id=11369851901&sub_id=threadsfashionhizakeyko20261128',
    shopName: 'hiza.official',
    description:
      'Blouse tunik bermotif etnik modern dengan potongan longgar yang sopan dan nyaman dipakai seharian. Cocok untuk aktivitas harian, pengajian, hingga acara keluarga semi-formal.',
    isNew: true,
  },
  {
    id: 'jdf-livia-top-renda',
    name: 'JDF - ON - LIVIA Top Renda Blouse Wanita Motif Kotak',
    price: 34901,
    originalPrice: 80000,
    rating: 4.6,
    category: 'atasan-casual',
    image: '/images/products/jdf-livia-top-renda.jpg',
    affiliateLink:
      'https://s.shopee.co.id/an_redir?origin_link=https%3A%2F%2Fshopee.co.id%2Fproduct%2F128973635%2F52510482643?&affiliate_id=11369851901&sub_id=threadsfashionliviatop20261128',
    shopName: 'JOANAFASHION',
    description:
      'Blouse wanita motif kotak bergaya Korean style dengan aksen renda manis di bagian kerah dan lengan. Ringan, terjangkau, dan pas untuk hangout kafe atau kuliah.',
    isBestSeller: true,
  },
  {
    id: 'adibabyara-qadija-dress',
    name: 'ADIBABYARA QADIJA Dress Kondangan',
    price: 160650,
    rating: 4.9,
    category: 'gamis-kondangan',
    image: '/images/products/adibabyara-qadija-dress.jpg',
    affiliateLink:
      'https://s.shopee.co.id/an_redir?origin_link=https%3A%2F%2Fshopee.co.id%2Fproduct%2F6053166%2F29903338320?&affiliate_id=11369851901&sub_id=threadsfashionadibabyaraqadija20261128',
    shopName: 'ADIBABYARA Official',
    description:
      'Gamis dress kondangan berpotongan anggun dengan jatuhan kain yang rapi untuk acara resepsi, lamaran, maupun hari raya. Tampil elegan tanpa perlu aksesori berlebihan.',
    isFeatured: true,
    isBestSeller: true,
  },
  {
    id: 'alln-cardigan-rajut-totol',
    name: 'ALLN Knitwear Cardigan Rajut Motif Totol',
    price: 122767,
    originalPrice: 300000,
    rating: 4.8,
    soldCount: '2rb+ terjual',
    category: 'atasan-casual',
    image: '/images/products/alln-cardigan-rajut-totol.jpg',
    affiliateLink:
      'https://s.shopee.co.id/an_redir?origin_link=https%3A%2F%2Fshopee.co.id%2Fproduct%2F19285871%2F23973158665?&affiliate_id=11369851901&sub_id=threadsfashionallncardigan20261128',
    shopName: 'ALLN Knitwear',
    description:
      'Cardigan rajut motif totol dengan tekstur lembut dan ketebalan pas untuk cuaca sejuk maupun ruangan ber-AC. Mudah di-layer di atas kaos polos atau blouse kasual.',
    isNew: true,
  },
  // TAMBAHKAN PRODUK BARU DI SINI — cukup tambah satu objek baru mengikuti format di atas
];

export function formatRupiah(amount: number): string {
  return `Rp${new Intl.NumberFormat('id-ID').format(amount)}`;
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function getProductsByCategory(category: ProductCategory): Product[] {
  return PRODUCTS.filter((product) => product.category === category);
}

export function getBestSellerProducts(limit = 6): Product[] {
  return PRODUCTS.filter((product) => product.isBestSeller).slice(0, limit);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = PRODUCTS.filter(
    (item) => item.category === product.category && item.id !== product.id
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const fallback = PRODUCTS.filter(
    (item) => item.id !== product.id && !sameCategory.some((c) => c.id === item.id)
  );
  return [...sameCategory, ...fallback].slice(0, limit);
}
