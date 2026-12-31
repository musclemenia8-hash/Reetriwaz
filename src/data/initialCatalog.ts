import type { Category, Product, StoreSettings } from '../types/store';

export const BRAND_ASSETS = {
  logoCrestUrl: '/assets/brand/reet-riwaz-crest.png',
  logoFullUrl: '/assets/brand/reet-riwaz-logo-tight.png',
};

export const BRAND_CONTACT = {
  brandName: 'Reet Riwaz',
  phoneDisplay: '+91 94122 82522',
  phoneHref: 'tel:+919412282522',
  email: 'manishtradersksj@gmail.com',
  emailHref: 'mailto:manishtradersksj@gmail.com',
  address: 'Soron Gate Main Market Road, Tarora, Kasganj, Uttar Pradesh 207123, India',
  instagramHandle: '@reetriwaz2025',
  instagramUrl: 'https://www.instagram.com/reetriwaz2025/',
  facebookHandle: 'reetriwaz2025',
  // Set only after the owner supplies the exact verified Facebook profile URL.
  facebookUrl: '' as string,
};

// Exact Hero Multimedia Sequence (all 3 videos cropped cleanly to 9:14 to remove bottom Gemini watermark):
// 1. First video (6s curated segment) — Beige Medallion Crimson Border Saree
// 2. Second video (6s curated segment) — Ivory Folk Figurine Multicolour Saree
// 3. Third video (6s curated segment) — BLACK Saree (Heritage Motif Border)
export const HERO_DEFAULT_VIDEOS = [
  {
    src: '/assets/videos/hero-1-beige-medallion.mp4',
    label: 'Floral Border Sarees',
    categorySlug: 'floral-border-sarees',
    productSlug: 'beige-medallion-crimson-border-saree',
  },
  {
    src: '/assets/videos/hero-2-ivory-folk.mp4',
    label: 'Heritage Motif Sarees',
    categorySlug: 'heritage-motif-sarees',
    productSlug: 'ivory-folk-figurine-multicolour-saree',
  },
  {
    src: '/assets/videos/hero-3-black-saree.mp4',
    label: 'Black Heritage Saree',
    categorySlug: 'heritage-motif-sarees',
    productSlug: 'charcoal-heritage-motif-border-saree',
  },
];

// Photographs displayed immediately AFTER the 3 hero videos inside the SAME unified carousel
export const HERO_DEFAULT_PHOTOS = [
  {
    src: '/assets/aistudio/1798619075534_784940b2.jpg',
    label: 'Beige & Black Floral Mustard Border Saree',
    productSlug: 'beige-black-floral-mustard-border-saree',
  },
  {
    src: '/assets/aistudio/1798619075490_95279ddc.jpg',
    label: 'Black Floral Crimson Border Saree',
    productSlug: 'black-floral-crimson-border-saree',
  },
  {
    src: '/assets/aistudio/1798619075513_8df23032.jpg',
    label: 'Beige & Crimson Geometric Border Saree',
    productSlug: 'beige-crimson-geometric-border-saree',
  },
  {
    src: '/assets/aistudio/1798619075380_996a57fb.jpg',
    label: 'Cream & Blue Leaf Print Saree',
    productSlug: 'cream-blue-leaf-print-saree',
  },
];

// Four product-only (NO-MODEL) photographs for the 2x2 editorial collage below the hero banner
export const EDITORIAL_COLLAGE_ITEMS = [
  {
    src: '/assets/aistudio/1798619075534_784940b2.jpg',
    alt: 'Beige and black floral saree with mustard border',
    productSlug: 'beige-black-floral-mustard-border-saree',
  },
  {
    src: '/assets/aistudio/1798619075490_95279ddc.jpg',
    alt: 'Black floral saree with crimson red border',
    productSlug: 'black-floral-crimson-border-saree',
  },
  {
    src: '/assets/aistudio/1798619075413_08cbc52f.jpg',
    alt: 'Charcoal heritage motif saree with figurative pallu',
    productSlug: 'charcoal-heritage-motif-border-saree',
  },
  {
    src: '/assets/aistudio/1798619075513_8df23032.jpg',
    alt: 'Beige saree with crimson geometric flame-edge border',
    productSlug: 'beige-crimson-geometric-border-saree',
  },
];

