import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_STORE_SETTINGS,
  ORIGINAL_FLATLAY_UPDATES,
} from '../data/initialCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  CartEntry,
  Category,
  OrderRequest,
  Product,
  Review,
  StoreSettings,
  UserProfile,
} from '../types/store';
import { slugify } from '../types/store';

export const SETTINGS_DOC_ID = 'store';

function cleanId(prefix: string, raw: string): string {
  const safe = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').slice(0, 80);
  return `${prefix}-${safe || Date.now().toString(36)}`;
}

// ---- Public Reads (Catalogue, Categories, Settings, Reviews) ----

export async function fetchCategories(): Promise<Category[]> {
  try {
    const q = query(collection(db, 'categories'), orderBy('displayOrder', 'asc'), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) {
      return [];
    }
    return snap.docs.map((d) => d.data() as Category);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const q = query(collection(db, 'products'), limit(200));
    const snap = await getDocs(q);
    if (snap.empty) {
      return [];
    }
    const items = snap.docs.map((d) => d.data() as Product);
    return items.sort((a, b) => a.sku.localeCompare(b.sku));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', SETTINGS_DOC_ID));
    if (!snap.exists()) {
      return INITIAL_STORE_SETTINGS;
    }
    return snap.data() as StoreSettings;
  } catch {
    return INITIAL_STORE_SETTINGS;
  }
}

