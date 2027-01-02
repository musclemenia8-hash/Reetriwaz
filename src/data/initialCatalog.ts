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

// Preserved brand campaign videos (cropped cleanly to 9:14 to remove bottom watermark).
// Links updated to the new Sarees category so zero references to removed products remain.
export const HERO_DEFAULT_VIDEOS = [
  {
    src: '/assets/videos/hero-1-beige-medallion.mp4',
    label: 'Reet Riwaz Campaign Film I',
    categorySlug: 'silk-sarees',
  },
  {
    src: '/assets/videos/hero-2-ivory-folk.mp4',
    label: 'Reet Riwaz Campaign Film II',
    categorySlug: 'banarasi-sarees',
  },
  {
    src: '/assets/videos/hero-3-black-saree.mp4',
    label: 'Reet Riwaz Campaign Film III',
    categorySlug: 'fancy-sarees',
  },
];

// Featured photographs from the new Phase 1 collection displayed after the 3 hero videos
export const HERO_DEFAULT_PHOTOS = [
  {
    src: '/assets/products/PRODUCT-001/image-01.jpg',
    label: 'PRODUCT-001',
    productSlug: 'product-001',
  },
  {
    src: '/assets/products/PRODUCT-005/image-01.jpg',
    label: 'PRODUCT-005',
    productSlug: 'product-005',
  },
  {
    src: '/assets/products/PRODUCT-007/image-01.jpg',
    label: 'PRODUCT-007',
    productSlug: 'product-007',
  },
  {
    src: '/assets/products/PRODUCT-009/image-01.jpg',
    label: 'PRODUCT-009',
    productSlug: 'product-009',
  },
];

// Four unmodified product-only photographs from the new Phase 1 collection for the 2x2 collage
export const EDITORIAL_COLLAGE_ITEMS = [
  {
    src: '/assets/products/PRODUCT-003/image-02.jpg',
    alt: 'PRODUCT-003',
    productSlug: 'product-003',
  },
  {
    src: '/assets/products/PRODUCT-007/image-02.jpg',
    alt: 'PRODUCT-007',
    productSlug: 'product-007',
  },
  {
    src: '/assets/products/PRODUCT-014/image-02.jpg',
    alt: 'PRODUCT-014',
    productSlug: 'product-014',
  },
  {
    src: '/assets/products/PRODUCT-015/image-02.jpg',
    alt: 'PRODUCT-015',
    productSlug: 'product-015',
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
    'Explore our newly uploaded boutique saree collection. Pan India delivery available.',
  discountBanner2Headline: 'Timeless Silhouettes, Direct from Our Boutique',
  discountBanner2Subtext:
    'Browse the latest Reet Riwaz saree archive with assured dispatch from Kasganj.',
  heroVideoUrls: [],
  heroPhotoUrls: [],
};

// Eight short, professional categories derived directly from the 25 updated products.
// Zero empty categories; every product belongs to its matching primary category.
export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-silk-sarees',
    name: 'Silk Sarees',
    slug: 'silk-sarees',
    description: 'HO Silk, Resham Silk, Munga Silk blend, and classic silk sarees with heritage weaving and handwork.',
    imageUrl: '/assets/products/PRODUCT-007/image-01.jpg',
    displayOrder: 1,
  },
  {
    id: 'cat-banarasi-sarees',
    name: 'Banarasi Sarees',
    slug: 'banarasi-sarees',
    description: 'Banarasi and Pure Banarasi weaves adorned with zari borders, motif work, and zarkan detailing.',
    imageUrl: '/assets/products/PRODUCT-025/image-01.jpg',
    displayOrder: 2,
  },
  {
    id: 'cat-fancy-sarees',
    name: 'Fancy Sarees',
    slug: 'fancy-sarees',
    description: 'Fancy Fabric, Salsa Fabric, and shimmering embroidered drapes suited for festive occasions.',
    imageUrl: '/assets/products/PRODUCT-020/image-01.jpg',
    displayOrder: 3,
  },
  {
    id: 'cat-satin-sarees',
    name: 'Satin Sarees',
    slug: 'satin-sarees',
    description: 'Rich Satin and Munga Satin sarees finished with border embroidery and zardozi craftsmanship.',
    imageUrl: '/assets/products/PRODUCT-013/image-01.jpg',
    displayOrder: 4,
  },
  {
    id: 'cat-tissue-sarees',
    name: 'Tissue Sarees',
    slug: 'tissue-sarees',
    description: 'Luminous Tissue Silk sarees finished with delicate pearl-work floral detailing.',
    imageUrl: '/assets/products/PRODUCT-008/image-01.jpg',
    displayOrder: 5,
  },
  {
    id: 'cat-chiffon-sarees',
    name: 'Chiffon Sarees',
    slug: 'chiffon-sarees',
    description: 'Lightweight Pure Chiffon sarees accented with scalloped thread multiwork.',
    imageUrl: '/assets/products/PRODUCT-004/image-01.jpg',
    displayOrder: 6,
  },
  {
    id: 'cat-velvet-sarees',
    name: 'Velvet Sarees',
    slug: 'velvet-sarees',
    description: 'Statement Velvet sarees detailed with zari dosi embroidery and paired with stitched blouse.',
    imageUrl: '/assets/products/PRODUCT-009/image-01.jpg',
    displayOrder: 7,
  },
  {
    id: 'cat-raw-silk-sarees',
    name: 'Raw Silk Sarees',
    slug: 'raw-silk-sarees',
    description: 'Textured Raw Silk sarees highlighted with woven buttis and vibrant thread embroidery.',
    imageUrl: '/assets/products/PRODUCT-022/image-01.jpg',
    displayOrder: 8,
  },
];

