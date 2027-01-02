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
  INITIAL_PHASE_1_PRODUCTS,
  INITIAL_PHASE_2_PRODUCTS,
  INITIAL_PRODUCTS,
  INITIAL_STORE_SETTINGS,
  LEGACY_OLD_CATEGORY_IDS,
} from '../data/initialCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  CartEntry,
  Category,
  OrderRequest,
  Product,
  ProductStatus,
  Review,
  StoreSettings,
  UserProfile,
} from '../types/store';
import { getNextProductCode, slugify } from '../types/store';

export const SETTINGS_DOC_ID = 'store';

function cleanId(prefix: string, raw: string): string {
  const safe = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').slice(0, 80);
  return `${prefix}-${safe || Date.now().toString(36)}`;
}

function normalizeProductRecord(raw: Record<string, unknown>, docId: string): Product {
  const sku = typeof raw.sku === 'string' && raw.sku ? raw.sku : docId.toUpperCase();
  const productCode =
    typeof raw.productCode === 'string' && raw.productCode.trim()
      ? raw.productCode.trim()
      : sku;
  const orig =
    raw.originalPrice === null || raw.originalPrice === undefined
      ? null
      : Number(raw.originalPrice);
  const disc =
    raw.discountedPrice === null || raw.discountedPrice === undefined
      ? null
      : Number(raw.discountedPrice);
  const pct =
    raw.discountPercent === null || raw.discountPercent === undefined
      ? orig !== null && orig > 0 && disc !== null
        ? Math.round(((orig - Math.min(orig, disc)) / orig) * 100)
        : null
      : Number(raw.discountPercent);
  const status: ProductStatus =
    raw.status === 'active' || raw.status === 'draft' || raw.status === 'pending_information'
      ? raw.status
      : typeof disc === 'number' && disc > 0
        ? 'active'
        : 'pending_information';

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : docId,
    productCode,
    sku,
    name: typeof raw.name === 'string' ? raw.name : '',
    slug: typeof raw.slug === 'string' && raw.slug ? raw.slug : docId,
    categoryId: typeof raw.categoryId === 'string' && raw.categoryId ? raw.categoryId : 'cat-silk-sarees',
    mainImage: typeof raw.mainImage === 'string' ? raw.mainImage : '',
    galleryImages: Array.isArray(raw.galleryImages)
      ? raw.galleryImages.filter((x): x is string => typeof x === 'string' && Boolean(x))
      : [],
    shortDescription: typeof raw.shortDescription === 'string' ? raw.shortDescription : '',
    description: typeof raw.description === 'string' ? raw.description : '',
    designInfo: typeof raw.designInfo === 'string' ? raw.designInfo : '',
    fabricInfo: typeof raw.fabricInfo === 'string' ? raw.fabricInfo : '',
    careInstructions: typeof raw.careInstructions === 'string' ? raw.careInstructions : '',
    highlights: Array.isArray(raw.highlights)
      ? raw.highlights.filter((x): x is string => typeof x === 'string' && Boolean(x.trim()))
      : [],
    specifications: typeof raw.specifications === 'string' ? raw.specifications : '',
    sizeInfo: typeof raw.sizeInfo === 'string' ? raw.sizeInfo : '',
    originalPrice: orig !== null && Number.isFinite(orig) ? orig : null,
    discountedPrice: disc !== null && Number.isFinite(disc) ? disc : null,
    discountPercent: pct !== null && Number.isFinite(pct) ? pct : null,
    inStock: typeof raw.inStock === 'boolean' ? raw.inStock : true,
    isActive: typeof raw.isActive === 'boolean' ? raw.isActive : true,
    status,
    isNewArrival: Boolean(raw.isNewArrival),
    isBestSeller: Boolean(raw.isBestSeller),
    batchLabel: typeof raw.batchLabel === 'string' ? raw.batchLabel : '',
    createdBy: typeof raw.createdBy === 'string' ? raw.createdBy : 'unknown',
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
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
    const items = snap.docs.map((d) => normalizeProductRecord(d.data() as Record<string, unknown>, d.id));
    return items.sort((a, b) => a.productCode.localeCompare(b.productCode, undefined, { numeric: true }));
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

// ---- Admin Idempotent Initial Batch Seeder (Phase 1 PRODUCT-001..015) ----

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

    if (categoriesAdded > 0 || !settingsSnap.exists()) {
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

// ---- Phase 1 Complete Replacement (Immutable Backup -> Clear Old Products -> Seed PRODUCT-001..015) ----
// Preserves orders, users, reviews, settings, admins, and Firebase Auth 100% untouched.

export async function replaceCatalogWithPhase1(adminUid: string): Promise<{
  backupDocId: string;
  backedUpOldCount: number;
  deletedOldCount: number;
  categoriesRemoved: number;
  phase1CreatedCount: number;
  phase1PreservedCount: number;
}> {
  const phase1Ids = new Set(INITIAL_PHASE_1_PRODUCTS.map((p) => p.id));

  try {
    // 1. Read existing products & categories from live Firestore
    const existingProdsSnap = await getDocs(query(collection(db, 'products'), limit(200)));
    const existingCatsSnap = await getDocs(query(collection(db, 'categories'), limit(100)));

    const existingProdsData = existingProdsSnap.docs.map((d) => ({
      docId: d.id,
      ...d.data(),
    }));
    const existingCatsData = existingCatsSnap.docs.map((d) => ({
      docId: d.id,
      ...d.data(),
    }));

    // 2. Write immutable backup record before deleting anything
    const backupDocId = `backup-phase1-${Date.now().toString(36)}`;
    await setDoc(doc(db, 'catalogBackups', backupDocId), {
      id: backupDocId,
      reason: 'Automated backup prior to Phase 1 product collection replacement (PRODUCT-001..PRODUCT-015)',
      productCount: existingProdsData.length,
      categoryCount: existingCatsData.length,
      productsJson: JSON.stringify(existingProdsData).slice(0, 800000),
      categoriesJson: JSON.stringify(existingCatsData).slice(0, 100000),
      createdBy: adminUid,
      createdAt: serverTimestamp(),
    });

    // 3. Ensure clean Sarees category exists & store settings preserved
    const catBatch = writeBatch(db);
    let catWrites = 0;
    for (const cat of INITIAL_CATEGORIES) {
      const ref = doc(db, 'categories', cat.id);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        catBatch.set(ref, {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          imageUrl: cat.imageUrl,
          displayOrder: cat.displayOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        catWrites += 1;
      }
    }
    const settingsRef = doc(db, 'settings', SETTINGS_DOC_ID);
    const settingsSnap = await getDoc(settingsRef);
    if (!settingsSnap.exists()) {
      catBatch.set(settingsRef, {
        ...INITIAL_STORE_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      catWrites += 1;
    }
    if (catWrites > 0) {
      await catBatch.commit();
    }

    // 4. Delete ONLY old product docs not part of PRODUCT-001..015
    let deletedOldCount = 0;
    const oldDocs = existingProdsSnap.docs.filter((d) => !phase1Ids.has(d.id));
    if (oldDocs.length > 0) {
      const delBatch = writeBatch(db);
      for (const oldDoc of oldDocs) {
        delBatch.delete(oldDoc.ref);
        deletedOldCount += 1;
      }
      await delBatch.commit();
    }

    // 5. Remove legacy empty category docs if present
    let categoriesRemoved = 0;
    const oldCatDocs = existingCatsSnap.docs.filter((d) => LEGACY_OLD_CATEGORY_IDS.includes(d.id));
    if (oldCatDocs.length > 0) {
      const delCatBatch = writeBatch(db);
      for (const oldCat of oldCatDocs) {
        delCatBatch.delete(oldCat.ref);
        categoriesRemoved += 1;
      }
      await delCatBatch.commit();
    }

    // 6. Create PRODUCT-001..PRODUCT-015 idempotently (preserve any existing Phase 1 edits!)
    let phase1CreatedCount = 0;
    let phase1PreservedCount = 0;
    const prodBatch = writeBatch(db);
    for (const prod of INITIAL_PHASE_1_PRODUCTS) {
      const ref = doc(db, 'products', prod.id);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        prodBatch.set(ref, {
          ...prod,
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        phase1CreatedCount += 1;
      } else {
        phase1PreservedCount += 1;
      }
    }
    if (phase1CreatedCount > 0) {
      await prodBatch.commit();
    }

    return {
      backupDocId,
      backedUpOldCount: existingProdsData.length,
      deletedOldCount,
      categoriesRemoved,
      phase1CreatedCount,
      phase1PreservedCount,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

// ---- Phase 2 Additive Expansion (Verify Phase 1 Read-Only -> Add Missing PRODUCT-016..025) ----
// Strictly additive: NEVER deletes, modifies, overwrites, or renumbers PRODUCT-001..PRODUCT-015.

export async function syncPhase2Products(adminUid: string): Promise<{
  phase1VerifiedCount: number;
  phase1MissingCodes: string[];
  phase2CreatedCount: number;
  phase2PreservedCount: number;
  totalLiveAfterSync: number;
}> {
  try {
    // 1. Ensure clean Sarees category exists without modifying existing categories
    for (const cat of INITIAL_CATEGORIES) {
      const ref = doc(db, 'categories', cat.id);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          imageUrl: cat.imageUrl,
          displayOrder: cat.displayOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    // 2. Read-only verification of all 15 Phase 1 products (NEVER touch or delete!)
    const phase1MissingCodes: string[] = [];
    let phase1VerifiedCount = 0;
    for (const p1 of INITIAL_PHASE_1_PRODUCTS) {
      const snap = await getDoc(doc(db, 'products', p1.id));
      if (snap.exists()) {
        phase1VerifiedCount += 1;
      } else {
        phase1MissingCodes.push(p1.productCode);
      }
    }

    // 3. Idempotently add ONLY missing Phase 2 records (PRODUCT-016..PRODUCT-025)
    let phase2CreatedCount = 0;
    let phase2PreservedCount = 0;
    const prodBatch = writeBatch(db);
    for (const p2 of INITIAL_PHASE_2_PRODUCTS) {
      const ref = doc(db, 'products', p2.id);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        prodBatch.set(ref, {
          ...p2,
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        phase2CreatedCount += 1;
      } else {
        phase2PreservedCount += 1;
      }
    }

    if (phase2CreatedCount > 0) {
      await prodBatch.commit();
    }

    // 4. Read total live count after sync
    const afterSnap = await getDocs(query(collection(db, 'products'), limit(200)));

    return {
      phase1VerifiedCount,
      phase1MissingCodes,
      phase2CreatedCount,
      phase2PreservedCount,
      totalLiveAfterSync: afterSnap.size,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

// ---- Complete 25-Product Metadata, Category & Curated Flags Sync ----
// Preserves all 25 existing product IDs, productCodes, original image URLs, gallery arrays,
// batch labels, orders, reviews, customers, and settings completely untouched.

export async function syncCompleteCatalogDetails(adminUid: string): Promise<{
  categoriesEnsured: number;
  legacyCategoriesRemoved: number;
  productsUpdated: number;
  productsCreated: number;
  newArrivalsCount: number;
  bestSellersCount: number;
}> {
  let categoriesEnsured = 0;
  let legacyCategoriesRemoved = 0;
  let productsUpdated = 0;
  let productsCreated = 0;

  try {
    // 1. Ensure all 8 fabric-based categories exist FIRST so Firestore category checks always pass
    const catBatch = writeBatch(db);
    for (const cat of INITIAL_CATEGORIES) {
      const ref = doc(db, 'categories', cat.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        catBatch.update(ref, {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          imageUrl: cat.imageUrl,
          displayOrder: cat.displayOrder,
          updatedAt: serverTimestamp(),
        });
      } else {
        catBatch.set(ref, {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          imageUrl: cat.imageUrl,
          displayOrder: cat.displayOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      categoriesEnsured += 1;
    }
    await catBatch.commit();

    // 2. Update metadata on all 25 existing product docs (preserving images, IDs, codes, createdAt)
    const prodBatch = writeBatch(db);
    for (const meta of INITIAL_PRODUCTS) {
      const ref = doc(db, 'products', meta.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        // Strictly preserve existing images, productCode, id, createdBy, createdAt, batchLabel
        prodBatch.update(ref, {
          name: meta.name,
          categoryId: meta.categoryId,
          shortDescription: meta.shortDescription,
          description: meta.description,
          designInfo: meta.designInfo,
          fabricInfo: meta.fabricInfo,
          highlights: meta.highlights,
          specifications: meta.specifications,
          originalPrice: meta.originalPrice,
          discountedPrice: meta.discountedPrice,
          discountPercent: 0,
          inStock: true,
          isActive: true,
          status: 'active',
          isNewArrival: meta.isNewArrival,
          isBestSeller: meta.isBestSeller,
          updatedAt: serverTimestamp(),
        });
        productsUpdated += 1;
      } else {
        prodBatch.set(ref, {
          ...meta,
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        productsCreated += 1;
      }
    }
    await prodBatch.commit();

    // 3. Remove obsolete empty legacy categories (e.g., old single 'cat-saree') AFTER reassigning products
    const newCatIds = new Set(INITIAL_CATEGORIES.map((c) => c.id));
    const existingCatsSnap = await getDocs(query(collection(db, 'categories'), limit(100)));
    const obsoleteDocs = existingCatsSnap.docs.filter(
      (d) => !newCatIds.has(d.id) && LEGACY_OLD_CATEGORY_IDS.includes(d.id)
    );
    if (obsoleteDocs.length > 0) {
      const delBatch = writeBatch(db);
      for (const oldDoc of obsoleteDocs) {
        delBatch.delete(oldDoc.ref);
        legacyCategoriesRemoved += 1;
      }
      await delBatch.commit();
    }

    const newArrivalsCount = INITIAL_PRODUCTS.filter((p) => p.isNewArrival).length;
    const bestSellersCount = INITIAL_PRODUCTS.filter((p) => p.isBestSeller).length;

    return {
      categoriesEnsured,
      legacyCategoriesRemoved,
      productsUpdated,
      productsCreated,
      newArrivalsCount,
      bestSellersCount,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

// ---- Admin Category & Product CRUD (Incremental Additions Ready: PRODUCT-026+) ----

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
  existingProducts: Product[],
  input: {
    name: string;
    categoryId: string;
    mainImage: string;
    galleryImages: string[];
    shortDescription: string;
    description: string;
    designInfo: string;
    fabricInfo: string;
    careInstructions: string;
    highlights: string[];
    specifications: string;
    sizeInfo: string;
    originalPrice: number | null;
    discountedPrice: number | null;
    inStock: boolean;
    isActive: boolean;
    status: ProductStatus;
    isNewArrival: boolean;
    isBestSeller: boolean;
    batchLabel: string;
  }
): Promise<Product> {
  // Always auto-assign next sequential PRODUCT-XXX code (e.g., PRODUCT-026 after Phase 2)
  const productCode = getNextProductCode(existingProducts, 25);
  const id = productCode.toLowerCase();
  const slug = id;

  const safeGallery = input.galleryImages
    .map((u) => u.trim())
    .filter(Boolean)
    .slice(0, 10);
  const mainImage = (input.mainImage.trim() || safeGallery[0] || '').slice(0, 1000);
  const finalGallery = safeGallery.length > 0 ? safeGallery : [mainImage];

  const orig =
    input.originalPrice === null || !Number.isFinite(input.originalPrice)
      ? null
      : Math.max(0, Math.min(500000, input.originalPrice));
  const disc =
    input.discountedPrice === null || !Number.isFinite(input.discountedPrice)
      ? null
      : orig !== null
        ? Math.max(0, Math.min(orig, input.discountedPrice))
        : Math.max(0, Math.min(500000, input.discountedPrice));
  const discountPercent =
    orig !== null && orig > 0 && disc !== null
      ? Math.round(((orig - disc) / orig) * 100)
      : null;

  const payload = {
    id,
    productCode,
    sku: productCode,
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
    highlights: input.highlights.map((h) => h.trim()).filter(Boolean).slice(0, 20),
    specifications: input.specifications.trim().slice(0, 1200),
    sizeInfo: input.sizeInfo.trim().slice(0, 200),
    originalPrice: orig,
    discountedPrice: disc,
    discountPercent,
    inStock: Boolean(input.inStock),
    isActive: Boolean(input.isActive),
    status: input.status,
    isNewArrival: Boolean(input.isNewArrival),
    isBestSeller: Boolean(input.isBestSeller),
    batchLabel: input.batchLabel.trim().slice(0, 60) || 'Phase 2',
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
      | 'highlights'
      | 'specifications'
      | 'sizeInfo'
      | 'originalPrice'
      | 'discountedPrice'
      | 'discountPercent'
      | 'inStock'
      | 'isActive'
      | 'status'
      | 'isNewArrival'
      | 'isBestSeller'
      | 'batchLabel'
    >
  >
): Promise<void> {
  const ref = doc(db, 'products', product.id);
  const rawOrig = patch.originalPrice !== undefined ? patch.originalPrice : product.originalPrice;
  const rawDisc = patch.discountedPrice !== undefined ? patch.discountedPrice : product.discountedPrice;
  const orig =
    rawOrig === null || !Number.isFinite(rawOrig)
      ? null
      : Math.max(0, Math.min(500000, rawOrig));
  const disc =
    rawDisc === null || !Number.isFinite(rawDisc)
      ? null
      : orig !== null
        ? Math.max(0, Math.min(orig, rawDisc))
        : Math.max(0, Math.min(500000, rawDisc));
  const discountPercent =
    orig !== null && orig > 0 && disc !== null
      ? Math.round(((orig - disc) / orig) * 100)
      : null;

  // Never allow mutating permanent productCode
  const safePatch = { ...patch } as Record<string, unknown>;
  delete safePatch.productCode;
  delete safePatch.id;
  delete safePatch.createdBy;
  delete safePatch.createdAt;

  try {
    await updateDoc(ref, {
      ...safePatch,
      originalPrice: orig,
      discountedPrice: disc,
      discountPercent,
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
