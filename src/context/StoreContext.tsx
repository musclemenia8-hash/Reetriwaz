import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_STORE_SETTINGS,
} from '../data/initialCatalog';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  addNewProduct,
  addUserWishlistItem,
  cancelCustomerOrder,
  createCategory,
  deleteProductRecord,
  fetchAllOrdersForAdmin,
  fetchCategories,
  fetchCustomerOrders,
  fetchProducts,
  fetchReviews,
  fetchStoreSettings,
  fetchUserCart,
  fetchUserProfile,
  fetchUserWishlist,
  removeUserCartItem,
  removeUserWishlistItem,
  replaceCatalogWithPhase1 as replaceCatalogWithPhase1Service,
  saveStoreSettings,
  saveUserProfile,
  seedInitialCatalogueIfMissing,
  syncCompleteCatalogDetails as syncCompleteCatalogDetailsService,
  syncPhase2Products as syncPhase2ProductsService,
  submitOrderRequest,
  submitReview,
  updateOrderStatusByAdmin,
  updateProductRecord,
  upsertUserCartItem,
} from '../services/storeService';
import type {
  CartEntry,
  Category,
  OrderRequest,
  Product,
  ProductStatus,
  Review,
  RouteView,
  StoreSettings,
  UserProfile,
} from '../types/store';
import { getProductDisplayCode, getProductDisplayTitle, hasConfirmedProductPrice } from '../types/store';

const LOCAL_CART_KEY = 'reet_riwaz_cart_v1';
const LOCAL_WISHLIST_KEY = 'reet_riwaz_wishlist_v1';

interface ToastState {
  id: number;
  message: string;
}

interface StoreContextValue {
  // Navigation
  route: RouteView;
  navigate: (next: RouteView) => void;
  // Data
  categories: Category[];
  products: Product[];
  reviews: Review[];
  settings: StoreSettings;
  orders: OrderRequest[];
  loadingCatalogue: boolean;
  isUsingFallbackSeed: boolean;
  // Auth
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string;
  clearAuthError: () => void;
  isAdmin: boolean;
  profile: UserProfile | null;
  signInWithGoogle: (options?: { forceRedirect?: boolean }) => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (next: Omit<UserProfile, 'uid' | 'updatedAt'>) => Promise<void>;
  // Cart & Wishlist
  cart: CartEntry[];
  cartCount: number;
  wishlist: string[];
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  // Reviews & Orders
  addReview: (productId: string, rating: number, comment: string, authorName: string) => Promise<void>;
  placeOrderRequest: (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    city: string;
    state: string;
    pincode: string;
    notes: string;
  }) => Promise<OrderRequest>;
  cancelOrder: (orderId: string) => Promise<void>;
  refreshOrders: () => Promise<void>;
  // Admin Actions
  syncInitialCatalogue: () => Promise<{ categoriesAdded: number; productsAdded: number }>;
  replaceCatalogWithPhase1: () => Promise<{
    backupDocId: string;
    backedUpOldCount: number;
    deletedOldCount: number;
    categoriesRemoved: number;
    phase1CreatedCount: number;
    phase1PreservedCount: number;
  }>;
  syncPhase2Products: () => Promise<{
    phase1VerifiedCount: number;
    phase1MissingCodes: string[];
    phase2CreatedCount: number;
    phase2PreservedCount: number;
    totalLiveAfterSync: number;
  }>;
  syncCompleteCatalogDetails: () => Promise<{
    categoriesEnsured: number;
    legacyCategoriesRemoved: number;
    productsUpdated: number;
    productsCreated: number;
    newArrivalsCount: number;
    bestSellersCount: number;
  }>;
  createNewCategory: (input: {
    name: string;
    description: string;
    imageUrl: string;
    displayOrder: number;
  }) => Promise<Category>;
  createNewProduct: (input: {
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
  }) => Promise<Product>;
  updateProduct: (product: Product, patch: Partial<Product>) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  updateStoreSettings: (next: StoreSettings) => Promise<void>;
  adminUpdateOrder: (
    orderId: string,
    status: OrderRequest['status'],
    paymentStatus: OrderRequest['paymentStatus']
  ) => Promise<void>;
  refreshCatalogue: () => Promise<void>;
  // Derived helpers
  getCategoryById: (categoryId: string) => Category | undefined;
  getCategoryProductCount: (categoryId: string) => number;
  getProductBySlug: (slug: string) => Product | undefined;
  getProductById: (id: string) => Product | undefined;
  // Toast
  toast: ToastState | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
  // Drawers
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readLocalCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is CartEntry =>
        typeof x === 'object' &&
        x !== null &&
        typeof x.productId === 'string' &&
        typeof x.quantity === 'number' &&
        x.quantity >= 1
    );
  } catch {
    return [];
  }
}