export const ANNOUNCEMENT_MESSAGES = [
  'Premium Traditional Wear.',
  'Pan India Delivery.',
  'Assured Shipping.',
  'Quality You Can Trust.',
];

export const INITIAL_STORE_SETTINGS: StoreSettings = {
  brandLogoUrl: '/assets/brand/reet-riwaz-crest.png',
  newArrivalsVideoUrl: '',
  bestSellersVideoUrl: '',
  discountBanner1Headline: 'Grace Woven in Every Drape',
  discountBanner1Subtext:
    'Special introductory boutique pricing across our initial curated saree edit. Pan India delivery available.',
  discountBanner2Headline: 'Timeless Silhouettes, Direct from Our Boutique',
  discountBanner2Subtext:
    'Explore all curated arrivals in our boutique collection with assured dispatch from Kasganj.',
  heroVideoUrls: [],
  heroPhotoUrls: [],
};

// Four real categories derived from the supplied saree photographs.
// Live counts update automatically from the central product catalogue.
export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-floral-border-sarees',
    name: 'Floral Border Sarees',
    slug: 'floral-border-sarees',
    description:
      'Traditional sarees featuring intricate floral motifs paired with bold contrasting borders and woven-look pallus.',
    imageUrl: '/assets/aistudio/1798619075534_784940b2.jpg',
    displayOrder: 1,
  },
  {
    id: 'cat-striped-border-sarees',
    name: 'Striped Border Sarees',
    slug: 'striped-border-sarees',
    description:
      'Minimalist traditional drapes defined by structured linear borders and refined striped pallu detailing.',
    imageUrl: '/assets/aistudio/1798619074380_f5b7cb89.png',
    displayOrder: 2,
  },
  {
    id: 'cat-heritage-motif-sarees',
    name: 'Heritage Motif Sarees',
    slug: 'heritage-motif-sarees',
    description:
      'Richly toned traditional sarees accented with ornate geometric borders and classic figurative pallu artwork.',
    imageUrl: '/assets/aistudio/1798619075413_08cbc52f.jpg',
    displayOrder: 3,
  },
  {
    id: 'cat-geometric-border-sarees',
    name: 'Geometric Border Sarees',
    slug: 'geometric-border-sarees',
    description:
      'Contemporary ethnic sarees balanced by crisp geometric flame-edge borders and delicate line-art pallus.',
    imageUrl: '/assets/aistudio/1798619075513_8df23032.jpg',
    displayOrder: 4,
  },
];

// Primary product-only flat-lay photo IDs (no model) mapped to existing products
// so existing Firestore records can also be safely updated without altering prices/descriptions.
export const ORIGINAL_FLATLAY_UPDATES: Record<string, string> = {
  'rr-saree-01': '/assets/aistudio/1798619075534_784940b2.jpg',
  'rr-saree-03': '/assets/aistudio/1798619075490_95279ddc.jpg',
  'rr-saree-04': '/assets/aistudio/1798619075413_08cbc52f.jpg',
  'rr-saree-05': '/assets/aistudio/1798619075513_8df23032.jpg',
};