export const LEGACY_OLD_CATEGORY_IDS = [
  'cat-saree',
  'cat-floral-border-sarees',
  'cat-striped-border-sarees',
  'cat-heritage-motif-sarees',
  'cat-geometric-border-sarees',
];

interface ProductCatalogMeta {
  productCode: string;
  imageCount: number;
  batchLabel: 'Phase 1' | 'Phase 2';
  createdBy: string;
  name: string;
  categoryId: string;
  fabric: string;
  work: string;
  color: string;
  sareeType: string;
  design: string;
  occasion: string;
  price: number;
  extraHighlights?: string[];
  sizeInfo?: string;
  isCuratedPick?: boolean; // Curated selection used for both New Arrivals (10) & Best Sellers (10)
}

function formatINRPlain(amount: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount);
}

function buildProductFromMeta(meta: ProductCatalogMeta): Product {
  const lower = meta.productCode.toLowerCase();
  const galleryImages = Array.from(
    { length: meta.imageCount },
    (_, i) => `/assets/products/${meta.productCode}/image-${String(i + 1).padStart(2, '0')}.jpg`
  );
  const specLines = [
    `Fabric: ${meta.fabric}`,
    `Work: ${meta.work}`,
    `Color: ${meta.color}`,
    `Saree Type: ${meta.sareeType}`,
    `Design: ${meta.design}`,
    `Occasion: ${meta.occasion}`,
  ];
  const structuredDescription = [
    `Product Name: ${meta.name}`,
    '',
    'Product Details:',
    ...specLines.map((line) => `- ${line}`),
    '',
    `Price: ₹${formatINRPlain(meta.price)}`,
  ].join('\n');

  const highlights = [
    `Fabric: ${meta.fabric}`,
    `Work: ${meta.work}`,
    `Color: ${meta.color}`,
    ...(meta.extraHighlights || []),
  ];

  return {
    id: lower,
    productCode: meta.productCode,
    sku: meta.productCode,
    name: meta.name,
    slug: lower,
    categoryId: meta.categoryId,
    mainImage: galleryImages[0],
    galleryImages,
    shortDescription: `${meta.color} · ${meta.fabric}`,
    description: structuredDescription,
    designInfo: meta.design,
    fabricInfo: meta.fabric,
    careInstructions: '',
    highlights,
    specifications: specLines.join('\n'),
    sizeInfo: meta.sizeInfo || '',
    originalPrice: meta.price,
    discountedPrice: meta.price,
    discountPercent: 0,
    inStock: true,
    isActive: true,
    status: 'active',
    isNewArrival: Boolean(meta.isCuratedPick),
    isBestSeller: Boolean(meta.isCuratedPick),
    batchLabel: meta.batchLabel,
    createdBy: meta.createdBy,
  };
}