function readLocalWishlist(): string[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function parseHashRoute(): RouteView {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash || hash === '') return { page: 'home' };
  const [segment, param] = hash.split('/');
  switch (segment) {
    case 'shop':
      if (param === 'new-arrivals') return { page: 'shop', filter: 'new-arrivals' };
      if (param === 'best-sellers') return { page: 'shop', filter: 'best-sellers' };
      return { page: 'shop', filter: 'all' };
    case 'category':
      return { page: 'shop', filter: 'all', categorySlug: param || undefined };
    case 'categories':
      return { page: 'categories' };
    case 'product':
      return param ? { page: 'product', slug: decodeURIComponent(param) } : { page: 'shop', filter: 'all' };
    case 'search':
      return { page: 'search', query: param ? decodeURIComponent(param) : '' };
    case 'wishlist':
      return { page: 'wishlist' };
    case 'cart':
      return { page: 'cart' };
    case 'checkout':
      return { page: 'checkout' };
    case 'account':
      return { page: 'account' };
    case 'orders':
      return { page: 'orders' };
    case 'about':
      return { page: 'about' };
    case 'contact':
      return { page: 'contact' };
    case 'policy':
      if (param === 'shipping' || param === 'returns' || param === 'privacy' || param === 'terms' || param === 'faqs') {
        return { page: 'policy', type: param };
      }
      return { page: 'policy', type: 'shipping' };
    case 'admin':
      return { page: 'admin' };
    default:
      return { page: 'home' };
  }
}