// Batch 01 (existing 5 preserved verbatim in name, price, description, SKU, category)
// with supplied original product-only (no-model) photographs placed FIRST as primary image.
// Plus Batch 02 (4 newly supplied distinct sarees — prices set to 0 until confirmed by owner).
export const INITIAL_PRODUCTS: Product[] = [
  // ---- EXISTING BATCH 01 (5 PRODUCTS) ----
  {
    id: 'rr-saree-01',
    sku: 'RR-SR-001',
    name: 'Beige & Black Floral Mustard Border Saree',
    slug: 'beige-black-floral-mustard-border-saree',
    categoryId: 'cat-floral-border-sarees',
    mainImage: '/assets/aistudio/1798619075534_784940b2.jpg',
    galleryImages: [
      '/assets/aistudio/1798619075534_784940b2.jpg',
      '/assets/aistudio/1798619074496_ada7aded.png',
      '/assets/aistudio/1798619074466_5f23eea3.png',
      '/assets/aistudio/1798619074438_6011644b.png',
    ],
    shortDescription:
      'Natural beige body with dense black floral patterning, framed by a warm mustard border and bold striped pallu.',
    description:
      'A poised traditional saree combining a textured beige base with black botanical motifs along the pleats and drape. Finished with a warm mustard yellow border and broad alternating black-and-mustard bands across the pallu for a dignified daytime or festive appearance.',
    designInfo:
      'Textured beige body, black floral print panels, mustard yellow border, alternating black and mustard striped pallu.',
    fabricInfo: '',
    careInstructions: '',
    originalPrice: 4000,
    discountedPrice: 2699,
    inStock: true,
    isNewArrival: true,
    isBestSeller: false,
    batchLabel: 'Batch 01',
    createdBy: 'initial-catalogue',
  },
  {
    id: 'rr-saree-02',
    sku: 'RR-SR-002',
    name: 'Mustard Gold Striped Border Saree',
    slug: 'mustard-gold-striped-border-saree',
    categoryId: 'cat-striped-border-sarees',
    mainImage: '/assets/aistudio/1798619074380_f5b7cb89.png',
    galleryImages: [
      '/assets/aistudio/1798619074380_f5b7cb89.png',
      '/assets/aistudio/1798619074398_ae419b6d.png',
      '/assets/aistudio/1798619074415_2291c739.png',
    ],
    shortDescription:
      'Warm mustard gold textured drape accented with dark olive-charcoal parallel borders and crisp linear pallu stripes.',
    description:
      'An understated classic in rich mustard gold with a subtle linear surface texture throughout the drape. Framed by dark olive-charcoal parallel borders and rhythmic multi-stripe detailing along the pallu, ideal for effortless traditional elegance.',
    designInfo:
      'Solid textured mustard gold body, dark olive-charcoal striped borders, rhythmic parallel bands on the pallu.',
    fabricInfo: '',
    careInstructions: '',
    originalPrice: 4000,
    discountedPrice: 2649,
    inStock: true,
    isNewArrival: true,
    isBestSeller: false,
    batchLabel: 'Batch 01',
    createdBy: 'initial-catalogue',
  },
  {
    id: 'rr-saree-03',
    sku: 'RR-SR-003',
    name: 'Black Floral Crimson Border Saree',
    slug: 'black-floral-crimson-border-saree',
    categoryId: 'cat-floral-border-sarees',
    mainImage: '/assets/aistudio/1798619075490_95279ddc.jpg',
    galleryImages: [
      '/assets/aistudio/1798619075490_95279ddc.jpg',
      '/assets/aistudio/1798619074752_f6ee0f69.png',
      '/assets/aistudio/1798619075058_e35c9a45.png',
      '/assets/aistudio/1798619074689_3a10fe5b.png',
    ],
    shortDescription:
      'Deep black ground adorned with soft beige-gold floral motifs and framed by a vivid crimson red border and pallu.',
    description:
      'A striking contrast saree pairing a deep black body decorated with all-over warm beige floral motifs against a crisp, solid crimson red border. The broad crimson pallu is paneled with floral framing, creating a balanced and timeless silhouette.',
    designInfo:
      'All-over beige-gold floral motifs on a deep black base, wide textured crimson red borders, paneled crimson pallu.',
    fabricInfo: '',
    careInstructions: '',
    originalPrice: 4000,
    discountedPrice: 2699,
    inStock: true,
    isNewArrival: true,
    isBestSeller: false,
    batchLabel: 'Batch 01',
    createdBy: 'initial-catalogue',
  },
  {
    id: 'rr-saree-04',
    sku: 'RR-SR-004',
    name: 'Charcoal Heritage Motif Border Saree',
    slug: 'charcoal-heritage-motif-border-saree',
    categoryId: 'cat-heritage-motif-sarees',
    mainImage: '/assets/aistudio/1798619075413_08cbc52f.jpg',
    galleryImages: [
      '/assets/aistudio/1798619075413_08cbc52f.jpg',
      '/assets/aistudio/1798619075010_678af1f8.png',
      '/assets/aistudio/1798619075034_fddca5b0.png',
      '/assets/aistudio/1798619074718_2b9aa465.png',
    ],
    shortDescription:
      'Rich charcoal drape embellished with warm beige geometric borders, floral bands, and traditional figurative pallu motifs.',
    description:
      'Distinguished by its heritage detailing, this deep charcoal saree showcases finely patterned beige borders, repeating floral medallions along the pleats, and classic traditional figurine artwork across the pallu panel.',
    designInfo:
      'Textured charcoal body, beige geometric temple-inspired border, banded floral pleats, figurative motif pallu.',
    fabricInfo: '',
    careInstructions: '',
    originalPrice: 4000,
    discountedPrice: 2700,
    inStock: true,
    isNewArrival: true,
    isBestSeller: false,
    batchLabel: 'Batch 01',
    createdBy: 'initial-catalogue',
  },
  {
    id: 'rr-saree-05',
    sku: 'RR-SR-005',
    name: 'Beige & Crimson Geometric Border Saree',
    slug: 'beige-crimson-geometric-border-saree',
    categoryId: 'cat-geometric-border-sarees',
    mainImage: '/assets/aistudio/1798619075513_8df23032.jpg',
    galleryImages: [
      '/assets/aistudio/1798619075513_8df23032.jpg',
      '/assets/aistudio/1798619074562_d3e9c481.png',
      '/assets/aistudio/1798619074593_6390b5a5.png',
      '/assets/aistudio/1798619074529_e24990ee.png',
    ],
    shortDescription:
      'Natural beige body accentuated by crimson flame-edge geometric borders and delicate white floral line-art on the pallu.',
    description:
      'A graceful two-tone saree blending a warm beige textured ground with dramatic crimson red geometric peaks along the lower pleats and border. Completed with a crimson pallu lined with subtle cream floral line-art.',
    designInfo:
      'Warm beige textured body, jagged crimson red geometric edge border, floral line-art crimson pallu.',
    fabricInfo: '',
    careInstructions: '',
    originalPrice: 4000,
    discountedPrice: 2650,
    inStock: true,
    isNewArrival: true,
    isBestSeller: false,
    batchLabel: 'Batch 01',
    createdBy: 'initial-catalogue',
  },

  // ---- NEW BATCH 02 (4 DISTINCT PRODUCTS — Original Product-Only Photo FIRST, zero invented prices/fabric) ----
  {
    id: 'rr-saree-06',
    sku: 'RR-SR-006',
    name: 'Beige Medallion Crimson Border Saree',
    slug: 'beige-medallion-crimson-border-saree',
    categoryId: 'cat-floral-border-sarees',
    mainImage: '/assets/aistudio/1798619075308_4eb5c251.jpg',
    galleryImages: [
      '/assets/aistudio/1798619075308_4eb5c251.jpg',
    ],
    shortDescription:
      'Textured beige saree patterned with dark floral medallions and finished with a deep crimson red border and pallu.',
    description:
      'Visual listing created from supplied product photography. Official name, pricing, fabric composition, and care instructions will be updated upon boutique confirmation.',
    designInfo:
      'Beige textured ground with dark floral paisley medallions, striped border accents, and solid crimson red border and pallu panel.',
    fabricInfo: '',
    careInstructions: '',
    originalPrice: 0,
    discountedPrice: 0,
    inStock: true,
    isNewArrival: true,
    isBestSeller: false,
    batchLabel: 'Batch 02',
    createdBy: 'initial-catalogue',
  },
  {
    id: 'rr-saree-07',
    sku: 'RR-SR-007',
    name: 'Champagne & Purple Floral Motif Saree',
    slug: 'champagne-purple-floral-motif-saree',
    categoryId: 'cat-floral-border-sarees',
    mainImage: '/assets/aistudio/1798619075442_1d7f8b78.jpg',
    galleryImages: [
      '/assets/aistudio/1798619075442_1d7f8b78.jpg',
      '/assets/aistudio/1798619074897_ebda69a7.png',
      '/assets/aistudio/1798619074986_d2480c3e.png',
      '/assets/aistudio/1798619074924_093dd60a.png',
    ],
    shortDescription:
      'Pale gold textured saree dotted with purple floral motifs, transitioning into a shaded purple border and patterned pallu.',
    description:
      'Visual listing created from supplied product photography. Official name, pricing, fabric composition, and care instructions will be updated upon boutique confirmation.',
    designInfo:
      'Textured champagne-gold body with scattered purple floral motifs, gradient purple edge border, and ivory line-art purple pallu.',
    fabricInfo: '',
    careInstructions: '',
    originalPrice: 0,
    discountedPrice: 0,
    inStock: true,
    isNewArrival: true,
    isBestSeller: false,
    batchLabel: 'Batch 02',
    createdBy: 'initial-catalogue',
  },
  {
    id: 'rr-saree-08',
    sku: 'RR-SR-008',
    name: 'Ivory Folk Figurine Multicolour Saree',
    slug: 'ivory-folk-figurine-multicolour-saree',
    categoryId: 'cat-heritage-motif-sarees',
    mainImage: '/assets/aistudio/1798619075466_94f27b7c.jpg',
    galleryImages: [
      '/assets/aistudio/1798619075466_94f27b7c.jpg',
      '/assets/aistudio/1798619074866_ff927c74.png',
      '/assets/aistudio/1798619074953_9314bde1.png',
      '/assets/aistudio/1798619074658_343314e0.png',
      '/assets/aistudio/1798619074833_bee5aa7d.png',
    ],
    shortDescription:
      'Off-white textured saree featuring colourful folk figurine motifs, black serrated borders, and striped mustard-magenta bands.',
    description:
      'Visual listing created from supplied product photography. Official name, pricing, fabric composition, and care instructions will be updated upon boutique confirmation.',
    designInfo:
      'Ivory textured ground with multicolour folk dancer motifs, black temple-edge border, and striped teal, mustard, and magenta pallu bands.',
    fabricInfo: '',
    careInstructions: '',
    originalPrice: 0,
    discountedPrice: 0,
    inStock: true,
    isNewArrival: true,
    isBestSeller: false,
    batchLabel: 'Batch 02',
    createdBy: 'initial-catalogue',
  },
  {
    id: 'rr-saree-09',
    sku: 'RR-SR-009',
    name: 'Cream & Blue Leaf Print Saree',
    slug: 'cream-blue-leaf-print-saree',
    categoryId: 'cat-floral-border-sarees',
    mainImage: '/assets/aistudio/1798619075380_996a57fb.jpg',
    galleryImages: [
      '/assets/aistudio/1798619075380_996a57fb.jpg',
      '/assets/aistudio/1798619075347_92802fca.jpg',
    ],
    shortDescription:
      'Natural cream textured saree accented with delicate blue leaf vine prints and a broad solid blue border and pallu.',
    description:
      'Visual listing created from supplied product photography. Official name, pricing, fabric composition, and care instructions will be updated upon boutique confirmation.',
    designInfo:
      'Cream textured base with scattered blue botanical leaf vines, broad solid blue border, and metallic-accent striped pallu.',
    fabricInfo: '',
    careInstructions: '',
    originalPrice: 0,
    discountedPrice: 0,
    inStock: true,
    isNewArrival: true,
    isBestSeller: false,
    batchLabel: 'Batch 02',
    createdBy: 'initial-catalogue',
  },
];