// Phase 1 Collection Metadata (PRODUCT-001 through PRODUCT-015 — 56 original photographs preserved)
const PHASE_1_CATALOG_META: ProductCatalogMeta[] = [
  {
    productCode: 'PRODUCT-001',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Munga Silk Kolkata Handwork Saree',
    categoryId: 'cat-silk-sarees',
    fabric: 'Matka Crepe Material with Munga Silk',
    work: 'Kolkata Handwork',
    color: 'Warm Taupe & Deep Cocoa Brown (Shaded)',
    sareeType: 'Handwork Silk Blend Saree',
    design: 'Shaded taupe-to-brown body with delicate peacock and floral handwork along the border and pallu, finished with gold tassels.',
    occasion: 'Festive & Wedding Functions',
    price: 6000,
    isCuratedPick: true,
  },
  {
    productCode: 'PRODUCT-002',
    imageCount: 3,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Green & Pink Floral Embroidered Saree',
    categoryId: 'cat-fancy-sarees',
    fabric: 'Sheer Shimmer Blend (Exact Fabric Unverified)',
    work: 'Floral Thread, Bead & Sequin Embroidery',
    color: 'Green (with Soft Pink Ombré)',
    sareeType: 'Embroidered Festive Saree',
    design: 'Soft pink-to-green ombré shimmer drape detailed with pastel floral buttis and ornate scalloped peacock border embroidery.',
    occasion: 'Festive & Daytime Celebrations',
    price: 4600,
    extraHighlights: ['Note: Exact fiber composition not specified; classified visually as Sheer Shimmer Blend'],
  },
  {
    productCode: 'PRODUCT-003',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Cream HO Silk Peacock Embroidered Saree',
    categoryId: 'cat-silk-sarees',
    fabric: 'HO Silk',
    work: 'Multicolor Resham, Bead & Sequin Border Embroidery',
    color: 'Cream',
    sareeType: 'Embroidered HO Silk Saree',
    design: 'Cream sheen body with pink, blue, and gold scalloped peacock-floral embroidery along the border and corner.',
    occasion: 'Festive & Party Wear',
    price: 2900,
  },
  {
    productCode: 'PRODUCT-004',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Pure Chiffon with Thread Multiwork Saree',
    categoryId: 'cat-chiffon-sarees',
    fabric: 'Pure Chiffon',
    work: 'Multiwork',
    color: 'Pink',
    sareeType: 'Embroidered Chiffon Saree',
    design: 'Dusty pink sheer drape with delicate all-over geometric threadwork and a scalloped multicolor floral leaf border.',
    occasion: 'Daytime Functions & Festive Wear',
    price: 2850,
    isCuratedPick: true,
  },
  {
    productCode: 'PRODUCT-005',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Sea Green Satin Embroidered Jacket Saree',
    categoryId: 'cat-satin-sarees',
    fabric: 'Satin',
    work: 'Floral Thread, Bead & Mirror-Style Border Embroidery',
    color: 'Sea Green',
    sareeType: 'Embroidered Satin Saree with Matching Jacket Blouse',
    design: 'Solid sea green satin drape accented with a detailed floral embroidered border, edge tassels, and matching heavily embroidered jacket blouse shown in photos.',
    occasion: 'Reception, Sangeet & Festive Wear',
    price: 4600,
    extraHighlights: ['Includes matching embroidered jacket-style blouse design shown in photographs'],
  },
  {
    productCode: 'PRODUCT-006',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Mehndi Fancy Embellished Border Saree',
    categoryId: 'cat-fancy-sarees',
    fabric: 'Fancy Fabric',
    work: 'Sequin, Bead & Stone Border Work',
    color: 'Mehndi',
    sareeType: 'Party Wear Fancy Saree',
    design: 'Lustrous mehndi-gold plain shimmer drape paired with a wide scalloped beaded border, tassels, and matching embellished blouse shown in photos.',
    occasion: 'Festive & Evening Party Wear',
    price: 3100,
  },
  {
    productCode: 'PRODUCT-007',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Black Resham Silk Temple Pallu Saree',
    categoryId: 'cat-silk-sarees',
    fabric: 'Resham Silk',
    work: 'Woven Gold Zari Temple & Architectural Pallu Work',
    color: 'Black',
    sareeType: 'Traditional Zari Woven Saree',
    design: 'Deep black body dotted with gold woven buttis and framed by an intricate antique-gold temple and palace motif pallu and border.',
    occasion: 'Wedding, Festive & Evening Occasions',
    price: 6300,
    isCuratedPick: true,
  },
  {
    productCode: 'PRODUCT-008',
    imageCount: 3,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Lavender Tissue Silk Pearl Work Saree',
    categoryId: 'cat-tissue-sarees',
    fabric: 'Tissue Silk',
    work: 'Pearl Work',
    color: 'Light Lavender (Lilac)',
    sareeType: 'Pearl Work Tissue Saree',
    design: 'Translucent lavender-lilac tissue silk saree covered in hand-placed pearl floral vines with a softly scalloped pearl-edged border.',
    occasion: 'Reception & Festive Evening Wear',
    price: 4400,
  },
  {
    productCode: 'PRODUCT-009',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Velvet Saree with Stitched Blouse',
    categoryId: 'cat-velvet-sarees',
    fabric: 'Velvet',
    work: 'Zari Dosi Work',
    color: 'Maroon',
    sareeType: 'Bridal / Festive Velvet Saree with Stitched Blouse',
    design: 'Rich maroon velvet drape bordered with dense zari dosi floral scrollwork and scattered buttis, accompanied by a heavily worked stitched blouse.',
    occasion: 'Bridal, Wedding & Winter Festive Wear',
    price: 7800,
    extraHighlights: ['Stitched blouse included as specified'],
    isCuratedPick: true,
  },
  {
    productCode: 'PRODUCT-010',
    imageCount: 3,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Sea Green HO Silk Elephant Thread Saree',
    categoryId: 'cat-silk-sarees',
    fabric: 'HO Silk',
    work: 'Thread Work',
    color: 'Sea Green',
    sareeType: 'Thread Work HO Silk Saree',
    design: 'Crushed-sheen sea green drape embroidered with heritage elephant motifs, delicate pink florals, a scalloped edge, and matching tassels.',
    occasion: 'Festive & Daytime Occasions',
    price: 2700,
  },
  {
    productCode: 'PRODUCT-011',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Chiku & Pink HO Silk Mirror Work Saree',
    categoryId: 'cat-silk-sarees',
    fabric: 'HO Silk',
    work: 'Mirror Work',
    color: 'Chiku and Pink Combination',
    sareeType: 'Designer Mirror Work Saree',
    design: 'Dual-tone chiku and pink combination adorned with extensive mirror work, embroidered peacock and floral motifs, and matching worked blouse shown in photos.',
    occasion: 'Wedding, Reception & Sangeet',
    price: 9400,
    extraHighlights: ['Color combination: Chiku and Pink'],
    isCuratedPick: true,
  },
  {
    productCode: 'PRODUCT-012',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Pink Salsa Striped Bead Work Saree',
    categoryId: 'cat-fancy-sarees',
    fabric: 'Salsa Fabric',
    work: 'Bead Work',
    color: 'Pink',
    sareeType: 'Beaded Party Wear Saree',
    design: 'Soft mauve-pink shimmering striped pattern finished with beaded border detailing and a matching beaded blouse piece shown in photos.',
    occasion: 'Reception, Cocktail & Party Wear',
    price: 5500,
  },
  {
    productCode: 'PRODUCT-013',
    imageCount: 3,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Rani Munga Satin Zardozi Work Saree',
    categoryId: 'cat-satin-sarees',
    fabric: 'Munga Satin',
    work: 'Zardozi Work',
    color: 'Rani',
    sareeType: 'Zardozi Handwork Satin Saree',
    design: 'Vibrant rani pink satin-sheen drape featuring intricate gold-and-silver zardozi floral vine embroidery along the border, scattered buttis, and edge tassels.',
    occasion: 'Wedding, Bridal Trousseau & Festive Wear',
    price: 8500,
    isCuratedPick: true,
  },
  {
    productCode: 'PRODUCT-014',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Black Silk Multicolor Border Saree',
    categoryId: 'cat-silk-sarees',
    fabric: 'Silk',
    work: 'Multicolor Floral & Geometric Embroidery with Mirror-Style Accents',
    color: 'Black',
    sareeType: 'Embroidered Silk Saree',
    design: 'Deep black base highlighted by vibrant red, mustard, blue, and ivory geometric-floral embroidery with reflective mirror-style accents and tassels.',
    occasion: 'Festive, Sangeet & Cultural Occasions',
    price: 5500,
  },
  {
    productCode: 'PRODUCT-015',
    imageCount: 4,
    batchLabel: 'Phase 1',
    createdBy: 'phase-1-upload',
    name: 'Light Purple Silk Scalloped Paisley Saree',
    categoryId: 'cat-silk-sarees',
    fabric: 'Silk',
    work: 'Multicolor Paisley Embroidery & Sequin Accents',
    color: 'Light Purple',
    sareeType: 'Embroidered Silk Saree',
    design: 'Soft light purple base detailed with orange, pink, and blue scalloped paisley medallions, delicate floral borders, subtle sequin accents, and orange tassels.',
    occasion: 'Festive & Wedding Functions',
    price: 5500,
  },
];

