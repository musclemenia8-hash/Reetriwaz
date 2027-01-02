import { Fragment, useMemo, useState } from 'react';
import {
  PackageCheck,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import {
  EDITORIAL_COLLAGE_ITEMS,
  HERO_DEFAULT_VIDEOS,
} from '../data/initialCatalog';
import { useStore } from '../context/StoreContext';
import { BoutiqueImage } from '../components/BoutiqueImage';
import { HeroVideoBanner } from '../components/HeroVideoBanner';
import { LoopingVideoTile } from '../components/LoopingVideoTile';
import { ProductCard } from '../components/ProductCard';

export function HomePage() {
  const {
    categories,
    products,
    reviews,
    settings,
    isAdmin,
    navigate,
    getCategoryProductCount,
  } = useStore();

  const [visibleCategories, setVisibleCategories] = useState(4);
  const [visibleNewArrivals, setVisibleNewArrivals] = useState(6);
  const [visibleBestSellers, setVisibleBestSellers] = useState(6);
  const [visibleAllProducts, setVisibleAllProducts] = useState(6);

  const newArrivals = useMemo(
    () => products.filter((p) => p.isNewArrival),
    [products]
  );

  const bestSellers = useMemo(
    () => products.filter((p) => p.isBestSeller),
    [products]
  );

  const featureVideo = HERO_DEFAULT_VIDEOS[2]; // Cropped HD Black Heritage Saree video
  const displayedAllProducts = products.slice(0, visibleAllProducts);

  return (
    <main className="w-full overflow-x-clip">
      {/* PART 5: Brand Introduction — Two elegant, restrained lines */}
      <section className="max-w-4xl mx-auto px-5 pt-10 pb-8 sm:pt-14 sm:pb-10 text-center">
        <h1 className="font-serif-luxury text-[1.85rem] sm:text-[2.65rem] leading-[1.22] font-bold text-[#0E1A11] text-balance tracking-[-0.01em] drop-shadow-[0_1px_0_rgba(255,255,255,0.28)]">
          Grace woven in tradition, draped for timeless Indian elegance.
        </h1>
        <p className="mt-3.5 text-[15px] sm:text-[17px] leading-relaxed font-medium text-[#15291B] max-w-2xl mx-auto">
          Thoughtfully curated sarees celebrating heritage motifs, poised colours, and enduring craftsmanship.
        </p>
      </section>

      {/* PART 6: Dedicated Premium Dusty-Rose Category Strip with guaranteed 1:1 circular images */}
      {categories.length > 0 && (
        <section
          className="w-full reet-category-strip py-5 sm:py-7 mb-9 sm:mb-12"
          aria-label="Category quick browse"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex items-start justify-start sm:justify-center overflow-x-auto no-scrollbar snap-x snap-mandatory gap-5 sm:gap-9 lg:gap-12 pb-0.5">
              {categories.map((cat) => {
                const pos = cat.imageUrl.toLowerCase().includes('image-01.jpg')
                  ? 'object-top'
                  : 'object-center';
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
                    className="snap-start shrink-0 flex flex-col items-center text-center group cursor-pointer w-[94px] sm:w-[116px] lg:w-[134px]"
                  >
                    <div className="w-[80px] h-[80px] sm:w-[98px] sm:h-[98px] lg:w-[114px] lg:h-[114px] shrink-0 aspect-square rounded-full overflow-hidden p-[3px] bg-gradient-to-br from-[#F4DFD8] via-[#B47A7C] to-[#5B1E25] shadow-[0_8px_18px_-8px_rgba(38,18,21,0.5)] transition-transform duration-300 group-hover:scale-[1.04]">
                      <div className="w-full h-full aspect-square rounded-full overflow-hidden bg-[#EFE6D5] ring-2 ring-[#EED9D3]/85">
                        <BoutiqueImage
                          src={cat.imageUrl}
                          alt={cat.name}
                          objectPosition={pos}
                          className="w-full h-full rounded-full"
                          loading="eager"
                        />
                      </div>
                    </div>
                    <span className="mt-2.5 text-[12.5px] sm:text-[14px] font-semibold text-[#240E12] group-hover:text-[#5B1E25] transition-colors leading-snug line-clamp-2 w-full">
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* PART 7: Hero Banner — Unified 3-video + 4-photo crossfade carousel */}
      <HeroVideoBanner />

      {/* CORRECTION 6: Editorial Quotation & 2x2 Product-Only Collage immediately below Hero Banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
        <div className="max-w-3xl mx-auto text-center mb-7 sm:mb-9 reet-sage-glass rounded-3xl px-6 py-7 sm:px-10 sm:py-8">
          <blockquote className="font-editorial-italic italic text-[1.68rem] sm:text-[2.35rem] leading-[1.24] font-semibold text-[#0E1A11] text-balance">
            &ldquo;Elegance is not just what you wear, it&rsquo;s the confidence and beauty you carry.&rdquo;
          </blockquote>
          <div className="mt-4 w-20 h-[2px] bg-[#5B1E25]/65 mx-auto rounded-full" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 max-w-3xl mx-auto">
          {EDITORIAL_COLLAGE_ITEMS.map((item) => (
            <button
              key={item.productSlug}
              type="button"
              onClick={() => navigate({ page: 'product', slug: item.productSlug })}
              aria-label={`View ${item.alt}`}
              className="relative aspect-[4/5] sm:aspect-square w-full overflow-hidden rounded-2xl bg-[#D5C3AC] border border-[#C89797]/55 shadow-[0_14px_30px_-18px_rgba(38,18,21,0.45)] group cursor-pointer"
            >
              <BoutiqueImage
                src={item.src}
                alt={item.alt}
                objectPosition="object-center"
                className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </button>
          ))}
        </div>
      </section>

      {/* PART 8: First Discount Banner — Offers anchor target for Floating Bottom Navigation */}
      <section
        id="offers-section"
        className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16 scroll-mt-28"
      >
        <div className="reet-rose-banner rounded-2xl px-6 py-6 sm:px-10 sm:py-7 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
          <div>
            <h2 className="font-serif-luxury text-[1.6rem] sm:text-[2.15rem] leading-tight font-semibold text-[#230E12] tracking-wide">
              {settings.discountBanner1Headline}
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#2F1419] max-w-xl">
              {settings.discountBanner1Subtext}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', filter: 'all' })}
            className="px-6 py-3 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-[13px] sm:text-sm font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Collection
          </button>
        </div>
      </section>

      {/* PART 9: Shop by Category — 2 columns, real dynamic product count, Load More + Campaign Videos */}
      {categories.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="font-serif-luxury text-[1.6rem] sm:text-[2.25rem] leading-tight font-bold text-[#0E1A11] drop-shadow-[0_1px_0_rgba(255,255,255,0.25)]">
              Shop by Category
            </h2>
            <p className="mt-2 text-[12.5px] sm:text-[14px] font-medium text-[#15291B]">
              Explore curated styles with live collection counts
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-6">
            {categories.slice(0, visibleCategories).map((cat) => {
              const count = getCategoryProductCount(cat.id);
              return (
                <article
                  key={cat.id}
                  onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate({ page: 'shop', categorySlug: cat.slug });
                    }
                  }}
                  className="reet-rose-card reet-rose-card-hover rounded-2xl overflow-hidden flex flex-col cursor-pointer group"
                >
                  <div className="aspect-[4/5] sm:aspect-[4/3] w-full overflow-hidden bg-[#D5C3AC]">
                    <BoutiqueImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      objectPosition={cat.imageUrl.toLowerCase().includes('image-01.jpg') ? 'object-top' : 'object-center'}
                      className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-3 sm:p-4 lg:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 md:gap-3 min-w-0">
                    <div className="min-w-0">
                      <h3 className="font-serif-luxury text-[1.02rem] sm:text-[1.25rem] font-semibold text-[#261215] leading-snug break-words">
                        {cat.name}
                      </h3>
                      <p className="text-[11px] sm:text-[12.5px] text-[#3F2024] mt-1 tabular-nums">
                        {count} {count === 1 ? 'Product' : 'Products'} Available
                      </p>
                    </div>
                    <span className="inline-flex items-center justify-center text-center w-full md:w-auto max-w-full px-2 sm:px-3.5 py-2 rounded-lg bg-[#8E4A4D] group-hover:bg-[#5B1E25] text-[#FAF4EB] text-[10.5px] sm:text-[12px] font-semibold leading-tight transition-colors shrink-0">
                      Explore Category
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          {categories.length > visibleCategories && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleCategories((prev) => prev + 4)}
                className="px-6 py-3 rounded-lg bg-[#8E4A4D] hover:bg-[#5B1E25] text-[#FAF4EB] text-[13px] sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
              >
                Load More Categories
              </button>
            </div>
          )}

          {/* CORRECTION 8: Three cropped HD campaign videos integrated in the Category section */}
          <div className="mt-10 sm:mt-12">
            <div className="flex sm:grid sm:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
              {HERO_DEFAULT_VIDEOS.map((vid) => (
                <div
                  key={vid.src}
                  className="snap-start shrink-0 w-[68vw] max-w-[290px] sm:w-auto sm:max-w-none"
                >
                  <LoopingVideoTile
                    src={vid.src}
                    title={vid.label}
                    ctaLabel="Explore"
                    aspectClass="aspect-[9/14]"
                    className="rounded-2xl border border-[#C89797]/55 shadow-[0_14px_30px_-18px_rgba(38,18,21,0.45)]"
                    onClick={() => navigate({ page: 'shop', categorySlug: vid.categorySlug })}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PART 10: New Arrivals — 10 curated products (6 initially, Load More reveals 4) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        {settings.newArrivalsVideoUrl && (
          <div className="mb-6 rounded-2xl overflow-hidden bg-[#261215] max-w-4xl mx-auto shadow-lg">
            <video
              src={settings.newArrivalsVideoUrl}
              controls
              playsInline
              className="w-full max-h-[480px] object-cover"
            />
          </div>
        )}

        <div className="text-center mb-8 sm:mb-10">
          <h2 className="font-serif-luxury text-[1.95rem] sm:text-[2.75rem] leading-tight font-bold text-[#0E1A11] drop-shadow-[0_1px_0_rgba(255,255,255,0.25)]">
            New Arrivals
          </h2>
          <p className="mt-2 text-sm sm:text-[15.5px] font-medium text-[#15291B]">
            Showing {Math.min(newArrivals.length, visibleNewArrivals)} of {newArrivals.length} freshly curated additions
          </p>
        </div>

        {newArrivals.length > 0 ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
              {newArrivals.slice(0, visibleNewArrivals).map((product) => (
                <ProductCard key={product.id} product={product} showPrice={true} />
              ))}
            </div>

            {newArrivals.length > visibleNewArrivals && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleNewArrivals((prev) => prev + 4)}
                  className="px-6 py-3 rounded-lg bg-[#8E4A4D] hover:bg-[#5B1E25] text-[#FAF4EB] text-[13px] sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
                >
                  Load More New Arrivals
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="reet-rose-card rounded-2xl px-6 py-9 text-center max-w-2xl mx-auto">
            <p className="font-serif-luxury text-[1.45rem] sm:text-[1.8rem] font-semibold text-[#261215]">
              New Collection Catalogue Uploading
            </p>
            <p className="mt-2 text-sm sm:text-[15.5px] text-[#381C20] leading-relaxed max-w-md mx-auto">
              Browse all newly uploaded sarees in the All Products gallery below while commercial details are finalized.
            </p>
          </div>
        )}
      </section>

      {/* PART 11: Best Sellers — Curated merchandising selection (6 initially, Load More reveals 4) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        {settings.bestSellersVideoUrl && (
          <div className="mb-6 rounded-2xl overflow-hidden bg-[#261215] max-w-4xl mx-auto shadow-lg">
            <video
              src={settings.bestSellersVideoUrl}
              controls
              playsInline
              className="w-full max-h-[480px] object-cover"
            />
          </div>
        )}

        <div className="text-center mb-8 sm:mb-10">
          <h2 className="font-serif-luxury text-[1.95rem] sm:text-[2.75rem] leading-tight font-bold text-[#0E1A11] drop-shadow-[0_1px_0_rgba(255,255,255,0.25)]">
            Best Sellers
          </h2>
          <p className="mt-2 text-sm sm:text-[15.5px] font-medium text-[#15291B]">
            Showing {Math.min(bestSellers.length, visibleBestSellers)} of {bestSellers.length} from our curated signature edit
          </p>
        </div>

        {bestSellers.length > 0 ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
              {bestSellers.slice(0, visibleBestSellers).map((product) => (
                <ProductCard key={product.id} product={product} showPrice={true} />
              ))}
            </div>
            {bestSellers.length > visibleBestSellers && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleBestSellers((prev) => prev + 4)}
                  className="px-6 py-3 rounded-lg bg-[#8E4A4D] hover:bg-[#5B1E25] text-[#FAF4EB] text-[13px] sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
                >
                  Load More Best Sellers
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="reet-rose-card rounded-2xl px-6 py-10 text-center max-w-2xl mx-auto">
            <p className="font-serif-luxury text-[1.5rem] sm:text-[1.9rem] font-semibold text-[#261215]">
              Our Signature Edit Is Just Launching
            </p>
            <p className="mt-2.5 text-sm sm:text-[15.5px] text-[#381C20] leading-relaxed max-w-md mx-auto">
              Pieces are added to Best Sellers only once verified customer demand or boutique curation designates them. Explore our curated arrivals below.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', filter: 'all' })}
                className="px-6 py-3 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-[13px] sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
              >
                Browse All Sarees
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate({ page: 'admin' })}
                  className="px-6 py-3 rounded-lg bg-[#8E4A4D] hover:bg-[#783B3E] text-[#FAF4EB] text-[13px] sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
                >
                  Assign Best Sellers
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* PART 12: Second Discount Banner — Distinct wording */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
        <div className="reet-rose-banner rounded-2xl px-6 py-6 sm:px-10 sm:py-7 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
          <div>
            <h2 className="font-serif-luxury text-[1.6rem] sm:text-[2.15rem] leading-tight font-semibold text-[#230E12] tracking-wide">
              {settings.discountBanner2Headline}
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#2F1419] max-w-xl">
              {settings.discountBanner2Subtext}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'contact' })}
            className="px-6 py-3 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-[13px] sm:text-sm font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Enquire Now
          </button>
        </div>
      </section>

      {/* PART 13: All Products — Includes 1 cropped HD saree video seamlessly inside grid (Correction 9) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        <div className="text-center mb-8 sm:mb-10">
          <h2 className="font-serif-luxury text-[1.95rem] sm:text-[2.75rem] leading-tight font-bold text-[#0E1A11] drop-shadow-[0_1px_0_rgba(255,255,255,0.25)]">
            All Products
          </h2>
          <p className="mt-2 text-sm sm:text-[15.5px] font-medium text-[#15291B] tabular-nums">
            Showing {Math.min(products.length, visibleAllProducts)} of {products.length} available{' '}
            {products.length === 1 ? 'creation' : 'creations'}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {displayedAllProducts.map((product, index) => (
            <Fragment key={product.id}>
              <ProductCard product={product} showPrice={true} />
              {index === 1 && featureVideo && (
                <article className="reet-rose-card reet-rose-card-hover rounded-2xl overflow-hidden flex flex-col h-full">
                  <LoopingVideoTile
                    src={featureVideo.src}
                    title=""
                    aspectClass="aspect-[3/4]"
                    onClick={() => navigate({ page: 'shop', filter: 'all' })}
                  />
                  <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3.5">
                    <div>
                      <h3
                        onClick={() => navigate({ page: 'shop', filter: 'all' })}
                        className="font-serif-luxury text-[1.22rem] sm:text-[1.48rem] leading-snug font-semibold text-[#261215] cursor-pointer hover:text-[#5B1E25] transition-colors line-clamp-2"
                      >
                        {featureVideo.label}
                      </h3>
                      <p className="mt-2 text-[13.5px] sm:text-[15px] leading-relaxed text-[#381C20] line-clamp-2">
                        See the natural drape and border weave in motion.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'shop', filter: 'all' })}
                      className="w-full py-2.5 sm:py-3 px-3 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-[13px] sm:text-sm font-semibold tracking-wide transition-colors whitespace-nowrap cursor-pointer"
                    >
                      View Collection
                    </button>
                  </div>
                </article>
              )}
            </Fragment>
          ))}
        </div>

        {products.length > visibleAllProducts && (
          <div className="mt-9 text-center">
            <button
              type="button"
              onClick={() => setVisibleAllProducts((prev) => prev + 6)}
              className="px-7 py-3 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-[13px] sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
            >
              Load More Products
            </button>
          </div>
        )}
      </section>

      {/* PART 14: Premium Customer Reviews — Genuine reviews only, zero fake testimonials */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
        <div className="text-center mb-8 sm:mb-9">
          <h2 className="font-serif-luxury text-[1.95rem] sm:text-[2.75rem] leading-tight font-bold text-[#0E1A11] drop-shadow-[0_1px_0_rgba(255,255,255,0.25)]">
            Customer Reviews
          </h2>
          <p className="mt-2 text-sm sm:text-[15.5px] font-medium text-[#15291B]">
            Verified impressions shared directly by Reet Riwaz patrons
          </p>
        </div>

        {reviews.length > 0 ? (
          <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-4 sm:gap-5 pb-2">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="snap-start shrink-0 w-[82vw] sm:w-[340px] reet-rose-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-0.5 mb-3" aria-label={`${rev.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className="w-4 h-4 text-[#43141A]"
                        fill={star <= rev.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                  <p className="text-[15px] font-medium text-[#1A090C] leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <p className="font-serif-luxury text-lg font-bold text-[#220C10]">
                  — {rev.authorName}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="reet-sage-glass rounded-2xl px-6 py-10 text-center max-w-2xl mx-auto">
            <div className="flex items-center justify-center gap-1 mb-3 text-[#43141A]/75">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="w-4 h-4" />
              ))}
            </div>
            <p className="font-serif-luxury text-[1.45rem] sm:text-[1.75rem] font-bold text-[#0E1A11]">
              Awaiting First Patron Reviews
            </p>
            <p className="mt-2 text-sm sm:text-[15.5px] font-medium text-[#15291B] max-w-md mx-auto leading-relaxed">
              We publish only genuine customer feedback. Open any saree page after purchase to share your experience.
            </p>
          </div>
        )}
      </section>

      {/* PART 15: Three Slim Brand Trust Features */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[
            { icon: Truck, label: 'Pan India Delivery.' },
            { icon: PackageCheck, label: 'Assured Shipping.' },
            { icon: ShieldCheck, label: 'Premium Product Quality.' },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="reet-trust-banner rounded-xl px-4 py-4 flex items-center justify-center gap-2.5 text-[#261215]"
            >
              <Icon className="w-4.5 h-4.5 text-[#5B1E25] shrink-0" strokeWidth={1.9} />
              <span className="text-[13.5px] sm:text-[15px] font-semibold tracking-wide whitespace-nowrap">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
