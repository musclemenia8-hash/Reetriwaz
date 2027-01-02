import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Database,
  Download,
  Edit3,
  Lock,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { OrderRequest, Product, ProductStatus, StoreSettings } from '../types/store';
import {
  formatINR,
  getNextProductCode,
  getProductDisplayCode,
  getProductDisplayTitle,
  hasConfirmedProductPrice,
} from '../types/store';
import { BoutiqueImage } from '../components/BoutiqueImage';

export function AdminPage() {
  const {
    user,
    authReady,
    authBusy,
    authError,
    isAdmin,
    isUsingFallbackSeed,
    categories,
    products,
    settings,
    orders,
    signInWithGoogle,
    logout,
    syncInitialCatalogue,
    replaceCatalogWithPhase1,
    syncPhase2Products,
    syncCompleteCatalogDetails,
    createNewCategory,
    createNewProduct,
    updateProduct,
    deleteProduct,
    updateStoreSettings,
    adminUpdateOrder,
    getCategoryById,
    getCategoryProductCount,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<'products' | 'add-product' | 'categories' | 'media' | 'orders'>('products');
  const [syncing, setSyncing] = useState(false);
  const [syncingPhase2, setSyncingPhase2] = useState(false);
  const [syncingDetails, setSyncingDetails] = useState(false);
  const [catalogUpdateResult, setCatalogUpdateResult] = useState<{
    categoriesEnsured: number;
    legacyCategoriesRemoved: number;
    productsUpdated: number;
    productsCreated: number;
    newArrivalsCount: number;
    bestSellersCount: number;
  } | null>(null);
  const [phase2SyncResult, setPhase2SyncResult] = useState<{
    phase1VerifiedCount: number;
    phase1MissingCodes: string[];
    phase2CreatedCount: number;
    phase2PreservedCount: number;
    totalLiveAfterSync: number;
  } | null>(null);
  const [confirmReplaceOpen, setConfirmReplaceOpen] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [batchFilter, setBatchFilter] = useState<'all' | 'Phase 1' | 'Phase 2'>('all');

  // Full Product Edit Modal State (immutable productCode!)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [eName, setEName] = useState('');
  const [eCategoryId, setECategoryId] = useState('');
  const [eStatus, setEStatus] = useState<ProductStatus>('pending_information');
  const [eOriginalPrice, setEOriginalPrice] = useState('');
  const [eDiscountedPrice, setEDiscountedPrice] = useState('');
  const [eShortDesc, setEShortDesc] = useState('');
  const [eDesc, setEDesc] = useState('');
  const [eDesignInfo, setEDesignInfo] = useState('');
  const [eFabricInfo, setEFabricInfo] = useState('');
  const [eCareInfo, setECareInfo] = useState('');
  const [eHighlightsText, setEHighlightsText] = useState('');
  const [eSpecifications, setESpecifications] = useState('');
  const [eSizeInfo, setESizeInfo] = useState('');
  const [eGalleryText, setEGalleryText] = useState('');
  const [eInStock, setEInStock] = useState(true);
  const [eIsActive, setEIsActive] = useState(true);
  const [eNewArrival, setENewArrival] = useState(false);
  const [eBestSeller, setEBestSeller] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  // Add Product Form State (Phase 2 ready — auto-assigns next sequential PRODUCT-XXX code)
  const [pName, setPName] = useState('');
  const [pCategoryId, setPCategoryId] = useState(categories[0]?.id || 'cat-silk-sarees');
  const [pStatus, setPStatus] = useState<ProductStatus>('pending_information');
  const [pOriginalPrice, setPOriginalPrice] = useState('');
  const [pDiscountedPrice, setPDiscountedPrice] = useState('');
  const [pShortDesc, setPShortDesc] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pDesignInfo, setPDesignInfo] = useState('');
  const [pFabricInfo, setPFabricInfo] = useState('');
  const [pCareInfo, setPCareInfo] = useState('');
  const [pHighlightsText, setPHighlightsText] = useState('');
  const [pSpecifications, setPSpecifications] = useState('');
  const [pSizeInfo, setPSizeInfo] = useState('');
  const [pBatchLabel, setPBatchLabel] = useState('Phase 2');
  const [pGalleryText, setPGalleryText] = useState('');
  const [pNewArrival, setPNewArrival] = useState(false);
  const [pBestSeller, setPBestSeller] = useState(false);
  const [pInStock, setPInStock] = useState(true);
  const [addingProduct, setAddingProduct] = useState(false);
  const [formError, setFormError] = useState('');

  // Add Category Form State
  const [cName, setCName] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cImageUrl, setCImageUrl] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

  // Media & Settings Form State
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);
  const [heroVideosText, setHeroVideosText] = useState('');
  const [heroPhotosText, setHeroPhotosText] = useState('');
  const [savingMedia, setSavingMedia] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setDraftSettings(settings);
    setHeroVideosText(settings.heroVideoUrls.join('\n'));
    setHeroPhotosText(settings.heroPhotoUrls.join('\n'));
  }, [settings]);

  useEffect(() => {
    if (!pCategoryId && categories.length > 0) {
      setPCategoryId(categories[0].id);
    }
  }, [categories, pCategoryId]);

  const nextReservedCode = useMemo(() => getNextProductCode(products, 25), [products]);

  const phase1Count = useMemo(
    () => products.filter((p) => (p.batchLabel || '').toLowerCase() === 'phase 1').length,
    [products]
  );
  const phase2Count = useMemo(
    () => products.filter((p) => (p.batchLabel || '').toLowerCase() === 'phase 2').length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (batchFilter !== 'all' && (p.batchLabel || 'Phase 1') !== batchFilter) return false;
      if (!q) return true;
      return (
        getProductDisplayCode(p).toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.batchLabel.toLowerCase().includes(q) ||
        p.fabricInfo.toLowerCase().includes(q)
      );
    });
  }, [products, adminSearch, statusFilter, batchFilter]);

  if (!authReady) {
    return (
      <main className="max-w-md mx-auto px-5 py-20 text-center">
        <div className="reet-rose-card rounded-2xl p-8 space-y-3">
          <Lock className="w-8 h-8 text-[#5B1E25] mx-auto opacity-80" />
          <p className="font-serif-luxury text-2xl font-semibold text-[#261215]">
            Checking Admin Session…
          </p>
          <p className="text-xs text-[#381C20]">
            Verifying your Google authentication status securely.
          </p>
        </div>
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="max-w-md mx-auto px-5 py-16 text-center">
        <div className="reet-rose-card rounded-2xl p-8 space-y-4">
          <Lock className="w-9 h-9 text-[#5B1E25] mx-auto" />
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#261215]">
            Boutique Admin Access
          </h1>
          <p className="text-sm text-[#381C20] leading-relaxed">
            {user
              ? `Signed in as ${user.email || 'an unrecognized account'}. Only the authorized Reet Riwaz admin account can access Catalogue Manager.`
              : 'Sign in with the verified REET RIWAZ admin Google account to access Catalogue Manager.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-[#7B1D24]/45 bg-[#FAF4EB] p-3.5 text-left text-xs leading-relaxed text-[#7B1D24] break-words"
            >
              {authError}
            </div>
          )}

          {!user ? (
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signInWithGoogle()}
                className="w-full py-3 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {authBusy ? 'Connecting to Google…' : 'Sign In with Google'}
              </button>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signInWithGoogle({ forceRedirect: true })}
                className="w-full py-2.5 rounded-lg bg-[#EFE6D5] border border-[#5B1E25]/50 hover:border-[#5B1E25] text-[#5B1E25] text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                Sign In with Redirect (Android / Mobile)
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  await signInWithGoogle();
                }}
                className="w-full py-3 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-sm font-semibold transition-colors cursor-pointer"
              >
                Switch Google Account
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full py-2.5 rounded-lg bg-[#EFE6D5] border border-[#B7A489] text-[#261215] text-xs font-semibold transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </main>
    );
  }

  const handleSyncInitial = async () => {
    setSyncing(true);
    try {
      await syncInitialCatalogue();
    } finally {
      setSyncing(false);
    }
  };

  const handleConfirmPhase1Replacement = async () => {
    setSyncing(true);
    try {
      await replaceCatalogWithPhase1();
      setConfirmReplaceOpen(false);
    } finally {
      setSyncing(false);
    }
  };

  const handleSyncPhase2 = async () => {
    setSyncingPhase2(true);
    try {
      const result = await syncPhase2Products();
      setPhase2SyncResult(result);
    } finally {
      setSyncingPhase2(false);
    }
  };

  const handleSyncCompleteDetails = async () => {
    setSyncingDetails(true);
    try {
      const result = await syncCompleteCatalogDetails();
      setCatalogUpdateResult(result);
    } finally {
      setSyncingDetails(false);
    }
  };

  const handleDownloadBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      productCount: products.length,
      categoryCount: categories.length,
      categories,
      products,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reet-riwaz-catalog-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Catalogue backup JSON downloaded.');
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setEName(prod.name || '');
    setECategoryId(prod.categoryId || categories[0]?.id || 'cat-silk-sarees');
    setEStatus(prod.status || 'pending_information');
    setEOriginalPrice(prod.originalPrice === null ? '' : String(prod.originalPrice));
    setEDiscountedPrice(prod.discountedPrice === null ? '' : String(prod.discountedPrice));
    setEShortDesc(prod.shortDescription || '');
    setEDesc(prod.description || '');
    setEDesignInfo(prod.designInfo || '');
    setEFabricInfo(prod.fabricInfo || '');
    setECareInfo(prod.careInstructions || '');
    setEHighlightsText((prod.highlights || []).join('\n'));
    setESpecifications(prod.specifications || '');
    setESizeInfo(prod.sizeInfo || '');
    setEGalleryText((prod.galleryImages || []).join('\n'));
    setEInStock(prod.inStock);
    setEIsActive(prod.isActive !== false);
    setENewArrival(prod.isNewArrival);
    setEBestSeller(prod.isBestSeller);
    setEditError('');
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setEditError('');

    const parsedGallery = eGalleryText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
    if (parsedGallery.length === 0) {
      setEditError('Keep at least one product photograph URL.');
      return;
    }

    const orig = eOriginalPrice.trim() === '' ? null : Number(eOriginalPrice);
    const disc = eDiscountedPrice.trim() === '' ? null : Number(eDiscountedPrice);
    if (orig !== null && (!Number.isFinite(orig) || orig < 0)) {
      setEditError('MRP must be blank or a valid non-negative number.');
      return;
    }
    if (disc !== null && (!Number.isFinite(disc) || disc < 0)) {
      setEditError('Selling price must be blank or a valid non-negative number.');
      return;
    }
    if (orig !== null && disc !== null && disc > orig) {
      setEditError('Selling price cannot exceed original MRP.');
      return;
    }

    setSavingEdit(true);
    try {
      await updateProduct(editingProduct, {
        name: eName.trim(),
        categoryId: eCategoryId,
        status: eStatus,
        originalPrice: orig,
        discountedPrice: disc,
        shortDescription: eShortDesc.trim(),
        description: eDesc.trim(),
        designInfo: eDesignInfo.trim(),
        fabricInfo: eFabricInfo.trim(),
        careInstructions: eCareInfo.trim(),
        highlights: eHighlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 20),
        specifications: eSpecifications.trim(),
        sizeInfo: eSizeInfo.trim(),
        mainImage: parsedGallery[0],
        galleryImages: parsedGallery,
        inStock: eInStock,
        isActive: eIsActive,
        isNewArrival: eNewArrival,
        isBestSeller: eBestSeller,
      });
      setEditingProduct(null);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Unable to save product updates.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const gallery = pGalleryText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
    if (!pCategoryId || gallery.length === 0) {
      setFormError('Category and at least one photograph URL are required.');
      return;
    }
    const orig = pOriginalPrice.trim() === '' ? null : Number(pOriginalPrice);
    const disc = pDiscountedPrice.trim() === '' ? null : Number(pDiscountedPrice);
    if (orig !== null && disc !== null && disc > orig) {
      setFormError('Selling price cannot exceed original MRP.');
      return;
    }

    setAddingProduct(true);
    try {
      await createNewProduct({
        name: pName.trim(),
        categoryId: pCategoryId,
        mainImage: gallery[0],
        galleryImages: gallery,
        shortDescription: pShortDesc.trim(),
        description: pDesc.trim(),
        designInfo: pDesignInfo.trim(),
        fabricInfo: pFabricInfo.trim(),
        careInstructions: pCareInfo.trim(),
        highlights: pHighlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 20),
        specifications: pSpecifications.trim(),
        sizeInfo: pSizeInfo.trim(),
        originalPrice: orig,
        discountedPrice: disc,
        inStock: pInStock,
        isActive: true,
        status: pStatus,
        isNewArrival: pNewArrival,
        isBestSeller: pBestSeller,
        batchLabel: pBatchLabel,
      });
      setPName('');
      setPOriginalPrice('');
      setPDiscountedPrice('');
      setPShortDesc('');
      setPDesc('');
      setPDesignInfo('');
      setPFabricInfo('');
      setPCareInfo('');
      setPHighlightsText('');
      setPSpecifications('');
      setPSizeInfo('');
      setPGalleryText('');
      setTab('products');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setAddingProduct(false);
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cImageUrl.trim()) return;
    setAddingCategory(true);
    try {
      await createNewCategory({
        name: cName,
        description: cDesc,
        imageUrl: cImageUrl,
        displayOrder: categories.length + 1,
      });
      setCName('');
      setCDesc('');
      setCImageUrl('');
    } finally {
      setAddingCategory(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingMedia(true);
    try {
      await updateStoreSettings({
        ...draftSettings,
        heroVideoUrls: heroVideosText.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 3),
        heroPhotoUrls: heroPhotosText.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 3),
      });
    } finally {
      setSavingMedia(false);
    }
  };

  const statusLabel = (s: ProductStatus) => {
    if (s === 'active') return 'Active';
    if (s === 'draft') return 'Draft';
    return 'Pending Information';
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#261215]">
            Catalogue Manager
          </h1>
          <p className="text-sm text-[#5A393E] mt-1 tabular-nums">
            {products.length} products across {categories.length} {categories.length === 1 ? 'category' : 'categories'} (Phase 1: {phase1Count} · Phase 2: {phase2Count}) · Next reserved code: <strong>{nextReservedCode}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#EFE6D5] border border-[#B7A489] text-[#261215] text-xs font-semibold hover:border-[#5B1E25] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={handleSyncCompleteDetails}
            disabled={syncingDetails || syncing || syncingPhase2}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-semibold hover:bg-[#43141A] transition-colors cursor-pointer"
          >
            <Database className="w-4 h-4" />
            <span>{syncingDetails ? 'Updating 25 Products...' : 'Sync All 25 Details & Categories'}</span>
          </button>

          <button
            type="button"
            onClick={handleSyncPhase2}
            disabled={syncingPhase2 || syncing || syncingDetails}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#EFE6D5] border border-[#5B1E25]/60 text-[#5B1E25] text-xs font-semibold hover:bg-[#E5D7C0] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{syncingPhase2 ? 'Syncing Phase 2...' : 'Sync Phase 2 (016..025)'}</span>
          </button>

          {isUsingFallbackSeed ? (
            <button
              type="button"
              onClick={handleSyncInitial}
              disabled={syncing || syncingPhase2}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#EFE6D5] border border-[#5B1E25]/60 text-[#5B1E25] text-xs font-semibold hover:bg-[#E5D7C0] transition-colors cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>{syncing ? 'Syncing...' : 'Seed All Missing (001..025)'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReplaceOpen(true)}
              disabled={syncing || syncingPhase2}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#EFE6D5] border border-[#B7A489] text-[#3B1B20] text-xs font-medium hover:border-[#5B1E25] transition-colors cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>Backup &amp; Replace Phase 1</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Complete 25-Product Metadata Sync Summary */}
      {catalogUpdateResult && (
        <div className="rounded-2xl border border-[#8E4A4D]/60 bg-[#EFE6D5] p-4 space-y-1.5 text-sm text-[#261215]">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold text-[#5B1E25]">
              All 25 Products &amp; 8 Categories Synced — Zero Images Altered
            </p>
            <button
              type="button"
              onClick={() => setCatalogUpdateResult(null)}
              aria-label="Dismiss catalog sync summary"
              className="text-xs text-[#5A393E] hover:text-[#261215] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
          <p className="text-xs text-[#381C20] tabular-nums">
            Categories synced: <strong>{catalogUpdateResult.categoriesEnsured}</strong> · Legacy empty categories removed: <strong>{catalogUpdateResult.legacyCategoriesRemoved}</strong> · Products updated: <strong>{catalogUpdateResult.productsUpdated}</strong> · Added: <strong>{catalogUpdateResult.productsCreated}</strong> · New Arrivals: <strong>{catalogUpdateResult.newArrivalsCount}</strong> · Best Sellers: <strong>{catalogUpdateResult.bestSellersCount}</strong>
          </p>
        </div>
      )}

      {/* Inline Phase 2 Additive Sync Verification Summary */}
      {phase2SyncResult && (
        <div className="rounded-2xl border border-[#8E4A4D]/60 bg-[#EFE6D5] p-4 space-y-1.5 text-sm text-[#261215]">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold text-[#5B1E25]">
              Phase 2 Additive Sync Completed — Zero Deletions
            </p>
            <button
              type="button"
              onClick={() => setPhase2SyncResult(null)}
              aria-label="Dismiss Phase 2 sync summary"
              className="text-xs text-[#5A393E] hover:text-[#261215] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
          <p className="text-xs text-[#381C20] tabular-nums">
            Phase 1 verified (read-only): <strong>{phase2SyncResult.phase1VerifiedCount}/15</strong> · Phase 2 newly added: <strong>{phase2SyncResult.phase2CreatedCount}</strong> · Phase 2 already present (untouched): <strong>{phase2SyncResult.phase2PreservedCount}</strong> · Total live Firestore products: <strong>{phase2SyncResult.totalLiveAfterSync}</strong>
          </p>
          {phase2SyncResult.phase1MissingCodes.length > 0 && (
            <p className="text-xs font-medium text-[#7B1D24]">
              Missing Phase 1 codes (not modified by Phase 2 sync): {phase2SyncResult.phase1MissingCodes.join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Inline Phase 1 Replacement Confirmation */}
      {confirmReplaceOpen && (
        <div className="rounded-2xl border-2 border-[#5B1E25] bg-[#EFE6D5] p-5 space-y-3">
          <h2 className="font-serif-luxury text-xl font-semibold text-[#261215]">
            Confirm Phase 1 Collection Replacement
          </h2>
          <p className="text-sm text-[#381C20] leading-relaxed">
            This will: (1) save an immutable backup of all current Firestore products and categories inside <code>catalogBackups</code>, (2) remove only old product records outside <code>PRODUCT-001</code>..<code>PRODUCT-015</code>, and (3) insert any missing Phase 1 records with blank commercial fields and status <code>pending_information</code>. Existing customer accounts, orders, reviews, settings, logo, and videos remain untouched.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleConfirmPhase1Replacement}
              disabled={syncing}
              className="px-5 py-2 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-semibold hover:bg-[#43141A] cursor-pointer"
            >
              {syncing ? 'Backing up & replacing...' : 'Confirm Backup & Replace'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReplaceOpen(false)}
              disabled={syncing}
              className="px-4 py-2 rounded-lg bg-[#FAF4EB] border border-[#B7A489] text-[#261215] text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#CBB89D] pb-3">
        {[
          { id: 'products', label: `Products (${products.length})` },
          { id: 'add-product', label: `Add Product (${nextReservedCode})` },
          { id: 'categories', label: `Categories (${categories.length})` },
          { id: 'media', label: 'Logo, Videos & Banners' },
          { id: 'orders', label: `Order Requests (${orders.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-[#5B1E25] text-[#FAF4EB]'
                : 'bg-[#EFE6D5] text-[#3B1B20] border border-[#CBB89D]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Products List */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#5B1E25] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Search by PRODUCT-001, PRODUCT-025, name, batch, or fabric..."
                className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg pl-9 pr-3.5 py-2 text-sm text-[#261215]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value as typeof batchFilter)}
                aria-label="Filter products by batch"
                className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-xs font-medium text-[#261215]"
              >
                <option value="all">All Batches ({products.length})</option>
                <option value="Phase 1">Phase 1 ({phase1Count})</option>
                <option value="Phase 2">Phase 2 ({phase2Count})</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                aria-label="Filter products by status"
                className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-xs font-medium text-[#261215]"
              >
                <option value="all">All Statuses ({products.length})</option>
                <option value="pending_information">Pending Information</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          {filteredProducts.map((prod) => {
            const cat = getCategoryById(prod.categoryId);
            const code = getProductDisplayCode(prod);
            const hasPrice = hasConfirmedProductPrice(prod);
            return (
              <div
                key={prod.id}
                className="reet-rose-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <BoutiqueImage
                  src={prod.mainImage}
                  alt={getProductDisplayTitle(prod)}
                  objectPosition={prod.mainImage.toLowerCase().includes('image-01.jpg') ? 'object-top' : 'object-center'}
                  className="w-16 sm:w-20 aspect-[3/4] rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B272C] tabular-nums">
                    <span className="font-bold text-[#261215]">{code}</span>
                    <span>·</span>
                    <span>{cat?.name || 'Uncategorized'}</span>
                    <span>·</span>
                    <span>{prod.batchLabel || 'Phase 1'}</span>
                    <span>·</span>
                    <span>{prod.galleryImages.length} photos</span>
                    <span>·</span>
                    <span className="font-semibold text-[#5B1E25]">
                      {statusLabel(prod.status)}
                    </span>
                  </div>
                  <h2 className="font-serif-luxury text-xl font-semibold text-[#261215] mt-0.5">
                    {prod.name.trim() ? prod.name : <span className="italic text-[#4B272C]">Name pending</span>}
                  </h2>
                  {hasPrice ? (
                    <p className="text-sm font-medium text-[#261215] tabular-nums mt-0.5">
                      Selling {formatINR(prod.discountedPrice as number)}{' '}
                      {prod.originalPrice !== null && prod.originalPrice > (prod.discountedPrice as number) && (
                        <span className="line-through text-xs text-[#4B272C]">
                          {formatINR(prod.originalPrice)}
                        </span>
                      )}
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-[#5B1E25] italic mt-0.5">
                      Price &amp; commercial details blank — click Edit Details
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditProduct(prod)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-semibold hover:bg-[#43141A] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Details</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProduct(prod, { isNewArrival: !prod.isNewArrival })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      prod.isNewArrival ? 'bg-[#8E4A4D] text-[#FAF4EB]' : 'bg-[#FAF4EB]/80 text-[#3B1B20]'
                    }`}
                  >
                    New Arrival
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProduct(prod, { isBestSeller: !prod.isBestSeller })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      prod.isBestSeller ? 'bg-[#8E4A4D] text-[#FAF4EB]' : 'bg-[#FAF4EB]/80 text-[#3B1B20]'
                    }`}
                  >
                    Best Seller
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProduct(prod, { inStock: !prod.inStock })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      prod.inStock ? 'bg-[#EFE6D5] text-[#261215]' : 'bg-[#3A161C]/25 text-[#261215]'
                    }`}
                  >
                    {prod.inStock ? 'In Stock' : 'Out of Stock'}
                  </button>
                  {!isUsingFallbackSeed && (
                    confirmDeleteId === prod.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteProduct(prod.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 rounded-lg bg-[#FAF4EB]/80 text-[#261215] text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(prod.id)}
                        aria-label={`Delete ${code}`}
                        className="p-2 rounded-lg bg-[#FAF4EB]/80 text-[#7B1D24] hover:bg-[#5B1E25] hover:text-[#FAF4EB] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add New Product Form (Phase 2 ready — auto-reserves PRODUCT-016+) */}
      {tab === 'add-product' && (
        <form
          onSubmit={handleAddProduct}
          className="max-w-3xl rounded-2xl border border-[#C89797]/75 bg-[#EFE6D5]/90 p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
              Add New Product (Phase 2)
            </h2>
            <span className="px-3 py-1 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-semibold tabular-nums">
              Next Auto Code: {nextReservedCode}
            </span>
          </div>
          <p className="text-xs text-[#5A393E]">
            Strictly additive — preserves all existing Phase 1 records and photographs. Commercial fields may be left blank until confirmed.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Product Name (optional while pending)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <select
              value={pStatus}
              onChange={(e) => setPStatus(e.target.value as ProductStatus)}
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            >
              <option value="pending_information">Status: Pending Information</option>
              <option value="active">Status: Active</option>
              <option value="draft">Status: Draft</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <select
              required
              value={pCategoryId}
              onChange={(e) => setPCategoryId(e.target.value)}
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              value={pOriginalPrice}
              onChange={(e) => setPOriginalPrice(e.target.value)}
              placeholder="Original Price MRP (₹, optional)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="number"
              min={0}
              value={pDiscountedPrice}
              onChange={(e) => setPDiscountedPrice(e.target.value)}
              placeholder="Selling Price (₹, optional)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
          </div>

          <textarea
            rows={3}
            required
            value={pGalleryText}
            onChange={(e) => setPGalleryText(e.target.value)}
            placeholder="Product photograph URLs (one per line; first URL becomes main image) *"
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />

          <input
            type="text"
            value={pShortDesc}
            onChange={(e) => setPShortDesc(e.target.value)}
            placeholder="Short listing description (optional)"
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />

          <textarea
            rows={3}
            value={pDesc}
            onChange={(e) => setPDesc(e.target.value)}
            placeholder="Detailed description (optional)"
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={pFabricInfo}
              onChange={(e) => setPFabricInfo(e.target.value)}
              placeholder="Fabric (optional)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="text"
              value={pSizeInfo}
              onChange={(e) => setPSizeInfo(e.target.value)}
              placeholder="Size info (optional)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
          </div>

          <textarea
            rows={2}
            value={pHighlightsText}
            onChange={(e) => setPHighlightsText(e.target.value)}
            placeholder="Highlights (one per line, optional)"
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={pDesignInfo}
              onChange={(e) => setPDesignInfo(e.target.value)}
              placeholder="Design details (optional)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="text"
              value={pBatchLabel}
              onChange={(e) => setPBatchLabel(e.target.value)}
              placeholder="Batch label (e.g. Phase 2)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={pSpecifications}
              onChange={(e) => setPSpecifications(e.target.value)}
              placeholder="Specifications (optional)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="text"
              value={pCareInfo}
              onChange={(e) => setPCareInfo(e.target.value)}
              placeholder="Care instructions (optional)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-[#261215]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={pNewArrival} onChange={(e) => setPNewArrival(e.target.checked)} />
              <span>New Arrival</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={pBestSeller} onChange={(e) => setPBestSeller(e.target.checked)} />
              <span>Best Seller</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={pInStock} onChange={(e) => setPInStock(e.target.checked)} />
              <span>In Stock</span>
            </label>
          </div>

          {formError && <p className="text-xs font-medium text-[#7B1D24]">{formError}</p>}

          <button
            type="submit"
            disabled={addingProduct}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-sm font-semibold hover:bg-[#43141A] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{addingProduct ? 'Saving Product...' : `Add ${nextReservedCode} to Catalogue`}</span>
          </button>
        </form>
      )}

      {/* Categories Management */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-3">
            {categories.map((cat) => (
              <div key={cat.id} className="reet-rose-card rounded-2xl p-4 flex items-center gap-4">
                <BoutiqueImage
                  src={cat.imageUrl}
                  alt={cat.name}
                  objectPosition={cat.imageUrl.toLowerCase().includes('image-01.jpg') ? 'object-top' : 'object-center'}
                  className="w-16 h-16 aspect-square rounded-full shrink-0"
                />
                <div>
                  <h3 className="font-serif-luxury text-xl font-semibold text-[#261215]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#3F2024] tabular-nums">
                    {getCategoryProductCount(cat.id)} products assigned
                  </p>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddCategory}
            className="rounded-2xl border border-[#C89797]/75 bg-[#EFE6D5]/90 p-6 space-y-4"
          >
            <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
              Create New Category
            </h2>
            <input
              type="text"
              required
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              placeholder="Category Name *"
              className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="text"
              required
              value={cImageUrl}
              onChange={(e) => setCImageUrl(e.target.value)}
              placeholder="Category photograph URL *"
              className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <textarea
              rows={2}
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              placeholder="Category description"
              className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <button
              type="submit"
              disabled={addingCategory}
              className="px-5 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-semibold cursor-pointer"
            >
              {addingCategory ? 'Creating...' : 'Create Category'}
            </button>
          </form>
        </div>
      )}

      {/* Logo, Hero Videos/Photos, Section Videos & Banners */}
      {tab === 'media' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-3xl rounded-2xl border border-[#C89797]/75 bg-[#EFE6D5]/90 p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
            Brand Logo, Campaign Media &amp; Banners
          </h2>

          <input
            type="text"
            value={draftSettings.brandLogoUrl}
            onChange={(e) => setDraftSettings({ ...draftSettings, brandLogoUrl: e.target.value })}
            placeholder="Original Brand Logo URL (transparent PNG/SVG)"
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />

          <textarea
            rows={3}
            value={heroVideosText}
            onChange={(e) => setHeroVideosText(e.target.value)}
            placeholder="Hero 9:16 video URLs (up to 3, one per line)"
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />

          <textarea
            rows={3}
            value={heroPhotosText}
            onChange={(e) => setHeroPhotosText(e.target.value)}
            placeholder="Hero 9:16 photograph URLs (up to 3, one per line)"
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={draftSettings.newArrivalsVideoUrl}
              onChange={(e) => setDraftSettings({ ...draftSettings, newArrivalsVideoUrl: e.target.value })}
              placeholder="New Arrivals Video URL (unique)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="text"
              value={draftSettings.bestSellersVideoUrl}
              onChange={(e) => setDraftSettings({ ...draftSettings, bestSellersVideoUrl: e.target.value })}
              placeholder="Best Sellers Video URL (unique)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#CBB89D]">
            <input
              type="text"
              value={draftSettings.discountBanner1Headline}
              onChange={(e) => setDraftSettings({ ...draftSettings, discountBanner1Headline: e.target.value })}
              placeholder="First Discount Banner Headline"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="text"
              value={draftSettings.discountBanner1Subtext}
              onChange={(e) => setDraftSettings({ ...draftSettings, discountBanner1Subtext: e.target.value })}
              placeholder="First Discount Banner Subtext"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="text"
              value={draftSettings.discountBanner2Headline}
              onChange={(e) => setDraftSettings({ ...draftSettings, discountBanner2Headline: e.target.value })}
              placeholder="Second Discount Banner Headline"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="text"
              value={draftSettings.discountBanner2Subtext}
              onChange={(e) => setDraftSettings({ ...draftSettings, discountBanner2Subtext: e.target.value })}
              placeholder="Second Discount Banner Subtext"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
          </div>

          <button
            type="submit"
            disabled={savingMedia}
            className="px-6 py-3 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-sm font-semibold cursor-pointer"
          >
            {savingMedia ? 'Saving...' : 'Save Media & Banners'}
          </button>
        </form>
      )}

      {/* Admin Orders List */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-[#5A393E]">No customer order requests received yet.</p>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="reet-rose-card rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="font-serif-luxury text-xl font-semibold text-[#261215] tabular-nums">
                      {ord.orderNumber} — {ord.customerName}
                    </p>
                    <p className="text-xs text-[#3F2024]">
                      {ord.customerPhone} · {ord.city}, {ord.state} {ord.pincode}
                    </p>
                  </div>
                  <p className="text-base font-semibold text-[#261215] tabular-nums">
                    {formatINR(ord.totalAmount)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={ord.status}
                    onChange={(e) =>
                      adminUpdateOrder(
                        ord.id,
                        e.target.value as OrderRequest['status'],
                        ord.paymentStatus
                      )
                    }
                    className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-1.5 text-xs text-[#261215]"
                  >
                    <option value="pending_confirmation">Pending Confirmation</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <select
                    value={ord.paymentStatus}
                    onChange={(e) =>
                      adminUpdateOrder(
                        ord.id,
                        ord.status,
                        e.target.value as OrderRequest['paymentStatus']
                      )
                    }
                    className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-1.5 text-xs text-[#261215]"
                  >
                    <option value="payment_gateway_pending">Payment Gateway Pending</option>
                    <option value="cod_confirmed">COD Confirmed</option>
                    <option value="verified">Payment Verified</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Full Independent Product Edit Modal (Immutable productCode preserved!) */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-[#16080B]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${getProductDisplayCode(editingProduct)}`}
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#C89797] bg-[#EFE6D5] p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#CBB89D] pb-3">
              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-[#5B1E25] tabular-nums">
                  PERMANENT CODE (IMMUTABLE): {getProductDisplayCode(editingProduct)}
                </p>
                <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
                  Edit Product Details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Close edit modal"
                className="w-9 h-9 rounded-full bg-[#FAF4EB] text-[#261215] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Product Name</label>
                <input
                  type="text"
                  value={eName}
                  onChange={(e) => setEName(e.target.value)}
                  placeholder="Leave blank if pending"
                  className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Status</label>
                <select
                  value={eStatus}
                  onChange={(e) => setEStatus(e.target.value as ProductStatus)}
                  className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
                >
                  <option value="pending_information">Pending Information</option>
                  <option value="active">Active (Live with confirmed details)</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Category</label>
                <select
                  value={eCategoryId}
                  onChange={(e) => setECategoryId(e.target.value)}
                  className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Original Price MRP (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={eOriginalPrice}
                  onChange={(e) => setEOriginalPrice(e.target.value)}
                  placeholder="Blank if pending"
                  className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Selling Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={eDiscountedPrice}
                  onChange={(e) => setEDiscountedPrice(e.target.value)}
                  placeholder="Blank if pending"
                  className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Short Description</label>
              <input
                type="text"
                value={eShortDesc}
                onChange={(e) => setEShortDesc(e.target.value)}
                className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Full Description</label>
              <textarea
                rows={3}
                value={eDesc}
                onChange={(e) => setEDesc(e.target.value)}
                className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Fabric</label>
                <input
                  type="text"
                  value={eFabricInfo}
                  onChange={(e) => setEFabricInfo(e.target.value)}
                  className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Size Info</label>
                <input
                  type="text"
                  value={eSizeInfo}
                  onChange={(e) => setESizeInfo(e.target.value)}
                  className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Design Details</label>
                <input
                  type="text"
                  value={eDesignInfo}
                  onChange={(e) => setEDesignInfo(e.target.value)}
                  className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Care Instructions</label>
                <input
                  type="text"
                  value={eCareInfo}
                  onChange={(e) => setECareInfo(e.target.value)}
                  className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Highlights (one per line)</label>
              <textarea
                rows={2}
                value={eHighlightsText}
                onChange={(e) => setEHighlightsText(e.target.value)}
                className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B1B20] mb-1">Specifications</label>
              <input
                type="text"
                value={eSpecifications}
                onChange={(e) => setESpecifications(e.target.value)}
                className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-sm text-[#261215]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B1B20] mb-1">
                Product Photos (one URL per line — preserved unless edited)
              </label>
              <textarea
                rows={4}
                value={eGalleryText}
                onChange={(e) => setEGalleryText(e.target.value)}
                className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-xs text-[#261215] font-mono"
              />
            </div>

            <div className="flex flex-wrap gap-5 text-sm text-[#261215]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={eIsActive} onChange={(e) => setEIsActive(e.target.checked)} />
                <span>Visible on Site</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={eInStock} onChange={(e) => setEInStock(e.target.checked)} />
                <span>In Stock</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={eNewArrival} onChange={(e) => setENewArrival(e.target.checked)} />
                <span>New Arrival</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={eBestSeller} onChange={(e) => setEBestSeller(e.target.checked)} />
                <span>Best Seller</span>
              </label>
            </div>

            {editError && <p className="text-xs font-medium text-[#7B1D24]">{editError}</p>}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#CBB89D]">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 rounded-lg bg-[#FAF4EB] border border-[#B7A489] text-xs font-medium text-[#261215] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-5 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-semibold hover:bg-[#43141A] cursor-pointer"
              >
                {savingEdit ? 'Saving...' : `Save ${getProductDisplayCode(editingProduct)}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