// Phase 2 Collection Metadata (PRODUCT-016 through PRODUCT-025 — 40 original photographs preserved)
const PHASE_2_CATALOG_META: ProductCatalogMeta[] = [
  {
    productCode: 'PRODUCT-016',
    imageCount: 4,
    batchLabel: 'Phase 2',
    createdBy: 'phase-2-upload',
    name: 'Mustard Yellow Zari Border Embroidered Saree',
    categoryId: 'cat-fancy-sarees',
    fabric: 'Sheer Shimmer Blend (Exact Fabric Unverified)',
    work: 'Woven Gold Zari Border & Floral Corner Embroidery',
    color: 'Mustard Yellow',
    sareeType: 'Festive Embroidered Saree',
    design: 'Luminous mustard yellow drape framed with a broad floral antique-gold woven zari border, yellow tassels, and a silver-blue-purple floral corner motif.',
    occasion: 'Haldi, Festive & Daytime Celebrations',
    price: 3200,
    isCuratedPick: true,
    extraHighlights: ['Note: Exact fiber composition not specified; classified visually as Sheer Shimmer Blend'],
  },
  {
    productCode: 'PRODUCT-017',
    imageCount: 4,
    batchLabel: 'Phase 2',
    createdBy: 'phase-2-upload',
    name: 'Rani HO Silk Floral Thread Saree',
    categoryId: 'cat-silk-sarees',
    fabric: 'HO Silk',
    work: 'Multicolor Floral Thread Embroidery',
    color: 'Rani',
    sareeType: 'Embroidered HO Silk Saree',
    design: 'Rich rani pink body decorated all over with vibrant blue, grey, peach, pink, and green botanical floral thread embroidery and a dense embroidered border.',
    occasion: 'Festive & Wedding Functions',
    price: 3800,
  },
  {
    productCode: 'PRODUCT-018',
    imageCount: 4,
    batchLabel: 'Phase 2',
    createdBy: 'phase-2-upload',
    name: 'Blue Banarasi Bird Motif Saree',
    categoryId: 'cat-banarasi-sarees',
    fabric: 'Banarasi',
    work: 'Woven Zari Border & Embroidered Bird-in-Circle Motifs',
    color: 'Blue',
    sareeType: 'Banarasi Motif Saree',
    design: 'Muted slate blue drape featuring scattered gold circular medallions accented with red-pink-yellow bird motifs, antique-gold woven border, and tassels.',
    occasion: 'Festive & Daytime Gatherings',
    price: 2500,
  },
  {
    productCode: 'PRODUCT-019',
    imageCount: 4,
    batchLabel: 'Phase 2',
    createdBy: 'phase-2-upload',
    name: 'Cream HO Silk Multiwork Scalloped Saree',
    categoryId: 'cat-silk-sarees',
    fabric: 'HO Silk',
    work: 'Multiwork',
    color: 'Cream',
    sareeType: 'Multiwork HO Silk Saree',
    design: 'Soft cream sheer-finish drape featuring scalloped borders embroidered with pastel paisley, elephant, and peacock motifs accented with subtle beads and sequins.',
    occasion: 'Festive & Daytime Celebrations',
    price: 2900,
  },
  {
    productCode: 'PRODUCT-020',
    imageCount: 4,
    batchLabel: 'Phase 2',
    createdBy: 'phase-2-upload',
    name: 'Pink Fancy Multiwork Shimmer Saree',
    categoryId: 'cat-fancy-sarees',
    fabric: 'Fancy Fabric',
    work: 'Multiwork',
    color: 'Pink',
    sareeType: 'Designer Fancy Shimmer Saree',
    design: 'Dusty rose-pink shimmering drape woven with metallic floral buttis and finished with an ornate scalloped multiwork floral thread and zari border.',
    occasion: 'Reception, Engagement & Festive Wear',
    price: 7400,
    isCuratedPick: true,
  },
  {
    productCode: 'PRODUCT-021',
    imageCount: 4,
    batchLabel: 'Phase 2',
    createdBy: 'phase-2-upload',
    name: 'Firozi Banarasi Contrast Border Saree',
    categoryId: 'cat-banarasi-sarees',
    fabric: 'Banarasi',
    work: 'Woven Zari Border & Beaded Floral Motif Work',
    color: 'Firozi (Turquoise)',
    sareeType: 'Banarasi Saree',
    design: 'Cool metallic-sheen firozi (turquoise) Banarasi weave framed with pink and orange contrast border stripes, woven zari pallu, and a beaded pink floral motif.',
    occasion: 'Festive & Family Celebrations',
    price: 2800,
  },
  {
    productCode: 'PRODUCT-022',
    imageCount: 4,
    batchLabel: 'Phase 2',
    createdBy: 'phase-2-upload',
    name: 'Peach Raw Silk Lotus Thread Work Saree',
    categoryId: 'cat-raw-silk-sarees',
    fabric: 'Raw Silk',
    work: 'Thread Work',
    color: 'Peach',
    sareeType: 'Embroidered Raw Silk Saree',
    design: 'Soft champagne-peach raw silk drape dotted with subtle woven gold buttis and finished with bold red-maroon lotus thread embroidery and matching tassels.',
    occasion: 'Festive, Puja & Traditional Gatherings',
    price: 5200,
    isCuratedPick: true,
  },
  {
    productCode: 'PRODUCT-023',
    imageCount: 4,
    batchLabel: 'Phase 2',
    createdBy: 'phase-2-upload',
    name: 'Gujri Banarasi Kalamkari Border Saree',
    categoryId: 'cat-banarasi-sarees',
    fabric: 'Banarasi',
    work: 'Woven Buttis & Kalamkari-Style Elephant/Bird Border',
    color: 'Gujri',
    sareeType: 'Traditional Banarasi Saree',
    design: 'Warm gujri (rose-coral) Banarasi weave adorned with delicate dot buttis and a multicolor kalamkari-inspired border and pallu with elephant and bird motifs.',
    occasion: 'Festive & Traditional Functions',
    price: 4600,
  },
  {
    productCode: 'PRODUCT-024',
    imageCount: 4,
    batchLabel: 'Phase 2',
    createdBy: 'phase-2-upload',
    name: 'Cream HO Silk Floral Vine Saree',
    categoryId: 'cat-silk-sarees',
    fabric: 'HO Silk',
    work: 'Floral Vine Thread Embroidery & Woven Gold Zari Border',
    color: 'Cream',
    sareeType: 'Embroidered HO Silk Saree',
    design: 'Ivory-cream HO silk drape patterned with pink, orange, and green botanical floral vine embroidery, framed by a woven gold border and pink edge tassels.',
    occasion: 'Daytime Functions & Festive Wear',
    price: 3000,
  },
  {
    productCode: 'PRODUCT-025',
    imageCount: 4,
    batchLabel: 'Phase 2',
    createdBy: 'phase-2-upload',
    name: 'Rust Pure Banarasi Zarkan Work Saree',
    categoryId: 'cat-banarasi-sarees',
    fabric: 'Pure Banarasi',
    work: 'Zarkan Work',
    color: 'Rust / Burnt Orange',
    sareeType: 'Pure Banarasi Zarkan Saree',
    design: 'Rich rust / burnt orange Pure Banarasi shimmer drape highlighted with sparkling zarkan-work leaf motifs across the pallu and border, finished with dark tassels.',
    occasion: 'Festive, Evening & Wedding Celebrations',
    price: 2700,
    isCuratedPick: true,
  },
];

export const INITIAL_PHASE_1_PRODUCTS: Product[] = PHASE_1_CATALOG_META.map(buildProductFromMeta);
export const INITIAL_PHASE_2_PRODUCTS: Product[] = PHASE_2_CATALOG_META.map(buildProductFromMeta);

// Complete 25-product collection (Phase 1: 15 + Phase 2: 10)
export const INITIAL_PRODUCTS: Product[] = [
  ...INITIAL_PHASE_1_PRODUCTS,
  ...INITIAL_PHASE_2_PRODUCTS,
];


