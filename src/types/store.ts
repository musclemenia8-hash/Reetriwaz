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
  sku: string;
  name: string;
  slug: string;
  categoryId: string;
  mainImage: string;
  galleryImages: string[];
  shortDescription: string;
  description: string;
  designInfo: string;
  fabricInfo: string;
  careInstructions: string;
  originalPrice: number;
  discountedPrice: number;
  inStock: boolean;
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

export function getPricingMeta(originalPrice: number, discountedPrice: number): ProductPricingMeta {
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
