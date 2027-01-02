export type RouteView =
  | { page: 'home' }
  | { page: 'shop'; filter?: 'all' | 'new-arrivals' | 'best-sellers'; categorySlug?: string }
  | { page: 'categories' }
  | { page: 'product'; slug: string }
  | { page: 'search'; query?: string }
  | { page: 'wishlist' }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'account' }
  | { page: 'orders' }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'policy'; type: 'shipping' | 'returns' | 'privacy' | 'terms' | 'faqs' }
  | { page: 'admin' };

export type ProductStatus = 'pending_information' | 'active' | 'draft';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  productCode: string; // Permanent immutable code: PRODUCT-001, PRODUCT-002, ...
  sku: string;
  name: string; // Blank ('') until confirmed by owner
  slug: string;
  categoryId: string;
  mainImage: string;
  galleryImages: string[];
  shortDescription: string; // Blank ('') until confirmed by owner
  description: string; // Blank ('') until confirmed by owner
  designInfo: string;
  fabricInfo: string;
  careInstructions: string;
  highlights: string[];
  specifications: string;
  sizeInfo: string;
  originalPrice: number | null; // null until confirmed by owner
  discountedPrice: number | null; // null until confirmed by owner
  discountPercent: number | null; // null until confirmed by owner
  inStock: boolean;
  isActive: boolean;
  status: ProductStatus;
  isNewArrival: boolean;
  isBestSeller: boolean;
  batchLabel: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  productId: string;
  authorUid: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  updatedAt?: unknown;
}

export interface CartEntry {
  productId: string;
  quantity: number;
}

export interface OrderLineItem {
  productId: string;
  sku: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
}

export type OrderStatus =
  | 'pending_confirmation'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus =
  | 'payment_gateway_pending'
  | 'verified'
  | 'cod_confirmed';

export interface OrderRequest {
  id: string;
  orderNumber: string;
  customerUid: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
  items: OrderLineItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  brandLogoUrl: string;
  newArrivalsVideoUrl: string;
  bestSellersVideoUrl: string;
  discountBanner1Headline: string;
  discountBanner1Subtext: string;
  discountBanner2Headline: string;
  discountBanner2Subtext: string;
  heroVideoUrls: string[];
  heroPhotoUrls: string[];
  updatedAt?: unknown;
}

export interface ProductPricingMeta {
  originalPrice: number;
  discountedPrice: number;
  discountAmount: number;
  discountPercent: number;
}

export function getPricingMeta(
  originalPrice: number | null | undefined,
  discountedPrice: number | null | undefined
): ProductPricingMeta {
  const safeOriginal = Math.max(0, Number(originalPrice) || 0);
  const safeDiscounted = Math.max(0, Math.min(safeOriginal, Number(discountedPrice) || 0));
  const discountAmount = safeOriginal - safeDiscounted;
  const discountPercent = safeOriginal > 0 ? Math.round((discountAmount / safeOriginal) * 100) : 0;
  return {
    originalPrice: safeOriginal,
    discountedPrice: safeDiscounted,
    discountAmount,
    discountPercent,
  };
}

export function getProductDisplayCode(product: Pick<Product, 'productCode' | 'sku' | 'id'>): string {
  return product.productCode || product.sku || product.id.toUpperCase();
}

export function getProductDisplayTitle(
  product: Pick<Product, 'name' | 'productCode' | 'sku' | 'id'>
): string {
  const cleanName = typeof product.name === 'string' ? product.name.trim() : '';
  return cleanName || getProductDisplayCode(product);
}

export function hasConfirmedProductPrice(
  product: Pick<Product, 'discountedPrice' | 'status'>
): boolean {
  return (
    product.status !== 'pending_information' &&
    typeof product.discountedPrice === 'number' &&
    Number.isFinite(product.discountedPrice) &&
    product.discountedPrice > 0
  );
}

export function getNextProductCode(
  products: Array<Pick<Product, 'productCode' | 'sku'>>,
  minimumHighest = 25
): string {
  let maxNum = minimumHighest;
  for (const p of products) {
    const candidate = p.productCode || p.sku || '';
    const match = candidate.match(/^PRODUCT-(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  return `PRODUCT-${String(maxNum + 1).padStart(3, '0')}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
