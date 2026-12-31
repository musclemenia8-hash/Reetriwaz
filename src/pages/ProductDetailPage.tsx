import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Heart,
  Maximize2,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getPricingMeta } from '../types/store';
import { BoutiqueImage } from '../components/BoutiqueImage';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage({ slug }: { slug: string }) {
  const {
    products,
    reviews,
    user,
    isUsingFallbackSeed,
    navigate,
    getProductBySlug,
    getCategoryById,
    addToCart,
    toggleWishlist,
    isWishlisted,
    addReview,
    signInWithGoogle,
  } = useStore();

  const product = getProductBySlug(slug);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Genuine review submission form
  const [rating, setRating] = useState(5);
  const [authorName, setAuthorName] = useState(user?.displayName || '');
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setSelectedIndex(0);
    setZoomOpen(false);
  }, [slug]);

  useEffect(() => {
    if (user?.displayName && !authorName) {
      setAuthorName(user.displayName);
    }
  }, [user, authorName]);

  // Inject dynamic Product JSON-LD for SEO (Part 21)
  useEffect(() => {
    if (!product) return;
    const scriptId = 'reet-riwaz-product-ld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    const schema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: product.sku,
      description: product.description,
      image: product.galleryImages,
      brand: { '@type': 'Brand', name: 'Reet Riwaz' },
    };
    if (product.discountedPrice > 0) {
      schema.offers = {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: product.discountedPrice,
        availability: product.inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        url: window.location.href,
      };
    }

    script.text = JSON.stringify(schema);
    document.head.appendChild(script);
    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [product]);

  const productReviews = useMemo(
    () => (product ? reviews.filter((r) => r.productId === product.id) : []),
    [reviews, product]
  );

  const recommended = useMemo(() => {
    if (!product) return [];
    const others = products.filter((p) => p.id !== product.id);
    // Prioritize same category first, then other sarees
    const sameCat = others.filter((p) => p.categoryId === product.categoryId);
    const diffCat = others.filter((p) => p.categoryId !== product.categoryId);
    return [...sameCat, ...diffCat].slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <main className="max-w-3xl mx-auto px-5 py-20 text-center">
        <h1 className="font-serif-luxury text-3xl font-semibold text-[#261215]">
          Product Not Found
        </h1>
        <p className="mt-2 text-sm text-[#5A393E]">
          This piece may have moved or the link is incorrect.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop', filter: 'all' })}
          className="mt-6 px-6 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-sm font-medium hover:bg-[#43141A] transition-colors cursor-pointer"
        >
          Browse All Products
        </button>
      </main>
    );
  }

  const category = getCategoryById(product.categoryId);
  const hasConfirmedPrice = product.discountedPrice > 0;
  const pricing = getPricingMeta(product.originalPrice, product.discountedPrice);
  const gallery = product.galleryImages.length > 0 ? product.galleryImages : [product.mainImage];
  const activeImage = gallery[Math.min(selectedIndex, gallery.length - 1)];
  const wished = isWishlisted(product.id);
  const getImgPosition = (url: string) =>
    url.toLowerCase().endsWith('.jpg') ? 'object-center' : 'object-top';

  const handleBuyNow = async () => {
    await addToCart(product.id, 1);
    navigate({ page: 'checkout' });
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    setReviewError('');
    if (comment.trim().length < 3) {
      setReviewError('Please write a brief review before submitting.');
      return;
    }
    setSubmittingReview(true);
    try {
      await addReview(product.id, rating, comment.trim(), authorName.trim() || 'Patron');
      setComment('');
      setRating(5);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to save review right now.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
      {/* Breadcrumb / Back */}
      <button
        type="button"
        onClick={() => navigate({ page: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0E1A11] hover:text-[#43141A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Boutique</span>
      </button>

      {/* Main Split: Gallery Left / Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* A. Product Gallery */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="relative aspect-[3/4] w-full max-w-xl mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-[#D5C3AC] border border-[#9E8A6E]/35 shadow-lg group">
            <BoutiqueImage
              src={activeImage}
              alt={`${product.name} — view ${selectedIndex + 1}`}
              objectPosition={getImgPosition(activeImage)}
              loading="eager"
              className="w-full h-full transition-transform duration-500"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom photograph"
              className="absolute bottom-3.5 right-3.5 px-3 py-2 rounded-lg bg-[#261215]/75 hover:bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium inline-flex items-center gap-1.5 backdrop-blur-sm transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Zoom</span>
            </button>
          </div>

          {/* Thumbnails */}
          {gallery.length > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-w-xl mx-auto lg:max-w-none">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${product.id}-thumb-${idx}`}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`View photo ${idx + 1} of ${product.name}`}
                  className={`relative aspect-[3/4] rounded-xl overflow-hidden bg-[#D5C3AC] transition-all cursor-pointer ${
                    idx === selectedIndex
                      ? 'ring-2 ring-[#5B1E25] ring-offset-2 ring-offset-[#E7DCC7]'
                      : 'opacity-78 hover:opacity-100 border border-[#9E8A6E]/40'
                  }`}
                >
                  <BoutiqueImage
                    src={imgUrl}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    objectPosition={getImgPosition(imgUrl)}
                    className="w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* B–E. Product Name, Pricing, Purchase Buttons, Detailed Description */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
          <div className="reet-rose-card rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#4B272C] mb-2">
                {category && (
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'shop', categorySlug: category.slug })}
                    className="hover:underline cursor-pointer"
                  >
                    {category.name}
                  </button>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">SKU: {product.sku}</span>
              </div>
              <h1 className="font-serif-luxury text-[1.95rem] sm:text-[2.55rem] font-semibold leading-[1.18] text-[#261215]">
                {product.name}
              </h1>
            </div>

            {/* C. Editable Individual Pricing */}
            <div className="pt-2 pb-3 border-y border-[#5B1E25]/18 space-y-1.5 tabular-nums">
              {hasConfirmedPrice ? (
                <>
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span className="text-3xl font-semibold text-[#261215]">
                      {formatINR(pricing.discountedPrice)}
                    </span>
                    {pricing.discountAmount > 0 && (
                      <>
                        <span className="text-base line-through text-[#4F2D32]">
                          {formatINR(pricing.originalPrice)}
                        </span>
                        <span className="text-sm font-semibold text-[#5B1E25]">
                          {pricing.discountPercent}% OFF
                        </span>
                      </>
                    )}
                  </div>
                  {pricing.discountAmount > 0 && (
                    <p className="text-xs font-medium text-[#3B1B20]">
                      You save {formatINR(pricing.discountAmount)} on this piece
                    </p>
                  )}
                  <p className="text-xs text-[#4B272C]">
                    {product.inStock ? 'Available for order request' : 'Currently out of stock'}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-serif-luxury text-2xl font-semibold text-[#261215]">
                    Price on Enquiry
                  </p>
                  <p className="text-xs text-[#4B272C] leading-relaxed">
                    Official pricing, fabric details, and current stock availability will be confirmed directly by the boutique.
                  </p>
                </>
              )}
            </div>

            {/* D. Functional Purchase Buttons */}
            {hasConfirmedPrice ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={!product.inStock}
                  className="w-full py-3.5 px-6 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-sm font-semibold tracking-[0.06em] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  BUY NOW
                </button>
                <div className="grid grid-cols-[1fr_auto] gap-2.5">
                  <button
                    type="button"
                    onClick={() => addToCart(product.id, 1)}
                    disabled={!product.inStock}
                    className="w-full py-3.5 px-6 rounded-lg bg-[#8E4A4D] hover:bg-[#783B3E] text-[#FAF4EB] text-sm font-semibold tracking-[0.06em] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    ADD TO CART
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                    className={`w-12 h-12 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                      wished
                        ? 'bg-[#5B1E25] text-[#FAF4EB]'
                        : 'bg-[#FAF4EB]/80 text-[#5B1E25] hover:bg-[#5B1E25] hover:text-[#FAF4EB]'
                    }`}
                  >
                    <Heart className="w-5 h-5" fill={wished ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-[1fr_auto] gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'contact' })}
                  className="w-full py-3.5 px-6 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-sm font-semibold tracking-[0.06em] transition-colors cursor-pointer"
                >
                  ENQUIRE FOR PRICE
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`w-12 h-12 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    wished
                      ? 'bg-[#5B1E25] text-[#FAF4EB]'
                      : 'bg-[#FAF4EB]/80 text-[#5B1E25] hover:bg-[#5B1E25] hover:text-[#FAF4EB]'
                  }`}
                >
                  <Heart className="w-5 h-5" fill={wished ? 'currentColor' : 'none'} />
                </button>
              </div>
            )}

            {/* Assurance Line */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-[#381C20]">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#5B1E25]" />
                Pan India Delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5B1E25]" />
                Assured Shipping
              </span>
            </div>
          </div>

          {/* E. Detailed Product Information — Zero invented fabric composition */}
          <div className="rounded-2xl border border-[#C89797]/65 bg-[#EFE6D5]/80 p-6 space-y-4">
            <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
              Product Details
            </h2>
            <p className="text-sm text-[#3F2024] leading-relaxed">
              {product.description}
            </p>
            <dl className="divide-y divide-[#CBB89D] text-sm pt-2">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#654549]">Product Name</dt>
                <dd className="text-[#261215] font-medium text-right">{product.name}</dd>
              </div>
              {product.designInfo && (
                <div className="py-2.5 space-y-1">
                  <dt className="text-[#654549]">Design &amp; Visual Details</dt>
                  <dd className="text-[#261215] leading-relaxed">{product.designInfo}</dd>
                </div>
              )}
              {product.fabricInfo ? (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#654549]">Fabric</dt>
                  <dd className="text-[#261215] font-medium text-right">{product.fabricInfo}</dd>
                </div>
              ) : (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#654549]">Fabric Composition</dt>
                  <dd className="text-[#523035] italic text-right">Confirmed on enquiry</dd>
                </div>
              )}
              {product.careInstructions && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#654549]">Care Instructions</dt>
                  <dd className="text-[#261215] text-right">{product.careInstructions}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      {/* F. Genuine Product-Specific Customer Reviews */}
      <section className="mt-16 pt-12 border-t border-[#CBB89D] max-w-4xl">
        <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#261215] mb-6">
          Customer Reviews
        </h2>

        {productReviews.length > 0 ? (
          <div className="space-y-4 mb-10">
            {productReviews.map((rev) => (
              <article key={rev.id} className="reet-rose-card rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <p className="font-serif-luxury text-lg font-semibold text-[#261215]">
                    {rev.authorName}
                  </p>
                  <div className="flex items-center gap-0.5 text-[#5B1E25]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="w-3.5 h-3.5"
                        fill={s <= rev.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[#2E1519] leading-relaxed">{rev.comment}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#5A393E] mb-8">
            No reviews yet for this saree. Genuine reviews submitted by signed-in patrons will appear here.
          </p>
        )}

        <div className="rounded-2xl border border-[#C89797]/65 bg-[#EFE6D5]/80 p-6">
          <h3 className="font-serif-luxury text-xl font-semibold text-[#261215] mb-3">
            Share a Review
          </h3>
          {!user ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#523035]">
                Please sign in with Google to submit a verified customer review.
              </p>
              <button
                type="button"
                onClick={() => signInWithGoogle()}
                className="px-5 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium hover:bg-[#43141A] transition-colors whitespace-nowrap cursor-pointer"
              >
                Sign In to Review
              </button>
            </div>
          ) : isUsingFallbackSeed ? (
            <p className="text-sm text-[#523035]">
              Reviews will open once the boutique initializes this catalogue in the database.
            </p>
          ) : (
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <label className="text-sm font-medium text-[#261215]">Your Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={`Rate ${n} stars`}
                      className="text-[#5B1E25] p-1 cursor-pointer"
                    >
                      <Star className="w-5 h-5" fill={n <= rating ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name"
                maxLength={80}
                className="w-full sm:max-w-xs bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2 text-sm text-[#261215] focus:outline-none focus:border-[#5B1E25]"
              />

              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your honest experience with this saree..."
                maxLength={1200}
                className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215] focus:outline-none focus:border-[#5B1E25]"
              />

              {reviewError && <p className="text-xs text-[#7B1D24] font-medium">{reviewError}</p>}

              <button
                type="submit"
                disabled={submittingReview}
                className="px-6 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-semibold tracking-wide hover:bg-[#43141A] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* G. Recommended Products (never recommends itself) */}
      {recommended.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#CBB89D]">
          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#0E1A11] mb-6 text-center">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {recommended.map((item) => (
              <ProductCard key={item.id} product={item} showPrice={true} />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#16080B]/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product photograph"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom view"
            className="fixed top-4 right-4 w-11 h-11 rounded-full bg-[#FAF4EB] text-[#261215] flex items-center justify-center hover:bg-[#C89797] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={activeImage}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl"
          />
        </div>
      )}
    </main>
  );
}