export async function fetchReviews(): Promise<Review[]> {
  try {
    const q = query(collection(db, 'reviews'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Review);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

// ---- Admin Idempotent Initial Batch Seeder (Never overwrites existing products) ----

export async function seedInitialCatalogueIfMissing(adminUid: string): Promise<{
  categoriesAdded: number;
  productsAdded: number;
}> {
  let categoriesAdded = 0;
  let productsAdded = 0;

  try {
    const batch = writeBatch(db);

    for (const cat of INITIAL_CATEGORIES) {
      const ref = doc(db, 'categories', cat.id);
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        batch.set(ref, {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          imageUrl: cat.imageUrl,
          displayOrder: cat.displayOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        categoriesAdded += 1;
      }
    }

    const settingsRef = doc(db, 'settings', SETTINGS_DOC_ID);
    const settingsSnap = await getDoc(settingsRef);
    if (!settingsSnap.exists()) {
      batch.set(settingsRef, {
        ...INITIAL_STORE_SETTINGS,
        updatedAt: serverTimestamp(),
      });
    }

    if (categoriesAdded > 0) {
      await batch.commit();
    } else if (!settingsSnap.exists()) {
      await batch.commit();
    }

    // Separate batch for products so category existence rules always pass
    const prodBatch = writeBatch(db);
    for (const prod of INITIAL_PRODUCTS) {
      const ref = doc(db, 'products', prod.id);
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        prodBatch.set(ref, {
          ...prod,
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        productsAdded += 1;
      }
    }

    if (productsAdded > 0) {
      await prodBatch.commit();
    }

    return { categoriesAdded, productsAdded };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

// Safely adds any missing products (e.g. Batch 02: rr-saree-06..09),
// prepends supplied no-model flat-lay photos as PRIMARY on existing Batch 01 products,
// and updates category thumbnail URLs where flat-lay photos exist — never overwriting prices or descriptions.
export async function syncBatch02AndFlatlays(adminUid: string): Promise<{
  productsAdded: number;
  flatlaysUpdated: number;
  categoriesUpdated: number;
}> {
  let productsAdded = 0;
  let flatlaysUpdated = 0;
  let categoriesUpdated = 0;

  try {
    const catBatch = writeBatch(db);
    for (const cat of INITIAL_CATEGORIES) {
      if (!cat.imageUrl.toLowerCase().endsWith('.jpg')) continue;
      const ref = doc(db, 'categories', cat.id);
      const snap = await getDoc(ref);
      if (snap.exists() && snap.data().imageUrl !== cat.imageUrl) {
        catBatch.update(ref, {
          imageUrl: cat.imageUrl,
          updatedAt: serverTimestamp(),
        });
        categoriesUpdated += 1;
      }
    }
    if (categoriesUpdated > 0) {
      await catBatch.commit();
    }

    const prodBatch = writeBatch(db);

    for (const [productId, flatlayUrl] of Object.entries(ORIGINAL_FLATLAY_UPDATES)) {
      const ref = doc(db, 'products', productId);
      const snap = await getDoc(ref);
      if (!snap.exists()) continue;
      const data = snap.data() as Product;
      const existingGallery = Array.isArray(data.galleryImages) ? data.galleryImages : [];
      if (data.mainImage === flatlayUrl && existingGallery[0] === flatlayUrl) {
        continue;
      }
      const nextGallery = [
        flatlayUrl,
        ...existingGallery.filter((url) => url && url !== flatlayUrl),
      ].slice(0, 10);
      prodBatch.update(ref, {
        mainImage: flatlayUrl,
        galleryImages: nextGallery,
        updatedAt: serverTimestamp(),
      });
      flatlaysUpdated += 1;
    }

    for (const prod of INITIAL_PRODUCTS) {
      const ref = doc(db, 'products', prod.id);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        prodBatch.set(ref, {
          ...prod,
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        productsAdded += 1;
      }
    }

    if (flatlaysUpdated > 0 || productsAdded > 0) {
      await prodBatch.commit();
    }

    return { productsAdded, flatlaysUpdated, categoriesUpdated };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

// ---- Admin Category & Product CRUD (Incremental Batch Uploads) ----

export async function createCategory(input: {
  name: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
}): Promise<Category> {
  const slug = slugify(input.name);
  const id = cleanId('cat', slug);
  const ref = doc(db, 'categories', id);
  const payload = {
    id,
    name: input.name.trim().slice(0, 80),
    slug: slug.slice(0, 100),
    description: input.description.trim().slice(0, 500),
    imageUrl: input.imageUrl.trim().slice(0, 1000),
    displayOrder: Math.max(0, Math.min(10000, Number(input.displayOrder) || 0)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(ref, payload);
    return {
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `categories/${id}`);
  }
}

export async function addNewProduct(
  adminUid: string,
  input: Omit<Product, 'id' | 'slug' | 'createdBy' | 'createdAt' | 'updatedAt'>
): Promise<Product> {
  const uniqueSuffix = Date.now().toString(36).slice(-5);
  const slugBase = slugify(input.name) || 'saree';
  const id = cleanId('rr', `${slugBase.slice(0, 32)}-${uniqueSuffix}`);
  const slug = `${slugBase}-${uniqueSuffix}`.slice(0, 160);

  const safeGallery = input.galleryImages
    .map((u) => u.trim())
    .filter(Boolean)
    .slice(0, 10);
  const mainImage = (input.mainImage.trim() || safeGallery[0] || '').slice(0, 1000);
  const finalGallery = safeGallery.length > 0 ? safeGallery : [mainImage];

  const orig = Math.max(0, Math.min(500000, Number(input.originalPrice) || 0));
  const disc = Math.max(0, Math.min(orig, Number(input.discountedPrice) || 0));

  const payload = {
    id,
    sku: input.sku.trim().slice(0, 60) || `RR-${uniqueSuffix.toUpperCase()}`,
    name: input.name.trim().slice(0, 140),
    slug,
    categoryId: input.categoryId,
    mainImage,
    galleryImages: finalGallery,
    shortDescription: input.shortDescription.trim().slice(0, 240),
    description: input.description.trim().slice(0, 2500),
    designInfo: input.designInfo.trim().slice(0, 800),
    fabricInfo: input.fabricInfo.trim().slice(0, 400),
    careInstructions: input.careInstructions.trim().slice(0, 400),
    originalPrice: orig,
    discountedPrice: disc,
    inStock: Boolean(input.inStock),
    isNewArrival: Boolean(input.isNewArrival),
    isBestSeller: Boolean(input.isBestSeller),
    batchLabel: input.batchLabel.trim().slice(0, 60) || 'New Batch',
    createdBy: adminUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'products', id), payload);
    return {
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `products/${id}`);
  }
}

export async function updateProductRecord(
  product: Product,
  patch: Partial<
    Pick<
      Product,
      | 'sku'
      | 'name'
      | 'slug'
      | 'categoryId'
      | 'mainImage'
      | 'galleryImages'
      | 'shortDescription'
      | 'description'
      | 'designInfo'
      | 'fabricInfo'
      | 'careInstructions'
      | 'originalPrice'
      | 'discountedPrice'
      | 'inStock'
      | 'isNewArrival'
      | 'isBestSeller'
      | 'batchLabel'
    >
  >
): Promise<void> {
  const ref = doc(db, 'products', product.id);
  const orig = Math.max(0, Math.min(500000, Number(patch.originalPrice ?? product.originalPrice)));
  const disc = Math.max(0, Math.min(orig, Number(patch.discountedPrice ?? product.discountedPrice)));
  try {
    await updateDoc(ref, {
      ...patch,
      originalPrice: orig,
      discountedPrice: disc,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `products/${product.id}`);
  }
}

export async function deleteProductRecord(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', SETTINGS_DOC_ID), {
      brandLogoUrl: settings.brandLogoUrl.trim().slice(0, 1000),
      newArrivalsVideoUrl: settings.newArrivalsVideoUrl.trim().slice(0, 1000),
      bestSellersVideoUrl: settings.bestSellersVideoUrl.trim().slice(0, 1000),
      discountBanner1Headline: settings.discountBanner1Headline.trim().slice(0, 140),
      discountBanner1Subtext: settings.discountBanner1Subtext.trim().slice(0, 220),
      discountBanner2Headline: settings.discountBanner2Headline.trim().slice(0, 140),
      discountBanner2Subtext: settings.discountBanner2Subtext.trim().slice(0, 220),
      heroVideoUrls: settings.heroVideoUrls.map((u) => u.trim()).filter(Boolean).slice(0, 3),
      heroPhotoUrls: settings.heroPhotoUrls.map((u) => u.trim()).filter(Boolean).slice(0, 3),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `settings/${SETTINGS_DOC_ID}`);
  }
}

// ---- Reviews (Genuine Authenticated Customers Only) ----

export async function submitReview(input: {
  productId: string;
  authorUid: string;
  authorName: string;
  rating: number;
  comment: string;
}): Promise<Review> {
  const id = cleanId('rev', `${input.productId.slice(0, 20)}-${Date.now().toString(36)}`);
  const payload = {
    id,
    productId: input.productId,
    authorUid: input.authorUid,
    authorName: input.authorName.trim().slice(0, 80) || 'Verified Customer',
    rating: Math.max(1, Math.min(5, Math.round(Number(input.rating) || 5))),
    comment: input.comment.trim().slice(0, 1200),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'reviews', id), payload);
    return {
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

// ---- Private Customer Profile, Cart, Wishlist ----

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  try {
    await setDoc(doc(db, 'users', profile.uid), {
      uid: profile.uid,
      displayName: profile.displayName.trim().slice(0, 100),
      email: profile.email.trim().slice(0, 160),
      phone: profile.phone.trim().slice(0, 30),
      addressLine: profile.addressLine.trim().slice(0, 300),
      city: profile.city.trim().slice(0, 80),
      state: profile.state.trim().slice(0, 80),
      pincode: profile.pincode.trim().slice(0, 12),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${profile.uid}`);
  }
}

export async function fetchUserCart(uid: string): Promise<CartEntry[]> {
  try {
    const q = query(collection(db, 'users', uid, 'cart'), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      productId: String(d.data().productId),
      quantity: Number(d.data().quantity) || 1,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/cart`);
  }
}

export async function upsertUserCartItem(uid: string, productId: string, quantity: number): Promise<void> {
  const safeQty = Math.max(1, Math.min(20, Math.round(quantity)));
  const ref = doc(db, 'users', uid, 'cart', productId);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, { quantity: safeQty, updatedAt: serverTimestamp() });
    } else {
      await setDoc(ref, {
        productId,
        ownerUid: uid,
        quantity: safeQty,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/cart/${productId}`);
  }
}

export async function removeUserCartItem(uid: string, productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'cart', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/cart/${productId}`);
  }
}

export async function fetchUserWishlist(uid: string): Promise<string[]> {
  try {
    const q = query(collection(db, 'users', uid, 'wishlist'), where('ownerUid', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/wishlist`);
  }
}

export async function addUserWishlistItem(uid: string, productId: string): Promise<void> {
  try {
    await setDoc(doc(db, 'users', uid, 'wishlist', productId), {
      productId,
      ownerUid: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${uid}/wishlist/${productId}`);
  }
}

export async function removeUserWishlistItem(uid: string, productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'wishlist', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/wishlist/${productId}`);
  }
}

// ---- Order Requests (No fake payment processing!) ----

export async function submitOrderRequest(input: {
  customerUid: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
  items: OrderRequest['items'];
  subtotal: number;
  shippingFee: number;
}): Promise<OrderRequest> {
  const id = cleanId('ord', Date.now().toString(36));
  const orderNumber = `RR-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
  const safeSubtotal = Math.max(0, Math.round(input.subtotal));
  const safeShipping = Math.max(0, Math.round(input.shippingFee));
  const totalAmount = safeSubtotal + safeShipping;

  const payload = {
    id,
    orderNumber,
    customerUid: input.customerUid,
    customerName: input.customerName.trim().slice(0, 100),
    customerEmail: input.customerEmail.trim().slice(0, 160),
    customerPhone: input.customerPhone.trim().slice(0, 30),
    shippingAddress: input.shippingAddress.trim().slice(0, 400),
    city: input.city.trim().slice(0, 80),
    state: input.state.trim().slice(0, 80),
    pincode: input.pincode.trim().slice(0, 12),
    notes: input.notes.trim().slice(0, 500),
    items: input.items.slice(0, 30),
    subtotal: safeSubtotal,
    shippingFee: safeShipping,
    totalAmount,
    status: 'pending_confirmation' as const,
    paymentStatus: 'payment_gateway_pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', id), payload);
    return {
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

export async function fetchCustomerOrders(uid: string): Promise<OrderRequest[]> {
  try {
    const q = query(collection(db, 'orders'), where('customerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as OrderRequest);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchAllOrdersForAdmin(): Promise<OrderRequest[]> {
  try {
    const q = query(collection(db, 'orders'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as OrderRequest);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function cancelCustomerOrder(orderId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function updateOrderStatusByAdmin(
  orderId: string,
  status: OrderRequest['status'],
  paymentStatus: OrderRequest['paymentStatus']
): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      paymentStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}