function routeToHash(route: RouteView): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'shop':
      if (route.categorySlug) return `#/category/${encodeURIComponent(route.categorySlug)}`;
      if (route.filter === 'new-arrivals') return '#/shop/new-arrivals';
      if (route.filter === 'best-sellers') return '#/shop/best-sellers';
      return '#/shop';
    case 'categories':
      return '#/categories';
    case 'product':
      return `#/product/${encodeURIComponent(route.slug)}`;
    case 'search':
      return route.query ? `#/search/${encodeURIComponent(route.query)}` : '#/search';
    case 'wishlist':
      return '#/wishlist';
    case 'cart':
      return '#/cart';
    case 'checkout':
      return '#/checkout';
    case 'account':
      return '#/account';
    case 'orders':
      return '#/orders';
    case 'about':
      return '#/about';
    case 'contact':
      return '#/contact';
    case 'policy':
      return `#/policy/${route.type}`;
    case 'admin':
      return '#/admin';
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<RouteView>(() => parseHashRoute());
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_STORE_SETTINGS);
  const [orders, setOrders] = useState<OrderRequest[]>([]);
  const [loadingCatalogue, setLoadingCatalogue] = useState(true);
  const [isUsingFallbackSeed, setIsUsingFallbackSeed] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const clearAuthError = useCallback(() => setAuthError(''), []);

  const [cart, setCart] = useState<CartEntry[]>(() => readLocalCart());
  const [wishlist, setWishlist] = useState<string[]>(() => readLocalWishlist());

  const [toast, setToast] = useState<ToastState | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isAdmin = useMemo(
    () => Boolean(user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL),
    [user]
  );

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigate = useCallback((next: RouteView) => {
    const targetHash = routeToHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(next);
    setMenuOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Load central catalogue from Firestore
  const refreshCatalogue = useCallback(async () => {
    setLoadingCatalogue(true);
    try {
      const [dbCats, dbProds, dbSettings, dbReviews] = await Promise.all([
        fetchCategories(),
        fetchProducts(),
        fetchStoreSettings(),
        fetchReviews(),
      ]);

      if (dbCats.length > 0 && dbProds.length > 0) {
        setCategories(dbCats);
        setProducts(dbProds);
        setIsUsingFallbackSeed(false);
      } else {
        setCategories(dbCats.length > 0 ? dbCats : INITIAL_CATEGORIES);
        setProducts(dbProds.length > 0 ? dbProds : INITIAL_PRODUCTS);
        setIsUsingFallbackSeed(dbProds.length === 0);
      }

      setSettings(dbSettings);
      setReviews(dbReviews);
    } catch (error) {
      console.error('Catalogue fetch fallback:', error);
    } finally {
      setLoadingCatalogue(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalogue();
  }, [refreshCatalogue]);

  // Complete any pending Google Sign-In redirect result safely (Android Chrome / standalone domains)
  useEffect(() => {
    let active = true;
    const formatAuthError = (err: unknown): string => {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      if (code === 'auth/unauthorized-domain') {
        return `Sign-in blocked (${code}): "${host}" is not in Firebase Authorized Domains. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`;
      }
      if (code === 'auth/popup-blocked') {
        return 'Popup was blocked by your browser. Tap "Sign In with Redirect (Mobile)" below or allow popups.';
      }
      if (code === 'auth/popup-closed-by-user') {
        return 'Sign-in window was closed before completing login. Please try again.';
      }
      if (code === 'auth/network-request-failed') {
        return 'Network error while connecting to Google Sign-In. Check your internet connection and try again.';
      }
      if (code === 'auth/operation-not-allowed') {
        return 'Google Sign-In provider is disabled in Firebase Console (auth/operation-not-allowed).';
      }
      const msg = err instanceof Error ? err.message : String(err);
      return code ? `Google Sign-In failed (${code}): ${msg}` : `Google Sign-In failed: ${msg}`;
    };

    getRedirectResult(auth)
      .then((result) => {
        if (!active) return;
        if (result?.user) {
          setAuthError('');
          showToast('Signed in to Reet Riwaz.');
        }
      })
      .catch((err) => {
        if (!active) return;
        console.error('Google redirect result error:', err);
        setAuthError(formatAuthError(err));
      });

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setAuthError('');
        try {
          const [prof, dbCart, dbWish] = await Promise.all([
            fetchUserProfile(nextUser.uid),
            fetchUserCart(nextUser.uid),
            fetchUserWishlist(nextUser.uid),
          ]);
          if (!active) return;
          setProfile(prof);
          if (dbCart.length > 0) {
            setCart(dbCart);
            window.localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(dbCart));
          }
          if (dbWish.length > 0) {
            setWishlist(dbWish);
            window.localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(dbWish));
          }
        } catch (err) {
          console.error('Customer state load error:', err);
        }
      } else {
        setProfile(null);
        setOrders([]);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [showToast]);

  const refreshOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      return;
    }
    try {
      const list = isAdmin
        ? await fetchAllOrdersForAdmin()
        : await fetchCustomerOrders(user.uid);
      setOrders(list);
    } catch (err) {
      console.error('Orders load error:', err);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (authReady && user) {
      void refreshOrders();
    }
  }, [authReady, user, refreshOrders]);

  // Persist local guest cart & wishlist
  useEffect(() => {
    window.localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  // Update SEO document title dynamically per route
  useEffect(() => {
    if (route.page === 'product') {
      const prod = products.find((p) => p.slug === route.slug);
      document.title = prod
        ? `${getProductDisplayTitle(prod)} – Reet Riwaz`
        : 'Product Details – Reet Riwaz';
    } else if (route.page === 'shop') {
      if (route.categorySlug) {
        const cat = categories.find((c) => c.slug === route.categorySlug);
        document.title = cat ? `${cat.name} – Reet Riwaz` : 'Shop – Reet Riwaz';
      } else if (route.filter === 'new-arrivals') {
        document.title = 'New Arrivals – Reet Riwaz';
      } else if (route.filter === 'best-sellers') {
        document.title = 'Best Sellers – Reet Riwaz';
      } else {
        document.title = 'Shop All Sarees – Reet Riwaz';
      }
    } else if (route.page === 'admin') {
      document.title = 'Catalogue Manager – Reet Riwaz';
    } else {
      document.title = 'Reet Riwaz – Premium Indian Traditional Women\'s Wear & Sarees';
    }
  }, [route, products, categories]);

  const signInWithGoogle = useCallback(
    async (options?: { forceRedirect?: boolean }) => {
      setAuthError('');
      setAuthBusy(true);

      const describeError = (err: unknown): { code: string; message: string } => {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code)
            : '';
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        if (code === 'auth/unauthorized-domain') {
          return {
            code,
            message: `Sign-in blocked (${code}): "${host}" is not authorized in Firebase Authentication. Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains.`,
          };
        }
        if (code === 'auth/popup-blocked') {
          return {
            code,
            message: 'Popup was blocked by your browser. Switching to redirect sign-in...',
          };
        }
        if (code === 'auth/popup-closed-by-user') {
          return {
            code,
            message: 'Sign-in window was closed before completing login. Please try again.',
          };
        }
        if (code === 'auth/cancelled-popup-request') {
          return {
            code,
            message: 'Previous sign-in request was cancelled. Please tap Sign In once more.',
          };
        }
        if (code === 'auth/network-request-failed') {
          return {
            code,
            message: 'Network error while connecting to Google Sign-In. Please check your connection.',
          };
        }
        if (code === 'auth/operation-not-allowed') {
          return {
            code,
            message: 'Google Sign-In provider is disabled in Firebase Console (auth/operation-not-allowed).',
          };
        }
        const rawMsg = err instanceof Error ? err.message : String(err);
        return {
          code,
          message: code ? `Google Sign-In failed (${code}): ${rawMsg}` : `Google Sign-In failed: ${rawMsg}`,
        };
      };

      try {
        if (options?.forceRedirect) {
          await signInWithRedirect(auth, googleProvider);
          return;
        }
        // Keep popup primary (required inside AI Studio preview iframe)
        await signInWithPopup(auth, googleProvider);
        setAuthError('');
        showToast('Signed in to Reet Riwaz.');
      } catch (err) {
        const info = describeError(err);
        console.error('Google Sign-In error:', err);
        const canFallbackToRedirect =
          info.code === 'auth/popup-blocked' ||
          info.code === 'auth/operation-not-supported-in-this-environment';
        if (canFallbackToRedirect && typeof window !== 'undefined' && window.self === window.top) {
          try {
            showToast('Opening Google Sign-In redirect...');
            await signInWithRedirect(auth, googleProvider);
            return;
          } catch (redirectErr) {
            const rInfo = describeError(redirectErr);
            console.error('Redirect fallback error:', redirectErr);
            setAuthError(rInfo.message);
            showToast('Google Sign-In failed. See details on screen.');
            return;
          }
        }
        setAuthError(info.message);
        showToast(info.code === 'auth/unauthorized-domain' ? 'Domain not authorized in Firebase.' : 'Google Sign-In could not complete.');
      } finally {
        setAuthBusy(false);
      }
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    setAuthError('');
    await signOut(auth);
    showToast('Signed out.');
  }, [showToast]);

  const saveProfile = useCallback(
    async (next: Omit<UserProfile, 'uid' | 'updatedAt'>) => {
      if (!user) return;
      const full: UserProfile = {
        uid: user.uid,
        ...next,
      };
      await saveUserProfile(full);
      setProfile(full);
      showToast('Profile details saved.');
    },
    [user, showToast]
  );

  const addToCart = useCallback(
    async (productId: string, quantity = 1) => {
      const target = products.find((p) => p.id === productId);
      if (target && !hasConfirmedProductPrice(target)) {
        showToast('Commercial details for this product are pending.');
        return;
      }
      let nextQty = quantity;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.productId === productId);
        if (idx >= 0) {
          nextQty = Math.min(20, prev[idx].quantity + quantity);
          const updated = [...prev];
          updated[idx] = { productId, quantity: nextQty };
          return updated;
        }
        nextQty = Math.min(20, quantity);
        return [...prev, { productId, quantity: nextQty }];
      });
      if (user && !isUsingFallbackSeed) {
        try {
          await upsertUserCartItem(user.uid, productId, nextQty);
        } catch (err) {
          console.error('Cart sync failed:', err);
        }
      }
      showToast('Added to your shopping bag.');
    },
    [products, user, isUsingFallbackSeed, showToast]
  );

  const updateCartQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) => prev.filter((i) => i.productId !== productId));
        if (user && !isUsingFallbackSeed) {
          try {
            await removeUserCartItem(user.uid, productId);
          } catch (err) {
            console.error('Cart delete sync failed:', err);
          }
        }
        return;
      }
      const safeQty = Math.min(20, Math.max(1, Math.round(quantity)));
      setCart((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity: safeQty } : i))
      );
      if (user && !isUsingFallbackSeed) {
        try {
          await upsertUserCartItem(user.uid, productId, safeQty);
        } catch (err) {
          console.error('Cart qty sync failed:', err);
        }
      }
    },
    [user, isUsingFallbackSeed]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      if (user && !isUsingFallbackSeed) {
        try {
          await removeUserCartItem(user.uid, productId);
        } catch (err) {
          console.error('Cart delete sync failed:', err);
        }
      }
      showToast('Removed from bag.');
    },
    [user, isUsingFallbackSeed, showToast]
  );

  const clearCart = useCallback(async () => {
    const items = [...cart];
    setCart([]);
    if (user && !isUsingFallbackSeed) {
      await Promise.all(
        items.map((item) => removeUserCartItem(user.uid, item.productId).catch(() => undefined))
      );
    }
  }, [cart, user, isUsingFallbackSeed]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlist.includes(productId);
      setWishlist((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      if (user && !isUsingFallbackSeed) {
        try {
          if (exists) {
            await removeUserWishlistItem(user.uid, productId);
          } else {
            await addUserWishlistItem(user.uid, productId);
          }
        } catch (err) {
          console.error('Wishlist sync failed:', err);
        }
      }
      showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.');
    },
    [wishlist, user, isUsingFallbackSeed, showToast]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const addReview = useCallback(
    async (productId: string, rating: number, comment: string, authorName: string) => {
      if (!user) throw new Error('Please sign in to submit a review.');
      if (isUsingFallbackSeed) {
        throw new Error('Catalogue must be synced by the boutique admin before saving reviews.');
      }
      const created = await submitReview({
        productId,
        authorUid: user.uid,
        authorName,
        rating,
        comment,
      });
      setReviews((prev) => [created, ...prev]);
      showToast('Thank you for sharing your review.');
    },
    [user, isUsingFallbackSeed, showToast]
  );

  const placeOrderRequest = useCallback(
    async (payload: {
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      shippingAddress: string;
      city: string;
      state: string;
      pincode: string;
      notes: string;
    }) => {
      if (!user) throw new Error('Please sign in to submit an order request.');
      const items = cart
        .map((entry) => {
          const prod = products.find((p) => p.id === entry.productId);
          if (!prod || !hasConfirmedProductPrice(prod)) return null;
          return {
            productId: prod.id,
            sku: getProductDisplayCode(prod),
            name: getProductDisplayTitle(prod),
            image: prod.mainImage,
            unitPrice: prod.discountedPrice as number,
            quantity: entry.quantity,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      if (items.length === 0) throw new Error('Your shopping bag is empty.');
      const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const shippingFee = 0; // Pan India delivery confirmed by boutique
      const created = await submitOrderRequest({
        customerUid: user.uid,
        ...payload,
        items,
        subtotal,
        shippingFee,
      });
      setOrders((prev) => [created, ...prev]);
      await clearCart();
      showToast('Order request submitted for confirmation.');
      return created;
    },
    [user, cart, products, clearCart, showToast]
  );

  const cancelOrder = useCallback(
    async (orderId: string) => {
      await cancelCustomerOrder(orderId);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
      );
      showToast('Order request cancelled.');
    },
    [showToast]
  );

  const syncInitialCatalogue = useCallback(async () => {
    if (!user || !isAdmin) throw new Error('Admin access required.');
    const result = await seedInitialCatalogueIfMissing(user.uid);
    await refreshCatalogue();
    showToast(`Synced ${result.productsAdded} new product(s) safely.`);
    return result;
  }, [user, isAdmin, refreshCatalogue, showToast]);

  const replaceCatalogWithPhase1 = useCallback(async () => {
    if (!user || !isAdmin) throw new Error('Admin access required.');
    const result = await replaceCatalogWithPhase1Service(user.uid);
    await refreshCatalogue();
    showToast(
      `Backup saved. Removed ${result.deletedOldCount} old record(s); ${result.phase1CreatedCount} created, ${result.phase1PreservedCount} preserved.`
    );
    return result;
  }, [user, isAdmin, refreshCatalogue, showToast]);

  const syncPhase2Products = useCallback(async () => {
    if (!user || !isAdmin) throw new Error('Admin access required.');
    const result = await syncPhase2ProductsService(user.uid);
    await refreshCatalogue();
    showToast(
      `Phase 2 synced: ${result.phase2CreatedCount} added, ${result.phase2PreservedCount} already existed. Phase 1 verified: ${result.phase1VerifiedCount}/15.`
    );
    return result;
  }, [user, isAdmin, refreshCatalogue, showToast]);

  const syncCompleteCatalogDetails = useCallback(async () => {
    if (!user || !isAdmin) throw new Error('Admin access required.');
    const result = await syncCompleteCatalogDetailsService(user.uid);
    await refreshCatalogue();
    showToast(
      `Catalog synced: ${result.productsUpdated} updated, ${result.productsCreated} added across ${result.categoriesEnsured} categories.`
    );
    return result;
  }, [user, isAdmin, refreshCatalogue, showToast]);

  const createNewCategory = useCallback(
    async (input: {
      name: string;
      description: string;
      imageUrl: string;
      displayOrder: number;
    }) => {
      if (!user || !isAdmin) throw new Error('Admin access required.');
      if (isUsingFallbackSeed) {
        await seedInitialCatalogueIfMissing(user.uid);
      }
      const created = await createCategory(input);
      await refreshCatalogue();
      showToast(`Category "${created.name}" created.`);
      return created;
    },
    [user, isAdmin, isUsingFallbackSeed, refreshCatalogue, showToast]
  );

  const createNewProduct = useCallback(
    async (input: {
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
    }) => {
      if (!user || !isAdmin) throw new Error('Admin access required.');
      if (isUsingFallbackSeed) {
        await seedInitialCatalogueIfMissing(user.uid);
      }
      const created = await addNewProduct(user.uid, products, input);
      await refreshCatalogue();
      showToast(`Added ${created.productCode} to catalogue.`);
      return created;
    },
    [user, isAdmin, isUsingFallbackSeed, products, refreshCatalogue, showToast]
  );

  const updateProduct = useCallback(
    async (product: Product, patch: Partial<Product>) => {
      if (!user || !isAdmin) throw new Error('Admin access required.');
      if (isUsingFallbackSeed) {
        await seedInitialCatalogueIfMissing(user.uid);
      }
      await updateProductRecord(product, patch);
      await refreshCatalogue();
      showToast('Product updated.');
    },
    [user, isAdmin, isUsingFallbackSeed, refreshCatalogue, showToast]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (!user || !isAdmin) throw new Error('Admin access required.');
      await deleteProductRecord(productId);
      await refreshCatalogue();
      showToast('Product removed.');
    },
    [user, isAdmin, refreshCatalogue, showToast]
  );

  const updateStoreSettings = useCallback(
    async (next: StoreSettings) => {
      if (!user || !isAdmin) throw new Error('Admin access required.');
      await saveStoreSettings(next);
      setSettings(next);
      showToast('Storefront media & banners saved.');
    },
    [user, isAdmin, showToast]
  );

  const adminUpdateOrder = useCallback(
    async (
      orderId: string,
      status: OrderRequest['status'],
      paymentStatus: OrderRequest['paymentStatus']
    ) => {
      if (!user || !isAdmin) throw new Error('Admin access required.');
      await updateOrderStatusByAdmin(orderId, status, paymentStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status, paymentStatus } : o))
      );
      showToast('Order status updated.');
    },
    [user, isAdmin, showToast]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const getCategoryById = useCallback(
    (categoryId: string) => categories.find((c) => c.id === categoryId),
    [categories]
  );

  const getCategoryProductCount = useCallback(
    (categoryId: string) => products.filter((p) => p.categoryId === categoryId).length,
    [products]
  );

  const getProductBySlug = useCallback(
    (slug: string) => products.find((p) => p.slug === slug),
    [products]
  );

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const value: StoreContextValue = {
    route,
    navigate,
    categories,
    products,
    reviews,
    settings,
    orders,
    loadingCatalogue,
    isUsingFallbackSeed,
    user,
    authReady,
    authBusy,
    authError,
    clearAuthError,
    isAdmin,
    profile,
    signInWithGoogle,
    logout,
    saveProfile,
    cart,
    cartCount,
    wishlist,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    addReview,
    placeOrderRequest,
    cancelOrder,
    refreshOrders,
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
    refreshCatalogue,
    getCategoryById,
    getCategoryProductCount,
    getProductBySlug,
    getProductById,
    toast,
    showToast,
    dismissToast,
    searchOpen,
    setSearchOpen,
    menuOpen,
    setMenuOpen,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
