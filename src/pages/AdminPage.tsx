import { useEffect, useState, type FormEvent } from 'react';
import { Database, Lock, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { OrderRequest, Product, StoreSettings } from '../types/store';
import { formatINR } from '../types/store';
import { BoutiqueImage } from '../components/BoutiqueImage';

export function AdminPage() {
  const {
    user,
    isAdmin,
    isUsingFallbackSeed,
    categories,
    products,
    settings,
    orders,
    signInWithGoogle,
    syncInitialCatalogue,
    syncBatch02AndFlatlays,
    createNewCategory,
    createNewProduct,
    updateProduct,
    deleteProduct,
    updateStoreSettings,
    adminUpdateOrder,
    getCategoryById,
    getCategoryProductCount,
  } = useStore();

  const [tab, setTab] = useState<'products' | 'add-product' | 'categories' | 'media' | 'orders'>('products');
  const [syncing, setSyncing] = useState(false);

  // Add Product Form State
  const [pName, setPName] = useState('');
  const [pSku, setPSku] = useState('');
  const [pCategoryId, setPCategoryId] = useState(categories[0]?.id || '');
  const [pOriginalPrice, setPOriginalPrice] = useState('4000');
  const [pDiscountedPrice, setPDiscountedPrice] = useState('2699');
  const [pShortDesc, setPShortDesc] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pDesignInfo, setPDesignInfo] = useState('');
  const [pFabricInfo, setPFabricInfo] = useState('');
  const [pCareInfo, setPCareInfo] = useState('');
  const [pBatchLabel, setPBatchLabel] = useState('Batch 02');
  const [pGalleryText, setPGalleryText] = useState('');
  const [pNewArrival, setPNewArrival] = useState(true);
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

  // Inline Price Edit & Delete Confirmation State
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingOriginalPriceVal, setEditingOriginalPriceVal] = useState('');
  const [editingPriceVal, setEditingPriceVal] = useState('');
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

  if (!user || !isAdmin) {
    return (
      <main className="max-w-md mx-auto px-5 py-16 text-center">
        <div className="reet-rose-card rounded-2xl p-8 space-y-4">
          <Lock className="w-9 h-9 text-[#5B1E25] mx-auto" />
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#261215]">
            Boutique Admin Access
          </h1>
          <p className="text-sm text-[#381C20]">
            {user
              ? 'This account does not have catalogue manager permissions.'
              : 'Sign in with the verified REET RIWAZ admin account to add batches, edit prices, or upload media.'}
          </p>
          {!user && (
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="w-full py-3 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-sm font-semibold cursor-pointer"
            >
              Sign In with Google
            </button>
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

  const handleSyncBatch02 = async () => {
    setSyncing(true);
    try {
      await syncBatch02AndFlatlays();
    } finally {
      setSyncing(false);
    }
  };

  const handleAddProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const gallery = pGalleryText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!pName.trim() || !pCategoryId || gallery.length === 0) {
      setFormError('Product name, category, and at least one photograph URL are required.');
      return;
    }
    setAddingProduct(true);
    try {
      await createNewProduct({
        sku: pSku.trim() || `RR-SR-${String(products.length + 1).padStart(3, '0')}`,
        name: pName,
        categoryId: pCategoryId,
        mainImage: gallery[0],
        galleryImages: gallery,
        shortDescription: pShortDesc || pDesc.slice(0, 160) || pName,
        description: pDesc || pShortDesc || pName,
        designInfo: pDesignInfo,
        fabricInfo: pFabricInfo,
        careInstructions: pCareInfo,
        originalPrice: Number(pOriginalPrice) || 4000,
        discountedPrice: Number(pDiscountedPrice) || 2699,
        inStock: pInStock,
        isNewArrival: pNewArrival,
        isBestSeller: pBestSeller,
        batchLabel: pBatchLabel,
      });
      setPName('');
      setPSku('');
      setPShortDesc('');
      setPDesc('');
      setPDesignInfo('');
      setPFabricInfo('');
      setPCareInfo('');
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

  const startPriceEdit = (prod: Product) => {
    setEditingPriceId(prod.id);
    setEditingOriginalPriceVal(String(prod.originalPrice || ''));
    setEditingPriceVal(String(prod.discountedPrice || ''));
  };

  const commitPriceEdit = async (prod: Product) => {
    const nextSelling = Number(editingPriceVal);
    if (!Number.isFinite(nextSelling) || nextSelling < 0) return;
    const rawOriginal = Number(editingOriginalPriceVal);
    const nextOriginal =
      Number.isFinite(rawOriginal) && rawOriginal >= nextSelling
        ? rawOriginal
        : nextSelling;
    await updateProduct(prod, {
      originalPrice: nextOriginal,
      discountedPrice: nextSelling,
    });
    setEditingPriceId(null);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#261215]">
            Catalogue Manager
          </h1>
          <p className="text-sm text-[#5A393E] mt-1 tabular-nums">
            {products.length} products across {categories.length} categories — adding new batches never overwrites older records.
          </p>
        </div>

        {isUsingFallbackSeed ? (
          <button
            type="button"
            onClick={handleSyncInitial}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-semibold hover:bg-[#43141A] transition-colors cursor-pointer"
          >
            <Database className="w-4 h-4" />
            <span>{syncing ? 'Syncing...' : 'Initialize Catalogue in Database'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSyncBatch02}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8E4A4D] text-[#FAF4EB] text-xs font-semibold hover:bg-[#5B1E25] transition-colors cursor-pointer"
          >
            <Database className="w-4 h-4" />
            <span>{syncing ? 'Syncing...' : 'Sync Batch 02 & Flat-Lay Photos'}</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#CBB89D] pb-3">
        {[
          { id: 'products', label: `Products (${products.length})` },
          { id: 'add-product', label: 'Add New Product' },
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
          {products.map((prod) => {
            const cat = getCategoryById(prod.categoryId);
            return (
              <div
                key={prod.id}
                className="reet-rose-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <BoutiqueImage
                  src={prod.mainImage}
                  alt={prod.name}
                  objectPosition={prod.mainImage.toLowerCase().endsWith('.jpg') ? 'object-center' : 'object-top'}
                  className="w-16 sm:w-20 aspect-[3/4] rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#4B272C] tabular-nums">
                    {prod.sku} · {cat?.name || 'Uncategorized'} · {prod.batchLabel} · {prod.galleryImages.length} photos
                  </p>
                  <h2 className="font-serif-luxury text-xl font-semibold text-[#261215]">
                    {prod.name}
                  </h2>
                  {prod.discountedPrice > 0 ? (
                    <p className="text-sm font-medium text-[#261215] tabular-nums mt-0.5">
                      Selling {formatINR(prod.discountedPrice)}{' '}
                      <span className="line-through text-xs text-[#4B272C]">
                        {formatINR(prod.originalPrice)}
                      </span>
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-[#5B1E25] italic mt-0.5">
                      Price unconfirmed — click Edit Price to set MRP &amp; selling price
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateProduct(prod, { isNewArrival: !prod.isNewArrival })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      prod.isNewArrival ? 'bg-[#5B1E25] text-[#FAF4EB]' : 'bg-[#FAF4EB]/80 text-[#3B1B20]'
                    }`}
                  >
                    New Arrival
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProduct(prod, { isBestSeller: !prod.isBestSeller })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      prod.isBestSeller ? 'bg-[#5B1E25] text-[#FAF4EB]' : 'bg-[#FAF4EB]/80 text-[#3B1B20]'
                    }`}
                  >
                    Best Seller
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProduct(prod, { inStock: !prod.inStock })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      prod.inStock ? 'bg-[#8E4A4D] text-[#FAF4EB]' : 'bg-[#3A161C]/25 text-[#261215]'
                    }`}
                  >
                    {prod.inStock ? 'In Stock' : 'Out of Stock'}
                  </button>
                  {editingPriceId === prod.id ? (
                    <div className="inline-flex flex-wrap items-center gap-1.5 bg-[#FAF4EB] rounded-lg px-2.5 py-1.5">
                      <input
                        type="number"
                        min={0}
                        value={editingOriginalPriceVal}
                        onChange={(e) => setEditingOriginalPriceVal(e.target.value)}
                        placeholder="MRP"
                        aria-label="Original MRP price"
                        className="w-18 text-xs text-[#261215] bg-transparent border-r border-[#CBB89D] pr-1.5 focus:outline-none tabular-nums"
                      />
                      <input
                        type="number"
                        min={0}
                        value={editingPriceVal}
                        onChange={(e) => setEditingPriceVal(e.target.value)}
                        placeholder="Selling"
                        aria-label="New selling price"
                        className="w-18 text-xs text-[#261215] bg-transparent focus:outline-none tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => commitPriceEdit(prod)}
                        className="px-2 py-1 rounded bg-[#5B1E25] text-[#FAF4EB] text-[11px] font-medium cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPriceId(null)}
                        className="px-1.5 py-1 text-[11px] text-[#523035] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startPriceEdit(prod)}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF4EB]/90 text-[#261215] text-xs font-medium cursor-pointer"
                    >
                      Edit Price
                    </button>
                  )}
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
                        aria-label={`Delete ${prod.name}`}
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

      {/* Add New Product Form (incremental batch additions) */}
      {tab === 'add-product' && (
        <form
          onSubmit={handleAddProduct}
          className="max-w-3xl rounded-2xl border border-[#C89797]/75 bg-[#EFE6D5]/90 p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
            Add Product to Catalogue
          </h2>
          <p className="text-xs text-[#5A393E]">
            Creates a brand-new unique record without altering or removing any previously uploaded products.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Product Name *"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="text"
              value={pSku}
              onChange={(e) => setPSku(e.target.value)}
              placeholder="SKU (e.g. RR-SR-006)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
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
              required
              min={0}
              value={pOriginalPrice}
              onChange={(e) => setPOriginalPrice(e.target.value)}
              placeholder="Original Price (₹)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="number"
              required
              min={0}
              value={pDiscountedPrice}
              onChange={(e) => setPDiscountedPrice(e.target.value)}
              placeholder="Selling Price (₹)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
          </div>

          <textarea
            rows={3}
            required
            value={pGalleryText}
            onChange={(e) => setPGalleryText(e.target.value)}
            placeholder="Product photograph URLs (one per line; first URL becomes the main listing image) *"
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />

          <input
            type="text"
            required
            value={pShortDesc}
            onChange={(e) => setPShortDesc(e.target.value)}
            placeholder="Short listing description *"
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />

          <textarea
            rows={3}
            value={pDesc}
            onChange={(e) => setPDesc(e.target.value)}
            placeholder="Detailed description"
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={pDesignInfo}
              onChange={(e) => setPDesignInfo(e.target.value)}
              placeholder="Design details"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
            <input
              type="text"
              value={pBatchLabel}
              onChange={(e) => setPBatchLabel(e.target.value)}
              placeholder="Batch label (e.g. Batch 02)"
              className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={pFabricInfo}
              onChange={(e) => setPFabricInfo(e.target.value)}
              placeholder="Confirmed fabric info (leave blank if unconfirmed)"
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
              <input
                type="checkbox"
                checked={pNewArrival}
                onChange={(e) => setPNewArrival(e.target.checked)}
              />
              <span>New Arrival</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={pBestSeller}
                onChange={(e) => setPBestSeller(e.target.checked)}
              />
              <span>Best Seller</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={pInStock}
                onChange={(e) => setPInStock(e.target.checked)}
              />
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
            <span>{addingProduct ? 'Saving Product...' : 'Add Product to Catalogue'}</span>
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
                  objectPosition={cat.imageUrl.toLowerCase().endsWith('.jpg') ? 'object-center' : 'object-top'}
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
    </main>
  );
}
